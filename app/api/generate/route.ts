import { NextResponse } from "next/server"

export const runtime = "nodejs"

const OPENROUTER_URL = "https://openrouter.ai/api/v1/chat/completions"
const MODEL = "google/gemini-2.5-flash-image"
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024

type OpenRouterImage = {
  type?: string
  image_url?: {
    url?: string
  }
}

type OpenRouterMessage = {
  content?: unknown
  images?: OpenRouterImage[]
}

type OpenRouterResponse = {
  choices?: Array<{
    message?: OpenRouterMessage
  }>
  error?: {
    message?: string
  }
}

function pickFirstImageUrl(message: OpenRouterMessage | undefined) {
  const url = message?.images?.find((img) => img?.image_url?.url)?.image_url?.url
  if (typeof url === "string" && url.length) return url

  const content = message?.content
  if (Array.isArray(content)) {
    const contentUrl = content.find((part) => part?.image_url?.url)?.image_url?.url
    if (typeof contentUrl === "string" && contentUrl.length) return contentUrl
  }

  return null
}

export async function POST(request: Request) {
  const apiKey = process.env.OPENROUTER_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      { error: "Missing server env OPENROUTER_API_KEY." },
      { status: 500 },
    )
  }

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return NextResponse.json(
      { error: "Invalid request body. Expected multipart/form-data." },
      { status: 415 },
    )
  }

  const prompt = String(form.get("prompt") ?? "").trim()
  const image = form.get("image")

  if (!prompt) {
    return NextResponse.json({ error: "Prompt is required." }, { status: 400 })
  }

  if (!(image instanceof File)) {
    return NextResponse.json({ error: "Image file is required." }, { status: 400 })
  }

  if (!image.type.startsWith("image/")) {
    return NextResponse.json({ error: "Only image files are supported." }, { status: 400 })
  }

  if (image.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json({ error: "Image is too large (max 10MB)." }, { status: 400 })
  }

  const bytes = Buffer.from(await image.arrayBuffer())
  const dataUrl = `data:${image.type};base64,${bytes.toString("base64")}`

  const referer =
    process.env.OPENROUTER_SITE_URL ??
    process.env.NEXT_PUBLIC_SITE_URL ??
    "http://localhost:3000"
  const title = process.env.OPENROUTER_SITE_TITLE ?? "BananaEdit"

  const upstream = await fetch(OPENROUTER_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
      "HTTP-Referer": referer,
      "X-Title": title,
    },
    body: JSON.stringify({
      model: MODEL,
      modalities: ["image", "text"],
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            { type: "image_url", image_url: { url: dataUrl } },
          ],
        },
      ],
    }),
  })

  let data: OpenRouterResponse | null = null
  try {
    data = (await upstream.json()) as OpenRouterResponse
  } catch {
    // ignore
  }

  if (!upstream.ok) {
    return NextResponse.json(
      { error: data?.error?.message ?? `Upstream error (${upstream.status}).` },
      { status: upstream.status },
    )
  }

  const message = data?.choices?.[0]?.message
  const imageUrl = pickFirstImageUrl(message)
  if (!imageUrl) {
    return NextResponse.json(
      { error: "No image returned from the model." },
      { status: 502 },
    )
  }

  const text = typeof message?.content === "string" ? message.content : null
  return NextResponse.json({ imageUrl, text, model: MODEL })
}

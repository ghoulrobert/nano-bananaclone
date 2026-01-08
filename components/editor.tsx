"use client"

import type React from "react"

import { useMemo, useRef, useState } from "react"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Empty, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "@/components/ui/empty"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Spinner } from "@/components/ui/spinner"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Textarea } from "@/components/ui/textarea"
import { AlertCircle, Download, Sparkles, Trash2, Upload } from "lucide-react"

type OutputItem = {
  id: string
  createdAt: number
  prompt: string
  inputSrc: string
  outputSrc: string
  label: string
}

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024
const REQUEST_TIMEOUT_MS = 90_000

function formatBytes(bytes: number) {
  const units = ["B", "KB", "MB", "GB"]
  let unitIndex = 0
  let value = bytes
  while (value >= 1024 && unitIndex < units.length - 1) {
    value /= 1024
    unitIndex += 1
  }
  return `${value.toFixed(unitIndex === 0 ? 0 : 1)} ${units[unitIndex]}`
}

function randomId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`
}

export default function Editor() {
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [selectedImageUrl, setSelectedImageUrl] = useState<string | null>(null)
  const [selectedImageMeta, setSelectedImageMeta] = useState<{ name: string; size: number } | null>(
    null,
  )
  const [prompt, setPrompt] = useState("")
  const [isGenerating, setIsGenerating] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [generationError, setGenerationError] = useState<string | null>(null)
  const [outputs, setOutputs] = useState<OutputItem[]>([])
  const [activeOutputId, setActiveOutputId] = useState<string | null>(null)

  const activeOutput = useMemo(() => {
    if (!outputs.length) return null
    return outputs.find((o) => o.id === activeOutputId) ?? outputs[0]
  }, [activeOutputId, outputs])

  const openFilePicker = () => fileInputRef.current?.click()

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ""
    setUploadError(null)
    setGenerationError(null)

    if (!file) return
    if (!file.type.startsWith("image/")) {
      setUploadError("Only image files are supported.")
      return
    }
    if (file.size > MAX_UPLOAD_BYTES) {
      setUploadError(`File is too large. Max ${formatBytes(MAX_UPLOAD_BYTES)}.`)
      return
    }

    setSelectedFile(file)
    setSelectedImageMeta({ name: file.name, size: file.size })
    setSelectedImageUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return URL.createObjectURL(file)
    })
    setOutputs([])
    setActiveOutputId(null)
  }

  const handleRemoveImage = () => {
    setSelectedFile(null)
    setSelectedImageMeta(null)
    setSelectedImageUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev)
      return null
    })
    setUploadError(null)
    setGenerationError(null)
    setOutputs([])
    setActiveOutputId(null)
  }

  const handleGenerate = async () => {
    if (!selectedFile || !selectedImageUrl || !prompt.trim() || isGenerating) return

    setIsGenerating(true)
    setGenerationError(null)

    try {
      const controller = new AbortController()
      const timeout = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS)

      const formData = new FormData()
      formData.set("prompt", prompt.trim())
      formData.set("image", selectedFile)

      const response = await fetch("/api/generate", {
        method: "POST",
        body: formData,
        signal: controller.signal,
      })

      clearTimeout(timeout)

      const data = (await response.json().catch(() => null)) as
        | { imageUrl?: string; error?: string }
        | null

      if (!response.ok) {
        setGenerationError(data?.error ?? "Generation failed. Please retry.")
        return
      }

      if (!data?.imageUrl) {
        setGenerationError("No image returned. Please retry.")
        return
      }

      const item: OutputItem = {
        id: randomId(),
        createdAt: Date.now(),
        prompt: prompt.trim(),
        inputSrc: selectedImageUrl,
        outputSrc: data.imageUrl,
        label: "Gemini 2.5 Flash Image (Nano Banana)",
      }

      setOutputs((prev) => [item, ...prev].slice(0, 8))
      setActiveOutputId(item.id)
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        setGenerationError("Request timed out. Please retry.")
      } else {
        setGenerationError("Generation failed. Please retry.")
      }
    } finally {
      setIsGenerating(false)
    }
  }

  return (
    <section id="editor" className="px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold sm:text-4xl">Get Started</h2>
          <p className="text-lg text-muted-foreground">
            Try the AI editor - Transform your image with AI-powered editing
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Upload & Edit</CardTitle>
              <CardDescription>Transform your image with AI-powered editing</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {uploadError ? (
                <Alert variant="destructive">
                  <AlertCircle />
                  <AlertTitle>Upload error</AlertTitle>
                  <AlertDescription>{uploadError}</AlertDescription>
                </Alert>
              ) : null}

              <div>
                <div
                  role="button"
                  tabIndex={0}
                  onClick={openFilePicker}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") openFilePicker()
                  }}
                  className="flex min-h-[300px] cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-border bg-muted/30 transition-colors hover:bg-muted/50"
                >
                  {selectedImageUrl ? (
                    <img
                      src={selectedImageUrl}
                      alt="Uploaded"
                      className="max-h-[300px] rounded-lg object-contain"
                    />
                  ) : (
                    <div className="flex flex-col items-center gap-3 text-center p-6">
                      <Upload className="h-12 w-12 text-muted-foreground" />
                      <div className="space-y-1">
                        <p className="text-sm font-medium">Add an image to start</p>
                        <p className="text-xs text-muted-foreground">Max {formatBytes(MAX_UPLOAD_BYTES)}</p>
                      </div>
                      <Button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          openFilePicker()
                        }}
                      >
                        Add Image
                      </Button>
                    </div>
                  )}
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  accept="image/*"
                  onChange={handleImageUpload}
                />

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="text-xs text-muted-foreground">
                    {selectedImageMeta ? (
                      <>
                        <span className="font-medium text-foreground">{selectedImageMeta.name}</span>
                        <span className="mx-2 text-muted-foreground">•</span>
                        <span>{formatBytes(selectedImageMeta.size)}</span>
                      </>
                    ) : (
                      <span>Supported: JPG, PNG, WEBP, GIF</span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <Button type="button" variant="outline" size="sm" onClick={openFilePicker}>
                      {selectedImageUrl ? "Change Image" : "Add Image"}
                    </Button>
                    {selectedImageUrl ? (
                      <Button type="button" variant="outline" size="sm" onClick={handleRemoveImage}>
                        <Trash2 className="mr-2 h-4 w-4" />
                        Remove
                      </Button>
                    ) : null}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label htmlFor="prompt" className="text-sm font-medium">
                  Main Prompt
                </label>
                <Textarea
                  id="prompt"
                  placeholder="e.g., Add a sunset background, make it black and white, add a vintage filter..."
                  value={prompt}
                  onChange={(e) => {
                    setPrompt(e.target.value)
                    setGenerationError(null)
                  }}
                  rows={4}
                  className="resize-none"
                />
              </div>

              <Button
                onClick={handleGenerate}
                disabled={!selectedFile || !prompt.trim() || isGenerating}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground"
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <Sparkles className="mr-2 h-5 w-5 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="mr-2 h-5 w-5" />
                    Generate Now
                  </>
                )}
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Output Gallery</CardTitle>
              <CardDescription>Your AI creations appear here instantly</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {generationError ? (
                <div className="space-y-3">
                  <Alert variant="destructive">
                    <AlertCircle />
                    <AlertTitle>Generation error</AlertTitle>
                    <AlertDescription>{generationError}</AlertDescription>
                  </Alert>
                  <div className="flex flex-wrap items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleGenerate}
                      disabled={!selectedFile || !prompt.trim() || isGenerating}
                    >
                      Retry
                    </Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => setGenerationError(null)}>
                      Dismiss
                    </Button>
                  </div>
                </div>
              ) : null}

              {isGenerating ? (
                <div className="flex min-h-[460px] items-center justify-center">
                  <div className="flex flex-col items-center gap-3 text-center">
                    <Spinner className="size-6" />
                    <div className="text-sm font-medium">Generating…</div>
                    <div className="text-xs text-muted-foreground">Calling Gemini 2.5 Flash Image</div>
                  </div>
                </div>
              ) : activeOutput ? (
                <div className="space-y-4">
                  <Tabs defaultValue="after">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <TabsList>
                        <TabsTrigger value="after">After</TabsTrigger>
                        <TabsTrigger value="before">Before</TabsTrigger>
                      </TabsList>

                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setOutputs([])
                            setActiveOutputId(null)
                          }}
                        >
                          Clear
                        </Button>
                        <Button asChild variant="outline" size="sm">
                          <a href={activeOutput.outputSrc} download={`bananaedit-${activeOutput.id}.png`}>
                            <Download className="mr-2 h-4 w-4" />
                            Download
                          </a>
                        </Button>
                      </div>
                    </div>

                    <TabsContent value="after">
                      <img
                        src={activeOutput.outputSrc}
                        alt="Generated output"
                        className="max-h-[360px] w-full rounded-lg border object-contain"
                      />
                    </TabsContent>
                    <TabsContent value="before">
                      <img
                        src={activeOutput.inputSrc}
                        alt="Input preview"
                        className="max-h-[360px] w-full rounded-lg border object-contain"
                      />
                    </TabsContent>
                  </Tabs>

                  <div className="rounded-lg border bg-muted/20 p-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="text-sm font-medium">{activeOutput.label}</div>
                      <div className="text-xs text-muted-foreground">
                        {new Date(activeOutput.createdAt).toLocaleString()}
                      </div>
                    </div>
                    <div className="mt-2 text-sm text-muted-foreground">
                      <span className="font-medium text-foreground">Prompt:</span> {activeOutput.prompt}
                    </div>
                  </div>

                  {outputs.length > 1 ? (
                    <div className="space-y-2">
                      <div className="text-sm font-medium">History</div>
                      <ScrollArea className="h-[110px] rounded-lg border">
                        <div className="flex gap-3 p-3">
                          {outputs.map((item) => {
                            const isActive = item.id === activeOutput.id
                            return (
                              <button
                                key={item.id}
                                type="button"
                                onClick={() => setActiveOutputId(item.id)}
                                className={[
                                  "flex w-[140px] shrink-0 flex-col gap-2 rounded-md border bg-background p-2 text-left transition-colors hover:bg-muted/30",
                                  isActive ? "ring-2 ring-primary" : "",
                                ].join(" ")}
                              >
                                <img
                                  src={item.outputSrc}
                                  alt="History item"
                                  className="h-[64px] w-full rounded object-cover"
                                />
                                <div className="line-clamp-1 text-xs font-medium">{item.label}</div>
                                <div className="line-clamp-1 text-[11px] text-muted-foreground">
                                  {item.prompt}
                                </div>
                              </button>
                            )
                          })}
                        </div>
                      </ScrollArea>
                    </div>
                  ) : null}
                </div>
              ) : (
                <div className="flex min-h-[460px] items-center justify-center">
                  <Empty className="w-full max-w-lg">
                    <EmptyHeader>
                      <EmptyMedia variant="icon">
                        <Sparkles className="size-5" />
                      </EmptyMedia>
                      <EmptyTitle>Ready to generate</EmptyTitle>
                      <EmptyDescription>
                        Upload an image and enter a prompt to see the model output here.
                      </EmptyDescription>
                    </EmptyHeader>
                  </Empty>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  )
}

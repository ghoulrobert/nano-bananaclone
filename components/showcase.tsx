import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import Link from "next/link"

const showcaseItems = [
  {
    title: "Ultra-Fast Mountain Generation",
    description: "Created in 0.8 seconds with optimized neural engine",
    image: "/beautiful-mountain-landscape-sunset.jpg",
    badge: "Lightning Speed",
  },
  {
    title: "Instant Garden Creation",
    description: "Complex scene rendered in milliseconds using advanced technology",
    image: "/lush-garden-with-flowers-and-butterflies.jpg",
    badge: "Real-time",
  },
  {
    title: "Real-time Beach Synthesis",
    description: "Delivers photorealistic results at lightning speed",
    image: "/tropical-beach-palms.png",
    badge: "Photorealistic",
  },
  {
    title: "Rapid Aurora Generation",
    description: "Advanced effects processed instantly with AI",
    image: "/images/northern-lights.png",
    badge: "Advanced Effects",
  },
]

export default function Showcase() {
  return (
    <section id="showcase" className="px-4 py-20 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="mb-12 text-center">
          <h2 className="mb-4 text-3xl font-bold sm:text-4xl">Showcase</h2>
          <p className="text-lg text-muted-foreground">Lightning-Fast AI Creations</p>
          <p className="mt-2 text-sm text-muted-foreground">See what BananaEdit generates in milliseconds</p>
        </div>

        <div className="grid gap-8 sm:grid-cols-2">
          {showcaseItems.map((item) => (
            <Card key={item.title} className="overflow-hidden border-border/50">
              <div className="relative aspect-video overflow-hidden">
                <img
                  src={item.image || "/placeholder.svg"}
                  alt={item.title}
                  className="h-full w-full object-cover transition-transform hover:scale-105"
                />
                <Badge className="absolute left-4 top-4 bg-primary/90 text-primary-foreground">{item.badge}</Badge>
              </div>
              <CardContent className="p-6">
                <h3 className="mb-2 text-xl font-semibold">{item.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{item.description}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="mt-12 text-center">
          <p className="mb-4 text-lg font-medium">Experience the power of BananaEdit yourself</p>
          <Button size="lg" asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Link href="#editor">
              Try BananaEdit Editor
              <span className="ml-2">🍌</span>
            </Link>
          </Button>
        </div>
      </div>
    </section>
  )
}

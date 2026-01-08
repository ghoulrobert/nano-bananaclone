import Link from "next/link"
import { Button } from "@/components/ui/button"
import ThemeToggle from "@/components/theme-toggle"

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-background to-muted/30 px-4 py-20 sm:px-6 lg:px-8">
      <div className="absolute right-4 top-4 z-10">
        <ThemeToggle />
      </div>

      {/* Banana decorations */}
      <div className="absolute right-10 top-10 text-6xl opacity-20 animate-bounce" style={{ animationDuration: "3s" }}>
        🍌
      </div>
      <div
        className="absolute left-20 top-40 text-4xl opacity-10 animate-bounce"
        style={{ animationDuration: "4s", animationDelay: "1s" }}
      >
        🍌
      </div>
      <div
        className="absolute bottom-20 right-32 text-5xl opacity-15 animate-bounce"
        style={{ animationDuration: "3.5s", animationDelay: "0.5s" }}
      >
        🍌
      </div>

      <div className="mx-auto max-w-7xl text-center">
        <div className="mb-8 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium">
          <span className="text-2xl">🍌</span>
          <span>The AI model that outperforms the competition</span>
        </div>

        <h1 className="mb-6 text-5xl font-bold tracking-tight text-balance sm:text-6xl lg:text-7xl">BananaEdit</h1>

        <p className="mx-auto mb-8 max-w-2xl text-lg leading-relaxed text-muted-foreground sm:text-xl">
          Transform any image with simple text prompts. Advanced AI-powered editing delivers consistent character
          editing and scene preservation. Experience the future of image editing.
        </p>

        <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
          <Button size="lg" asChild className="bg-primary hover:bg-primary/90 text-primary-foreground">
            <Link href="#editor">
              Start Editing
              <span className="ml-2">🍌</span>
            </Link>
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="#showcase">View Examples</Link>
          </Button>
        </div>
      </div>
    </section>
  )
}

export default function Footer() {
  return (
    <footer className="border-t border-border bg-muted/30 px-4 py-12 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          <div className="flex items-center gap-2 text-xl font-bold">
            <span className="text-3xl">🍌</span>
            <span>BananaEdit</span>
          </div>
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} BananaEdit. Transform images with AI.
          </p>
        </div>
      </div>
    </footer>
  )
}

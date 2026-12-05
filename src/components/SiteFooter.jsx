export default function SiteFooter() {
  return (
    <footer className="border-t border-border/70">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
        <p className="font-mono text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
          Logic Quest · Digital Trainer Kit
        </p>
        <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
          Gates, 74-series chips, clocks and counters — simulated live in your browser.
        </p>
      </div>
    </footer>
  );
}
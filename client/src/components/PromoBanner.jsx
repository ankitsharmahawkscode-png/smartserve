export default function PromoBanner() {
  return (
    <aside
      aria-label="Sponsored"
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6"
    >
      <a
        href="https://example.com" // put the EasyShiksha link here
        target="_blank"
        rel="sponsored noopener noreferrer"
        className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-xl border border-line-strong bg-white px-5 py-4 text-center sm:text-left hover:border-brand transition-colors"
      >
        <div>
          <p className="text-xs uppercase tracking-wider text-ink-muted">Sponsored</p>
          <p className="font-extrabold">EasyShiksha digital internship programs</p>
          <p className="text-sm text-ink-muted">
            Build industry skills with online internships.
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-brand text-white text-sm font-semibold px-5 py-2">
          Learn more
        </span>
      </a>
    </aside>
  );
}
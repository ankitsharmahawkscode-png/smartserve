export default function PromoBanner() {
  return (
    <aside
      aria-label="Sponsored"
      className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-6"
    >
      <a
        href="https://easyshiksha.com/" // put the EasyShiksha link here
        target="_blank"
        rel="sponsored noopener noreferrer"
        className="flex flex-col sm:flex-row items-center gap-4 rounded-xl border border-line-strong bg-white p-4 text-center sm:text-left hover:border-brand transition-colors"
      >
        <img
          src="/ad.jpg"
          alt="EasyShiksha digital internship programs"
          className="w-full max-w-xs sm:w-56 h-auto rounded-lg shrink-0"
        />
        <div className="flex-1">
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
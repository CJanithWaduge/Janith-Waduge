export default function HomePagePlaceholder() {
  return (
    <main className="site-container section-spacing flex min-h-screen flex-col items-start justify-center gap-4">
      <span className="inline-flex items-center rounded-full border border-border bg-surface px-4 py-1.5 font-mono text-xs uppercase tracking-wider text-text-muted">
        Phase 0 Complete
      </span>
      <h1 className="text-4xl font-semibold tracking-tight text-text sm:text-5xl">
        Portfolio Workspace Initialized
      </h1>
      <p className="max-w-xl text-base leading-relaxed text-text-muted">
        I build websites, ERP systems, and point-of-sale (POS) software for
        businesses. Core tooling, design tokens, types, and validation schemas
        are ready for Phase 1.
      </p>
    </main>
  );
}

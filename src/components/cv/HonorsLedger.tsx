import { HONORS_LEDGER } from "@/data/portfolio";

export function HonorsLedger() {
  return (
    <section
      id="honors"
      data-cad-section="05 // HONORS_LEDGER"
      className="border-t border-hairline py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Honors, Leadership &amp; Discipline
          </h2>
          <p className="font-mono text-xs text-ink-secondary">
            {HONORS_LEDGER.length} ENTRIES // VERIFIED RECORD
          </p>
        </div>

        <div className="mt-8 border border-hairline bg-surface">
          {/* Desktop column header */}
          <div className="hidden grid-cols-12 border-b border-hairline bg-elevated px-6 py-3 font-mono text-[11px] text-ink-secondary md:grid">
            <div className="col-span-2">Year</div>
            <div className="col-span-5">Title &amp; Organization</div>
            <div className="col-span-5">Impact / Context</div>
          </div>

          <ol className="divide-y divide-hairline">
            {HONORS_LEDGER.map((entry) => (
              <li
                key={`${entry.year}-${entry.title}`}
                className={`grid gap-2 px-5 py-5 sm:px-6 md:grid-cols-12 md:items-baseline md:gap-6 ${
                  entry.featured ? "border-l-4 border-l-accent bg-elevated/60" : ""
                }`}
              >
                <div className="font-mono text-xs text-ink-secondary md:col-span-2">
                  {entry.year}
                </div>
                <div className="md:col-span-5">
                  <h3 className="text-sm font-semibold leading-snug text-ink sm:text-[15px]">
                    {entry.title}
                  </h3>
                  <p className="mt-0.5 text-xs text-ink-secondary sm:text-sm">
                    {entry.organization}
                  </p>
                </div>
                <p className="max-w-[54ch] text-sm leading-relaxed text-ink-secondary md:col-span-5">
                  {entry.impact}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}

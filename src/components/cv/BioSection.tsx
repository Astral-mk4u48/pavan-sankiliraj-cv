import {
  BUILDER_CHAPTERS,
  FEATURED_RECOGNITION,
  SITE_CONFIG,
} from "@/data/portfolio";

export function BioSection() {
  return (
    <section
      id="bio"
      data-cad-section="02 // BIO"
      className="border-t border-hairline py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
          {/* Left Sticky Identity Card — 5 Cols */}
          <div className="lg:col-span-5">
            <div className="space-y-5 lg:sticky lg:top-20">
              <div className="border border-hairline bg-surface p-6 sm:p-8">
                <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                  Biography
                </h2>
                <p className="mt-4 max-w-[44ch] text-sm leading-relaxed text-ink-secondary sm:text-base">
                  {SITE_CONFIG.bio}
                </p>

                <dl className="mt-6 divide-y divide-hairline border-y border-hairline font-mono text-xs">
                  <div className="grid grid-cols-[110px_1fr] items-baseline gap-3 py-3">
                    <dt className="text-ink-secondary">Location</dt>
                    <dd className="text-ink">{SITE_CONFIG.location}</dd>
                  </div>
                  <div className="grid grid-cols-[110px_1fr] items-baseline gap-3 py-3">
                    <dt className="text-ink-secondary">Education</dt>
                    <dd className="text-ink">{SITE_CONFIG.education}</dd>
                  </div>
                  <div className="grid grid-cols-[110px_1fr] items-baseline gap-3 py-3">
                    <dt className="text-ink-secondary">Focus</dt>
                    <dd className="text-ink">Robotics, CS&amp;E &amp; AI</dd>
                  </div>
                  <div className="grid grid-cols-[110px_1fr] items-baseline gap-3 py-3">
                    <dt className="text-ink-secondary">Homelab</dt>
                    <dd className="text-ink">astral-node (Ubuntu 24.04 · 32GB)</dd>
                  </div>
                </dl>
              </div>

              {/* Featured Recognition Callout */}
              <aside
                aria-label="Featured district recognition"
                className="border border-hairline border-l-4 border-l-accent bg-surface p-5 sm:p-6"
              >
                <p className="font-mono text-[11px] font-semibold text-accent">
                  {FEATURED_RECOGNITION.badge}
                </p>
                <h3 className="mt-2 font-display text-lg font-bold leading-snug tracking-tight text-ink">
                  {FEATURED_RECOGNITION.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  {FEATURED_RECOGNITION.detail}
                </p>
              </aside>
            </div>
          </div>

          {/* Right 3-Beat Narrative — 7 Cols */}
          <div className="lg:col-span-7">
            <div className="divide-y divide-hairline border border-hairline bg-surface">
              {BUILDER_CHAPTERS.map((chapter, idx) => (
                <article key={chapter.id} className="p-6 sm:p-8">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                      <span className="mr-3 font-mono text-xs font-medium text-accent">
                        0{idx + 1}
                      </span>
                      {chapter.title}
                    </h3>
                    <span className="font-mono text-xs text-ink-secondary">
                      {chapter.period}
                    </span>
                  </div>

                  <p className="mt-4 max-w-[60ch] text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                    {chapter.body}
                  </p>

                  <ul className="mt-5 grid gap-1.5 border-l border-hairline pl-4 font-mono text-xs text-ink">
                    {chapter.notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

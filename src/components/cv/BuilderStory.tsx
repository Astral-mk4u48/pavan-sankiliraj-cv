import {
  BUILDER_CHAPTERS,
  EXPERIENCE,
  RECOGNITION,
  SITE_CONFIG,
  SKILL_GROUPS,
} from "@/data/portfolio";

export function BuilderStory() {
  return (
    <section
      id="story"
      data-cad-label="SECTION_STORY"
      className="border-t border-hairline py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-4">
            <div className="lg:sticky lg:top-24">
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                How I Build
              </h2>
              <p className="mt-4 max-w-[38ch] text-sm leading-relaxed text-ink-secondary sm:text-base">
                {SITE_CONFIG.bio}
              </p>

              <dl className="mt-8 divide-y divide-hairline border-y border-hairline font-mono text-xs">
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-ink-secondary">Location</dt>
                  <dd className="text-ink">{SITE_CONFIG.location}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-ink-secondary">School</dt>
                  <dd className="text-right text-ink">Coppell HS 9 · 2030</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-ink-secondary">Handle</dt>
                  <dd className="text-ink">{SITE_CONFIG.handle}</dd>
                </div>
                <div className="flex items-center justify-between gap-4 py-3">
                  <dt className="text-ink-secondary">Honor</dt>
                  <dd className="text-ink">DRSEF 3rd Place</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="lg:col-span-8">
            <div className="divide-y divide-hairline border-y border-hairline">
              {BUILDER_CHAPTERS.map((chapter) => (
                <article
                  key={chapter.id}
                  className="py-10 first:pt-8 last:pb-8 sm:py-12"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
                    <h3 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                      {chapter.title}
                    </h3>
                    <span className="font-mono text-xs text-ink-secondary">
                      {chapter.period}
                    </span>
                  </div>

                  <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-ink-secondary">
                    {chapter.body}
                  </p>

                  <ul className="mt-6 space-y-2 border-l border-hairline pl-4 font-mono text-xs text-ink">
                    {chapter.notes.map((note) => (
                      <li key={note}>{note}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>

            {/* Stack, Experience & Recognition Ledger */}
            <div className="mt-16 grid gap-14">
              <div>
                <h3 className="font-display text-xl font-bold tracking-tight text-ink">
                  Stack
                </h3>
                <dl className="mt-5 divide-y divide-hairline border-y border-hairline">
                  {SKILL_GROUPS.map((group) => (
                    <div
                      key={group.label}
                      className="grid gap-2 py-4 sm:grid-cols-12 sm:items-baseline sm:gap-6"
                    >
                      <dt className="text-sm font-semibold text-ink sm:col-span-4">
                        {group.label}
                      </dt>
                      <dd className="flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-xs text-ink-secondary sm:col-span-8">
                        {group.items.map((item) => (
                          <span key={item}>{item}</span>
                        ))}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>

              <div>
                <h3 className="font-display text-xl font-bold tracking-tight text-ink">
                  Leadership
                </h3>
                <ol className="mt-5 divide-y divide-hairline border-y border-hairline">
                  {EXPERIENCE.map((item) => (
                    <li
                      key={`${item.organization}-${item.role}`}
                      className="grid gap-3 py-6 sm:grid-cols-12 sm:gap-6"
                    >
                      <div className="sm:col-span-5">
                        <h4 className="text-sm font-semibold text-ink">
                          {item.role}
                        </h4>
                        <p className="mt-1 text-sm text-ink-secondary">
                          {item.organization}
                        </p>
                        <p className="mt-1 font-mono text-xs text-ink-secondary">
                          {item.period}
                        </p>
                      </div>
                      <div className="sm:col-span-7">
                        <p className="max-w-[60ch] text-sm leading-relaxed text-ink-secondary">
                          {item.summary}
                        </p>
                        <ul className="mt-3 space-y-1.5 border-l border-hairline pl-3 text-sm text-ink">
                          {item.highlights.map((highlight) => (
                            <li key={highlight}>{highlight}</li>
                          ))}
                        </ul>
                      </div>
                    </li>
                  ))}
                </ol>
              </div>

              <div>
                <h3 className="font-display text-xl font-bold tracking-tight text-ink">
                  Recognition
                </h3>
                <ul className="mt-5 divide-y divide-hairline border-y border-hairline">
                  {RECOGNITION.map((item) => (
                    <li
                      key={item.title}
                      className="grid gap-2 py-5 sm:grid-cols-12 sm:gap-6"
                    >
                      <div className="sm:col-span-9">
                        <h4 className="text-sm font-semibold text-ink">
                          {item.title}
                        </h4>
                        <p className="mt-0.5 text-sm text-ink-secondary">
                          {item.organization}
                        </p>
                        <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-ink-secondary">
                          {item.note}
                        </p>
                      </div>
                      <div className="sm:col-span-3 sm:text-right">
                        <span className="font-mono text-xs text-ink-secondary">
                          {item.year}
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

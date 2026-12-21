import { EXPERIENCE, RECOGNITION, SKILL_GROUPS } from "@/data/portfolio";

export function Credentials() {
  return (
    <>
      <section id="stack" className="border-t border-rule py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl">
              Technical Stack
            </h2>
            <p className="text-sm text-ink-muted">
              Core tools across web systems, Linux ops, and embedded hardware.
            </p>
          </div>
          <dl className="mt-10 divide-y divide-rule border-y border-rule">
            {SKILL_GROUPS.map((group) => (
              <div
                key={group.label}
                className="grid gap-3 py-6 sm:grid-cols-12 sm:items-baseline sm:gap-8"
              >
                <dt className="text-sm font-semibold text-ink sm:col-span-3">
                  {group.label}
                </dt>
                <dd className="flex flex-wrap gap-x-5 gap-y-2 sm:col-span-9">
                  {group.items.map((item) => (
                    <span
                      key={item}
                      className="font-mono text-[13px] text-ink-secondary"
                    >
                      {item}
                    </span>
                  ))}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section id="experience" className="border-t border-rule py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <h2 className="text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl">
            Experience &amp; Leadership
          </h2>
          <ol className="mt-10 space-y-10 border-l border-rule pl-6 sm:pl-8">
            {EXPERIENCE.map((item) => (
              <li
                key={`${item.organization}-${item.role}`}
                className="relative grid gap-3 md:grid-cols-12 md:gap-8"
              >
                <span
                  aria-hidden="true"
                  className="absolute -left-[29px] top-1.5 h-2.5 w-2.5 rounded-full border-2 border-accent bg-page sm:-left-[37px]"
                />
                <div className="md:col-span-4">
                  <h3 className="text-base font-semibold text-ink">
                    {item.role}
                  </h3>
                  <p className="mt-1 text-sm text-ink-secondary">
                    {item.organization}
                  </p>
                  <p className="mt-1 font-mono text-xs text-ink-muted">
                    {item.period}
                  </p>
                </div>
                <div className="md:col-span-8">
                  <p className="max-w-[62ch] text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                    {item.summary}
                  </p>
                  <ul className="mt-3 max-w-[62ch] list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-ink">
                    {item.highlights.map((highlight) => (
                      <li key={highlight}>{highlight}</li>
                    ))}
                  </ul>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="recognition" className="border-t border-rule py-16 sm:py-24">
        <div className="mx-auto max-w-5xl px-5 sm:px-8">
          <h2 className="text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl">
            Recognition &amp; Honors
          </h2>
          <ul className="mt-10 divide-y divide-rule border-y border-rule">
            {RECOGNITION.map((item) => (
              <li
                key={item.title}
                className="grid gap-2 py-7 sm:grid-cols-12 sm:gap-8"
              >
                <div className="sm:col-span-8">
                  <h3 className="text-base font-semibold text-ink">
                    {item.title}
                  </h3>
                  <p className="mt-0.5 text-sm text-ink-secondary">
                    {item.organization}
                  </p>
                  <p className="mt-2 max-w-[62ch] text-sm leading-relaxed text-ink-secondary">
                    {item.note}
                  </p>
                </div>
                <div className="sm:col-span-4 sm:text-right">
                  <span className="font-mono text-xs text-ink-muted">
                    {item.year}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}

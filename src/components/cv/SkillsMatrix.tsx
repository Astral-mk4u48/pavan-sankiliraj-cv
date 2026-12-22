import { SKILL_GROUPS } from "@/data/portfolio";

export function SkillsMatrix() {
  return (
    <section
      id="skills"
      data-cad-section="04 // SKILLS_MATRIX"
      className="border-t border-hairline py-20 sm:py-24"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Technical Arsenal
          </h2>
          <p className="font-mono text-xs text-ink-secondary">
            4-DOMAIN HARDWARE &amp; SOFTWARE SPEC MATRIX
          </p>
        </div>

        <div className="mt-8 grid border-l border-t border-hairline sm:grid-cols-2 lg:grid-cols-4">
          {SKILL_GROUPS.map((group, idx) => (
            <div
              key={group.label}
              className="flex flex-col border-b border-r border-hairline bg-surface"
            >
              <div className="flex items-center justify-between border-b border-hairline bg-elevated px-5 py-3.5">
                <h3 className="text-sm font-semibold text-ink">{group.label}</h3>
                <span className="font-mono text-[11px] text-ink-secondary">
                  0{idx + 1}
                </span>
              </div>
              <ul className="divide-y divide-hairline">
                {group.items.map((item) => (
                  <li
                    key={item}
                    className="px-5 py-2.5 font-mono text-xs text-ink-secondary"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

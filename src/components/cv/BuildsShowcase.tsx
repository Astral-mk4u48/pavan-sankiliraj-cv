"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { PROJECTS, type ProjectItem, type ProjectStatus } from "@/data/portfolio";

type FilterKey = "All" | ProjectStatus;

const STATUS_FILTERS: FilterKey[] = [
  "All",
  "Live",
  "Hardware",
  "In Build",
  "Archived",
];

const STATUS_TAG: Record<ProjectStatus, string> = {
  Live: "[LIVE]",
  Hardware: "[HW]",
  Archived: "[ARCHIVED]",
  "In Build": "[BUILD]",
};

interface BuildsShowcaseProps {
  onOpenSpecs: (project: ProjectItem) => void;
}

export function BuildsShowcase({ onOpenSpecs }: BuildsShowcaseProps) {
  const [filter, setFilter] = useState<FilterKey>("All");
  const [activeSlug, setActiveSlug] = useState<string>(PROJECTS[0]?.slug ?? "");
  const cardRefs = useRef<Record<string, HTMLElement | null>>({});

  const visibleProjects = useMemo(() => {
    if (filter === "All") return PROJECTS;
    return PROJECTS.filter((p) => p.status === filter);
  }, [filter]);

  const resolvedActiveSlug = useMemo(() => {
    if (visibleProjects.some((p) => p.slug === activeSlug)) {
      return activeSlug;
    }
    return visibleProjects[0]?.slug ?? "";
  }, [activeSlug, visibleProjects]);

  useEffect(() => {
    const elements = visibleProjects
      .map((p) => cardRefs.current[p.slug])
      .filter((el): el is HTMLElement => Boolean(el));

    if (elements.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const topEntry = visible[0];
        if (topEntry) {
          const slug = topEntry.target.getAttribute("data-build-slug");
          if (slug) setActiveSlug(slug);
        }
      },
      {
        rootMargin: "-20% 0px -55% 0px",
        threshold: 0.1,
      },
    );

    for (const el of elements) {
      observer.observe(el);
    }

    return () => observer.disconnect();
  }, [visibleProjects]);

  const jumpToBuild = (slug: string) => {
    setActiveSlug(slug);
    const el = cardRefs.current[slug];
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <section
      id="builds"
      data-cad-label="SECTION_BUILDS"
      className="border-t border-hairline py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          {/* Pinned left build index */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
                Selected Builds
              </h2>
              <p className="mt-3 max-w-[40ch] text-sm leading-relaxed text-ink-secondary">
                Every external link is audited. Offline domains and hardware
                builds route to verified GitHub source or specification sheets.
              </p>

              <div
                role="group"
                aria-label="Filter builds by status"
                className="mt-6 flex flex-wrap gap-1.5 border-b border-hairline pb-4"
              >
                {STATUS_FILTERS.map((key) => {
                  const selected = filter === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setFilter(key)}
                      className={`inline-flex min-h-[38px] cursor-pointer items-center whitespace-nowrap border px-3 font-mono text-xs transition-colors ${
                        selected
                          ? "border-ink bg-ink text-canvas"
                          : "border-hairline bg-surface text-ink-secondary hover:border-ink hover:text-ink"
                      }`}
                    >
                      {key}
                    </button>
                  );
                })}
              </div>

              <ol className="divide-y divide-hairline border-b border-hairline">
                {visibleProjects.map((project) => {
                  const isActive = project.slug === resolvedActiveSlug;
                  return (
                    <li key={project.slug}>
                      <button
                        type="button"
                        onClick={() => jumpToBuild(project.slug)}
                        className={`flex min-h-[48px] w-full cursor-pointer items-center justify-between gap-3 border-l-2 py-2.5 pl-3 pr-2 text-left transition-colors ${
                          isActive
                            ? "border-accent bg-surface text-ink"
                            : "border-transparent text-ink-secondary hover:bg-surface/60 hover:text-ink"
                        }`}
                      >
                        <span className="truncate text-sm font-medium">
                          {project.title}
                        </span>
                        <span
                          className={`shrink-0 font-mono text-[11px] ${
                            isActive ? "text-accent" : "text-ink-secondary"
                          }`}
                        >
                          {STATUS_TAG[project.status]}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
          </div>

          {/* Right column hardware/software spec sheets */}
          <div className="space-y-8 lg:col-span-7">
            {visibleProjects.map((project) => {
              const isActive = project.slug === resolvedActiveSlug;
              const hasPublicLink = Boolean(
                project.liveUrl || project.internalRoute,
              );

              return (
                <article
                  key={project.slug}
                  id={`build-${project.slug}`}
                  data-build-slug={project.slug}
                  data-cad-label={`SPEC · ${project.slug}`}
                  ref={(el) => {
                    cardRefs.current[project.slug] = el;
                  }}
                  className={`scroll-mt-20 border bg-surface p-6 sm:p-8 ${
                    isActive ? "border-ink" : "border-hairline"
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-3 border-b border-hairline pb-4">
                    <div>
                      <h3 className="font-display text-xl font-bold tracking-tight text-ink sm:text-2xl">
                        {project.title}
                      </h3>
                      <p className="mt-1 font-mono text-xs text-ink-secondary">
                        {project.category} · {project.year}
                      </p>
                    </div>
                    <span
                      className={`border px-2.5 py-1 font-mono text-[11px] ${
                        project.status === "Live"
                          ? "border-accent text-accent"
                          : "border-hairline bg-canvas text-ink-secondary"
                      }`}
                    >
                      {STATUS_TAG[project.status]}
                    </span>
                  </div>

                  <p className="mt-5 max-w-[62ch] text-sm leading-relaxed text-ink sm:text-[15px]">
                    {project.summary}
                  </p>

                  <div className="mt-5 border-l-2 border-hairline pl-4">
                    <p className="font-mono text-[11px] text-ink-secondary">
                      Architecture Notes
                    </p>
                    <p className="mt-1.5 max-w-[62ch] text-sm leading-relaxed text-ink-secondary">
                      {project.architectureNotes}
                    </p>
                  </div>

                  <dl className="mt-6 grid border-l border-t border-hairline sm:grid-cols-2">
                    {project.specs.map((spec) => (
                      <div
                        key={spec.label}
                        className="border-b border-r border-hairline bg-canvas px-3.5 py-2.5 font-mono text-xs"
                      >
                        <dt className="text-ink-secondary">{spec.label}</dt>
                        <dd className="mt-0.5 text-ink">{spec.value}</dd>
                      </div>
                    ))}
                  </dl>

                  <ul
                    aria-label={`${project.title} stack`}
                    className="mt-5 flex flex-wrap gap-x-4 gap-y-1.5 font-mono text-xs text-ink-secondary"
                  >
                    {project.stack.map((tech) => (
                      <li key={tech}>{tech}</li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-hairline pt-5">
                    {project.internalRoute ? (
                      <Link
                        href={project.internalRoute}
                        className="inline-flex min-h-[40px] items-center whitespace-nowrap bg-accent px-4 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover sm:text-sm"
                      >
                        Launch {project.internalRoute}
                      </Link>
                    ) : null}

                    {project.liveUrl && !project.internalRoute ? (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center whitespace-nowrap border border-ink bg-ink px-4 text-xs font-medium text-canvas transition-colors hover:border-accent hover:bg-accent hover:text-accent-ink sm:text-sm"
                      >
                        Open Live
                      </a>
                    ) : null}

                    {project.repoUrl ? (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-[40px] items-center whitespace-nowrap border border-hairline bg-canvas px-4 text-xs font-medium text-ink transition-colors hover:border-ink sm:text-sm"
                      >
                        Source
                      </a>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => onOpenSpecs(project)}
                      className="inline-flex min-h-[40px] cursor-pointer items-center whitespace-nowrap border border-hairline bg-canvas px-4 text-xs font-medium text-ink-secondary transition-colors hover:border-ink hover:text-ink sm:text-sm"
                    >
                      {hasPublicLink ? "Specs" : "Source / Specs"}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

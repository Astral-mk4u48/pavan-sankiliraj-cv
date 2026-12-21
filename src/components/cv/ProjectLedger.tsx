"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PROJECTS, type ProjectItem } from "@/data/portfolio";

type CategoryFilter = "All" | ProjectItem["category"];

const FILTERS: CategoryFilter[] = [
  "All",
  "Systems",
  "Full-Stack",
  "AI & Hardware",
  "Web",
];

interface SpotlightNarrative {
  slug: string;
  problem: string;
  architecture: string;
  outcome: string;
}

const SPOTLIGHT_NARRATIVES: SpotlightNarrative[] = [
  {
    slug: "astral-node-telemetry",
    problem:
      "I needed live visibility into my headless Ubuntu server without keeping a heavy monitoring stack running on repurposed laptop hardware.",
    architecture:
      "A lightweight PM2 collector pushes structured CPU, memory, and daemon snapshots to Upstash Redis, read by a Next.js dashboard deployed on Vercel.",
    outcome:
      "Fast remote checks of node health and background services from any browser, decoupled from my home network.",
  },
  {
    slug: "rune-health",
    problem:
      "Logging meals and planning workouts across separate spreadsheets and nutrition apps added too much friction to daily tracking.",
    architecture:
      "Next.js paired with Supabase PostgreSQL Row-Level Security, Google OAuth, Resend, and Gemini 2.5 Flash for natural-language food parsing and ingredient swaps.",
    outcome:
      "Shipped 400+ exercises, 500+ customizable recipes, caloric charting, leaderboards, and an interactive coach in one focused web app.",
  },
  {
    slug: "morphing-lattice-tumbleweed-rover",
    problem:
      "Fixed-geometry wind-driven rovers struggle to maintain grip and balance across uneven terrain.",
    architecture:
      "Combines structural simulation, PyTorch optimization, C++ firmware, and ESP32-S3 embedded control around a CAD-modeled morphing lattice.",
    outcome:
      "Active 2026-2027 Dallas Regional Science & Engineering Fair (DRSEF) research platform testing adaptive rolling geometry and terrain anchoring.",
  },
];

export function ProjectLedger() {
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>("All");
  const [expandedSlugs, setExpandedSlugs] = useState<Record<string, boolean>>({});

  const spotlightItems = SPOTLIGHT_NARRATIVES.flatMap((narrative) => {
    const project = PROJECTS.find((item) => item.slug === narrative.slug);
    return project ? [{ project, narrative }] : [];
  });

  const visibleProjects =
    activeFilter === "All"
      ? PROJECTS
      : PROJECTS.filter((project) => project.category === activeFilter);

  function toggleDetails(slug: string) {
    setExpandedSlugs((current) => ({
      ...current,
      [slug]: !current[slug],
    }));
  }

  return (
    <section id="projects" className="border-t border-rule py-16 sm:py-24">
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        {spotlightItems.length > 0 ? (
          <div className="mb-20">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
              <h2 className="text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl">
                Spotlight Builds
              </h2>
              <p className="text-sm text-ink-muted">
                Problem, architecture, and outcome across three flagship systems.
              </p>
            </div>

            <div className="mt-8 divide-y divide-rule border-y border-rule">
              {spotlightItems.map(({ project, narrative }) => (
                <article key={project.slug} className="py-8 sm:py-10">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between">
                    <div>
                      <h3 className="text-lg font-semibold tracking-[-0.01em] text-ink sm:text-xl">
                        {project.title}
                      </h3>
                      <p className="mt-1 font-mono text-xs text-ink-muted">
                        {project.category} / {project.year}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                      {project.liveUrl ? (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center whitespace-nowrap text-sm font-medium text-accent transition-colors hover:text-accent-hover"
                        >
                          Live site
                        </a>
                      ) : null}
                      {project.repoUrl ? (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center whitespace-nowrap text-sm font-medium text-accent transition-colors hover:text-accent-hover"
                        >
                          Source code
                        </a>
                      ) : null}
                    </div>
                  </div>

                  <dl className="mt-6 grid gap-6 md:grid-cols-3 md:gap-8">
                    <div className="border-l border-rule pl-4">
                      <dt className="font-mono text-xs text-ink-muted">Problem</dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                        {narrative.problem}
                      </dd>
                    </div>
                    <div className="border-l border-rule pl-4">
                      <dt className="font-mono text-xs text-ink-muted">
                        Architecture
                      </dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                        {narrative.architecture}
                      </dd>
                    </div>
                    <div className="border-l border-accent pl-4">
                      <dt className="font-mono text-xs text-ink-muted">Outcome</dt>
                      <dd className="mt-1.5 text-sm leading-relaxed text-ink">
                        {narrative.outcome}
                      </dd>
                    </div>
                  </dl>

                  <ul
                    aria-label={`${project.title} stack`}
                    className="mt-5 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-ink-muted"
                  >
                    {project.stack.map((tech) => (
                      <li key={tech}>{tech}</li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        ) : null}

        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl">
              Selected Work
            </h2>
            <p className="mt-1 text-sm text-ink-muted">
              Select a row to open architecture notes and stack details.
            </p>
          </div>
          <div
            role="group"
            aria-label="Filter projects by category"
            className="flex flex-wrap items-center gap-x-4 gap-y-1"
          >
            {FILTERS.map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  aria-pressed={isActive}
                  onClick={() => setActiveFilter(filter)}
                  className={`inline-flex min-h-10 cursor-pointer items-center whitespace-nowrap text-sm transition-colors ${
                    isActive
                      ? "font-medium text-ink underline decoration-accent decoration-2 underline-offset-8"
                      : "text-ink-secondary hover:text-ink"
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </div>

        {visibleProjects.length === 0 ? (
          <p className="mt-8 border-t border-rule pt-8 text-sm text-ink-secondary">
            No projects in this category yet.
          </p>
        ) : (
          <ul className="mt-8 divide-y divide-rule border-y border-rule">
            {visibleProjects.map((project) => {
              const isExpanded = Boolean(expandedSlugs[project.slug]);
              const detailsId = `project-details-${project.slug}`;

              return (
                <li key={project.slug} className="transition-colors hover:bg-surface">
                  <div className="grid gap-3 px-2 py-5 sm:px-3 md:grid-cols-12 md:items-center md:gap-4">
                    <div className="md:col-span-5">
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={detailsId}
                        onClick={() => toggleDetails(project.slug)}
                        className="group inline-flex min-h-10 w-full cursor-pointer items-center justify-between gap-3 text-left"
                      >
                        <span className="text-[15px] font-semibold leading-snug text-ink transition-colors group-hover:text-accent">
                          {project.title}
                        </span>
                      </button>
                    </div>

                    <div className="text-sm text-ink-secondary md:col-span-2">
                      {project.category}
                    </div>

                    <div className="font-mono text-xs text-ink-muted md:col-span-2">
                      {project.year}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 md:col-span-3 md:justify-end">
                      {project.liveUrl ? (
                        <a
                          href={project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center whitespace-nowrap text-sm font-medium text-accent transition-colors hover:text-accent-hover"
                        >
                          Live site
                        </a>
                      ) : null}
                      {project.repoUrl ? (
                        <a
                          href={project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-10 items-center whitespace-nowrap text-sm font-medium text-accent transition-colors hover:text-accent-hover"
                        >
                          Source
                        </a>
                      ) : null}
                      <button
                        type="button"
                        aria-expanded={isExpanded}
                        aria-controls={detailsId}
                        onClick={() => toggleDetails(project.slug)}
                        className="inline-flex min-h-10 cursor-pointer items-center whitespace-nowrap text-sm text-ink-secondary transition-colors hover:text-ink"
                      >
                        {isExpanded ? "Hide details" : "Show details"}
                      </button>
                    </div>
                  </div>

                  <AnimatePresence initial={false}>
                    {isExpanded ? (
                      <motion.div
                        id={detailsId}
                        key={detailsId}
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{
                          duration: 0.24,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                        className="overflow-hidden"
                      >
                        <div className="border-t border-rule bg-surface px-4 py-5 sm:px-5">
                          <p className="max-w-[62ch] text-sm leading-relaxed text-ink-secondary">
                            {project.summary}
                          </p>
                          <p className="mt-2.5 max-w-[62ch] text-sm leading-relaxed text-ink">
                            {project.details}
                          </p>
                          <ul
                            aria-label={`${project.title} stack`}
                            className="mt-4 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-ink-muted"
                          >
                            {project.stack.map((tech) => (
                              <li key={tech}>{tech}</li>
                            ))}
                          </ul>
                        </div>
                      </motion.div>
                    ) : null}
                  </AnimatePresence>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

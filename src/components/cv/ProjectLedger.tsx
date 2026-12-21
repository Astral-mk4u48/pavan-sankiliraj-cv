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

export function ProjectLedger() {
  const [activeFilter, setActiveFilter] = useState<CategoryFilter>("All");
  const [expandedSlugs, setExpandedSlugs] = useState<Record<string, boolean>>({});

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
        <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
          <h2 className="text-2xl font-semibold tracking-[-0.02em] text-ink sm:text-3xl">
            Selected Work
          </h2>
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
          <p className="mt-10 border-t border-rule pt-8 text-sm text-ink-secondary">
            No projects in this category yet.
          </p>
        ) : (
          <ul className="mt-10 divide-y divide-rule border-y border-rule">
            {visibleProjects.map((project) => {
              const isExpanded = Boolean(expandedSlugs[project.slug]);
              const detailsId = `project-details-${project.slug}`;

              return (
                <li
                  key={project.slug}
                  className="py-8 md:flex md:items-start md:gap-8"
                >
                  <div className="md:w-1/4">
                    <h3 className="text-base font-semibold leading-snug text-ink">
                      {project.title}
                    </h3>
                    <p className="mt-1 font-mono text-xs text-ink-muted">
                      {project.year}
                    </p>
                  </div>

                  <div className="mt-3 md:mt-0 md:w-1/2">
                    <p className="max-w-[62ch] text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                      {project.summary}
                    </p>

                    <button
                      type="button"
                      aria-expanded={isExpanded}
                      aria-controls={detailsId}
                      onClick={() => toggleDetails(project.slug)}
                      className="mt-2 inline-flex min-h-10 cursor-pointer items-center whitespace-nowrap text-sm font-medium text-accent transition-colors hover:text-accent-hover"
                    >
                      {isExpanded
                        ? "Hide technical details"
                        : "Show technical details"}
                    </button>

                    <AnimatePresence initial={false}>
                      {isExpanded ? (
                        <motion.div
                          id={detailsId}
                          key={detailsId}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{
                            duration: 0.25,
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className="overflow-hidden"
                        >
                          <p className="max-w-[62ch] pb-2 pt-1 text-sm leading-relaxed text-ink">
                            {project.details}
                          </p>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>

                    <ul
                      aria-label={`${project.title} stack`}
                      className="mt-2 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-ink-muted"
                    >
                      {project.stack.map((tech) => (
                        <li key={tech}>{tech}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 md:mt-0 md:w-1/4 md:flex-col md:items-end md:gap-y-0 md:text-right">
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
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}

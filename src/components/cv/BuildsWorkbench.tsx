"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { ProjectDomain, ProjectStatus } from "@/data/portfolio";
import type { BuildDossierItem } from "@/lib/github";

type DomainFilter = "All" | ProjectDomain;

const DOMAIN_FILTERS: DomainFilter[] = [
  "All",
  "Hardware & Robotics",
  "Full-Stack & AI",
  "Infrastructure",
];

const STATUS_DOT_CLASS: Record<ProjectStatus, string> = {
  LIVE: "bg-accent",
  "IN DEV": "bg-ink",
  HARDWARE: "bg-ink-secondary",
  REPO: "bg-hairline border border-ink-secondary",
  ARCHIVED: "bg-transparent border border-ink-secondary/60",
};

interface BuildsWorkbenchProps {
  builds: BuildDossierItem[];
  isLiveSync: boolean;
  syncedAt: string;
  onOpenSpecs: (build: BuildDossierItem) => void;
  onLaunchDrive: () => void;
}

export function BuildsWorkbench({
  builds,
  isLiveSync,
  syncedAt,
  onOpenSpecs,
  onLaunchDrive,
}: BuildsWorkbenchProps) {
  const [domain, setDomain] = useState<DomainFilter>("All");
  const [selectedSlug, setSelectedSlug] = useState<string>(builds[0]?.slug ?? "");

  const filtered = useMemo(() => {
    if (domain === "All") return builds;
    return builds.filter((item) => item.domain === domain);
  }, [builds, domain]);

  const activeBuild = useMemo(() => {
    return filtered.find((item) => item.slug === selectedSlug) ?? filtered[0] ?? null;
  }, [filtered, selectedSlug]);

  const activeIndex = activeBuild
    ? filtered.findIndex((item) => item.slug === activeBuild.slug)
    : -1;

  return (
    <section id="builds" className="border-t border-hairline py-20 sm:py-28">
      <div className="mx-auto max-w-[1440px] px-4 sm:px-8">
        <div className="flex flex-col gap-4 border-b border-hairline pb-5 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <h2 className="font-display text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
              Builds Dossier
            </h2>
            <p className="mt-2 max-w-[54ch] text-sm text-ink-secondary">
              Select or hover any row to inspect problem framing, architecture,
              hardware specs, and verified endpoints.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span
              title={`Last synced: ${syncedAt}`}
              className="inline-flex min-h-[34px] items-center gap-2 whitespace-nowrap border border-hairline bg-surface px-2.5 font-mono text-[11px] text-ink-secondary"
            >
              <span
                aria-hidden="true"
                className={`h-1.5 w-1.5 ${
                  isLiveSync ? "bg-accent" : "bg-ink-secondary"
                }`}
              />
              {isLiveSync ? "GITHUB SYNC // LIVE" : "GITHUB SYNC // SEED"}
            </span>
          </div>
        </div>

        <div
          role="group"
          aria-label="Filter builds by domain"
          className="mt-4 flex flex-wrap gap-1.5"
        >
          {DOMAIN_FILTERS.map((key) => {
            const active = domain === key;
            return (
              <button
                key={key}
                type="button"
                aria-pressed={active}
                onClick={() => setDomain(key)}
                className={`inline-flex min-h-[38px] cursor-pointer items-center whitespace-nowrap border px-3 font-mono text-xs transition-colors ${
                  active
                    ? "border-ink bg-ink text-canvas"
                    : "border-hairline bg-surface text-ink-secondary hover:border-ink hover:text-ink"
                }`}
              >
                {key}
              </button>
            );
          })}
        </div>

        <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-start lg:gap-8">
          <ol className="divide-y divide-hairline border border-hairline bg-surface lg:col-span-5">
            {filtered.map((item, idx) => {
              const isSelected = activeBuild?.slug === item.slug;
              const num = String(idx + 1).padStart(2, "0");

              return (
                <li key={item.slug}>
                  <button
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedSlug(item.slug)}
                    onMouseEnter={() => setSelectedSlug(item.slug)}
                    onFocus={() => setSelectedSlug(item.slug)}
                    className={`flex min-h-[64px] w-full cursor-pointer items-center justify-between gap-3 border-l-4 px-4 py-3 text-left transition-colors ${
                      isSelected
                        ? "border-l-accent bg-elevated text-ink"
                        : "border-l-transparent text-ink-secondary hover:bg-elevated/60 hover:text-ink"
                    }`}
                  >
                    <div className="flex min-w-0 items-baseline gap-3">
                      <span
                        className={`shrink-0 font-mono text-[11px] ${
                          isSelected ? "text-accent" : "text-ink-secondary"
                        }`}
                      >
                        {num}
                      </span>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">
                          {item.title}
                        </p>
                        <p className="mt-0.5 truncate font-mono text-[11px] text-ink-secondary">
                          {item.year} · {item.domain}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1.5 font-mono text-[10px] ${
                        item.status === "ARCHIVED"
                          ? "text-ink-secondary/70"
                          : "text-ink-secondary"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 ${STATUS_DOT_CLASS[item.status]}`}
                      />
                      <span>{item.status}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div className="lg:col-span-7 lg:sticky lg:top-20">
            <AnimatePresence mode="wait">
              {activeBuild ? (
                <motion.article
                  key={activeBuild.slug}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
                  className="border border-ink bg-surface"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline bg-elevated px-6 py-3 font-mono text-[11px]">
                    <div className="flex items-center gap-3 text-ink-secondary">
                      <span className="text-accent">
                        DOSSIER {String(activeIndex + 1).padStart(2, "0")}
                      </span>
                      <span>·</span>
                      <span>{activeBuild.domain}</span>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 ${
                        activeBuild.status === "ARCHIVED"
                          ? "text-ink-secondary"
                          : "text-ink"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-2 w-2 ${STATUS_DOT_CLASS[activeBuild.status]}`}
                      />
                      {activeBuild.status}
                    </span>
                  </div>

                  <div className="border-b border-hairline p-6 sm:p-8">
                    <div className="flex flex-wrap items-baseline justify-between gap-3">
                      <h3 className="font-display text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
                        {activeBuild.title}
                      </h3>
                      <span className="font-mono text-xs text-ink-secondary">
                        {activeBuild.year}
                      </span>
                    </div>
                    <p className="mt-3 max-w-[60ch] text-sm leading-relaxed text-ink-secondary sm:text-[15px]">
                      {activeBuild.summary}
                    </p>
                  </div>

                  <dl className="divide-y divide-hairline border-b border-hairline sm:grid sm:grid-cols-3 sm:divide-x sm:divide-y-0">
                    <div className="p-5">
                      <dt className="font-mono text-[11px] text-ink-secondary">
                        Problem
                      </dt>
                      <dd className="mt-2 text-xs leading-relaxed text-ink sm:text-[13px]">
                        {activeBuild.problem}
                      </dd>
                    </div>
                    <div className="p-5">
                      <dt className="font-mono text-[11px] text-ink-secondary">
                        Architecture
                      </dt>
                      <dd className="mt-2 text-xs leading-relaxed text-ink sm:text-[13px]">
                        {activeBuild.architecture}
                      </dd>
                    </div>
                    <div className="p-5">
                      <dt className="font-mono text-[11px] text-accent">
                        Outcome
                      </dt>
                      <dd className="mt-2 text-xs leading-relaxed text-ink sm:text-[13px]">
                        {activeBuild.outcome}
                      </dd>
                    </div>
                  </dl>

                  <div className="p-6 sm:p-8">
                    <dl className="grid border-l border-t border-hairline sm:grid-cols-2">
                      {activeBuild.specs.map((spec) => (
                        <div
                          key={spec.label}
                          className="border-b border-r border-hairline bg-canvas px-3.5 py-2.5 font-mono text-xs"
                        >
                          <dt className="text-ink-secondary">{spec.label}</dt>
                          <dd className="mt-0.5 text-ink">{spec.value}</dd>
                        </div>
                      ))}
                    </dl>

                    <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
                      <ul
                        aria-label={`${activeBuild.title} stack`}
                        className="flex flex-wrap gap-x-3 gap-y-1.5 font-mono text-xs text-ink-secondary"
                      >
                        {activeBuild.stack.map((tech) => (
                          <li key={tech}>{tech}</li>
                        ))}
                      </ul>

                      {activeBuild.primaryLanguage || activeBuild.updatedAt ? (
                        <p className="font-mono text-[11px] text-ink-secondary">
                          {activeBuild.primaryLanguage ?? "Repo"}
                          {typeof activeBuild.stargazerCount === "number"
                            ? ` · ${activeBuild.stargazerCount}★`
                            : ""}
                          {activeBuild.updatedAt
                            ? ` · ${activeBuild.updatedAt.slice(0, 10)}`
                            : ""}
                        </p>
                      ) : null}
                    </div>

                    <div className="mt-6 flex flex-wrap items-center gap-2.5 border-t border-hairline pt-5">
                      {activeBuild.internalRoute ? (
                        <button
                          type="button"
                          onClick={onLaunchDrive}
                          className="inline-flex min-h-[42px] cursor-pointer items-center whitespace-nowrap bg-accent px-4 text-xs font-semibold text-accent-ink transition-colors hover:bg-accent-hover sm:text-sm"
                        >
                          Launch {activeBuild.internalRoute}
                        </button>
                      ) : null}

                      {activeBuild.liveUrl && !activeBuild.internalRoute ? (
                        <a
                          href={activeBuild.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center whitespace-nowrap border border-ink bg-ink px-4 text-xs font-medium text-canvas transition-colors hover:border-accent hover:bg-accent hover:text-accent-ink sm:text-sm"
                        >
                          Live Demo
                        </a>
                      ) : null}

                      {activeBuild.repoUrl ? (
                        <a
                          href={activeBuild.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[42px] items-center whitespace-nowrap border border-hairline bg-canvas px-4 text-xs font-medium text-ink transition-colors hover:border-ink sm:text-sm"
                        >
                          GitHub
                        </a>
                      ) : null}

                      <button
                        type="button"
                        onClick={() => onOpenSpecs(activeBuild)}
                        className="inline-flex min-h-[42px] cursor-pointer items-center whitespace-nowrap border border-hairline bg-canvas px-4 text-xs font-medium text-ink-secondary transition-colors hover:border-ink hover:text-ink sm:text-sm"
                      >
                        Specs
                      </button>
                    </div>
                  </div>
                </motion.article>
              ) : null}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

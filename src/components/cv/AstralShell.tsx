"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PROJECTS, SITE_CONFIG, type ProjectItem, type ProjectStatus } from "@/data/portfolio";

interface AstralShellProps {
  open: boolean;
  theme: "light" | "dark";
  cadMode: boolean;
  onToggleOpen: () => void;
  onClose: () => void;
  onSetTheme: (theme: "light" | "dark") => void;
  onToggleCad: () => void;
  onOpenProject: (project: ProjectItem) => void;
  onLaunchDrive: () => void;
}

interface TermLine {
  id: number;
  kind: "cmd" | "out" | "accent" | "warn";
  text: string;
}

const STATUS_TAG: Record<ProjectStatus, string> = {
  Live: "[LIVE]",
  Hardware: "[HW]",
  Archived: "[ARCHIVED]",
  "In Build": "[BUILD]",
};

const BASE_COMMANDS = [
  "help",
  "whoami",
  "projects",
  "ls",
  "open",
  "github",
  "drive",
  "theme",
  "cad",
  "xray",
  "status",
  "neofetch",
  "contact",
  "clear",
];

const QUICK_CHIPS = [
  "help",
  "whoami",
  "projects",
  "status",
  "theme dark",
  "cad",
  "drive",
  "contact",
  "clear",
];

const INITIAL_LINES: TermLine[] = [
  {
    id: 1,
    kind: "accent",
    text: "astral-sh — pavan@astral-node (Ubuntu 24.04 LTS · 32GB DDR4)",
  },
  {
    id: 2,
    kind: "out",
    text: "Type 'help' for commands, 'Tab' to autocomplete, 'Esc' to collapse.",
  },
];

export function AstralShell({
  open,
  theme,
  cadMode,
  onToggleOpen,
  onClose,
  onSetTheme,
  onToggleCad,
  onOpenProject,
  onLaunchDrive,
}: AstralShellProps) {
  const [lines, setLines] = useState<TermLine[]>(INITIAL_LINES);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const idRef = useRef(3);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => {
      inputRef.current?.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines, open]);

  const append = (entries: Omit<TermLine, "id">[]) => {
    setLines((prev) => [
      ...prev,
      ...entries.map((entry) => ({ ...entry, id: idRef.current++ })),
    ]);
  };

  const handleAutocomplete = () => {
    const trimmed = input.trimStart();
    if (!trimmed) return;
    const parts = trimmed.split(/\s+/);

    if (parts.length === 1) {
      const prefix = parts[0].toLowerCase();
      const match = BASE_COMMANDS.find((c) => c.startsWith(prefix));
      if (match) setInput(match);
      return;
    }

    const head = parts[0].toLowerCase();
    const argPrefix = (parts[1] ?? "").toLowerCase();

    if (head === "theme") {
      const match = ["light", "dark"].find((t) => t.startsWith(argPrefix));
      if (match) setInput(`theme ${match}`);
      return;
    }

    if (head === "open") {
      const match = PROJECTS.find((p) =>
        p.slug.toLowerCase().startsWith(argPrefix),
      );
      if (match) setInput(`open ${match.slug}`);
    }
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    setHistory((prev) => [trimmed, ...prev.slice(0, 39)]);
    setHistIdx(-1);
    setInput("");

    const [cmdRaw, ...args] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();

    if (cmd === "clear") {
      setLines([]);
      return;
    }

    const out: Omit<TermLine, "id">[] = [
      { kind: "cmd", text: `pavan@astral-node:~$ ${trimmed}` },
    ];

    if (cmd === "help") {
      out.push(
        { kind: "accent", text: "astral-sh commands:" },
        { kind: "out", text: "  help              List available commands" },
        { kind: "out", text: "  whoami            Profile, location & core stack" },
        { kind: "out", text: "  projects | ls     List verified builds & status tags" },
        { kind: "out", text: "  open <project>    Open verified URL or spec drawer" },
        { kind: "out", text: "  github            Open GitHub & list pinned repos" },
        { kind: "out", text: "  drive             Launch 3D world at /drive" },
        { kind: "out", text: "  theme light|dark  Switch Designer Gray / Obsidian" },
        { kind: "out", text: "  cad | xray        Toggle Engineering CAD overlay" },
        { kind: "out", text: "  status | neofetch astral-node specs & telemetry link" },
        { kind: "out", text: "  contact           Copy me@pavan-sankiliraj.cv" },
        { kind: "out", text: "  clear             Clear terminal history" },
      );
    } else if (cmd === "whoami") {
      out.push(
        { kind: "accent", text: `${SITE_CONFIG.name} (${SITE_CONFIG.handle})` },
        { kind: "out", text: `${SITE_CONFIG.education} · ${SITE_CONFIG.location}` },
        {
          kind: "out",
          text: "Stack: Next.js, TypeScript, FastAPI, Supabase, Docker, Redis, ESP32-S3, C++",
        },
        {
          kind: "out",
          text: "Leadership: Co-Executive & Student Central Technician Operator, Water the Willow",
        },
      );
    } else if (cmd === "projects" || cmd === "ls") {
      out.push({ kind: "accent", text: `Verified builds (${PROJECTS.length}):` });
      for (const project of PROJECTS) {
        out.push({
          kind: "out",
          text: `  ${STATUS_TAG[project.status].padEnd(11, " ")} ${project.slug.padEnd(33, " ")} ${project.title}`,
        });
      }
      out.push({
        kind: "out",
        text: "Run 'open <slug>' to launch live URL or open specification sheet.",
      });
    } else if (cmd === "open") {
      const target = args.join(" ").toLowerCase();
      if (!target) {
        out.push({ kind: "warn", text: "Usage: open <project-slug>. Run 'projects' to list slugs." });
      } else {
        const match = PROJECTS.find(
          (p) =>
            p.slug.toLowerCase() === target ||
            p.title.toLowerCase().includes(target),
        );
        if (!match) {
          out.push({ kind: "warn", text: `No build matched '${target}'. Run 'projects'.` });
        } else if (match.internalRoute) {
          out.push({ kind: "accent", text: `Routing to ${match.internalRoute}...` });
          append(out);
          onLaunchDrive();
          return;
        } else if (match.liveUrl) {
          window.open(match.liveUrl, "_blank", "noopener,noreferrer");
          out.push({
            kind: "accent",
            text: `Opened verified endpoint: ${match.liveUrl}`,
          });
        } else {
          onOpenProject(match);
          out.push({
            kind: "accent",
            text: `Opened spec sheet for ${match.title} ${STATUS_TAG[match.status]}`,
          });
        }
      }
    } else if (cmd === "github") {
      window.open(SITE_CONFIG.githubUrl, "_blank", "noopener,noreferrer");
      out.push(
        { kind: "accent", text: `Opened ${SITE_CONFIG.githubUrl}` },
        { kind: "out", text: "  astral-node-telemetry       Homelab observability" },
        { kind: "out", text: "  multi-tenant-event-analytics Event & webhook platform" },
        { kind: "out", text: "  pavan-sankiliraj-cv         Editorial CV + /drive engine" },
        { kind: "out", text: "  aurahealth                  Rune Health full-stack app" },
        { kind: "out", text: "  Pavan-IoT-Bridge            ESP32-S3 hardware bridge" },
      );
    } else if (cmd === "drive") {
      out.push({ kind: "accent", text: "Launching 3D studio at /drive..." });
      append(out);
      window.setTimeout(() => onLaunchDrive(), 140);
      return;
    } else if (cmd === "theme") {
      const mode = (args[0] ?? "").toLowerCase();
      if (mode === "light" || mode === "gray") {
        onSetTheme("light");
        out.push({ kind: "accent", text: "Theme switched -> Designer Gray (light)" });
      } else if (mode === "dark" || mode === "obsidian") {
        onSetTheme("dark");
        out.push({ kind: "accent", text: "Theme switched -> Nocturnal Obsidian (dark)" });
      } else if (!mode) {
        const next = theme === "light" ? "dark" : "light";
        onSetTheme(next);
        out.push({
          kind: "accent",
          text: `Theme toggled -> ${next === "light" ? "Designer Gray (light)" : "Nocturnal Obsidian (dark)"}`,
        });
      } else {
        out.push({ kind: "warn", text: "Usage: theme light | theme dark" });
      }
    } else if (cmd === "cad" || cmd === "xray") {
      onToggleCad();
      out.push({
        kind: "accent",
        text: `CAD Blueprint Overlay -> ${!cadMode ? "ON" : "OFF"}`,
      });
    } else if (cmd === "status" || cmd === "neofetch") {
      out.push(
        { kind: "accent", text: "pavan@astral-node" },
        { kind: "out", text: "  Hardware:  Dell Latitude 7480 (headless bare-metal)" },
        { kind: "out", text: "  OS:        Ubuntu 24.04 LTS x86_64" },
        { kind: "out", text: "  Memory:    32GB DDR4" },
        { kind: "out", text: "  Storage:   1.6TB total" },
        { kind: "out", text: "  Services:  Docker · Tailscale · PM2 · Upstash Redis" },
        { kind: "out", text: "  Telemetry: https://astral-node-telemetry.vercel.app" },
      );
    } else if (cmd === "contact") {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText(SITE_CONFIG.email)
          .then(() => {
            append([
              {
                kind: "accent",
                text: `Copied ${SITE_CONFIG.email} to clipboard.`,
              },
            ]);
          })
          .catch(() => {
            append([
              {
                kind: "warn",
                text: `Clipboard unavailable. Email: ${SITE_CONFIG.email}`,
              },
            ]);
          });
        out.push({ kind: "out", text: `Copying ${SITE_CONFIG.email}...` });
      } else {
        out.push({ kind: "accent", text: `Email: ${SITE_CONFIG.email}` });
      }
    } else {
      out.push({
        kind: "warn",
        text: `astral-sh: command not found: ${cmd}. Try 'help'.`,
      });
    }

    append(out);
  };

  return (
    <div
      data-cad-label="DOCKED_SHELL · astral-sh"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-hairline bg-surface"
    >
      {/* Collapsed / header bar (40px) */}
      <button
        type="button"
        aria-expanded={open}
        aria-controls="astral-sh-panel"
        onClick={onToggleOpen}
        className="flex h-10 w-full cursor-pointer items-center justify-between gap-3 px-4 text-left font-mono text-xs transition-colors hover:bg-elevated sm:px-6"
      >
        <div className="flex min-w-0 items-center gap-2.5">
          <span
            aria-hidden="true"
            className="h-2 w-2 shrink-0 bg-accent"
          />
          <span className="truncate text-ink">
            pavan@astral-node:~$
          </span>
          <span
            aria-hidden="true"
            className="astral-cursor-blink inline-block h-3.5 w-1.5 shrink-0 bg-accent"
          />
          {cadMode ? (
            <span className="hidden border border-accent px-1.5 py-0.5 text-[10px] text-accent sm:inline">
              CAD
            </span>
          ) : null}
          {theme === "dark" ? (
            <span className="hidden border border-hairline px-1.5 py-0.5 text-[10px] text-ink-secondary sm:inline">
              DARK
            </span>
          ) : null}
        </div>

        <span className="shrink-0 whitespace-nowrap text-[11px] text-ink-secondary">
          {open ? "Esc to collapse" : "Press / or click to open"}
        </span>
      </button>

      {/* Expandable drawer */}
      <AnimatePresence initial={false}>
        {open ? (
          <motion.div
            id="astral-sh-panel"
            key="astral-sh-panel"
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "min(320px, 68svh)", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 420,
              damping: 38,
              mass: 0.9,
            }}
            className="flex flex-col overflow-hidden border-t border-hairline bg-canvas"
          >
            <div
              ref={scrollRef}
              onClick={() => inputRef.current?.focus({ preventScroll: true })}
              className="flex-1 space-y-1 overflow-y-auto px-4 py-3 font-mono text-xs leading-relaxed sm:px-6"
            >
              {lines.map((line) => (
                <pre
                  key={line.id}
                  className={`whitespace-pre-wrap break-words font-mono text-xs ${
                    line.kind === "cmd"
                      ? "text-ink"
                      : line.kind === "accent"
                        ? "text-accent"
                        : line.kind === "warn"
                          ? "text-ink"
                          : "text-ink-secondary"
                  }`}
                >
                  {line.text}
                </pre>
              ))}
            </div>

            <div className="flex flex-wrap gap-1.5 border-t border-hairline bg-surface px-4 py-2 sm:px-6">
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => runCommand(chip)}
                  className="inline-flex min-h-[28px] cursor-pointer items-center whitespace-nowrap border border-hairline bg-canvas px-2 font-mono text-[11px] text-ink-secondary transition-colors hover:border-ink hover:text-ink"
                >
                  {chip}
                </button>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCommand(input);
              }}
              className="flex items-center gap-2 border-t border-hairline bg-surface px-4 py-2.5 sm:px-6"
            >
              <span className="shrink-0 font-mono text-xs text-accent">
                pavan@astral-node:~$
              </span>
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowUp") {
                    e.preventDefault();
                    const next = Math.min(histIdx + 1, history.length - 1);
                    if (history[next]) {
                      setHistIdx(next);
                      setInput(history[next]);
                    }
                  } else if (e.key === "ArrowDown") {
                    e.preventDefault();
                    const next = histIdx - 1;
                    if (next < 0) {
                      setHistIdx(-1);
                      setInput("");
                    } else if (history[next]) {
                      setHistIdx(next);
                      setInput(history[next]);
                    }
                  } else if (e.key === "Tab") {
                    e.preventDefault();
                    handleAutocomplete();
                  } else if (e.key === "Escape") {
                    e.preventDefault();
                    onClose();
                  }
                }}
                autoComplete="off"
                spellCheck={false}
                aria-label="astral-sh command input"
                placeholder="help, whoami, open astral-node-telemetry, theme dark, cad..."
                className="w-full bg-transparent font-mono text-xs text-ink outline-none placeholder:text-ink-secondary/60"
              />
            </form>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}

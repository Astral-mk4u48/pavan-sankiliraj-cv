"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SITE_CONFIG } from "@/data/portfolio";
import type { BuildDossierItem } from "@/lib/github";

interface AstralShellProps {
  open: boolean;
  builds: BuildDossierItem[];
  theme: "light" | "dark";
  onOpen: () => void;
  onClose: () => void;
  onSetTheme: (theme: "light" | "dark") => void;
  onOpenProject: (build: BuildDossierItem) => void;
  onLaunchDrive: () => void;
}

interface TermLine {
  id: number;
  kind: "cmd" | "out" | "accent" | "warn";
  text: string;
}

const BASE_COMMANDS = [
  "help",
  "whoami",
  "projects",
  "ls",
  "open",
  "github",
  "drive",
  "theme",
  "status",
  "neofetch",
  "contact",
  "clear",
];

const QUICK_CHIPS = [
  "whoami",
  "projects",
  "theme dark",
  "theme light",
  "drive",
  "contact",
];

const INITIAL_LINES: TermLine[] = [
  {
    id: 1,
    kind: "accent",
    text: "astral-sh — pavan@astral-node (Ubuntu 24.04 LTS)",
  },
  {
    id: 2,
    kind: "out",
    text: "Type 'help' for commands, 'Tab' to autocomplete, 'Esc' to close.",
  },
];

export function AstralShell({
  open,
  builds,
  theme,
  onOpen,
  onClose,
  onSetTheme,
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
      const match = builds.find((b) =>
        b.slug.toLowerCase().startsWith(argPrefix),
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
        { kind: "out", text: "  help              List commands" },
        { kind: "out", text: "  whoami            Profile & core stack" },
        { kind: "out", text: "  projects | ls     List synced builds" },
        { kind: "out", text: "  open <project>    Open URL or specs" },
        { kind: "out", text: "  github            Open GitHub profile" },
        { kind: "out", text: "  drive             Open 3D world (/drive)" },
        { kind: "out", text: "  theme dark|light  Switch site palette" },
        { kind: "out", text: "  status | neofetch astral-node specs" },
        { kind: "out", text: "  contact           Copy email address" },
        { kind: "out", text: "  clear             Clear output" },
      );
    } else if (cmd === "whoami") {
      out.push(
        { kind: "accent", text: `${SITE_CONFIG.name} (${SITE_CONFIG.handle})` },
        { kind: "out", text: `${SITE_CONFIG.education}` },
        {
          kind: "out",
          text: "Focus: Robotics, CS&E & AI · astral-node · ESP32-S3 · Next.js",
        },
        {
          kind: "out",
          text: "CTO @ A4A · Co-Exec @ Water the Willow (501(c)(3))",
        },
      );
    } else if (cmd === "projects" || cmd === "ls") {
      out.push({ kind: "accent", text: `Builds (${builds.length}):` });
      for (const b of builds) {
        out.push({
          kind: "out",
          text: `[${b.status}]`.padEnd(11, " ") + `${b.slug} — ${b.title}`,
        });
      }
      out.push({
        kind: "out",
        text: "Run 'open <slug>' to view demo or specs.",
      });
    } else if (cmd === "open") {
      const target = args.join(" ").toLowerCase();
      if (!target) {
        out.push({
          kind: "warn",
          text: "Usage: open <slug>. Run 'projects' first.",
        });
      } else {
        const match = builds.find(
          (b) =>
            b.slug.toLowerCase() === target ||
            b.title.toLowerCase().includes(target),
        );
        if (!match) {
          out.push({ kind: "warn", text: `No build matched '${target}'.` });
        } else if (match.internalRoute) {
          out.push({ kind: "accent", text: "Loading /drive..." });
          append(out);
          onLaunchDrive();
          return;
        } else if (match.liveUrl) {
          window.open(match.liveUrl, "_blank", "noopener,noreferrer");
          out.push({ kind: "accent", text: `Opened ${match.liveUrl}` });
        } else {
          onOpenProject(match);
          out.push({
            kind: "accent",
            text: `Opened specs for ${match.title} [${match.status}]`,
          });
        }
      }
    } else if (cmd === "github") {
      window.open(SITE_CONFIG.githubUrl, "_blank", "noopener,noreferrer");
      out.push({ kind: "accent", text: `Opened ${SITE_CONFIG.githubUrl}` });
    } else if (cmd === "drive") {
      out.push({ kind: "accent", text: "Loading /drive..." });
      append(out);
      // Full navigation ensures 3D foliage/leaves initialize cleanly.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/drive");
      return;
    } else if (cmd === "theme") {
      const mode = (args[0] ?? "").toLowerCase();
      if (mode === "light" || mode === "gray") {
        onSetTheme("light");
        out.push({ kind: "accent", text: "Theme -> Designer Gray" });
      } else if (mode === "dark" || mode === "obsidian") {
        onSetTheme("dark");
        out.push({ kind: "accent", text: "Theme -> Nocturnal Obsidian" });
      } else if (!mode) {
        const next = theme === "light" ? "dark" : "light";
        onSetTheme(next);
        out.push({
          kind: "accent",
          text: `Theme -> ${next === "light" ? "Designer Gray" : "Nocturnal Obsidian"}`,
        });
      } else {
        out.push({ kind: "warn", text: "Usage: theme dark | theme light" });
      }
    } else if (cmd === "status" || cmd === "neofetch") {
      out.push(
        { kind: "accent", text: "pavan@astral-node" },
        { kind: "out", text: "  Hardware: Dell Latitude 7480" },
        { kind: "out", text: "  OS:       Ubuntu 24.04 LTS x86_64" },
        { kind: "out", text: "  Memory:   32GB DDR4" },
        { kind: "out", text: "  Storage:  M.2 SATA + dual-bay 2TB HDD dock" },
        { kind: "out", text: "  Services: Docker · Tailscale · PM2 · Redis" },
        { kind: "out", text: "  Live:     astral-node-telemetry.vercel.app" },
      );
    } else if (cmd === "contact") {
      if (navigator.clipboard?.writeText) {
        navigator.clipboard
          .writeText(SITE_CONFIG.email)
          .then(() => {
            append([
              { kind: "accent", text: `Copied ${SITE_CONFIG.email}` },
            ]);
          })
          .catch(() => {
            append([
              { kind: "warn", text: `Email: ${SITE_CONFIG.email}` },
            ]);
          });
        out.push({ kind: "out", text: `Copying ${SITE_CONFIG.email}...` });
      } else {
        out.push({ kind: "accent", text: `Email: ${SITE_CONFIG.email}` });
      }
    } else {
      out.push({
        kind: "warn",
        text: `astral-sh: not found: ${cmd}. Try 'help'.`,
      });
    }

    append(out);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2.5">
      <AnimatePresence>
        {open ? (
          <motion.section
            key="astral-widget-panel"
            role="dialog"
            aria-label="astral-sh interactive terminal"
            initial={{ opacity: 0, y: 12, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{
              type: "spring",
              stiffness: 420,
              damping: 34,
              mass: 0.85,
            }}
            className="flex h-[min(420px,72svh)] w-[min(400px,calc(100vw-2.5rem))] flex-col overflow-hidden border border-ink bg-canvas shadow-[0_12px_36px_var(--shadow-tint)]"
          >
            {/* Header bar */}
            <div className="flex h-10 shrink-0 items-center justify-between border-b border-hairline bg-surface px-3.5 font-mono text-xs">
              <div className="flex items-center gap-2">
                <span aria-hidden="true" className="h-2 w-2 bg-accent" />
                <span className="text-ink">pavan@astral-node:~</span>
              </div>
              <button
                type="button"
                aria-label="Minimize terminal"
                onClick={onClose}
                className="inline-flex h-7 w-7 cursor-pointer items-center justify-center border border-transparent text-sm text-ink-secondary transition-colors hover:border-hairline hover:bg-elevated hover:text-ink"
              >
                ×
              </button>
            </div>

            {/* Output area */}
            <div
              ref={scrollRef}
              onClick={() => inputRef.current?.focus({ preventScroll: true })}
              className="flex-1 space-y-1 overflow-y-auto px-3.5 py-3 font-mono text-[11px] leading-relaxed"
            >
              {lines.map((line) => (
                <pre
                  key={line.id}
                  className={`whitespace-pre-wrap break-words font-mono text-[11px] ${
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

            {/* Quick-command chips */}
            <div className="flex flex-wrap gap-1 border-t border-hairline bg-surface px-3 py-2">
              {QUICK_CHIPS.map((chip) => (
                <button
                  key={chip}
                  type="button"
                  onClick={() => runCommand(chip)}
                  className="inline-flex min-h-[26px] cursor-pointer items-center whitespace-nowrap border border-hairline bg-canvas px-2 font-mono text-[10px] text-ink-secondary transition-colors hover:border-ink hover:text-ink"
                >
                  {chip}
                </button>
              ))}
            </div>

            {/* Command input */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                runCommand(input);
              }}
              className="flex items-center gap-2 border-t border-hairline bg-surface px-3.5 py-2.5"
            >
              <span className="shrink-0 font-mono text-[11px] text-accent">
                ~$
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
                placeholder="help, theme dark, drive..."
                className="w-full bg-transparent font-mono text-[11px] text-ink outline-none placeholder:text-ink-secondary/60"
              />
            </form>
          </motion.section>
        ) : null}
      </AnimatePresence>

      {/* Collapsed floating launcher button */}
      <button
        type="button"
        aria-expanded={open}
        aria-label={open ? "Close astral-sh terminal" : "Open astral-sh terminal"}
        onClick={open ? onClose : onOpen}
        className="inline-flex min-h-[42px] cursor-pointer items-center gap-2.5 whitespace-nowrap border border-hairline bg-surface px-3.5 font-mono text-xs text-ink shadow-[0_6px_20px_var(--shadow-tint)] transition-colors hover:border-ink hover:bg-elevated"
      >
        <span aria-hidden="true" className="h-2 w-2 bg-accent" />
        <span>&gt;_ astral-sh</span>
      </button>
    </div>
  );
}

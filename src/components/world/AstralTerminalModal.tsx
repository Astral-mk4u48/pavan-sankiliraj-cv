"use client";

import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { PROJECTS, SITE_CONFIG, type ProjectItem } from "@/data/portfolio";

export type TerminalZoneId =
  | "landing"
  | "projects"
  | "career"
  | "lab"
  | "bowling"
  | "social"
  | "circuit"
  | "overlook";

interface AstralTerminalModalProps {
  accent: string;
  shardsCount: number;
  shardsTotal: number;
  bestLapMs: number | null;
  overdrive: boolean;
  lowGravity: boolean;
  onClose: () => void;
  onTeleport: (zone: TerminalZoneId) => void;
  onToggleBoost: () => void;
  onToggleGravity: () => void;
  onOpenProject: (project: ProjectItem) => void;
}

interface TermLine {
  id: number;
  kind: "cmd" | "out" | "accent" | "warn";
  text: string;
}

const ZONE_ALIASES: Record<string, TerminalZoneId> = {
  spawn: "landing",
  landing: "landing",
  projects: "projects",
  timeline: "career",
  career: "career",
  lab: "lab",
  "astral-node": "lab",
  contact: "social",
  social: "social",
  proving: "bowling",
  bowling: "bowling",
  tnt: "bowling",
  circuit: "circuit",
  track: "circuit",
  overlook: "overlook",
  robotics: "overlook",
};

const QUICK_COMMANDS = ["neofetch", "projects", "ls", "tp circuit", "boost"];

function formatLap(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms)) return "--:--.--";
  const totalSec = ms / 1000;
  const mins = Math.floor(totalSec / 60);
  const secs = Math.floor(totalSec % 60);
  const cs = Math.floor((totalSec - Math.floor(totalSec)) * 100);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}

const INITIAL_LINES: TermLine[] = [
  {
    id: 1,
    kind: "accent",
    text: "astral-node LTS 24.04 — Interactive Portfolio Shell",
  },
  {
    id: 2,
    kind: "out",
    text: "Type 'help' for commands, 'neofetch' for specs, or 'exit' to resume driving.",
  },
];

export default function AstralTerminalModal({
  accent,
  shardsCount,
  shardsTotal,
  bestLapMs,
  overdrive,
  lowGravity,
  onClose,
  onTeleport,
  onToggleBoost,
  onToggleGravity,
  onOpenProject,
}: AstralTerminalModalProps) {
  const [lines, setLines] = useState<TermLine[]>(INITIAL_LINES);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const idRef = useRef(3);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    window.setTimeout(() => inputRef.current?.focus(), 20);
  }, []);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const append = (entries: Omit<TermLine, "id">[]) => {
    setLines((prev) => [
      ...prev,
      ...entries.map((entry) => ({ ...entry, id: idRef.current++ })),
    ]);
  };

  const runCommand = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    setHistory((prev) => [trimmed, ...prev.slice(0, 29)]);
    setHistIdx(-1);
    setInput("");

    const [cmdRaw, ...args] = trimmed.split(/\s+/);
    const cmd = cmdRaw.toLowerCase();

    if (cmd === "clear") {
      setLines([]);
      return;
    }

    if (cmd === "exit" || cmd === "quit") {
      onClose();
      return;
    }

    const out: Omit<TermLine, "id">[] = [
      { kind: "cmd", text: `astral@astral-node:~$ ${trimmed}` },
    ];

    if (cmd === "help") {
      out.push(
        { kind: "accent", text: "Available commands:" },
        { kind: "out", text: "  help              Show this command list" },
        { kind: "out", text: "  whoami            Print identity & focus" },
        { kind: "out", text: "  neofetch          ASCII specs & live world stats" },
        { kind: "out", text: "  projects          List all shipped projects" },
        { kind: "out", text: "  open <slug>       Open a project modal" },
        { kind: "out", text: "  ls                List active island zones" },
        { kind: "out", text: "  tp <zone>         Teleport rover to any zone" },
        { kind: "out", text: "  boost             Toggle Overdrive Turbo Boost" },
        { kind: "out", text: "  gravity           Toggle Low-Gravity physics" },
        { kind: "out", text: "  clear / exit      Clear output or resume driving" },
      );
    } else if (cmd === "whoami") {
      out.push(
        { kind: "accent", text: `${SITE_CONFIG.name} (${SITE_CONFIG.handle})` },
        { kind: "out", text: `${SITE_CONFIG.education} — Coppell, TX` },
        {
          kind: "out",
          text: "Full-stack systems, Ubuntu 24.04 homelab (astral-node), and robotics engineering.",
        },
        { kind: "out", text: `Contact: ${SITE_CONFIG.email}` },
      );
    } else if (cmd === "neofetch") {
      out.push(
        { kind: "accent", text: "    /\\        astral@astral-node" },
        { kind: "accent", text: "   /  \\       -------------------" },
        { kind: "out", text: "  / /\\ \\      OS: Ubuntu 24.04 LTS x86_64" },
        { kind: "out", text: " / ____ \\     Host: astral-node Homelab (1.6TB)" },
        { kind: "out", text: "/_/    \\_\\    Stack: Next.js · TypeScript · Docker · PM2" },
        { kind: "out", text: "              Honors: DRSEF 3rd Place (Physics & Astronomy)" },
        { kind: "out", text: `              Data Shards: ${shardsCount}/${shardsTotal}` },
        { kind: "out", text: `              Best Lap: ${formatLap(bestLapMs)}` },
        {
          kind: "accent",
          text: `              Modes: Overdrive=${overdrive ? "ON" : "OFF"} | LowGrav=${lowGravity ? "ON" : "OFF"}`,
        },
      );
    } else if (cmd === "projects") {
      out.push({ kind: "accent", text: `Projects (${PROJECTS.length}):` });
      for (const p of PROJECTS) {
        out.push({
          kind: "out",
          text: `  ${p.slug.padEnd(32, " ")} ${p.title} (${p.year})`,
        });
      }
      out.push({ kind: "warn", text: "Tip: run 'open <slug>' to inspect details." });
    } else if (cmd === "open") {
      const slug = (args[0] ?? "").toLowerCase();
      const found = PROJECTS.find((p) => p.slug.toLowerCase() === slug);
      if (found) {
        onClose();
        onOpenProject(found);
        return;
      }
      out.push({ kind: "warn", text: `Project not found: '${slug || "(empty)"}'. Run 'projects'.` });
    } else if (cmd === "ls") {
      out.push(
        { kind: "accent", text: "island/zones/" },
        { kind: "out", text: "  spawn        projects     timeline     lab" },
        { kind: "out", text: "  contact      proving      circuit      overlook" },
      );
    } else if (cmd === "tp") {
      const target = (args[0] ?? "").toLowerCase();
      const mapped = ZONE_ALIASES[target];
      if (mapped) {
        onTeleport(mapped);
        onClose();
        return;
      }
      out.push({
        kind: "warn",
        text: `Unknown zone '${target}'. Run 'ls' for valid names.`,
      });
    } else if (cmd === "boost") {
      onToggleBoost();
      out.push({
        kind: "accent",
        text: `Overdrive Boost toggled -> ${!overdrive ? "ENABLED" : "STANDARD"}`,
      });
    } else if (cmd === "gravity") {
      onToggleGravity();
      out.push({
        kind: "accent",
        text: `Gravity mode toggled -> ${!lowGravity ? "LOW (-4.2 m/s²)" : "NORMAL (-9.81 m/s²)"}`,
      });
    } else {
      out.push({
        kind: "warn",
        text: `bash: ${cmd}: command not found. Try 'help'.`,
      });
    }

    append(out);
  };

  return (
    <motion.div
      key="astral-terminal"
      role="dialog"
      aria-modal="true"
      aria-label="astral-node Linux Terminal"
      initial={{ opacity: 0, scale: 0.97, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97, y: 12 }}
      transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
      style={{
        borderColor: `${accent}88`,
        boxShadow: `0 22px 60px rgba(0,0,0,0.72), 0 0 28px ${accent}22`,
      }}
      className="pointer-events-auto fixed left-1/2 top-1/2 z-50 flex h-[min(460px,78svh)] w-[min(680px,calc(100vw-2rem))] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border bg-[#0C1018]/97 font-mono text-xs text-[#E2E8F0] backdrop-blur-md"
    >
      <div className="flex items-center justify-between border-b border-[#222B3C] bg-[#131926] px-4 py-2.5">
        <div className="flex items-center gap-2">
          <span className="h-2.5 w-2.5 rounded-full bg-[#D92638]" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#E5A96D]" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#22D3EE]" aria-hidden="true" />
          <span className="ml-2 text-[11px] font-semibold text-white">
            astral@astral-node:~
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded border border-[#2A3142] bg-[#1A2233] px-2 py-0.5 text-[11px] text-[#CBD5E1] hover:border-[#CBD5E1] hover:text-white"
        >
          Esc
        </button>
      </div>

      <div
        ref={scrollRef}
        onClick={() => inputRef.current?.focus()}
        className="flex-1 space-y-1 overflow-auto p-4 leading-relaxed"
      >
        {lines.map((line) => (
          <pre
            key={line.id}
            style={line.kind === "accent" ? { color: accent } : undefined}
            className={`whitespace-pre-wrap font-mono text-[12px] ${
              line.kind === "cmd"
                ? "text-[#22D3EE]"
                : line.kind === "warn"
                  ? "text-[#FBBF24]"
                  : line.kind === "out"
                    ? "text-[#CBD5E1]"
                    : "font-semibold"
            }`}
          >
            {line.text}
          </pre>
        ))}
      </div>

      <div className="flex flex-wrap gap-1.5 border-t border-[#1E2534] bg-[#0F141F] px-3 py-2">
        {QUICK_COMMANDS.map((q) => (
          <button
            key={q}
            type="button"
            onClick={() => runCommand(q)}
            className="cursor-pointer rounded border border-[#2A3142] bg-[#161D2C] px-2 py-0.5 text-[10px] text-[#CBD5E1] hover:border-[#22D3EE] hover:text-white"
          >
            {q}
          </button>
        ))}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          runCommand(input);
        }}
        className="flex items-center gap-2 border-t border-[#222B3C] bg-[#0A0E16] px-4 py-2.5"
      >
        <span className="shrink-0 text-[12px]" style={{ color: accent }}>
          astral@astral-node:~$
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
            } else if (e.key === "Escape") {
              e.preventDefault();
              e.stopPropagation();
              onClose();
            }
          }}
          autoComplete="off"
          spellCheck={false}
          aria-label="Terminal command input"
          className="w-full bg-transparent text-[12px] text-white outline-none placeholder-[#475569]"
          placeholder="type 'help' or 'neofetch'..."
        />
      </form>
    </motion.div>
  );
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  PROJECTS,
  RECOGNITION,
  SITE_CONFIG,
  SKILL_GROUPS,
  type ProjectItem,
} from "@/data/portfolio";
import {
  SPOTIFY_PLAYLIST_URL,
  toSpotifyEmbedUrl,
} from "@/components/world/jukeboxConfig";
import AstralTerminalModal, {
  type TerminalZoneId,
} from "@/components/world/AstralTerminalModal";

interface WorldCanvasProps {
  onExit: () => void;
}

type WaypointId = TerminalZoneId;
type AtmosphereId = "roseDusk" | "goldenDay" | "midnightLab";
type PaintId =
  | "crimsonObsidian"
  | "studioWhite"
  | "emeraldCarbon"
  | "roseChrome"
  | "overclockedCyan"
  | "astralStarfield";

interface Waypoint {
  id: WaypointId;
  label: string;
  note: string;
}

interface PaintOption {
  id: PaintId;
  label: string;
  swatch: string;
  trim: string;
  threshold: number;
}

interface ToastItem {
  id: string;
  title: string;
  message: string;
  action?: "flip";
}

const WAYPOINTS: Waypoint[] = [
  { id: "landing", label: "Spawn", note: "PAVAN SANKILIRAJ" },
  { id: "projects", label: "Projects", note: `${PROJECTS.length} builds` },
  { id: "career", label: "Floor Timeline", note: "2024–2027" },
  { id: "lab", label: "astral-node Lab", note: "Terminal [T]" },
  { id: "circuit", label: "Astral Circuit", note: "Time-trial" },
  { id: "overlook", label: "Robotics Overlook", note: "Hardware scan" },
  {
    id: "bowling",
    label: "Proving Grounds",
    note: "Ramp & TNT",
  },
  { id: "social", label: "Contact Plaza", note: "6 pedestals" },
];

const OVERLOOK_SPECS = [
  {
    tag: "DRSEF 2026–2027",
    title: "Morphing Lattice Tumbleweed Rover",
    detail:
      "AI-optimized compliant lattice shell designed for wind-driven planetary locomotion across rough terrain.",
    slug: "morphing-lattice-tumbleweed-rover",
    accent: "#E8799B",
  },
  {
    tag: "TSA HARDWARE MODEL",
    title: "ESP32-S3 StarkCore Display",
    detail:
      "Embedded microcontroller dashboard with radial telemetry UI, live sensor polling, and custom C++ firmware.",
    slug: "esp32-microcontroller-frameworks",
    accent: "#22D3EE",
  },
  {
    tag: "INFRASTRUCTURE",
    title: "ReBoot Servers & astral-node",
    detail:
      "Self-hosted headless Ubuntu 24.04 LTS homelab orchestrating Docker, PM2, 1.6TB storage, and Tailscale mesh.",
    slug: "astral-node-telemetry",
    accent: "#00DD72",
  },
];

function formatLapTime(ms: number | null): string {
  if (ms === null || !Number.isFinite(ms)) return "--:--.--";
  const totalSec = ms / 1000;
  const mins = Math.floor(totalSec / 60);
  const secs = Math.floor(totalSec % 60);
  const cs = Math.floor((totalSec - Math.floor(totalSec)) * 100);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}.${String(cs).padStart(2, "0")}`;
}

const SPOTIFY_EMBED_URL = toSpotifyEmbedUrl(SPOTIFY_PLAYLIST_URL);

const ATMOSPHERES: { id: AtmosphereId; label: string; swatch: string }[] = [
  { id: "roseDusk", label: "Rose Dusk", swatch: "#E8799B" },
  { id: "goldenDay", label: "Golden Day", swatch: "#E5A96D" },
  { id: "midnightLab", label: "Midnight Lab", swatch: "#60A5FA" },
];

const ACCENT_BY_ATMOSPHERE: Record<AtmosphereId, string> = {
  roseDusk: "#E8799B",
  goldenDay: "#E5A96D",
  midnightLab: "#60A5FA",
};

const PAINTS: PaintOption[] = [
  {
    id: "crimsonObsidian",
    label: "Crimson Obsidian",
    swatch: "#353C4A",
    trim: "#D92638",
    threshold: 0,
  },
  {
    id: "studioWhite",
    label: "Studio White",
    swatch: "#F1F5F9",
    trim: "#0F4C81",
    threshold: 0,
  },
  {
    id: "emeraldCarbon",
    label: "Emerald Carbon",
    swatch: "#26433A",
    trim: "#10B981",
    threshold: 0,
  },
  {
    id: "roseChrome",
    label: "Rose Chrome",
    swatch: "#C6839D",
    trim: "#E8799B",
    threshold: 3,
  },
  {
    id: "overclockedCyan",
    label: "Overclocked Cyan",
    swatch: "#1D283A",
    trim: "#22D3EE",
    threshold: 6,
  },
  {
    id: "astralStarfield",
    label: "Astral Starfield",
    swatch: "#19173A",
    trim: "#818CF8",
    threshold: 9,
  },
];

const BASE_PAINTS: PaintId[] = [
  "crimsonObsidian",
  "studioWhite",
  "emeraldCarbon",
];

const TOTAL_ZONES = WAYPOINTS.length;
const DISCORD_HANDLE = "m4ku48";

type ModalState =
  | { kind: "project"; project: ProjectItem }
  | { kind: "contact"; target: "email" | "message" | "github" }
  | { kind: "overlook" }
  | null;

interface ContactResult {
  ok: boolean;
  mode?: "resend" | "mailto";
  mailtoUrl?: string;
  message?: string;
  error?: string;
}

export default function WorldCanvas({ onExit }: WorldCanvasProps) {
  const [hasWebGL2] = useState(() => {
    if (typeof document === "undefined") return false;
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2"));
  });
  const [isLoaded, setIsLoaded] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [muted, setMuted] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"nav" | "about">("nav");
  const [jukeboxOpen, setJukeboxOpen] = useState(false);
  const [jukeboxMounted, setJukeboxMounted] = useState(false);
  const [modal, setModal] = useState<ModalState>(null);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [atmosphere, setAtmosphere] = useState<AtmosphereId>("roseDusk");
  const [paint, setPaint] = useState<PaintId>("crimsonObsidian");
  const [unlockedPaints, setUnlockedPaints] = useState<PaintId[]>(BASE_PAINTS);
  const [achievedCount, setAchievedCount] = useState(0);
  const [totalAchievements, setTotalAchievements] = useState(13);
  const [visitedZones, setVisitedZones] = useState<WaypointId[]>(["landing"]);
  const [shardsCount, setShardsCount] = useState(0);
  const [shardsTotal, setShardsTotal] = useState(8);
  const [overdriveUnlocked, setOverdriveUnlocked] = useState(false);
  const [overdrive, setOverdrive] = useState(false);
  const [lowGravity, setLowGravity] = useState(false);
  const [circuitState, setCircuitState] = useState<{
    active: boolean;
    elapsedMs: number;
    bestMs: number | null;
    checkpointsCleared: number;
    totalCheckpoints: number;
  }>({
    active: false,
    elapsedMs: 0,
    bestMs: null,
    checkpointsCleared: 0,
    totalCheckpoints: 4,
  });
  const [toastQueue, setToastQueue] = useState<ToastItem[]>([]);
  const [contextLost, setContextLost] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);
  const awaitingLapCancelRef = useRef(false);

  // Direct Message modal state
  const [dmName, setDmName] = useState("");
  const [dmEmail, setDmEmail] = useState("");
  const [dmMessage, setDmMessage] = useState("");
  const [dmSubmitting, setDmSubmitting] = useState(false);
  const [dmResult, setDmResult] = useState<ContactResult | null>(null);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const allZonesCelebratedRef = useRef(false);

  const accent = ACCENT_BY_ATMOSPHERE[atmosphere];
  const activeToast = toastQueue[0] ?? null;

  const focusIframe = useCallback(() => {
    const frame = iframeRef.current;
    if (!frame) return;
    frame.focus({ preventScroll: true });
    try {
      frame.contentWindow?.focus();
    } catch {
      // Same-origin iframe only.
    }
  }, []);

  const enqueueToast = useCallback((next: ToastItem) => {
    setToastQueue((prev) => {
      if (prev.some((t) => t.id === next.id)) return prev;
      // Put flip-assist at front so critical guidance shows immediately
      if (next.action === "flip") return [next, ...prev];
      return [...prev, next].slice(0, 6);
    });
  }, []);

  const dismissToast = useCallback((id?: string) => {
    if (!id) {
      setToastQueue((prev) => prev.slice(1));
      return;
    }
    setToastQueue((prev) => prev.filter((item) => item.id !== id));
  }, []);

  // Auto-advance FIFO toast queue for non-persistent toasts
  useEffect(() => {
    if (!activeToast || activeToast.action === "flip") return;
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastQueue((prev) => prev.slice(1));
      toastTimerRef.current = null;
    }, 2800);
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = null;
      }
    };
  }, [activeToast]);

  const markZoneVisited = useCallback(
    (zone: WaypointId) => {
      setVisitedZones((prev) => {
        if (prev.includes(zone)) return prev;
        const next = [...prev, zone];
        const info = WAYPOINTS.find((wp) => wp.id === zone);
        if (next.length === TOTAL_ZONES && !allZonesCelebratedRef.current) {
          allZonesCelebratedRef.current = true;
          enqueueToast({
            id: "zones-complete",
            title: `${TOTAL_ZONES} / ${TOTAL_ZONES} Zones Discovered`,
            message: "You explored the entire studio.",
          });
        } else if (info && zone !== "landing") {
          enqueueToast({
            id: `zone-${zone}`,
            title: `Zone ${next.length} / ${TOTAL_ZONES}`,
            message: info.label,
          });
        }
        return next;
      });
    },
    [enqueueToast],
  );

  const sendToWorld = useCallback(
    (payload: Record<string, unknown>, shouldFocus = true) => {
      const targetWindow = iframeRef.current?.contentWindow;
      if (targetWindow) {
        targetWindow.postMessage(payload, window.location.origin);
      }
      if (shouldFocus) {
        window.setTimeout(focusIframe, 20);
      }
    },
    [focusIframe],
  );

  const handleStart = useCallback(() => {
    setStarted(true);
    sendToWorld({ type: "folio-start" }, true);
    sendToWorld({ type: "folio-request-state" }, false);
  }, [sendToWorld]);

  const handleReset = useCallback(() => {
    setStarted(true);
    dismissToast("flip-assist");
    sendToWorld({ type: "folio-reset" }, true);
  }, [dismissToast, sendToWorld]);

  const handleFlipUpright = useCallback(() => {
    dismissToast("flip-assist");
    sendToWorld({ type: "folio-flip-upright" }, true);
  }, [dismissToast, sendToWorld]);

  const handleTeleport = useCallback(
    (waypoint: WaypointId) => {
      setStarted(true);
      setDrawerOpen(false);
      dismissToast("flip-assist");
      markZoneVisited(waypoint);
      sendToWorld({ type: "folio-teleport", waypoint }, true);
    },
    [dismissToast, markZoneVisited, sendToWorld],
  );

  const handleOpenMap = useCallback(() => {
    setStarted(true);
    setDrawerOpen(false);
    sendToWorld({ type: "folio-open-map" }, true);
  }, [sendToWorld]);

  const handleOpenMenu = useCallback(
    (tab: "home" | "options" | "controls" | "achievements" | "behindTheScene") => {
      setStarted(true);
      setDrawerOpen(false);
      sendToWorld({ type: "folio-open-menu", tab }, true);
    },
    [sendToWorld],
  );

  const handleSetAtmosphere = useCallback(
    (preset: AtmosphereId) => {
      setAtmosphere(preset);
      sendToWorld({ type: "folio-set-atmosphere", preset }, true);
      const label =
        ATMOSPHERES.find((item) => item.id === preset)?.label ?? preset;
      enqueueToast({ id: `atm-${preset}`, title: "Atmosphere", message: label });
    },
    [enqueueToast, sendToWorld],
  );

  const handleSelectPaint = useCallback(
    (option: PaintOption) => {
      const unlocked = unlockedPaints.includes(option.id);
      if (!unlocked) {
        enqueueToast({
          id: `locked-${option.id}`,
          title: `${option.label} Locked`,
          message: `Unlock at ${option.threshold} achievements (${achievedCount}/${option.threshold}).`,
        });
        return;
      }
      setPaint(option.id);
      sendToWorld({ type: "folio-set-paint", preset: option.id }, true);
      enqueueToast({
        id: `paint-${option.id}`,
        title: "Rover Finish",
        message: option.label,
      });
    },
    [achievedCount, enqueueToast, sendToWorld, unlockedPaints],
  );

  const handleToggleSound = useCallback(() => {
    setMuted((current) => {
      const next = !current;
      sendToWorld({ type: "folio-set-muted", muted: next }, started);
      return next;
    });
  }, [sendToWorld, started]);

  const copyText = useCallback((text: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).catch(() => {
        // Clipboard permission denied — keep UI usable.
      });
    }
  }, []);

  const handleCopyEmail = useCallback(() => {
    copyText(SITE_CONFIG.email);
    setEmailCopied(true);
    enqueueToast({
      id: "copy-email",
      title: "Email Copied",
      message: SITE_CONFIG.email,
    });
    window.setTimeout(() => setEmailCopied(false), 2000);
  }, [copyText, enqueueToast]);

  const handleSubmitDirectMessage = useCallback(
    async (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      if (dmSubmitting) return;
      setDmSubmitting(true);
      setDmResult(null);
      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: dmName,
            email: dmEmail,
            message: dmMessage,
          }),
        });
        const data = (await res.json()) as ContactResult;
        setDmResult(data);
        if (data.ok) {
          enqueueToast({
            id: `dm-${Date.now()}`,
            title:
              data.mode === "resend" ? "Message Sent" : "Draft Ready",
            message:
              data.mode === "resend"
                ? "Thanks for reaching out to Pavan."
                : "Open the pre-filled email draft to send.",
          });
          if (data.mode === "resend") {
            setDmName("");
            setDmEmail("");
            setDmMessage("");
          }
        }
      } catch {
        setDmResult({
          ok: false,
          error: "Could not reach contact endpoint. Try copying the email directly.",
        });
      } finally {
        setDmSubmitting(false);
      }
    },
    [dmEmail, dmMessage, dmName, dmSubmitting, enqueueToast],
  );

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
    window.setTimeout(focusIframe, 20);
  }, [focusIframe]);

  const handleToggleJukebox = useCallback(() => {
    setJukeboxMounted(true);
    setJukeboxOpen((open) => {
      const next = !open;
      if (!next) {
        window.setTimeout(focusIframe, 20);
      }
      return next;
    });
  }, [focusIframe]);

  const handleCollapseJukebox = useCallback(() => {
    setJukeboxOpen(false);
    window.setTimeout(focusIframe, 20);
  }, [focusIframe]);

  const handleCloseModal = useCallback(() => {
    setModal(null);
    setEmailCopied(false);
    setDmResult(null);
    window.setTimeout(focusIframe, 20);
  }, [focusIframe]);

  const handleOpenTerminal = useCallback(() => {
    setStarted(true);
    setDrawerOpen(false);
    setTerminalOpen(true);
    sendToWorld(
      { type: "folio-achievement", name: "rootAccess", value: 1 },
      false,
    );
  }, [sendToWorld]);

  const handleCloseTerminal = useCallback(() => {
    setTerminalOpen(false);
    window.setTimeout(focusIframe, 20);
  }, [focusIframe]);

  const handleToggleBoost = useCallback(() => {
    sendToWorld({ type: "folio-toggle-boost" }, false);
  }, [sendToWorld]);

  const handleToggleGravity = useCallback(() => {
    sendToWorld({ type: "folio-toggle-gravity" }, false);
  }, [sendToWorld]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.isContentEditable);

      if (
        event.code === "KeyT" &&
        !event.repeat &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey &&
        !typing &&
        started
      ) {
        event.preventDefault();
        if (terminalOpen) {
          handleCloseTerminal();
        } else {
          handleOpenTerminal();
        }
        return;
      }

      if (event.key === "Escape" && !event.repeat) {
        if (terminalOpen) {
          handleCloseTerminal();
        } else if (modal) {
          handleCloseModal();
        } else if (drawerOpen) {
          handleCloseDrawer();
        } else if (jukeboxOpen) {
          handleCollapseJukebox();
        } else {
          onExit();
        }
      }
    };

    const handleMessage = (event: MessageEvent) => {
      if (event.origin !== window.location.origin) return;
      if (typeof event.data !== "object" || event.data === null) return;

      const msg = event.data as {
        type?: unknown;
        slug?: unknown;
        target?: unknown;
        muted?: unknown;
        zone?: unknown;
        id?: unknown;
        title?: unknown;
        message?: unknown;
        action?: unknown;
        handle?: unknown;
        achievedCount?: unknown;
        totalCount?: unknown;
        unlockedPaints?: unknown;
        activePaint?: unknown;
        active?: unknown;
        elapsedMs?: unknown;
        bestMs?: unknown;
        checkpointsCleared?: unknown;
        totalCheckpoints?: unknown;
        count?: unknown;
        total?: unknown;
        overdriveUnlocked?: unknown;
        overdrive?: unknown;
        lowGravity?: unknown;
        goals?: unknown;
      };

      if (msg.type === "folio-exit-cv") {
        onExit();
      } else if (msg.type === "folio-ready") {
        setIsReady(true);
        focusIframe();
        sendToWorld({ type: "folio-request-state" }, false);
      } else if (msg.type === "folio-started") {
        setStarted(true);
        focusIframe();
      } else if (
        msg.type === "folio-sound-state" &&
        typeof msg.muted === "boolean"
      ) {
        setMuted(msg.muted);
      } else if (
        msg.type === "folio-zone-enter" &&
        typeof msg.zone === "string" &&
        WAYPOINTS.some((wp) => wp.id === msg.zone)
      ) {
        markZoneVisited(msg.zone as WaypointId);
      } else if (
        msg.type === "folio-copy-discord" &&
        typeof msg.handle === "string"
      ) {
        copyText(msg.handle);
        enqueueToast({
          id: `discord-${Date.now()}`,
          title: "Discord Copied",
          message: `Discord copied: ${msg.handle}`,
        });
      } else if (msg.type === "folio-achievements-state") {
        if (typeof msg.achievedCount === "number") {
          setAchievedCount(msg.achievedCount);
        }
        if (typeof msg.totalCount === "number") {
          setTotalAchievements(msg.totalCount);
        }
        if (Array.isArray(msg.unlockedPaints)) {
          const valid = msg.unlockedPaints.filter(
            (name): name is PaintId =>
              typeof name === "string" && PAINTS.some((p) => p.id === name),
          );
          if (valid.length > 0) setUnlockedPaints(valid);
        }
        if (
          typeof msg.activePaint === "string" &&
          PAINTS.some((p) => p.id === msg.activePaint)
        ) {
          setPaint(msg.activePaint as PaintId);
        }
      } else if (
        msg.type === "folio-toast" &&
        typeof msg.id === "string" &&
        typeof msg.title === "string" &&
        typeof msg.message === "string"
      ) {
        enqueueToast({
          id: msg.id,
          title: msg.title,
          message: msg.message,
          action: msg.action === "flip" ? "flip" : undefined,
        });
      } else if (
        msg.type === "folio-toast-dismiss" &&
        typeof msg.id === "string"
      ) {
        dismissToast(msg.id);
      } else if (msg.type === "folio-context-lost") {
        setContextLost(true);
      } else if (msg.type === "folio-context-restored") {
        setContextLost(false);
        focusIframe();
      } else if (
        msg.type === "folio-open-project" &&
        typeof msg.slug === "string"
      ) {
        const found = PROJECTS.find((item) => item.slug === msg.slug);
        if (found) {
          setModal({ kind: "project", project: found });
        }
      } else if (
        msg.type === "folio-open-contact" &&
        (msg.target === "email" ||
          msg.target === "message" ||
          msg.target === "github")
      ) {
        setDmResult(null);
        setModal({ kind: "contact", target: msg.target });
      } else if (msg.type === "folio-open-jukebox") {
        setJukeboxMounted(true);
        setJukeboxOpen(true);
      } else if (msg.type === "folio-open-terminal") {
        handleOpenTerminal();
      } else if (msg.type === "folio-open-overlook") {
        setModal({ kind: "overlook" });
      } else if (msg.type === "folio-circuit-state") {
        const nextActive = Boolean(msg.active);
        if (awaitingLapCancelRef.current) {
          if (nextActive) return;
          awaitingLapCancelRef.current = false;
        }
        setCircuitState({
          active: nextActive,
          elapsedMs: typeof msg.elapsedMs === "number" ? msg.elapsedMs : 0,
          bestMs: typeof msg.bestMs === "number" ? msg.bestMs : null,
          checkpointsCleared:
            typeof msg.checkpointsCleared === "number"
              ? msg.checkpointsCleared
              : 0,
          totalCheckpoints:
            typeof msg.totalCheckpoints === "number"
              ? msg.totalCheckpoints
              : 4,
        });
      } else if (msg.type === "folio-shards-state") {
        if (typeof msg.count === "number") setShardsCount(msg.count);
        if (typeof msg.total === "number") setShardsTotal(msg.total);
        if (typeof msg.overdriveUnlocked === "boolean") {
          setOverdriveUnlocked(msg.overdriveUnlocked);
        }
      } else if (msg.type === "folio-boost-state") {
        if (typeof msg.overdrive === "boolean") setOverdrive(msg.overdrive);
        if (typeof msg.lowGravity === "boolean") setLowGravity(msg.lowGravity);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("message", handleMessage);
    };
  }, [
    copyText,
    dismissToast,
    drawerOpen,
    enqueueToast,
    focusIframe,
    handleCloseDrawer,
    handleCollapseJukebox,
    handleCloseModal,
    handleCloseTerminal,
    handleOpenTerminal,
    jukeboxOpen,
    markZoneVisited,
    modal,
    onExit,
    sendToWorld,
    started,
    terminalOpen,
  ]);

  const drsefHighlight =
    RECOGNITION.find((item) => item.organization.includes("DRSEF")) ?? null;

  if (!hasWebGL2) {
    return (
      <div className="flex h-[100svh] w-full items-center justify-center bg-world px-5">
        <div className="max-w-md rounded-lg border border-rule bg-surface p-8 shadow-[0_1px_2px_var(--shadow-tint),0_8px_24px_var(--shadow-tint)]">
          <h2 className="text-xl font-semibold text-ink">
            The 3D studio needs WebGL2
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
            WebGL2 is unavailable on this device. Everything in my portfolio is
            available on the Editorial CV.
          </p>
          <button
            type="button"
            onClick={onExit}
            className="mt-6 inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap rounded-md bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
          >
            Exit to CV
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-[100svh] w-full overflow-hidden bg-[#11131A]">
      <iframe
        ref={iframeRef}
        tabIndex={0}
        src="/world/index.html"
        title={`${SITE_CONFIG.name} 3D Studio`}
        allow="autoplay; fullscreen; gamepad"
        onLoad={() => {
          setIsLoaded(true);
          window.setTimeout(focusIframe, 50);
        }}
        className="block h-[100svh] w-full border-0"
      />

      {/* Non-blocking overlay container: pointer-events-none everywhere except real controls */}
      <div className="pointer-events-none fixed inset-0 z-40">
        {/* Always-visible top-left Exit to CV button */}
        <button
          type="button"
          onClick={onExit}
          className="pointer-events-auto fixed left-4 top-4 inline-flex min-h-[42px] cursor-pointer items-center whitespace-nowrap rounded-md border border-[#2A3142] bg-[#14171F]/95 px-3.5 text-sm font-medium text-[#F8F9FA] shadow-[0_2px_10px_rgba(0,0,0,0.4)] backdrop-blur-sm transition-colors hover:border-[#CBD5E1]"
        >
          Exit to CV
        </button>

        {/* Compact top-right square icon button stack */}
        <div className="pointer-events-auto fixed right-4 top-4 flex flex-col gap-2">
          <button
            type="button"
            aria-expanded={drawerOpen}
            aria-controls="world-studio-drawer"
            aria-label={drawerOpen ? "Close studio drawer" : "Open studio drawer"}
            onClick={() => {
              if (drawerOpen) {
                handleCloseDrawer();
              } else {
                setDrawerOpen(true);
              }
            }}
            style={drawerOpen ? { borderColor: accent } : undefined}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-[#2A3142] bg-[#14171F]/95 text-[#F8F9FA] shadow-[0_2px_10px_rgba(0,0,0,0.4)] backdrop-blur-sm transition-colors hover:border-[#CBD5E1]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              {drawerOpen ? (
                <path d="M6 6l12 12M18 6L6 18" />
              ) : (
                <path d="M4 7h16M4 12h16M4 17h16" />
              )}
            </svg>
          </button>

          <button
            type="button"
            aria-label="Open waypoint navigation"
            onClick={() => {
              setDrawerTab("nav");
              setDrawerOpen(true);
            }}
            style={{ color: accent }}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-[#2A3142] bg-[#14171F]/95 shadow-[0_2px_10px_rgba(0,0,0,0.4)] backdrop-blur-sm transition-colors hover:border-[#CBD5E1]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10z" />
              <circle cx="12" cy="11" r="2" />
            </svg>
          </button>

          <button
            type="button"
            aria-label="Open interactive map"
            onClick={handleOpenMap}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-[#2A3142] bg-[#14171F]/95 text-[#F8F9FA] shadow-[0_2px_10px_rgba(0,0,0,0.4)] backdrop-blur-sm transition-colors hover:border-[#CBD5E1]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M9 18l-6 3V6l6-3 6 3 6-3v15l-6 3-6-3z" />
              <path d="M9 3v15M15 6v15" />
            </svg>
          </button>

          <button
            type="button"
            aria-label="Open achievements and studio menu"
            onClick={() => handleOpenMenu("achievements")}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-[#2A3142] bg-[#14171F]/95 text-[#F8F9FA] shadow-[0_2px_10px_rgba(0,0,0,0.4)] backdrop-blur-sm transition-colors hover:border-[#CBD5E1]"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <circle cx="12" cy="8" r="5" />
              <path d="M8.5 13L7 21l5-2.8L17 21l-1.5-8" />
            </svg>
          </button>

          <button
            type="button"
            aria-pressed={!muted}
            aria-label={muted ? "Unmute audio" : "Mute audio"}
            onClick={handleToggleSound}
            style={!muted ? { borderColor: accent, color: accent } : undefined}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-[#2A3142] bg-[#14171F]/95 text-[#94A3B8] shadow-[0_2px_10px_rgba(0,0,0,0.4)] backdrop-blur-sm transition-colors hover:border-[#CBD5E1] hover:text-white"
          >
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden="true"
            >
              <path d="M11 5L6 9H2v6h4l5 4V5z" />
              {!muted ? (
                <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14" />
              ) : (
                <path d="M22 9l-6 6M16 9l6 6" />
              )}
            </svg>
          </button>
        </div>

        {/* Non-blocking Live Lap Timer HUD during active Astral Circuit lap */}
        <AnimatePresence>
          {circuitState.active ? (
            <motion.div
              key="circuit-lap-hud"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-x-0 top-16 flex justify-center px-4"
            >
              <div
                style={{ borderColor: `${accent}88` }}
                className="pointer-events-auto flex items-center gap-3.5 rounded-full border bg-[#101420]/94 px-5 py-2 font-mono text-xs text-white shadow-[0_8px_24px_rgba(0,0,0,0.5)] backdrop-blur-md"
              >
                <span>
                  <span className="text-[#94A3B8]">LAP </span>
                  <span className="font-bold text-white">
                    {formatLapTime(circuitState.elapsedMs)}
                  </span>
                </span>
                <span className="text-[#475569]">|</span>
                <span>
                  <span className="text-[#94A3B8]">BEST </span>
                  <span style={{ color: accent }}>
                    {formatLapTime(circuitState.bestMs)}
                  </span>
                </span>
                <span className="text-[#475569]">|</span>
                <span className="text-[#22D3EE]">
                  CP {circuitState.checkpointsCleared}/{circuitState.totalCheckpoints}
                </span>
                <button
                  type="button"
                  aria-label="Cancel active lap timer"
                  title="Cancel lap timer"
                  onClick={() => {
                    awaitingLapCancelRef.current = true;
                    setCircuitState((prev) => ({
                      ...prev,
                      active: false,
                      elapsedMs: 0,
                      checkpointsCleared: 0,
                    }));
                    sendToWorld({ type: "folio-cancel-lap" }, true);
                  }}
                  className="ml-1 inline-flex h-5 w-5 cursor-pointer items-center justify-center rounded-full border border-[#334155] text-[11px] leading-none text-[#94A3B8] transition-colors hover:border-[#E8799B] hover:text-white"
                >
                  ✕
                </button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Queued HUD Telemetry Toasts with dynamic atmosphere accent */}
        <AnimatePresence mode="wait">
          {activeToast ? (
            <motion.div
              key={activeToast.id}
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-x-0 top-4 flex justify-center px-16"
            >
              <div
                style={{
                  borderColor: `${accent}88`,
                  boxShadow: `0 6px 24px rgba(0,0,0,0.48), 0 0 18px ${accent}22`,
                }}
                className="pointer-events-auto flex items-center gap-3 rounded-full border bg-[#14171F]/92 px-4 py-2 text-xs backdrop-blur-md"
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: accent }}
                />
                <span className="font-mono font-semibold text-white">
                  {activeToast.title}
                </span>
                <span className="text-[#CBD5E1]">{activeToast.message}</span>
                {activeToast.action === "flip" ? (
                  <button
                    type="button"
                    onClick={handleFlipUpright}
                    className="cursor-pointer rounded-full bg-[#D92638] px-3 py-1 font-mono text-[11px] font-medium text-white transition-colors hover:bg-[#B91C1C]"
                  >
                    Flip [R]
                  </button>
                ) : null}
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Collapsible right-side studio drawer */}
        <AnimatePresence>
          {drawerOpen ? (
            <motion.aside
              id="world-studio-drawer"
              key="world-studio-drawer"
              aria-label="3D Studio Navigation and Info"
              initial={{ opacity: 0, x: 18 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 18 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto fixed right-16 top-4 flex max-h-[calc(100svh-2rem)] w-[calc(100vw-5.5rem)] max-w-[318px] flex-col overflow-auto rounded-lg border border-[#2A3142] bg-[#14171F]/96 text-[#F8F9FA] shadow-[0_12px_36px_rgba(0,0,0,0.55)] backdrop-blur-md"
            >
              <div className="border-b border-[#2A3142] p-3.5">
                <button
                  type="button"
                  onClick={onExit}
                  className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-md bg-[#D92638] px-4 text-sm font-medium text-white transition-colors hover:bg-[#B91C1C]"
                >
                  Exit to Editorial CV
                </button>
                <p className="mt-2 text-center font-mono text-[11px] text-[#94A3B8]">
                  or press Esc anytime
                </p>
              </div>

              <div className="grid grid-cols-2 border-b border-[#2A3142] font-mono text-xs">
                <button
                  type="button"
                  aria-pressed={drawerTab === "nav"}
                  onClick={() => setDrawerTab("nav")}
                  style={
                    drawerTab === "nav"
                      ? { borderBottomColor: accent, color: "#FFFFFF" }
                      : undefined
                  }
                  className="min-h-[40px] cursor-pointer border-b-2 border-transparent text-[#94A3B8] transition-colors hover:text-white"
                >
                  Navigate
                </button>
                <button
                  type="button"
                  aria-pressed={drawerTab === "about"}
                  onClick={() => setDrawerTab("about")}
                  style={
                    drawerTab === "about"
                      ? { borderBottomColor: accent, color: "#FFFFFF" }
                      : undefined
                  }
                  className="min-h-[40px] cursor-pointer border-b-2 border-transparent text-[#94A3B8] transition-colors hover:text-white"
                >
                  About &amp; Stack
                </button>
              </div>

              {drawerTab === "nav" ? (
                <div className="space-y-4 p-3.5">
                  <div>
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="text-[#94A3B8]">Zone Explorer</span>
                      <span style={{ color: accent }}>
                        {visitedZones.length} / {TOTAL_ZONES} Discovered
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#1A1F2B]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${(visitedZones.length / TOTAL_ZONES) * 100}%`,
                          backgroundColor: accent,
                        }}
                      />
                    </div>
                    <div className="mt-2.5 grid gap-1.5">
                      {WAYPOINTS.map((wp) => {
                        const visited = visitedZones.includes(wp.id);
                        return (
                          <button
                            key={wp.id}
                            type="button"
                            onClick={() => handleTeleport(wp.id)}
                            className="flex min-h-[38px] w-full cursor-pointer items-center justify-between rounded-md border border-[#2A3142] bg-[#1A1F2B] px-3 text-left text-sm transition-colors hover:border-[#CBD5E1]"
                          >
                            <span className="flex items-center gap-2 font-medium text-white">
                              <span
                                className="inline-block h-1.5 w-1.5 rounded-full"
                                style={{
                                  backgroundColor: visited
                                    ? accent
                                    : "#475569",
                                }}
                                aria-hidden="true"
                              />
                              {wp.label}
                            </span>
                            <span className="font-mono text-[11px] text-[#94A3B8]">
                              {visited ? "Visited" : wp.note}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-[#2A3142] pt-3">
                    <p className="font-mono text-[11px] text-[#94A3B8]">
                      Atmosphere
                    </p>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {ATMOSPHERES.map((item) => {
                        const active = atmosphere === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => handleSetAtmosphere(item.id)}
                            style={
                              active
                                ? {
                                    borderColor: item.swatch,
                                    boxShadow: `0 0 12px ${item.swatch}33`,
                                  }
                                : undefined
                            }
                            className={`flex min-h-[40px] cursor-pointer flex-col items-center justify-center gap-1 rounded-md border px-1.5 py-1.5 text-[10px] font-medium transition-colors ${
                              active
                                ? "bg-[#1F2736] text-white"
                                : "border-[#2A3142] bg-[#1A1F2B] text-[#CBD5E1] hover:border-[#94A3B8]"
                            }`}
                          >
                            <span
                              className="h-2.5 w-5 rounded-full"
                              style={{ backgroundColor: item.swatch }}
                              aria-hidden="true"
                            />
                            <span>{item.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-[#2A3142] pt-3">
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="text-[#94A3B8]">Rover Finishes</span>
                      <button
                        type="button"
                        onClick={() => handleOpenMenu("achievements")}
                        style={{ color: accent }}
                        className="cursor-pointer underline decoration-current/40 underline-offset-2 hover:text-white"
                      >
                        {achievedCount}/{totalAchievements} ach.
                      </button>
                    </div>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {PAINTS.map((item) => {
                        const unlocked = unlockedPaints.includes(item.id);
                        const active = paint === item.id;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            aria-pressed={active}
                            onClick={() => handleSelectPaint(item)}
                            title={
                              unlocked
                                ? item.label
                                : `${item.label} — Unlock at ${item.threshold} achievements`
                            }
                            style={
                              active
                                ? {
                                    borderColor: accent,
                                    boxShadow: `0 0 12px ${accent}33`,
                                  }
                                : undefined
                            }
                            className={`relative flex min-h-[42px] cursor-pointer flex-col items-center justify-center gap-1 rounded-md border px-1.5 py-1.5 text-[10px] font-medium transition-colors ${
                              active
                                ? "bg-[#1F2736] text-white"
                                : unlocked
                                  ? "border-[#2A3142] bg-[#1A1F2B] text-[#CBD5E1] hover:border-[#94A3B8]"
                                  : "border-[#222836] bg-[#121620] text-[#64748B] hover:border-[#475569]"
                            }`}
                          >
                            <span
                              className="flex h-2.5 w-6 overflow-hidden rounded-full border border-white/20"
                              aria-hidden="true"
                            >
                              <span
                                className="h-full w-4"
                                style={{ backgroundColor: item.swatch }}
                              />
                              <span
                                className="h-full w-2"
                                style={{ backgroundColor: item.trim }}
                              />
                            </span>
                            <span className="truncate">
                              {unlocked
                                ? item.label.split(" ")[0]
                                : `${item.threshold} ach.`}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="border-t border-[#2A3142] pt-3">
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="text-[#94A3B8]">Data Shards</span>
                      <span style={{ color: accent }}>
                        {shardsCount} / {shardsTotal}
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#1A1F2B]">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${(shardsCount / shardsTotal) * 100}%`,
                            backgroundColor: "#22D3EE",
                          }}
                        />
                      </div>
                      {overdriveUnlocked ? (
                        <button
                          type="button"
                          onClick={handleToggleBoost}
                          className={`cursor-pointer rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${
                            overdrive
                              ? "border-[#22D3EE] bg-[#22D3EE]/20 text-[#22D3EE]"
                              : "border-[#2A3142] bg-[#1A1F2B] text-[#CBD5E1]"
                          }`}
                        >
                          {overdrive ? "Overdrive ON" : "Overdrive"}
                        </button>
                      ) : null}
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-1.5 border-t border-[#2A3142] pt-3">
                    <button
                      type="button"
                      onClick={handleOpenMap}
                      className="inline-flex min-h-[38px] cursor-pointer items-center justify-center whitespace-nowrap rounded-md border border-[#2A3142] bg-[#1A1F2B] px-1.5 text-[11px] font-medium text-white transition-colors hover:border-[#CBD5E1]"
                    >
                      Map
                    </button>
                    <button
                      type="button"
                      onClick={handleOpenTerminal}
                      className="inline-flex min-h-[38px] cursor-pointer items-center justify-center whitespace-nowrap rounded-md border border-[#2A3142] bg-[#1A1F2B] px-1.5 text-[11px] font-medium text-[#22D3EE] transition-colors hover:border-[#22D3EE]"
                    >
                      SSH [T]
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex min-h-[38px] cursor-pointer items-center justify-center whitespace-nowrap rounded-md border border-[#2A3142] bg-[#1A1F2B] px-1.5 text-[11px] font-medium text-white transition-colors hover:border-[#D92638]"
                    >
                      Reset
                    </button>
                    <button
                      type="button"
                      onClick={() => handleOpenMenu("home")}
                      className="inline-flex min-h-[38px] cursor-pointer items-center justify-center whitespace-nowrap rounded-md border border-[#2A3142] bg-[#1A1F2B] px-1.5 text-[11px] font-medium text-white transition-colors hover:border-[#CBD5E1]"
                    >
                      Menu
                    </button>
                  </div>

                  <div className="border-t border-[#2A3142] pt-3 font-mono text-[11px] leading-relaxed text-[#94A3B8]">
                    <p>
                      <kbd className="rounded border border-[#2A3142] bg-[#1A1F2B] px-1.5 py-0.5 text-white">
                        WASD
                      </kbd>{" "}
                      drive,{" "}
                      <kbd className="rounded border border-[#2A3142] bg-[#1A1F2B] px-1.5 py-0.5 text-white">
                        Space
                      </kbd>{" "}
                      brake,{" "}
                      <kbd className="rounded border border-[#2A3142] bg-[#1A1F2B] px-1.5 py-0.5 text-white">
                        Shift
                      </kbd>{" "}
                      boost
                    </p>
                    <p className="mt-1">
                      <kbd className="rounded border border-[#2A3142] bg-[#1A1F2B] px-1.5 py-0.5 text-white">
                        E
                      </kbd>{" "}
                      interact,{" "}
                      <kbd className="rounded border border-[#2A3142] bg-[#1A1F2B] px-1.5 py-0.5 text-white">
                        N
                      </kbd>{" "}
                      map,{" "}
                      <kbd className="rounded border border-[#2A3142] bg-[#1A1F2B] px-1.5 py-0.5 text-white">
                        R
                      </kbd>{" "}
                      flip
                    </p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 p-3.5 text-sm">
                  <div>
                    <h2 className="font-semibold text-white">
                      {SITE_CONFIG.name}
                    </h2>
                    <p className="mt-0.5 font-mono text-[11px]" style={{ color: accent }}>
                      {SITE_CONFIG.education}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1]">
                      {SITE_CONFIG.bio}
                    </p>
                  </div>

                  {drsefHighlight ? (
                    <div className="border-l-2 border-[#D92638] pl-3">
                      <p className="font-mono text-[11px]" style={{ color: accent }}>
                        {drsefHighlight.year}
                      </p>
                      <p className="text-xs font-medium text-white">
                        {drsefHighlight.title}
                      </p>
                    </div>
                  ) : null}

                  <div className="space-y-2.5 border-t border-[#2A3142] pt-3">
                    {SKILL_GROUPS.map((group) => (
                      <div key={group.label}>
                        <p className="font-mono text-[11px] text-[#94A3B8]">
                          {group.label}
                        </p>
                        <p className="mt-0.5 text-xs leading-relaxed text-[#E2E8F0]">
                          {group.items.join(", ")}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-2 border-t border-[#2A3142] pt-3">
                    <button
                      type="button"
                      onClick={() => {
                        setDrawerOpen(false);
                        setModal({ kind: "contact", target: "message" });
                      }}
                      className="inline-flex min-h-[40px] cursor-pointer items-center justify-center whitespace-nowrap rounded-md bg-[#D92638] px-3 text-xs font-medium text-white hover:bg-[#B91C1C]"
                    >
                      Direct Message
                    </button>
                    <a
                      href={SITE_CONFIG.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-md border border-[#2A3142] bg-[#1A1F2B] px-3 text-xs font-medium text-white hover:border-[#CBD5E1]"
                    >
                      GitHub
                    </a>
                  </div>
                </div>
              )}

              <div className="border-t border-[#2A3142] px-3.5 py-2.5 text-[11px] leading-snug text-[#94A3B8]">
                Engine adapted under MIT License from{" "}
                <a
                  href="https://github.com/brunosimon/folio-2025"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E2E8F0] underline decoration-white/30 underline-offset-2 hover:text-white"
                >
                  folio-2025
                </a>
              </div>
            </motion.aside>
          ) : null}
        </AnimatePresence>

        {/* Sleek bottom-left Spotify Jukebox toggle + persistent collapsible deck */}
        <div className="fixed bottom-4 left-4 z-30 flex flex-col items-start gap-2.5">
          {jukeboxMounted ? (
            <section
              id="astral-jukebox-deck"
              aria-label="Astral Jukebox Spotify Audio Deck"
              aria-hidden={!jukeboxOpen}
              style={{
                borderColor: jukeboxOpen ? `${accent}77` : "#2A3142",
                boxShadow: jukeboxOpen
                  ? `0 14px 38px rgba(0,0,0,0.58), 0 0 22px ${accent}22`
                  : "0 8px 24px rgba(0,0,0,0.4)",
              }}
              className={`max-h-[calc(100svh-5.5rem)] w-[min(360px,calc(100vw-2rem))] overflow-auto rounded-xl border bg-[#121622]/94 p-3 text-[#F8F9FA] backdrop-blur-md transition-all duration-200 ${
                jukeboxOpen
                  ? "pointer-events-auto visible translate-y-0 opacity-100"
                  : "pointer-events-none invisible translate-y-2 opacity-0"
              }`}
            >
              <div className="flex items-center justify-between gap-2 pb-2.5">
                <div className="flex items-center gap-2">
                  <span
                    className="h-2 w-2 rounded-full"
                    style={{ backgroundColor: accent }}
                    aria-hidden="true"
                  />
                  <h2 className="font-mono text-xs font-semibold tracking-wide text-white">
                    Astral Jukebox
                  </h2>
                </div>
                <button
                  type="button"
                  aria-label="Collapse Jukebox"
                  onClick={handleCollapseJukebox}
                  className="inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-md border border-[#2A3142] bg-[#1A1F2B] text-[#CBD5E1] transition-colors hover:border-[#CBD5E1] hover:text-white"
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>

              <div className="mb-2.5 flex items-center justify-between gap-2 rounded-lg border border-[#232A3B] bg-[#0D101A]/90 px-2.5 py-1.5">
                <span className="whitespace-nowrap font-mono text-[11px] text-[#94A3B8]">
                  3D World Audio
                </span>
                <button
                  type="button"
                  aria-pressed={!muted}
                  onClick={handleToggleSound}
                  style={
                    !muted
                      ? {
                          borderColor: `${accent}88`,
                          color: accent,
                          backgroundColor: `${accent}18`,
                        }
                      : undefined
                  }
                  className="inline-flex min-h-[28px] cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-full border border-[#2A3142] bg-[#1A1F2B] px-2.5 font-mono text-[11px] font-medium text-[#CBD5E1] transition-colors hover:border-[#CBD5E1] hover:text-white"
                >
                  <span
                    className="h-1.5 w-1.5 rounded-full"
                    style={{ backgroundColor: !muted ? accent : "#64748B" }}
                    aria-hidden="true"
                  />
                  {muted ? "World SFX: Off" : "World SFX: On"}
                </button>
              </div>

              <div
                className="overflow-hidden rounded-lg border bg-[#0A0C12]"
                style={{ borderColor: `${accent}44` }}
              >
                <iframe
                  title="Spotify Portfolio Songs Player"
                  src={SPOTIFY_EMBED_URL}
                  style={{ borderRadius: "12px" }}
                  width="100%"
                  height="352"
                  frameBorder={0}
                  allowFullScreen
                  allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                  loading="lazy"
                  className="block w-full border-0"
                />
              </div>
            </section>
          ) : null}

          <button
            type="button"
            aria-expanded={jukeboxOpen}
            aria-controls="astral-jukebox-deck"
            onClick={handleToggleJukebox}
            style={
              jukeboxOpen || jukeboxMounted
                ? {
                    borderColor: `${accent}99`,
                    boxShadow: `0 4px 16px rgba(0,0,0,0.45), 0 0 14px ${accent}24`,
                  }
                : undefined
            }
            className="pointer-events-auto inline-flex min-h-[42px] cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border border-[#2A3142] bg-[#14171F]/95 px-3.5 font-mono text-xs font-medium text-[#F8F9FA] shadow-[0_4px_14px_rgba(0,0,0,0.45)] backdrop-blur-sm transition-colors hover:border-[#CBD5E1]"
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke={jukeboxOpen || jukeboxMounted ? accent : "currentColor"}
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M9 18V5l12-2v13" />
              <circle cx="6" cy="18" r="3" />
              <circle cx="18" cy="16" r="3" />
            </svg>
            <span>{jukeboxOpen ? "Hide Jukebox" : jukeboxMounted ? "Now Playing" : "Jukebox"}</span>
          </button>
        </div>

        {/* Custom entry prompt before driving starts */}
        <AnimatePresence>
          {isLoaded && isReady && !started ? (
            <motion.div
              key="entry-prompt"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-x-0 bottom-8 flex justify-center px-4"
            >
              <div className="pointer-events-auto flex max-w-lg flex-col items-center gap-3 rounded-lg border border-[#2A3142] bg-[#14171F]/95 px-6 py-5 text-center shadow-[0_12px_36px_rgba(0,0,0,0.5)] backdrop-blur-md">
                <div>
                  <h2 className="font-mono text-sm font-medium text-white">
                    {SITE_CONFIG.name} — Interactive Portfolio
                  </h2>
                  <p className="mt-1 font-mono text-[11px] text-[#94A3B8]">
                    WASD / Arrows drive, Space brake, R reset, N map, Esc exit
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleStart}
                    className="inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap rounded-md bg-[#D92638] px-6 text-sm font-medium text-white transition-colors hover:bg-[#B91C1C]"
                  >
                    Click to Drive
                  </button>
                  <button
                    type="button"
                    aria-pressed={!muted}
                    onClick={handleToggleSound}
                    style={!muted ? { borderColor: accent, color: accent } : undefined}
                    className="inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap rounded-md border border-[#2A3142] bg-[#1A1F2B] px-4 font-mono text-xs text-[#CBD5E1] transition-colors hover:border-[#CBD5E1]"
                  >
                    {muted ? "Sound off" : "Sound on"}
                  </button>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Project, Overlook & Contact Modals */}
        <AnimatePresence>
          {terminalOpen ? (
            <AstralTerminalModal
              accent={accent}
              shardsCount={shardsCount}
              shardsTotal={shardsTotal}
              bestLapMs={circuitState.bestMs}
              overdrive={overdrive}
              lowGravity={lowGravity}
              onClose={handleCloseTerminal}
              onTeleport={handleTeleport}
              onToggleBoost={handleToggleBoost}
              onToggleGravity={handleToggleGravity}
              onOpenProject={(project) => setModal({ kind: "project", project })}
            />
          ) : null}
          {modal ? (
            <motion.div
              key={
                modal.kind === "project"
                  ? modal.project.slug
                  : modal.kind === "overlook"
                    ? "overlook-modal"
                    : `contact-${modal.target}`
              }
              role="dialog"
              aria-modal="false"
              aria-label={
                modal.kind === "project"
                  ? modal.project.title
                  : modal.kind === "overlook"
                    ? "Robotics Overlook Hardware Specs"
                    : modal.target === "email"
                      ? "Email contact"
                      : modal.target === "message"
                        ? "Direct Message"
                        : "GitHub profile"
              }
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              style={
                modal.kind !== "project"
                  ? { borderColor: `${accent}88` }
                  : undefined
              }
              className={`pointer-events-auto fixed inset-x-0 bottom-0 max-h-[82svh] overflow-auto rounded-t-xl border p-4 shadow-[0_12px_36px_rgba(0,0,0,0.5)] sm:inset-x-auto sm:bottom-5 sm:right-5 sm:max-h-[88svh] sm:w-[400px] sm:rounded-lg sm:p-5 ${
                modal.kind !== "project"
                  ? "bg-[#14171F]/96 text-[#F8F9FA] backdrop-blur-md"
                  : "border-rule bg-surface text-ink"
              }`}
            >
              {modal.kind === "overlook" ? (
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-semibold text-white">
                        Robotics Overlook
                      </h2>
                      <p
                        className="mt-0.5 font-mono text-xs"
                        style={{ color: "#22D3EE" }}
                      >
                        Physical builds &amp; hardware lab
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="inline-flex min-h-10 cursor-pointer items-center whitespace-nowrap rounded-md border border-[#2A3142] px-3 text-sm font-medium text-[#CBD5E1] transition-colors hover:border-[#CBD5E1] hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                  <div className="space-y-2.5">
                    {OVERLOOK_SPECS.map((spec) => {
                      const match = PROJECTS.find((p) => p.slug === spec.slug);
                      return (
                        <div
                          key={spec.slug}
                          className="rounded-lg border border-[#252D3F] bg-[#0F131E] p-3"
                        >
                          <p
                            className="font-mono text-[10px] font-semibold"
                            style={{ color: spec.accent }}
                          >
                            {spec.tag}
                          </p>
                          <h3 className="mt-0.5 text-sm font-semibold text-white">
                            {spec.title}
                          </h3>
                          <p className="mt-1 text-xs leading-relaxed text-[#CBD5E1]">
                            {spec.detail}
                          </p>
                          {match ? (
                            <button
                              type="button"
                              onClick={() =>
                                setModal({ kind: "project", project: match })
                              }
                              style={{ color: spec.accent }}
                              className="mt-2 cursor-pointer font-mono text-[11px] underline decoration-current/40 underline-offset-2 hover:text-white"
                            >
                              Inspect build details &rarr;
                            </button>
                          ) : null}
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : modal.kind === "project" ? (
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-semibold leading-snug text-ink">
                        {modal.project.title}
                      </h2>
                      <p className="mt-1 font-mono text-xs text-ink-muted">
                        {modal.project.category} / {modal.project.year}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="inline-flex min-h-10 cursor-pointer items-center whitespace-nowrap rounded-md border border-rule px-3 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                    >
                      Close
                    </button>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                    {modal.project.summary}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink">
                    {modal.project.details}
                  </p>
                  <ul
                    aria-label={`${modal.project.title} stack`}
                    className="mt-3 flex flex-wrap gap-x-3 gap-y-1 font-mono text-xs text-ink-muted"
                  >
                    {modal.project.stack.map((tech) => (
                      <li key={tech}>{tech}</li>
                    ))}
                  </ul>
                  {modal.project.liveUrl || modal.project.repoUrl ? (
                    <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-rule pt-4">
                      {modal.project.liveUrl ? (
                        <a
                          href={modal.project.liveUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded-md bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                        >
                          Live site
                        </a>
                      ) : null}
                      {modal.project.repoUrl ? (
                        <a
                          href={modal.project.repoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex min-h-[40px] items-center whitespace-nowrap rounded-md border border-rule px-4 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                        >
                          Source code
                        </a>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              ) : modal.target === "email" ? (
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-semibold text-white">
                        Email Pavan
                      </h2>
                      <p
                        className="mt-1 font-mono text-xs"
                        style={{ color: accent }}
                      >
                        {SITE_CONFIG.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="inline-flex min-h-10 cursor-pointer items-center whitespace-nowrap rounded-md border border-[#2A3142] px-3 text-sm font-medium text-[#CBD5E1] transition-colors hover:border-[#CBD5E1] hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
                    Reach out about projects, robotics research, self-hosted
                    systems, or collaboration.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex min-h-[42px] cursor-pointer items-center whitespace-nowrap rounded-md bg-[#D92638] px-4 text-sm font-medium text-white transition-colors hover:bg-[#B91C1C]"
                    >
                      {emailCopied ? "Copied email" : "Copy email"}
                    </button>
                    <a
                      href={`mailto:${SITE_CONFIG.email}`}
                      className="inline-flex min-h-[42px] items-center whitespace-nowrap rounded-md border border-[#2A3142] bg-[#1A1F2B] px-4 text-sm font-medium text-white transition-colors hover:border-[#CBD5E1]"
                    >
                      Open mail app
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setDmResult(null);
                        setModal({ kind: "contact", target: "message" });
                      }}
                      className="inline-flex min-h-[42px] cursor-pointer items-center whitespace-nowrap rounded-md border border-[#2A3142] px-4 text-sm font-medium text-[#CBD5E1] transition-colors hover:border-[#CBD5E1] hover:text-white"
                    >
                      Direct message
                    </button>
                  </div>
                  <p className="mt-3 font-mono text-[11px] text-[#94A3B8]">
                    Discord:{" "}
                    <button
                      type="button"
                      onClick={() => {
                        copyText(DISCORD_HANDLE);
                        enqueueToast({
                          id: `discord-copy-${Date.now()}`,
                          title: "Discord Copied",
                          message: `Discord copied: ${DISCORD_HANDLE}`,
                        });
                      }}
                      style={{ color: accent }}
                      className="cursor-pointer underline decoration-current/40 underline-offset-2"
                    >
                      {DISCORD_HANDLE}
                    </button>
                  </p>
                </div>
              ) : modal.target === "message" ? (
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-semibold text-white">
                        Send a Message
                      </h2>
                      <p
                        className="mt-1 font-mono text-xs"
                        style={{ color: accent }}
                      >
                        Direct uplink &rarr; {SITE_CONFIG.email}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="inline-flex min-h-10 cursor-pointer items-center whitespace-nowrap rounded-md border border-[#2A3142] px-3 text-sm font-medium text-[#CBD5E1] transition-colors hover:border-[#CBD5E1] hover:text-white"
                    >
                      Close
                    </button>
                  </div>

                  <form onSubmit={handleSubmitDirectMessage} className="mt-3 space-y-2.5">
                    <div>
                      <label
                        htmlFor="dm-name"
                        className="block font-mono text-[11px] text-[#94A3B8]"
                      >
                        Name
                      </label>
                      <input
                        id="dm-name"
                        type="text"
                        required
                        maxLength={100}
                        value={dmName}
                        onChange={(e) => setDmName(e.target.value)}
                        placeholder="Your name"
                        className="mt-1 w-full rounded-md border border-[#2A3142] bg-[#0F131C] px-3 py-2 text-sm text-white placeholder-[#64748B] focus:border-[#CBD5E1] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="dm-email"
                        className="block font-mono text-[11px] text-[#94A3B8]"
                      >
                        Email
                      </label>
                      <input
                        id="dm-email"
                        type="email"
                        required
                        maxLength={160}
                        value={dmEmail}
                        onChange={(e) => setDmEmail(e.target.value)}
                        placeholder="you@example.com"
                        className="mt-1 w-full rounded-md border border-[#2A3142] bg-[#0F131C] px-3 py-2 text-sm text-white placeholder-[#64748B] focus:border-[#CBD5E1] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="dm-message"
                        className="block font-mono text-[11px] text-[#94A3B8]"
                      >
                        Message
                      </label>
                      <textarea
                        id="dm-message"
                        required
                        minLength={5}
                        maxLength={2000}
                        rows={2}
                        value={dmMessage}
                        onChange={(e) => setDmMessage(e.target.value)}
                        placeholder="What are you building?"
                        className="mt-1 w-full resize-none rounded-md border border-[#2A3142] bg-[#0F131C] px-3 py-2 text-sm text-white placeholder-[#64748B] focus:border-[#CBD5E1] focus:outline-none"
                      />
                    </div>

                    {dmResult ? (
                      <div
                        className={`rounded-md border px-3 py-2 text-xs ${
                          dmResult.ok
                            ? "border-[#334155] bg-[#1A1F2B] text-[#E2E8F0]"
                            : "border-[#D92638]/60 bg-[#2A151B] text-[#FCA5A5]"
                        }`}
                      >
                        <p>{dmResult.message ?? dmResult.error}</p>
                        {dmResult.ok && dmResult.mailtoUrl ? (
                          <a
                            href={dmResult.mailtoUrl}
                            className="mt-2 inline-flex min-h-[34px] items-center rounded-md bg-[#D92638] px-3 font-medium text-white hover:bg-[#B91C1C]"
                          >
                            Open pre-filled email draft
                          </a>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="flex items-center justify-between gap-2 pt-1">
                      <button
                        type="submit"
                        disabled={dmSubmitting}
                        className="inline-flex min-h-[42px] cursor-pointer items-center justify-center whitespace-nowrap rounded-md bg-[#D92638] px-5 text-sm font-medium text-white transition-colors hover:bg-[#B91C1C] disabled:opacity-60"
                      >
                        {dmSubmitting ? "Sending..." : "Send message"}
                      </button>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="inline-flex min-h-[42px] cursor-pointer items-center whitespace-nowrap rounded-md border border-[#2A3142] px-3 text-xs font-medium text-[#CBD5E1] hover:border-[#CBD5E1] hover:text-white"
                      >
                        {emailCopied ? "Copied!" : "Copy email"}
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-semibold text-white">GitHub</h2>
                      <p
                        className="mt-1 font-mono text-xs"
                        style={{ color: accent }}
                      >
                        {SITE_CONFIG.handle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleCloseModal}
                      className="inline-flex min-h-10 cursor-pointer items-center whitespace-nowrap rounded-md border border-[#2A3142] px-3 text-sm font-medium text-[#CBD5E1] transition-colors hover:border-[#CBD5E1] hover:text-white"
                    >
                      Close
                    </button>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
                    Browse repositories, infrastructure tooling, and shipped web
                    apps.
                  </p>
                  <a
                    href={SITE_CONFIG.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex min-h-[44px] items-center whitespace-nowrap rounded-md bg-[#D92638] px-5 text-sm font-medium text-white transition-colors hover:bg-[#B91C1C]"
                  >
                    View GitHub
                  </a>
                </div>
              )}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </div>

      {contextLost ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#11131A]/95 px-5">
          <div className="max-w-sm rounded-lg border border-[#2A3142] bg-[#14171F] p-6 text-center text-[#F8F9FA] shadow-[0_12px_36px_rgba(0,0,0,0.5)]">
            <h2 className="text-base font-semibold text-white">
              Graphics context paused
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
              Your browser reclaimed the WebGL context. Reload the studio or
              return to the Editorial CV.
            </p>
            <div className="mt-4 flex justify-center gap-2.5">
              <button
                type="button"
                onClick={() => {
                  setContextLost(false);
                  setIsLoaded(false);
                  setIsReady(false);
                  if (iframeRef.current) {
                    iframeRef.current.src = "/world/index.html";
                  }
                }}
                className="inline-flex min-h-[40px] cursor-pointer items-center rounded-md bg-[#D92638] px-4 text-xs font-medium text-white hover:bg-[#B91C1C]"
              >
                Reload studio
              </button>
              <button
                type="button"
                onClick={onExit}
                className="inline-flex min-h-[40px] cursor-pointer items-center rounded-md border border-[#2A3142] px-4 text-xs font-medium text-white hover:border-[#CBD5E1]"
              >
                Exit to CV
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {!isLoaded ? (
        <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center bg-[#11131A]">
          <p className="font-mono text-sm text-[#94A3B8]">
            Loading 3D studio...
          </p>
        </div>
      ) : null}
    </div>
  );
}

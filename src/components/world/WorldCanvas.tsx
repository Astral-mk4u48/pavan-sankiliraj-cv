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

interface WorldCanvasProps {
  onExit: () => void;
}

type WaypointId = "landing" | "projects" | "lab" | "bowling" | "social";
type AtmosphereId = "roseDusk" | "goldenDay" | "midnightLab";
type PaintId = "crimsonObsidian" | "studioWhite" | "emeraldCarbon";

interface Waypoint {
  id: WaypointId;
  label: string;
  note: string;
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
  { id: "lab", label: "astral-node Lab", note: "Homelab + DRSEF" },
  { id: "bowling", label: "Physics Sandbox", note: "Props & pins" },
  { id: "social", label: "Contact", note: "Email & GitHub" },
];

const ATMOSPHERES: { id: AtmosphereId; label: string; swatch: string }[] = [
  { id: "roseDusk", label: "Rose Dusk", swatch: "#E87BA6" },
  { id: "goldenDay", label: "Golden Day", swatch: "#F2B990" },
  { id: "midnightLab", label: "Midnight Lab", swatch: "#4E68C9" },
];

const PAINTS: { id: PaintId; label: string; swatch: string; trim: string }[] = [
  {
    id: "crimsonObsidian",
    label: "Crimson Obsidian",
    swatch: "#353C4A",
    trim: "#D92638",
  },
  {
    id: "studioWhite",
    label: "Studio White",
    swatch: "#F1F5F9",
    trim: "#0F4C81",
  },
  {
    id: "emeraldCarbon",
    label: "Emerald Carbon",
    swatch: "#26433A",
    trim: "#00DD72",
  },
];

const TOTAL_ZONES = WAYPOINTS.length;

type ModalState =
  | { kind: "project"; project: ProjectItem }
  | { kind: "contact"; target: "email" | "github" }
  | null;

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
  const [modal, setModal] = useState<ModalState>(null);
  const [atmosphere, setAtmosphere] = useState<AtmosphereId>("roseDusk");
  const [paint, setPaint] = useState<PaintId>("crimsonObsidian");
  const [visitedZones, setVisitedZones] = useState<WaypointId[]>(["landing"]);
  const [toast, setToast] = useState<ToastItem | null>(null);
  const [contextLost, setContextLost] = useState(false);
  const [emailCopied, setEmailCopied] = useState(false);

  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const allZonesCelebratedRef = useRef(false);

  const focusIframe = useCallback(() => {
    const frame = iframeRef.current;
    if (!frame) return;
    frame.focus({ preventScroll: true });
    try {
      frame.contentWindow?.focus();
    } catch {
      // Cross-origin guards do not apply to same-origin /world/index.html.
    }
  }, []);

  const showToast = useCallback((next: ToastItem, autoDismissMs?: number) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast(next);
    if (typeof autoDismissMs === "number") {
      toastTimerRef.current = window.setTimeout(() => {
        setToast((current) => (current?.id === next.id ? null : current));
        toastTimerRef.current = null;
      }, autoDismissMs);
    }
  }, []);

  const dismissToast = useCallback((id?: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
    setToast((current) => {
      if (!current) return null;
      if (!id || current.id === id) return null;
      return current;
    });
  }, []);

  const markZoneVisited = useCallback(
    (zone: WaypointId) => {
      setVisitedZones((prev) => {
        if (prev.includes(zone)) return prev;
        const next = [...prev, zone];
        const info = WAYPOINTS.find((wp) => wp.id === zone);
        if (next.length === TOTAL_ZONES && !allZonesCelebratedRef.current) {
          allZonesCelebratedRef.current = true;
          showToast(
            {
              id: "zones-complete",
              title: "5 / 5 Zones Discovered",
              message: "You explored the entire studio.",
            },
            4200,
          );
        } else if (info && zone !== "landing") {
          showToast(
            {
              id: `zone-${zone}`,
              title: `Zone ${next.length} / ${TOTAL_ZONES}`,
              message: info.label,
            },
            2600,
          );
        }
        return next;
      });
    },
    [showToast],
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

  const handleSetAtmosphere = useCallback(
    (preset: AtmosphereId) => {
      setAtmosphere(preset);
      sendToWorld({ type: "folio-set-atmosphere", preset }, true);
      const label =
        ATMOSPHERES.find((item) => item.id === preset)?.label ?? preset;
      showToast(
        { id: "atmosphere", title: "Atmosphere", message: label },
        1800,
      );
    },
    [sendToWorld, showToast],
  );

  const handleSetPaint = useCallback(
    (preset: PaintId) => {
      setPaint(preset);
      sendToWorld({ type: "folio-set-paint", preset }, true);
      const label = PAINTS.find((item) => item.id === preset)?.label ?? preset;
      showToast({ id: "paint", title: "Rover Paint", message: label }, 1800);
    },
    [sendToWorld, showToast],
  );

  const handleToggleSound = useCallback(() => {
    setMuted((current) => {
      const next = !current;
      sendToWorld({ type: "folio-set-muted", muted: next }, started);
      return next;
    });
  }, [sendToWorld, started]);

  const handleCopyEmail = useCallback(() => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(SITE_CONFIG.email).catch(() => {
        // Clipboard permission denied — keep UI usable with mailto link.
      });
    }
    setEmailCopied(true);
    showToast(
      { id: "copy-email", title: "Copied", message: SITE_CONFIG.email },
      2000,
    );
    window.setTimeout(() => setEmailCopied(false), 2000);
  }, [showToast]);

  const handleCloseDrawer = useCallback(() => {
    setDrawerOpen(false);
    window.setTimeout(focusIframe, 20);
  }, [focusIframe]);

  const handleCloseModal = useCallback(() => {
    setModal(null);
    setEmailCopied(false);
    window.setTimeout(focusIframe, 20);
  }, [focusIframe]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.repeat) {
        if (modal) {
          handleCloseModal();
        } else if (drawerOpen) {
          handleCloseDrawer();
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
      };

      if (msg.type === "folio-exit-cv") {
        onExit();
      } else if (msg.type === "folio-ready") {
        setIsReady(true);
        focusIframe();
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
        msg.type === "folio-toast" &&
        typeof msg.id === "string" &&
        typeof msg.title === "string" &&
        typeof msg.message === "string"
      ) {
        showToast(
          {
            id: msg.id,
            title: msg.title,
            message: msg.message,
            action: msg.action === "flip" ? "flip" : undefined,
          },
          msg.action === "flip" ? undefined : 3200,
        );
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
        (msg.target === "email" || msg.target === "github")
      ) {
        setModal({ kind: "contact", target: msg.target });
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("message", handleMessage);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("message", handleMessage);
    };
  }, [
    dismissToast,
    drawerOpen,
    focusIframe,
    handleCloseDrawer,
    handleCloseModal,
    markZoneVisited,
    modal,
    onExit,
    showToast,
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
          className="pointer-events-auto fixed left-4 top-4 inline-flex min-h-[42px] cursor-pointer items-center whitespace-nowrap rounded-md border border-[#2A3142] bg-[#14171F] px-3.5 text-sm font-medium text-[#F8F9FA] shadow-[0_2px_10px_rgba(0,0,0,0.4)] transition-colors hover:border-[#D92638] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00DD72]"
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
            className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border bg-[#14171F] text-[#F8F9FA] shadow-[0_2px_10px_rgba(0,0,0,0.4)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00DD72] ${
              drawerOpen
                ? "border-[#D92638]"
                : "border-[#2A3142] hover:border-[#D92638]"
            }`}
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
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-[#2A3142] bg-[#14171F] text-[#00DD72] shadow-[0_2px_10px_rgba(0,0,0,0.4)] transition-colors hover:border-[#00DD72] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00DD72]"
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
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-[#2A3142] bg-[#14171F] text-[#F8F9FA] shadow-[0_2px_10px_rgba(0,0,0,0.4)] transition-colors hover:border-[#00DD72] hover:text-[#00DD72] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00DD72]"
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
            aria-pressed={!muted}
            aria-label={muted ? "Unmute audio" : "Mute audio"}
            onClick={handleToggleSound}
            className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border bg-[#14171F] shadow-[0_2px_10px_rgba(0,0,0,0.4)] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00DD72] ${
              !muted
                ? "border-[#00DD72] text-[#00DD72]"
                : "border-[#2A3142] text-[#94A3B8] hover:border-[#00DD72] hover:text-white"
            }`}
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

        {/* Telemetry Toast (zone discoveries, flip assist, paint/atmosphere changes) */}
        <AnimatePresence>
          {toast ? (
            <motion.div
              key={toast.id}
              role="status"
              aria-live="polite"
              initial={{ opacity: 0, y: -14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -14 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-x-0 top-4 flex justify-center px-16"
            >
              <div className="pointer-events-auto flex items-center gap-3 rounded-full border border-[#2A3142] bg-[#14171F]/95 px-4 py-2 text-xs shadow-[0_6px_24px_rgba(0,0,0,0.45)] backdrop-blur-sm">
                <span className="h-2 w-2 rounded-full bg-[#00DD72]" />
                <span className="font-mono font-semibold text-white">
                  {toast.title}
                </span>
                <span className="text-[#CBD5E1]">{toast.message}</span>
                {toast.action === "flip" ? (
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
              className="pointer-events-auto fixed right-16 top-4 flex max-h-[calc(100svh-2rem)] w-[calc(100vw-5.5rem)] max-w-[310px] flex-col overflow-auto rounded-lg border border-[#2A3142] bg-[#14171F] text-[#F8F9FA] shadow-[0_12px_36px_rgba(0,0,0,0.5)]"
            >
              <div className="border-b border-[#2A3142] p-3.5">
                <button
                  type="button"
                  onClick={onExit}
                  className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-md bg-[#D92638] px-4 text-sm font-medium text-white transition-colors hover:bg-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00DD72]"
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
                  className={`min-h-[40px] cursor-pointer border-b-2 transition-colors ${
                    drawerTab === "nav"
                      ? "border-[#00DD72] text-white"
                      : "border-transparent text-[#94A3B8] hover:text-white"
                  }`}
                >
                  Navigate
                </button>
                <button
                  type="button"
                  aria-pressed={drawerTab === "about"}
                  onClick={() => setDrawerTab("about")}
                  className={`min-h-[40px] cursor-pointer border-b-2 transition-colors ${
                    drawerTab === "about"
                      ? "border-[#00DD72] text-white"
                      : "border-transparent text-[#94A3B8] hover:text-white"
                  }`}
                >
                  About &amp; Stack
                </button>
              </div>

              {drawerTab === "nav" ? (
                <div className="space-y-4 p-3.5">
                  <div>
                    <div className="flex items-center justify-between font-mono text-[11px]">
                      <span className="text-[#94A3B8]">Zone Explorer</span>
                      <span className="text-[#00DD72]">
                        {visitedZones.length} / {TOTAL_ZONES} Discovered
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-[#1A1F2B]">
                      <div
                        className="h-full rounded-full bg-[#00DD72] transition-all duration-300"
                        style={{
                          width: `${(visitedZones.length / TOTAL_ZONES) * 100}%`,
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
                            className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-md border border-[#2A3142] bg-[#1A1F2B] px-3 text-left text-sm transition-colors hover:border-[#00DD72] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00DD72]"
                          >
                            <span className="flex items-center gap-2 font-medium text-white">
                              <span
                                className={`inline-block h-1.5 w-1.5 rounded-full ${
                                  visited ? "bg-[#00DD72]" : "bg-[#475569]"
                                }`}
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
                      {ATMOSPHERES.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={atmosphere === item.id}
                          onClick={() => handleSetAtmosphere(item.id)}
                          className={`flex min-h-[38px] cursor-pointer flex-col items-center justify-center gap-1 rounded-md border px-1.5 py-1.5 text-[10px] font-medium transition-colors ${
                            atmosphere === item.id
                              ? "border-[#00DD72] bg-[#1F2736] text-white"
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
                      ))}
                    </div>
                  </div>

                  <div className="border-t border-[#2A3142] pt-3">
                    <p className="font-mono text-[11px] text-[#94A3B8]">
                      Rover Paint
                    </p>
                    <div className="mt-2 grid grid-cols-3 gap-1.5">
                      {PAINTS.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          aria-pressed={paint === item.id}
                          onClick={() => handleSetPaint(item.id)}
                          className={`flex min-h-[38px] cursor-pointer flex-col items-center justify-center gap-1 rounded-md border px-1.5 py-1.5 text-[10px] font-medium transition-colors ${
                            paint === item.id
                              ? "border-[#00DD72] bg-[#1F2736] text-white"
                              : "border-[#2A3142] bg-[#1A1F2B] text-[#CBD5E1] hover:border-[#94A3B8]"
                          }`}
                        >
                          <span
                            className="flex h-2.5 w-5 overflow-hidden rounded-full border border-white/20"
                            aria-hidden="true"
                          >
                            <span
                              className="h-full w-3.5"
                              style={{ backgroundColor: item.swatch }}
                            />
                            <span
                              className="h-full w-1.5"
                              style={{ backgroundColor: item.trim }}
                            />
                          </span>
                          <span className="truncate">{item.label.split(" ")[0]}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-1.5 border-t border-[#2A3142] pt-3">
                    <button
                      type="button"
                      onClick={handleOpenMap}
                      className="inline-flex min-h-[38px] cursor-pointer items-center justify-center whitespace-nowrap rounded-md border border-[#2A3142] bg-[#1A1F2B] px-2 text-xs font-medium text-white transition-colors hover:border-[#00DD72]"
                    >
                      Map [N]
                    </button>
                    <button
                      type="button"
                      onClick={handleReset}
                      className="inline-flex min-h-[38px] cursor-pointer items-center justify-center whitespace-nowrap rounded-md border border-[#2A3142] bg-[#1A1F2B] px-2 text-xs font-medium text-white transition-colors hover:border-[#D92638]"
                    >
                      Reset [R]
                    </button>
                    <button
                      type="button"
                      aria-pressed={!muted}
                      onClick={handleToggleSound}
                      className={`inline-flex min-h-[38px] cursor-pointer items-center justify-center whitespace-nowrap rounded-md border px-2 text-xs font-medium transition-colors ${
                        !muted
                          ? "border-[#00DD72] bg-[#1A1F2B] text-[#00DD72]"
                          : "border-[#2A3142] bg-[#1A1F2B] text-[#CBD5E1] hover:border-[#00DD72]"
                      }`}
                    >
                      {muted ? "Muted" : "Audio"}
                    </button>
                  </div>

                  <div className="border-t border-[#2A3142] pt-3 font-mono text-[11px] leading-relaxed text-[#94A3B8]">
                    <p>
                      <kbd className="rounded border border-[#2A3142] bg-[#1A1F2B] px-1.5 py-0.5 text-white">
                        WASD
                      </kbd>{" "}
                      or Arrows to drive,{" "}
                      <kbd className="rounded border border-[#2A3142] bg-[#1A1F2B] px-1.5 py-0.5 text-white">
                        N
                      </kbd>{" "}
                      map
                    </p>
                    <p className="mt-1">
                      <kbd className="rounded border border-[#2A3142] bg-[#1A1F2B] px-1.5 py-0.5 text-white">
                        Space
                      </kbd>{" "}
                      brake,{" "}
                      <kbd className="rounded border border-[#2A3142] bg-[#1A1F2B] px-1.5 py-0.5 text-white">
                        Shift
                      </kbd>{" "}
                      boost,{" "}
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
                    <p className="mt-0.5 font-mono text-[11px] text-[#00DD72]">
                      {SITE_CONFIG.education}
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1]">
                      {SITE_CONFIG.bio}
                    </p>
                  </div>

                  {drsefHighlight ? (
                    <div className="border-l-2 border-[#D92638] pl-3">
                      <p className="font-mono text-[11px] text-[#00DD72]">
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
                    <a
                      href={`mailto:${SITE_CONFIG.email}`}
                      className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-md bg-[#D92638] px-3 text-xs font-medium text-white hover:bg-[#B91C1C]"
                    >
                      Email me
                    </a>
                    <a
                      href={SITE_CONFIG.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-md border border-[#2A3142] bg-[#1A1F2B] px-3 text-xs font-medium text-white hover:border-[#00DD72]"
                    >
                      GitHub
                    </a>
                  </div>
                </div>
              )}

              <div className="border-t border-[#2A3142] px-3.5 py-2.5 text-[11px] leading-snug text-[#94A3B8]">
                3D engine &amp; base assets adapted from{" "}
                <a
                  href="https://github.com/brunosimon/folio-2025"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E2E8F0] underline decoration-[#00DD72] underline-offset-2 hover:text-white"
                >
                  Bruno Simon (folio-2025, MIT License)
                </a>
              </div>
            </motion.aside>
          ) : null}
        </AnimatePresence>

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
              <div className="pointer-events-auto flex max-w-lg flex-col items-center gap-3 rounded-lg border border-[#2A3142] bg-[#14171F] px-6 py-5 text-center shadow-[0_12px_36px_rgba(0,0,0,0.5)]">
                <div>
                  <h2 className="font-mono text-sm font-medium text-white">
                    {SITE_CONFIG.name} — Interactive Portfolio
                  </h2>
                  <p className="mt-1 font-mono text-[11px] text-[#94A3B8]">
                    WASD / Arrows drive, Space brake, R reset, Esc exit
                  </p>
                </div>
                <div className="flex flex-wrap items-center justify-center gap-2.5">
                  <button
                    type="button"
                    onClick={handleStart}
                    className="inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap rounded-md bg-[#D92638] px-6 text-sm font-medium text-white transition-colors hover:bg-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00DD72]"
                  >
                    Click to Drive
                  </button>
                  <button
                    type="button"
                    aria-pressed={!muted}
                    onClick={handleToggleSound}
                    className={`inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap rounded-md border px-4 font-mono text-xs transition-colors ${
                      !muted
                        ? "border-[#00DD72] bg-[#1A1F2B] text-[#00DD72]"
                        : "border-[#2A3142] bg-[#1A1F2B] text-[#CBD5E1] hover:border-[#00DD72]"
                    }`}
                  >
                    {muted ? "Sound off" : "Sound on"}
                  </button>
                </div>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>

        {/* Crisp non-blocking daylight Project & Contact Detail Modal */}
        <AnimatePresence>
          {modal ? (
            <motion.div
              key={
                modal.kind === "project"
                  ? modal.project.slug
                  : `contact-${modal.target}`
              }
              role="dialog"
              aria-modal="false"
              aria-label={
                modal.kind === "project"
                  ? modal.project.title
                  : modal.target === "email"
                    ? "Email contact"
                    : "GitHub profile"
              }
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 12 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto fixed inset-x-0 bottom-0 max-h-[44svh] overflow-auto rounded-t-xl border border-rule bg-surface p-5 shadow-[0_1px_2px_var(--shadow-tint),0_12px_32px_var(--shadow-tint)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:max-h-[70svh] sm:w-[390px] sm:rounded-lg sm:p-6"
            >
              {modal.kind === "project" ? (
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
                      <h2 className="text-lg font-semibold text-ink">Email me</h2>
                      <p className="mt-1 font-mono text-xs text-ink-muted">
                        {SITE_CONFIG.email}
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
                    Reach out about projects, robotics research, or engineering
                    work.
                  </p>
                  <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleCopyEmail}
                      className="inline-flex min-h-[42px] cursor-pointer items-center whitespace-nowrap rounded-md bg-accent px-4 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
                    >
                      {emailCopied ? "Copied email" : "Copy email"}
                    </button>
                    <a
                      href={`mailto:${SITE_CONFIG.email}`}
                      className="inline-flex min-h-[42px] items-center whitespace-nowrap rounded-md border border-rule px-4 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                    >
                      Open mail app
                    </a>
                    <button
                      type="button"
                      onClick={onExit}
                      className="inline-flex min-h-[42px] cursor-pointer items-center whitespace-nowrap rounded-md border border-rule px-4 text-sm font-medium text-ink transition-colors hover:border-accent hover:text-accent"
                    >
                      Exit to CV
                    </button>
                  </div>
                </div>
              ) : (
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-semibold text-ink">GitHub</h2>
                      <p className="mt-1 font-mono text-xs text-ink-muted">
                        {SITE_CONFIG.handle}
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
                    Browse repositories, infrastructure tooling, and shipped web
                    apps.
                  </p>
                  <a
                    href={SITE_CONFIG.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 inline-flex min-h-[44px] items-center whitespace-nowrap rounded-md bg-accent px-5 text-sm font-medium text-white transition-colors hover:bg-accent-hover"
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
                className="inline-flex min-h-[40px] cursor-pointer items-center rounded-md border border-[#2A3142] px-4 text-xs font-medium text-white hover:border-[#00DD72]"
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

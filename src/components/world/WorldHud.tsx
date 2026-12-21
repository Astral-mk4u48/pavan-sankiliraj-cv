"use client";

import { useRef, useState, type PointerEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { SITE_CONFIG, SKILL_GROUPS } from "@/data/portfolio";
import { WAYPOINTS, type TouchState, type WaypointId } from "./worldState";

interface WorldHudProps {
  onExit: () => void;
  onStart: () => void;
  onReset: () => void;
  onTeleport: (waypoint: WaypointId) => void;
  started: boolean;
  soundEnabled: boolean;
  onToggleSound: () => void;
  modalOpen: boolean;
  touchRef: React.RefObject<TouchState>;
}

const STICK_MAX_RADIUS = 44;

export function WorldHud({
  onExit,
  onStart,
  onReset,
  onTeleport,
  started,
  soundEnabled,
  onToggleSound,
  modalOpen,
  touchRef,
}: WorldHudProps) {
  const [isCoarsePointer] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(pointer: coarse)").matches
      : false,
  );
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<"nav" | "about">("nav");
  const [knobOffset, setKnobOffset] = useState({ x: 0, y: 0 });
  const padRef = useRef<HTMLDivElement | null>(null);
  const pointerIdRef = useRef<number | null>(null);

  function updateStick(clientX: number, clientY: number) {
    const pad = padRef.current;
    if (!pad) return;
    const rect = pad.getBoundingClientRect();
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, STICK_MAX_RADIUS);
    const angle = dist > 0 ? Math.atan2(dy, dx) : 0;
    const ox = Math.cos(angle) * clamped;
    const oy = Math.sin(angle) * clamped;

    setKnobOffset({ x: ox, y: oy });
    touchRef.current.x = ox / STICK_MAX_RADIUS;
    touchRef.current.y = -oy / STICK_MAX_RADIUS;
  }

  function handleStickDown(event: PointerEvent<HTMLDivElement>) {
    if (pointerIdRef.current !== null) return;
    pointerIdRef.current = event.pointerId;
    event.currentTarget.setPointerCapture(event.pointerId);
    updateStick(event.clientX, event.clientY);
  }

  function handleStickMove(event: PointerEvent<HTMLDivElement>) {
    if (pointerIdRef.current !== event.pointerId) return;
    updateStick(event.clientX, event.clientY);
  }

  function handleStickUp(event: PointerEvent<HTMLDivElement>) {
    if (pointerIdRef.current !== event.pointerId) return;
    pointerIdRef.current = null;
    setKnobOffset({ x: 0, y: 0 });
    touchRef.current.x = 0;
    touchRef.current.y = 0;
  }

  const touchBottom = modalOpen
    ? "calc(42svh + 1rem)"
    : "calc(env(safe-area-inset-bottom) + 1rem)";

  return (
    <>
      {/* Always-accessible Exit to CV button */}
      <button
        type="button"
        onClick={onExit}
        className="fixed left-4 top-4 z-40 inline-flex min-h-[40px] cursor-pointer items-center whitespace-nowrap rounded-md border border-[#2A2F42] bg-[#12141B] px-3.5 text-sm font-medium text-white transition-colors hover:border-[#DC2626] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00DD72]"
      >
        Exit to CV
      </button>

      {/* Compact top-right square icon buttons */}
      <div className="fixed right-4 top-4 z-40 flex flex-col gap-2">
        <button
          type="button"
          aria-expanded={drawerOpen}
          aria-label={drawerOpen ? "Close studio menu" : "Open studio menu"}
          onClick={() => setDrawerOpen((open) => !open)}
          className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border bg-[#12141B] text-white transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00DD72] ${
            drawerOpen ? "border-[#DC2626]" : "border-[#2A2F42] hover:border-[#DC2626]"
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
          aria-label="Jump to waypoints"
          onClick={() => {
            setDrawerTab("nav");
            setDrawerOpen(true);
          }}
          className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border border-[#2A2F42] bg-[#12141B] text-[#00DD72] transition-colors hover:border-[#00DD72] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00DD72]"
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
          aria-pressed={soundEnabled}
          aria-label={soundEnabled ? "Mute audio" : "Enable audio"}
          onClick={onToggleSound}
          className={`flex h-11 w-11 cursor-pointer items-center justify-center rounded-md border bg-[#12141B] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00DD72] ${
            soundEnabled
              ? "border-[#00DD72] text-[#00DD72]"
              : "border-[#2A2F42] text-[#9CA3AF] hover:border-[#00DD72] hover:text-white"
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
            {soundEnabled ? (
              <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a9 9 0 0 1 0 14" />
            ) : (
              <path d="M22 9l-6 6M16 9l6 6" />
            )}
          </svg>
        </button>
      </div>

      {/* Collapsible side-docked studio drawer */}
      <AnimatePresence>
        {drawerOpen ? (
          <motion.aside
            key="studio-drawer"
            aria-label="3D Studio Controls"
            initial={{ opacity: 0, x: 18 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 18 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="fixed right-16 top-4 z-40 flex max-h-[calc(100svh-2rem)] w-[calc(100vw-5.5rem)] max-w-[300px] flex-col overflow-auto rounded-lg border border-[#2A2F42] bg-[#12141B] text-white"
          >
            <div className="border-b border-[#2A2F42] p-3.5">
              <button
                type="button"
                onClick={onExit}
                className="inline-flex min-h-[42px] w-full cursor-pointer items-center justify-center whitespace-nowrap rounded-md bg-[#DC2626] px-4 text-sm font-medium text-white transition-colors hover:bg-[#B91C1C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00DD72]"
              >
                Back to Editorial CV
              </button>
              <p className="mt-2 text-center font-mono text-[11px] text-[#9CA3AF]">
                or press Esc anytime
              </p>
            </div>

            <div className="grid grid-cols-2 border-b border-[#2A2F42] font-mono text-xs">
              <button
                type="button"
                aria-pressed={drawerTab === "nav"}
                onClick={() => setDrawerTab("nav")}
                className={`min-h-[40px] cursor-pointer border-b-2 transition-colors ${
                  drawerTab === "nav"
                    ? "border-[#00DD72] text-white"
                    : "border-transparent text-[#9CA3AF] hover:text-white"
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
                    : "border-transparent text-[#9CA3AF] hover:text-white"
                }`}
              >
                About &amp; Stack
              </button>
            </div>

            {drawerTab === "nav" ? (
              <div className="space-y-4 p-3.5">
                <div>
                  <p className="font-mono text-[11px] text-[#9CA3AF]">
                    Quick-Jump Waypoints
                  </p>
                  <div className="mt-2 grid gap-1.5">
                    {WAYPOINTS.map((wp) => (
                      <button
                        key={wp.id}
                        type="button"
                        onClick={() => {
                          onStart();
                          onTeleport(wp.id);
                          setDrawerOpen(false);
                        }}
                        className="flex min-h-[40px] w-full cursor-pointer items-center justify-between rounded-md border border-[#2A2F42] bg-[#181B25] px-3 text-left text-sm text-white transition-colors hover:border-[#00DD72] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00DD72]"
                      >
                        <span className="font-medium">{wp.label}</span>
                        <span className="font-mono text-[11px] text-[#00DD72]">
                          {wp.hint}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-[#2A2F42] pt-3.5">
                  <button
                    type="button"
                    onClick={onReset}
                    className="inline-flex min-h-[40px] cursor-pointer items-center justify-center whitespace-nowrap rounded-md border border-[#2A2F42] bg-[#181B25] px-3 text-xs font-medium text-white transition-colors hover:border-[#DC2626]"
                  >
                    Reset (R)
                  </button>
                  <button
                    type="button"
                    aria-pressed={soundEnabled}
                    onClick={onToggleSound}
                    className={`inline-flex min-h-[40px] cursor-pointer items-center justify-center whitespace-nowrap rounded-md border px-3 text-xs font-medium transition-colors ${
                      soundEnabled
                        ? "border-[#00DD72] bg-[#181B25] text-[#00DD72]"
                        : "border-[#2A2F42] bg-[#181B25] text-[#D1D5DB] hover:border-[#00DD72]"
                    }`}
                  >
                    {soundEnabled ? "Sound on (M)" : "Muted (M)"}
                  </button>
                </div>

                <div className="border-t border-[#2A2F42] pt-3 font-mono text-[11px] leading-relaxed text-[#9CA3AF]">
                  <p>
                    <kbd className="rounded border border-[#2A2F42] bg-[#181B25] px-1.5 py-0.5 text-white">
                      WASD
                    </kbd>{" "}
                    or Arrows to drive
                  </p>
                  <p className="mt-1">
                    <kbd className="rounded border border-[#2A2F42] bg-[#181B25] px-1.5 py-0.5 text-white">
                      Space
                    </kbd>{" "}
                    to handbrake and drift
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4 p-3.5 text-sm">
                <div>
                  <h3 className="font-semibold text-white">{SITE_CONFIG.name}</h3>
                  <p className="mt-0.5 font-mono text-[11px] text-[#00DD72]">
                    {SITE_CONFIG.education}
                  </p>
                  <p className="mt-2 text-xs leading-relaxed text-[#D1D5DB]">
                    {SITE_CONFIG.bio}
                  </p>
                </div>

                <div className="space-y-2.5 border-t border-[#2A2F42] pt-3">
                  {SKILL_GROUPS.map((group) => (
                    <div key={group.label}>
                      <p className="font-mono text-[11px] text-[#9CA3AF]">
                        {group.label}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-[#E5E7EB]">
                        {group.items.join(", ")}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-2 gap-2 border-t border-[#2A2F42] pt-3">
                  <a
                    href={`mailto:${SITE_CONFIG.email}`}
                    className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-md bg-[#DC2626] px-3 text-xs font-medium text-white hover:bg-[#B91C1C]"
                  >
                    Email me
                  </a>
                  <a
                    href={SITE_CONFIG.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center justify-center whitespace-nowrap rounded-md border border-[#2A2F42] bg-[#181B25] px-3 text-xs font-medium text-white hover:border-[#00DD72]"
                  >
                    GitHub
                  </a>
                </div>
              </div>
            )}

            <div className="border-t border-[#2A2F42] px-3.5 py-2.5 text-[11px] leading-snug text-[#9CA3AF]">
              3D world inspired by &amp; adapted from{" "}
              <a
                href="https://github.com/brunosimon/folio-2025"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#D1D5DB] underline decoration-[#00DD72] underline-offset-2 hover:text-white"
              >
                Bruno Simon (folio-2025, MIT License)
              </a>
            </div>
          </motion.aside>
        ) : null}
      </AnimatePresence>

      {/* Hand-drawn-style entry overlay before driving starts */}
      <AnimatePresence>
        {!started ? (
          <motion.div
            key="start-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="pointer-events-none fixed inset-x-0 bottom-10 z-30 flex flex-col items-center gap-3 px-4"
          >
            <div className="pointer-events-auto flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={onStart}
                className="group relative inline-flex min-h-[54px] cursor-pointer items-center gap-3 whitespace-nowrap rounded-md border-2 border-white bg-[#12141B] px-7 font-mono text-sm font-medium tracking-[0.06em] text-white transition-colors hover:border-[#00DD72] hover:text-[#00DD72] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#00DD72]"
              >
                <span>CLICK TO START</span>
                <svg
                  width="20"
                  height="16"
                  viewBox="0 0 24 18"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <path d="M2 9c5-1 12-1 19 0" />
                  <path d="M15 3c2 2.5 4 4.5 6 6-2 1.5-4 3.5-6 6" />
                </svg>
              </button>

              <button
                type="button"
                aria-pressed={soundEnabled}
                onClick={onToggleSound}
                className="inline-flex min-h-[54px] cursor-pointer items-center whitespace-nowrap rounded-md border border-[#2A2F42] bg-[#12141B] px-4 font-mono text-xs text-[#D1D5DB] transition-colors hover:border-[#00DD72] hover:text-white"
              >
                {soundEnabled ? "Sound on" : "Sound off"}
              </button>
            </div>
            <p className="font-mono text-xs text-[#9CA3AF]">
              Press Enter, Space, or click to take the wheel
            </p>
          </motion.div>
        ) : null}
      </AnimatePresence>

      {/* Mobile touch controls */}
      {started && isCoarsePointer ? (
        <>
          <div
            ref={padRef}
            onPointerDown={handleStickDown}
            onPointerMove={handleStickMove}
            onPointerUp={handleStickUp}
            onPointerCancel={handleStickUp}
            aria-label="Drive joystick"
            className="fixed left-4 z-40 flex h-32 w-32 touch-none select-none items-center justify-center rounded-full border border-[#2A2F42] bg-[#12141B] transition-[bottom] duration-200"
            style={{ bottom: touchBottom }}
          >
            <div
              className="pointer-events-none h-12 w-12 rounded-full border-2 border-[#00DD72] bg-[#DC2626]"
              style={{
                transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
              }}
            />
          </div>

          <div
            className="fixed right-4 z-40 flex flex-col gap-3 transition-[bottom] duration-200"
            style={{ bottom: touchBottom }}
          >
            <button
              type="button"
              onClick={onReset}
              className="inline-flex min-h-[56px] min-w-[76px] cursor-pointer items-center justify-center whitespace-nowrap rounded-md border border-[#2A2F42] bg-[#12141B] px-4 text-sm font-medium text-white active:border-[#00DD72]"
            >
              Reset
            </button>
            <button
              type="button"
              onPointerDown={() => {
                touchRef.current.brake = true;
              }}
              onPointerUp={() => {
                touchRef.current.brake = false;
              }}
              onPointerLeave={() => {
                touchRef.current.brake = false;
              }}
              onPointerCancel={() => {
                touchRef.current.brake = false;
              }}
              className="inline-flex min-h-[56px] min-w-[76px] touch-none select-none cursor-pointer items-center justify-center whitespace-nowrap rounded-md bg-[#DC2626] px-4 text-sm font-medium text-white active:bg-[#B91C1C]"
            >
              Brake
            </button>
          </div>
        </>
      ) : null}

      {/* Minimal desktop keycap hint when driving */}
      {started && !isCoarsePointer ? (
        <div className="pointer-events-none fixed bottom-4 left-4 z-30 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-md border border-[#2A2F42] bg-[#12141B] px-3.5 py-2 font-mono text-xs text-[#D1D5DB]">
          <span className="inline-flex items-center gap-1">
            <kbd className="rounded border border-[#2A2F42] bg-[#181B25] px-1.5 py-0.5 text-white">
              W
            </kbd>
            <kbd className="rounded border border-[#2A2F42] bg-[#181B25] px-1.5 py-0.5 text-white">
              A
            </kbd>
            <kbd className="rounded border border-[#2A2F42] bg-[#181B25] px-1.5 py-0.5 text-white">
              S
            </kbd>
            <kbd className="rounded border border-[#2A2F42] bg-[#181B25] px-1.5 py-0.5 text-white">
              D
            </kbd>
            <span className="ml-1 text-[#9CA3AF]">drive</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded border border-[#2A2F42] bg-[#181B25] px-1.5 py-0.5 text-white">
              Space
            </kbd>
            <span className="text-[#9CA3AF]">drift</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="rounded border border-[#2A2F42] bg-[#181B25] px-1.5 py-0.5 text-white">
              R
            </kbd>
            <span className="text-[#9CA3AF]">reset</span>
          </span>
        </div>
      ) : null}
    </>
  );
}

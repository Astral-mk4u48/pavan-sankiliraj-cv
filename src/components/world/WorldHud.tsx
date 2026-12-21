"use client";

import { useRef, useState, type PointerEvent } from "react";
import type { TouchState } from "./worldState";

interface WorldHudProps {
  onExit: () => void;
  onReset: () => void;
  touchRef: React.RefObject<TouchState>;
}

const STICK_MAX_RADIUS = 44;

export function WorldHud({ onExit, onReset, touchRef }: WorldHudProps) {
  const [isCoarsePointer] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(pointer: coarse)").matches
      : false,
  );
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

  return (
    <>
      <button
        type="button"
        onClick={onExit}
        className="fixed left-4 top-4 z-40 inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap rounded-md bg-ink px-4 text-sm font-medium text-white shadow-[0_1px_2px_var(--shadow-tint),0_4px_12px_var(--shadow-tint)] transition-colors hover:bg-accent"
      >
        Exit to CV
      </button>

      {isCoarsePointer ? (
        <>
          <div
            ref={padRef}
            onPointerDown={handleStickDown}
            onPointerMove={handleStickMove}
            onPointerUp={handleStickUp}
            onPointerCancel={handleStickUp}
            aria-label="Drive joystick"
            className="fixed left-4 z-40 flex h-32 w-32 touch-none select-none items-center justify-center rounded-full border border-rule bg-surface shadow-[0_1px_2px_var(--shadow-tint),0_8px_24px_var(--shadow-tint)]"
            style={{ bottom: "calc(env(safe-area-inset-bottom) + 1rem)" }}
          >
            <div
              className="pointer-events-none h-12 w-12 rounded-full bg-ink"
              style={{
                transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
              }}
            />
          </div>

          <div
            className="fixed right-4 z-40 flex flex-col gap-3"
            style={{ bottom: "calc(env(safe-area-inset-bottom) + 1rem)" }}
          >
            <button
              type="button"
              onClick={onReset}
              className="inline-flex min-h-[56px] min-w-[76px] cursor-pointer items-center justify-center whitespace-nowrap rounded-md border border-rule bg-surface px-4 text-sm font-medium text-ink shadow-[0_1px_2px_var(--shadow-tint),0_4px_12px_var(--shadow-tint)] active:border-accent"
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
              className="inline-flex min-h-[56px] min-w-[76px] touch-none select-none cursor-pointer items-center justify-center whitespace-nowrap rounded-md bg-accent px-4 text-sm font-medium text-white shadow-[0_1px_2px_var(--shadow-tint),0_4px_12px_var(--shadow-tint)] active:bg-accent-hover"
            >
              Brake
            </button>
          </div>
        </>
      ) : null}
    </>
  );
}

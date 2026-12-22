"use client";

import { useEffect, useRef } from "react";

const TRAIL_COUNT = 14;
const VIEW_W = 1440;
const VIEW_H = 680;

interface SpringNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const TRACE_PATHS = [
  "M 96 116 H 290 L 340 166 H 532 L 570 204 H 696",
  "M 96 146 H 268 L 318 196 H 504 L 542 234 H 696",
  "M 96 176 H 244 L 294 226 H 474 L 512 264 H 650",
  "M 110 530 H 320 L 376 474 H 552 L 598 428 H 712",
  "M 110 560 H 348 L 404 504 H 584 L 628 460 H 726",
  "M 1344 120 H 1120 L 1062 178 H 904 L 866 216 H 782",
  "M 1344 150 H 1094 L 1036 208 H 884 L 846 246 H 772",
  "M 1344 508 H 1110 L 1052 450 H 896 L 856 410 H 782",
  "M 1344 538 H 1136 L 1078 480 H 926 L 886 440 H 796",
  "M 250 96 V 260 L 310 320 V 430",
  "M 1190 96 V 270 L 1130 330 V 584",
  "M 430 604 V 468 L 478 420 H 592",
  "M 1010 604 V 488 L 962 440 H 866",
  "M 660 96 V 184 L 690 214",
  "M 780 96 V 184 L 750 214",
  "M 340 344 H 545",
  "M 895 344 H 1140",
];

const CRIMSON_BUS = [
  "M 88 336 H 215 L 250 301 H 566",
  "M 88 352 H 225 L 260 317 H 566",
  "M 874 308 H 1165 L 1205 268 H 1352",
  "M 874 324 H 1175 L 1215 284 H 1352",
  "M 712 436 V 582 L 675 618",
  "M 728 436 V 572 L 765 608",
];

const VIAS: Array<[number, number]> = [
  [290, 116],
  [532, 166],
  [318, 196],
  [376, 474],
  [552, 474],
  [1062, 178],
  [904, 178],
  [1052, 450],
  [896, 450],
  [250, 260],
  [1190, 270],
  [478, 420],
  [962, 440],
  [660, 184],
  [780, 184],
  [545, 344],
  [895, 344],
  [340, 344],
  [1140, 344],
  [180, 280],
  [1260, 398],
  [395, 248],
  [1045, 280],
  [510, 560],
  [930, 558],
];

const FASTENERS: Array<[number, number]> = [
  [44, 44],
  [1396, 44],
  [44, 636],
  [1396, 636],
  [596, 224],
  [844, 224],
  [596, 422],
  [844, 422],
];

const SMD_PARTS: Array<{ x: number; y: number; w: number; h: number }> = [
  { x: 356, y: 204, w: 22, h: 10 },
  { x: 356, y: 222, w: 22, h: 10 },
  { x: 392, y: 204, w: 22, h: 10 },
  { x: 392, y: 222, w: 22, h: 10 },
  { x: 486, y: 378, w: 12, h: 24 },
  { x: 506, y: 378, w: 12, h: 24 },
  { x: 526, y: 378, w: 12, h: 24 },
  { x: 912, y: 208, w: 24, h: 12 },
  { x: 944, y: 208, w: 24, h: 12 },
  { x: 912, y: 382, w: 12, h: 26 },
  { x: 932, y: 382, w: 12, h: 26 },
  { x: 952, y: 382, w: 12, h: 26 },
  { x: 1082, y: 392, w: 38, h: 18 },
  { x: 312, y: 448, w: 40, h: 18 },
];

export function HeroXRay() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const circleRefs = useRef<Array<SVGCircleElement | null>>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 720,
    y: 332,
    active: false,
  });

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const nodes: SpringNode[] = Array.from({ length: TRAIL_COUNT }, (_, i) => ({
      x: 720 + Math.cos(i * 0.42) * 16,
      y: 332 + Math.sin(i * 0.42) * 10,
      vx: 0,
      vy: 0,
    }));

    const applyNodes = (boost: number) => {
      const p = pointerRef.current;
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const el = circleRefs.current[i];
        if (!el) continue;
        const n = nodes[i];
        el.setAttribute("cx", n.x.toFixed(1));
        el.setAttribute("cy", n.y.toFixed(1));
        const baseR = p.active ? 124 - i * 6.4 + boost : 92 - i * 5.0;
        el.setAttribute("r", Math.max(20, Math.min(148, baseR)).toFixed(1));
      }
    };

    if (reduced) {
      applyNodes(0);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      const target = pointerRef.current;

      const leadTargetX = target.active
        ? target.x
        : 720 + Math.sin(elapsed * 0.55) * 175;
      const leadTargetY = target.active
        ? target.y
        : 336 + Math.cos(elapsed * 0.85) * 32;

      nodes[0].vx += (leadTargetX - nodes[0].x) * 0.24;
      nodes[0].vy += (leadTargetY - nodes[0].y) * 0.24;
      nodes[0].vx *= 0.65;
      nodes[0].vy *= 0.65;
      nodes[0].x += nodes[0].vx;
      nodes[0].y += nodes[0].vy;

      const speed = Math.hypot(nodes[0].vx, nodes[0].vy);
      const speedBoost = Math.min(20, speed * 0.6);

      for (let i = 1; i < TRAIL_COUNT; i++) {
        const prev = nodes[i - 1];
        const curr = nodes[i];
        const stiffness = 0.29 - i * 0.008;
        curr.vx += (prev.x - curr.x) * stiffness;
        curr.vy += (prev.y - curr.y) * stiffness;
        curr.vx *= 0.67;
        curr.vy *= 0.67;
        curr.x += curr.vx;
        curr.y += curr.vy;
      }

      applyNodes(speedBoost);
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const updatePointerFromEvent = (clientX: number, clientY: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const nx = ((clientX - rect.left) / rect.width) * VIEW_W;
    const ny = ((clientY - rect.top) / rect.height) * VIEW_H;
    pointerRef.current.x = Math.max(0, Math.min(VIEW_W, nx));
    pointerRef.current.y = Math.max(0, Math.min(VIEW_H, ny));
    pointerRef.current.active = true;
  };

  return (
    <section
      id="top"
      data-cad-section="01 // HERO_CHASSIS"
      aria-label="Pavan Sankiliraj"
      className="relative flex min-h-[calc(100svh-6rem)] w-full items-center justify-center px-4 py-6 sm:px-8 sm:py-10"
    >
      <div
        ref={stageRef}
        onPointerMove={(e) => updatePointerFromEvent(e.clientX, e.clientY)}
        onPointerDown={(e) => updatePointerFromEvent(e.clientX, e.clientY)}
        onPointerLeave={() => {
          pointerRef.current.active = false;
        }}
        className="relative w-full max-w-[1440px] cursor-crosshair select-none overflow-hidden border border-hairline bg-surface touch-none"
      >
        <h1 className="sr-only">Pavan Sankiliraj</h1>

        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="block h-auto w-full"
          role="img"
          aria-label="Pavan Sankiliraj display typography with interactive internal PCB hardware reveal"
        >
          <defs>
            <filter
              id="hero-liquid-goo"
              x="-20%"
              y="-20%"
              width="140%"
              height="140%"
            >
              <feGaussianBlur
                in="SourceGraphic"
                stdDeviation="18"
                result="blur"
              />
              <feColorMatrix
                in="blur"
                mode="matrix"
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10"
                result="goo"
              />
              <feComposite in="SourceGraphic" in2="goo" operator="atop" />
            </filter>

            <mask id="hero-liquid-mask" maskUnits="userSpaceOnUse">
              <rect x="0" y="0" width={VIEW_W} height={VIEW_H} fill="#000000" />
              <g filter="url(#hero-liquid-goo)">
                {Array.from({ length: TRAIL_COUNT }, (_, i) => (
                  <circle
                    key={i}
                    ref={(node) => {
                      circleRefs.current[i] = node;
                    }}
                    cx={720}
                    cy={332}
                    r={Math.max(20, 92 - i * 5.0)}
                    fill="#FFFFFF"
                  />
                ))}
              </g>
            </mask>

            <pattern
              id="pcb-ground-hatch"
              width="16"
              height="16"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M0 16L16 0"
                stroke="var(--pcb-silkscreen)"
                strokeOpacity="0.06"
                strokeWidth="1"
              />
            </pattern>
          </defs>

          {/* BASE ARCHITECTURAL MATTE LAYER */}
          <rect
            x="0"
            y="0"
            width={VIEW_W}
            height={VIEW_H}
            fill="var(--bg-surface)"
          />

          {/* Inner chassis registration frame (x=88..1352, y=88..592) */}
          <g stroke="var(--border-hairline)" strokeWidth="1">
            <line x1="0" y1="88" x2={VIEW_W} y2="88" />
            <line x1="0" y1="592" x2={VIEW_W} y2="592" />
            <line x1="88" y1="0" x2="88" y2={VIEW_H} />
            <line x1="1352" y1="0" x2="1352" y2={VIEW_H} />
            <line x1="720" y1="0" x2="720" y2="88" />
            <line x1="720" y1="592" x2="720" y2={VIEW_H} />
          </g>

          {/* Corner machined fasteners */}
          {FASTENERS.slice(0, 4).map(([fx, fy]) => (
            <g key={`base-fastener-${fx}-${fy}`}>
              <circle
                cx={fx}
                cy={fy}
                r="10"
                fill="var(--bg-canvas)"
                stroke="var(--border-hairline)"
                strokeWidth="1.5"
              />
              <circle
                cx={fx}
                cy={fy}
                r="4"
                fill="none"
                stroke="var(--ink-secondary)"
                strokeWidth="1.2"
              />
              <line
                x1={fx - 3}
                y1={fy}
                x2={fx + 3}
                y2={fy}
                stroke="var(--ink-secondary)"
                strokeWidth="1.2"
              />
            </g>
          ))}

          {/* Display name sized with generous side margins inside x=88..1352 */}
          <g
            fontFamily="var(--font-syne), sans-serif"
            fontWeight="800"
            textAnchor="middle"
            aria-hidden="true"
          >
            <text
              x="724"
              y="314"
              fontSize="190"
              letterSpacing="-5"
              fill="var(--shadow-tint)"
            >
              PAVAN
            </text>
            <text
              x="724"
              y="462"
              fontSize="104"
              letterSpacing="-3"
              fill="var(--shadow-tint)"
            >
              SANKILIRAJ
            </text>

            <text
              x="720"
              y="308"
              fontSize="190"
              letterSpacing="-5"
              fill="var(--ink-primary)"
            >
              PAVAN
            </text>
            <text
              x="720"
              y="456"
              fontSize="104"
              letterSpacing="-3"
              fill="var(--ink-primary)"
            >
              SANKILIRAJ
            </text>
          </g>

          {/* Subtle chassis silkscreen coordinates */}
          <g
            fontFamily="var(--font-jetbrains), monospace"
            fontSize="13"
            fill="var(--ink-secondary)"
          >
            <text x="108" y="52">
              ASTRAL-NODE // CHASSIS-01
            </text>
            <text x="1332" y="52" textAnchor="end">
              32.9546 N, 97.0150 W
            </text>
            <text x="108" y="640">
              COPPELL, TX · CHS9 2030
            </text>
            <text x="1332" y="640" textAnchor="end">
              MOVE CURSOR TO X-RAY
            </text>
          </g>

          {/* REVEALED INTERNAL HARDWARE LAYER (Liquid Metaball Mask) */}
          <g mask="url(#hero-liquid-mask)" aria-hidden="true">
            <rect
              x="0"
              y="0"
              width={VIEW_W}
              height={VIEW_H}
              fill="var(--pcb-substrate)"
            />
            <rect
              x="0"
              y="0"
              width={VIEW_W}
              height={VIEW_H}
              fill="url(#pcb-ground-hatch)"
            />

            {/* Copper traces */}
            <g
              fill="none"
              stroke="var(--pcb-copper)"
              strokeWidth="3"
              strokeLinejoin="round"
              strokeLinecap="square"
              strokeOpacity="0.9"
            >
              {TRACE_PATHS.map((d, idx) => (
                <path key={`trace-${idx}`} d={d} />
              ))}
            </g>

            {/* Crimson signal bus */}
            <g
              fill="none"
              stroke="var(--pcb-crimson)"
              strokeWidth="3.5"
              strokeLinejoin="round"
              strokeLinecap="square"
            >
              {CRIMSON_BUS.map((d, idx) => (
                <path key={`bus-${idx}`} d={d} />
              ))}
            </g>

            {/* Braided ribbon cable harness */}
            <g fill="none" strokeLinecap="round" opacity="0.88">
              <path
                d="M 118 338 C 208 338, 250 400, 340 400 H 566"
                stroke="var(--pcb-silkscreen)"
                strokeWidth="2.2"
                strokeDasharray="6 6"
              />
              <path
                d="M 118 354 C 208 354, 250 416, 340 416 H 566"
                stroke="var(--pcb-copper)"
                strokeWidth="2.6"
                strokeDasharray="10 4"
              />
              <path
                d="M 874 396 H 1090 C 1170 396, 1210 334, 1322 334"
                stroke="var(--pcb-crimson)"
                strokeWidth="2.6"
                strokeDasharray="8 5"
              />
            </g>

            {/* Drill vias */}
            {VIAS.map(([vx, vy], idx) => (
              <g key={`via-${idx}`}>
                <circle
                  cx={vx}
                  cy={vy}
                  r="6"
                  fill="var(--pcb-copper)"
                  stroke="var(--pcb-substrate)"
                  strokeWidth="1.5"
                />
                <circle cx={vx} cy={vy} r="2.6" fill="var(--pcb-substrate)" />
              </g>
            ))}

            {/* SMD passive components */}
            {SMD_PARTS.map((part, idx) => (
              <g key={`smd-${idx}`}>
                <rect
                  x={part.x}
                  y={part.y}
                  width={part.w}
                  height={part.h}
                  fill="var(--pcb-silkscreen)"
                  fillOpacity="0.16"
                  stroke="var(--pcb-silkscreen)"
                  strokeOpacity="0.65"
                  strokeWidth="1"
                />
                <rect
                  x={part.x}
                  y={part.y}
                  width={Math.min(5, part.w * 0.25)}
                  height={part.h}
                  fill="var(--pcb-copper)"
                />
                <rect
                  x={part.x + part.w - Math.min(5, part.w * 0.25)}
                  y={part.y}
                  width={Math.min(5, part.w * 0.25)}
                  height={part.h}
                  fill="var(--pcb-copper)"
                />
              </g>
            ))}

            {/* Central ESP32-S3 RF shield module */}
            <g>
              <rect
                x="568"
                y="204"
                width="304"
                height="244"
                rx="4"
                fill="var(--pcb-substrate)"
                stroke="var(--pcb-silkscreen)"
                strokeOpacity="0.72"
                strokeWidth="2"
              />
              <path
                d="M 594 240 H 846 M 604 256 H 836 M 604 256 V 272 H 660 V 256 M 692 256 V 272 H 748 V 256 M 780 256 V 272 H 836"
                fill="none"
                stroke="var(--pcb-copper)"
                strokeWidth="3"
              />
              <rect
                x="612"
                y="284"
                width="216"
                height="128"
                rx="3"
                fill="var(--pcb-silkscreen)"
                fillOpacity="0.12"
                stroke="var(--pcb-silkscreen)"
                strokeWidth="1.5"
              />
              {Array.from({ length: 11 }, (_, i) => (
                <g key={`pin-${i}`}>
                  <rect
                    x="558"
                    y={236 + i * 17}
                    width="12"
                    height="7"
                    fill="var(--pcb-copper)"
                  />
                  <rect
                    x="870"
                    y={236 + i * 17}
                    width="12"
                    height="7"
                    fill="var(--pcb-copper)"
                  />
                </g>
              ))}
              <rect
                x="628"
                y="300"
                width="10"
                height="10"
                fill="var(--pcb-crimson)"
              />
              <g
                fontFamily="var(--font-jetbrains), monospace"
                fill="var(--pcb-silkscreen)"
              >
                <text x="720" y="334" fontSize="19" fontWeight="600" textAnchor="middle">
                  ESP32-S3 // 240MHZ
                </text>
                <text x="720" y="358" fontSize="12" textAnchor="middle" opacity="0.82">
                  WROOM-1 · I2C-1602 · UART
                </text>
                <text x="720" y="382" fontSize="11" textAnchor="middle" opacity="0.68">
                  3V3 / GND / GPIO / SPI0
                </text>
                <text
                  x="720"
                  y="402"
                  fontSize="12"
                  fontWeight="600"
                  textAnchor="middle"
                  fill="var(--pcb-crimson)"
                >
                  ASTRAL-NODE
                </text>
              </g>
            </g>

            {/* Standoffs & fasteners */}
            {FASTENERS.map(([fx, fy]) => (
              <g key={`pcb-fastener-${fx}-${fy}`}>
                <circle
                  cx={fx}
                  cy={fy}
                  r="9"
                  fill="var(--pcb-substrate)"
                  stroke="var(--pcb-copper)"
                  strokeWidth="2"
                />
                <circle
                  cx={fx}
                  cy={fy}
                  r="4"
                  fill="none"
                  stroke="var(--pcb-silkscreen)"
                  strokeWidth="1.2"
                />
              </g>
            ))}

            {/* Cutout stencil matching outer display name */}
            <g
              fontFamily="var(--font-syne), sans-serif"
              fontWeight="800"
              textAnchor="middle"
              fill="none"
              stroke="var(--pcb-silkscreen)"
              strokeWidth="2"
              strokeOpacity="0.9"
            >
              <text x="720" y="308" fontSize="190" letterSpacing="-5">
                PAVAN
              </text>
              <text x="720" y="456" fontSize="104" letterSpacing="-3">
                SANKILIRAJ
              </text>
            </g>

            <g
              fontFamily="var(--font-jetbrains), monospace"
              fontSize="12"
              fill="var(--pcb-silkscreen)"
              fillOpacity="0.72"
            >
              <text x="116" y="108">
                ASTRAL-NODE · REV.4
              </text>
              <text x="116" y="520">
                PWR_RAIL · 3V3_REG
              </text>
              <text x="1324" y="110" textAnchor="end">
                STARKCORE_I2C
              </text>
              <text x="1324" y="496" textAnchor="end">
                ROVER_IMU_TX
              </text>
            </g>
          </g>
        </svg>
      </div>
    </section>
  );
}

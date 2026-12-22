"use client";

import { useEffect, useRef } from "react";

const TRAIL_COUNT = 12;
const VIEW_W = 1440;
const VIEW_H = 720;

interface SpringNode {
  x: number;
  y: number;
  vx: number;
  vy: number;
}

const TRACE_PATHS = [
  "M 70 110 H 290 L 340 160 H 540 L 580 200 H 710",
  "M 70 142 H 265 L 315 192 H 510 L 550 232 H 710",
  "M 70 174 H 240 L 290 224 H 480 L 520 264 H 660",
  "M 110 560 H 320 L 380 500 H 560 L 605 455 H 720",
  "M 110 592 H 350 L 410 532 H 590 L 635 487 H 735",
  "M 1370 120 H 1120 L 1060 180 H 900 L 860 220 H 780",
  "M 1370 152 H 1095 L 1035 212 H 880 L 840 252 H 770",
  "M 1370 530 H 1110 L 1050 470 H 890 L 850 430 H 780",
  "M 1370 562 H 1135 L 1075 502 H 920 L 880 462 H 795",
  "M 250 70 V 260 L 310 320 V 450",
  "M 1190 70 V 280 L 1130 340 V 640",
  "M 430 660 V 490 L 480 440 H 610",
  "M 1010 660 V 520 L 960 470 H 860",
  "M 660 80 V 185 L 690 215",
  "M 780 80 V 185 L 750 215",
  "M 340 360 H 545",
  "M 895 360 H 1140",
];

const CRIMSON_BUS = [
  "M 40 352 H 215 L 250 317 H 565",
  "M 40 368 H 225 L 260 333 H 565",
  "M 875 322 H 1165 L 1205 282 H 1400",
  "M 875 338 H 1175 L 1215 298 H 1400",
  "M 712 455 V 635 L 675 672",
  "M 728 455 V 625 L 765 662",
];

const VIAS: Array<[number, number]> = [
  [290, 110],
  [540, 160],
  [315, 192],
  [380, 500],
  [560, 500],
  [1060, 180],
  [900, 180],
  [1050, 470],
  [890, 470],
  [250, 260],
  [1190, 280],
  [480, 440],
  [960, 470],
  [660, 185],
  [780, 185],
  [545, 360],
  [895, 360],
  [340, 360],
  [1140, 360],
  [180, 280],
  [1260, 410],
  [395, 250],
  [1045, 290],
  [510, 590],
  [930, 585],
];

const FASTENERS: Array<[number, number]> = [
  [44, 44],
  [1396, 44],
  [44, 676],
  [1396, 676],
  [596, 240],
  [844, 240],
  [596, 444],
  [844, 444],
];

const SMD_PARTS: Array<{ x: number; y: number; w: number; h: number }> = [
  { x: 356, y: 210, w: 22, h: 10 },
  { x: 356, y: 228, w: 22, h: 10 },
  { x: 392, y: 210, w: 22, h: 10 },
  { x: 392, y: 228, w: 22, h: 10 },
  { x: 486, y: 396, w: 12, h: 24 },
  { x: 506, y: 396, w: 12, h: 24 },
  { x: 526, y: 396, w: 12, h: 24 },
  { x: 912, y: 216, w: 24, h: 12 },
  { x: 944, y: 216, w: 24, h: 12 },
  { x: 912, y: 400, w: 12, h: 26 },
  { x: 932, y: 400, w: 12, h: 26 },
  { x: 952, y: 400, w: 12, h: 26 },
  { x: 1082, y: 408, w: 38, h: 18 },
  { x: 312, y: 468, w: 40, h: 18 },
];

export function HeroXRay() {
  const stageRef = useRef<HTMLDivElement | null>(null);
  const circleRefs = useRef<Array<SVGCircleElement | null>>([]);
  const pointerRef = useRef<{ x: number; y: number; active: boolean }>({
    x: 720,
    y: 342,
    active: false,
  });

  useEffect(() => {
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    const nodes: SpringNode[] = Array.from({ length: TRAIL_COUNT }, (_, i) => ({
      x: 720 + Math.cos(i * 0.45) * 18,
      y: 342 + Math.sin(i * 0.45) * 10,
      vx: 0,
      vy: 0,
    }));

    const applyNodes = () => {
      const p = pointerRef.current;
      for (let i = 0; i < TRAIL_COUNT; i++) {
        const el = circleRefs.current[i];
        if (!el) continue;
        const n = nodes[i];
        el.setAttribute("cx", n.x.toFixed(1));
        el.setAttribute("cy", n.y.toFixed(1));
        const baseR = p.active ? 118 - i * 6.5 : 88 - i * 5.2;
        el.setAttribute("r", Math.max(22, baseR).toFixed(1));
      }
    };

    if (reduced) {
      applyNodes();
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      const target = pointerRef.current;

      const leadTargetX = target.active
        ? target.x
        : 720 + Math.sin(elapsed * 0.55) * 155;
      const leadTargetY = target.active
        ? target.y
        : 344 + Math.cos(elapsed * 0.85) * 34;

      nodes[0].vx += (leadTargetX - nodes[0].x) * 0.24;
      nodes[0].vy += (leadTargetY - nodes[0].y) * 0.24;
      nodes[0].vx *= 0.66;
      nodes[0].vy *= 0.66;
      nodes[0].x += nodes[0].vx;
      nodes[0].y += nodes[0].vy;

      for (let i = 1; i < TRAIL_COUNT; i++) {
        const prev = nodes[i - 1];
        const curr = nodes[i];
        const k = 0.28 - i * 0.008;
        curr.vx += (prev.x - curr.x) * k;
        curr.vy += (prev.y - curr.y) * k;
        curr.vx *= 0.68;
        curr.vy *= 0.68;
        curr.x += curr.vx;
        curr.y += curr.vy;
      }

      applyNodes();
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
      aria-label="Pavan Sankiliraj"
      className="relative flex min-h-[calc(100svh-6rem)] w-full items-center justify-center px-4 py-6 sm:px-8 sm:py-10"
    >
      <div
        ref={stageRef}
        data-cad-label="HERO_XRAY_STAGE · 1440×720"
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
          aria-label="Pavan Sankiliraj monumental display typography with interactive internal PCB hardware reveal"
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
                values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9"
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
                    cy={342}
                    r={Math.max(22, 88 - i * 5.2)}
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

          {/* Subtle chassis registration lines */}
          <g stroke="var(--border-hairline)" strokeWidth="1">
            <line x1="0" y1="88" x2={VIEW_W} y2="88" />
            <line x1="0" y1="632" x2={VIEW_W} y2="632" />
            <line x1="88" y1="0" x2="88" y2={VIEW_H} />
            <line x1="1352" y1="0" x2="1352" y2={VIEW_H} />
            <line x1="720" y1="0" x2="720" y2="88" />
            <line x1="720" y1="632" x2="720" y2={VIEW_H} />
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

          {/* Monumental Display Name — depth shadow + matte carbon ink */}
          <g
            fontFamily="var(--font-syne), sans-serif"
            fontWeight="800"
            textAnchor="middle"
            aria-hidden="true"
          >
            <text
              x="724"
              y="336"
              fontSize="248"
              letterSpacing="-10"
              fill="var(--shadow-tint)"
            >
              PAVAN
            </text>
            <text
              x="724"
              y="526"
              fontSize="164"
              letterSpacing="-6"
              fill="var(--shadow-tint)"
            >
              SANKILIRAJ
            </text>

            <text
              x="720"
              y="330"
              fontSize="248"
              letterSpacing="-10"
              fill="var(--ink-primary)"
            >
              PAVAN
            </text>
            <text
              x="720"
              y="520"
              fontSize="164"
              letterSpacing="-6"
              fill="var(--ink-primary)"
            >
              SANKILIRAJ
            </text>
          </g>

          {/* Subtle chassis silkscreen ticks */}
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
            <text x="108" y="676">
              COPPELL, TX
            </text>
            <text x="1332" y="676" textAnchor="end">
              SWEEP TO X-RAY
            </text>
          </g>

          {/* REVEALED INTERNAL HARDWARE LAYER (Liquid Cursor SVG Mask) */}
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
              strokeOpacity="0.88"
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
            <g fill="none" strokeLinecap="round" opacity="0.85">
              <path
                d="M 120 355 C 210 355, 250 420, 340 420 H 560"
                stroke="var(--pcb-silkscreen)"
                strokeWidth="2"
                strokeDasharray="6 6"
              />
              <path
                d="M 120 370 C 210 370, 250 435, 340 435 H 560"
                stroke="var(--pcb-copper)"
                strokeWidth="2.5"
                strokeDasharray="10 4"
              />
              <path
                d="M 880 412 H 1090 C 1170 412, 1210 350, 1320 350"
                stroke="var(--pcb-crimson)"
                strokeWidth="2.5"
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
                  strokeOpacity="0.6"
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

            {/* Central ESP32-S3-WROOM-1 RF shield module */}
            <g>
              <rect
                x="568"
                y="214"
                width="304"
                height="256"
                rx="4"
                fill="var(--pcb-substrate)"
                stroke="var(--pcb-silkscreen)"
                strokeOpacity="0.7"
                strokeWidth="2"
              />
              {/* Exposed RF antenna meander */}
              <path
                d="M 594 252 H 846 M 604 268 H 836 M 604 268 V 284 H 660 V 268 M 692 268 V 284 H 748 V 268 M 780 268 V 284 H 836"
                fill="none"
                stroke="var(--pcb-copper)"
                strokeWidth="3"
              />
              {/* Brushed metal shield plate */}
              <rect
                x="612"
                y="296"
                width="216"
                height="136"
                rx="3"
                fill="var(--pcb-silkscreen)"
                fillOpacity="0.12"
                stroke="var(--pcb-silkscreen)"
                strokeWidth="1.5"
              />
              {/* IC pin pads */}
              {Array.from({ length: 12 }, (_, i) => (
                <g key={`pin-${i}`}>
                  <rect
                    x="558"
                    y={246 + i * 17}
                    width="12"
                    height="7"
                    fill="var(--pcb-copper)"
                  />
                  <rect
                    x="870"
                    y={246 + i * 17}
                    width="12"
                    height="7"
                    fill="var(--pcb-copper)"
                  />
                </g>
              ))}
              <rect
                x="628"
                y="312"
                width="10"
                height="10"
                fill="var(--pcb-crimson)"
              />
              <g
                fontFamily="var(--font-jetbrains), monospace"
                fill="var(--pcb-silkscreen)"
              >
                <text x="720" y="346" fontSize="22" fontWeight="600" textAnchor="middle">
                  ESP32-S3
                </text>
                <text x="720" y="370" fontSize="12" textAnchor="middle" opacity="0.82">
                  WROOM-1 · 240MHZ · I2C-1602
                </text>
                <text x="720" y="392" fontSize="11" textAnchor="middle" opacity="0.68">
                  3V3 / GND / GPIO / UART
                </text>
                <text
                  x="720"
                  y="416"
                  fontSize="11"
                  textAnchor="middle"
                  fill="var(--pcb-crimson)"
                >
                  ASTRAL-NODE REV.4
                </text>
              </g>
            </g>

            {/* Standoffs & fasteners inside cavity */}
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

            {/* Cutout typography outlines registering with outer layer */}
            <g
              fontFamily="var(--font-syne), sans-serif"
              fontWeight="800"
              textAnchor="middle"
              fill="none"
              stroke="var(--pcb-silkscreen)"
              strokeWidth="2"
              strokeOpacity="0.88"
            >
              <text x="720" y="330" fontSize="248" letterSpacing="-10">
                PAVAN
              </text>
              <text x="720" y="520" fontSize="164" letterSpacing="-6">
                SANKILIRAJ
              </text>
            </g>

            {/* Peripheral PCB silkscreen markings */}
            <g
              fontFamily="var(--font-jetbrains), monospace"
              fontSize="12"
              fill="var(--pcb-silkscreen)"
              fillOpacity="0.72"
            >
              <text x="116" y="102">
                BUS_A · SPI0
              </text>
              <text x="116" y="550">
                PWR_RAIL · 3V3_REG
              </text>
              <text x="1324" y="112" textAnchor="end">
                STARKCORE_I2C
              </text>
              <text x="1324" y="520" textAnchor="end">
                ROVER_IMU_TX
              </text>
            </g>
          </g>
        </svg>
      </div>
    </section>
  );
}

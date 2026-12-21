import { createContext, useContext, type RefObject } from "react";
import type * as THREE from "three";
import type { ProjectItem } from "@/data/portfolio";

export interface Controls {
  forward: number;
  steer: number;
  brake: boolean;
}

export interface KeyState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  brake: boolean;
}

export interface TouchState {
  x: number;
  y: number;
  brake: boolean;
}

export type ActiveZone =
  | {
      key: string;
      kind: "project";
      project: ProjectItem;
    }
  | {
      key: string;
      kind: "contact";
      target: "email" | "github";
    }
  | null;

export interface RoverState {
  position: THREE.Vector3;
  velocity: THREE.Vector3;
  speed: number;
}

export interface SoundEngine {
  setEnabled: (enabled: boolean) => void;
  update: (speedNorm: number, skidNorm?: number) => void;
  thud: (intensity: number) => void;
  dispose: () => void;
}

export type WaypointId = "spawn" | "projects" | "server" | "sandbox" | "contact";

export interface WaypointConfig {
  id: WaypointId;
  label: string;
  hint: string;
  position: [number, number, number];
  yaw: number;
}

export const WAYPOINTS: WaypointConfig[] = [
  {
    id: "spawn",
    label: "Spawn Pad",
    hint: "0, 0",
    position: [0, 1.25, 1.2],
    yaw: 0,
  },
  {
    id: "projects",
    label: "Projects",
    hint: "Z -14",
    position: [0, 1.25, -11],
    yaw: 0,
  },
  {
    id: "server",
    label: "astral-node",
    hint: "X -24",
    position: [-14, 1.25, 0],
    yaw: Math.PI / 2,
  },
  {
    id: "sandbox",
    label: "Sandbox",
    hint: "X +22",
    position: [14, 1.25, 0],
    yaw: -Math.PI / 2,
  },
  {
    id: "contact",
    label: "Contact",
    hint: "Z +20",
    position: [0, 1.25, 12],
    yaw: Math.PI,
  },
];

export interface WorldContextValue {
  keysRef: RefObject<KeyState>;
  touchRef: RefObject<TouchState>;
  roverStateRef: RefObject<RoverState>;
  soundRef: RefObject<SoundEngine | null>;
  started: boolean;
  registerTeleport: (fn: (waypoint: WaypointId) => void) => void;
  teleportTo: (waypoint: WaypointId) => void;
  reset: () => void;
  setZone: (key: string, zone: ActiveZone) => void;
  activeZoneKey: string | null;
}

export const WorldContext = createContext<WorldContextValue | null>(null);

export function useWorld(): WorldContextValue {
  const ctx = useContext(WorldContext);
  if (!ctx) {
    throw new Error("useWorld must be used inside WorldContext.Provider");
  }
  return ctx;
}

export function isRoverBody(userData: unknown): boolean {
  return (
    typeof userData === "object" &&
    userData !== null &&
    "kind" in userData &&
    (userData as { kind?: unknown }).kind === "rover"
  );
}

export function isGroundBody(userData: unknown): boolean {
  return (
    typeof userData === "object" &&
    userData !== null &&
    "kind" in userData &&
    (userData as { kind?: unknown }).kind === "ground"
  );
}

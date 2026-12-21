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
  update: (speedNorm: number) => void;
  thud: (intensity: number) => void;
  dispose: () => void;
}

export interface WorldContextValue {
  keysRef: RefObject<KeyState>;
  touchRef: RefObject<TouchState>;
  roverStateRef: RefObject<RoverState>;
  soundRef: RefObject<SoundEngine | null>;
  registerReset: (fn: () => void) => void;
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

"use client";

import {
  Component,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Grid, Text } from "@react-three/drei";
import { CuboidCollider, Physics, RigidBody } from "@react-three/rapier";
import * as THREE from "three";
import { createSoundEngine } from "@/lib/sound";
import { ContactPlaza } from "./ContactPlaza";
import { PhysicsSandbox } from "./PhysicsSandbox";
import { ProjectModal } from "./ProjectModal";
import { ProjectsBoulevard } from "./ProjectsBoulevard";
import { RoverVehicle } from "./RoverVehicle";
import { ServerTower } from "./ServerTower";
import { WorldHud } from "./WorldHud";
import {
  WorldContext,
  type ActiveZone,
  type KeyState,
  type RoverState,
  type SoundEngine,
  type TouchState,
  useWorld,
} from "./worldState";

interface WorldCanvasProps {
  onExit: () => void;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

class WorldErrorBoundary extends Component<
  { onExit: () => void; children: ReactNode },
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <FallbackCard
          title="The 3D studio hit an error"
          description="Something interrupted rendering. Everything in the studio is also on the CV."
          onExit={this.props.onExit}
        />
      );
    }
    return this.props.children;
  }
}

function FallbackCard({
  title,
  description,
  onExit,
}: {
  title: string;
  description: string;
  onExit: () => void;
}) {
  return (
    <div className="flex h-[100svh] w-full items-center justify-center bg-world px-5">
      <div className="max-w-md rounded-lg border border-rule bg-surface p-8 shadow-[0_1px_2px_var(--shadow-tint),0_8px_24px_var(--shadow-tint)]">
        <h2 className="text-xl font-semibold text-ink">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
          {description}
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

function Ready({ onReady }: { onReady: () => void }) {
  useEffect(() => {
    onReady();
  }, [onReady]);
  return null;
}

function SunRig() {
  const lightRef = useRef<THREE.DirectionalLight | null>(null);
  const target = useMemo(() => new THREE.Object3D(), []);
  const { scene } = useThree();
  const { roverStateRef } = useWorld();

  useEffect(() => {
    scene.add(target);
    if (lightRef.current) {
      lightRef.current.target = target;
    }
    return () => {
      scene.remove(target);
    };
  }, [scene, target]);

  useFrame(() => {
    const pos = roverStateRef.current.position;
    target.position.set(pos.x, 0, pos.z);
    target.updateMatrixWorld();
    if (lightRef.current) {
      lightRef.current.position.set(pos.x + 12, 20, pos.z + 8);
    }
  });

  return (
    <directionalLight
      ref={lightRef}
      color="#FFFDF9"
      intensity={1.4}
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.0005}
      shadow-normalBias={0.02}
      shadow-camera-left={-18}
      shadow-camera-right={18}
      shadow-camera-top={18}
      shadow-camera-bottom={-18}
      shadow-camera-near={1}
      shadow-camera-far={60}
    />
  );
}

function GroundArrow({
  position,
  rotationY,
  label,
}: {
  position: [number, number, number];
  rotationY: number;
  label: string;
}) {
  const geometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 1.0);
    shape.lineTo(0.65, -0.1);
    shape.lineTo(0.24, -0.1);
    shape.lineTo(0.24, -0.9);
    shape.lineTo(-0.24, -0.9);
    shape.lineTo(-0.24, -0.1);
    shape.lineTo(-0.65, -0.1);
    shape.closePath();
    const geom = new THREE.ShapeGeometry(shape);
    geom.rotateX(-Math.PI / 2);
    return geom;
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
    };
  }, [geometry]);

  return (
    <group position={position}>
      <mesh
        geometry={geometry}
        rotation={[0, rotationY, 0]}
        position={[0, 0.015, 0]}
      >
        <meshBasicMaterial color="#6B7280" />
      </mesh>
      <group rotation={[0, Math.PI / 4, 0]} position={[0, 0.02, 0]}>
        <Text
          position={[0, 0, 1.55]}
          rotation={[-Math.PI / 2, 0, 0]}
          font="/fonts/jetbrains-mono-500.woff"
          fontSize={0.55}
          color="#4B5563"
          anchorX="center"
          anchorY="middle"
        >
          {label}
        </Text>
      </group>
    </group>
  );
}

function CrossroadsSpawn() {
  return (
    <group position={[0, 0, 0]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow>
        <circleGeometry args={[4, 48]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.95} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.016, 0]}>
        <ringGeometry args={[3.72, 4.0, 48]} />
        <meshBasicMaterial color="#0F4C81" />
      </mesh>
      <group rotation={[0, Math.PI / 4, 0]}>
        <Text
          position={[0, 0.02, 2.35]}
          rotation={[-Math.PI / 2, 0, 0]}
          font="/fonts/urbanist-700.woff"
          fontSize={0.56}
          color="#111827"
          anchorX="center"
          anchorY="middle"
        >
          PAVAN SANKILIRAJ
        </Text>
      </group>

      <GroundArrow position={[0, 0, -7]} rotationY={0} label="Projects" />
      <GroundArrow position={[7, 0, 0]} rotationY={-Math.PI / 2} label="Sandbox" />
      <GroundArrow position={[-7, 0, 0]} rotationY={Math.PI / 2} label="Server Lab" />
      <GroundArrow position={[0, 0, 7]} rotationY={Math.PI} label="Contact" />
    </group>
  );
}

function StudioFloor() {
  return (
    <>
      <RigidBody type="fixed" colliders={false} userData={{ kind: "ground" }}>
        <CuboidCollider args={[100, 0.5, 100]} position={[0, -0.5, 0]} />
      </RigidBody>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]} receiveShadow>
        <planeGeometry args={[220, 220]} />
        <meshStandardMaterial color="#F4F5F7" roughness={1} metalness={0} />
      </mesh>
      <Grid
        position={[0, 0.01, 0]}
        cellSize={2}
        cellThickness={0.6}
        sectionSize={10}
        sectionThickness={1}
        cellColor="#E5E7EB"
        sectionColor="#E5E7EB"
        infiniteGrid
        fadeDistance={90}
        fadeStrength={1.2}
      />
    </>
  );
}

function isInteractiveElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "BUTTON" || tag === "A" || tag === "INPUT" || tag === "TEXTAREA";
}

export default function WorldCanvas({ onExit }: WorldCanvasProps) {
  const [hasWebGL2] = useState(() => {
    if (typeof document === "undefined") return false;
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2"));
  });
  const [isReady, setIsReady] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [activeZone, setActiveZone] = useState<ActiveZone>(null);
  const [dismissedKey, setDismissedKey] = useState<string | null>(null);

  const keysRef = useRef<KeyState>({
    forward: false,
    backward: false,
    left: false,
    right: false,
    brake: false,
  });
  const touchRef = useRef<TouchState>({ x: 0, y: 0, brake: false });
  const roverStateRef = useRef<RoverState>({
    position: new THREE.Vector3(0, 1.2, 0),
    velocity: new THREE.Vector3(0, 0, 0),
    speed: 0,
  });
  const soundRef = useRef<SoundEngine | null>(null);
  const resetFnRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const engine = createSoundEngine();
    soundRef.current = engine;
    return () => {
      engine.dispose();
      soundRef.current = null;
    };
  }, []);

  const registerReset = useCallback((fn: () => void) => {
    resetFnRef.current = fn;
  }, []);

  const reset = useCallback(() => {
    resetFnRef.current?.();
  }, []);

  const toggleSound = useCallback(() => {
    setSoundEnabled((current) => {
      const next = !current;
      soundRef.current?.setEnabled(next);
      return next;
    });
  }, []);

  const setZone = useCallback((key: string, zone: ActiveZone) => {
    if (zone) {
      setActiveZone(zone);
      setDismissedKey((prev) => (prev === key ? prev : null));
    } else {
      setActiveZone((current) => (current?.key === key ? null : current));
      setDismissedKey((prev) => (prev === key ? null : prev));
    }
  }, []);

  const visibleZone =
    activeZone && activeZone.key !== dismissedKey ? activeZone : null;

  const handleCloseModal = useCallback(() => {
    if (activeZone) {
      setDismissedKey(activeZone.key);
    }
  }, [activeZone]);

  const handleReady = useCallback(() => {
    setIsReady(true);
  }, []);

  useEffect(() => {
    const clearKeys = () => {
      keysRef.current.forward = false;
      keysRef.current.backward = false;
      keysRef.current.left = false;
      keysRef.current.right = false;
      keysRef.current.brake = false;
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      const code = event.code;
      const isArrow =
        code === "ArrowUp" ||
        code === "ArrowDown" ||
        code === "ArrowLeft" ||
        code === "ArrowRight";

      if (code === "Escape") {
        if (!event.repeat) onExit();
        return;
      }

      if (code === "Space" && isInteractiveElement(event.target)) {
        return;
      }

      if (isArrow || code === "Space") {
        event.preventDefault();
      }

      if (code === "KeyW" || code === "ArrowUp") keysRef.current.forward = true;
      if (code === "KeyS" || code === "ArrowDown") keysRef.current.backward = true;
      if (code === "KeyA" || code === "ArrowLeft") keysRef.current.left = true;
      if (code === "KeyD" || code === "ArrowRight") keysRef.current.right = true;
      if (code === "Space") keysRef.current.brake = true;
      if (code === "KeyR" && !event.repeat) reset();
      if (code === "KeyM" && !event.repeat) toggleSound();
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      const code = event.code;
      if (code === "KeyW" || code === "ArrowUp") keysRef.current.forward = false;
      if (code === "KeyS" || code === "ArrowDown") keysRef.current.backward = false;
      if (code === "KeyA" || code === "ArrowLeft") keysRef.current.left = false;
      if (code === "KeyD" || code === "ArrowRight") keysRef.current.right = false;
      if (code === "Space") keysRef.current.brake = false;
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);
    window.addEventListener("blur", clearKeys);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
      window.removeEventListener("blur", clearKeys);
    };
  }, [onExit, reset, toggleSound]);

  const activeZoneKey = activeZone?.key ?? null;

  const contextValue = useMemo(
    () => ({
      keysRef,
      touchRef,
      roverStateRef,
      soundRef,
      registerReset,
      reset,
      setZone,
      activeZoneKey,
    }),
    [activeZoneKey, registerReset, reset, setZone],
  );

  if (!hasWebGL2) {
    return (
      <FallbackCard
        title="The 3D studio needs WebGL2"
        description="WebGL2 is unavailable on this device. Everything in the studio is also on the CV."
        onExit={onExit}
      />
    );
  }

  return (
    <WorldErrorBoundary onExit={onExit}>
      <div className="relative h-[100svh] w-full overflow-hidden bg-world touch-none">
        <WorldContext.Provider value={contextValue}>
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [14, 14, 14], fov: 40, near: 0.5, far: 220 }}
            gl={{ antialias: true }}
          >
            <color attach="background" args={["#F4F5F7"]} />
            <fog attach="fog" args={["#F4F5F7", 45, 110]} />
            <hemisphereLight args={["#E2E8F0", "#CBD5E1", 0.9]} />
            <SunRig />

            {/* Stronger gravity keeps arcade jumps snappy instead of floaty. */}
            <Physics gravity={[0, -18, 0]}>
              <Ready onReady={handleReady} />
              <StudioFloor />
              <CrossroadsSpawn />
              <ProjectsBoulevard />
              <PhysicsSandbox />
              <ServerTower />
              <ContactPlaza />
              <RoverVehicle />
            </Physics>
          </Canvas>
        </WorldContext.Provider>

        <WorldHud
          onExit={onExit}
          onReset={reset}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          modalOpen={Boolean(visibleZone)}
          touchRef={touchRef}
        />

        <ProjectModal zone={visibleZone} onClose={handleCloseModal} />

        {!isReady ? (
          <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center bg-world">
            <p className="font-mono text-sm text-ink-secondary">
              Loading 3D studio...
            </p>
          </div>
        ) : null}
      </div>
    </WorldErrorBoundary>
  );
}

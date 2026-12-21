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
  type WaypointId,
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
    <div className="flex h-[100svh] w-full items-center justify-center bg-[#11131A] px-5">
      <div className="max-w-md rounded-lg border border-[#2A2F42] bg-[#12141B] p-8 text-white">
        <h2 className="text-xl font-semibold">{title}</h2>
        <p className="mt-2 text-sm leading-relaxed text-[#9CA3AF]">
          {description}
        </p>
        <button
          type="button"
          onClick={onExit}
          className="mt-6 inline-flex min-h-[44px] cursor-pointer items-center whitespace-nowrap rounded-md bg-[#DC2626] px-5 text-sm font-medium text-white transition-colors hover:bg-[#B91C1C]"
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
      lightRef.current.position.set(pos.x + 12, 20, pos.z + 9);
    }
  });

  return (
    <directionalLight
      ref={lightRef}
      color="#B7C4FF"
      intensity={1.8}
      castShadow
      shadow-mapSize={[2048, 2048]}
      shadow-bias={-0.0005}
      shadow-normalBias={0.02}
      shadow-camera-left={-20}
      shadow-camera-right={20}
      shadow-camera-top={20}
      shadow-camera-bottom={-20}
      shadow-camera-near={1}
      shadow-camera-far={65}
    />
  );
}

function GrassPatches() {
  const meshRef = useRef<THREE.InstancedMesh | null>(null);
  const count = 140;

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    const darkGreen = new THREE.Color("#1A2D28");
    const midGreen = new THREE.Color("#223B34");

    // Deterministic ring clusters placed outside the driving lanes.
    const clusters = [
      { cx: -7.5, cz: -5.5, r: 2.6 },
      { cx: 7.4, cz: -5.8, r: 2.4 },
      { cx: -7.8, cz: 5.8, r: 2.8 },
      { cx: 7.2, cz: 6.2, r: 2.6 },
      { cx: -11.5, cz: 3.8, r: 2.2 },
    ];

    for (let i = 0; i < count; i += 1) {
      const cluster = clusters[i % clusters.length];
      const angle = i * 2.39996;
      const dist = ((i * 17) % 100) / 100 * cluster.r;
      const x = cluster.cx + Math.cos(angle) * dist;
      const z = cluster.cz + Math.sin(angle) * dist;
      const h = 0.35 + ((i * 13) % 10) * 0.04;
      dummy.position.set(x, h * 0.45, z);
      dummy.rotation.set(0, angle, (((i % 5) - 2) * 0.08));
      dummy.scale.set(0.18, h, 0.18);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, i % 3 === 0 ? midGreen : darkGreen);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  }, []);

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]} castShadow>
      <coneGeometry args={[0.7, 1, 4]} />
      <meshStandardMaterial roughness={0.95} />
    </instancedMesh>
  );
}

function StylizedTree({
  position,
  scale = 1,
}: {
  position: [number, number, number];
  scale?: number;
}) {
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.65, 0]} castShadow>
        <cylinderGeometry args={[0.16, 0.24, 1.3, 6]} />
        <meshStandardMaterial color="#2D2624" roughness={0.95} />
      </mesh>
      <mesh position={[0, 1.85, 0]} castShadow>
        <coneGeometry args={[1.15, 1.8, 7]} />
        <meshStandardMaterial color="#1D322E" roughness={0.9} />
      </mesh>
      <mesh position={[0, 2.75, 0]} castShadow>
        <coneGeometry args={[0.85, 1.5, 7]} />
        <meshStandardMaterial color="#243E38" roughness={0.9} />
      </mesh>
      <mesh position={[0, 3.45, 0]} castShadow>
        <icosahedronGeometry args={[0.45, 0]} />
        <meshStandardMaterial color="#2B4B44" roughness={0.88} />
      </mesh>
    </group>
  );
}

function WarmLamppost({
  position,
  withLight = true,
}: {
  position: [number, number, number];
  withLight?: boolean;
}) {
  return (
    <group position={position}>
      <mesh position={[0, 0.14, 0]} castShadow>
        <boxGeometry args={[0.48, 0.28, 0.48]} />
        <meshStandardMaterial color="#1E2230" roughness={0.85} />
      </mesh>
      <mesh position={[0, 1.65, 0]} castShadow>
        <cylinderGeometry args={[0.08, 0.13, 2.8, 8]} />
        <meshStandardMaterial color="#14161B" roughness={0.78} metalness={0.35} />
      </mesh>
      <mesh position={[0, 3.2, 0]}>
        <boxGeometry args={[0.44, 0.56, 0.44]} />
        <meshStandardMaterial
          color="#FFF3D1"
          emissive="#FFB347"
          emissiveIntensity={3.0}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 3.56, 0]} castShadow>
        <coneGeometry args={[0.42, 0.28, 4]} />
        <meshStandardMaterial color="#14161B" roughness={0.75} metalness={0.3} />
      </mesh>
      {withLight ? (
        <pointLight
          color="#FFB347"
          intensity={14}
          distance={16}
          decay={2}
          position={[0, 3.1, 0]}
        />
      ) : null}
    </group>
  );
}

function ParkBench({
  position,
  rotationY = 0,
}: {
  position: [number, number, number];
  rotationY?: number;
}) {
  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.12, 0.62]} />
        <meshStandardMaterial color="#3B312E" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.82, -0.24]} rotation={[0.18, 0, 0]} castShadow>
        <boxGeometry args={[2.0, 0.46, 0.1]} />
        <meshStandardMaterial color="#3B312E" roughness={0.9} />
      </mesh>
      <mesh position={[-0.78, 0.21, 0]} castShadow>
        <boxGeometry args={[0.12, 0.42, 0.52]} />
        <meshStandardMaterial color="#14161B" roughness={0.75} metalness={0.3} />
      </mesh>
      <mesh position={[0.78, 0.21, 0]} castShadow>
        <boxGeometry args={[0.12, 0.42, 0.52]} />
        <meshStandardMaterial color="#14161B" roughness={0.75} metalness={0.3} />
      </mesh>
    </group>
  );
}

function GroundArrow({
  position,
  rotationY,
  label,
  accent = "#00DD72",
}: {
  position: [number, number, number];
  rotationY: number;
  label: string;
  accent?: string;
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
      <mesh geometry={geometry} rotation={[0, rotationY, 0]} position={[0, 0.02, 0]}>
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={0.8}
          toneMapped={false}
        />
      </mesh>
      <group rotation={[0, Math.PI / 4, 0]} position={[0, 0.024, 0]}>
        <Text
          position={[0, 0, 1.55]}
          rotation={[-Math.PI / 2, 0, 0]}
          font="/fonts/jetbrains-mono-500.woff"
          fontSize={0.5}
          color="#CBD5E1"
          anchorX="center"
          anchorY="middle"
        >
          {label}
        </Text>
      </group>
    </group>
  );
}

function GiantNameBlocks() {
  const words = [
    { text: "PAVAN", x: -0.2, z: -2.0, color: "#DC2626" },
    { text: "SANKILIRAJ", x: 0.2, z: -3.8, color: "#1E2230" },
  ] as const;

  return (
    <group>
      {words.map((word) => {
        const letters = word.text.split("");
        const spacing = 0.88;
        const startX = word.x - ((letters.length - 1) * spacing) / 2;

        return letters.map((char, idx) => (
          <RigidBody
            key={`${word.text}-${idx}`}
            position={[startX + idx * spacing, 0.7, word.z]}
            colliders={false}
            density={0.22}
            friction={0.45}
            linearDamping={0.6}
            angularDamping={0.6}
          >
            <CuboidCollider args={[0.38, 0.68, 0.24]} />
            <mesh castShadow receiveShadow>
              <boxGeometry args={[0.76, 1.36, 0.48]} />
              <meshStandardMaterial
                color={word.color}
                roughness={word.color === "#DC2626" ? 0.45 : 0.78}
                metalness={0.18}
              />
            </mesh>
            <mesh position={[0, -0.62, 0]}>
              <boxGeometry args={[0.8, 0.08, 0.52]} />
              <meshStandardMaterial
                color="#00DD72"
                emissive="#00DD72"
                emissiveIntensity={0.9}
                toneMapped={false}
              />
            </mesh>
            <Text
              position={[0, 0.02, 0.25]}
              font="/fonts/urbanist-700.woff"
              fontSize={0.78}
              color="#FFFFFF"
              anchorX="center"
              anchorY="middle"
            >
              {char}
            </Text>
          </RigidBody>
        ));
      })}
    </group>
  );
}

function CrossroadsSpawn() {
  return (
    <group position={[0, 0, 0]}>
      {/* Framed stepped circular landing pedestal */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]} receiveShadow>
        <circleGeometry args={[5.2, 56]} />
        <meshStandardMaterial color="#1B1F2C" roughness={0.94} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.017, 0]}>
        <ringGeometry args={[4.95, 5.2, 56]} />
        <meshStandardMaterial
          color="#DC2626"
          emissive="#DC2626"
          emissiveIntensity={1.1}
          toneMapped={false}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.017, 0]}>
        <ringGeometry args={[4.68, 4.78, 56]} />
        <meshStandardMaterial
          color="#00DD72"
          emissive="#00DD72"
          emissiveIntensity={1.2}
          toneMapped={false}
        />
      </mesh>

      {/* Giant 3D block lettering spelling PAVAN SANKILIRAJ */}
      <GiantNameBlocks />

      {/* Prop cluster framing the spawn diorama */}
      <WarmLamppost position={[-6.2, 0, -4.4]} withLight />
      <WarmLamppost position={[6.4, 0, 4.2]} withLight />
      <ParkBench position={[-6.8, 0, 5.2]} rotationY={Math.PI / 3} />
      <StylizedTree position={[-8.6, 0, -6.2]} scale={1.08} />
      <StylizedTree position={[8.2, 0, -6.6]} scale={0.92} />
      <StylizedTree position={[8.6, 0, 6.2]} scale={1.12} />
      <GrassPatches />

      {/* Subtle stone pebbles */}
      {(
        [
          [-4.8, 0.14, 4.6, 0.28],
          [5.1, 0.12, -3.4, 0.22],
          [-5.6, 0.1, 1.8, 0.18],
          [4.2, 0.16, 5.4, 0.3],
        ] as const
      ).map(([px, py, pz, r], idx) => (
        <mesh key={idx} position={[px, py, pz]} castShadow receiveShadow>
          <dodecahedronGeometry args={[r, 0]} />
          <meshStandardMaterial color="#2C3347" roughness={0.92} />
        </mesh>
      ))}

      {/* Directional ground markings */}
      <GroundArrow position={[0, 0, -7.8]} rotationY={0} label="Projects" accent="#00DD72" />
      <GroundArrow position={[7.8, 0, 0]} rotationY={-Math.PI / 2} label="Sandbox" accent="#DC2626" />
      <GroundArrow position={[-7.8, 0, 0]} rotationY={Math.PI / 2} label="astral-node" accent="#00DD72" />
      <GroundArrow position={[0, 0, 7.8]} rotationY={Math.PI} label="Contact" accent="#00DD72" />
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
        <meshStandardMaterial color="#141720" roughness={0.95} metalness={0.04} />
      </mesh>
      <Grid
        position={[0, 0.008, 0]}
        cellSize={2}
        cellThickness={0.65}
        sectionSize={10}
        sectionThickness={1.15}
        cellColor="#202536"
        sectionColor="#2D344B"
        infiniteGrid
        fadeDistance={95}
        fadeStrength={1.3}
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
  const [started, setStarted] = useState(false);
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
    position: new THREE.Vector3(0, 1.25, 1.2),
    velocity: new THREE.Vector3(0, 0, 0),
    speed: 0,
  });
  const soundRef = useRef<SoundEngine | null>(null);
  const teleportFnRef = useRef<((waypoint: WaypointId) => void) | null>(null);

  useEffect(() => {
    const engine = createSoundEngine();
    soundRef.current = engine;
    return () => {
      engine.dispose();
      soundRef.current = null;
    };
  }, []);

  const registerTeleport = useCallback((fn: (waypoint: WaypointId) => void) => {
    teleportFnRef.current = fn;
  }, []);

  const teleportTo = useCallback((waypoint: WaypointId) => {
    teleportFnRef.current?.(waypoint);
  }, []);

  const reset = useCallback(() => {
    teleportFnRef.current?.("spawn");
  }, []);

  const handleStart = useCallback(() => {
    setStarted(true);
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

      if (!started && (code === "Enter" || code === "Space" || code === "KeyW")) {
        if (!isInteractiveElement(event.target)) {
          setStarted(true);
        }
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
  }, [onExit, reset, started, toggleSound]);

  const activeZoneKey = activeZone?.key ?? null;

  const contextValue = useMemo(
    () => ({
      keysRef,
      touchRef,
      roverStateRef,
      soundRef,
      started,
      registerTeleport,
      teleportTo,
      reset,
      setZone,
      activeZoneKey,
    }),
    [activeZoneKey, registerTeleport, reset, setZone, started, teleportTo],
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
      <div className="relative h-[100svh] w-full overflow-hidden bg-[#11131A] touch-none">
        <WorldContext.Provider value={contextValue}>
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ position: [7.4, 6.5, 9.8], fov: 42, near: 0.5, far: 220 }}
            gl={{ antialias: true }}
          >
            <color attach="background" args={["#11131A"]} />
            <fog attach="fog" args={["#11131A", 38, 105]} />
            <hemisphereLight args={["#4C5A8A", "#151822", 0.85]} />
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
          onStart={handleStart}
          onReset={reset}
          onTeleport={teleportTo}
          started={started}
          soundEnabled={soundEnabled}
          onToggleSound={toggleSound}
          modalOpen={Boolean(visibleZone)}
          touchRef={touchRef}
        />

        <ProjectModal zone={visibleZone} onClose={handleCloseModal} />

        {!isReady ? (
          <div className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center bg-[#11131A]">
            <p className="font-mono text-sm text-[#9CA3AF]">
              Loading 3D studio...
            </p>
          </div>
        ) : null}
      </div>
    </WorldErrorBoundary>
  );
}

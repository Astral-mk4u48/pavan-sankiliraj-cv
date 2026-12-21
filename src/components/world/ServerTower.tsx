"use client";

import { useMemo, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { Text } from "@react-three/drei";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import type * as THREE from "three";
import { PROJECTS } from "@/data/portfolio";
import { isRoverBody, useWorld } from "./worldState";

const BAY_COUNT = 12;

export function ServerTower() {
  const dishRef = useRef<THREE.Group | null>(null);
  const beaconRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const ledRefs = useRef<Array<THREE.MeshStandardMaterial | null>>([]);
  const overlapCountRef = useRef(0);

  const [prefersReducedMotion] = useState(() =>
    typeof window !== "undefined"
      ? window.matchMedia("(prefers-reduced-motion: reduce)").matches
      : false,
  );

  const { setZone, activeZoneKey } = useWorld();

  const telemetryProject = useMemo(
    () => PROJECTS.find((p) => p.slug === "astral-node-telemetry") ?? null,
    [],
  );

  const bayIndices = useMemo(
    () => Array.from({ length: BAY_COUNT }, (_, i) => i),
    [],
  );

  const zoneKey = telemetryProject ? `project:${telemetryProject.slug}` : null;
  const isActive = zoneKey !== null && activeZoneKey === zoneKey;
  const borderColor = isActive ? "#FFFFFF" : "#00DD72";

  useFrame((state, delta) => {
    if (prefersReducedMotion) return;

    const dt = Math.min(delta, 0.05);
    if (dishRef.current) {
      dishRef.current.rotation.y += 0.65 * dt;
    }

    const elapsed = state.clock.elapsedTime;
    for (let i = 0; i < BAY_COUNT; i += 1) {
      const mat = ledRefs.current[i];
      if (!mat) continue;
      const phase = elapsed * (2.0 + (i % 4) * 0.5) + i * 1.37;
      mat.emissiveIntensity = Math.sin(phase) > 0.15 ? 2.6 : 0.2;
    }

    if (beaconRef.current) {
      beaconRef.current.emissiveIntensity =
        Math.sin(elapsed * 3.2) > 0 ? 2.8 : 0.4;
    }
  });

  return (
    <group>
      {/* Cable conduit strips leading from Crossroads Spawn */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-13, 0.015, -0.5]}>
        <planeGeometry args={[17, 0.2]} />
        <meshStandardMaterial
          color="#00DD72"
          emissive="#00DD72"
          emissiveIntensity={0.65}
          toneMapped={false}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-13, 0.015, 0.5]}>
        <planeGeometry args={[17, 0.2]} />
        <meshBasicMaterial color="#DC2626" />
      </mesh>

      {/* Dark paved server lab deck */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-22, 0.011, 0]} receiveShadow>
        <planeGeometry args={[12, 12]} />
        <meshStandardMaterial color="#181C26" roughness={0.94} />
      </mesh>

      {/* Hardware rack tower sculpture at (-24, 0, 0) */}
      <RigidBody type="fixed" position={[-24, 0, 0]} colliders={false}>
        <CuboidCollider args={[1.6, 3.4, 1.4]} position={[0, 3.4, 0]} />

        {/* Stepped dark steel plinth */}
        <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.4, 0.48, 2.8]} />
          <meshStandardMaterial color="#1E2230" roughness={0.88} metalness={0.2} />
        </mesh>
        <mesh position={[0, 0.5, 0]}>
          <boxGeometry args={[3.46, 0.06, 2.86]} />
          <meshStandardMaterial color="#DC2626" roughness={0.45} />
        </mesh>

        {/* Matte black rack chassis */}
        <mesh position={[0, 3.55, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.3, 6.1, 1.7]} />
          <meshStandardMaterial color="#14161B" roughness={0.78} metalness={0.28} />
        </mesh>

        {/* Crimson vertical corner rails */}
        {(
          [
            [-1.16, 3.55, -0.86],
            [-1.16, 3.55, 0.86],
            [1.16, 3.55, -0.86],
            [1.16, 3.55, 0.86],
          ] as const
        ).map((railPos, idx) => (
          <mesh key={idx} position={[railPos[0], railPos[1], railPos[2]]} castShadow>
            <boxGeometry args={[0.14, 6.18, 0.14]} />
            <meshStandardMaterial color="#DC2626" roughness={0.45} metalness={0.22} />
          </mesh>
        ))}

        {/* 12 drive bays with blinking #00DD72 status LEDs */}
        {bayIndices.map((idx) => {
          const y = 1.08 + idx * 0.44;
          return (
            <group key={idx} position={[1.16, y, 0]}>
              <mesh>
                <boxGeometry args={[0.04, 0.34, 1.4]} />
                <meshStandardMaterial color="#1F2433" roughness={0.62} metalness={0.3} />
              </mesh>
              <mesh position={[0.028, 0, 0.48]}>
                <boxGeometry args={[0.025, 0.09, 0.22]} />
                <meshStandardMaterial
                  ref={(el) => {
                    ledRefs.current[idx] = el;
                  }}
                  color="#00DD72"
                  emissive="#00DD72"
                  emissiveIntensity={idx % 2 === 0 ? 2.4 : 0.25}
                  toneMapped={false}
                />
              </mesh>
              <mesh position={[0.028, 0, -0.18]}>
                <boxGeometry args={[0.02, 0.04, 0.72]} />
                <meshBasicMaterial color="#2D344B" />
              </mesh>
            </group>
          );
        })}

        {/* Amber warning beacon + spinning telemetry dish */}
        <group position={[0, 6.6, 0]}>
          <mesh position={[-0.7, 0.18, 0.55]}>
            <cylinderGeometry args={[0.12, 0.14, 0.24, 12]} />
            <meshStandardMaterial
              ref={beaconRef}
              color="#FFB347"
              emissive="#FFB347"
              emissiveIntensity={2.0}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 0.35, 0]} castShadow>
            <cylinderGeometry args={[0.13, 0.2, 0.7, 14]} />
            <meshStandardMaterial color="#2D344B" roughness={0.7} metalness={0.35} />
          </mesh>
          <group ref={dishRef} position={[0, 0.78, 0]}>
            <mesh rotation={[0.45, 0, 0]} castShadow>
              <cylinderGeometry args={[1.05, 0.18, 0.34, 24]} />
              <meshStandardMaterial color="#E5E7EB" roughness={0.45} metalness={0.2} />
            </mesh>
            <mesh position={[0, 0.26, 0.26]} castShadow>
              <sphereGeometry args={[0.13, 12, 12]} />
              <meshStandardMaterial
                color="#00DD72"
                emissive="#00DD72"
                emissiveIntensity={1.6}
                toneMapped={false}
              />
            </mesh>
          </group>
        </group>
      </RigidBody>

      {/* Diegetic signpost */}
      <group position={[-20.5, 0, 4.4]} rotation={[0, Math.PI / 4, 0]}>
        <mesh position={[0, 1.2, 0]} castShadow>
          <boxGeometry args={[0.18, 2.4, 0.18]} />
          <meshStandardMaterial color="#14161B" roughness={0.85} />
        </mesh>
        <mesh position={[0, 2.15, 0.05]} castShadow>
          <boxGeometry args={[2.8, 0.68, 0.15]} />
          <meshStandardMaterial color="#1E2230" roughness={0.8} />
        </mesh>
        <mesh position={[0, 2.5, 0.05]}>
          <boxGeometry args={[2.86, 0.07, 0.18]} />
          <meshStandardMaterial color="#00DD72" roughness={0.45} />
        </mesh>
        <Text
          position={[0, 2.15, 0.14]}
          font="/fonts/jetbrains-mono-500.woff"
          fontSize={0.28}
          color="#00DD72"
          anchorX="center"
          anchorY="middle"
        >
          astral-node
        </Text>
      </group>

      {/* Glowing #00DD72 trigger pad linked to astral-node-telemetry */}
      {telemetryProject && zoneKey ? (
        <group position={[-18.5, 0, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, 0]} receiveShadow>
            <planeGeometry args={[3.2, 3.2]} />
            <meshStandardMaterial
              color={isActive ? "#0A3A28" : "#152321"}
              roughness={0.85}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, -1.52]}>
            <planeGeometry args={[3.2, 0.14]} />
            <meshStandardMaterial
              color={borderColor}
              emissive={borderColor}
              emissiveIntensity={1.8}
              toneMapped={false}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 1.52]}>
            <planeGeometry args={[3.2, 0.14]} />
            <meshStandardMaterial
              color={borderColor}
              emissive={borderColor}
              emissiveIntensity={1.8}
              toneMapped={false}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.52, 0.025, 0]}>
            <planeGeometry args={[0.14, 3.2]} />
            <meshStandardMaterial
              color={borderColor}
              emissive={borderColor}
              emissiveIntensity={1.8}
              toneMapped={false}
            />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.52, 0.025, 0]}>
            <planeGeometry args={[0.14, 3.2]} />
            <meshStandardMaterial
              color={borderColor}
              emissive={borderColor}
              emissiveIntensity={1.8}
              toneMapped={false}
            />
          </mesh>

          <CuboidCollider
            args={[1.6, 0.5, 1.6]}
            position={[0, 0.5, 0]}
            sensor
            onIntersectionEnter={({ other }) => {
              if (!isRoverBody(other.rigidBody?.userData)) return;
              overlapCountRef.current += 1;
              if (overlapCountRef.current === 1) {
                setZone(zoneKey, {
                  key: zoneKey,
                  kind: "project",
                  project: telemetryProject,
                });
              }
            }}
            onIntersectionExit={({ other }) => {
              if (!isRoverBody(other.rigidBody?.userData)) return;
              overlapCountRef.current = Math.max(0, overlapCountRef.current - 1);
              if (overlapCountRef.current === 0) {
                setZone(zoneKey, null);
              }
            }}
          />
        </group>
      ) : null}
    </group>
  );
}

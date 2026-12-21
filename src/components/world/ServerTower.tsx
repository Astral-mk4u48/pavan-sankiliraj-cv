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
  const borderColor = isActive ? "#FFFFFF" : "#0B3A63";

  useFrame((state, delta) => {
    if (prefersReducedMotion) return;

    const dt = Math.min(delta, 0.05);
    if (dishRef.current) {
      dishRef.current.rotation.y += 0.6 * dt;
    }

    const elapsed = state.clock.elapsedTime;
    for (let i = 0; i < BAY_COUNT; i += 1) {
      const mat = ledRefs.current[i];
      if (!mat) continue;
      const phase = elapsed * (1.8 + (i % 4) * 0.45) + i * 1.37;
      mat.emissiveIntensity = Math.sin(phase) > 0.2 ? 2.1 : 0.25;
    }
  });

  return (
    <group>
      {/* Server rack sculpture at (-24, 0, 0) */}
      <RigidBody type="fixed" position={[-24, 0, 0]} colliders={false}>
        <CuboidCollider args={[1.4, 3.2, 1.2]} position={[0, 3.2, 0]} />

        {/* Base plinth */}
        <mesh position={[0, 0.2, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.8, 0.4, 2.2]} />
          <meshStandardMaterial color="#D9DCE1" roughness={0.95} />
        </mesh>

        {/* Charcoal rack body */}
        <mesh position={[0, 3.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.2, 6, 1.6]} />
          <meshStandardMaterial color="#1F2937" roughness={0.8} metalness={0.18} />
        </mesh>

        {/* Front face plates and blinking #0F4C81 status LEDs */}
        {bayIndices.map((idx) => {
          const y = 1.0 + idx * 0.44;
          return (
            <group key={idx} position={[1.11, y, 0]}>
              <mesh>
                <boxGeometry args={[0.04, 0.34, 1.34]} />
                <meshStandardMaterial color="#FFFFFF" roughness={0.5} />
              </mesh>
              <mesh position={[0.028, 0, 0.48]}>
                <boxGeometry args={[0.02, 0.08, 0.14]} />
                <meshStandardMaterial
                  ref={(el) => {
                    ledRefs.current[idx] = el;
                  }}
                  color="#0F4C81"
                  emissive="#0F4C81"
                  emissiveIntensity={idx % 2 === 0 ? 1.8 : 0.3}
                  toneMapped={false}
                />
              </mesh>
            </group>
          );
        })}

        {/* Spinning telemetry dish on top */}
        <group position={[0, 6.4, 0]}>
          <mesh position={[0, 0.3, 0]} castShadow>
            <cylinderGeometry args={[0.12, 0.18, 0.6, 14]} />
            <meshStandardMaterial color="#4B5563" roughness={0.7} metalness={0.3} />
          </mesh>
          <group ref={dishRef} position={[0, 0.68, 0]}>
            <mesh rotation={[0.45, 0, 0]} castShadow>
              <cylinderGeometry args={[0.95, 0.16, 0.32, 24]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.45} metalness={0.1} />
            </mesh>
            <mesh position={[0, 0.25, 0.25]} castShadow>
              <sphereGeometry args={[0.12, 12, 12]} />
              <meshStandardMaterial color="#0F4C81" roughness={0.4} />
            </mesh>
          </group>
        </group>
      </RigidBody>

      {/* Floor label */}
      <group rotation={[0, Math.PI / 4, 0]} position={[-24, 0.02, 3.2]}>
        <Text
          rotation={[-Math.PI / 2, 0, 0]}
          font="/fonts/jetbrains-mono-500.woff"
          fontSize={0.62}
          color="#4B5563"
          anchorX="center"
          anchorY="middle"
        >
          astral-node
        </Text>
      </group>

      {/* Trigger pad linked to astral-node-telemetry when present */}
      {telemetryProject && zoneKey ? (
        <group position={[-18.5, 0, 0]}>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} receiveShadow>
            <planeGeometry args={[3.2, 3.2]} />
            <meshStandardMaterial color="#0F4C81" roughness={0.85} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, -1.52]}>
            <planeGeometry args={[3.2, 0.16]} />
            <meshBasicMaterial color={borderColor} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 1.52]}>
            <planeGeometry args={[3.2, 0.16]} />
            <meshBasicMaterial color={borderColor} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.52, 0.02, 0]}>
            <planeGeometry args={[0.16, 3.2]} />
            <meshBasicMaterial color={borderColor} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.52, 0.02, 0]}>
            <planeGeometry args={[0.16, 3.2]} />
            <meshBasicMaterial color={borderColor} />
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

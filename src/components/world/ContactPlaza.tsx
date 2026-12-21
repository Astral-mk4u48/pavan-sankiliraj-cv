"use client";

import { useRef } from "react";
import { Text } from "@react-three/drei";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { RECOGNITION } from "@/data/portfolio";
import { isRoverBody, useWorld } from "./worldState";

function ContactPad({
  position,
  label,
  target,
}: {
  position: [number, number, number];
  label: string;
  target: "email" | "github";
}) {
  const { setZone, activeZoneKey } = useWorld();
  const overlapCountRef = useRef(0);
  const zoneKey = `contact:${target}`;
  const isActive = activeZoneKey === zoneKey;
  const borderColor = isActive ? "#FFFFFF" : "#0B3A63";

  return (
    <group position={position}>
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

      <group rotation={[0, Math.PI / 4, 0]} position={[0, 0.025, 0]}>
        <Text
          rotation={[-Math.PI / 2, 0, 0]}
          font="/fonts/urbanist-700.woff"
          fontSize={0.44}
          color="#FFFFFF"
          anchorX="center"
          anchorY="middle"
        >
          {label}
        </Text>
      </group>

      <CuboidCollider
        args={[1.6, 0.5, 1.6]}
        position={[0, 0.5, 0]}
        sensor
        onIntersectionEnter={({ other }) => {
          if (!isRoverBody(other.rigidBody?.userData)) return;
          overlapCountRef.current += 1;
          if (overlapCountRef.current === 1) {
            setZone(zoneKey, { key: zoneKey, kind: "contact", target });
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
  );
}

export function ContactPlaza() {
  const count = RECOGNITION.length;
  const spacing = 4.1;

  return (
    <group>
      {/* Plaza floor pad */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.011, 20]} receiveShadow>
        <planeGeometry args={[22, 16]} />
        <meshStandardMaterial color="#EEF0F3" roughness={0.98} />
      </mesh>

      {/* Contact trigger pads */}
      <ContactPad position={[-3, 0, 16]} label="Email me" target="email" />
      <ContactPad position={[3, 0, 16]} label="GitHub" target="github" />

      {/* Standing recognition plaques */}
      {RECOGNITION.map((item, idx) => {
        const offsetIndex = idx - (count - 1) / 2;
        const x = offsetIndex * spacing;
        const z = 24.5 + Math.abs(offsetIndex) * 0.65;

        return (
          <RigidBody
            key={item.title}
            type="fixed"
            position={[x, 1.1, z]}
            rotation={[0, Math.PI / 4, 0]}
            colliders={false}
          >
            <CuboidCollider args={[1.6, 1.1, 0.125]} />
            <mesh castShadow receiveShadow>
              <boxGeometry args={[3.2, 2.2, 0.25]} />
              <meshStandardMaterial color="#E5E7EB" roughness={0.92} />
            </mesh>
            <mesh position={[0, 0.94, 0.135]}>
              <boxGeometry args={[2.8, 0.08, 0.02]} />
              <meshStandardMaterial color="#0F4C81" roughness={0.5} />
            </mesh>

            <Text
              position={[0, 0.42, 0.14]}
              font="/fonts/urbanist-600.woff"
              fontSize={0.22}
              lineHeight={1.2}
              maxWidth={2.75}
              textAlign="center"
              color="#111827"
              anchorX="center"
              anchorY="middle"
            >
              {item.title}
            </Text>
            <Text
              position={[0, -0.28, 0.14]}
              font="/fonts/urbanist-400.woff"
              fontSize={0.16}
              lineHeight={1.25}
              maxWidth={2.7}
              textAlign="center"
              color="#4B5563"
              anchorX="center"
              anchorY="middle"
            >
              {item.organization}
            </Text>
            <Text
              position={[0, -0.78, 0.14]}
              font="/fonts/jetbrains-mono-500.woff"
              fontSize={0.15}
              maxWidth={2.7}
              textAlign="center"
              color="#6B7280"
              anchorX="center"
              anchorY="middle"
            >
              {item.year}
            </Text>
          </RigidBody>
        );
      })}
    </group>
  );
}

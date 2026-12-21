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
  const borderColor = isActive ? "#FFFFFF" : "#00DD72";

  return (
    <group position={position}>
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

      <group rotation={[0, Math.PI / 4, 0]} position={[0, 0.03, 0]}>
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
  const spacing = 4.2;

  return (
    <group>
      {/* Paved dark contact & recognition plaza */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.011, 20.5]} receiveShadow>
        <planeGeometry args={[24, 17]} />
        <meshStandardMaterial color="#181C26" roughness={0.95} />
      </mesh>

      {/* Subtle warm corner lantern */}
      <group position={[-8.8, 0, 14.5]}>
        <mesh position={[0, 1.35, 0]} castShadow>
          <cylinderGeometry args={[0.09, 0.14, 2.7, 8]} />
          <meshStandardMaterial color="#14161B" roughness={0.8} metalness={0.3} />
        </mesh>
        <mesh position={[0, 2.85, 0]}>
          <boxGeometry args={[0.42, 0.5, 0.42]} />
          <meshStandardMaterial
            color="#FFF3D1"
            emissive="#FFB347"
            emissiveIntensity={2.8}
            toneMapped={false}
          />
        </mesh>
        <pointLight color="#FFB347" intensity={10} distance={14} decay={2} position={[0, 2.8, 0]} />
      </group>

      {/* Diegetic signpost */}
      <group position={[6.2, 0, 14.2]} rotation={[0, Math.PI / 4, 0]}>
        <mesh position={[0, 1.25, 0]} castShadow>
          <boxGeometry args={[0.18, 2.5, 0.18]} />
          <meshStandardMaterial color="#14161B" roughness={0.85} />
        </mesh>
        <mesh position={[0, 2.2, 0.05]} castShadow>
          <boxGeometry args={[3.9, 0.72, 0.15]} />
          <meshStandardMaterial color="#1E2230" roughness={0.8} />
        </mesh>
        <mesh position={[0, 2.56, 0.05]}>
          <boxGeometry args={[3.96, 0.08, 0.18]} />
          <meshStandardMaterial color="#DC2626" roughness={0.45} />
        </mesh>
        <Text
          position={[0, 2.2, 0.14]}
          font="/fonts/jetbrains-mono-500.woff"
          fontSize={0.23}
          color="#FFFFFF"
          anchorX="center"
          anchorY="middle"
        >
          RECOGNITION & CONTACT
        </Text>
      </group>

      {/* Contact trigger pads */}
      <ContactPad position={[-3, 0, 16]} label="Email me" target="email" />
      <ContactPad position={[3, 0, 16]} label="GitHub" target="github" />

      {/* Standing dark-slate recognition plaques */}
      {RECOGNITION.map((item, idx) => {
        const offsetIndex = idx - (count - 1) / 2;
        const x = offsetIndex * spacing;
        const z = 24.5 + Math.abs(offsetIndex) * 0.65;

        return (
          <RigidBody
            key={item.title}
            type="fixed"
            position={[x, 1.15, z]}
            rotation={[0, Math.PI / 4, 0]}
            colliders={false}
          >
            <CuboidCollider args={[1.65, 1.15, 0.15]} />
            <mesh position={[0, -1.04, 0]} castShadow receiveShadow>
              <boxGeometry args={[3.5, 0.24, 0.52]} />
              <meshStandardMaterial color="#14161B" roughness={0.9} />
            </mesh>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[3.3, 2.2, 0.26]} />
              <meshStandardMaterial color="#1E2230" roughness={0.88} />
            </mesh>
            <mesh position={[0, 1.0, 0.14]}>
              <boxGeometry args={[2.9, 0.09, 0.03]} />
              <meshStandardMaterial color="#DC2626" roughness={0.45} />
            </mesh>

            <Text
              position={[0, 0.44, 0.15]}
              font="/fonts/urbanist-600.woff"
              fontSize={0.22}
              lineHeight={1.2}
              maxWidth={2.75}
              textAlign="center"
              color="#F8F9FA"
              anchorX="center"
              anchorY="middle"
            >
              {item.title}
            </Text>
            <Text
              position={[0, -0.28, 0.15]}
              font="/fonts/urbanist-400.woff"
              fontSize={0.16}
              lineHeight={1.25}
              maxWidth={2.7}
              textAlign="center"
              color="#CBD5E1"
              anchorX="center"
              anchorY="middle"
            >
              {item.organization}
            </Text>
            <Text
              position={[0, -0.78, 0.15]}
              font="/fonts/jetbrains-mono-500.woff"
              fontSize={0.15}
              maxWidth={2.7}
              textAlign="center"
              color="#00DD72"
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

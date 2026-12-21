"use client";

import { useRef } from "react";
import { Billboard, Text } from "@react-three/drei";
import { CuboidCollider, RigidBody } from "@react-three/rapier";
import { PROJECTS, type ProjectItem } from "@/data/portfolio";
import { isRoverBody, useWorld } from "./worldState";

function ProjectKiosk({
  project,
  index,
}: {
  project: ProjectItem;
  index: number;
}) {
  const { setZone, activeZoneKey } = useWorld();
  const overlapCountRef = useRef(0);

  const side = index % 2 === 0 ? -1 : 1;
  const z = -14 - index * 5;
  const monolithX = side * 9;
  const padX = side * 5.5;
  const zoneKey = `project:${project.slug}`;
  const isActive = activeZoneKey === zoneKey;
  const plaqueAccent = project.plaqueAccent ?? "#0F4C81";
  const borderColor = isActive ? "#FFFFFF" : "#0B3A63";

  return (
    <group>
      {/* Concrete monolith facing the isometric +X/+Z camera */}
      <RigidBody
        type="fixed"
        position={[monolithX, 2.3, z]}
        rotation={[0, Math.PI / 4, 0]}
        colliders={false}
      >
        <CuboidCollider args={[1.6, 2.3, 0.35]} />
        <mesh castShadow receiveShadow>
          <boxGeometry args={[3.2, 4.6, 0.7]} />
          <meshStandardMaterial color="#D9DCE1" roughness={0.95} metalness={0.02} />
        </mesh>

        {/* Accent stripe */}
        <mesh position={[0, 1.85, 0.365]}>
          <boxGeometry args={[2.8, 0.16, 0.04]} />
          <meshStandardMaterial color={plaqueAccent} roughness={0.5} />
        </mesh>

        {/* Plaque title and metadata */}
        <Text
          position={[0, 0.85, 0.38]}
          font="/fonts/urbanist-600.woff"
          fontSize={0.34}
          lineHeight={1.15}
          maxWidth={2.7}
          textAlign="center"
          color="#111827"
          anchorX="center"
          anchorY="middle"
        >
          {project.title}
        </Text>
        <Text
          position={[0, -0.55, 0.38]}
          font="/fonts/jetbrains-mono-500.woff"
          fontSize={0.18}
          maxWidth={2.7}
          textAlign="center"
          color="#6B7280"
          anchorX="center"
          anchorY="middle"
        >
          {`${project.year}  /  ${project.category}`}
        </Text>
        <Text
          position={[0, -1.25, 0.38]}
          font="/fonts/urbanist-400.woff"
          fontSize={0.16}
          lineHeight={1.3}
          maxWidth={2.6}
          textAlign="center"
          color="#4B5563"
          anchorX="center"
          anchorY="top"
        >
          {project.summary}
        </Text>
      </RigidBody>

      {/* Floating title above monolith */}
      <Billboard position={[monolithX, 5.4, z]}>
        <Text
          font="/fonts/urbanist-600.woff"
          fontSize={0.42}
          maxWidth={4.2}
          textAlign="center"
          color="#111827"
          anchorX="center"
          anchorY="middle"
        >
          {project.title}
        </Text>
      </Billboard>

      {/* Painted floor trigger pad */}
      <group position={[padX, 0, z]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]} receiveShadow>
          <planeGeometry args={[3.2, 3.2]} />
          <meshStandardMaterial color="#0F4C81" roughness={0.85} />
        </mesh>

        {/* 4-edge border highlights when rover enters */}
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
            // Rover carries two colliders (chassis + ballast), so track overlap count instead of a boolean.
            overlapCountRef.current += 1;
            if (overlapCountRef.current === 1) {
              setZone(zoneKey, { key: zoneKey, kind: "project", project });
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
    </group>
  );
}

export function ProjectsBoulevard() {
  if (PROJECTS.length === 0) {
    return (
      <group rotation={[0, Math.PI / 4, 0]} position={[0, 0.02, -14]}>
        <Text
          rotation={[-Math.PI / 2, 0, 0]}
          font="/fonts/urbanist-600.woff"
          fontSize={0.8}
          color="#6B7280"
          anchorX="center"
          anchorY="middle"
        >
          No projects yet
        </Text>
      </group>
    );
  }

  const lastZ = -14 - (PROJECTS.length - 1) * 5;
  const roadStart = -8;
  const roadEnd = lastZ - 6;
  const roadLength = roadStart - roadEnd;
  const roadCenterZ = (roadStart + roadEnd) / 2;

  return (
    <group>
      {/* Subtle boulevard strip */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.012, roadCenterZ]}
        receiveShadow
      >
        <planeGeometry args={[6, roadLength]} />
        <meshStandardMaterial color="#EEF0F3" roughness={0.98} />
      </mesh>

      {PROJECTS.map((project, index) => (
        <ProjectKiosk key={project.slug} project={project} index={index} />
      ))}
    </group>
  );
}

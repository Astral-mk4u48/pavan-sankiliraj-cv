"use client";

import { useMemo, useRef } from "react";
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
  const monolithX = side * 9.2;
  const padX = side * 5.6;
  const zoneKey = `project:${project.slug}`;
  const isActive = activeZoneKey === zoneKey;
  const accentColor = project.plaqueAccent ?? "#DC2626";
  const borderColor = isActive ? "#FFFFFF" : "#00DD72";

  return (
    <group>
      {/* Low-poly obsidian monolith kiosk facing the isometric +X/+Z camera */}
      <RigidBody
        type="fixed"
        position={[monolithX, 2.3, z]}
        rotation={[0, Math.PI / 4, 0]}
        colliders={false}
      >
        <CuboidCollider args={[1.65, 2.3, 0.4]} />

        {/* Stepped plinth base */}
        <mesh position={[0, -2.12, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.7, 0.36, 1.15]} />
          <meshStandardMaterial color="#14161B" roughness={0.9} metalness={0.18} />
        </mesh>

        {/* Main monolith slab */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[3.3, 4.4, 0.76]} />
          <meshStandardMaterial color="#1E2230" roughness={0.86} metalness={0.14} />
        </mesh>

        {/* Crimson / custom top cap */}
        <mesh position={[0, 2.24, 0]} castShadow>
          <boxGeometry args={[3.42, 0.2, 0.86]} />
          <meshStandardMaterial color={accentColor} roughness={0.45} metalness={0.2} />
        </mesh>

        {/* Terminal-green status strip */}
        <mesh position={[0, 1.82, 0.39]}>
          <boxGeometry args={[2.8, 0.08, 0.03]} />
          <meshStandardMaterial
            color="#00DD72"
            emissive="#00DD72"
            emissiveIntensity={isActive ? 2.4 : 1.0}
            toneMapped={false}
          />
        </mesh>

        <Text
          position={[0, 0.86, 0.4]}
          font="/fonts/urbanist-600.woff"
          fontSize={0.33}
          lineHeight={1.15}
          maxWidth={2.75}
          textAlign="center"
          color="#F8F9FA"
          anchorX="center"
          anchorY="middle"
        >
          {project.title}
        </Text>
        <Text
          position={[0, -0.52, 0.4]}
          font="/fonts/jetbrains-mono-500.woff"
          fontSize={0.17}
          maxWidth={2.7}
          textAlign="center"
          color="#00DD72"
          anchorX="center"
          anchorY="middle"
        >
          {`${project.year}  /  ${project.category}`}
        </Text>
        <Text
          position={[0, -1.2, 0.4]}
          font="/fonts/urbanist-400.woff"
          fontSize={0.16}
          lineHeight={1.32}
          maxWidth={2.65}
          textAlign="center"
          color="#CBD5E1"
          anchorX="center"
          anchorY="top"
        >
          {project.summary}
        </Text>
      </RigidBody>

      {/* Floating title above monolith */}
      <Billboard position={[monolithX, 5.45, z]}>
        <Text
          font="/fonts/urbanist-600.woff"
          fontSize={0.38}
          maxWidth={4.2}
          textAlign="center"
          color="#F8F9FA"
          anchorX="center"
          anchorY="middle"
        >
          {project.title}
        </Text>
      </Billboard>

      {/* Glowing #00DD72 floor sensor pad */}
      <group position={[padX, 0, z]}>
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
            emissiveIntensity={isActive ? 2.4 : 1.5}
            toneMapped={false}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 1.52]}>
          <planeGeometry args={[3.2, 0.14]} />
          <meshStandardMaterial
            color={borderColor}
            emissive={borderColor}
            emissiveIntensity={isActive ? 2.4 : 1.5}
            toneMapped={false}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-1.52, 0.025, 0]}>
          <planeGeometry args={[0.14, 3.2]} />
          <meshStandardMaterial
            color={borderColor}
            emissive={borderColor}
            emissiveIntensity={isActive ? 2.4 : 1.5}
            toneMapped={false}
          />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[1.52, 0.025, 0]}>
          <planeGeometry args={[0.14, 3.2]} />
          <meshStandardMaterial
            color={borderColor}
            emissive={borderColor}
            emissiveIntensity={isActive ? 2.4 : 1.5}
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
  const dashPositions = useMemo(() => {
    const count = Math.max(4, PROJECTS.length + 2);
    return Array.from({ length: count }, (_, i) => -10 - i * 4.5);
  }, []);

  if (PROJECTS.length === 0) {
    return (
      <group rotation={[0, Math.PI / 4, 0]} position={[0, 0.03, -14]}>
        <Text
          rotation={[-Math.PI / 2, 0, 0]}
          font="/fonts/urbanist-600.woff"
          fontSize={0.8}
          color="#9CA3AF"
          anchorX="center"
          anchorY="middle"
        >
          No projects yet
        </Text>
      </group>
    );
  }

  const lastZ = -14 - (PROJECTS.length - 1) * 5;
  const roadStart = -7;
  const roadEnd = lastZ - 6;
  const roadLength = roadStart - roadEnd;
  const roadCenterZ = (roadStart + roadEnd) / 2;

  return (
    <group>
      {/* Dark boulevard strip */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0.012, roadCenterZ]}
        receiveShadow
      >
        <planeGeometry args={[6.4, roadLength]} />
        <meshStandardMaterial color="#191D29" roughness={0.95} />
      </mesh>

      {/* Road edge strips */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[-3.12, 0.016, roadCenterZ]}>
        <planeGeometry args={[0.14, roadLength]} />
        <meshBasicMaterial color="#2D344B" />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[3.12, 0.016, roadCenterZ]}>
        <planeGeometry args={[0.14, roadLength]} />
        <meshBasicMaterial color="#2D344B" />
      </mesh>

      {/* Dashed center lane markings */}
      {dashPositions.map((z) => (
        <mesh key={z} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.018, z]}>
          <planeGeometry args={[0.18, 2.0]} />
          <meshBasicMaterial color="#3B425E" />
        </mesh>
      ))}

      {/* Diegetic PROJECTS gateway signpost */}
      <group position={[-4.5, 0, -9.8]} rotation={[0, Math.PI / 4, 0]}>
        <mesh position={[0, 1.35, 0]} castShadow>
          <boxGeometry args={[0.2, 2.7, 0.2]} />
          <meshStandardMaterial color="#14161B" roughness={0.85} metalness={0.2} />
        </mesh>
        <mesh position={[0, 2.35, 0.05]} castShadow>
          <boxGeometry args={[3.1, 0.72, 0.16]} />
          <meshStandardMaterial color="#1E2230" roughness={0.8} />
        </mesh>
        <mesh position={[0, 2.72, 0.05]}>
          <boxGeometry args={[3.16, 0.08, 0.2]} />
          <meshStandardMaterial color="#DC2626" roughness={0.45} />
        </mesh>
        <Text
          position={[0, 2.35, 0.15]}
          font="/fonts/jetbrains-mono-500.woff"
          fontSize={0.3}
          color="#00DD72"
          anchorX="center"
          anchorY="middle"
        >
          PROJECTS BOULEVARD
        </Text>
      </group>

      {PROJECTS.map((project, index) => (
        <ProjectKiosk key={project.slug} project={project} index={index} />
      ))}
    </group>
  );
}

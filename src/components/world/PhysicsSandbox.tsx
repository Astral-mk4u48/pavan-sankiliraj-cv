"use client";

import { useEffect, useMemo, useRef } from "react";
import { Text } from "@react-three/drei";
import {
  CylinderCollider,
  InstancedRigidBodies,
  RigidBody,
  type InstancedRigidBodyProps,
} from "@react-three/rapier";
import * as THREE from "three";

const WALL_COLS = 6;
const WALL_ROWS = 5;
const BRICK_W = 1.2;
const BRICK_H = 0.6;
const BRICK_D = 0.6;

export function PhysicsSandbox() {
  const bricksMeshRef = useRef<THREE.InstancedMesh | null>(null);

  const brickInstances = useMemo<InstancedRigidBodyProps[]>(() => {
    const items: InstancedRigidBodyProps[] = [];
    for (let row = 0; row < WALL_ROWS; row += 1) {
      const rowOffset = row % 2 === 1 ? BRICK_W * 0.5 : 0;
      for (let col = 0; col < WALL_COLS; col += 1) {
        const z = -((WALL_COLS - 1) * BRICK_W) / 2 + col * BRICK_W + rowOffset - 0.3;
        const y = BRICK_H / 2 + row * BRICK_H + 0.02;
        items.push({
          key: `brick-${row}-${col}`,
          position: [27, y, z],
          rotation: [0, 0, 0],
        });
      }
    }
    return items;
  }, []);

  useEffect(() => {
    const mesh = bricksMeshRef.current;
    if (!mesh) return;
    const dark = new THREE.Color("#1C202D");
    const slate = new THREE.Color("#2A3044");
    const crimson = new THREE.Color("#DC2626");
    for (let i = 0; i < brickInstances.length; i += 1) {
      const row = Math.floor(i / WALL_COLS);
      const col = i % WALL_COLS;
      if ((row === 2 && (col === 2 || col === 3)) || row === 4) {
        mesh.setColorAt(i, crimson);
      } else {
        mesh.setColorAt(i, (row + col) % 2 === 0 ? slate : dark);
      }
    }
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [brickInstances.length]);

  const rampGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(7, 0);
    shape.lineTo(7, 1.65);
    shape.closePath();
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 4.2,
      bevelEnabled: false,
    });
    geom.translate(-3.5, 0, -2.1);
    geom.computeVertexNormals();
    return geom;
  }, []);

  const pinGeometry = useMemo(() => {
    const profile: THREE.Vector2[] = [
      new THREE.Vector2(0.0, 0.0),
      new THREE.Vector2(0.18, 0.0),
      new THREE.Vector2(0.24, 0.18),
      new THREE.Vector2(0.22, 0.42),
      new THREE.Vector2(0.11, 0.6),
      new THREE.Vector2(0.1, 0.72),
      new THREE.Vector2(0.16, 0.84),
      new THREE.Vector2(0.12, 0.94),
      new THREE.Vector2(0.0, 0.96),
    ];
    return new THREE.LatheGeometry(profile, 18);
  }, []);

  useEffect(() => {
    return () => {
      rampGeometry.dispose();
      pinGeometry.dispose();
    };
  }, [rampGeometry, pinGeometry]);

  const pinPositions = useMemo<Array<[number, number, number]>>(() => {
    const positions: Array<[number, number, number]> = [];
    const apexX = 21.5;
    const baseZ = 7;
    const spacing = 0.9;
    for (let row = 0; row < 4; row += 1) {
      for (let col = 0; col <= row; col += 1) {
        const x = apexX + row * spacing * 0.866;
        const z = baseZ + (col - row / 2) * spacing;
        positions.push([x, 0.45, z]);
      }
    }
    return positions;
  }, []);

  return (
    <group>
      {/* Sandbox yard floor pad */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[22, 0.011, 0]} receiveShadow>
        <planeGeometry args={[18, 22]} />
        <meshStandardMaterial color="#181C26" roughness={0.96} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[13.1, 0.016, 0]}>
        <planeGeometry args={[0.16, 22]} />
        <meshBasicMaterial color="#DC2626" />
      </mesh>

      {/* Diegetic SANDBOX signpost */}
      <group position={[15.5, 0, 4.6]} rotation={[0, Math.PI / 4, 0]}>
        <mesh position={[0, 1.25, 0]} castShadow>
          <boxGeometry args={[0.18, 2.5, 0.18]} />
          <meshStandardMaterial color="#14161B" roughness={0.85} />
        </mesh>
        <mesh position={[0, 2.2, 0.05]} castShadow>
          <boxGeometry args={[2.8, 0.7, 0.15]} />
          <meshStandardMaterial color="#1E2230" roughness={0.8} />
        </mesh>
        <mesh position={[0, 2.56, 0.05]}>
          <boxGeometry args={[2.86, 0.08, 0.18]} />
          <meshStandardMaterial color="#DC2626" roughness={0.45} />
        </mesh>
        <Text
          position={[0, 2.2, 0.14]}
          font="/fonts/jetbrains-mono-500.woff"
          fontSize={0.3}
          color="#FFFFFF"
          anchorX="center"
          anchorY="middle"
        >
          SANDBOX
        </Text>
      </group>

      {/* Floor label */}
      <group rotation={[0, Math.PI / 4, 0]} position={[19.5, 0.025, 0]}>
        <Text
          rotation={[-Math.PI / 2, 0, 0]}
          font="/fonts/jetbrains-mono-500.woff"
          fontSize={0.78}
          color="#9CA3AF"
          anchorX="center"
          anchorY="middle"
        >
          SMASH ZONE
        </Text>
      </group>

      {/* Destructible brick wall */}
      <InstancedRigidBodies
        instances={brickInstances}
        density={0.45}
        friction={0.55}
        restitution={0.08}
      >
        <instancedMesh
          ref={bricksMeshRef}
          args={[undefined, undefined, brickInstances.length]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[BRICK_D, BRICK_H, BRICK_W]} />
          <meshStandardMaterial roughness={0.86} metalness={0.08} />
        </instancedMesh>
      </InstancedRigidBodies>

      {/* Driveable jump ramp with crimson edge strips */}
      <RigidBody type="fixed" position={[17, 0, -8]} colliders="hull" friction={0.6}>
        <mesh geometry={rampGeometry} castShadow receiveShadow>
          <meshStandardMaterial color="#252A3A" roughness={0.86} metalness={0.12} />
        </mesh>
        <mesh
          position={[0, 0.85, 2.12]}
          rotation={[0, 0, Math.atan2(1.65, 7)]}
        >
          <boxGeometry args={[7.1, 0.12, 0.08]} />
          <meshStandardMaterial color="#DC2626" roughness={0.45} />
        </mesh>
        <mesh
          position={[0, 0.85, -2.12]}
          rotation={[0, 0, Math.atan2(1.65, 7)]}
        >
          <boxGeometry args={[7.1, 0.12, 0.08]} />
          <meshStandardMaterial color="#DC2626" roughness={0.45} />
        </mesh>
      </RigidBody>

      {/* 10 bowling pins with crimson neck bands */}
      {pinPositions.map((pos, idx) => (
        <RigidBody
          key={`pin-${idx}`}
          position={pos}
          colliders={false}
          density={0.38}
          friction={0.4}
          linearDamping={0.4}
          angularDamping={0.4}
        >
          <CylinderCollider args={[0.45, 0.22]} />
          <group position={[0, -0.45, 0]}>
            <mesh geometry={pinGeometry} castShadow receiveShadow>
              <meshStandardMaterial color="#F1F5F9" roughness={0.38} />
            </mesh>
            <mesh position={[0, 0.62, 0]} castShadow>
              <cylinderGeometry args={[0.126, 0.132, 0.09, 16]} />
              <meshStandardMaterial color="#DC2626" roughness={0.42} />
            </mesh>
          </group>
        </RigidBody>
      ))}
    </group>
  );
}

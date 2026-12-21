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
    const light = new THREE.Color("#E5E7EB");
    const mid = new THREE.Color("#CBD5E1");
    for (let i = 0; i < brickInstances.length; i += 1) {
      const row = Math.floor(i / WALL_COLS);
      const col = i % WALL_COLS;
      mesh.setColorAt(i, (row + col) % 2 === 0 ? light : mid);
    }
    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  }, [brickInstances.length]);

  const rampGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(0, 0);
    shape.lineTo(7, 0);
    shape.lineTo(7, 1.6);
    shape.closePath();
    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 4,
      bevelEnabled: false,
    });
    geom.translate(-3.5, 0, -2);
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
      {/* Zone label */}
      <group rotation={[0, Math.PI / 4, 0]} position={[20, 0.02, 0]}>
        <Text
          rotation={[-Math.PI / 2, 0, 0]}
          font="/fonts/jetbrains-mono-500.woff"
          fontSize={0.9}
          color="#6B7280"
          anchorX="center"
          anchorY="middle"
        >
          SANDBOX
        </Text>
      </group>

      {/* Destructible brick wall */}
      <InstancedRigidBodies
        instances={brickInstances}
        density={0.5}
        friction={0.6}
        restitution={0.05}
      >
        <instancedMesh
          ref={bricksMeshRef}
          args={[undefined, undefined, brickInstances.length]}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[BRICK_D, BRICK_H, BRICK_W]} />
          <meshStandardMaterial roughness={0.92} metalness={0.02} />
        </instancedMesh>
      </InstancedRigidBodies>

      {/* Driveable jump ramp rising toward +X */}
      <RigidBody type="fixed" position={[17, 0, -8]} colliders="hull" friction={0.6}>
        <mesh geometry={rampGeometry} castShadow receiveShadow>
          <meshStandardMaterial color="#D9DCE1" roughness={0.9} metalness={0.05} />
        </mesh>
      </RigidBody>

      {/* 10 bowling pins in a 1-2-3-4 triangle */}
      {pinPositions.map((pos, idx) => (
        <RigidBody
          key={`pin-${idx}`}
          position={pos}
          colliders={false}
          density={0.4}
          friction={0.4}
          linearDamping={0.4}
          angularDamping={0.4}
        >
          <CylinderCollider args={[0.45, 0.22]} />
          <group position={[0, -0.45, 0]}>
            <mesh geometry={pinGeometry} castShadow receiveShadow>
              <meshStandardMaterial color="#FFFFFF" roughness={0.4} />
            </mesh>
            <mesh position={[0, 0.62, 0]} castShadow>
              <cylinderGeometry args={[0.125, 0.13, 0.08, 16]} />
              <meshStandardMaterial color="#0F4C81" roughness={0.45} />
            </mesh>
          </group>
        </RigidBody>
      ))}
    </group>
  );
}

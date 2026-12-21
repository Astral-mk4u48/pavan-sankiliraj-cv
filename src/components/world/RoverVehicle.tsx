"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import {
  CuboidCollider,
  RoundCuboidCollider,
  RigidBody,
  useRapier,
  type RapierRigidBody,
} from "@react-three/rapier";
import * as THREE from "three";
import {
  isGroundBody,
  useWorld,
  WAYPOINTS,
  type WaypointId,
} from "./worldState";

const SPAWN_POS: [number, number, number] = [0, 1.25, 1.2];
const MAX_FORWARD_SPEED = 19;
const MAX_REVERSE_SPEED = 9;
const WHEEL_RADIUS = 0.48;
const BASE_LINEAR_DAMPING = 1.7;
const BRAKE_LINEAR_DAMPING = 4.8;
const DRIVE_CAMERA_OFFSET = new THREE.Vector3(14, 13.5, 14);
const INTRO_CAMERA_OFFSET = new THREE.Vector3(7.4, 5.8, 8.6);
const DUST_COUNT = 28;

interface DustParticle {
  active: boolean;
  life: number;
  maxLife: number;
  px: number;
  py: number;
  pz: number;
  vx: number;
  vy: number;
  vz: number;
  scale: number;
}

export function RoverVehicle() {
  const bodyRef = useRef<RapierRigidBody | null>(null);
  const bodyVisualRef = useRef<THREE.Group | null>(null);
  const frontLeftPivotRef = useRef<THREE.Group | null>(null);
  const frontRightPivotRef = useRef<THREE.Group | null>(null);
  const wheelMeshesRef = useRef<Array<THREE.Mesh | null>>([
    null,
    null,
    null,
    null,
  ]);
  const brakeLightMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const brakeLightRightMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const reverseLightMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const dustMeshRef = useRef<THREE.InstancedMesh | null>(null);

  const wheelAngleRef = useRef(0);
  const steerAngleRef = useRef(0);
  const prevSpeedRef = useRef(0);
  const suspPitchRef = useRef(0);
  const suspRollRef = useRef(0);
  const suspBounceRef = useRef(0);
  const isBrakingRef = useRef(false);
  const dustSpawnTimerRef = useRef(0);
  const dustCursorRef = useRef(0);

  const {
    keysRef,
    touchRef,
    roverStateRef,
    soundRef,
    started,
    registerTeleport,
  } = useWorld();
  const { rapier, world } = useRapier();

  // Reuse scratch vectors and dust pool across frames to avoid GC churn inside useFrame.
  const scratchRef = useRef({
    quat: new THREE.Quaternion(),
    forward: new THREE.Vector3(),
    right: new THREE.Vector3(),
    up: new THREE.Vector3(),
    linvel: new THREE.Vector3(),
    impulse: new THREE.Vector3(),
    lookAhead: new THREE.Vector3(),
    desiredTarget: new THREE.Vector3(),
    currentTarget: new THREE.Vector3(0, 0.7, 0.2),
    desiredCam: new THREE.Vector3(7.4, 6.5, 9.8),
    offset: new THREE.Vector3(),
    worldUp: new THREE.Vector3(0, 1, 0),
    rayOrigin: { x: 0, y: 0, z: 0 },
    rayDir: { x: 0, y: -1, z: 0 },
    dummy: new THREE.Object3D(),
    rearLeft: new THREE.Vector3(-0.98, 0.16, 1.05),
    rearRight: new THREE.Vector3(0.98, 0.16, 1.05),
    dustWorld: new THREE.Vector3(),
    lightColor: new THREE.Color("#2D344B"),
    skidColor: new THREE.Color("#0D0F14"),
    particles: Array.from({ length: DUST_COUNT }, (): DustParticle => ({
      active: false,
      life: 0,
      maxLife: 0.6,
      px: 0,
      py: -10,
      pz: 0,
      vx: 0,
      vy: 0,
      vz: 0,
      scale: 0,
    })),
  });

  useEffect(() => {
    const teleport = (waypointId: WaypointId) => {
      const body = bodyRef.current;
      if (!body) return;
      const wp = WAYPOINTS.find((item) => item.id === waypointId) ?? WAYPOINTS[0];
      const halfYaw = wp.yaw / 2;
      body.setTranslation(
        { x: wp.position[0], y: wp.position[1], z: wp.position[2] },
        true,
      );
      body.setRotation(
        { x: 0, y: Math.sin(halfYaw), z: 0, w: Math.cos(halfYaw) },
        true,
      );
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      body.setLinearDamping(BASE_LINEAR_DAMPING);
      steerAngleRef.current = 0;
      prevSpeedRef.current = 0;
      suspPitchRef.current = 0;
      suspRollRef.current = 0;
      suspBounceRef.current = 0;
      roverStateRef.current.position.set(
        wp.position[0],
        wp.position[1],
        wp.position[2],
      );
      roverStateRef.current.velocity.set(0, 0, 0);
      roverStateRef.current.speed = 0;
    };

    registerTeleport(teleport);
  }, [registerTeleport, roverStateRef]);

  useFrame((state, delta) => {
    const body = bodyRef.current;
    if (!body) return;

    const dt = Math.min(delta, 0.05);
    const scratch = scratchRef.current;
    const keys = keysRef.current;
    const touch = touchRef.current;

    const keyForward = (keys.forward ? 1 : 0) - (keys.backward ? 1 : 0);
    const keySteer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    const forwardInput = started
      ? THREE.MathUtils.clamp(keyForward + touch.y, -1, 1)
      : 0;
    const steerInput = started
      ? THREE.MathUtils.clamp(keySteer + touch.x, -1, 1)
      : 0;
    const brakeInput = started && (keys.brake || touch.brake);

    const pos = body.translation();
    if (pos.y < -10) {
      body.setTranslation(
        { x: SPAWN_POS[0], y: SPAWN_POS[1], z: SPAWN_POS[2] },
        true,
      );
      body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      return;
    }

    const rot = body.rotation();
    const vel = body.linvel();
    const angvel = body.angvel();

    scratch.quat.set(rot.x, rot.y, rot.z, rot.w);
    scratch.up.set(0, 1, 0).applyQuaternion(scratch.quat);
    scratch.forward.set(0, 0, -1).applyQuaternion(scratch.quat);
    scratch.forward.y = 0;
    if (scratch.forward.lengthSq() > 0.0001) {
      scratch.forward.normalize();
    } else {
      scratch.forward.set(0, 0, -1);
    }
    scratch.right.crossVectors(scratch.forward, scratch.worldUp).normalize();
    scratch.linvel.set(vel.x, vel.y, vel.z);

    const signedSpeed = scratch.linvel.dot(scratch.forward);
    const absSpeed = Math.abs(signedSpeed);
    const lateralSpeed = scratch.linvel.dot(scratch.right);
    const mass = body.mass();

    scratch.rayOrigin.x = pos.x;
    scratch.rayOrigin.y = pos.y + 0.4;
    scratch.rayOrigin.z = pos.z;
    const ray = new rapier.Ray(scratch.rayOrigin, scratch.rayDir);
    const hit = world.castRay(ray, 0.95, true, undefined, undefined, undefined, body);
    const grounded = Boolean(hit) && scratch.up.y > 0.5;

    const targetDamping = brakeInput ? BRAKE_LINEAR_DAMPING : BASE_LINEAR_DAMPING;
    if (isBrakingRef.current !== brakeInput) {
      body.setLinearDamping(targetDamping);
      isBrakingRef.current = brakeInput;
    }

    if (grounded) {
      const accel = forwardInput >= 0 ? 44 : 26;
      const underCap =
        (forwardInput > 0 && signedSpeed < MAX_FORWARD_SPEED) ||
        (forwardInput < 0 && signedSpeed > -MAX_REVERSE_SPEED);

      if (Math.abs(forwardInput) > 0.01 && underCap && !brakeInput) {
        scratch.impulse
          .copy(scratch.forward)
          .multiplyScalar(forwardInput * accel * mass * dt);
        body.applyImpulse(
          { x: scratch.impulse.x, y: 0, z: scratch.impulse.z },
          true,
        );
      }

      // Speed-sensitive yaw-rate targeting stays predictable and avoids snagging on low ramps.
      const maxForDirection =
        signedSpeed >= 0 ? MAX_FORWARD_SPEED : MAX_REVERSE_SPEED;
      const speedFactor = THREE.MathUtils.clamp(absSpeed / 5.2, 0, 1);
      const highSpeedTaper = 1 - 0.3 * Math.min(absSpeed / maxForDirection, 1);
      const directionSign =
        absSpeed > 0.25 ? Math.sign(signedSpeed) : Math.sign(forwardInput) || 1;
      const targetYaw =
        -steerInput * 2.55 * speedFactor * highSpeedTaper * directionSign;
      const yawBlend = 1 - Math.exp(-9 * dt);
      body.setAngvel(
        {
          x: angvel.x,
          y: THREE.MathUtils.lerp(angvel.y, targetYaw, yawBlend),
          z: angvel.z,
        },
        true,
      );

      const grip = brakeInput ? 1.4 : 9.6;
      const lateralCancel = -lateralSpeed * Math.min(grip * dt, 1) * mass;
      scratch.impulse.copy(scratch.right).multiplyScalar(lateralCancel);
      body.applyImpulse(
        { x: scratch.impulse.x, y: 0, z: scratch.impulse.z },
        true,
      );
    }

    const skidIntensity =
      grounded && absSpeed > 2.2
        ? THREE.MathUtils.clamp(
            (brakeInput ? 0.85 : 0) + Math.abs(lateralSpeed) / 7,
            0,
            1,
          )
        : 0;

    roverStateRef.current.position.set(pos.x, pos.y, pos.z);
    roverStateRef.current.velocity.set(vel.x, vel.y, vel.z);
    roverStateRef.current.speed = absSpeed;
    soundRef.current?.update(
      Math.min(absSpeed / MAX_FORWARD_SPEED, 1),
      skidIntensity,
    );

    // Suspension pitch, roll, and bounce on visual body group only (physics body stays rock-solid).
    const accelDelta = (signedSpeed - prevSpeedRef.current) / Math.max(dt, 0.008);
    prevSpeedRef.current = signedSpeed;
    const targetPitch = THREE.MathUtils.clamp(-accelDelta * 0.006, -0.09, 0.09);
    const targetRoll = THREE.MathUtils.clamp(lateralSpeed * 0.018, -0.1, 0.1);
    const suspBlend = 1 - Math.exp(-10 * dt);
    suspPitchRef.current = THREE.MathUtils.lerp(
      suspPitchRef.current,
      targetPitch,
      suspBlend,
    );
    suspRollRef.current = THREE.MathUtils.lerp(
      suspRollRef.current,
      targetRoll,
      suspBlend,
    );
    suspBounceRef.current = grounded
      ? Math.sin(state.clock.elapsedTime * 18) *
        Math.min(absSpeed / MAX_FORWARD_SPEED, 1) *
        0.022
      : 0;

    if (bodyVisualRef.current) {
      bodyVisualRef.current.rotation.x = suspPitchRef.current;
      bodyVisualRef.current.rotation.z = suspRollRef.current;
      bodyVisualRef.current.position.y = suspBounceRef.current;
    }

    // Wheel spin and front steering pivots.
    wheelAngleRef.current -= (signedSpeed * dt) / WHEEL_RADIUS;
    const targetSteerAngle = -steerInput * 0.48;
    steerAngleRef.current = THREE.MathUtils.lerp(
      steerAngleRef.current,
      targetSteerAngle,
      1 - Math.exp(-13 * dt),
    );
    if (frontLeftPivotRef.current) {
      frontLeftPivotRef.current.rotation.y = steerAngleRef.current;
    }
    if (frontRightPivotRef.current) {
      frontRightPivotRef.current.rotation.y = steerAngleRef.current;
    }
    for (const wheel of wheelMeshesRef.current) {
      if (wheel) {
        wheel.rotation.x = wheelAngleRef.current;
      }
    }

    // Brake & reverse taillight feedback.
    const opposingThrottle =
      (forwardInput > 0.1 && signedSpeed < -0.5) ||
      (forwardInput < -0.1 && signedSpeed > 0.5);
    const brakeIntensity = brakeInput || opposingThrottle ? 3.0 : 0.65;
    if (brakeLightMatRef.current) {
      brakeLightMatRef.current.emissiveIntensity = brakeIntensity;
    }
    if (brakeLightRightMatRef.current) {
      brakeLightRightMatRef.current.emissiveIntensity = brakeIntensity;
    }
    if (reverseLightMatRef.current) {
      reverseLightMatRef.current.emissiveIntensity =
        forwardInput < -0.1 || signedSpeed < -0.5 ? 2.4 : 0.08;
    }

    // Instanced dust & skid feedback behind rear tires.
    const dustMesh = dustMeshRef.current;
    if (dustMesh) {
      const emitDust =
        grounded &&
        (absSpeed > 4.5 || skidIntensity > 0.2 || Math.abs(forwardInput) > 0.6 && absSpeed > 1.2);
      if (emitDust) {
        dustSpawnTimerRef.current += dt;
        const interval = skidIntensity > 0.25 ? 0.035 : 0.075;
        while (dustSpawnTimerRef.current >= interval) {
          dustSpawnTimerRef.current -= interval;
          for (let side = 0; side < 2; side += 1) {
            const p = scratch.particles[dustCursorRef.current % DUST_COUNT];
            dustCursorRef.current += 1;
            const localWheel = side === 0 ? scratch.rearLeft : scratch.rearRight;
            scratch.dustWorld
              .copy(localWheel)
              .applyQuaternion(scratch.quat);
            p.active = true;
            p.life = 0;
            p.maxLife = skidIntensity > 0.25 ? 0.65 : 0.45;
            p.px = pos.x + scratch.dustWorld.x + (Math.random() - 0.5) * 0.2;
            p.py = Math.max(0.12, pos.y + 0.14);
            p.pz = pos.z + scratch.dustWorld.z + (Math.random() - 0.5) * 0.2;
            p.vx = (Math.random() - 0.5) * 0.9 - scratch.forward.x * 0.8;
            p.vy = 0.6 + Math.random() * 0.8;
            p.vz = (Math.random() - 0.5) * 0.9 - scratch.forward.z * 0.8;
            p.scale = skidIntensity > 0.25 ? 0.34 : 0.2;
          }
        }
      }

      for (let i = 0; i < DUST_COUNT; i += 1) {
        const p = scratch.particles[i];
        if (!p.active) {
          scratch.dummy.position.set(0, -20, 0);
          scratch.dummy.scale.set(0, 0, 0);
          scratch.dummy.updateMatrix();
          dustMesh.setMatrixAt(i, scratch.dummy.matrix);
          continue;
        }
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.active = false;
          scratch.dummy.position.set(0, -20, 0);
          scratch.dummy.scale.set(0, 0, 0);
          scratch.dummy.updateMatrix();
          dustMesh.setMatrixAt(i, scratch.dummy.matrix);
          continue;
        }
        p.px += p.vx * dt;
        p.py += p.vy * dt;
        p.pz += p.vz * dt;
        p.vy *= 0.95;
        const progress = p.life / p.maxLife;
        const currentScale = p.scale * (1 + progress * 1.1) * (1 - progress);
        scratch.dummy.position.set(p.px, p.py, p.pz);
        scratch.dummy.rotation.set(p.life * 2, p.life * 1.4, 0);
        scratch.dummy.scale.setScalar(currentScale);
        scratch.dummy.updateMatrix();
        dustMesh.setMatrixAt(i, scratch.dummy.matrix);
        dustMesh.setColorAt(
          i,
          skidIntensity > 0.35 ? scratch.skidColor : scratch.lightColor,
        );
      }
      dustMesh.instanceMatrix.needsUpdate = true;
      if (dustMesh.instanceColor) {
        dustMesh.instanceColor.needsUpdate = true;
      }
    }

    // Smooth camera transition between closer intro diorama framing and driving follow rig.
    const aspect =
      state.size.height > 0 ? state.size.width / state.size.height : 1.5;
    const baseOffset = started ? DRIVE_CAMERA_OFFSET : INTRO_CAMERA_OFFSET;
    const offsetScale = aspect < 1 ? 1.28 : 1;
    scratch.offset.copy(baseOffset).multiplyScalar(offsetScale);

    if (started) {
      scratch.lookAhead.set(vel.x * 0.34, 0, vel.z * 0.34);
      if (scratch.lookAhead.length() > 4.2) {
        scratch.lookAhead.setLength(4.2);
      }
      scratch.desiredTarget
        .set(pos.x, Math.max(pos.y, 0.7), pos.z)
        .add(scratch.lookAhead);
    } else {
      scratch.desiredTarget.set(pos.x - 0.6, 1.1, pos.z - 1.2);
    }

    scratch.desiredCam.copy(scratch.desiredTarget).add(scratch.offset);
    const camBlend = 1 - Math.exp((started ? -4.2 : -3.0) * dt);
    state.camera.position.lerp(scratch.desiredCam, camBlend);
    scratch.currentTarget.lerp(scratch.desiredTarget, camBlend);
    state.camera.lookAt(scratch.currentTarget);
  });

  return (
    <>
      <RigidBody
        ref={bodyRef}
        position={SPAWN_POS}
        colliders={false}
        linearDamping={BASE_LINEAR_DAMPING}
        angularDamping={3.2}
        canSleep={false}
        ccd
        userData={{ kind: "rover" }}
        onCollisionEnter={({ other }) => {
          if (isGroundBody(other.rigidBody?.userData)) return;
          const speed = roverStateRef.current.speed;
          if (speed > 0.6) {
            soundRef.current?.thud(Math.min(speed / 14, 1));
          }
        }}
      >
        <CuboidCollider
          args={[1.05, 0.32, 1.6]}
          position={[0, 0.76, 0]}
          density={1}
          friction={0.18}
        />
        {/* Heavy low ballast drops the center of mass to resist flipping on sharp turns and ramps. */}
        <RoundCuboidCollider
          args={[0.92, 0.06, 1.38, 0.12]}
          position={[0, 0.22, 0]}
          density={14}
          friction={0.18}
        />

        {/* Suspended visual body group */}
        <group ref={bodyVisualRef}>
          {/* Lower armored chassis tub */}
          <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.9, 0.44, 3.16]} />
            <meshStandardMaterial color="#14161B" roughness={0.82} metalness={0.22} />
          </mesh>

          {/* Crimson rocker panels & bumpers */}
          <mesh position={[0, 0.56, -1.64]} castShadow>
            <boxGeometry args={[1.86, 0.26, 0.2]} />
            <meshStandardMaterial color="#DC2626" roughness={0.45} metalness={0.18} />
          </mesh>
          <mesh position={[0, 0.56, 1.62]} castShadow>
            <boxGeometry args={[1.86, 0.24, 0.18]} />
            <meshStandardMaterial color="#DC2626" roughness={0.45} metalness={0.18} />
          </mesh>
          <mesh position={[-1.0, 0.66, 0]} castShadow>
            <boxGeometry args={[0.14, 0.14, 2.9]} />
            <meshStandardMaterial color="#DC2626" roughness={0.48} metalness={0.15} />
          </mesh>
          <mesh position={[1.0, 0.66, 0]} castShadow>
            <boxGeometry args={[0.14, 0.14, 2.9]} />
            <meshStandardMaterial color="#DC2626" roughness={0.48} metalness={0.15} />
          </mesh>

          {/* Wheel arch flares */}
          {(
            [
              [-0.98, 0.72, -1.04],
              [0.98, 0.72, -1.04],
              [-0.98, 0.72, 1.04],
              [0.98, 0.72, 1.04],
            ] as const
          ).map((archPos, idx) => (
            <mesh key={idx} position={[archPos[0], archPos[1], archPos[2]]} castShadow>
              <boxGeometry args={[0.32, 0.2, 0.92]} />
              <meshStandardMaterial color="#1F2430" roughness={0.85} metalness={0.1} />
            </mesh>
          ))}

          {/* Sculpted hood with #00DD72 telemetry stripe */}
          <mesh position={[0, 0.9, -0.92]} castShadow receiveShadow>
            <boxGeometry args={[1.72, 0.26, 1.15]} />
            <meshStandardMaterial color="#181B22" roughness={0.72} metalness={0.25} />
          </mesh>
          <mesh position={[0, 1.038, -0.95]}>
            <boxGeometry args={[0.18, 0.025, 0.92]} />
            <meshStandardMaterial
              color="#00DD72"
              emissive="#00DD72"
              emissiveIntensity={1.5}
              toneMapped={false}
            />
          </mesh>

          {/* Armored cabin */}
          <mesh position={[0, 1.24, 0.1]} castShadow receiveShadow>
            <boxGeometry args={[1.56, 0.62, 1.62]} />
            <meshStandardMaterial color="#14161B" roughness={0.72} metalness={0.25} />
          </mesh>

          {/* Tinted windshield & side glass */}
          <mesh position={[0, 1.26, -0.72]}>
            <boxGeometry args={[1.38, 0.38, 0.04]} />
            <meshStandardMaterial color="#0D1119" roughness={0.2} metalness={0.55} />
          </mesh>
          <mesh position={[0, 1.26, 0.1]}>
            <boxGeometry args={[1.59, 0.32, 1.1]} />
            <meshStandardMaterial color="#0D1119" roughness={0.2} metalness={0.55} />
          </mesh>

          {/* Roof rack + crimson roll bar + warm amber cab marker lights */}
          <mesh position={[0, 1.59, 0.12]} castShadow>
            <boxGeometry args={[1.44, 0.09, 1.38]} />
            <meshStandardMaterial color="#DC2626" roughness={0.45} metalness={0.2} />
          </mesh>
          <mesh position={[-0.64, 1.35, 1.05]} rotation={[0.45, 0, 0]} castShadow>
            <boxGeometry args={[0.12, 0.65, 0.12]} />
            <meshStandardMaterial color="#DC2626" roughness={0.45} metalness={0.2} />
          </mesh>
          <mesh position={[0.64, 1.35, 1.05]} rotation={[0.45, 0, 0]} castShadow>
            <boxGeometry args={[0.12, 0.65, 0.12]} />
            <meshStandardMaterial color="#DC2626" roughness={0.45} metalness={0.2} />
          </mesh>
          {([-0.42, -0.14, 0.14, 0.42] as const).map((lx) => (
            <mesh key={lx} position={[lx, 1.65, -0.52]}>
              <boxGeometry args={[0.13, 0.08, 0.09]} />
              <meshStandardMaterial
                color="#FFB347"
                emissive="#FFB347"
                emissiveIntensity={2.8}
                toneMapped={false}
              />
            </mesh>
          ))}

          {/* Rear spare tire */}
          <mesh position={[0, 0.96, 1.66]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.42, 0.42, 0.24, 18]} />
            <meshStandardMaterial color="#111318" roughness={0.94} />
          </mesh>
          <mesh position={[0, 0.96, 1.79]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.18, 0.18, 0.04, 12]} />
            <meshStandardMaterial color="#DC2626" roughness={0.45} metalness={0.35} />
          </mesh>

          {/* Warm headlights + front light-pool glow */}
          <mesh position={[-0.58, 0.72, -1.62]}>
            <boxGeometry args={[0.42, 0.16, 0.06]} />
            <meshStandardMaterial
              color="#FFF3D1"
              emissive="#FFB347"
              emissiveIntensity={2.8}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0.58, 0.72, -1.62]}>
            <boxGeometry args={[0.42, 0.16, 0.06]} />
            <meshStandardMaterial
              color="#FFF3D1"
              emissive="#FFB347"
              emissiveIntensity={2.8}
              toneMapped={false}
            />
          </mesh>
          {/* Soft floor light pool cast forward by headlights */}
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            position={[0, 0.04, -4.4]}
          >
            <planeGeometry args={[4.4, 5.2]} />
            <meshBasicMaterial
              color="#FFB347"
              transparent
              opacity={0.07}
              depthWrite={false}
            />
          </mesh>

          {/* Brake and reverse taillights */}
          <mesh position={[-0.64, 0.74, 1.59]}>
            <boxGeometry args={[0.34, 0.14, 0.06]} />
            <meshStandardMaterial
              ref={brakeLightMatRef}
              color="#991B1B"
              emissive="#EF4444"
              emissiveIntensity={0.65}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0.64, 0.74, 1.59]}>
            <boxGeometry args={[0.34, 0.14, 0.06]} />
            <meshStandardMaterial
              ref={brakeLightRightMatRef}
              color="#991B1B"
              emissive="#EF4444"
              emissiveIntensity={0.65}
              toneMapped={false}
            />
          </mesh>
          <mesh position={[0, 0.56, 1.69]}>
            <boxGeometry args={[0.32, 0.09, 0.06]} />
            <meshStandardMaterial
              ref={reverseLightMatRef}
              color="#E5E7EB"
              emissive="#FFFFFF"
              emissiveIntensity={0.08}
              toneMapped={false}
            />
          </mesh>
        </group>

        {/* Oversized knobby off-road wheels with crimson hubcaps */}
        <group ref={frontLeftPivotRef} position={[-1.08, WHEEL_RADIUS, -1.04]}>
          <group
            ref={(el) => {
              wheelMeshesRef.current[0] = el as unknown as THREE.Mesh | null;
            }}
          >
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[WHEEL_RADIUS, WHEEL_RADIUS, 0.42, 18]} />
              <meshStandardMaterial color="#111318" roughness={0.95} />
            </mesh>
            <mesh
              position={[-0.22, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.24, 0.24, 0.04, 12]} />
              <meshStandardMaterial color="#DC2626" roughness={0.42} metalness={0.35} />
            </mesh>
          </group>
        </group>
        <group ref={frontRightPivotRef} position={[1.08, WHEEL_RADIUS, -1.04]}>
          <group
            ref={(el) => {
              wheelMeshesRef.current[1] = el as unknown as THREE.Mesh | null;
            }}
          >
            <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
              <cylinderGeometry args={[WHEEL_RADIUS, WHEEL_RADIUS, 0.42, 18]} />
              <meshStandardMaterial color="#111318" roughness={0.95} />
            </mesh>
            <mesh
              position={[0.22, 0, 0]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.24, 0.24, 0.04, 12]} />
              <meshStandardMaterial color="#DC2626" roughness={0.42} metalness={0.35} />
            </mesh>
          </group>
        </group>
        <group
          ref={(el) => {
            wheelMeshesRef.current[2] = el as unknown as THREE.Mesh | null;
          }}
          position={[-1.08, WHEEL_RADIUS, 1.04]}
        >
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[WHEEL_RADIUS, WHEEL_RADIUS, 0.42, 18]} />
            <meshStandardMaterial color="#111318" roughness={0.95} />
          </mesh>
          <mesh position={[-0.22, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.24, 0.24, 0.04, 12]} />
            <meshStandardMaterial color="#DC2626" roughness={0.42} metalness={0.35} />
          </mesh>
        </group>
        <group
          ref={(el) => {
            wheelMeshesRef.current[3] = el as unknown as THREE.Mesh | null;
          }}
          position={[1.08, WHEEL_RADIUS, 1.04]}
        >
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[WHEEL_RADIUS, WHEEL_RADIUS, 0.42, 18]} />
            <meshStandardMaterial color="#111318" roughness={0.95} />
          </mesh>
          <mesh position={[0.22, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.24, 0.24, 0.04, 12]} />
            <meshStandardMaterial color="#DC2626" roughness={0.42} metalness={0.35} />
          </mesh>
        </group>
      </RigidBody>

      {/* Instanced dust & tire skid puffs in world space */}
      <instancedMesh ref={dustMeshRef} args={[undefined, undefined, DUST_COUNT]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshBasicMaterial transparent opacity={0.45} />
      </instancedMesh>
    </>
  );
}

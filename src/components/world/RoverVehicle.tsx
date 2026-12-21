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
import { isGroundBody, useWorld } from "./worldState";

const SPAWN_POS: [number, number, number] = [0, 1.2, 0];
const MAX_FORWARD_SPEED = 18;
const MAX_REVERSE_SPEED = 8;
const WHEEL_RADIUS = 0.38;
const BASE_LINEAR_DAMPING = 1.8;
const BRAKE_LINEAR_DAMPING = 5;
const CAMERA_OFFSET = new THREE.Vector3(14, 14, 14);

export function RoverVehicle() {
  const bodyRef = useRef<RapierRigidBody | null>(null);
  const frontLeftPivotRef = useRef<THREE.Group | null>(null);
  const frontRightPivotRef = useRef<THREE.Group | null>(null);
  const wheelMeshesRef = useRef<Array<THREE.Mesh | null>>([
    null,
    null,
    null,
    null,
  ]);
  const brakeLightMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const reverseLightMatRef = useRef<THREE.MeshStandardMaterial | null>(null);

  const wheelAngleRef = useRef(0);
  const steerAngleRef = useRef(0);
  const isBrakingRef = useRef(false);

  const { keysRef, touchRef, roverStateRef, soundRef, registerReset } = useWorld();
  const { rapier, world } = useRapier();

  // Reuse scratch vectors across frames to avoid GC churn inside useFrame.
  const scratchRef = useRef({
    quat: new THREE.Quaternion(),
    forward: new THREE.Vector3(),
    right: new THREE.Vector3(),
    up: new THREE.Vector3(),
    linvel: new THREE.Vector3(),
    impulse: new THREE.Vector3(),
    lookAhead: new THREE.Vector3(),
    desiredTarget: new THREE.Vector3(),
    currentTarget: new THREE.Vector3(0, 0.6, 0),
    desiredCam: new THREE.Vector3(14, 14, 14),
    offset: new THREE.Vector3(),
    worldUp: new THREE.Vector3(0, 1, 0),
    rayOrigin: { x: 0, y: 0, z: 0 },
    rayDir: { x: 0, y: -1, z: 0 },
  });

  useEffect(() => {
    const resetRover = () => {
      const body = bodyRef.current;
      if (!body) return;
      body.setTranslation({ x: SPAWN_POS[0], y: SPAWN_POS[1], z: SPAWN_POS[2] }, true);
      body.setRotation({ x: 0, y: 0, z: 0, w: 1 }, true);
      body.setLinvel({ x: 0, y: 0, z: 0 }, true);
      body.setAngvel({ x: 0, y: 0, z: 0 }, true);
      body.setLinearDamping(BASE_LINEAR_DAMPING);
      steerAngleRef.current = 0;
      wheelAngleRef.current = 0;
      roverStateRef.current.position.set(SPAWN_POS[0], SPAWN_POS[1], SPAWN_POS[2]);
      roverStateRef.current.velocity.set(0, 0, 0);
      roverStateRef.current.speed = 0;
    };

    registerReset(resetRover);
  }, [registerReset, roverStateRef]);

  useFrame((state, delta) => {
    const body = bodyRef.current;
    if (!body) return;

    const dt = Math.min(delta, 0.05);
    const scratch = scratchRef.current;
    const keys = keysRef.current;
    const touch = touchRef.current;

    const keyForward = (keys.forward ? 1 : 0) - (keys.backward ? 1 : 0);
    const keySteer = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
    const forwardInput = THREE.MathUtils.clamp(keyForward + touch.y, -1, 1);
    const steerInput = THREE.MathUtils.clamp(keySteer + touch.x, -1, 1);
    const brakeInput = keys.brake || touch.brake;

    const pos = body.translation();
    if (pos.y < -10) {
      body.setTranslation({ x: SPAWN_POS[0], y: SPAWN_POS[1], z: SPAWN_POS[2] }, true);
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
    scratch.rayOrigin.y = pos.y + 0.35;
    scratch.rayOrigin.z = pos.z;
    const ray = new rapier.Ray(scratch.rayOrigin, scratch.rayDir);
    const hit = world.castRay(ray, 0.85, true, undefined, undefined, undefined, body);
    const grounded = Boolean(hit) && scratch.up.y > 0.5;

    const targetDamping = brakeInput ? BRAKE_LINEAR_DAMPING : BASE_LINEAR_DAMPING;
    if (isBrakingRef.current !== brakeInput) {
      body.setLinearDamping(targetDamping);
      isBrakingRef.current = brakeInput;
    }

    if (grounded) {
      const accel = forwardInput >= 0 ? 38 : 22;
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

      // Speed-sensitive yaw-rate targeting gives more predictable arcade control than raw torque.
      const maxForDirection =
        signedSpeed >= 0 ? MAX_FORWARD_SPEED : MAX_REVERSE_SPEED;
      const speedFactor = THREE.MathUtils.clamp(absSpeed / 6, 0, 1);
      const highSpeedTaper = 1 - 0.35 * Math.min(absSpeed / maxForDirection, 1);
      const directionSign =
        absSpeed > 0.25 ? Math.sign(signedSpeed) : Math.sign(forwardInput) || 1;
      const targetYaw =
        -steerInput * 2.4 * speedFactor * highSpeedTaper * directionSign;
      const yawBlend = 1 - Math.exp(-8 * dt);
      body.setAngvel(
        {
          x: angvel.x,
          y: THREE.MathUtils.lerp(angvel.y, targetYaw, yawBlend),
          z: angvel.z,
        },
        true,
      );

      // Lateral grip cancels sideways slip; lowering it on handbrake allows controlled drift.
      const grip = brakeInput ? 1.5 : 9;
      const lateralCancel = -lateralSpeed * Math.min(grip * dt, 1) * mass;
      scratch.impulse.copy(scratch.right).multiplyScalar(lateralCancel);
      body.applyImpulse(
        { x: scratch.impulse.x, y: 0, z: scratch.impulse.z },
        true,
      );
    }

    roverStateRef.current.position.set(pos.x, pos.y, pos.z);
    roverStateRef.current.velocity.set(vel.x, vel.y, vel.z);
    roverStateRef.current.speed = absSpeed;
    soundRef.current?.update(Math.min(absSpeed / MAX_FORWARD_SPEED, 1));

    // Wheel spin and front steering visuals.
    wheelAngleRef.current -= (signedSpeed * dt) / WHEEL_RADIUS;
    const targetSteerAngle = -steerInput * 0.45;
    steerAngleRef.current = THREE.MathUtils.lerp(
      steerAngleRef.current,
      targetSteerAngle,
      1 - Math.exp(-12 * dt),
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

    // Brake and reverse taillight intensities.
    const opposingThrottle =
      (forwardInput > 0.1 && signedSpeed < -0.5) ||
      (forwardInput < -0.1 && signedSpeed > 0.5);
    if (brakeLightMatRef.current) {
      brakeLightMatRef.current.emissiveIntensity =
        brakeInput || opposingThrottle ? 2.4 : 0.45;
    }
    if (reverseLightMatRef.current) {
      reverseLightMatRef.current.emissiveIntensity =
        forwardInput < -0.1 || signedSpeed < -0.5 ? 2.0 : 0.05;
    }

    // Spring-damped isometric camera with velocity look-ahead.
    const aspect =
      state.size.height > 0 ? state.size.width / state.size.height : 1.5;
    const offsetScale = aspect < 1 ? 1.3 : 1;
    scratch.offset.copy(CAMERA_OFFSET).multiplyScalar(offsetScale);

    scratch.lookAhead.set(vel.x * 0.35, 0, vel.z * 0.35);
    if (scratch.lookAhead.length() > 4) {
      scratch.lookAhead.setLength(4);
    }

    scratch.desiredTarget
      .set(pos.x, Math.max(pos.y, 0.6), pos.z)
      .add(scratch.lookAhead);
    scratch.desiredCam.copy(scratch.desiredTarget).add(scratch.offset);

    const camBlend = 1 - Math.exp(-4 * dt);
    state.camera.position.lerp(scratch.desiredCam, camBlend);
    scratch.currentTarget.lerp(scratch.desiredTarget, camBlend);
    state.camera.lookAt(scratch.currentTarget);
  });

  return (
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
        args={[0.85, 0.25, 1.4]}
        position={[0, 0.6, 0]}
        density={1}
        friction={0.2}
      />
      {/* Heavy low ballast drops the center of mass to resist flipping on sharp turns and ramps. */}
      <RoundCuboidCollider
        args={[0.75, 0.05, 1.25, 0.1]}
        position={[0, 0.2, 0]}
        density={12}
        friction={0.2}
      />

      {/* Chassis */}
      <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.7, 0.5, 2.9]} />
        <meshStandardMaterial color="#1F2937" roughness={0.85} metalness={0.08} />
      </mesh>

      {/* Architectural blue trim band and side stripes */}
      <mesh position={[0, 0.42, 0]} castShadow>
        <boxGeometry args={[1.74, 0.11, 2.94]} />
        <meshStandardMaterial color="#0F4C81" roughness={0.55} metalness={0.12} />
      </mesh>
      <mesh position={[0, 0.82, 0.15]} castShadow>
        <boxGeometry args={[1.36, 0.06, 1.72]} />
        <meshStandardMaterial color="#0F4C81" roughness={0.55} metalness={0.12} />
      </mesh>

      {/* White cabin and roof */}
      <mesh position={[0, 1.04, 0.18]} castShadow receiveShadow>
        <boxGeometry args={[1.32, 0.42, 1.56]} />
        <meshStandardMaterial color="#FFFFFF" roughness={0.45} metalness={0.04} />
      </mesh>

      {/* Dark windshield strip */}
      <mesh position={[0, 1.02, -0.61]}>
        <boxGeometry args={[1.16, 0.28, 0.04]} />
        <meshStandardMaterial color="#111827" roughness={0.25} metalness={0.35} />
      </mesh>

      {/* Headlights */}
      <mesh position={[-0.56, 0.6, -1.46]}>
        <boxGeometry args={[0.32, 0.13, 0.05]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive="#FFFDF9"
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0.56, 0.6, -1.46]}>
        <boxGeometry args={[0.32, 0.13, 0.05]} />
        <meshStandardMaterial
          color="#FFFFFF"
          emissive="#FFFDF9"
          emissiveIntensity={1.6}
          toneMapped={false}
        />
      </mesh>

      {/* Brake and reverse taillights */}
      <mesh position={[-0.58, 0.6, 1.46]}>
        <boxGeometry args={[0.3, 0.12, 0.05]} />
        <meshStandardMaterial
          ref={brakeLightMatRef}
          color="#991B1B"
          emissive="#DC2626"
          emissiveIntensity={0.45}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0.58, 0.6, 1.46]}>
        <boxGeometry args={[0.3, 0.12, 0.05]} />
        <meshStandardMaterial
          color="#991B1B"
          emissive="#DC2626"
          emissiveIntensity={0.45}
          toneMapped={false}
        />
      </mesh>
      <mesh position={[0, 0.56, 1.46]}>
        <boxGeometry args={[0.28, 0.08, 0.05]} />
        <meshStandardMaterial
          ref={reverseLightMatRef}
          color="#E5E7EB"
          emissive="#FFFFFF"
          emissiveIntensity={0.05}
          toneMapped={false}
        />
      </mesh>

      {/* Front wheels with steering pivots */}
      <group ref={frontLeftPivotRef} position={[-0.92, WHEEL_RADIUS, -0.92]}>
        <mesh
          ref={(el) => {
            wheelMeshesRef.current[0] = el;
          }}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[WHEEL_RADIUS, WHEEL_RADIUS, 0.3, 20]} />
          <meshStandardMaterial color="#111827" roughness={0.92} />
        </mesh>
      </group>
      <group ref={frontRightPivotRef} position={[0.92, WHEEL_RADIUS, -0.92]}>
        <mesh
          ref={(el) => {
            wheelMeshesRef.current[1] = el;
          }}
          rotation={[0, 0, Math.PI / 2]}
          castShadow
        >
          <cylinderGeometry args={[WHEEL_RADIUS, WHEEL_RADIUS, 0.3, 20]} />
          <meshStandardMaterial color="#111827" roughness={0.92} />
        </mesh>
      </group>

      {/* Rear wheels */}
      <mesh
        ref={(el) => {
          wheelMeshesRef.current[2] = el;
        }}
        position={[-0.92, WHEEL_RADIUS, 0.92]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[WHEEL_RADIUS, WHEEL_RADIUS, 0.3, 20]} />
        <meshStandardMaterial color="#111827" roughness={0.92} />
      </mesh>
      <mesh
        ref={(el) => {
          wheelMeshesRef.current[3] = el;
        }}
        position={[0.92, WHEEL_RADIUS, 0.92]}
        rotation={[0, 0, Math.PI / 2]}
        castShadow
      >
        <cylinderGeometry args={[WHEEL_RADIUS, WHEEL_RADIUS, 0.3, 20]} />
        <meshStandardMaterial color="#111827" roughness={0.92} />
      </mesh>
    </RigidBody>
  );
}

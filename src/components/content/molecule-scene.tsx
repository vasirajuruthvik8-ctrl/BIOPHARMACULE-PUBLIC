"use client";

import { Suspense, useRef, useMemo } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";

// A stylized, abstract ball-and-stick cluster -- deliberately not the
// accurate structure of any specific real compound (that would need real
// cheminformatics data this project doesn't have). It's a decorative
// scientific motif for the homepage hero, the same way the site already
// uses an abstract node-network background elsewhere, just rendered in 3D.
type Atom = { position: [number, number, number]; radius: number; color: string };
type Bond = { from: number; to: number };

const ATOMS: Atom[] = [
  { position: [0, 0, 0], radius: 0.42, color: "#ffffff" },
  { position: [1.4, 0.6, 0.3], radius: 0.26, color: "#ffffff" },
  { position: [-1.2, 0.8, -0.5], radius: 0.26, color: "#ffffff" },
  { position: [0.3, -1.3, 0.6], radius: 0.24, color: "#ffffff" },
  { position: [-0.4, -0.9, -1.1], radius: 0.22, color: "#ffffff" },
  { position: [1.6, -0.4, -1.0], radius: 0.2, color: "#ffffff" },
  { position: [-1.8, 1.5, 0.4], radius: 0.3, color: "#f4c78a" },
];

const BONDS: Bond[] = [
  { from: 0, to: 1 },
  { from: 0, to: 2 },
  { from: 0, to: 3 },
  { from: 0, to: 4 },
  { from: 1, to: 5 },
  { from: 2, to: 6 },
];

function BondMesh({ start, end }: { start: Atom["position"]; end: Atom["position"] }) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...start);
    const b = new THREE.Vector3(...end);
    const dir = new THREE.Vector3().subVectors(b, a);
    const len = dir.length();
    const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize());
    return { position: mid, quaternion: quat, length: len };
  }, [start, end]);

  return (
    <mesh position={position} quaternion={quaternion}>
      <cylinderGeometry args={[0.055, 0.055, length, 10]} />
      <meshStandardMaterial color="#ffffff" transparent opacity={0.5} roughness={0.4} />
    </mesh>
  );
}

function MoleculeGroup() {
  const groupRef = useRef<THREE.Group>(null);
  const reduceMotion = useReducedMotion();

  useFrame((_, delta) => {
    if (reduceMotion || !groupRef.current) return;
    groupRef.current.rotation.y += delta * 0.18;
    groupRef.current.rotation.x += delta * 0.05;
  });

  return (
    <group ref={groupRef}>
      {BONDS.map((bond, i) => (
        <BondMesh key={i} start={ATOMS[bond.from].position} end={ATOMS[bond.to].position} />
      ))}
      {ATOMS.map((atom, i) => (
        <mesh key={i} position={atom.position}>
          <sphereGeometry args={[atom.radius, 24, 24]} />
          <meshStandardMaterial color={atom.color} roughness={0.35} metalness={0.05} />
        </mesh>
      ))}
    </group>
  );
}

export function MoleculeScene() {
  return (
    <div className="h-full w-full" aria-hidden="true">
      {/* Camera sits far enough back that the full cluster (outer atoms
          reach ~2.7 units from center) stays inside the view frustum at
          every rotation angle -- too close and the far atoms swing out of
          frame and appear to get cut off mid-spin. */}
      <Canvas camera={{ position: [0, 0, 8], fov: 40 }} dpr={[1, 1.6]} gl={{ alpha: true, antialias: true }}>
        <ambientLight intensity={0.75} />
        <directionalLight position={[3, 4, 5]} intensity={1.1} />
        <directionalLight position={[-3, -2, -4]} intensity={0.3} />
        <Suspense fallback={null}>
          <MoleculeGroup />
        </Suspense>
      </Canvas>
    </div>
  );
}

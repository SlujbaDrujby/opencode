"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Float, RoundedBox } from "@react-three/drei";
import { Suspense, useRef } from "react";
import * as THREE from "three";

function Shield() {
  const shape = useRef<THREE.Shape | null>(null);
  if (!shape.current) {
    const s = new THREE.Shape();
    s.moveTo(0, 0.85);
    s.quadraticCurveTo(-0.55, 0.85, -0.6, 0.4);
    s.quadraticCurveTo(-0.6, -0.05, 0, -0.75);
    s.quadraticCurveTo(0.6, -0.05, 0.6, 0.4);
    s.quadraticCurveTo(0.55, 0.85, 0, 0.85);
    shape.current = s;
  }

  return (
    <mesh position={[0, 0.15, 0]} rotation={[0, 0, 0]}>
      <extrudeGeometry
        args={[
          shape.current,
          { depth: 0.22, bevelEnabled: true, bevelThickness: 0.05, bevelSize: 0.05, bevelSegments: 4 },
        ]}
      />
      <meshStandardMaterial
        color="#4f46e5"
        metalness={0.25}
        roughness={0.35}
        emissive="#312e81"
        emissiveIntensity={0.25}
      />
    </mesh>
  );
}

function BookStack() {
  const group = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (group.current) {
      group.current.rotation.y = Math.sin(t * 0.35) * 0.15;
    }
  });

  const books: {
    position: [number, number, number];
    size: [number, number, number];
    color: string;
  }[] = [
    { position: [0, 0.18, 0], size: [1.7, 0.34, 2.3], color: "#38bdf8" },
    { position: [0.1, 0.48, 0.06], size: [1.6, 0.3, 2.15], color: "#0ea5e9" },
    { position: [-0.08, 0.76, -0.04], size: [1.5, 0.28, 2.0], color: "#0284c7" },
  ];

  return (
    <group ref={group} rotation={[0.12, 0, -0.06]}>
      {books.map((book, i) => (
        <group key={i} position={book.position}>
          <RoundedBox args={book.size} radius={0.08} smoothness={3}>
            <meshStandardMaterial color={book.color} metalness={0.1} roughness={0.4} />
          </RoundedBox>
          <RoundedBox
            args={[book.size[0] * 0.82, 0.05, book.size[2] * 0.9]}
            position={[0, book.size[1] / 2 - 0.09, 0]}
            radius={0.03}
            smoothness={2}
          >
            <meshStandardMaterial color="#f0f9ff" roughness={0.9} />
          </RoundedBox>
        </group>
      ))}
    </group>
  );
}

function FloatingParticles() {
  const positions = useRef<Float32Array | null>(null);
  if (!positions.current) {
    const count = 120;
    positions.current = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions.current[i * 3] = (Math.random() - 0.5) * 16;
      positions.current[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions.current[i * 3 + 2] = (Math.random() - 0.5) * 6;
    }
  }

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions.current, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.05}
        color="#7dd3fc"
        transparent
        opacity={0.6}
        sizeAttenuation
      />
    </points>
  );
}

function ParallaxGroup({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null);

  useFrame((state) => {
    const { pointer } = state;
    if (ref.current) {
      ref.current.rotation.y = THREE.MathUtils.lerp(
        ref.current.rotation.y,
        pointer.x * 0.3,
        0.05,
      );
      ref.current.rotation.x = THREE.MathUtils.lerp(
        ref.current.rotation.x,
        -pointer.y * 0.2,
        0.05,
      );
    }
  });

  return <group ref={ref}>{children}</group>;
}

function Scene() {
  return (
    <ParallaxGroup>
      <Float speed={1.2} rotationIntensity={0.4} floatIntensity={0.8}>
        <BookStack />
      </Float>
      <Float
        speed={1.8}
        rotationIntensity={0.8}
        floatIntensity={1.2}
        position={[-2.6, 0.6, 0.6]}
      >
        <Shield />
      </Float>
      <mesh position={[2.7, -1.2, -1]} rotation={[1.2, 0.4, 0]}>
        <torusGeometry args={[0.85, 0.06, 16, 48]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.3} roughness={0.3} />
      </mesh>
      <mesh position={[-2.4, -1.6, -1.4]} rotation={[0.6, -0.3, 0]}>
        <icosahedronGeometry args={[0.5, 0]} />
        <meshStandardMaterial
          color="#f472b6"
          flatShading
          metalness={0.2}
          roughness={0.5}
        />
      </mesh>
      <FloatingParticles />
    </ParallaxGroup>
  );
}

export function HeroScene() {
  return (
    <div
      className="pointer-events-none absolute inset-0"
      aria-hidden="true"
    >
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 9], fov: 45 }}
        gl={{ antialias: true, alpha: true }}
      >
        <Suspense fallback={null}>
          <ambientLight intensity={0.55} />
          <directionalLight position={[4, 6, 4]} intensity={1.4} />
          <pointLight position={[-4, -2, 3]} intensity={0.7} color="#38bdf8" />
          <Scene />
          <ContactShadows
            position={[0, -3.1, 0]}
            opacity={0.3}
            blur={2.5}
            far={5}
            color="#1e1b4b"
          />
        </Suspense>
      </Canvas>
    </div>
  );
}

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { 
  OrbitControls, 
  Float, 
  Sparkles, 
  ContactShadows, 
  Text
} from '@react-three/drei';
import * as THREE from 'three';

// 3D 5-Point Star Geometry Generator
function createStarShape(points = 5, outerR = 0.75, innerR = 0.35) {
  const shape = new THREE.Shape();
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
    const x = Math.cos(a) * r;
    const y = Math.sin(a) * r;
    if (i === 0) shape.moveTo(x, y);
    else shape.lineTo(x, y);
  }
  shape.closePath();
  return shape;
}

// 3D Animated TVK Emblem Mesh
const TVKEmblemMesh: React.FC = () => {
  const meshGroupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const outerOrbitRef = useRef<THREE.Mesh>(null);

  // Memoize Star Geometry
  const starGeometry = useMemo(() => {
    const shape = createStarShape(5, 0.65, 0.3);
    const extrudeSettings = {
      depth: 0.18,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.03,
      bevelThickness: 0.03,
    };
    const geo = new THREE.ExtrudeGeometry(shape, extrudeSettings);
    geo.center();
    return geo;
  }, []);

  // Frame animation for subtle pulsation and orbital spin
  useFrame((state, delta) => {
    if (meshGroupRef.current) {
      meshGroupRef.current.rotation.y += delta * 0.4;
    }
    if (ringRef.current) {
      ringRef.current.rotation.z -= delta * 0.3;
    }
    if (outerOrbitRef.current) {
      outerOrbitRef.current.rotation.y += delta * 0.2;
      outerOrbitRef.current.rotation.z += delta * 0.1;
    }
  });

  return (
    <group ref={meshGroupRef}>
      {/* 1. Main Maroon Lacquer Emblem Medallion Base */}
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[1.5, 1.5, 0.22, 48]} />
        <meshStandardMaterial
          color="#6b0c0c"
          roughness={0.25}
          metalness={0.6}
          emissive="#300303"
          emissiveIntensity={0.2}
        />
      </mesh>

      {/* 2. Outer Beveled Gold Ring */}
      <mesh ref={ringRef}>
        <torusGeometry args={[1.55, 0.1, 24, 64]} />
        <meshStandardMaterial
          color="#ffd700"
          metalness={0.9}
          roughness={0.15}
          emissive="#664400"
          emissiveIntensity={0.3}
        />
      </mesh>

      {/* 3. Inner Gold Accent Ring */}
      <mesh position={[0, 0, 0.12]}>
        <torusGeometry args={[1.15, 0.05, 16, 48]} />
        <meshStandardMaterial
          color="#ffe600"
          metalness={0.85}
          roughness={0.2}
        />
      </mesh>

      {/* 4. 3D Center Star (Extruded Geometry) */}
      <mesh geometry={starGeometry} position={[0, 0.08, 0.14]}>
        <meshStandardMaterial
          color="#ffea00"
          metalness={0.95}
          roughness={0.1}
          emissive="#775500"
          emissiveIntensity={0.35}
        />
      </mesh>

      {/* 5. 3D Embossed "TVK" Party Lettering */}
      <Text
        position={[0, -0.75, 0.14]}
        fontSize={0.32}
        color="#ffe600"
        font="https://fonts.gstatic.com/s/montserrat/v26/JTUSjIg1_i6t8kCHKm459WlhyyTh89Y.woff"
        anchorX="center"
        anchorY="middle"
        outlineWidth={0.02}
        outlineColor="#420404"
      >
        TVK 2026
      </Text>

      {/* 6. Surrounding Holographic Orbiting Ring */}
      <mesh ref={outerOrbitRef} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[2.2, 0.03, 16, 64]} />
        <meshStandardMaterial
          color="#ffe600"
          metalness={0.9}
          roughness={0.1}
          emissive="#ffe600"
          emissiveIntensity={0.5}
        />
      </mesh>
    </group>
  );
};

interface TVKLogo3DProps {
  className?: string;
  enableControls?: boolean;
}

export const TVKLogo3D: React.FC<TVKLogo3DProps> = ({
  className = "w-full h-[280px] sm:h-[320px]",
  enableControls = true,
}) => {
  return (
    <div className={`relative ${className} select-none`}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        gl={{ alpha: true, antialias: true }}
        dpr={[1, 2]}
      >
        {/* Lights Setup */}
        <ambientLight intensity={0.9} color="#fff8db" />
        <directionalLight position={[5, 6, 4]} intensity={2.5} color="#fff275" />
        <directionalLight position={[-5, -4, 2]} intensity={1.8} color="#990000" />
        <pointLight position={[0, 0, 3]} intensity={1.5} color="#ffe600" />

        {/* Ambient Golden Particle Sparkles */}
        <Sparkles 
          count={35} 
          scale={5} 
          size={3.5} 
          speed={0.4} 
          color="#ffe600" 
          opacity={0.8}
        />

        {/* Smooth Floating Physics */}
        <Float 
          speed={2.2} 
          rotationIntensity={0.3} 
          floatIntensity={0.6}
        >
          <TVKEmblemMesh />
        </Float>

        {/* Soft Contact Floor Shadow */}
        <ContactShadows
          position={[0, -2.1, 0]}
          opacity={0.55}
          scale={5}
          blur={1.8}
          far={3.5}
          color="#200000"
        />

        {/* Orbit Interaction Controls */}
        {enableControls && (
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            autoRotate={false}
            minPolarAngle={Math.PI / 3}
            maxPolarAngle={Math.PI / 1.7}
          />
        )}
      </Canvas>
    </div>
  );
};

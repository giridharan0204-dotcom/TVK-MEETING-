import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Sparkles, RotateCw, Eye } from 'lucide-react';

interface ThreeCanvas3DProps {
  className?: string;
  interactive?: boolean;
}

export const ThreeCanvas3D: React.FC<ThreeCanvas3DProps> = ({ 
  className = "w-full h-[320px] sm:h-[360px]",
  interactive = true 
}) => {
  const mountRef = useRef<HTMLDivElement>(null);
  const [isRotating, setIsRotating] = useState(true);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // 1. Scene & Camera Setup
    const scene = new THREE.Scene();
    const width = container.clientWidth || 300;
    const height = container.clientHeight || 300;

    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000);
    camera.position.z = 7;

    // 2. Renderer Setup with Alpha Transparency
    const renderer = new THREE.WebGLRenderer({ 
      antialias: true, 
      alpha: true,
      powerPreference: "high-performance"
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // 3. Lighting (Rich Warm Gold & Deep Red Lights)
    const ambientLight = new THREE.AmbientLight(0xfff0a0, 1.2);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffea00, 3.0);
    dirLight1.position.set(5, 5, 5);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x9b111e, 2.5);
    dirLight2.position.set(-5, -3, 2);
    scene.add(dirLight2);

    const pointLight = new THREE.PointLight(0xffe600, 2, 10);
    pointLight.position.set(0, 0, 4);
    scene.add(pointLight);

    // 4. 3D Main Group (TVK 3D Emblem, Rings & Stars)
    const mainGroup = new THREE.Group();
    scene.add(mainGroup);

    // Materials (Metallic Gold & Maroon Lacquer)
    const goldMaterial = new THREE.MeshStandardMaterial({
      color: 0xffd700,
      metalness: 0.85,
      roughness: 0.2,
      emissive: 0x553300,
      emissiveIntensity: 0.25,
    });

    const redMaterial = new THREE.MeshStandardMaterial({
      color: 0x8b0000,
      metalness: 0.6,
      roughness: 0.3,
      emissive: 0x330000,
      emissiveIntensity: 0.2,
    });

    const innerGoldMaterial = new THREE.MeshStandardMaterial({
      color: 0xffff44,
      metalness: 0.9,
      roughness: 0.15,
    });

    // A. Center 3D Octagonal Emblem / Medallion
    const cylinderGeo = new THREE.CylinderGeometry(1.6, 1.6, 0.25, 32);
    const medallion = new THREE.Mesh(cylinderGeo, redMaterial);
    medallion.rotation.x = Math.PI / 2;
    mainGroup.add(medallion);

    // B. Outer Golden Bezel Ring
    const torusGeo = new THREE.TorusGeometry(1.65, 0.12, 16, 64);
    const outerRing = new THREE.Mesh(torusGeo, goldMaterial);
    mainGroup.add(outerRing);

    // C. Inner Golden Concentric Ring
    const innerTorusGeo = new THREE.TorusGeometry(1.2, 0.08, 16, 48);
    const innerRing = new THREE.Mesh(innerTorusGeo, innerGoldMaterial);
    mainGroup.add(innerRing);

    // D. Central 3D Star
    const starShape = new THREE.Shape();
    const points = 5;
    const outerRadius = 0.75;
    const innerRadius = 0.35;
    for (let i = 0; i < points * 2; i++) {
      const r = i % 2 === 0 ? outerRadius : innerRadius;
      const a = (i / (points * 2)) * Math.PI * 2 - Math.PI / 2;
      const x = Math.cos(a) * r;
      const y = Math.sin(a) * r;
      if (i === 0) starShape.moveTo(x, y);
      else starShape.lineTo(x, y);
    }
    starShape.closePath();

    const extrudeSettings = { depth: 0.2, bevelEnabled: true, bevelSegments: 3, steps: 1, bevelSize: 0.04, bevelThickness: 0.04 };
    const starGeo = new THREE.ExtrudeGeometry(starShape, extrudeSettings);
    starGeo.center();
    const starMesh = new THREE.Mesh(starGeo, innerGoldMaterial);
    starMesh.position.z = 0.18;
    mainGroup.add(starMesh);

    // E. Surrounding 3D Orbiting Ring
    const orbitTorusGeo = new THREE.TorusGeometry(2.4, 0.04, 16, 64);
    const orbitRing = new THREE.Mesh(orbitTorusGeo, goldMaterial);
    orbitRing.rotation.x = Math.PI / 3;
    scene.add(orbitRing);

    // F. Golden Floating Particle Cloud
    const particleCount = 200;
    const particleGeo = new THREE.BufferGeometry();
    const particlePositions = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount * 3; i += 3) {
      particlePositions[i] = (Math.random() - 0.5) * 8;
      particlePositions[i + 1] = (Math.random() - 0.5) * 8;
      particlePositions[i + 2] = (Math.random() - 0.5) * 6;
    }
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));

    const particleMat = new THREE.PointsMaterial({
      color: 0xffe600,
      size: 0.06,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending
    });
    const particleSystem = new THREE.Points(particleGeo, particleMat);
    scene.add(particleSystem);

    setIsLoaded(true);

    // 5. Mouse / Touch Interaction Controls
    let mouseX = 0;
    let mouseY = 0;
    let targetX = 0;
    let targetY = 0;
    let isDragging = false;
    let previousMousePosition = { x: 0, y: 0 };

    const handlePointerDown = (e: MouseEvent | TouchEvent) => {
      isDragging = true;
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;
      previousMousePosition = { x: clientX, y: clientY };
    };

    const handlePointerMove = (e: MouseEvent | TouchEvent) => {
      const clientX = 'touches' in e ? e.touches[0].clientX : e.clientX;
      const clientY = 'touches' in e ? e.touches[0].clientY : e.clientY;

      if (isDragging) {
        const deltaX = clientX - previousMousePosition.x;
        const deltaY = clientY - previousMousePosition.y;
        mainGroup.rotation.y += deltaX * 0.01;
        mainGroup.rotation.x += deltaY * 0.01;
        previousMousePosition = { x: clientX, y: clientY };
      } else {
        const rect = container.getBoundingClientRect();
        mouseX = ((clientX - rect.left) / rect.width) * 2 - 1;
        mouseY = -((clientY - rect.top) / rect.height) * 2 + 1;
      }
    };

    const handlePointerUp = () => {
      isDragging = false;
    };

    if (interactive) {
      container.addEventListener('mousedown', handlePointerDown);
      window.addEventListener('mousemove', handlePointerMove);
      window.addEventListener('mouseup', handlePointerUp);
      container.addEventListener('touchstart', handlePointerDown, { passive: true });
      window.addEventListener('touchmove', handlePointerMove, { passive: true });
      window.addEventListener('touchend', handlePointerUp);
    }

    // 6. Responsive Resize Observer
    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const newWidth = entry.contentRect.width;
        const newHeight = entry.contentRect.height;
        if (newWidth > 0 && newHeight > 0) {
          camera.aspect = newWidth / newHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(newWidth, newHeight);
        }
      }
    });
    resizeObserver.observe(container);

    // 7. Animation Loop
    let animationFrameId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Auto rotation
      if (isRotating && !isDragging) {
        mainGroup.rotation.y += 0.008;
        mainGroup.rotation.x = Math.sin(elapsedTime * 0.5) * 0.15;
      }

      // Smooth mouse parallax
      if (!isDragging) {
        targetX = mouseX * 0.5;
        targetY = mouseY * 0.5;
        mainGroup.rotation.y += (targetX - (mainGroup.rotation.y % (Math.PI * 2))) * 0.05;
        mainGroup.rotation.x += (targetY - mainGroup.rotation.x) * 0.05;
      }

      // Orbiting ring rotation & particle wave
      orbitRing.rotation.z += 0.005;
      orbitRing.rotation.y += 0.003;
      particleSystem.rotation.y = elapsedTime * 0.02;

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
      if (interactive) {
        container.removeEventListener('mousedown', handlePointerDown);
        window.removeEventListener('mousemove', handlePointerMove);
        window.removeEventListener('mouseup', handlePointerUp);
        container.removeEventListener('touchstart', handlePointerDown);
        window.removeEventListener('touchmove', handlePointerMove);
        window.removeEventListener('touchend', handlePointerUp);
      }
      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
      scene.clear();
    };
  }, [interactive, isRotating]);

  return (
    <div className={`relative flex flex-col items-center justify-center ${className}`}>
      {/* 3D Canvas Mount Point */}
      <div 
        ref={mountRef} 
        className="w-full h-full cursor-grab active:cursor-grabbing rounded-2xl overflow-hidden touch-none"
        title="Click and drag to rotate 3D emblem"
      />

      {/* Floating 3D Badge Controls */}
      <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex items-center gap-2 px-3 py-1 bg-[#380404]/80 backdrop-blur-md border border-[#ffe600]/40 rounded-full text-[11px] font-bold text-[#ffe600] shadow-md z-10 pointer-events-auto">
        <Sparkles className="w-3.5 h-3.5 text-[#ffe600] animate-pulse" />
        <span>Interactive 3D TVK Emblem</span>
        <button
          onClick={() => setIsRotating(!isRotating)}
          className="ml-1 p-0.5 hover:bg-[#ffe600]/20 rounded-full transition-colors cursor-pointer"
          title={isRotating ? "Pause Auto-Rotation" : "Start Auto-Rotation"}
        >
          <RotateCw className={`w-3 h-3 text-[#ffe600] ${isRotating ? 'animate-spin' : ''}`} style={{ animationDuration: '4s' }} />
        </button>
      </div>
    </div>
  );
};

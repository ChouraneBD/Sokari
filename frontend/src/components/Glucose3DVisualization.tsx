'use client';

import React, { useRef, useEffect, useMemo } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { Html, Text } from '@react-three/drei';

interface Glucose3DVisualizationProps {
  value: number;
  min?: number;
  max?: number;
}

const GlucoseSphere: React.FC<{ value: number; min: number; max: number }> = ({ value, min, max }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const { viewport } = useThree();

  // Color based on glucose value
  const getColor = (val: number) => {
    if (val < 70) return new THREE.Color(0x3b82f6); // Blue - Low
    if (val > 180) return new THREE.Color(0xef4444); // Red - High
    return new THREE.Color(0x22c55e); // Green - Normal
  };

  // Calculate pulse scale based on value
  const pulseSpeed = 1 + (value - 70) / 200;
  const baseScale = 0.8 + (value - 70) / 400;

  useFrame((state, delta) => {
    if (meshRef.current) {
      const time = state.clock.getElapsedTime();
      const pulse = Math.sin(time * pulseSpeed * 3) * 0.05 + baseScale;
      meshRef.current.scale.setScalar(pulse);
      
      // Rotate slowly
      meshRef.current.rotation.y += delta * 0.1;
      meshRef.current.rotation.x += delta * 0.05;
    }
  });

  return (
    <group>
      {/* Outer glow sphere */}
      <mesh ref={meshRef} position={[0, 0, 0]}>
        <sphereGeometry args={[1.2, 64, 64]} />
        <meshBasicMaterial
          color={getColor(value)}
          transparent
          opacity={0.15}
          side={THREE.DoubleSide}
        />
      </mesh>
      
      {/* Main glucose sphere */}
      <mesh ref={meshRef} position={[0, 0, 0]}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshPhysicalMaterial
          color={getColor(value)}
          metalness={0.1}
          roughness={0.3}
          transmission={0.3}
          thickness={0.5}
          clearcoat={0.5}
          clearcoatRoughness={0.1}
        />
      </mesh>

      {/* Inner core */}
      <mesh position={[0, 0, 0]}>
        <sphereGeometry args={[0.5, 32, 32]} />
        <meshBasicMaterial
          color={getColor(value)}
          transparent
          opacity={0.8}
        />
      </mesh>

      {/* Floating particles around the sphere */}
      <ParticleSystem color={getColor(value)} count={50} radius={1.8} />
    </group>
  );
};

const ParticleSystem: React.FC<{ color: THREE.Color; count: number; radius: number }> = ({ color, count, radius }) => {
  const pointsRef = useRef<THREE.Points>(null);
  
  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += state.clock.getDelta() * 0.02;
      pointsRef.current.rotation.x += state.clock.getDelta() * 0.01;
    }
  });

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = radius * (0.8 + Math.random() * 0.4);
      arr[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = r * Math.cos(phi);
    }
    return arr;
  }, [count, radius]);

  const colors = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      arr[i * 3] = color.r;
      arr[i * 3 + 1] = color.g;
      arr[i * 3 + 2] = color.b;
    }
    return arr;
  }, [color, count]);

  const sizes = useMemo(() => {
    const arr = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      arr[i] = Math.random() * 0.1 + 0.05;
    }
    return arr;
  }, [count]);

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={count} itemSize={3} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} count={count} itemSize={3} />
        <bufferAttribute attach="attributes-size" args={[sizes, 1]} count={count} itemSize={1} />
      </bufferGeometry>
      <pointsMaterial
        vertexColors
        size={0.08}
        sizeAttenuation
        transparent
        opacity={0.8}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
};

const GridFloor: React.FC = () => {
  return (
    <group>
      <gridHelper args={[10, 20, 0x22c55e, 0x1a1a2e]} position={[0, -3, 0]} />
    </group>
  );
};

const AxisLabels: React.FC<{ min: number; max: number }> = ({ min, max }) => {
  return (
    <>
      <Html position={[-4, -2, 0]} style={{ color: '#3b82f6', fontSize: '12px', fontWeight: 600 }}>
        {"Low (< " + min + ")"}
      </Html>
      <Html position={[0, -2, 0]} style={{ color: '#22c55e', fontSize: '12px', fontWeight: 600 }}>
        {"Normal (70-180)"}
      </Html>
      <Html position={[4, -2, 0]} style={{ color: '#ef4444', fontSize: '12px', fontWeight: 600 }}>
        {"High (> " + max + ")"}
      </Html>
    </>
  );
};

export function Glucose3DVisualization({ value, min = 70, max = 180 }: Glucose3DVisualizationProps) {
  return (
    <div style={{ width: '100%', height: '400px', background: 'linear-gradient(135deg, #0f0f1a 0%, #1a1a2e 100%)', borderRadius: '16px', overflow: 'hidden' }}>
      <Canvas
        camera={{ position: [0, 0, 5], fov: 45 }}
        style={{ background: 'transparent' }}
        shadows
      >
        <ambientLight intensity={0.5} />
        <directionalLight position={[5, 10, 7]} intensity={1.5} castShadow />
        <pointLight position={[-3, 5, -3]} intensity={1} color={0x22c55e} />
        <pointLight position={[3, -5, 3]} intensity={0.5} color={0x3b82f6} />
        
        <GlucoseSphere value={value} min={min} max={max} />
        <GridFloor />
        <AxisLabels min={min} max={max} />
        
        {/* Value display in 3D */}
        <Html
          position={[0, 2.5, 0]}
          style={{
            textAlign: 'center',
            pointerEvents: 'none',
          }}
        >
          <div style={{ fontSize: '32px', fontWeight: '700', color: '#fff', textShadow: '0 0 20px currentColor' }}>
            {value.toFixed(1)}
          </div>
          <div style={{ fontSize: '14px', color: '#888', marginTop: '4px' }}>mg/dL</div>
        </Html>
      </Canvas>
    </div>
  );
}
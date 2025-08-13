'use client';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import React from 'react';

function AvatarHead() {
  return (
    <group>
      <mesh position={[0,0,0]}>
        <boxGeometry args={[1.2,1.2,1.2]} />
        <meshStandardMaterial color={'#1f2937'} metalness={0.3} roughness={0.5} />
      </mesh>
      <mesh position={[-0.35,0.2,0.62]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color={'#22d3ee'} emissive={'#22d3ee'} emissiveIntensity={0.7} />
      </mesh>
      <mesh position={[0.35,0.2,0.62]}>
        <sphereGeometry args={[0.12, 16, 16]} />
        <meshStandardMaterial color={'#22d3ee'} emissive={'#22d3ee'} emissiveIntensity={0.7} />
      </mesh>
      <mesh position={[0,-0.3,0.62]}>
        <boxGeometry args={[0.5,0.08,0.08]} />
        <meshStandardMaterial color={'#34d399'} />
      </mesh>
    </group>
  );
}

export default function ThreeAvatar() {
  return (
    <div className="h-64 w-full rounded-2xl overflow-hidden border border-white/10 bg-white/5">
      <Canvas camera={{ position: [2, 1.2, 2.5], fov: 55 }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[4,4,2]} intensity={0.8} />
        <AvatarHead />
        <OrbitControls enablePan={false} />
      </Canvas>
    </div>
  );
}

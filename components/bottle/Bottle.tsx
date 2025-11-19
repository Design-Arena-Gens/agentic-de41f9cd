/* eslint-disable react/no-unknown-property */
'use client';
import { Decal, useTexture } from '@react-three/drei';
import { useThree } from '@react-three/fiber';
import { useStore } from '@/store/useStore';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';

export function Bottle() {
  const group = useRef<THREE.Group>(null);
  const { labelTextureUrl } = useStore();
  const tex = useTexture(labelTextureUrl ?? '') as THREE.Texture | undefined;
  const { viewport } = useThree();

  useEffect(() => {
    if (tex) {
      tex.wrapS = tex.wrapT = THREE.ClampToEdgeWrapping;
      tex.anisotropy = 8;
      tex.needsUpdate = true;
    }
  }, [tex]);

  // Simple lathe profile for a lotion bottle with rounded shoulders
  const profile = useMemo(() => {
    const pts: THREE.Vector2[] = [];
    const h = 1.5;
    const rBase = 0.32;
    for (let i = 0; i <= 20; i++) {
      const t = i / 20;
      const y = t * h;
      let r = rBase;
      if (t < 0.15) r *= 0.95 + 0.05 * (t / 0.15);
      else if (t < 0.65) r *= 1.0 + 0.12 * Math.sin(((t - 0.15) / 0.5) * Math.PI * 0.5);
      else r *= 1.12 - 0.35 * ((t - 0.65) / 0.35);
      pts.push(new THREE.Vector2(r, y));
    }
    // Neck
    pts.push(new THREE.Vector2(0.14, 1.55));
    pts.push(new THREE.Vector2(0.14, 1.7));
    return pts;
  }, []);

  const bottleGeom = useMemo(() => new THREE.LatheGeometry(profile, 96), [profile]);
  const capGeom = useMemo(() => new THREE.CylinderGeometry(0.17, 0.17, 0.14, 48), []);
  const pumpGeom = useMemo(
    () => new THREE.TorusGeometry(0.08, 0.015, 16, 64, Math.PI * 0.7),
    []
  );

  return (
    <group ref={group} position={[0, 0.9, 0]} rotation={[0, Math.PI * 0.12, 0]}>
      {/* Bottle body */}
      <mesh geometry={bottleGeom} castShadow receiveShadow>
        <meshStandardMaterial
          color={'#f4f7ff'}
          metalness={0.15}
          roughness={0.18}
          envMapIntensity={1.2}
        />
        {/* Label projected onto front */}
        {tex && (
          <Decal
            position={[0, 0.9, 0.31]}
            rotation={[0, 0, 0]}
            scale={[0.45, 0.6, 1]}
            map={tex}
            depthTest
            depthWrite
          />
        )}
      </mesh>
      {/* Cap */}
      <mesh geometry={capGeom} position={[0, 1.82, 0]} castShadow>
        <meshStandardMaterial color={'#d9e6ff'} metalness={0.4} roughness={0.25} />
      </mesh>
      {/* Pump spout */}
      <mesh geometry={pumpGeom} position={[0.12, 1.88, 0]} rotation={[0, Math.PI * 0.2, Math.PI * 0.5]} castShadow>
        <meshStandardMaterial color={'#e7f2ff'} metalness={0.6} roughness={0.2} />
      </mesh>
    </group>
  );
}


/* eslint-disable react/no-unknown-property */
'use client';
import { useMemo } from 'react';
import { Color, MathUtils, Texture, Vector3 } from 'three';
import { useThree } from '@react-three/fiber';
import { Environment, Stars } from '@react-three/drei';

export function StarsMoon() {
  const { scene } = useThree();

  // Cool moonlight as main directional
  const lightDir = useMemo(() => new Vector3(-1, 1, 0.4).normalize(), []);

  return (
    <>
      <color attach="background" args={['#070b14']} />
      <fog attach="fog" args={['#070b14', 8, 22]} />
      <directionalLight
        position={[lightDir.x * 20, lightDir.y * 20, lightDir.z * 20]}
        color={new Color('#a7c9ff')}
        intensity={2.2}
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      {/* Subtle rim light */}
      <directionalLight position={[2.5, 1.6, 2.2]} color={'#9bc4ff'} intensity={0.6} />
      <hemisphereLight color={'#7ea3ff'} groundColor={'#0a0f1c'} intensity={0.25} />

      {/* Star field */}
      <Stars
        radius={120}
        depth={60}
        count={12000}
        factor={3}
        saturation={0}
        fade
        speed={0.2}
      />

      {/* Moon as emissive billboard */}
      <group position={[-8, 8, -12]}>
        <mesh>
          <circleGeometry args={[1.8, 64]} />
          <meshBasicMaterial color={'#dfeaff'} />
        </mesh>
        <mesh>
          <circleGeometry args={[2.6, 64]} />
          <meshBasicMaterial color={'#9bbcff'} transparent opacity={0.15} />
        </mesh>
        <mesh>
          <circleGeometry args={[3.3, 64]} />
          <meshBasicMaterial color={'#74a9ff'} transparent opacity={0.07} />
        </mesh>
      </group>

      {/* Simple environment tint */}
      <Environment preset="night" />
    </>
  );
}


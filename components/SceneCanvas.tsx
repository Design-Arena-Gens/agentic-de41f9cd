/* eslint-disable react/no-unknown-property */
'use client';

import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { ACESFilmicToneMapping, Color, PerspectiveCamera, sRGBEncoding, Vector2, WebGLRenderer } from 'three';
import { StarsMoon } from './StarsMoon';
import { Rock } from './rock/Rock';
import { Bottle } from './bottle/Bottle';
import { Liquid } from './liquid/Liquid';
import { Suspense, useEffect, useMemo } from 'react';
import { useStore } from '@/store/useStore';

type Props = {
  onRenderStart?: () => void;
  onRenderEnd?: () => void;
};

function ExporterBridge({ onRenderStart, onRenderEnd }: Props) {
  const { gl, scene, camera, size, set } = useThree();
  const { setExporter } = useStore();

  useEffect(() => {
    const renderer = gl as WebGLRenderer;
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    renderer.outputColorSpace = sRGBEncoding;
    renderer.setClearColor(new Color('#070b14'), 1);
  }, [gl]);

  useEffect(() => {
    const exporter = async (width: number, height: number) => {
      onRenderStart?.();
      const renderer = gl as WebGLRenderer;
      const prevSize = new Vector2();
      renderer.getSize(prevSize);
      const prevPixelRatio = renderer.getPixelRatio();

      const cam = camera as PerspectiveCamera;
      const prevAspect = cam.aspect;
      const prevW = prevSize.x;
      const prevH = prevSize.y;

      try {
        renderer.setPixelRatio(1);
        renderer.setSize(width, height, false);
        cam.aspect = width / height;
        cam.updateProjectionMatrix();
        renderer.render(scene, camera);
        const canvas = renderer.domElement;
        return await new Promise<Blob>((resolve) => canvas.toBlob((b) => resolve(b!), 'image/png'));
      } finally {
        renderer.setSize(prevW, prevH, false);
        renderer.setPixelRatio(prevPixelRatio);
        cam.aspect = prevAspect;
        cam.updateProjectionMatrix();
        onRenderEnd?.();
      }
    };
    setExporter(exporter);
    return () => setExporter(null);
  }, [gl, scene, camera, size, setExporter, onRenderStart, onRenderEnd]);

  return null;
}

function Scene() {
  useFrame(() => {});
  return (
    <>
      <StarsMoon />
      <Suspense fallback={null}>
        <Rock />
        <Bottle />
        <Liquid />
      </Suspense>
    </>
  );
}

export default function SceneCanvas(props: Props) {
  const dpr = useMemo(() => Math.min(2, typeof window !== 'undefined' ? window.devicePixelRatio : 1), []);
  return (
    <Canvas
      dpr={dpr}
      gl={{ antialias: true, preserveDrawingBuffer: true }}
      camera={{ fov: 39, position: [0.7, 1.3, 3.1] }}
    >
      <ExporterBridge {...props} />
      <Scene />
    </Canvas>
  );
}


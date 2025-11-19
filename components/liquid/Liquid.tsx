/* eslint-disable react/no-unknown-property */
'use client';
import { shaderMaterial } from '@react-three/drei';
import { extend, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';

const LiquidMat = shaderMaterial(
  { uTime: 0, uGlow: new THREE.Color('#bfe5ff') },
  /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  uniform float uTime;
  void main(){
    vUv = uv;
    vec4 wPos = modelMatrix * vec4(position, 1.0);
    vWorld = wPos.xyz;
    gl_Position = projectionMatrix * viewMatrix * wPos;
  }
`,
  /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorld;
  uniform vec3 uGlow;
  uniform float uTime;

  // Simple 2D noise
  float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1,311.7)))*43758.5453); }
  float noise(in vec2 p){
    vec2 i = floor(p);
    vec2 f = fract(p);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    vec2 u = f*f*(3.0-2.0*f);
    return mix(a, b, u.x) + (c - a)*u.y*(1.0 - u.x) + (d - b)*u.x*u.y;
  }

  void main(){
    // Flowing streaks
    float t = uTime * 0.6;
    float streaks = smoothstep(0.4, 0.9, sin((vUv.y * 30.0 - t*10.0) + noise(vUv*8.0 + t))*0.5+0.5);
    float edge = smoothstep(0.0, 0.08, vUv.x) * smoothstep(1.0, 0.92, vUv.x);
    float alpha = 0.85 * edge;
    vec3 col = mix(vec3(0.86,0.93,1.0), uGlow, 0.35 + 0.4 * streaks);
    gl_FragColor = vec4(col, alpha);
  }
`
);
extend({ LiquidMat });

const SprayMat = shaderMaterial(
  { uTime: 0, uTint: new THREE.Color('#d9efff') },
  /* glsl */ `
  attribute float aStart;
  attribute float aSeed;
  varying float vAlpha;
  uniform float uTime;
  void main(){
    float life = fract(uTime * 0.7 + aSeed);
    float speed = mix(1.2, 2.8, aSeed);
    vec3 pos = position;
    pos += vec3(
      (aSeed - 0.5) * 0.05 * life,
      life * speed * 0.06,
      (0.5 - aSeed) * 0.05 * life
    );
    vAlpha = 1.0 - smoothstep(0.6, 1.0, life);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
    gl_PointSize = 2.0 * (1.0 / - (modelViewMatrix * vec4(pos,1.0)).z);
  }
`,
  /* glsl */ `
  uniform vec3 uTint;
  varying float vAlpha;
  void main(){
    float r = length(gl_PointCoord - 0.5);
    float alpha = smoothstep(0.5, 0.0, r) * vAlpha * 0.85;
    gl_FragColor = vec4(uTint, alpha);
  }
`
);
extend({ SprayMat });

export function Liquid() {
  // Main flow curve from pump to rock
  const start = new THREE.Vector3(0.16, 1.88, 0.0);
  const mid1 = new THREE.Vector3(0.3, 1.7, 0.15);
  const mid2 = new THREE.Vector3(0.15, 1.1, 0.3);
  const end = new THREE.Vector3(0.02, 0.4, 0.45);
  const curve = useMemo(() => new THREE.CubicBezierCurve3(start, mid1, mid2, end), []);
  const tubularSegments = 240;
  const radius = 0.05;
  const flowGeom = useMemo(() => new THREE.TubeGeometry(curve, tubularSegments, radius, 32, false), [curve]);

  const liqRef = useRef<any>(null);
  useFrame((_, dt) => {
    if (liqRef.current) liqRef.current.uTime += dt;
    if (sprayRef.current) sprayRef.current.uTime += dt;
    if (mistRef.current) mistRef.current.uTime += dt;
  });

  // Spray particles near nozzle
  const sprayCount = 1200;
  const sprayGeom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const positions = new Float32Array(sprayCount * 3);
    const aSeed = new Float32Array(sprayCount);
    for (let i = 0; i < sprayCount; i++) {
      positions[i * 3 + 0] = start.x + 0.02 * (Math.random() - 0.5);
      positions[i * 3 + 1] = start.y + 0.02 * (Math.random() - 0.5);
      positions[i * 3 + 2] = start.z + 0.02 * (Math.random() - 0.5);
      aSeed[i] = Math.random();
    }
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 1));
    return g;
  }, []);

  // Mist along the waterfall
  const mistCount = 2000;
  const mistGeom = useMemo(() => {
    const g = new THREE.BufferGeometry();
    const positions = new Float32Array(mistCount * 3);
    const aSeed = new Float32Array(mistCount);
    for (let i = 0; i < mistCount; i++) {
      const t = Math.random();
      const p = curve.getPoint(t);
      positions[i * 3 + 0] = p.x + (Math.random() - 0.5) * 0.25;
      positions[i * 3 + 1] = p.y + (Math.random() - 0.5) * 0.35;
      positions[i * 3 + 2] = p.z + (Math.random() - 0.5) * 0.25;
      aSeed[i] = Math.random();
    }
    g.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    g.setAttribute('aSeed', new THREE.BufferAttribute(aSeed, 1));
    return g;
  }, [curve]);

  const sprayRef = useRef<any>(null);
  const mistRef = useRef<any>(null);

  return (
    <group>
      <mesh geometry={flowGeom} castShadow>
        {/* @ts-ignore */}
        <liquidMat ref={liqRef} transparent />
      </mesh>
      <points geometry={sprayGeom} position={[0, 0, 0]}>
        {/* @ts-ignore */}
        <sprayMat ref={sprayRef} transparent />
      </points>
      <points geometry={mistGeom}>
        {/* @ts-ignore */}
        <sprayMat ref={mistRef} transparent />
      </points>
    </group>
  );
}


"use client";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import * as THREE from "three";
import { Suspense, useEffect, useMemo, useRef } from "react";
import { lateralGAt, speedKphAt } from "@vantage/domain";
import { base } from "../data";
import { live, state, useStore } from "../store";
import type { Data } from "../data";

const U = 1 / 40;
// Palette: Carbon #07090A, Race White #F3F3EF, Signal Red #FF2B2B, Telemetry Lime #B6FF3B, Titanium #7E878A, Electric Blue #267BFF.
const WAYPOINTS_M: [number, number][] = [[0, 0], [0, 120], [10, 220], [50, 250], [90, 230], [110, 180], [90, 40], [40, -20]];
const curve = new THREE.CatmullRomCurve3(WAYPOINTS_M.map(([x, z]) => new THREE.Vector3(x * U, 0, z * U)), true, "catmullrom", 0.4);

function Track() {
  const geo = useMemo(() => new THREE.TubeGeometry(curve, 160, 0.035, 8, true), []);
  return <mesh geometry={geo} rotation={[0, 0, 0]}><meshStandardMaterial color="#2b2f33" roughness={0.75} metalness={0.2} /></mesh>;
}

function trackProgress(t: number) { return Math.max(0, Math.min(0.999, t / 8)); }

function Car() {
  const gltf = useLoader(GLTFLoader, `${base}/models/car.glb`);
  const scene = useMemo(() => gltf.scene.clone(true), [gltf]);
  const ref = useRef<THREE.Group>(null);
  const tmp = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    if (!ref.current) return;
    const p = trackProgress(state.t), pos = curve.getPointAt(p), tangent = curve.getTangentAt(p);
    ref.current.position.copy(pos);
    ref.current.position.y += 0.04;
    tmp.copy(pos).add(tangent);
    ref.current.lookAt(tmp);
    const lat = lateralGAt(state.t);
    ref.current.rotation.z = -Math.sign(tangent.x) * Math.min(0.15, lat * 0.05);
  });
  return <group ref={ref} scale={U}><primitive object={scene} /></group>;
}

function Rig() {
  const { camera } = useThree(), want = useMemo(() => new THREE.Vector3(), []), tgt = useMemo(() => new THREE.Vector3(), []);
  useFrame(() => {
    const s = state;
    const p = trackProgress(s.introDone ? s.t : live.launch * 1), pos = curve.getPointAt(p), tangent = curve.getTangentAt(p);
    const behind = tangent.clone().multiplyScalar(-0.22);
    want.copy(pos).add(behind).add(new THREE.Vector3(0, 0.1, 0));
    tgt.copy(pos).add(tangent.clone().multiplyScalar(0.15)).add(new THREE.Vector3(0, 0.03, 0));
    camera.position.copy(want); (camera as THREE.PerspectiveCamera).lookAt(tgt);
    const speed = speedKphAt(s.introDone ? s.t : 0);
    (camera as THREE.PerspectiveCamera).fov = 42 + Math.min(20, speed / 14);
    (camera as THREE.PerspectiveCamera).updateProjectionMatrix();
  });
  return null;
}

function Lifecycle() {
  const { setFrameloop, gl } = useThree();
  useEffect(() => {
    const vis = () => setFrameloop(document.hidden ? "never" : "always");
    const lost = (e: Event) => e.preventDefault();
    document.addEventListener("visibilitychange", vis); gl.domElement.addEventListener("webglcontextlost", lost);
    return () => { document.removeEventListener("visibilitychange", vis); gl.domElement.removeEventListener("webglcontextlost", lost); };
  }, [setFrameloop, gl]);
  return null;
}

declare global { interface Window { __vantageData?: Data; __vantageStats?: () => unknown } }
function Stats() {
  const gl = useThree((s) => s.gl);
  useEffect(() => { window.__vantageStats = () => ({ calls: gl.info.render.calls, triangles: gl.info.render.triangles, geometries: gl.info.memory.geometries, textures: gl.info.memory.textures }); }, [gl]);
  return null;
}

export default function Scene({ data }: { data: Data }) {
  useStore();
  window.__vantageData = data;
  return (
    <Canvas className="stage" data-testid="stage" dpr={[1, 1.5]} camera={{ fov: 50, near: 0.02, far: 8, position: [0, 0.08, -0.16] }} gl={{ antialias: false }} onCreated={({ gl }) => gl.setClearColor("#07090A")}>
      <ambientLight intensity={1.1} color="#a7afb2" /><directionalLight position={[0.3, 0.5, 0.2]} intensity={1.6} color="#F3F3EF" /><pointLight position={[-0.2, 0.2, -0.1]} intensity={0.8} color="#267BFF" />
      <Rig /><Track /><Suspense fallback={null}><Car /></Suspense><Lifecycle /><Stats />
    </Canvas>
  );
}

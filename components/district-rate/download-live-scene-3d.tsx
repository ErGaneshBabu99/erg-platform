"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Html, OrbitControls } from "@react-three/drei";
import * as THREE from "three";

const POLL_MS = 60000;
const IDLE_BEFORE_BREAK_MS = 20000; // real trigger; bubble text still says "5 min"
const BREAK_DURATION_MS = 10000;
const CLIMB_MS = 3200;
const HIT_GAP_MS = 450;
const BUBBLE_MS = 1400;

type Phase = "building" | "delivering" | "break" | "checkin" | "reporting";

interface BubbleState {
  who: "engineer" | "worker";
  text: string;
  key: number;
}

type Ref<T> = { current: T };

/* ---------- procedural concrete texture (client-only, zero network) ---------- */

function useConcreteTexture() {
  return useMemo(() => {
    if (typeof document === "undefined") return null;
    const canvas = document.createElement("canvas");
    canvas.width = 256;
    canvas.height = 256;
    const ctx = canvas.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = "#8a94a0";
    ctx.fillRect(0, 0, 256, 256);

    // Subtle aggregate & trowel variation
    for (let i = 0; i < 2400; i++) {
      const x = Math.random() * 256;
      const y = Math.random() * 256;
      const v = 115 + Math.floor(Math.random() * 55);
      ctx.fillStyle = `rgba(${v}, ${v + 4}, ${v + 8}, 0.28)`;
      ctx.fillRect(x, y, 2, 2);
    }

    // Subtle formwork joint lines
    ctx.strokeStyle = "rgba(45, 55, 72, 0.22)";
    ctx.lineWidth = 1;
    for (let p = 64; p < 256; p += 64) {
      ctx.beginPath();
      ctx.moveTo(0, p);
      ctx.lineTo(256, p);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(p, 0);
      ctx.lineTo(p, 256);
      ctx.stroke();
    }

    const tex = new THREE.CanvasTexture(canvas);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(3, 3);
    return tex;
  }, []);
}

/* ---------- realistic site geometry ---------- */

function SiteGround({ concreteTex }: { concreteTex: THREE.CanvasTexture | null }) {
  return (
    <group position={[0, -0.04, 0]}>
      {/* Main compacted site pad receiving directional shadows */}
      <mesh receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[7.4, 0.08, 4.2]} />
        <meshStandardMaterial
          map={concreteTex}
          color="#64748b"
          roughness={0.92}
          metalness={0.05}
        />
      </mesh>
      {/* Safety hazard curb */}
      <mesh receiveShadow position={[0, 0.05, 2.04]}>
        <boxGeometry args={[7.4, 0.05, 0.12]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.6} />
      </mesh>
    </group>
  );
}

function Ladder({ baseY = 0.55, topY = 3.35, rungs = 8 }: { baseY?: number; topY?: number; rungs?: number }) {
  const height = topY - baseY;
  const spacing = height / (rungs + 1);
  return (
    <group position={[0, 0, 0.9]}>
      {/* Galvanized steel side rails */}
      <mesh castShadow receiveShadow position={[-0.28, baseY + height / 2, 0]}>
        <cylinderGeometry args={[0.032, 0.032, height, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.32} />
      </mesh>
      <mesh castShadow receiveShadow position={[0.28, baseY + height / 2, 0]}>
        <cylinderGeometry args={[0.032, 0.032, height, 8]} />
        <meshStandardMaterial color="#cbd5e1" metalness={0.75} roughness={0.32} />
      </mesh>
      {/* Safety yellow rungs */}
      {Array.from({ length: rungs }).map((_, i) => (
        <mesh key={i} castShadow position={[0, baseY + spacing * (i + 1), 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.024, 0.024, 0.56, 8]} />
          <meshStandardMaterial color="#eab308" metalness={0.35} roughness={0.45} />
        </mesh>
      ))}
    </group>
  );
}

function useWallSignTexture(
  title: string,
  subtitle?: string[],
  bg = "#0f172a",
  border = "#f59e0b",
  titleColor = "#fde047"
) {
  return useMemo(() => {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = subtitle ? 320 : 128;
    const ctx = c.getContext("2d");
    if (!ctx) return null;

    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = border;
    ctx.lineWidth = 8;
    ctx.strokeRect(6, 6, c.width - 12, c.height - 12);

    ctx.fillStyle = titleColor;
    ctx.font = "900 42px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(title, c.width / 2, subtitle ? 56 : 78);

    if (subtitle) {
      ctx.fillStyle = "#cbd5e1";
      ctx.fillRect(24, 74, c.width - 48, 3);
      ctx.textAlign = "left";
      ctx.font = "600 28px system-ui, -apple-system, sans-serif";
      subtitle.forEach((line, idx) => {
        ctx.fillStyle = line.startsWith("✓") ? "#34d399" : "#f8fafc";
        ctx.fillText(line, 32, 126 + idx * 54);
      });
    }

    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    return t;
  }, [title, bg, border, titleColor]);
}

function WorkerRoom({ concreteTex }: { concreteTex: THREE.CanvasTexture | null }) {
  const cabinSignTex = useWallSignTexture("WORKER CABIN", undefined, "#1e293b", "#f97316", "#fed7aa");
  return (
    <group position={[-2.1, 0, 0]}>
      {/* Reinforced concrete plinth */}
      <mesh castShadow receiveShadow position={[0, 0.16, 0]}>
        <boxGeometry args={[1.68, 0.32, 1.68]} />
        <meshStandardMaterial map={concreteTex} color="#94a3b8" roughness={0.88} metalness={0.05} />
      </mesh>
      {/* Concrete shear wall */}
      <mesh castShadow receiveShadow position={[0, 1.05, -0.76]}>
        <boxGeometry args={[1.68, 1.8, 0.14]} />
        <meshStandardMaterial map={concreteTex} color="#cbd5e1" roughness={0.85} metalness={0.05} />
      </mesh>
      {/* WORKER CABIN front fascia sign + back wall sign */}
      {cabinSignTex && (
        <>
          <mesh position={[0, 1.82, -0.68]}>
            <planeGeometry args={[1.56, 0.38]} />
            <meshBasicMaterial map={cabinSignTex} toneMapped={false} />
          </mesh>
          <mesh position={[0, 1.72, 0.78]}>
            <planeGeometry args={[1.42, 0.34]} />
            <meshBasicMaterial map={cabinSignTex} toneMapped={false} />
          </mesh>
        </>
      )}
      {/* Timber & steel workbench */}
      <mesh castShadow receiveShadow position={[0, 0.56, 0.2]}>
        <boxGeometry args={[0.96, 0.08, 0.46]} />
        <meshStandardMaterial color="#b45309" roughness={0.72} />
      </mesh>
      <mesh castShadow position={[-0.4, 0.42, 0.2]}>
        <boxGeometry args={[0.06, 0.24, 0.4]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
      </mesh>
      <mesh castShadow position={[0.4, 0.42, 0.2]}>
        <boxGeometry args={[0.06, 0.24, 0.4]} />
        <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Stacked cement bags */}
      <mesh castShadow receiveShadow position={[-0.52, 0.39, -0.35]}>
        <boxGeometry args={[0.36, 0.12, 0.26]} />
        <meshStandardMaterial color="#d6d3d1" roughness={0.95} />
      </mesh>
      <mesh castShadow receiveShadow position={[-0.5, 0.51, -0.35]} rotation={[0, 0.12, 0]}>
        <boxGeometry args={[0.35, 0.12, 0.25]} />
        <meshStandardMaterial color="#e7e5e4" roughness={0.95} />
      </mesh>
    </group>
  );
}

function EngineerCabin({ concreteTex }: { concreteTex: THREE.CanvasTexture | null }) {
  const cabinSignTex = useWallSignTexture("ENGINEER CABIN", undefined, "#0f172a", "#38bdf8", "#facc15");
  const todoTex = useWallSignTexture(
    "TO-DO LIST",
    ["✓ 77 District Rates", "✓ Norms 2083 PDF", "☐ BOQ & Site QA", "☐ Live Stats Sync"],
    "#ffffff",
    "#1e3a8a",
    "#1e3a8a"
  );

  return (
    <group position={[2.1, 1.5, 0]}>
      {/* Elevated steel support columns */}
      <mesh castShadow position={[-0.78, -0.75, 0.65]}>
        <boxGeometry args={[0.1, 1.5, 0.1]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[0.78, -0.75, 0.65]}>
        <boxGeometry args={[0.1, 1.5, 0.1]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[-0.78, -0.75, -0.65]}>
        <boxGeometry args={[0.1, 1.5, 0.1]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
      </mesh>
      <mesh castShadow position={[0.78, -0.75, -0.65]}>
        <boxGeometry args={[0.1, 1.5, 0.1]} />
        <meshStandardMaterial color="#334155" metalness={0.7} roughness={0.35} />
      </mesh>

      {/* Concrete deck slab */}
      <mesh castShadow receiveShadow position={[0, 0.15, 0]}>
        <boxGeometry args={[1.98, 0.28, 1.76]} />
        <meshStandardMaterial map={concreteTex} color="#94a3b8" roughness={0.86} metalness={0.08} />
      </mesh>
      {/* Insulated site office back wall */}
      <mesh castShadow receiveShadow position={[0, 1.0, -0.78]}>
        <boxGeometry args={[1.98, 1.72, 0.1]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.7} metalness={0.1} />
      </mesh>
      {/* ENGINEER CABIN front roof fascia plaque + back wall plaque */}
      {cabinSignTex && (
        <>
          <mesh position={[0, 1.94, 0.86]}>
            <planeGeometry args={[1.65, 0.36]} />
            <meshBasicMaterial map={cabinSignTex} toneMapped={false} />
          </mesh>
          <mesh position={[0, 1.68, -0.72]}>
            <planeGeometry args={[1.46, 0.32]} />
            <meshBasicMaterial map={cabinSignTex} toneMapped={false} />
          </mesh>
        </>
      )}
      {/* TO-DO LIST whiteboard behind engineer (shifted right so engineer doesn't block it) */}
      {todoTex && (
        <mesh position={[0.42, 1.1, -0.72]}>
          <planeGeometry args={[0.96, 0.62]} />
          <meshBasicMaterial map={todoTex} toneMapped={false} />
        </mesh>
      )}
      {/* Glass window panel */}
      <mesh position={[-0.48, 1.1, -0.72]}>
        <boxGeometry args={[0.74, 0.56, 0.03]} />
        <meshStandardMaterial color="#38bdf8" transparent opacity={0.45} roughness={0.12} metalness={0.3} />
      </mesh>
      {/* Corrugated steel roof */}
      <mesh castShadow receiveShadow position={[0, 1.94, -0.15]} rotation={[0.04, 0, 0]}>
        <boxGeometry args={[2.12, 0.09, 1.98]} />
        <meshStandardMaterial color="#1e3a5f" metalness={0.5} roughness={0.4} />
      </mesh>

      {/* Office Chair behind/under Engineer (engineer sits at cabin local x=-0.38, z=0.08) */}
      <group position={[-0.38, 0.29, 0.04]}>
        <mesh castShadow position={[0, 0.14, 0]}>
          <cylinderGeometry args={[0.03, 0.03, 0.26, 8]} />
          <meshStandardMaterial color="#1e293b" metalness={0.7} />
        </mesh>
        <mesh castShadow position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.18, 0.18, 0.03, 10]} />
          <meshStandardMaterial color="#0f172a" roughness={0.6} />
        </mesh>
        <mesh castShadow position={[0, 0.28, 0]}>
          <boxGeometry args={[0.34, 0.05, 0.32]} />
          <meshStandardMaterial color="#1e3a8a" roughness={0.65} />
        </mesh>
        <mesh castShadow position={[0, 0.5, -0.15]}>
          <boxGeometry args={[0.32, 0.4, 0.05]} />
          <meshStandardMaterial color="#1e3a8a" roughness={0.65} />
        </mesh>
      </group>

      {/* Engineer's Desk / Table in front of the Engineer */}
      <group position={[-0.34, 0.29, 0.54]}>
        {/* Table top */}
        <mesh castShadow receiveShadow position={[0, 0.44, 0]}>
          <boxGeometry args={[0.96, 0.06, 0.48]} />
          <meshStandardMaterial color="#92400e" roughness={0.58} />
        </mesh>
        {/* Table legs */}
        <mesh castShadow position={[-0.42, 0.22, -0.18]}>
          <boxGeometry args={[0.05, 0.44, 0.05]} />
          <meshStandardMaterial color="#334155" metalness={0.6} />
        </mesh>
        <mesh castShadow position={[0.42, 0.22, -0.18]}>
          <boxGeometry args={[0.05, 0.44, 0.05]} />
          <meshStandardMaterial color="#334155" metalness={0.6} />
        </mesh>
        <mesh castShadow position={[-0.42, 0.22, 0.18]}>
          <boxGeometry args={[0.05, 0.44, 0.05]} />
          <meshStandardMaterial color="#334155" metalness={0.6} />
        </mesh>
        <mesh castShadow position={[0.42, 0.22, 0.18]}>
          <boxGeometry args={[0.05, 0.44, 0.05]} />
          <meshStandardMaterial color="#334155" metalness={0.6} />
        </mesh>
        {/* Open Laptop */}
        <group position={[-0.08, 0.48, 0.02]}>
          {/* Laptop base/keyboard */}
          <mesh castShadow position={[0, 0, 0]}>
            <boxGeometry args={[0.34, 0.022, 0.22]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.6} roughness={0.35} />
          </mesh>
          {/* Laptop screen angled toward engineer */}
          <group position={[0, 0.11, 0.11]} rotation={[-0.3, 0, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.34, 0.22, 0.018]} />
              <meshStandardMaterial color="#94a3b8" metalness={0.6} roughness={0.35} />
            </mesh>
            <mesh position={[0, 0, -0.011]}>
              <planeGeometry args={[0.3, 0.18]} />
              <meshBasicMaterial color="#38bdf8" />
            </mesh>
          </group>
        </group>
        {/* Mouse + Mousepad */}
        <mesh position={[0.24, 0.475, 0.02]}>
          <boxGeometry args={[0.16, 0.008, 0.18]} />
          <meshStandardMaterial color="#0f172a" roughness={0.8} />
        </mesh>
        <mesh castShadow position={[0.24, 0.49, 0.02]}>
          <boxGeometry args={[0.055, 0.025, 0.09]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

/** Mini tower crane that slews smoothly when downloads arrive */
function SiteCrane({ active }: { active: boolean }) {
  const jibRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!jibRef.current) return;
    const t = clock.elapsedTime;
    const targetRot = active ? Math.sin(t * 2.2) * 0.45 : Math.sin(t * 0.35) * 0.12;
    jibRef.current.rotation.y = THREE.MathUtils.lerp(jibRef.current.rotation.y, targetRot, 0.05);
  });

  return (
    <group position={[-2.95, 0, -1.1]}>
      {/* Concrete crane base */}
      <mesh castShadow receiveShadow position={[0, 0.15, 0]}>
        <boxGeometry args={[0.65, 0.3, 0.65]} />
        <meshStandardMaterial color="#64748b" roughness={0.9} />
      </mesh>
      {/* Yellow steel mast */}
      <mesh castShadow position={[0, 2.05, 0]}>
        <boxGeometry args={[0.2, 3.6, 0.2]} />
        <meshStandardMaterial color="#f59e0b" metalness={0.45} roughness={0.38} />
      </mesh>
      {/* Rotating jib + counterweight */}
      <group ref={jibRef} position={[0, 3.85, 0]}>
        <mesh castShadow position={[0.65, 0, 0]}>
          <boxGeometry args={[2.1, 0.14, 0.14]} />
          <meshStandardMaterial color="#fbbf24" metalness={0.45} roughness={0.35} />
        </mesh>
        <mesh castShadow position={[-0.45, 0.04, 0]}>
          <boxGeometry args={[0.45, 0.24, 0.26]} />
          <meshStandardMaterial color="#1e293b" roughness={0.7} />
        </mesh>
        {/* Hoist cable & hook */}
        <mesh position={[1.35, -0.42, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 0.82, 6]} />
          <meshStandardMaterial color="#0f172a" metalness={0.8} />
        </mesh>
        <mesh castShadow position={[1.35, -0.84, 0]}>
          <boxGeometry args={[0.14, 0.1, 0.14]} />
          <meshStandardMaterial color="#ea580c" metalness={0.5} roughness={0.4} />
        </mesh>
      </group>
    </group>
  );
}

/** Crisp high-DPI LED scoreboard texture so the download count is always large & sharp in 3D */
function useScoreboardTexture(value: number) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const texRef = useRef<THREE.CanvasTexture | null>(null);

  const tex = useMemo(() => {
    if (typeof document === "undefined") return null;
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 360;
    canvasRef.current = c;
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 4;
    texRef.current = t;
    return t;
  }, []);

  useEffect(() => {
    const c = canvasRef.current;
    const t = texRef.current;
    if (!c || !t) return;
    const ctx = c.getContext("2d");
    if (!ctx) return;

    // Deep navy LED screen background
    ctx.fillStyle = "#081426";
    ctx.fillRect(0, 0, c.width, c.height);

    // Bright amber frame border
    ctx.strokeStyle = "#f59e0b";
    ctx.lineWidth = 12;
    ctx.strokeRect(10, 10, c.width - 20, c.height - 20);

    // Top label
    ctx.fillStyle = "#93c5fd";
    ctx.font = "900 50px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("LIVE DOWNLOADS", c.width / 2, 92);

    // Green live dot
    ctx.fillStyle = "#34d399";
    ctx.beginPath();
    ctx.arc(135, 240, 24, 0, Math.PI * 2);
    ctx.fill();

    // Big crisp amber number
    ctx.fillStyle = "#fde047";
    ctx.font = "900 165px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(value.toLocaleString(), c.width / 2 + 28, 290);

    t.needsUpdate = true;
  }, [value]);

  return tex;
}

/** The large scoreboard + mechanical switch box the worker climbs up to and flips */
function NumberBoard({ value, shake }: { value: number; shake: boolean }) {
  const ref = useRef<THREE.Group>(null);
  const leverRef = useRef<THREE.Group>(null);
  const pulseRef = useRef(0);
  const prevValRef = useRef(value);
  const boardTex = useScoreboardTexture(value);

  useEffect(() => {
    if (value !== prevValRef.current) {
      prevValRef.current = value;
      pulseRef.current = 1;
    }
  }, [value]);

  useFrame(({ clock }, delta) => {
    if (!ref.current) return;
    ref.current.position.x = 0.72 + (shake ? Math.sin(clock.elapsedTime * 35) * 0.03 : 0);
    if (leverRef.current) {
      const targetRot = shake ? Math.sin(clock.elapsedTime * 18) * 0.75 - 0.35 : 0.45;
      leverRef.current.rotation.x = THREE.MathUtils.lerp(leverRef.current.rotation.x, targetRot, 0.25);
    }
    if (pulseRef.current > 0) {
      pulseRef.current = Math.max(0, pulseRef.current - delta * 2.2);
      const s = 1 + Math.sin(pulseRef.current * Math.PI) * 0.1;
      ref.current.scale.set(s, s, s);
    } else {
      ref.current.scale.set(1, 1, 1);
    }
  });

  return (
    <group ref={ref} position={[0.72, 3.65, 0.9]}>
      {/* Steel mounting bracket */}
      <mesh castShadow position={[0, 0, -0.06]}>
        <boxGeometry args={[2.52, 0.98, 0.05]} />
        <meshStandardMaterial color="#64748b" metalness={0.65} roughness={0.3} />
      </mesh>
      <mesh castShadow>
        <boxGeometry args={[2.42, 0.9, 0.08]} />
        <meshStandardMaterial color="#0f172a" roughness={0.35} metalness={0.2} />
      </mesh>
      {/* Crisp glowing 3D LED display face */}
      {boardTex && (
        <mesh position={[0, 0, 0.045]}>
          <planeGeometry args={[2.32, 0.82]} />
          <meshBasicMaterial map={boardTex} toneMapped={false} />
        </mesh>
      )}
      {/* Mechanical Number-Box Switch Panel on the left side for Worker to flip */}
      <group position={[-1.34, -0.06, 0.04]}>
        <mesh castShadow>
          <boxGeometry args={[0.24, 0.38, 0.14]} />
          <meshStandardMaterial color="#334155" metalness={0.6} roughness={0.35} />
        </mesh>
        {/* Indicator light */}
        <mesh position={[0, 0.11, 0.075]}>
          <sphereGeometry args={[0.032, 10, 10]} />
          <meshBasicMaterial color={shake ? "#22c55e" : "#f59e0b"} />
        </mesh>
        {/* Lever handle */}
        <group ref={leverRef} position={[0, -0.02, 0.07]}>
          <mesh castShadow position={[0, 0.08, 0.05]}>
            <cylinderGeometry args={[0.018, 0.018, 0.18, 8]} />
            <meshStandardMaterial color="#cbd5e1" metalness={0.8} />
          </mesh>
          <mesh castShadow position={[0, 0.17, 0.05]}>
            <sphereGeometry args={[0.038, 10, 10]} />
            <meshStandardMaterial color="#ef4444" roughness={0.3} />
          </mesh>
        </group>
      </group>
    </group>
  );
}

/* ---------- detailed characters ---------- */

function HandWithFingers({ position, side = 1 }: { position: [number, number, number]; side?: 1 | -1 }) {
  return (
    <group position={position}>
      {/* Palm */}
      <mesh castShadow>
        <boxGeometry args={[0.055, 0.05, 0.04]} />
        <meshStandardMaterial color="#f1c29b" roughness={0.55} />
      </mesh>
      {/* 4 distinct fingers */}
      {[-0.018, -0.006, 0.006, 0.018].map((ox, i) => (
        <mesh key={i} castShadow position={[ox, -0.038, 0.006]}>
          <cylinderGeometry args={[0.006, 0.005, 0.038, 6]} />
          <meshStandardMaterial color="#f1c29b" roughness={0.55} />
        </mesh>
      ))}
      {/* Thumb */}
      <mesh castShadow position={[-0.032 * side, -0.015, 0.018]} rotation={[0, 0, 0.55 * side]}>
        <cylinderGeometry args={[0.007, 0.006, 0.032, 6]} />
        <meshStandardMaterial color="#f1c29b" roughness={0.55} />
      </mesh>
    </group>
  );
}

function Person({
  hatColor,
  shirtColor,
  vestColor,
  standing,
  isEngineer = false,
  reachingRight = false,
  onClick,
}: {
  hatColor: string;
  shirtColor: string;
  vestColor: string;
  standing: boolean;
  isEngineer?: boolean;
  reachingRight?: boolean;
  onClick?: (e: any) => void;
}) {
  const scaleY = standing ? 1 : 0.92;
  return (
    <group scale={[1, scaleY, 1]} onClick={onClick}>
      {/* Hitbox */}
      <mesh position={[0, 0.55, 0]} onClick={onClick}>
        <boxGeometry args={[0.65, 1.35, 0.65]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
      {/* Left & right boots + trousers */}
      <mesh castShadow position={[-0.07, 0.2, 0]}>
        <cylinderGeometry args={[0.055, 0.065, 0.4, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.85} />
      </mesh>
      <mesh castShadow position={[0.07, 0.2, 0]}>
        <cylinderGeometry args={[0.055, 0.065, 0.4, 8]} />
        <meshStandardMaterial color="#1e293b" roughness={0.85} />
      </mesh>
      {/* Torso shirt */}
      <mesh castShadow position={[0, 0.55, 0]}>
        <cylinderGeometry args={[0.145, 0.155, 0.42, 10]} />
        <meshStandardMaterial color={shirtColor} roughness={0.7} />
      </mesh>
      {/* High-visibility safety vest + reflective stripe */}
      <mesh castShadow position={[0, 0.55, 0.01]}>
        <cylinderGeometry args={[0.154, 0.164, 0.32, 10]} />
        <meshStandardMaterial color={vestColor} roughness={0.45} />
      </mesh>
      <mesh position={[0, 0.52, 0.012]}>
        <cylinderGeometry args={[0.16, 0.165, 0.045, 10]} />
        <meshStandardMaterial color="#f8fafc" emissive="#e2e8f0" emissiveIntensity={0.25} roughness={0.3} />
      </mesh>
      {/* Left Arm + Hand with fingers */}
      <group position={[-0.19, 0.68, 0]} rotation={[0, 0, 0.14]}>
        <mesh castShadow position={[0, -0.14, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.3, 8]} />
          <meshStandardMaterial color={shirtColor} roughness={0.7} />
        </mesh>
        <HandWithFingers position={[0, -0.31, 0]} side={-1} />
      </group>
      {/* Right Arm + Hand with fingers (reaches up/right when switching number box) */}
      <group
        position={[0.19, 0.68, 0]}
        rotation={reachingRight ? [-0.65, 0, 1.15] : [0, 0, -0.14]}
      >
        <mesh castShadow position={[0, -0.14, 0]}>
          <cylinderGeometry args={[0.04, 0.04, 0.3, 8]} />
          <meshStandardMaterial color={shirtColor} roughness={0.7} />
        </mesh>
        <HandWithFingers position={[0, -0.31, 0]} side={1} />
      </group>
      {/* Civil Engineer rolled blueprint */}
      {isEngineer && (
        <group position={[-0.22, 0.46, 0.14]} rotation={[0.45, 0.2, 0.3]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.032, 0.032, 0.36, 10]} />
            <meshStandardMaterial color="#e0f2fe" roughness={0.5} />
          </mesh>
          <mesh position={[0, 0, 0]}>
            <cylinderGeometry args={[0.034, 0.034, 0.05, 10]} />
            <meshStandardMaterial color="#0284c7" roughness={0.4} />
          </mesh>
        </group>
      )}
      {/* Head + Facial Details (Eyes, Eyebrows, Nose, Ears, Mouth) */}
      <group position={[0, 0.87, 0]}>
        <mesh castShadow>
          <sphereGeometry args={[0.14, 16, 16]} />
          <meshStandardMaterial color="#f1c29b" roughness={0.55} />
        </mesh>
        {/* Ears */}
        <mesh castShadow position={[-0.138, 0, 0]}>
          <sphereGeometry args={[0.028, 8, 8]} />
          <meshStandardMaterial color="#e8b288" roughness={0.6} />
        </mesh>
        <mesh castShadow position={[0.138, 0, 0]}>
          <sphereGeometry args={[0.028, 8, 8]} />
          <meshStandardMaterial color="#e8b288" roughness={0.6} />
        </mesh>
        {/* Eyes (sclera + dark pupils) */}
        <mesh position={[-0.048, 0.025, 0.122]}>
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[-0.048, 0.025, 0.139]}>
          <sphereGeometry args={[0.011, 8, 8]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
        <mesh position={[0.048, 0.025, 0.122]}>
          <sphereGeometry args={[0.022, 10, 10]} />
          <meshBasicMaterial color="#ffffff" />
        </mesh>
        <mesh position={[0.048, 0.025, 0.139]}>
          <sphereGeometry args={[0.011, 8, 8]} />
          <meshBasicMaterial color="#0f172a" />
        </mesh>
        {/* Eyebrows */}
        <mesh position={[-0.048, 0.056, 0.128]} rotation={[0, 0, 0.08]}>
          <boxGeometry args={[0.038, 0.01, 0.01]} />
          <meshBasicMaterial color="#1e293b" />
        </mesh>
        <mesh position={[0.048, 0.056, 0.128]} rotation={[0, 0, -0.08]}>
          <boxGeometry args={[0.038, 0.01, 0.01]} />
          <meshBasicMaterial color="#1e293b" />
        </mesh>
        {/* Nose */}
        <mesh position={[0, -0.002, 0.142]}>
          <coneGeometry args={[0.018, 0.034, 6]} />
          <meshStandardMaterial color="#e0a97e" roughness={0.55} />
        </mesh>
        {/* Smile / Mouth */}
        <mesh position={[0, -0.048, 0.13]}>
          <boxGeometry args={[0.052, 0.014, 0.012]} />
          <meshBasicMaterial color="#9a3412" />
        </mesh>
      </group>
      {/* Safety hard-hat dome + brim */}
      <mesh castShadow position={[0, 0.97, 0]}>
        <sphereGeometry args={[0.16, 14, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
        <meshStandardMaterial color={hatColor} roughness={0.25} metalness={0.15} />
      </mesh>
      <mesh castShadow position={[0, 0.96, 0.06]}>
        <cylinderGeometry args={[0.175, 0.175, 0.02, 14]} />
        <meshStandardMaterial color={hatColor} roughness={0.25} metalness={0.15} />
      </mesh>
    </group>
  );
}

function Hammer({ striking }: { striking: boolean }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    ref.current.rotation.z = striking ? Math.sin(clock.elapsedTime * 22) * 0.9 - 0.4 : -0.1;
  });
  return (
    <group ref={ref} position={[0.22, 0.62, 0.1]}>
      <mesh castShadow position={[0, -0.1, 0]}>
        <cylinderGeometry args={[0.022, 0.022, 0.3, 8]} />
        <meshStandardMaterial color="#b45309" roughness={0.7} />
      </mesh>
      <mesh castShadow position={[0, 0.06, 0]}>
        <boxGeometry args={[0.14, 0.065, 0.065]} />
        <meshStandardMaterial color="#94a3b8" metalness={0.85} roughness={0.25} />
      </mesh>
    </group>
  );
}

/** 0 = sitting in the room · 1 = standing at the NumberBoard switch box */
function workerPath(t: number): [number, number, number] {
  const roomX = -2.1, roomY = 0.55, roomZ = 0.2;
  const ladderBaseY = 0.55, ladderTopY = 3.25;
  const boardX = -0.68, boardY = 3.22, boardZ = 0.94;

  if (t <= 0.18) {
    const p = t / 0.18;
    return [THREE.MathUtils.lerp(roomX, 0, p), roomY, THREE.MathUtils.lerp(roomZ, 0.9, p)];
  }
  if (t <= 0.85) {
    const p = (t - 0.18) / 0.67;
    const sway = Math.sin(p * Math.PI * 7) * 0.05;
    return [sway, THREE.MathUtils.lerp(ladderBaseY, ladderTopY, p), 0.9];
  }
  const p = (t - 0.85) / 0.15;
  return [
    THREE.MathUtils.lerp(0, boardX, p),
    THREE.MathUtils.lerp(ladderTopY, boardY, p),
    THREE.MathUtils.lerp(0.9, boardZ, p),
  ];
}

function WorkerRig({
  progressRef,
  striking,
  bubble,
  onClick,
}: {
  progressRef: Ref<number>;
  striking: boolean;
  bubble: BubbleState | null;
  onClick: (e: any) => void;
}) {
  const group = useRef<THREE.Group>(null);
  useFrame(() => {
    if (!group.current) return;
    const [x, y, z] = workerPath(progressRef.current);
    group.current.position.set(x, y, z);
  });
  return (
    <group ref={group}>
      <Person
        hatColor="#facc15"
        shirtColor="#1e3a8a"
        vestColor="#f97316"
        standing
        reachingRight={striking}
        onClick={onClick}
      />
      {!striking && <Hammer striking={false} />}
      {bubble?.who === "worker" && (
        <Html center position={[0, 1.32, 0]} style={{ pointerEvents: "none" }}>
          <div className="bg-white text-navy-900 text-[11px] font-semibold px-2.5 py-1 rounded-full shadow-md whitespace-nowrap max-w-[170px] text-center">
            {bubble.text}
          </div>
        </Html>
      )}
    </group>
  );
}

function EngineerRig({
  standing,
  bubble,
  onClick,
}: {
  standing: boolean;
  bubble: BubbleState | null;
  onClick: (e: any) => void;
}) {
  return (
    <group position={[1.72, 1.79, 0.08]}>
      <Person
        hatColor="#ffffff"
        shirtColor="#1d4ed8"
        vestColor="#facc15"
        standing={standing}
        isEngineer
        onClick={onClick}
      />
      {bubble?.who === "engineer" && (
        <Html center position={[0, 1.32, 0]} style={{ pointerEvents: "none" }}>
          <div className="bg-accent text-navy-950 text-[11px] font-bold px-2.5 py-1 rounded-full shadow-md whitespace-nowrap max-w-[170px] text-center">
            {bubble.text}
          </div>
        </Html>
      )}
    </group>
  );
}

function SceneContent({
  engineerStanding,
  striking,
  boardShake,
  boardValue,
  craneActive,
  progressRef,
  bubble,
  onWorkerClick,
  onEngineerClick,
}: {
  engineerStanding: boolean;
  striking: boolean;
  boardShake: boolean;
  boardValue: number;
  craneActive: boolean;
  progressRef: Ref<number>;
  bubble: BubbleState | null;
  onWorkerClick: (e: any) => void;
  onEngineerClick: (e: any) => void;
}) {
  const concreteTex = useConcreteTexture();

  return (
    <group position={[0, -2.15, 0]}>
      {/* Crisp daylighting with warm sun + cool sky fill */}
      <hemisphereLight args={["#e0f2fe", "#475569", 0.95]} />
      <directionalLight
        castShadow
        position={[6, 9, 6]}
        intensity={1.95}
        color="#fffbeb"
        shadow-mapSize={[1024, 1024]}
        shadow-camera-near={1}
        shadow-camera-far={25}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-bias={-0.0005}
      />
      <directionalLight position={[-5, 4, -4]} intensity={0.75} color="#bae6fd" />

      <SiteGround concreteTex={concreteTex} />
      <SiteCrane active={craneActive} />
      <WorkerRoom concreteTex={concreteTex} />
      <EngineerCabin concreteTex={concreteTex} />
      <Ladder />
      <NumberBoard value={boardValue} shake={boardShake} />
      <WorkerRig progressRef={progressRef} striking={striking} bubble={bubble} onClick={onWorkerClick} />
      <EngineerRig standing={engineerStanding} bubble={bubble} onClick={onEngineerClick} />
    </group>
  );
}

/* ---------- top-level component ---------- */

export function DownloadLiveScene3D({ initialDownloads }: { initialDownloads: number }) {
  const [bubble, setBubble] = useState<BubbleState | null>(null);
  const [displayed, setDisplayed] = useState(Math.max(0, initialDownloads - 1));
  const [engineerStanding, setEngineerStanding] = useState(false);
  const [striking, setStriking] = useState(false);
  const [boardShake, setBoardShake] = useState(false);
  const [phase, setPhase] = useState<Phase>("building");

  const progressRef = useRef(0);
  const animRafRef = useRef<number | null>(null);

  const actualRef = useRef(initialDownloads);
  const pendingRef = useRef(1); // starts lagging by 1, per spec
  const busyRef = useRef(false);
  const bubbleKeyRef = useRef(0);
  const idleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const breakTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const visibleRef = useRef(true);

  const workerClicksRef = useRef(0);
  const workerClickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const engineerClicksRef = useRef(0);
  const engineerClickTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  function say(who: BubbleState["who"], text: string, holdMs = BUBBLE_MS) {
    bubbleKeyRef.current += 1;
    const key = bubbleKeyRef.current;
    setBubble({ who, text, key });
    return new Promise<void>((resolve) => {
      window.setTimeout(() => {
        setBubble((b) => (b?.key === key ? null : b));
        resolve();
      }, holdMs);
    });
  }
  function wait(ms: number) {
    return new Promise<void>((resolve) => window.setTimeout(resolve, ms));
  }
  function animateProgress(to: number, ms: number) {
    return new Promise<void>((resolve) => {
      const from = progressRef.current;
      const start = performance.now();
      function step(now: number) {
        const t = Math.min(1, (now - start) / ms);
        progressRef.current = from + (to - from) * t;
        if (t < 1) animRafRef.current = requestAnimationFrame(step);
        else resolve();
      }
      animRafRef.current = requestAnimationFrame(step);
    });
  }

  function armIdleTimer() {
    if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
    idleTimerRef.current = setTimeout(startBreak, IDLE_BEFORE_BREAK_MS);
  }

  async function startBreak() {
    if (busyRef.current) return;
    busyRef.current = true;
    setPhase("break");
    setEngineerStanding(true);
    await say("engineer", "5 min", 1600);
    setEngineerStanding(false);
    if (breakTimerRef.current) clearTimeout(breakTimerRef.current);
    breakTimerRef.current = setTimeout(checkIn, BREAK_DURATION_MS);
    busyRef.current = false;
  }

  async function checkIn() {
    busyRef.current = true;
    setPhase("checkin");
    setEngineerStanding(true);
    await say("engineer", "Any update?", 1600);

    const amount = pendingRef.current;
    if (amount <= 0) {
      await say("worker", "Not yet", 1300);
      await say("worker", "Okay sir", 1200);
      setEngineerStanding(false);
      busyRef.current = false;
      setPhase("building");
      armIdleTimer();
      return;
    }

    setPhase("reporting");
    await say("worker", `+${amount}`, 1300);
    await say("worker", "Okay sir", 1100);
    await runDelivery(amount);
    setEngineerStanding(false);
    busyRef.current = false;
    setPhase("building");
    armIdleTimer();
  }

  async function runDelivery(amount: number) {
    setPhase("delivering");
    await animateProgress(1, CLIMB_MS);

    for (let hit = 1; hit <= 3; hit++) {
      setStriking(true);
      setBoardShake(true);
      await wait(HIT_GAP_MS);
      setStriking(false);
      setBoardShake(false);
      if (hit === 3) {
        pendingRef.current = Math.max(0, pendingRef.current - amount);
        setDisplayed(actualRef.current - pendingRef.current);
      }
      await wait(120);
    }

    await animateProgress(0, CLIMB_MS);
    await say("engineer", "Thanks", 1300);
    await say("worker", "❤️", 1300);
  }

  function handleWorkerClick(e: any) {
    e.stopPropagation?.();
    workerClicksRef.current += 1;
    if (workerClickTimerRef.current) clearTimeout(workerClickTimerRef.current);
    workerClickTimerRef.current = setTimeout(() => (workerClicksRef.current = 0), 1200);
    const c = workerClicksRef.current;
    if (c === 1) say("worker", "Worker", 1000);
    else if (c === 2) say("worker", "Download district rates", 2600);
    else if (c >= 4) say("worker", "Let me do my work 😅", 1600);
  }

  function handleEngineerClick(e: any) {
    e.stopPropagation?.();
    engineerClicksRef.current += 1;
    if (engineerClickTimerRef.current) clearTimeout(engineerClickTimerRef.current);
    engineerClickTimerRef.current = setTimeout(() => (engineerClicksRef.current = 0), 1200);
    const c = engineerClicksRef.current;
    if (c === 1) say("engineer", "Engineer", 1000);
    else if (c === 2) say("engineer", "Okay?", 1400);
    else if (c >= 4) say("engineer", "Let me Focus 🙏", 1600);
  }

  useEffect(() => {
    armIdleTimer();

    const introTimer = setTimeout(async () => {
      if (busyRef.current || pendingRef.current <= 0) return;
      busyRef.current = true;
      const amount = pendingRef.current;
      await say("engineer", `+${amount}`, 1100);
      await say("worker", "Okay sir", 1000);
      setEngineerStanding(true);
      await runDelivery(amount);
      setEngineerStanding(false);
      busyRef.current = false;
      armIdleTimer();
    }, 5000);

    return () => {
      if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
      if (breakTimerRef.current) clearTimeout(breakTimerRef.current);
      if (animRafRef.current) cancelAnimationFrame(animRafRef.current);
      clearTimeout(introTimer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function poll() {
      if (!visibleRef.current) return;
      try {
        const res = await fetch("/api/district-rate/live-stats");
        if (!res.ok) return;
        const data = await res.json();
        if (cancelled || !data || typeof data.downloads !== "number") return;
        const diff = data.downloads - actualRef.current;
        if (diff > 0) {
          actualRef.current = data.downloads;
          pendingRef.current += diff;
          if (phase === "building" && !busyRef.current) {
            busyRef.current = true;
            const amount = pendingRef.current;
            await say("engineer", `+${amount}`, 1100);
            await say("worker", "Okay sir", 1000);
            setEngineerStanding(true);
            await runDelivery(amount);
            setEngineerStanding(false);
            busyRef.current = false;
            setPhase("building");
            armIdleTimer();
          }
        }
      } catch {
        // decorative only - silently ignore network hiccup
      }
    }

    const onVis = () => {
      visibleRef.current = document.visibilityState === "visible";
      if (visibleRef.current) {
        poll();
      }
    };
    document.addEventListener("visibilitychange", onVis);

    const id = window.setInterval(poll, POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(id);
      document.removeEventListener("visibilitychange", onVis);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  return (
    <div className="flex items-center gap-3">
      <div
        className="relative cursor-grab active:cursor-grabbing rounded-2xl overflow-hidden w-[340px] sm:w-[390px] h-[195px] sm:h-[215px]"
        title="Drag to rotate 360°"
      >
        <Canvas
          shadows
          camera={{ position: [4.6, 1.35, 6.4], fov: 31 }}
          dpr={[1, 1.5]}
          gl={{ alpha: true, antialias: true }}
        >
          <OrbitControls
            enableZoom={false}
            enablePan={false}
            enableDamping
            dampingFactor={0.08}
            minPolarAngle={Math.PI / 5}
            maxPolarAngle={Math.PI / 2.1}
          />
          <SceneContent
            engineerStanding={engineerStanding}
            striking={striking}
            boardShake={boardShake}
            boardValue={displayed}
            craneActive={phase === "delivering" || phase === "reporting"}
            progressRef={progressRef}
            bubble={bubble}
            onWorkerClick={handleWorkerClick}
            onEngineerClick={handleEngineerClick}
          />
        </Canvas>
      </div>
    </div>
  );
}

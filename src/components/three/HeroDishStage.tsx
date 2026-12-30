import React, { Component, Suspense, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Float, Sparkles, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { Sparkles as SparklesIcon, Star, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';
import { DISHES } from '../../data/dishes';
import { useAppStore } from '../../store/useAppStore';
import { DietaryBadge } from '../ui/DietaryBadge';

const HERO_DISH_IDS = [
  'dish-south-thali',
  'dish-hyderabadi-biryani',
  'dish-spicy-dosa',
  'dish-millet-bowl',
];

function checkWebGLAvailable(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl') || canvas.getContext('experimental-webgl'))
    );
  } catch {
    return false;
  }
}

class CanvasErrorBoundary extends Component<
  { fallback: React.ReactNode; children: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

function DishPedestalMesh({
  imageUrl,
  pointerRef,
}: {
  imageUrl: string;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const { invalidate } = useThree();
  const texture = useTexture(imageUrl, (loaded) => {
    const tex = Array.isArray(loaded) ? loaded[0] : loaded;
    if (tex) {
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.needsUpdate = true;
    }
    invalidate();
  });

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const t = state.clock.elapsedTime;
    const targetRotY = pointerRef.current.x * 0.35 + Math.sin(t * 0.55) * 0.14;
    const targetRotX = 0.28 - pointerRef.current.y * 0.22;
    groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, delta * 3.5);
    groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, delta * 3.5);
  });

  return (
    <Float speed={1.8} rotationIntensity={0.18} floatIntensity={0.35}>
      <group ref={groupRef} rotation={[0.28, 0, 0]}>
        {/* Outer Handcrafted Brass Rim */}
        <mesh position={[0, -0.1, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[2.18, 1.92, 0.22, 64]} />
          <meshStandardMaterial
            color="#c79546"
            metalness={0.72}
            roughness={0.28}
          />
        </mesh>

        {/* Deep Espresso Ceramic Plate Well */}
        <mesh position={[0, 0.02, 0]}>
          <cylinderGeometry args={[2.02, 2.02, 0.05, 64]} />
          <meshStandardMaterial color="#1d1410" metalness={0.15} roughness={0.6} />
        </mesh>

        {/* Culinary Showcase Medallion */}
        <mesh position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.95, 64]} />
          <meshStandardMaterial map={texture} roughness={0.38} metalness={0.05} />
        </mesh>

        {/* Subtle Glowing Spice Orbit Ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, -0.05, 0]}>
          <torusGeometry args={[2.45, 0.015, 16, 96]} />
          <meshStandardMaterial
            color="#e59a3a"
            emissive="#e59a3a"
            emissiveIntensity={0.6}
            transparent
            opacity={0.45}
          />
        </mesh>
      </group>
    </Float>
  );
}

function StaticOrFallbackStage({
  dish,
  pointer,
  reducedMotion,
}: {
  dish: (typeof DISHES)[number];
  pointer: { x: number; y: number };
  reducedMotion: boolean;
}) {
  return (
    <div className="relative w-full h-full flex items-center justify-center p-6">
      <div
        className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-full p-2.5 bg-gradient-to-br from-[#d5a14e]/60 via-[#8f5e24]/40 to-[#2f1d14] shadow-[0_28px_60px_-14px_rgba(0,0,0,0.65)] transition-transform duration-200 ease-out"
        style={{
          transform: reducedMotion
            ? undefined
            : `perspective(900px) rotateX(${-pointer.y * 12}deg) rotateY(${pointer.x * 14}deg)`,
        }}
      >
        <img
          src={dish.image}
          alt={dish.name}
          className="w-full h-full rounded-full object-cover border-2 border-[var(--glass-border)]"
        />
      </div>
    </div>
  );
}

export function HeroDishStage() {
  const heroDishes = useMemo(
    () => HERO_DISH_IDS.map((id) => DISHES.find((d) => d.id === id)!).filter(Boolean),
    []
  );
  const [activeIndex, setActiveIndex] = useState(0);
  const [pointer, setPointer] = useState({ x: 0, y: 0 });
  const pointerRef = useRef({ x: 0, y: 0 });
  const reducedMotion = useAppStore((s) => s.preferences.reducedMotion);
  const [webglOk] = useState(() => checkWebGLAvailable());

  const activeDish = heroDishes[activeIndex] ?? heroDishes[0];

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const y = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    pointerRef.current = { x, y };
    if (!webglOk || reducedMotion) {
      setPointer({ x, y });
    }
  };

  const resetPointer = () => {
    pointerRef.current = { x: 0, y: 0 };
    setPointer({ x: 0, y: 0 });
  };

  return (
    <div
      onPointerMove={handlePointerMove}
      onPointerLeave={resetPointer}
      className="relative rounded-[var(--radius-outer)] glass-surface overflow-hidden min-h-[420px] sm:min-h-[490px] flex flex-col justify-between"
    >
      {/* Top Floating Badge */}
      <div className="relative z-20 flex items-center justify-between gap-2 px-5 pt-4">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-[var(--bg-elevated)]/90 text-[var(--brand-primary)] border border-[var(--border-subtle)]">
          <SparklesIcon className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Interactive 3D Platter</span>
        </span>
        <span className="text-xs font-medium text-[var(--text-muted)] hidden sm:inline">
          Move cursor to tilt
        </span>
      </div>

      {/* 3D Canvas Stage */}
      <div className="relative w-full h-[290px] sm:h-[340px]">
        {webglOk && !reducedMotion ? (
          <CanvasErrorBoundary
            fallback={
              <StaticOrFallbackStage
                dish={activeDish}
                pointer={pointer}
                reducedMotion={reducedMotion}
              />
            }
          >
            <Canvas
              dpr={[1, 1.75]}
              camera={{ position: [0, 1.85, 5.1], fov: 40 }}
              gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
            >
              <ambientLight intensity={1.35} />
              <directionalLight position={[4, 6, 4]} intensity={2.2} color="#fff2dc" />
              <pointLight position={[-4, 2, -3]} intensity={1.4} color="#f5a623" />
              <Suspense fallback={null}>
                <DishPedestalMesh imageUrl={activeDish.image} pointerRef={pointerRef} />
                <Sparkles
                  count={26}
                  scale={[4.8, 2.2, 3.2]}
                  size={2.2}
                  speed={0.35}
                  opacity={0.45}
                  color="#f7c873"
                />
              </Suspense>
            </Canvas>
          </CanvasErrorBoundary>
        ) : (
          <StaticOrFallbackStage
            dish={activeDish}
            pointer={pointer}
            reducedMotion={reducedMotion}
          />
        )}
      </div>

      {/* Bottom Interactive Dish Switcher HUD */}
      <div className="relative z-20 p-4 pt-2 flex flex-col gap-3">
        <Link
          to={`/dish/${activeDish.id}`}
          className="rounded-[var(--radius-inner)] bg-[var(--bg-elevated)]/90 border border-[var(--border-subtle)] p-3.5 flex items-center justify-between gap-3 hover:border-[var(--brand-primary)] transition-colors"
        >
          <div className="min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <DietaryBadge dietary={activeDish.dietary} compact />
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--brand-primary)] tabular-nums">
                <Star className="h-3 w-3 fill-current" aria-hidden="true" />
                {activeDish.rating}
              </span>
              <span className="inline-flex items-center gap-1 text-xs text-[var(--text-muted)] tabular-nums">
                <Clock className="h-3 w-3" aria-hidden="true" />
                {activeDish.prepTimeMins}m
              </span>
            </div>
            <p className="font-display font-semibold text-[var(--text-primary)] truncate m-0">
              {activeDish.name}
            </p>
          </div>
          <span className="shrink-0 text-lg font-bold tabular-nums text-[var(--brand-primary)]">
            ₹{activeDish.price}
          </span>
        </Link>

        <div className="grid grid-cols-4 gap-2" role="tablist" aria-label="Featured 3D dishes">
          {heroDishes.map((dish, idx) => {
            const isSelected = idx === activeIndex;
            return (
              <button
                key={dish.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={`rounded-[var(--radius-control)] p-1.5 flex flex-col items-center gap-1 border transition-all cursor-pointer ${
                  isSelected
                    ? 'bg-[var(--bg-elevated)] border-[var(--brand-primary)] shadow-[var(--shadow-glow)]'
                    : 'bg-[var(--bg-subtle)]/70 border-transparent hover:border-[var(--border-subtle)] opacity-80 hover:opacity-100'
                }`}
              >
                <img
                  src={dish.image}
                  alt=""
                  className="w-9 h-9 rounded-full object-cover"
                />
                <span className="text-[11px] font-semibold text-[var(--text-primary)] truncate w-full text-center">
                  {dish.name.split(' ')[0]}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

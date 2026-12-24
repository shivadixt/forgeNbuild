import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { getRoomMeta } from '../config/roomsMeta';

interface KeyEarnedOverlayProps {
  roomId: number;
  onComplete: () => void;
}

interface ConfettiPiece {
  id: number;
  x: number;
  y: number;
  color: string;
  size: number;
  rot: number;
  delayMs: number;
  durationMs: number;
  isRect: boolean;
}

const CONFETTI_COLORS = ['#2b8a64', '#5eb8e8', '#f4b942', '#f27968', '#9d82e8', '#4cc9d8', '#45c490'];

/** Builds a chunky, rounded Subway-Surfers-style 3D collectible key mesh. */
function build3DKeyMesh(colorHex: string): THREE.Group {
  const key = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: colorHex,
    metalness: 0.62,
    roughness: 0.22,
    emissive: colorHex,
    emissiveIntensity: 0.18
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: '#fff8e1',
    metalness: 0.72,
    roughness: 0.18
  });

  // Chunky bow (ring handle)
  const bow = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.2, 18, 36), bodyMat);
  bow.position.set(0, 1.05, 0);
  key.add(bow);

  // Decorative inner ring collar
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.45, 0.06, 12, 28), trimMat);
  collar.position.set(0, 1.05, 0);
  key.add(collar);

  // Neck ring where bow meets shaft
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.22, 20), trimMat);
  neck.position.set(0, 0.34, 0);
  key.add(neck);

  // Main shaft
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.16, 1.75, 20), bodyMat);
  shaft.position.set(0, -0.58, 0);
  key.add(shaft);

  // Rounded tip cap
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.165, 16, 16), trimMat);
  tip.position.set(0, -1.46, 0);
  key.add(tip);

  // Classic two key teeth
  const tooth1 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.26, 0.24), bodyMat);
  tooth1.position.set(0.32, -1.16, 0);
  key.add(tooth1);

  const tooth2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 0.24), bodyMat);
  tooth2.position.set(0.26, -0.76, 0);
  key.add(tooth2);

  // Slight heroic tilt like Subway Surfers collectibles
  key.rotation.z = -0.32;
  return key;
}

export function KeyEarnedOverlay({ roomId, onComplete }: KeyEarnedOverlayProps) {
  const [phase, setPhase] = useState<'center' | 'fly'>('center');
  const mountRef = useRef<HTMLDivElement | null>(null);
  const room = getRoomMeta(roomId);

  const pieces = useMemo<ConfettiPiece[]>(() => {
    return Array.from({ length: 46 }, (_, i) => {
      const angle = (i / 46) * Math.PI * 2 + (Math.random() - 0.5) * 0.25;
      const dist = 120 + Math.random() * 250;
      return {
        id: i,
        x: Math.cos(angle) * dist,
        y: Math.sin(angle) * dist - 30,
        color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
        size: 6 + Math.round(Math.random() * 6),
        rot: Math.round(Math.random() * 540 - 270),
        delayMs: Math.round(Math.random() * 140),
        durationMs: 1150 + Math.round(Math.random() * 550),
        isRect: i % 3 !== 0
      };
    });
  }, []);

  // Mount transparent Three.js viewport rendering the spinning 3D key
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const size = 240;
    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(size, size);
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 30);
    camera.position.set(0, 0.05, 6.2);

    // Bright studio 3-point lighting for crisp metallic sheen
    const hemi = new THREE.HemisphereLight('#ffffff', '#6d7c85', 1.35);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight('#fff6e0', 2.2);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight('#d6f0ff', 1.4);
    rimLight.position.set(-4, -2, -3);
    scene.add(rimLight);

    const pivot = new THREE.Group();
    const keyMesh = build3DKeyMesh(room.keyColor);
    keyMesh.scale.setScalar(0.86);
    pivot.add(keyMesh);
    scene.add(pivot);

    let rafId = 0;
    const start = performance.now();
    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const t = (now - start) / 1000;
      // Smooth continuous Subway-Surfers 360° spin + gentle bob
      pivot.rotation.y = t * 2.8;
      pivot.position.y = Math.sin(t * 3.4) * 0.14;
      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      scene.traverse((obj) => {
        const mesh = obj as THREE.Mesh;
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) {
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          mats.forEach((m) => m.dispose());
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [room.keyColor]);

  useEffect(() => {
    const flyTimer = window.setTimeout(() => {
      setPhase('fly');
    }, 1350);
    const doneTimer = window.setTimeout(() => {
      onComplete();
    }, 2050);
    return () => {
      window.clearTimeout(flyTimer);
      window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[70] flex items-center justify-center transition-all duration-500 ${
        phase === 'center'
          ? 'bg-black/30 backdrop-blur-md pointer-events-auto'
          : 'bg-black/0 backdrop-blur-0 pointer-events-none'
      }`}
      onClick={() => {
        if (phase === 'center') {
          setPhase('fly');
          window.setTimeout(onComplete, 760);
        }
      }}
    >
      {/* Confetti Burst */}
      <div className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden">
        {pieces.map((p) => (
          <span
            key={p.id}
            className="absolute block"
            style={{
              width: p.isRect ? `${p.size * 1.4}px` : `${p.size}px`,
              height: `${p.size}px`,
              backgroundColor: p.color,
              borderRadius: p.isRect ? '2px' : '50%',
              animation: `confettiBurst ${p.durationMs}ms cubic-bezier(0.16, 0.84, 0.36, 1) ${p.delayMs}ms forwards`,
              ['--cx' as string]: `${p.x}px`,
              ['--cy' as string]: `${p.y}px`,
              ['--crot' as string]: `${p.rot}deg`
            }}
          />
        ))}
      </div>

      {/* Centered smaller spinning 3D key + Metal Mania "Congratulations!" */}
      <div className="flex flex-col items-center justify-center">
        <div
          ref={mountRef}
          className={`w-[240px] h-[240px] flex items-center justify-center ${
            phase === 'fly' ? 'key-fly-to-corner' : 'animate-popIn'
          }`}
          aria-label={`Collected 3D ${room.keyName}`}
        />
        <div
          className={`metal-mania-regular text-4xl sm:text-5xl text-[#faf8f2] tracking-wider -mt-2 transition-opacity duration-300 ${
            phase === 'fly' ? 'opacity-0' : 'opacity-100'
          }`}
          style={{ textShadow: '0 3px 14px rgba(0, 0, 0, 0.48)' }}
        >
          Congratulations!
        </div>
      </div>
    </div>
  );
}

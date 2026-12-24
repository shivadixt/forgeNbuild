import { useEffect, useImperativeHandle, useRef, forwardRef, useState } from 'react';
import * as THREE from 'three';
import { GAME_CONFIG } from '../config/gameConfig';
import { buildRoom1Noc } from './rooms/buildRoom1Noc';
import { buildRoom2PowerCool } from './rooms/buildRoom2PowerCool';
import type { InteractableTarget, RoomBuildResult, RoomVisualSyncState } from './shared/geometryHelpers';
import { FirstPersonController } from './shared/playerController';

export interface RoomCanvasHandle {
  requestLock: () => void;
  exitLock: () => void;
}

interface RoomCanvasProps {
  roomId: number;
  controlsEnabled: boolean;
  visualState: RoomVisualSyncState;
  onAimChange: (target: InteractableTarget | null) => void;
  onInteract: (target: InteractableTarget) => void;
  onPointerLockChange: (locked: boolean) => void;
}

export const RoomCanvas = forwardRef<RoomCanvasHandle, RoomCanvasProps>(function RoomCanvas(
  {
    roomId,
    controlsEnabled,
    visualState,
    onAimChange,
    onInteract,
    onPointerLockChange
  },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [locked, setLocked] = useState(false);

  const visualStateRef = useRef<RoomVisualSyncState>(visualState);
  const onAimRef = useRef(onAimChange);
  const onInteractRef = useRef(onInteract);
  const onLockRef = useRef(onPointerLockChange);
  const controlsEnabledRef = useRef(controlsEnabled);

  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const controllerRef = useRef<FirstPersonController | null>(null);
  const activeRoomRef = useRef<RoomBuildResult | null>(null);
  const airlockProgressRef = useRef<number>(0);
  const aimedTargetRef = useRef<InteractableTarget | null>(null);

  visualStateRef.current = visualState;
  onAimRef.current = onAimChange;
  onInteractRef.current = onInteract;
  onLockRef.current = onPointerLockChange;
  controlsEnabledRef.current = controlsEnabled;

  useImperativeHandle(ref, () => ({
    requestLock: () => controllerRef.current?.requestPointerLock(),
    exitLock: () => controllerRef.current?.exitPointerLock()
  }));

  useEffect(() => {
    controllerRef.current?.setEnabled(controlsEnabled);
  }, [controlsEnabled]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || window.innerWidth, container.clientHeight || window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.18;
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.touchAction = 'none';
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#243b33');
    scene.fog = new THREE.Fog('#243b33', 20, 42);
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      62,
      (container.clientWidth || window.innerWidth) / (container.clientHeight || window.innerHeight),
      0.1,
      80
    );
    cameraRef.current = camera;

    const raycaster = new THREE.Raycaster();
    const centerNdc = new THREE.Vector2(0, 0);
    const pointerNdc = new THREE.Vector2();

    const pickFromNdc = (ndc: THREE.Vector2, extraReach = 2.6): InteractableTarget | null => {
      const room = activeRoomRef.current;
      if (!room || !controlsEnabledRef.current) return null;
      raycaster.setFromCamera(ndc, camera);
      const hits = raycaster.intersectObjects(room.group.children, true);
      for (const hit of hits) {
        const id = hit.object.userData?.interactableId as string | undefined;
        if (!id) continue;
        const target = room.interactables.find((t) => t.id === id);
        if (!target) continue;
        const dist = camera.position.distanceTo(target.position);
        if (dist <= GAME_CONFIG.player.interactDistance + extraReach) {
          return target;
        }
        return null;
      }
      return null;
    };

    const controller = new FirstPersonController({
      camera,
      domElement: renderer.domElement,
      onLockedInteract: () => {
        const aimed = aimedTargetRef.current ?? pickFromNdc(centerNdc, 3.0);
        if (aimed) {
          onInteractRef.current(aimed);
        }
      },
      onPointerClick: (cx, cy) => {
        const rect = renderer.domElement.getBoundingClientRect();
        pointerNdc.x = ((cx - rect.left) / rect.width) * 2 - 1;
        pointerNdc.y = -((cy - rect.top) / rect.height) * 2 + 1;
        const hit = pickFromNdc(pointerNdc, 2.8);
        if (hit) onInteractRef.current(hit);
      },
      onLockChange: (isLocked) => {
        setLocked(isLocked);
        onLockRef.current(isLocked);
      }
    });
    controller.setEnabled(controlsEnabledRef.current);
    controllerRef.current = controller;

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    let rafId = 0;
    let lastTime = performance.now();
    const startTime = lastTime;
    let lastAimedId: string | null = null;

    const animate = (now: number) => {
      rafId = requestAnimationFrame(animate);
      const dt = (now - lastTime) / 1000;
      const elapsed = (now - startTime) / 1000;
      lastTime = now;

      controller.update(dt);

      const room = activeRoomRef.current;
      if (room) {
        const targetOpen = visualStateRef.current.airlockOpenProgress;
        airlockProgressRef.current += (targetOpen - airlockProgressRef.current) * Math.min(1, dt * 3.8);

        room.update(elapsed, dt, {
          ...visualStateRef.current,
          airlockOpenProgress: airlockProgressRef.current
        });

        // STRICT center-reticle raycast so dot grows ONLY when pointing directly at an interactable
        const centerHit = pickFromNdc(centerNdc, 2.6);
        aimedTargetRef.current = centerHit;
        const nextId = centerHit?.id ?? null;
        if (nextId !== lastAimedId) {
          lastAimedId = nextId;
          onAimRef.current(centerHit);
        }
      }

      renderer.render(scene, camera);
    };
    rafId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', handleResize);
      if (activeRoomRef.current) {
        scene.remove(activeRoomRef.current.group);
        activeRoomRef.current.dispose();
        activeRoomRef.current = null;
      }
      controller.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  useEffect(() => {
    const scene = sceneRef.current;
    const controller = controllerRef.current;
    if (!scene || !controller) return;

    if (activeRoomRef.current) {
      scene.remove(activeRoomRef.current.group);
      activeRoomRef.current.dispose();
      activeRoomRef.current = null;
    }

    airlockProgressRef.current = 0;

    const bgHex = roomId === 2 ? '#d6dfd9' : '#d8e3dd';
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.Fog(bgHex, 26, 54);

    const built = roomId === 2 ? buildRoom2PowerCool() : buildRoom1Noc();
    scene.add(built.group);
    activeRoomRef.current = built;

    controller.setRoomBounds(built.width, built.depth, built.colliders);
    controller.setPose(built.spawnPosition, built.spawnYaw, -0.04);
    onAimRef.current(null);
  }, [roomId]);

  return (
    <div
      ref={containerRef}
      className={`absolute inset-0 w-full h-full pointer-events-auto ${
        controlsEnabled && locked ? 'cursor-none' : 'cursor-default'
      }`}
      aria-label="3D Cloud Operations Facility Viewport"
    />
  );
});

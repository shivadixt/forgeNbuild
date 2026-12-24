import * as THREE from 'three';
import { GAME_CONFIG } from '../../config/gameConfig';
import type { AABB } from './geometryHelpers';

export interface PlayerControllerOptions {
  camera: THREE.PerspectiveCamera;
  domElement: HTMLElement;
  /** Fired on left-click while pointer-locked (aims through center reticle) */
  onLockedInteract?: () => void;
  /** Fired on regular click (fallback when pointer lock is unavailable) */
  onPointerClick?: (clientX: number, clientY: number) => void;
  onLockChange?: (locked: boolean) => void;
}

export class FirstPersonController {
  private camera: THREE.PerspectiveCamera;
  private domElement: HTMLElement;
  private onLockedInteract?: () => void;
  private onPointerClick?: (clientX: number, clientY: number) => void;
  private onLockChange?: (locked: boolean) => void;

  private keys = new Set<string>();
  private yaw = 0;
  private pitch = -0.06;
  private colliders: AABB[] = [];
  private halfW = 10;
  private halfD = 8;
  private enabled = true;

  private dragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private lastDragX = 0;
  private lastDragY = 0;
  private dragDistance = 0;
  private pointerLocked = false;

  private readonly euler = new THREE.Euler(0, 0, 0, 'YXZ');
  private readonly forward = new THREE.Vector3();
  private readonly right = new THREE.Vector3();
  private readonly moveVec = new THREE.Vector3();

  constructor(opts: PlayerControllerOptions) {
    this.camera = opts.camera;
    this.domElement = opts.domElement;
    this.onLockedInteract = opts.onLockedInteract;
    this.onPointerClick = opts.onPointerClick;
    this.onLockChange = opts.onLockChange;

    this.camera.rotation.order = 'YXZ';
    this.attachEvents();
  }

  public setRoomBounds(width: number, depth: number, colliders: AABB[]): void {
    this.halfW = width / 2 - 0.85;
    this.halfD = depth / 2 - 0.85;
    this.colliders = colliders;
  }

  public setPose(pos: THREE.Vector3, yaw: number, pitch = -0.05): void {
    this.camera.position.set(pos.x, GAME_CONFIG.player.eyeHeight, pos.z);
    this.yaw = yaw;
    this.pitch = pitch;
    this.applyRotation();
  }

  public setEnabled(enabled: boolean): void {
    this.enabled = enabled;
    if (!enabled) {
      this.keys.clear();
      this.dragging = false;
      this.exitPointerLock();
    }
  }

  public getPosition(): THREE.Vector3 {
    return this.camera.position;
  }

  public getYaw(): number {
    return this.yaw;
  }

  public isPointerLocked(): boolean {
    return this.pointerLocked;
  }

  public requestPointerLock(): void {
    if (!this.enabled) return;
    if (document.pointerLockElement === this.domElement) return;
    try {
      const result = this.domElement.requestPointerLock?.() as unknown as Promise<void> | undefined;
      if (result && typeof result.catch === 'function') {
        result.catch(() => {
          /* browser rejected lock (e.g. non-gesture or sandboxed iframe) */
        });
      }
    } catch {
      /* ignore if unsupported */
    }
  }

  public exitPointerLock(): void {
    if (document.pointerLockElement) {
      try {
        document.exitPointerLock?.();
      } catch {
        /* ignore */
      }
    }
  }

  private applyRotation(): void {
    this.pitch = Math.max(-0.85, Math.min(0.85, this.pitch));
    this.euler.set(this.pitch, this.yaw, 0, 'YXZ');
    this.camera.quaternion.setFromEuler(this.euler);
  }

  private collides(x: number, z: number): boolean {
    const r = GAME_CONFIG.player.collisionRadius;
    if (x < -this.halfW || x > this.halfW || z < -this.halfD || z > this.halfD) {
      return true;
    }
    for (const box of this.colliders) {
      if (x + r > box.minX && x - r < box.maxX && z + r > box.minZ && z - r < box.maxZ) {
        return true;
      }
    }
    return false;
  }

  public update(dtSec: number): void {
    if (!this.enabled) return;
    const dt = Math.min(dtSec, 0.05);

    // Keyboard turning (Q/R or J/L)
    if (this.keys.has('KeyQ') || this.keys.has('KeyJ')) {
      this.yaw += GAME_CONFIG.player.turnSpeedRad * dt;
      this.applyRotation();
    }
    if (this.keys.has('KeyR') || this.keys.has('KeyL')) {
      this.yaw -= GAME_CONFIG.player.turnSpeedRad * dt;
      this.applyRotation();
    }

    // Horizontal forward/right axes derived from yaw only
    this.forward.set(-Math.sin(this.yaw), 0, -Math.cos(this.yaw));
    this.right.set(Math.cos(this.yaw), 0, -Math.sin(this.yaw));

    this.moveVec.set(0, 0, 0);
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) this.moveVec.add(this.forward);
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) this.moveVec.sub(this.forward);
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) this.moveVec.add(this.right);
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) this.moveVec.sub(this.right);

    if (this.moveVec.lengthSq() > 0.0001) {
      this.moveVec.normalize().multiplyScalar(GAME_CONFIG.player.moveSpeed * dt);
      const curX = this.camera.position.x;
      const curZ = this.camera.position.z;

      // Axis-separated slide collision
      const nextX = curX + this.moveVec.x;
      if (!this.collides(nextX, curZ)) {
        this.camera.position.x = nextX;
      }
      const nextZ = curZ + this.moveVec.z;
      if (!this.collides(this.camera.position.x, nextZ)) {
        this.camera.position.z = nextZ;
      }
    }

    this.camera.position.y = GAME_CONFIG.player.eyeHeight;
  }

  private handleKeyDown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement | null)?.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (!this.enabled) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
      e.preventDefault();
    }
    this.keys.add(e.code);
  };

  private handleKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.code);
  };

  private handleBlur = () => {
    this.keys.clear();
    this.dragging = false;
  };

  private handlePointerDown = (e: PointerEvent) => {
    if (!this.enabled || e.button !== 0) return;

    // If already in FPS pointer-lock mode, left-click interacts with the center reticle target
    if (this.pointerLocked) {
      this.onLockedInteract?.();
      return;
    }

    // Request FPS pointer lock immediately on canvas click so cursor hides & mouse looks around
    this.requestPointerLock();

    // Also allow click-drag fallback if pointer lock is blocked/unavailable
    this.dragging = true;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.lastDragX = e.clientX;
    this.lastDragY = e.clientY;
    this.dragDistance = 0;
  };

  private handlePointerMove = (e: PointerEvent) => {
    if (!this.enabled) return;
    if (this.pointerLocked) {
      this.yaw -= e.movementX * 0.0023;
      this.pitch -= e.movementY * 0.002;
      this.applyRotation();
      return;
    }
    if (!this.dragging) return;
    if (e.buttons === 0) {
      this.dragging = false;
      return;
    }
    const dx = e.clientX - this.lastDragX;
    const dy = e.clientY - this.lastDragY;
    this.lastDragX = e.clientX;
    this.lastDragY = e.clientY;
    this.dragDistance = Math.hypot(e.clientX - this.dragStartX, e.clientY - this.dragStartY);
    this.yaw -= dx * 0.0042;
    this.pitch -= dy * 0.0036;
    this.applyRotation();
  };

  private handlePointerUp = (e: PointerEvent) => {
    if (!this.dragging) return;
    this.dragging = false;
    if (this.enabled && !this.pointerLocked && this.dragDistance <= GAME_CONFIG.player.dragLookThresholdPx) {
      this.onPointerClick?.(e.clientX, e.clientY);
    }
  };

  private handlePointerCancel = () => {
    this.dragging = false;
  };

  private handlePointerLockChange = () => {
    this.pointerLocked = document.pointerLockElement === this.domElement;
    if (this.pointerLocked) {
      this.dragging = false;
    }
    this.onLockChange?.(this.pointerLocked);
  };

  private attachEvents(): void {
    window.addEventListener('keydown', this.handleKeyDown);
    window.addEventListener('keyup', this.handleKeyUp);
    window.addEventListener('blur', this.handleBlur);
    this.domElement.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerCancel);
    document.addEventListener('pointerlockchange', this.handlePointerLockChange);
  }

  public dispose(): void {
    this.exitPointerLock();
    window.removeEventListener('keydown', this.handleKeyDown);
    window.removeEventListener('keyup', this.handleKeyUp);
    window.removeEventListener('blur', this.handleBlur);
    this.domElement.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerCancel);
    document.removeEventListener('pointerlockchange', this.handlePointerLockChange);
  }
}

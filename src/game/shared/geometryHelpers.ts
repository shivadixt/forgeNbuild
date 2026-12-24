import * as THREE from 'three';

export interface AABB {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

export type InteractableKind =
  | 'device'
  | 'gyaan'
  | 'mystery'
  | 'exit'
  | 'sealed_entry';

export interface InteractableTarget {
  id: string;
  kind: InteractableKind;
  deviceId?: string;
  label: string;
  sublabel?: string;
  accentHex: string;
  position: THREE.Vector3;
  hitObject: THREE.Object3D;
  radius?: number;
}

export interface RoomBuildResult {
  roomId: number;
  group: THREE.Group;
  width: number;
  depth: number;
  height: number;
  colliders: AABB[];
  interactables: InteractableTarget[];
  spawnPosition: THREE.Vector3;
  spawnYaw: number;
  update: (elapsedSec: number, dtSec: number, state: RoomVisualSyncState) => void;
  dispose: () => void;
}

export interface RoomVisualSyncState {
  deviceStatuses: Record<string, 'unstarted' | 'in_progress' | 'completed' | 'skipped'>;
  gyaanRead: boolean;
  mysteryResult: 'none' | 'passed' | 'failed';
  exitUnlocked: boolean;
  airlockOpenProgress: number; // 0 = closed, 1 = slid open
}

/** Draw a rounded rectangle path on a 2D canvas context. */
export function roundRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

/**
 * Creates a chunky beveled rounded box using ExtrudeGeometry — ideal for cozy
 * stylized sci-fi desks, cabinets, consoles, and generator housings.
 */
export function createBeveledBoxGeometry(
  width: number,
  height: number,
  depth: number,
  cornerRadius = 0.08,
  bevelSize = 0.035,
  bevelSegments = 2
): THREE.BufferGeometry {
  const r = Math.min(cornerRadius, width * 0.25, depth * 0.25);
  const b = Math.min(bevelSize, height * 0.25, width * 0.2, depth * 0.2);
  const hw = Math.max(0.01, (width - b * 2) / 2);
  const hd = Math.max(0.01, (depth - b * 2) / 2);

  const shape = new THREE.Shape();
  shape.moveTo(-hw + r, -hd);
  shape.lineTo(hw - r, -hd);
  shape.quadraticCurveTo(hw, -hd, hw, -hd + r);
  shape.lineTo(hw, hd - r);
  shape.quadraticCurveTo(hw, hd, hw - r, hd);
  shape.lineTo(-hw + r, hd);
  shape.quadraticCurveTo(-hw, hd, -hw, hd - r);
  shape.lineTo(-hw, -hd + r);
  shape.quadraticCurveTo(-hw, -hd, -hw + r, -hd);

  const extrudeDepth = Math.max(0.01, height - b * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: extrudeDepth,
    bevelEnabled: true,
    bevelSegments,
    steps: 1,
    bevelSize: b,
    bevelThickness: b,
    curveSegments: 8
  });

  // Orient so Y is vertical and centered at origin
  geo.rotateX(-Math.PI / 2);
  geo.center();
  geo.computeVertexNormals();
  return geo;
}

/** Create a clean floating pill badge sprite above stations. */
export function createLabelSprite(
  title: string,
  accentHex: string,
  subtitle?: string
): { sprite: THREE.Sprite; canvas: HTMLCanvasElement; texture: THREE.CanvasTexture; redraw: (t: string, accent: string, sub?: string) => void } {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 148;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  const redraw = (t: string, accent: string, sub?: string) => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // Soft cream rounded card with colorful accent badge + Metal Mania title font
    ctx.save();
    roundRectPath(ctx, 18, 18, 476, sub ? 112 : 86, 18);
    ctx.fillStyle = '#f2efe3';
    ctx.fill();
    ctx.lineWidth = 4;
    ctx.strokeStyle = accent;
    ctx.stroke();

    // Subtle soft bottom depth bar
    roundRectPath(ctx, 22, sub ? 118 : 92, 468, 10, 6);
    ctx.fillStyle = 'rgba(30, 38, 34, 0.08)';
    ctx.fill();

    // Colored icon square accent on left
    roundRectPath(ctx, 36, sub ? 44 : 41, 18, sub ? 58 : 40, 6);
    ctx.fillStyle = accent;
    ctx.fill();

    // Main title in Metal Mania
    ctx.fillStyle = '#1e2622';
    ctx.font = '400 38px "Metal Mania", "Plus Jakarta Sans", sans-serif';
    ctx.textBaseline = 'middle';
    ctx.textAlign = 'left';
    ctx.fillText(t, 70, sub ? 60 : 62, 404);

    if (sub) {
      ctx.fillStyle = '#4e5d56';
      ctx.font = '600 18px "JetBrains Mono", monospace';
      ctx.fillText(sub, 70, 98, 404);
    }
    ctx.restore();
    texture.needsUpdate = true;
  };

  redraw(title, accentHex, subtitle);
  // Redraw once Metal Mania finishes loading so canvas tags always use the custom font
  if (typeof document !== 'undefined' && document.fonts?.load) {
    document.fonts.load('400 38px "Metal Mania"').then(() => {
      redraw(title, accentHex, subtitle);
    }).catch(() => {
      /* fallback font already drawn */
    });
  }

  const mat = new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthTest: true
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.5, 0.45, 1);
  sprite.renderOrder = 10;

  return { sprite, canvas, texture, redraw };
}

/** Add a centered AABB collider for a box placed at (x, z) with given width & depth. */
export function makeBoxCollider(x: number, z: number, width: number, depth: number, padding = 0.08): AABB {
  return {
    minX: x - width / 2 - padding,
    maxX: x + width / 2 + padding,
    minZ: z - depth / 2 - padding,
    maxZ: z + depth / 2 + padding
  };
}

/** Recursively mark meshes inside an object with an interactableId for raycasting. */
export function tagInteractable(obj: THREE.Object3D, interactableId: string): void {
  obj.traverse((child) => {
    child.userData.interactableId = interactableId;
  });
}

/** Build a playful cozy potted cactus prop. */
export function createCactusProp(accentHex = '#38d9a9'): THREE.Group {
  const g = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ color: '#e8a27a', roughness: 0.72, metalness: 0.05 });
  const soilMat = new THREE.MeshStandardMaterial({ color: '#5b4032', roughness: 0.92 });
  const cactusMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.6, metalness: 0.02 });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.085, 0.14, 14), potMat);
  pot.position.y = 0.07;
  pot.castShadow = true;
  g.add(pot);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.02, 12), soilMat);
  soil.position.y = 0.135;
  g.add(soil);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, 0.14, 6, 12), cactusMat);
  body.position.y = 0.23;
  body.castShadow = true;
  g.add(body);

  const arm = new THREE.Mesh(new THREE.CapsuleGeometry(0.032, 0.06, 5, 10), cactusMat);
  arm.position.set(0.07, 0.24, 0);
  arm.rotation.z = -0.5;
  g.add(arm);

  const flower = new THREE.Mesh(
    new THREE.SphereGeometry(0.028, 10, 10),
    new THREE.MeshStandardMaterial({ color: '#ff8fa3', roughness: 0.45 })
  );
  flower.position.y = 0.36;
  g.add(flower);

  return g;
}

/** Build a cozy ceramic leaf vase prop. */
export function createVaseProp(leafColor = '#5ed39a'): THREE.Group {
  const g = new THREE.Group();
  const vaseMat = new THREE.MeshStandardMaterial({ color: '#eef2f5', roughness: 0.38, metalness: 0.05 });
  const vase = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.09, 0.19, 14), vaseMat);
  vase.position.y = 0.095;
  vase.castShadow = true;
  g.add(vase);

  const leafMat = new THREE.MeshStandardMaterial({ color: leafColor, roughness: 0.58 });
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2;
    const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.05, 0.2, 6), leafMat);
    leaf.position.set(Math.cos(angle) * 0.035, 0.26, Math.sin(angle) * 0.035);
    leaf.rotation.z = Math.cos(angle) * 0.35;
    leaf.rotation.x = -Math.sin(angle) * 0.35;
    g.add(leaf);
  }
  return g;
}

/** Build a warm coffee mug prop. */
export function createMugProp(color = '#ffd166'): THREE.Group {
  const g = new THREE.Group();
  const mugMat = new THREE.MeshStandardMaterial({ color, roughness: 0.32, metalness: 0.04 });
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.054, 0.11, 14), mugMat);
  body.position.y = 0.055;
  body.castShadow = true;
  g.add(body);

  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.033, 0.01, 8, 12, Math.PI * 1.15), mugMat);
  handle.position.set(0.056, 0.058, 0);
  handle.rotation.z = -Math.PI / 2;
  g.add(handle);

  const coffee = new THREE.Mesh(
    new THREE.CylinderGeometry(0.048, 0.048, 0.01, 12),
    new THREE.MeshStandardMaterial({ color: '#4a2e20', roughness: 0.2 })
  );
  coffee.position.y = 0.105;
  g.add(coffee);

  return g;
}

/** Build a 6-vial colorful lab reagent rack prop. */
export function createTestTubeRack(): THREE.Group {
  const g = new THREE.Group();
  const frameMat = new THREE.MeshStandardMaterial({ color: '#dfe4ea', roughness: 0.48, metalness: 0.15 });
  const base = new THREE.Mesh(createBeveledBoxGeometry(0.36, 0.035, 0.11, 0.02, 0.008, 1), frameMat);
  base.position.y = 0.018;
  g.add(base);

  const topBar = new THREE.Mesh(createBeveledBoxGeometry(0.36, 0.024, 0.095, 0.015, 0.006, 1), frameMat);
  topBar.position.y = 0.125;
  g.add(topBar);

  for (const sx of [-0.155, 0.155]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.12, 8), frameMat);
    post.position.set(sx, 0.072, 0);
    g.add(post);
  }

  const colors = ['#ff7466', '#ffd166', '#38d9a9', '#60a5fa', '#a78bfa', '#ff6b9d'];
  colors.forEach((c, i) => {
    const x = -0.115 + i * 0.046;
    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.013, 0.013, 0.17, 10),
      new THREE.MeshPhysicalMaterial({ color: '#ffffff', transparent: true, opacity: 0.35, roughness: 0.08 })
    );
    glass.position.set(x, 0.115, 0);
    g.add(glass);

    const liquid = new THREE.Mesh(
      new THREE.CylinderGeometry(0.01, 0.01, 0.085 + (i % 3) * 0.02, 8),
      new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.18, roughness: 0.25 })
    );
    liquid.position.set(x, 0.075, 0);
    g.add(liquid);
  });

  return g;
}

/** Build a rounded ergonomic rolling office chair prop. */
export function createRollingChair(fabricColor = '#4a5d66'): THREE.Group {
  const g = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: '#394149', roughness: 0.35, metalness: 0.65 });
  const fabricMat = new THREE.MeshStandardMaterial({ color: fabricColor, roughness: 0.78 });

  // 5-star wheel base
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.032, 0.29), metalMat);
    leg.position.set(Math.sin(a) * 0.145, 0.065, Math.cos(a) * 0.145);
    leg.rotation.y = a;
    g.add(leg);

    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.028, 10), metalMat);
    wheel.rotation.z = Math.PI / 2;
    wheel.position.set(Math.sin(a) * 0.27, 0.032, Math.cos(a) * 0.27);
    g.add(wheel);
  }

  const piston = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.04, 0.38, 12), metalMat);
  piston.position.y = 0.26;
  g.add(piston);

  const seat = new THREE.Mesh(createBeveledBoxGeometry(0.5, 0.1, 0.48, 0.14, 0.035, 2), fabricMat);
  seat.position.y = 0.46;
  seat.castShadow = true;
  g.add(seat);

  const backPost = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.38, 0.045), metalMat);
  backPost.position.set(0, 0.64, -0.22);
  backPost.rotation.x = -0.1;
  g.add(backPost);

  const backrest = new THREE.Mesh(createBeveledBoxGeometry(0.46, 0.38, 0.09, 0.12, 0.03, 2), fabricMat);
  backrest.position.set(0, 0.78, -0.24);
  backrest.rotation.x = -0.08;
  backrest.castShadow = true;
  g.add(backrest);

  return g;
}

/** Build a ceiling-mounted CCTV camera with a tiny blinking LED. */
export function createCctvCamera(): { group: THREE.Group; led: THREE.Mesh } {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: '#e6eaee', roughness: 0.42, metalness: 0.2 });
  const darkMat = new THREE.MeshStandardMaterial({ color: '#1f2428', roughness: 0.35, metalness: 0.45 });

  const mount = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.06, 14), darkMat);
  g.add(mount);

  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.22, 10), darkMat);
  stalk.position.y = -0.13;
  g.add(stalk);

  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.14, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62), bodyMat);
  dome.position.y = -0.23;
  dome.rotation.x = Math.PI;
  g.add(dome);

  const visor = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.06, 14), darkMat);
  visor.position.set(0, -0.28, 0.09);
  visor.rotation.x = Math.PI / 2 - 0.35;
  g.add(visor);

  const led = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 8, 8),
    new THREE.MeshBasicMaterial({ color: '#ff5d5d' })
  );
  led.position.set(0.06, -0.24, 0.12);
  g.add(led);

  return { group: g, led };
}

/** Room 2 cute desk prop variants. */
export function createLanternProp(color = '#f59e0b'): THREE.Group {
  const g = new THREE.Group();
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.085, 0.06, 12), new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.4, metalness: 0.5 }));
  base.position.y = 0.03;
  g.add(base);
  const bulb = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.052, 0.09, 6, 12),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.55, roughness: 0.25 })
  );
  bulb.position.y = 0.13;
  g.add(bulb);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.074, 0.032, 12), new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.4, metalness: 0.5 }));
  cap.position.y = 0.21;
  g.add(cap);
  return g;
}

export function createHardhatProp(): THREE.Group {
  const g = new THREE.Group();
  const hatMat = new THREE.MeshStandardMaterial({ color: '#f5b841', roughness: 0.38, metalness: 0.08 });
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.115, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2), hatMat);
  dome.position.y = 0.025;
  dome.castShadow = true;
  g.add(dome);
  const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.14, 0.018, 16), hatMat);
  brim.position.y = 0.02;
  g.add(brim);
  const ridge = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.04, 0.2), hatMat);
  ridge.position.y = 0.125;
  g.add(ridge);
  return g;
}

export function createMiniFanProp(): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.4, metalness: 0.2 });
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 0.03, 12), bodyMat);
  base.position.y = 0.015;
  g.add(base);
  const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.022, 0.15, 8), bodyMat);
  stem.position.y = 0.095;
  g.add(stem);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.012, 8, 18), new THREE.MeshStandardMaterial({ color: '#38bdf8', roughness: 0.35 }));
  ring.position.y = 0.21;
  g.add(ring);
  const hub = new THREE.Mesh(new THREE.SphereGeometry(0.026, 8, 8), new THREE.MeshStandardMaterial({ color: '#334155' }));
  hub.position.y = 0.21;
  g.add(hub);
  return g;
}

export function createThermometerProp(): THREE.Group {
  const g = new THREE.Group();
  const frame = new THREE.Mesh(createBeveledBoxGeometry(0.075, 0.28, 0.045, 0.025, 0.01, 1), new THREE.MeshStandardMaterial({ color: '#e8eef2', roughness: 0.42 }));
  frame.position.y = 0.14;
  g.add(frame);
  const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.19, 8), new THREE.MeshStandardMaterial({ color: '#34d399', emissive: '#34d399', emissiveIntensity: 0.35 }));
  tube.position.set(0, 0.15, 0.024);
  g.add(tube);
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.026, 10, 10), new THREE.MeshStandardMaterial({ color: '#fb7185', emissive: '#fb7185', emissiveIntensity: 0.35 }));
  bulb.position.set(0, 0.06, 0.025);
  g.add(bulb);
  return g;
}

export function createWrenchMugProp(): THREE.Group {
  const g = createMugProp('#a78bfa');
  const wrench = new THREE.Mesh(
    new THREE.BoxGeometry(0.032, 0.018, 0.22),
    new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.3, metalness: 0.8 })
  );
  wrench.position.set(0.14, 0.01, 0.02);
  wrench.rotation.y = 0.5;
  g.add(wrench);
  return g;
}

/** Fully dispose all geometries, materials, and textures in a Three.js subtree. */
export function disposeObject3D(root: THREE.Object3D): void {
  const disposedGeometries = new Set<THREE.BufferGeometry>();
  const disposedMaterials = new Set<THREE.Material>();
  const disposedTextures = new Set<THREE.Texture>();

  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (mesh.geometry && !disposedGeometries.has(mesh.geometry)) {
      disposedGeometries.add(mesh.geometry);
      mesh.geometry.dispose();
    }
    const matOrList = mesh.material as THREE.Material | THREE.Material[] | undefined;
    if (!matOrList) return;
    const list = Array.isArray(matOrList) ? matOrList : [matOrList];
    for (const mat of list) {
      if (disposedMaterials.has(mat)) continue;
      disposedMaterials.add(mat);
      const anyMat = mat as unknown as Record<string, unknown>;
      for (const key of ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'emissiveMap', 'alphaMap', 'bumpMap']) {
        const tex = anyMat[key];
        if (tex instanceof THREE.Texture && !disposedTextures.has(tex)) {
          disposedTextures.add(tex);
          tex.dispose();
        }
      }
      mat.dispose();
    }
  });
}

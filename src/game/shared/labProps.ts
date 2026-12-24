import * as THREE from 'three';
import { createBeveledBoxGeometry } from './geometryHelpers';

/** Lush leafy potted terracotta floor plant matching the warm reference lab. */
export function createFloorPlantProp(scale = 1.0): THREE.Group {
  const g = new THREE.Group();
  const potMat = new THREE.MeshStandardMaterial({ color: '#c96f4a', roughness: 0.72, metalness: 0.04 });
  const rimMat = new THREE.MeshStandardMaterial({ color: '#d87e59', roughness: 0.68 });
  const soilMat = new THREE.MeshStandardMaterial({ color: '#4d3a2c', roughness: 0.94 });
  const leafDark = new THREE.MeshStandardMaterial({ color: '#3f7d47', roughness: 0.62 });
  const leafLight = new THREE.MeshStandardMaterial({ color: '#5fa354', roughness: 0.56 });

  const pot = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.19, 0.42, 16), potMat);
  pot.position.y = 0.21;
  pot.castShadow = true;
  pot.receiveShadow = true;
  g.add(pot);

  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.032, 8, 20), rimMat);
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 0.41;
  g.add(rim);

  const soil = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.03, 14), soilMat);
  soil.position.y = 0.395;
  g.add(soil);

  // Layered arching broad leaves
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2 + (i % 2) * 0.22;
    const tilt = i < 4 ? 0.32 : 0.68;
    const h = i < 4 ? 0.62 : 0.52;
    const stem = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.016, h * 0.65, 6),
      leafDark
    );
    stem.position.set(Math.cos(angle) * 0.06, 0.52 + (i < 4 ? 0.08 : 0), Math.sin(angle) * 0.06);
    stem.rotation.z = -Math.cos(angle) * tilt;
    stem.rotation.x = Math.sin(angle) * tilt;
    g.add(stem);

    const leaf = new THREE.Mesh(
      new THREE.SphereGeometry(0.145, 10, 8),
      i % 2 === 0 ? leafLight : leafDark
    );
    leaf.scale.set(0.7, 0.18, 1.45);
    const r = i < 4 ? 0.18 : 0.3;
    leaf.position.set(Math.cos(angle) * r, i < 4 ? 0.85 : 0.68, Math.sin(angle) * r);
    leaf.rotation.y = -angle + Math.PI / 2;
    leaf.rotation.x = tilt * 0.55;
    leaf.castShadow = true;
    g.add(leaf);
  }

  g.scale.setScalar(scale);
  return g;
}

/** Overhead galvanized metal ladder cable tray running under the cream ceiling. */
export function createCableTray(length: number, width = 0.82, x = 0, y = 4.45, z = 0, ry = 0): THREE.Group {
  const g = new THREE.Group();
  const metalMat = new THREE.MeshStandardMaterial({ color: '#6b757b', roughness: 0.45, metalness: 0.58 });
  const railMat = new THREE.MeshStandardMaterial({ color: '#586167', roughness: 0.42, metalness: 0.62 });

  for (const side of [-width / 2, width / 2]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(length, 0.09, 0.06), railMat);
    rail.position.set(0, 0, side);
    g.add(rail);
  }

  const rungSpacing = 0.72;
  const count = Math.floor(length / rungSpacing);
  for (let i = 0; i <= count; i++) {
    const rx = -length / 2 + i * rungSpacing;
    const rung = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.035, width), metalMat);
    rung.position.set(rx, -0.025, 0);
    g.add(rung);
  }

  // Subtle vertical hanger rods to ceiling
  for (let hx = -length / 2 + 1.5; hx <= length / 2 - 1.5; hx += 4.5) {
    for (const side of [-width / 2, width / 2]) {
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.58, 6), railMat);
      rod.position.set(hx, 0.29, side);
      g.add(rod);
    }
  }

  g.position.set(x, y, z);
  g.rotation.y = ry;
  return g;
}

/**
 * Heavy circular vault-style exit airlock door with 6 radial locking spokes & hub wheel
 * matching the reference image.
 */
export function createVaultAirlockDoor(radius = 1.44): THREE.Group {
  const door = new THREE.Group();
  const steelMat = new THREE.MeshStandardMaterial({ color: '#aeb6bc', roughness: 0.42, metalness: 0.52 });
  const darkSteelMat = new THREE.MeshStandardMaterial({ color: '#566168', roughness: 0.46, metalness: 0.58 });

  const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, 0.22, 36), steelMat);
  disc.rotation.x = Math.PI / 2;
  disc.castShadow = true;
  door.add(disc);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.74, 0.055, 10, 32), darkSteelMat);
  innerRing.position.z = 0.12;
  door.add(innerRing);

  // 6 chunky radial locking ribs
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const rib = new THREE.Mesh(new THREE.BoxGeometry(0.16, radius * 1.0, 0.09), darkSteelMat);
    rib.position.set(Math.cos(a) * radius * 0.5, Math.sin(a) * radius * 0.5, 0.12);
    rib.rotation.z = a - Math.PI / 2;
    door.add(rib);
  }

  // Center wheel hub
  const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.18, 20), darkSteelMat);
  hub.rotation.x = Math.PI / 2;
  hub.position.z = 0.16;
  door.add(hub);

  const centerCap = new THREE.Mesh(
    new THREE.TorusGeometry(0.22, 0.032, 8, 20),
    new THREE.MeshStandardMaterial({ color: '#d8dedd', roughness: 0.35, metalness: 0.65 })
  );
  centerCap.position.z = 0.25;
  door.add(centerCap);

  return door;
}

/** Cozy orange-amber latched Mystery Crate with soft sky-blue lid glow seam. */
export function createMysteryCrate(): { group: THREE.Group; glowBar: THREE.Mesh } {
  const g = new THREE.Group();
  const bodyMat = new THREE.MeshStandardMaterial({ color: '#df8c3c', roughness: 0.48, metalness: 0.14 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#5b6369', roughness: 0.45, metalness: 0.5 });

  const base = new THREE.Mesh(createBeveledBoxGeometry(1.18, 0.62, 0.88, 0.1, 0.03, 2), bodyMat);
  base.position.y = 0.31;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  const lid = new THREE.Mesh(createBeveledBoxGeometry(1.24, 0.28, 0.94, 0.12, 0.03, 2), bodyMat);
  lid.position.y = 0.78;
  lid.castShadow = true;
  g.add(lid);

  // Steel corner brackets
  for (const sx of [-0.54, 0.54]) {
    for (const sz of [-0.39, 0.39]) {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.64, 0.14), trimMat);
      cap.position.set(sx, 0.32, sz);
      g.add(cap);
    }
  }

  // Front steel clasp plate
  const clasp = new THREE.Mesh(createBeveledBoxGeometry(0.32, 0.28, 0.12, 0.04, 0.015, 1), trimMat);
  clasp.position.set(0, 0.66, 0.44);
  g.add(clasp);

  // Soft glowing sky-blue seam under lid
  const glowBar = new THREE.Mesh(
    new THREE.BoxGeometry(1.12, 0.075, 0.82),
    new THREE.MeshStandardMaterial({
      color: '#a8ebff',
      emissive: '#5eb8e8',
      emissiveIntensity: 0.75,
      roughness: 0.2
    })
  );
  glowBar.position.y = 0.635;
  g.add(glowBar);

  return { group: g, glowBar };
}

/**
 * Miniature eco-energy diorama inside the glass Gyaan Ka Sagar dome:
 * pastel green island, tiny white cooling towers, and slowly spinning wind turbines!
 */
export function createEcoMiniWorld(): { group: THREE.Group; turbines: THREE.Group[] } {
  const g = new THREE.Group();
  const turbines: THREE.Group[] = [];

  const ground = new THREE.Mesh(
    new THREE.CylinderGeometry(1.06, 1.06, 0.12, 28),
    new THREE.MeshStandardMaterial({ color: '#78b882', roughness: 0.85 })
  );
  ground.position.y = 0.06;
  g.add(ground);

  const pond = new THREE.Mesh(
    new THREE.CircleGeometry(0.46, 20),
    new THREE.MeshStandardMaterial({ color: '#6fd3d8', roughness: 0.25, emissive: '#3eaab0', emissiveIntensity: 0.18 })
  );
  pond.rotation.x = -Math.PI / 2;
  pond.position.set(0.28, 0.125, 0.24);
  g.add(pond);

  // Two cute tiny white cooling towers
  const towerMat = new THREE.MeshStandardMaterial({ color: '#eef2f0', roughness: 0.48 });
  const stripeMat = new THREE.MeshStandardMaterial({ color: '#42b883', roughness: 0.5 });
  for (const [tx, tz, s] of [
    [-0.12, -0.18, 1.0],
    [0.34, -0.22, 0.8]
  ]) {
    const t = new THREE.Mesh(new THREE.CylinderGeometry(0.11 * s, 0.17 * s, 0.44 * s, 16), towerMat);
    t.position.set(tx, 0.12 + 0.22 * s, tz);
    g.add(t);
    const band = new THREE.Mesh(new THREE.CylinderGeometry(0.12 * s, 0.125 * s, 0.05 * s, 16), stripeMat);
    band.position.set(tx, 0.12 + 0.34 * s, tz);
    g.add(band);
  }

  // Three spinning white miniature wind turbines
  const turbineCoords: [number, number, number][] = [
    [-0.56, 0.16, 0.66],
    [-0.46, -0.42, 0.54],
    [0.54, 0.05, 0.58]
  ];
  turbineCoords.forEach(([x, z, h]) => {
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.032, h, 8), towerMat);
    mast.position.set(x, 0.12 + h / 2, z);
    g.add(mast);

    const rotor = new THREE.Group();
    rotor.position.set(x, 0.12 + h, z + 0.025);
    for (let b = 0; b < 3; b++) {
      const blade = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.24, 0.012), towerMat);
      const a = (b / 3) * Math.PI * 2;
      blade.position.set(Math.sin(a) * 0.11, Math.cos(a) * 0.11, 0);
      blade.rotation.z = -a;
      rotor.add(blade);
    }
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.032, 8, 8), stripeMat);
    rotor.add(hub);
    g.add(rotor);
    turbines.push(rotor);
  });

  // Soft tiny trees
  const treeColors = ['#4d9a5c', '#69b86c', '#e68c5a'];
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2 + 0.4;
    const tr = new THREE.Mesh(
      new THREE.ConeGeometry(0.085, 0.24, 7),
      new THREE.MeshStandardMaterial({ color: treeColors[i % treeColors.length], roughness: 0.65 })
    );
    tr.position.set(Math.cos(a) * 0.72, 0.24, Math.sin(a) * 0.72);
    g.add(tr);
  }

  return { group: g, turbines };
}

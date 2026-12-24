import * as THREE from 'three';
import { ROOM_1_NOC } from '../../data/room1Noc';
import type { DeviceDefinition } from '../../data/types';
import {
  createBeveledBoxGeometry,
  createCactusProp,
  createCctvCamera,
  createLabelSprite,
  createMugProp,
  createRollingChair,
  createTestTubeRack,
  createVaseProp,
  disposeObject3D,
  makeBoxCollider,
  tagInteractable,
  type AABB,
  type InteractableTarget,
  type RoomBuildResult
} from '../shared/geometryHelpers';
import {
  createCableTray,
  createEcoMiniWorld,
  createFloorPlantProp,
  createMysteryCrate,
  createVaultAirlockDoor
} from '../shared/labProps';
import {
  createCeilingGridTexture,
  createHazardStripeTexture,
  createMonitorSparklineTexture,
  createNocWallBoardTexture,
  createRaisedFloorTexture,
  createSignTexture,
  createWallPanelTexture,
  type AnimatedCanvasTexture
} from '../shared/textureGenerators';

/**
 * Room 1: Network Operations Centre (NOC)
 * 22m (W) x 18m (D) x 4.8m (H) — Sunlit cozy sage-teal, warm cream & amber lab
 * harmonized directly with the Room 2 reference aesthetic.
 */
export function buildRoom1Noc(): RoomBuildResult {
  const width = 22;
  const depth = 18;
  const height = 4.8;
  const hw = width / 2;
  const hd = depth / 2;

  const group = new THREE.Group();
  const colliders: AABB[] = [];
  const interactables: InteractableTarget[] = [];
  const animatedTextures: AnimatedCanvasTexture[] = [];
  const statusRings = new Map<string, THREE.Mesh>();
  const labelHelpers = new Map<
    string,
    { redraw: (t: string, accent: string, sub?: string) => void; title: string; accent: string }
  >();

  // --- Bright Warm Sunlit Studio Lighting ---
  const hemi = new THREE.HemisphereLight('#fffaf0', '#a3a899', 1.55);
  hemi.position.set(0, height, 0);
  group.add(hemi);

  const keyLight = new THREE.DirectionalLight('#fff2d6', 1.18);
  keyLight.position.set(5, 9.2, 6.2);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.left = -13;
  keyLight.shadow.camera.right = 13;
  keyLight.shadow.camera.top = 12;
  keyLight.shadow.camera.bottom = -12;
  keyLight.shadow.bias = -0.0007;
  group.add(keyLight);

  const coolantGlow = new THREE.PointLight('#9fe8ff', 1.7, 13, 1.6);
  coolantGlow.position.set(-7.4, 2.3, -2.0);
  group.add(coolantGlow);

  // --- Warm Cream Tiled Floor ---
  const floorTex = createRaisedFloorTexture('noc');
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72, metalness: 0.04 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // --- Warm Matte Sage-Teal Paneled Walls with Sunny Amber Mid-Band ---
  const wallTex = createWallPanelTexture('#4a7c6c', '#365f52', '#f4b942');
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.84, metalness: 0.04 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#3b4346', roughness: 0.54, metalness: 0.25 });

  const makeWall = (w: number, x: number, z: number, ry: number) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, height, 0.24), wallMat);
    wall.position.set(x, height / 2, z);
    wall.rotation.y = ry;
    wall.receiveShadow = true;
    group.add(wall);

    const baseboard = new THREE.Mesh(new THREE.BoxGeometry(w, 0.22, 0.3), trimMat);
    baseboard.position.set(x, 0.11, z);
    baseboard.rotation.y = ry;
    group.add(baseboard);

    const crown = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, 0.3), trimMat);
    crown.position.set(x, height - 0.1, z);
    crown.rotation.y = ry;
    group.add(crown);
  };

  makeWall(width, 0, -hd, 0);
  makeWall(width, 0, hd, Math.PI);
  makeWall(depth, -hw, 0, Math.PI / 2);
  makeWall(depth, hw, 0, -Math.PI / 2);

  // --- Warm Cream Acoustic Ceiling Grid + Recessed Warm Light Panels ---
  const ceilingTex = createCeilingGridTexture();
  const ceiling = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshStandardMaterial({ map: ceilingTex, roughness: 0.9 })
  );
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = height;
  group.add(ceiling);

  const ledMat = new THREE.MeshStandardMaterial({
    color: '#fff9e6',
    emissive: '#f5d27b',
    emissiveIntensity: 0.8,
    roughness: 0.2
  });
  for (const lz of [-4.6, 0.2, 4.9]) {
    for (const lx of [-5.8, 0, 5.8]) {
      const frame = new THREE.Mesh(createBeveledBoxGeometry(3.1, 0.1, 0.56, 0.08, 0.02, 1), trimMat);
      frame.position.set(lx, height - 0.06, lz);
      group.add(frame);
      const bar = new THREE.Mesh(new THREE.BoxGeometry(2.86, 0.06, 0.38), ledMat);
      bar.position.set(lx, height - 0.1, lz);
      group.add(bar);
    }
  }

  // Overhead cable ladder trays & pastel pipe headers
  group.add(createCableTray(19.5, 0.82, 0, height - 0.46, -4.4, 0));
  group.add(createCableTray(19.5, 0.72, 0, height - 0.46, 3.3, 0));

  const headerYellow = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.18, width - 0.6, 16),
    new THREE.MeshStandardMaterial({ color: '#e8b63a', roughness: 0.44, metalness: 0.18 })
  );
  headerYellow.rotation.z = Math.PI / 2;
  headerYellow.position.set(0, 4.12, 2.2);
  group.add(headerYellow);

  const headerAqua = new THREE.Mesh(
    new THREE.CylinderGeometry(0.14, 0.14, width - 0.6, 16),
    new THREE.MeshStandardMaterial({ color: '#5eb8e8', roughness: 0.4, metalness: 0.18 })
  );
  headerAqua.rotation.z = Math.PI / 2;
  headerAqua.position.set(0, 4.02, -2.0);
  group.add(headerAqua);

  const cctv = createCctvCamera();
  cctv.group.position.set(-7.2, height - 0.02, 5.8);
  group.add(cctv.group);

  // Subtle decorative round mat under dome
  const centerMatRing = new THREE.Mesh(
    new THREE.RingGeometry(2.3, 3.12, 48),
    new THREE.MeshStandardMaterial({ color: '#477363', roughness: 0.86, side: THREE.DoubleSide })
  );
  centerMatRing.rotation.x = -Math.PI / 2;
  centerMatRing.position.set(0, 0.012, -0.4);
  group.add(centerMatRing);

  // --- 1. Left Wall: 2 Sunlit Frosted Coolant/Data Columns with Curved Elbows ---
  const hazardTex = createHazardStripeTexture(4);
  const hazardMat = new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.65 });
  const bubbles: { mesh: THREE.Mesh; speed: number; baseY: number; phase: number }[] = [];

  const columnPositions: [number, number][] = [
    [-8.9, -4.4],
    [-8.9, 1.8]
  ];
  for (const [cx, cz] of columnPositions) {
    const colGroup = new THREE.Group();
    colGroup.position.set(cx, 0, cz);

    const apron = new THREE.Mesh(new THREE.PlaneGeometry(2.9, 2.9), hazardMat);
    apron.rotation.x = -Math.PI / 2;
    apron.position.y = 0.008;
    colGroup.add(apron);

    const capMat = new THREE.MeshStandardMaterial({ color: '#8f999d', roughness: 0.44, metalness: 0.48 });
    const botCap = new THREE.Mesh(new THREE.CylinderGeometry(1.12, 1.2, 0.44, 28), capMat);
    botCap.position.y = 0.22;
    botCap.castShadow = true;
    colGroup.add(botCap);

    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.12, 0.44, 28), capMat);
    topCap.position.y = height - 0.56;
    colGroup.add(topCap);

    const glassCore = new THREE.Mesh(
      new THREE.CylinderGeometry(0.98, 0.98, height - 1.24, 28),
      new THREE.MeshPhysicalMaterial({
        color: '#9ee8f5',
        emissive: '#5eb8e8',
        emissiveIntensity: 0.2,
        transparent: true,
        opacity: 0.55,
        roughness: 0.14
      })
    );
    glassCore.position.y = (height - 0.34) / 2;
    colGroup.add(glassCore);

    const bMat = new THREE.MeshBasicMaterial({ color: '#eefcff', transparent: true, opacity: 0.78 });
    for (let i = 0; i < 8; i++) {
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.06 + (i % 3) * 0.03, 10, 10), bMat);
      const a = (i / 8) * Math.PI * 2;
      b.position.set(Math.cos(a) * 0.56, 0.7 + (i * 0.38) % 2.9, Math.sin(a) * 0.56);
      colGroup.add(b);
      bubbles.push({ mesh: b, speed: 0.45 + (i % 4) * 0.14, baseY: 0.68, phase: i * 1.1 + cz });
    }

    // Copper overhead elbow
    const elbow = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, height - 0.34, 0),
      new THREE.Vector3(0, height - 0.18, 0.3),
      new THREE.Vector3(1.1, height - 0.18, 0.3)
    ]);
    colGroup.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(elbow, 12, 0.14, 10, false),
        new THREE.MeshStandardMaterial({ color: '#bf7440', roughness: 0.32, metalness: 0.68 })
      )
    );

    group.add(colGroup);
    colliders.push(makeBoxCollider(cx, cz, 2.25, 2.25, 0.15));
  }

  // --- 2. Back Left Wall: Animated Master NOC Wall Board ---
  const boardTex = createNocWallBoardTexture();
  animatedTextures.push(boardTex);
  const boardFrame = new THREE.Mesh(createBeveledBoxGeometry(6.8, 3.05, 0.24, 0.14, 0.04, 2), trimMat);
  boardFrame.position.set(-5.8, 2.55, -hd + 0.2);
  boardFrame.castShadow = true;
  group.add(boardFrame);

  const boardScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 2.68),
    new THREE.MeshBasicMaterial({ map: boardTex.texture })
  );
  boardScreen.position.set(-5.8, 2.55, -hd + 0.33);
  group.add(boardScreen);

  // --- 3. Centerpiece: Gyaan Ka Sagar Eco Mini-World Dome + Cream Podium ---
  const domeGroup = new THREE.Group();
  domeGroup.position.set(0, 0, -0.4);

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(1.48, 1.6, 0.32, 36),
    new THREE.MeshStandardMaterial({ color: '#dcd6c7', roughness: 0.5 })
  );
  plinth.position.y = 0.16;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  domeGroup.add(plinth);

  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(1.16, 0.9, 0.6, 32),
    new THREE.MeshStandardMaterial({ color: '#3b6478', roughness: 0.44, metalness: 0.25 })
  );
  bowl.position.y = 0.62;
  domeGroup.add(bowl);

  const miniWorld = createEcoMiniWorld();
  miniWorld.group.position.y = 0.9;
  domeGroup.add(miniWorld.group);

  const glassDome = new THREE.Mesh(
    new THREE.SphereGeometry(1.14, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshPhysicalMaterial({ color: '#e6f7fa', transparent: true, opacity: 0.26, roughness: 0.08 })
  );
  glassDome.position.y = 0.93;
  domeGroup.add(glassDome);

  const podium = new THREE.Group();
  podium.position.set(1.62, 0, 1.0);
  podium.rotation.y = -0.55;
  const podBase = new THREE.Mesh(
    createBeveledBoxGeometry(0.92, 0.92, 0.54, 0.08, 0.03, 2),
    new THREE.MeshStandardMaterial({ color: '#dcd6c7', roughness: 0.46 })
  );
  podBase.position.y = 0.46;
  podBase.castShadow = true;
  podium.add(podBase);

  const podCap = new THREE.Mesh(
    createBeveledBoxGeometry(1.02, 0.12, 0.68, 0.06, 0.025, 2),
    new THREE.MeshStandardMaterial({ color: '#475156', roughness: 0.45 })
  );
  podCap.position.set(0, 0.98, 0.03);
  podCap.rotation.x = 0.38;
  podium.add(podCap);

  const guideScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(0.84, 0.48),
    new THREE.MeshBasicMaterial({
      map: createSignTexture('GYAAN KA SAGAR', 'ROOM 1 · READ [E]', '#eee8d8', '#f4b942')
    })
  );
  guideScreen.position.set(0, 1.055, 0.07);
  guideScreen.rotation.x = -Math.PI / 2 + 0.38;
  podium.add(guideScreen);
  domeGroup.add(podium);

  const gyaanLabel = createLabelSprite('Gyaan Ka Sagar', '#f4b942', '3-Page Study Guide');
  gyaanLabel.sprite.position.set(0, 2.52, 0);
  domeGroup.add(gyaanLabel.sprite);

  tagInteractable(domeGroup, 'gyaan-1');
  group.add(domeGroup);
  colliders.push(makeBoxCollider(0, -0.4, 3.05, 3.05, 0.1));
  colliders.push(makeBoxCollider(1.62, 0.6, 1.05, 0.78, 0.1));
  labelHelpers.set('gyaan-1', { redraw: gyaanLabel.redraw, title: 'Gyaan Ka Sagar', accent: '#f4b942' });
  interactables.push({
    id: 'gyaan-1',
    kind: 'gyaan',
    label: 'Gyaan Ka Sagar',
    sublabel: 'Open 3-page NOC guide (0 pts)',
    accentHex: '#f4b942',
    position: new THREE.Vector3(0.4, 1.1, 0.65),
    hitObject: domeGroup,
    radius: 2.5
  });

  // --- 4. Right Wall: Cream Server Pods + Cozy Orange-Amber Mystery Crate ---
  const buildServerPod = (x: number, z: number, ry: number) => {
    const pod = new THREE.Group();
    pod.position.set(x, 0, z);
    pod.rotation.y = ry;
    const shell = new THREE.Mesh(
      createBeveledBoxGeometry(1.5, 2.75, 0.95, 0.12, 0.04, 2),
      new THREE.MeshStandardMaterial({ color: '#dcd6c7', roughness: 0.48, metalness: 0.16 })
    );
    shell.position.y = 1.375;
    shell.castShadow = true;
    pod.add(shell);

    const bay = new THREE.Mesh(
      new THREE.BoxGeometry(1.18, 2.25, 0.12),
      new THREE.MeshStandardMaterial({ color: '#394246', roughness: 0.4, metalness: 0.4 })
    );
    bay.position.set(0, 1.4, 0.45);
    pod.add(bay);

    const ledColors = ['#45c490', '#5eb8e8', '#f4b942', '#f27968'];
    for (let r = 0; r < 6; r++) {
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(0.96, 0.08, 0.04),
        new THREE.MeshStandardMaterial({
          color: ledColors[r % ledColors.length],
          emissive: ledColors[r % ledColors.length],
          emissiveIntensity: 0.35
        })
      );
      strip.position.set(0, 0.55 + r * 0.34, 0.52);
      pod.add(strip);
    }

    group.add(pod);
    colliders.push(makeBoxCollider(x, z, 1.65, 1.2, 0.1));
  };

  buildServerPod(8.4, -5.0, -Math.PI / 2 - 0.2);
  buildServerPod(8.4, -2.3, -Math.PI / 2 - 0.12);

  // Mystery Crate right side
  const mysteryCrate = createMysteryCrate();
  mysteryCrate.group.position.set(8.2, 0, 3.6);
  mysteryCrate.group.rotation.y = -Math.PI * 0.62;

  const mLabel = createLabelSprite('Mystery Box', '#f4b942', 'Optional Bonus (+20)');
  mLabel.sprite.position.set(0, 1.78, 0);
  mysteryCrate.group.add(mLabel.sprite);
  labelHelpers.set('mystery-1', { redraw: mLabel.redraw, title: 'Mystery Box', accent: '#f4b942' });

  tagInteractable(mysteryCrate.group, 'mystery-1');
  group.add(mysteryCrate.group);
  colliders.push(makeBoxCollider(8.2, 3.6, 1.4, 1.2, 0.1));
  interactables.push({
    id: 'mystery-1',
    kind: 'mystery',
    label: 'Mystery Box',
    sublabel: 'Real-world volunteer challenge (+20 / -7)',
    accentHex: '#f4b942',
    position: new THREE.Vector3(8.2, 0.85, 3.6),
    hitObject: mysteryCrate.group,
    radius: 1.9
  });

  // Lush terracotta floor plants
  const plantCoords: [number, number, number][] = [
    [9.3, 5.2, 1.22],
    [3.5, -6.9, 1.0],
    [-2.9, -6.9, 0.96],
    [-8.6, 6.2, 1.15],
    [-2.0, 5.1, 0.8]
  ];
  for (const [px, pz, s] of plantCoords) {
    const p = createFloorPlantProp(s);
    p.position.set(px, 0, pz);
    group.add(p);
  }

  // --- 5. Back Center: Heavy Vault-Style Exit Airlock Hatch (to Room 2) ---
  const exitGroup = new THREE.Group();
  exitGroup.position.set(0, 0, -hd + 0.35);

  const bulkhead = new THREE.Mesh(
    new THREE.TorusGeometry(1.75, 0.28, 16, 40),
    new THREE.MeshStandardMaterial({ color: '#b8c0c4', roughness: 0.42, metalness: 0.52 })
  );
  bulkhead.position.y = 1.85;
  bulkhead.castShadow = true;
  exitGroup.add(bulkhead);

  const statusTorusMat = new THREE.MeshStandardMaterial({
    color: '#f27968',
    emissive: '#f27968',
    emissiveIntensity: 0.5,
    roughness: 0.25
  });
  const statusTorus = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.06, 12, 40), statusTorusMat);
  statusTorus.position.set(0, 1.85, 0.22);
  exitGroup.add(statusTorus);

  const slidingDoor = createVaultAirlockDoor(1.44);
  slidingDoor.position.set(0, 1.85, 0.08);
  exitGroup.add(slidingDoor);

  const doorSignTex = createSignTexture('EXIT AIRLOCK', 'TO ROOM 2 · POWER', '#eee8d8', '#5eb8e8');
  const doorSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 0.86),
    new THREE.MeshBasicMaterial({ map: doorSignTex })
  );
  doorSign.position.set(0, 4.05, 0.2);
  exitGroup.add(doorSign);

  const exitLabel = createLabelSprite('Airlock → Room 2', '#f27968', 'Key #1 Required');
  exitLabel.sprite.position.set(0, 3.16, 0.45);
  exitGroup.add(exitLabel.sprite);

  tagInteractable(exitGroup, 'exit-1');
  group.add(exitGroup);
  colliders.push(makeBoxCollider(0, -hd + 0.5, 3.6, 1.0, 0.1));
  labelHelpers.set('exit-1', { redraw: exitLabel.redraw, title: 'Airlock → Room 2', accent: '#f27968' });
  interactables.push({
    id: 'exit-1',
    kind: 'exit',
    label: 'Exit Airlock → Room 2',
    sublabel: 'Solve door riddle & proceed',
    accentHex: '#45c490',
    position: new THREE.Vector3(0, 1.6, -hd + 1.4),
    hitObject: exitGroup,
    radius: 2.3
  });

  // --- 6. Five Warm Cream NOC Workstations ---
  const deskPlacements: { x: number; z: number; ry: number }[] = [
    { x: -4.2, z: -3.2, ry: 0.35 },
    { x: 4.3, z: -3.1, ry: -0.35 },
    { x: -4.8, z: 2.2, ry: 0.95 },
    { x: 4.6, z: 2.4, ry: -0.95 },
    { x: 0.0, z: 4.9, ry: Math.PI }
  ];

  ROOM_1_NOC.devices.forEach((dev: DeviceDefinition, idx: number) => {
    const place = deskPlacements[idx];
    const desk = new THREE.Group();
    desk.position.set(place.x, 0, place.z);
    desk.rotation.y = place.ry;

    const base = new THREE.Mesh(
      createBeveledBoxGeometry(2.05, 0.78, 0.92, 0.14, 0.04, 2),
      new THREE.MeshStandardMaterial({ color: '#ddd6c7', roughness: 0.5, metalness: 0.06 })
    );
    base.position.y = 0.39;
    base.castShadow = true;
    desk.add(base);

    const accentBar = new THREE.Mesh(
      createBeveledBoxGeometry(1.78, 0.1, 0.08, 0.04, 0.015, 1),
      new THREE.MeshStandardMaterial({ color: dev.accentHex, roughness: 0.38 })
    );
    accentBar.position.set(0, 0.54, 0.46);
    desk.add(accentBar);

    const top = new THREE.Mesh(
      createBeveledBoxGeometry(2.16, 0.09, 1.02, 0.1, 0.025, 2),
      new THREE.MeshStandardMaterial({ color: '#394246', roughness: 0.48, metalness: 0.22 })
    );
    top.position.y = 0.825;
    top.castShadow = true;
    desk.add(top);

    const stand = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.32, 0.12),
      new THREE.MeshStandardMaterial({ color: '#4d585e', metalness: 0.45 })
    );
    stand.position.set(0, 1.01, -0.18);
    desk.add(stand);

    const monitorBody = new THREE.Mesh(
      createBeveledBoxGeometry(1.18, 0.68, 0.09, 0.07, 0.02, 2),
      new THREE.MeshStandardMaterial({ color: '#2b3336', roughness: 0.38, metalness: 0.35 })
    );
    monitorBody.position.set(0, 1.32, -0.16);
    desk.add(monitorBody);

    const screenTex = createMonitorSparklineTexture(dev.shortLabel, dev.accentHex, idx * 1.3);
    animatedTextures.push(screenTex);
    const screen = new THREE.Mesh(
      new THREE.PlaneGeometry(1.06, 0.56),
      new THREE.MeshBasicMaterial({ map: screenTex.texture })
    );
    screen.position.set(0, 1.32, -0.105);
    desk.add(screen);

    const rack = createTestTubeRack();
    rack.position.set(-0.72, 0.87, 0.12);
    desk.add(rack);

    const prop =
      dev.propType === 'cactus'
        ? createCactusProp('#45c490')
        : dev.propType === 'vase'
          ? createVaseProp(dev.accentHex)
          : createMugProp(dev.accentHex);
    prop.position.set(0.76, 0.87, 0.15);
    desk.add(prop);

    const chair = createRollingChair('#396794');
    chair.position.set(0, 0, 0.92);
    chair.rotation.y = Math.PI + (idx % 2 === 0 ? 0.18 : -0.18);
    desk.add(chair);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.03, 8, 28),
      new THREE.MeshStandardMaterial({
        color: dev.accentHex,
        emissive: dev.accentHex,
        emissiveIntensity: 0.25,
        roughness: 0.35
      })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.set(0, 0.03, 0.05);
    desk.add(ring);
    statusRings.set(dev.id, ring);

    const label = createLabelSprite(dev.shortLabel, dev.accentHex, 'Press [E] · Quiz');
    label.sprite.position.set(0, 2.2, 0);
    desk.add(label.sprite);
    labelHelpers.set(dev.id, { redraw: label.redraw, title: dev.shortLabel, accent: dev.accentHex });

    tagInteractable(desk, dev.id);
    group.add(desk);
    colliders.push(makeBoxCollider(place.x, place.z, 2.1, 1.35, 0.1));
    interactables.push({
      id: dev.id,
      kind: 'device',
      deviceId: dev.id,
      label: dev.name,
      sublabel: dev.subtitle,
      accentHex: dev.accentHex,
      position: new THREE.Vector3(place.x, 1.25, place.z),
      hitObject: desk,
      radius: 1.9
    });
  });

  // --- Update Loop ---
  let lastStatusKey = '';
  const update = (elapsedSec: number, dtSec: number, sync: Parameters<RoomBuildResult['update']>[2]) => {
    for (const tex of animatedTextures) {
      tex.update(elapsedSec);
    }

    for (const b of bubbles) {
      b.mesh.position.y = b.baseY + ((elapsedSec * b.speed + b.phase) % 2.9);
    }

    for (const rotor of miniWorld.turbines) {
      rotor.rotation.z -= dtSec * 1.9;
    }

    const glowMat = mysteryCrate.glowBar.material as THREE.MeshStandardMaterial;
    glowMat.emissiveIntensity = 0.55 + 0.25 * Math.sin(elapsedSec * 2.2);

    const cctvMat = cctv.led.material as THREE.MeshBasicMaterial;
    cctvMat.color.set(Math.sin(elapsedSec * 3.2) > 0 ? '#f27968' : '#5e2e2a');

    slidingDoor.position.x = sync.airlockOpenProgress * 2.8;
    slidingDoor.position.z = 0.08 - sync.airlockOpenProgress * 0.25;

    const statusKey = JSON.stringify({
      d: sync.deviceStatuses,
      g: sync.gyaanRead,
      m: sync.mysteryResult,
      e: sync.exitUnlocked
    });
    if (statusKey !== lastStatusKey) {
      lastStatusKey = statusKey;

      for (const dev of ROOM_1_NOC.devices) {
        const st = sync.deviceStatuses[dev.id] ?? 'unstarted';
        const ring = statusRings.get(dev.id);
        const lh = labelHelpers.get(dev.id);
        if (ring) {
          const mat = ring.material as THREE.MeshStandardMaterial;
          if (st === 'completed') {
            mat.color.set('#45c490');
            mat.emissive.set('#45c490');
          } else if (st === 'skipped') {
            mat.color.set('#94a3b8');
            mat.emissive.set('#64748b');
          } else {
            mat.color.set(dev.accentHex);
            mat.emissive.set(dev.accentHex);
          }
        }
        if (lh) {
          const sub =
            st === 'completed'
              ? 'COMPLETED ✓'
              : st === 'skipped'
                ? 'SKIPPED (-10)'
                : st === 'in_progress'
                  ? 'IN PROGRESS…'
                  : 'Press [E] · Quiz';
          lh.redraw(lh.title, st === 'completed' ? '#45c490' : st === 'skipped' ? '#94a3b8' : lh.accent, sub);
        }
      }

      const gLh = labelHelpers.get('gyaan-1');
      if (gLh) {
        gLh.redraw('Gyaan Ka Sagar', sync.gyaanRead ? '#45c490' : '#f4b942', sync.gyaanRead ? 'Read ✓ · Reopen Anytime' : '3-Page Study Guide');
      }

      const mLh = labelHelpers.get('mystery-1');
      if (mLh) {
        mLh.redraw(
          'Mystery Box',
          sync.mysteryResult === 'passed' ? '#45c490' : sync.mysteryResult === 'failed' ? '#f27968' : '#f4b942',
          sync.mysteryResult === 'passed'
            ? 'PASSED (+20) ✓'
            : sync.mysteryResult === 'failed'
              ? 'FAILED (-7)'
              : 'Optional Bonus (+20)'
        );
      }

      const exitColor = sync.exitUnlocked ? '#45c490' : '#f27968';
      statusTorusMat.color.set(exitColor);
      statusTorusMat.emissive.set(exitColor);
      const eLh = labelHelpers.get('exit-1');
      if (eLh) {
        eLh.redraw(
          'Airlock → Room 2',
          exitColor,
          sync.exitUnlocked ? 'UNLOCKED · Press [E]' : 'Key #1 Required'
        );
      }
    }
  };

  const dispose = () => {
    for (const tex of animatedTextures) {
      tex.dispose();
    }
    disposeObject3D(group);
  };

  return {
    roomId: 1,
    group,
    width,
    depth,
    height,
    colliders,
    interactables,
    spawnPosition: new THREE.Vector3(0, 1.65, 7.2),
    spawnYaw: 0,
    update,
    dispose
  };
}

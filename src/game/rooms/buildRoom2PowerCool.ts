import * as THREE from 'three';
import { ROOM_2_POWER_COOLING } from '../../data/room2PowerCooling';
import type { DeviceDefinition } from '../../data/types';
import {
  createBeveledBoxGeometry,
  createHardhatProp,
  createLabelSprite,
  createLanternProp,
  createMiniFanProp,
  createRollingChair,
  createTestTubeRack,
  createThermometerProp,
  createWrenchMugProp,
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
  createRaisedFloorTexture,
  createSignTexture,
  createThermalWallBoardTexture,
  createUpsControlPanelTexture,
  createWallPanelTexture,
  type AnimatedCanvasTexture
} from '../shared/textureGenerators';

/**
 * Room 2: Power and Cooling Room
 * 24m (W) x 18m (D) x 5.0m (H) — Sunlit warm cream/sage-teal/mustard cozy industrial lab
 * modeled directly after the user's reference art!
 */
export function buildRoom2PowerCool(): RoomBuildResult {
  const width = 24;
  const depth = 18;
  const height = 5.0;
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
  const hemi = new THREE.HemisphereLight('#fff8e8', '#a89f8d', 1.55);
  hemi.position.set(0, height, 0);
  group.add(hemi);

  const keyLight = new THREE.DirectionalLight('#fff2d6', 1.18);
  keyLight.position.set(-4.5, 9.5, 6.5);
  keyLight.castShadow = true;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.left = -14;
  keyLight.shadow.camera.right = 14;
  keyLight.shadow.camera.top = 12;
  keyLight.shadow.camera.bottom = -12;
  keyLight.shadow.bias = -0.0007;
  group.add(keyLight);

  const tankAquaLight = new THREE.PointLight('#8ce9f2', 1.8, 13, 1.6);
  tankAquaLight.position.set(8.2, 2.3, -2.8);
  group.add(tankAquaLight);

  const domeWarmLight = new THREE.PointLight('#ffedc4', 1.2, 10, 1.7);
  domeWarmLight.position.set(0, 2.6, 0);
  group.add(domeWarmLight);

  // --- Warm Cream Tiled Floor ---
  const floorTex = createRaisedFloorTexture('power');
  const floor = new THREE.Mesh(
    new THREE.PlaneGeometry(width, depth),
    new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.72, metalness: 0.04 })
  );
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // --- Warm Sage-Teal Paneled Walls with Mustard-Yellow Mid-Wall Stripe ---
  const wallTex = createWallPanelTexture('#4a756a', '#35574e', '#e5b13a');
  const wallMat = new THREE.MeshStandardMaterial({ map: wallTex, roughness: 0.84, metalness: 0.04 });
  const trimMat = new THREE.MeshStandardMaterial({ color: '#3b4145', roughness: 0.54, metalness: 0.25 });

  const makeWall = (w: number, x: number, z: number, ry: number) => {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(w, height, 0.24), wallMat);
    wall.position.set(x, height / 2, z);
    wall.rotation.y = ry;
    wall.receiveShadow = true;
    group.add(wall);

    const baseboard = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, 0.3), trimMat);
    baseboard.position.set(x, 0.12, z);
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

  const lampMat = new THREE.MeshStandardMaterial({
    color: '#fff9e6',
    emissive: '#f5d27b',
    emissiveIntensity: 0.8,
    roughness: 0.2
  });
  for (const lz of [-4.6, 0.6, 5.4]) {
    for (const lx of [-6.4, 0, 6.4]) {
      const bezel = new THREE.Mesh(createBeveledBoxGeometry(3.2, 0.1, 0.62, 0.08, 0.02, 1), trimMat);
      bezel.position.set(lx, height - 0.06, lz);
      group.add(bezel);
      const panel = new THREE.Mesh(new THREE.BoxGeometry(2.94, 0.06, 0.42), lampMat);
      panel.position.set(lx, height - 0.1, lz);
      group.add(panel);
    }
  }

  // --- Overhead Metal Ladder Cable Trays ---
  group.add(createCableTray(21.5, 0.86, 0, height - 0.48, -4.6, 0));
  group.add(createCableTray(21.5, 0.78, 0, height - 0.48, 3.6, 0));

  // --- Overhead Color-Coded Pipes with Collars, Hangers & Curved Elbows ---
  const pipeCollarsMat = new THREE.MeshStandardMaterial({ color: '#586066', roughness: 0.45, metalness: 0.55 });
  const addOverheadPipe = (z: number, y: number, radius: number, color: string, isCopper = false) => {
    const mat = new THREE.MeshStandardMaterial({
      color,
      roughness: isCopper ? 0.34 : 0.44,
      metalness: isCopper ? 0.65 : 0.18
    });
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width - 0.6, 18), mat);
    pipe.rotation.z = Math.PI / 2;
    pipe.position.set(0, y, z);
    pipe.castShadow = true;
    group.add(pipe);

    for (const fx of [-8.2, -3.2, 2.2, 7.6]) {
      const flange = new THREE.Mesh(new THREE.CylinderGeometry(radius * 1.38, radius * 1.38, 0.14, 16), pipeCollarsMat);
      flange.rotation.z = Math.PI / 2;
      flange.position.set(fx, y, z);
      group.add(flange);

      const rodH = height - y;
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, rodH, 8), pipeCollarsMat);
      rod.position.set(fx, y + rodH / 2, z);
      group.add(rod);
    }
  };

  addOverheadPipe(2.15, 4.18, 0.21, '#e8b63a'); // Big safety-yellow header
  addOverheadPipe(-1.95, 4.1, 0.16, '#48a6a8'); // Teal-aqua chilled supply
  addOverheadPipe(-2.55, 4.02, 0.15, '#d67846'); // Terracotta-orange warm return
  addOverheadPipe(2.9, 4.3, 0.16, '#bf7440', true); // Brushed copper bus pipe

  // Subtle decorative round mat under centerpiece dome
  const centerFloorRing = new THREE.Mesh(
    new THREE.RingGeometry(2.3, 3.15, 48),
    new THREE.MeshStandardMaterial({ color: '#4d6f7a', roughness: 0.85, side: THREE.DoubleSide })
  );
  centerFloorRing.rotation.x = -Math.PI / 2;
  centerFloorRing.position.set(0, 0.012, -0.35);
  group.add(centerFloorRing);

  // Subtle cyan routing stripe ring connecting around workstations
  const floorAccentMat = new THREE.MeshBasicMaterial({ color: '#70d4df', transparent: true, opacity: 0.55 });
  const floorLoop = new THREE.Mesh(new THREE.RingGeometry(5.6, 5.72, 64), floorAccentMat);
  floorLoop.rotation.x = -Math.PI / 2;
  floorLoop.position.set(0, 0.01, -0.1);
  group.add(floorLoop);

  // --- Hero Left: Detailed Cream & Yellow UPS Power Unit (with Analog Gauges & Front Pipes!) ---
  const hazardTex = createHazardStripeTexture(4);
  const hazardMat = new THREE.MeshStandardMaterial({ map: hazardTex, roughness: 0.65 });

  const upsTex = createUpsControlPanelTexture();
  animatedTextures.push(upsTex);

  const buildHeroUpsUnit = (x: number, z: number, withFloorPipes: boolean) => {
    const unit = new THREE.Group();
    unit.position.set(x, 0, z);

    // Hazard stripe floor apron
    const apron = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 4.5), hazardMat);
    apron.rotation.x = -Math.PI / 2;
    apron.position.set(0.15, 0.008, 0);
    unit.add(apron);

    // Dark charcoal plinth base
    const base = new THREE.Mesh(
      createBeveledBoxGeometry(2.2, 0.3, 3.6, 0.14, 0.03, 2),
      new THREE.MeshStandardMaterial({ color: '#42474a', roughness: 0.55, metalness: 0.35 })
    );
    base.position.y = 0.15;
    base.castShadow = true;
    unit.add(base);

    // Cream steel body
    const body = new THREE.Mesh(
      createBeveledBoxGeometry(2.1, 2.75, 3.45, 0.18, 0.05, 2),
      new THREE.MeshStandardMaterial({ color: '#dcd6c7', roughness: 0.48, metalness: 0.18 })
    );
    body.position.y = 1.66;
    body.castShadow = true;
    body.receiveShadow = true;
    unit.add(body);

    // Dark top cap
    const topCap = new THREE.Mesh(
      createBeveledBoxGeometry(2.18, 0.24, 3.52, 0.14, 0.03, 2),
      new THREE.MeshStandardMaterial({ color: '#464b4e', roughness: 0.48, metalness: 0.4 })
    );
    topCap.position.y = 3.12;
    unit.add(topCap);

    // Detailed animated front panel (sits cleanly in front of yellow side wrap)
    const frontPanel = new THREE.Mesh(
      new THREE.PlaneGeometry(3.25, 2.66),
      new THREE.MeshBasicMaterial({ map: upsTex.texture })
    );
    frontPanel.rotation.y = Math.PI / 2;
    frontPanel.position.set(1.08, 1.68, 0);
    unit.add(frontPanel);

    // Vertical yellow safety side stripe wrap
    const yellowBand = new THREE.Mesh(
      new THREE.BoxGeometry(2.14, 0.46, 3.48),
      new THREE.MeshStandardMaterial({ color: '#e7af30', roughness: 0.44 })
    );
    yellowBand.position.y = 2.15;
    unit.add(yellowBand);

    // Overhead elbowed copper & teal pipes rising straight into ceiling headers!
    const copperMat = new THREE.MeshStandardMaterial({ color: '#bf7440', roughness: 0.32, metalness: 0.68 });
    const tealPipeMat = new THREE.MeshStandardMaterial({ color: '#48a6a8', roughness: 0.4, metalness: 0.2 });

    const upCurve1 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.1, 3.22, -0.7),
      new THREE.Vector3(0.1, 4.1, -0.7),
      new THREE.Vector3(0.85, 4.3, -0.7)
    ]);
    unit.add(new THREE.Mesh(new THREE.TubeGeometry(upCurve1, 14, 0.14, 12, false), copperMat));

    const upCurve2 = new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.2, 3.22, 0.6),
      new THREE.Vector3(-0.2, 4.02, 0.6),
      new THREE.Vector3(0.75, 4.12, 0.6)
    ]);
    unit.add(new THREE.Mesh(new THREE.TubeGeometry(upCurve2, 14, 0.13, 12, false), tealPipeMat));

    // Curved front copper + teal pipes emerging into the floor!
    if (withFloorPipes) {
      const frontCopper = new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.06, 0.56, 0.32),
        new THREE.Vector3(1.36, 0.44, 0.32),
        new THREE.Vector3(1.42, 0.02, 0.32)
      ]);
      unit.add(new THREE.Mesh(new THREE.TubeGeometry(frontCopper, 12, 0.08, 10, false), copperMat));

      const frontTeal = new THREE.CatmullRomCurve3([
        new THREE.Vector3(1.06, 0.56, -0.32),
        new THREE.Vector3(1.36, 0.42, -0.32),
        new THREE.Vector3(1.42, 0.02, -0.32)
      ]);
      unit.add(new THREE.Mesh(new THREE.TubeGeometry(frontTeal, 12, 0.08, 10, false), tealPipeMat));

      // Floor yellow-black cable protector bump
      const bump = new THREE.Mesh(
        createBeveledBoxGeometry(2.8, 0.12, 0.36, 0.05, 0.02, 1),
        hazardMat
      );
      bump.position.set(2.85, 0.06, -1.65);
      unit.add(bump);
    }

    group.add(unit);
    colliders.push(makeBoxCollider(x, z, 2.35, 3.65, 0.15));
  };

  buildHeroUpsUnit(-10.1, 2.0, true);
  buildHeroUpsUnit(-10.1, -3.5, false);

  // --- Back Right: 2 Giant Frosted Aqua Cooling Tanks with Spinning 3D Fans & Copper Elbows ---
  const spinningFans: THREE.Group[] = [];
  const bubbles: { mesh: THREE.Mesh; speed: number; baseY: number; phase: number }[] = [];

  const buildCoolingTank = (x: number, z: number, ry: number) => {
    const tank = new THREE.Group();
    tank.position.set(x, 0, z);
    tank.rotation.y = ry;

    const capMat = new THREE.MeshStandardMaterial({ color: '#8f999d', roughness: 0.44, metalness: 0.48 });
    const botCap = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.44, 0.44, 28), capMat);
    botCap.position.y = 0.22;
    botCap.castShadow = true;
    tank.add(botCap);

    const topCap = new THREE.Mesh(new THREE.CylinderGeometry(1.42, 1.38, 0.44, 28), capMat);
    topCap.position.y = 3.56;
    tank.add(topCap);

    const liquid = new THREE.Mesh(
      new THREE.CylinderGeometry(1.26, 1.26, 2.95, 28),
      new THREE.MeshPhysicalMaterial({
        color: '#8ee5eb',
        emissive: '#4cc9d8',
        emissiveIntensity: 0.25,
        transparent: true,
        opacity: 0.62,
        roughness: 0.15,
        metalness: 0.05
      })
    );
    liquid.position.y = 1.92;
    tank.add(liquid);

    // Subtle rising bubbles
    const bMat = new THREE.MeshBasicMaterial({ color: '#e9fbff', transparent: true, opacity: 0.72 });
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      const b = new THREE.Mesh(new THREE.SphereGeometry(0.065 + (i % 3) * 0.025, 8, 8), bMat);
      b.position.set(Math.cos(a) * 0.72, 0.6 + (i * 0.32) % 2.4, Math.sin(a) * 0.72);
      tank.add(b);
      bubbles.push({ mesh: b, speed: 0.48 + (i % 3) * 0.14, baseY: 0.62, phase: i * 1.1 + x });
    }

    // Circular intake fan housing on front
    const rim = new THREE.Mesh(
      new THREE.TorusGeometry(0.76, 0.11, 12, 28),
      new THREE.MeshStandardMaterial({ color: '#647278', roughness: 0.42, metalness: 0.55 })
    );
    rim.position.set(0, 1.65, 1.32);
    tank.add(rim);

    const fanHub = new THREE.Group();
    fanHub.position.set(0, 1.65, 1.3);
    const bladeMat = new THREE.MeshStandardMaterial({ color: '#45545c', roughness: 0.38, metalness: 0.5 });
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2;
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.36, 0.08), bladeMat);
      spoke.rotation.z = a;
      fanHub.add(spoke);
    }
    tank.add(fanHub);
    spinningFans.push(fanHub);

    // Curved copper feeder elbow to ceiling
    const elbow = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 3.78, 0),
      new THREE.Vector3(0, 4.25, 0),
      new THREE.Vector3(0, 4.35, -0.75)
    ]);
    tank.add(
      new THREE.Mesh(
        new THREE.TubeGeometry(elbow, 12, 0.17, 12, false),
        new THREE.MeshStandardMaterial({ color: '#bf7440', roughness: 0.32, metalness: 0.68 })
      )
    );

    group.add(tank);
    colliders.push(makeBoxCollider(x, z, 2.85, 2.85, 0.15));
  };

  buildCoolingTank(9.5, -4.6, -0.55);
  buildCoolingTank(10.0, 0.2, -1.25);

  // --- Back Left Wall: Live Thermal & PUE Telemetry Board ---
  const thermalTex = createThermalWallBoardTexture();
  animatedTextures.push(thermalTex);
  const boardFrame = new THREE.Mesh(createBeveledBoxGeometry(6.8, 3.05, 0.24, 0.14, 0.04, 2), trimMat);
  boardFrame.position.set(-6.4, 2.55, -hd + 0.2);
  boardFrame.castShadow = true;
  group.add(boardFrame);

  const boardScreen = new THREE.Mesh(
    new THREE.PlaneGeometry(6.4, 2.68),
    new THREE.MeshBasicMaterial({ map: thermalTex.texture })
  );
  boardScreen.position.set(-6.4, 2.55, -hd + 0.33);
  group.add(boardScreen);

  // --- Centerpiece: Gyaan Ka Sagar Eco/Hydro Mini-World Dome (Wind Turbines + Cooling Towers!) ---
  const domeGroup = new THREE.Group();
  domeGroup.position.set(0, 0, -0.35);

  const plinth = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.62, 0.32, 36),
    new THREE.MeshStandardMaterial({ color: '#dcd6c7', roughness: 0.5 })
  );
  plinth.position.y = 0.16;
  plinth.castShadow = true;
  plinth.receiveShadow = true;
  domeGroup.add(plinth);

  const bowl = new THREE.Mesh(
    new THREE.CylinderGeometry(1.16, 0.92, 0.62, 32),
    new THREE.MeshStandardMaterial({ color: '#476880', roughness: 0.44, metalness: 0.28 })
  );
  bowl.position.y = 0.62;
  domeGroup.add(bowl);

  const copperRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.16, 0.065, 12, 36),
    new THREE.MeshStandardMaterial({ color: '#d48640', roughness: 0.32, metalness: 0.72 })
  );
  copperRing.rotation.x = Math.PI / 2;
  copperRing.position.y = 0.93;
  domeGroup.add(copperRing);

  const miniWorld = createEcoMiniWorld();
  miniWorld.group.position.y = 0.9;
  domeGroup.add(miniWorld.group);

  const glassDome = new THREE.Mesh(
    new THREE.SphereGeometry(1.14, 32, 20, 0, Math.PI * 2, 0, Math.PI / 2),
    new THREE.MeshPhysicalMaterial({ color: '#e6f7fa', transparent: true, opacity: 0.26, roughness: 0.08 })
  );
  glassDome.position.y = 0.93;
  domeGroup.add(glassDome);

  // Cream & charcoal reading podium
  const podium = new THREE.Group();
  podium.position.set(1.65, 0, 1.05);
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
      map: createSignTexture('GYAAN KA SAGAR', 'ROOM 2 · READ [E]', '#eee8d8', '#4cc9d8')
    })
  );
  guideScreen.position.set(0, 1.055, 0.07);
  guideScreen.rotation.x = -Math.PI / 2 + 0.38;
  podium.add(guideScreen);
  domeGroup.add(podium);

  const gyaanLabel = createLabelSprite('Gyaan Ka Sagar', '#4cc9d8', 'Power & PUE Guide');
  gyaanLabel.sprite.position.set(0, 2.52, 0);
  domeGroup.add(gyaanLabel.sprite);

  tagInteractable(domeGroup, 'gyaan-2');
  group.add(domeGroup);
  colliders.push(makeBoxCollider(0, -0.35, 3.1, 3.1, 0.1));
  colliders.push(makeBoxCollider(1.65, 0.7, 1.05, 0.78, 0.1));
  labelHelpers.set('gyaan-2', { redraw: gyaanLabel.redraw, title: 'Gyaan Ka Sagar', accent: '#4cc9d8' });
  interactables.push({
    id: 'gyaan-2',
    kind: 'gyaan',
    label: 'Gyaan Ka Sagar',
    sublabel: 'Open 3-page Power & Cooling guide (0 pts)',
    accentHex: '#4cc9d8',
    position: new THREE.Vector3(0.4, 1.1, 0.7),
    hitObject: domeGroup,
    radius: 2.5
  });

  // --- Back Right Corner: Cozy Orange-Amber Mystery Crate + Potted Plant ---
  const mysteryCrate = createMysteryCrate();
  mysteryCrate.group.position.set(8.8, 0, 5.2);
  mysteryCrate.group.rotation.y = -Math.PI * 0.65;

  const mLabel = createLabelSprite('Mystery Box', '#f3a13b', 'Optional Bonus (+20)');
  mLabel.sprite.position.set(0, 1.78, 0);
  mysteryCrate.group.add(mLabel.sprite);
  labelHelpers.set('mystery-2', { redraw: mLabel.redraw, title: 'Mystery Box', accent: '#f3a13b' });

  tagInteractable(mysteryCrate.group, 'mystery-2');
  group.add(mysteryCrate.group);
  colliders.push(makeBoxCollider(8.8, 5.2, 1.4, 1.2, 0.1));
  interactables.push({
    id: 'mystery-2',
    kind: 'mystery',
    label: 'Mystery Box',
    sublabel: 'Real-world volunteer challenge (+20 / -7)',
    accentHex: '#f3a13b',
    position: new THREE.Vector3(8.8, 0.85, 5.2),
    hitObject: mysteryCrate.group,
    radius: 1.9
  });

  // --- Decorative Lush Terracotta Floor Plants Around the Lab ---
  const plantCoords: [number, number, number][] = [
    [10.2, 6.2, 1.28],
    [3.8, -6.9, 1.05],
    [-3.1, -6.9, 0.95],
    [-9.2, 6.3, 1.18],
    [2.1, 5.2, 0.82]
  ];
  for (const [px, pz, s] of plantCoords) {
    const p = createFloorPlantProp(s);
    p.position.set(px, 0, pz);
    group.add(p);
  }

  // --- Front Wall: Sealed Entry Airlock (ROOM 1 SEALED — NO RETURN) ---
  const sealedGroup = new THREE.Group();
  sealedGroup.position.set(0, 0, hd - 0.35);
  sealedGroup.rotation.y = Math.PI;

  const sRing = new THREE.Mesh(
    new THREE.TorusGeometry(1.66, 0.25, 14, 36),
    new THREE.MeshStandardMaterial({ color: '#9aa4aa', roughness: 0.45, metalness: 0.5 })
  );
  sRing.position.y = 1.82;
  sealedGroup.add(sRing);

  const sDoor = createVaultAirlockDoor(1.42);
  sDoor.position.set(0, 1.82, 0.08);
  sealedGroup.add(sDoor);

  const sWarnTorus = new THREE.Mesh(
    new THREE.TorusGeometry(1.46, 0.055, 10, 32),
    new THREE.MeshStandardMaterial({ color: '#ee7482', emissive: '#e05363', emissiveIntensity: 0.48 })
  );
  sWarnTorus.position.set(0, 1.82, 0.22);
  sealedGroup.add(sWarnTorus);

  const sSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.65, 0.86),
    new THREE.MeshBasicMaterial({ map: createSignTexture('ROOM 1 SEALED', 'NO RETURN ALLOWED', '#eee8d8', '#ee7482') })
  );
  sSign.position.set(0, 3.92, 0.2);
  sealedGroup.add(sSign);

  tagInteractable(sealedGroup, 'sealed-entry');
  group.add(sealedGroup);
  colliders.push(makeBoxCollider(0, hd - 0.5, 3.4, 1.0, 0.1));
  interactables.push({
    id: 'sealed-entry',
    kind: 'sealed_entry',
    label: 'Sealed Hatch (Room 1)',
    sublabel: 'Permanently locked — no return allowed',
    accentHex: '#ee7482',
    position: new THREE.Vector3(0, 1.5, hd - 1.3),
    hitObject: sealedGroup,
    radius: 2.3
  });

  // --- Back Center: Heavy Vault-Style Exit Airlock (to Room 3 Preview Finish) ---
  const exitGroup = new THREE.Group();
  exitGroup.position.set(0, 0, -hd + 0.35);

  const bulkhead = new THREE.Mesh(
    new THREE.TorusGeometry(1.78, 0.28, 16, 40),
    new THREE.MeshStandardMaterial({ color: '#b8c0c4', roughness: 0.42, metalness: 0.52 })
  );
  bulkhead.position.y = 1.85;
  bulkhead.castShadow = true;
  exitGroup.add(bulkhead);

  const exitStatusMat = new THREE.MeshStandardMaterial({
    color: '#ee7482',
    emissive: '#ee7482',
    emissiveIntensity: 0.5,
    roughness: 0.25
  });
  const exitStatusRing = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.06, 12, 40), exitStatusMat);
  exitStatusRing.position.set(0, 1.85, 0.22);
  exitGroup.add(exitStatusRing);

  const exitDoor = createVaultAirlockDoor(1.44);
  exitDoor.position.set(0, 1.85, 0.08);
  exitGroup.add(exitDoor);

  const exitSign = new THREE.Mesh(
    new THREE.PlaneGeometry(2.65, 0.88),
    new THREE.MeshBasicMaterial({ map: createSignTexture('EXIT AIRLOCK', 'TO ROOM 3 · SERVERS', '#eee8d8', '#4cc9d8') })
  );
  exitSign.position.set(0, 4.08, 0.2);
  exitGroup.add(exitSign);

  const exitLabel = createLabelSprite('Airlock → Room 3', '#ee7482', 'Key #2 Required');
  exitLabel.sprite.position.set(0, 3.16, 0.45);
  exitGroup.add(exitLabel.sprite);

  tagInteractable(exitGroup, 'exit-2');
  group.add(exitGroup);
  colliders.push(makeBoxCollider(0, -hd + 0.5, 3.6, 1.0, 0.1));
  labelHelpers.set('exit-2', { redraw: exitLabel.redraw, title: 'Airlock → Room 3', accent: '#ee7482' });
  interactables.push({
    id: 'exit-2',
    kind: 'exit',
    label: 'Exit Airlock → Room 3',
    sublabel: 'Solve final preview riddle',
    accentHex: '#42c295',
    position: new THREE.Vector3(0, 1.6, -hd + 1.4),
    hitObject: exitGroup,
    radius: 2.3
  });

  // --- Five Chunky Warm Cream Workstations ---
  const deskPlacements: { x: number; z: number; ry: number }[] = [
    { x: -4.6, z: -3.2, ry: 0.34 },
    { x: 4.8, z: -3.0, ry: -0.34 },
    { x: -5.0, z: 2.5, ry: 0.92 },
    { x: 5.0, z: 2.4, ry: -0.92 },
    { x: 0.0, z: 4.6, ry: Math.PI }
  ];

  ROOM_2_POWER_COOLING.devices.forEach((dev: DeviceDefinition, idx: number) => {
    const place = deskPlacements[idx];
    const desk = new THREE.Group();
    desk.position.set(place.x, 0, place.z);
    desk.rotation.y = place.ry;

    const base = new THREE.Mesh(
      createBeveledBoxGeometry(2.08, 0.78, 0.92, 0.14, 0.04, 2),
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
      createBeveledBoxGeometry(2.18, 0.09, 1.04, 0.1, 0.025, 2),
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

    const monBody = new THREE.Mesh(
      createBeveledBoxGeometry(1.18, 0.68, 0.09, 0.07, 0.02, 2),
      new THREE.MeshStandardMaterial({ color: '#2b3336', roughness: 0.38, metalness: 0.35 })
    );
    monBody.position.set(0, 1.32, -0.16);
    desk.add(monBody);

    const screenTex = createMonitorSparklineTexture(dev.shortLabel, dev.accentHex, idx * 1.9 + 5);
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
      dev.propType === 'lantern'
        ? createLanternProp(dev.accentHex)
        : dev.propType === 'hardhat'
          ? createHardhatProp()
          : dev.propType === 'fan'
            ? createMiniFanProp()
            : dev.propType === 'thermometer'
              ? createThermometerProp()
              : createWrenchMugProp();
    prop.position.set(0.76, 0.87, 0.14);
    desk.add(prop);

    const chair = createRollingChair('#396794');
    chair.position.set(0, 0, 0.92);
    chair.rotation.y = Math.PI + (idx % 2 === 0 ? -0.15 : 0.15);
    desk.add(chair);

    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.96, 0.03, 8, 28),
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

    for (const fan of spinningFans) {
      fan.rotation.z += dtSec * 1.4;
    }

    for (const rotor of miniWorld.turbines) {
      rotor.rotation.z -= dtSec * 1.9;
    }

    for (const b of bubbles) {
      b.mesh.position.y = b.baseY + ((elapsedSec * b.speed + b.phase) % 2.55);
    }

    // Gentle pulse on Mystery Box glowing lid seam
    const glowMat = mysteryCrate.glowBar.material as THREE.MeshStandardMaterial;
    glowMat.emissiveIntensity = 0.55 + 0.25 * Math.sin(elapsedSec * 2.2);

    exitDoor.position.x = sync.airlockOpenProgress * 2.8;
    exitDoor.position.z = 0.08 - sync.airlockOpenProgress * 0.25;

    const statusKey = JSON.stringify({
      d: sync.deviceStatuses,
      g: sync.gyaanRead,
      m: sync.mysteryResult,
      e: sync.exitUnlocked
    });
    if (statusKey !== lastStatusKey) {
      lastStatusKey = statusKey;

      for (const dev of ROOM_2_POWER_COOLING.devices) {
        const st = sync.deviceStatuses[dev.id] ?? 'unstarted';
        const ring = statusRings.get(dev.id);
        const lh = labelHelpers.get(dev.id);
        if (ring) {
          const mat = ring.material as THREE.MeshStandardMaterial;
          if (st === 'completed') {
            mat.color.set('#42c295');
            mat.emissive.set('#42c295');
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
          lh.redraw(lh.title, st === 'completed' ? '#42c295' : st === 'skipped' ? '#94a3b8' : lh.accent, sub);
        }
      }

      const gLh = labelHelpers.get('gyaan-2');
      if (gLh) {
        gLh.redraw('Gyaan Ka Sagar', sync.gyaanRead ? '#42c295' : '#4cc9d8', sync.gyaanRead ? 'Read ✓ · Reopen Anytime' : 'Power & PUE Guide');
      }

      const mLh = labelHelpers.get('mystery-2');
      if (mLh) {
        mLh.redraw(
          'Mystery Box',
          sync.mysteryResult === 'passed' ? '#42c295' : sync.mysteryResult === 'failed' ? '#ee7482' : '#f3a13b',
          sync.mysteryResult === 'passed'
            ? 'PASSED (+20) ✓'
            : sync.mysteryResult === 'failed'
              ? 'FAILED (-7)'
              : 'Optional Bonus (+20)'
        );
      }

      const exitColor = sync.exitUnlocked ? '#42c295' : '#ee7482';
      exitStatusMat.color.set(exitColor);
      exitStatusMat.emissive.set(exitColor);
      const eLh = labelHelpers.get('exit-2');
      if (eLh) {
        eLh.redraw(
          'Airlock → Room 3',
          exitColor,
          sync.exitUnlocked ? 'UNLOCKED · Press [E]' : 'Key #2 Required'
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
    roomId: 2,
    group,
    width,
    depth,
    height,
    colliders,
    interactables,
    spawnPosition: new THREE.Vector3(0, 1.65, 6.7),
    spawnYaw: 0,
    update,
    dispose
  };
}

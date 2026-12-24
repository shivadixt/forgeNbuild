import * as THREE from 'three';
import { roundRectPath } from './geometryHelpers';

export interface AnimatedCanvasTexture {
  texture: THREE.CanvasTexture;
  update: (elapsedSec: number) => void;
  dispose: () => void;
}

/** Bright warm cream/ivory anti-static raised floor tiles with subtle routing stripes. */
export function createRaisedFloorTexture(variant: 'noc' | 'power'): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#d9d3c5';
  ctx.fillRect(0, 0, 1024, 1024);

  const tiles = 8;
  const size = 1024 / tiles;
  for (let y = 0; y < tiles; y++) {
    for (let x = 0; x < tiles; x++) {
      const shade = (x + y) % 2 === 0 ? '#e6e0d3' : '#dfd9cb';
      ctx.fillStyle = shade;
      ctx.fillRect(x * size + 2, y * size + 2, size - 4, size - 4);

      // Subtle warm terrazzo flecks
      ctx.fillStyle = 'rgba(110, 102, 88, 0.08)';
      for (let i = 0; i < 6; i++) {
        const sx = x * size + ((i * 37 + x * 19 + y * 13) % (size - 16)) + 8;
        const sy = y * size + ((i * 53 + x * 29 + y * 7) % (size - 16)) + 8;
        ctx.fillRect(sx, sy, 3, 3);
      }

      ctx.strokeStyle = 'rgba(92, 86, 74, 0.2)';
      ctx.lineWidth = 2;
      ctx.strokeRect(x * size + 1, y * size + 1, size - 2, size - 2);
    }
  }

  if (variant === 'noc') {
    ctx.fillStyle = 'rgba(94, 184, 232, 0.5)';
    ctx.fillRect(0, 500, 1024, 12);
    ctx.fillStyle = 'rgba(69, 196, 144, 0.44)';
    ctx.fillRect(0, 520, 1024, 8);
    ctx.fillStyle = 'rgba(244, 185, 66, 0.45)';
    ctx.fillRect(506, 0, 10, 1024);
  } else {
    ctx.fillStyle = 'rgba(76, 201, 216, 0.52)';
    ctx.fillRect(0, 496, 1024, 12);
    ctx.fillStyle = 'rgba(235, 184, 56, 0.54)';
    ctx.fillRect(0, 516, 1024, 10);
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 2.5);
  tex.anisotropy = 4;
  return tex;
}

/** Warm cream acoustic panel ceiling grid texture matching the sunlit reference lab. */
export function createCeilingGridTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#e7e1d3';
  ctx.fillRect(0, 0, 512, 512);

  const cells = 4;
  const size = 512 / cells;
  for (let y = 0; y < cells; y++) {
    for (let x = 0; x < cells; x++) {
      ctx.fillStyle = (x + y) % 2 === 0 ? '#ebe5d8' : '#e4decf';
      ctx.fillRect(x * size + 3, y * size + 3, size - 6, size - 6);
      ctx.strokeStyle = 'rgba(104, 98, 84, 0.25)';
      ctx.lineWidth = 3;
      ctx.strokeRect(x * size + 1.5, y * size + 1.5, size - 3, size - 3);
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 3);
  tex.anisotropy = 4;
  return tex;
}

/** Warm sage-teal paneled lab wall with a crisp horizontal mustard-yellow racing stripe. */
export function createWallPanelTexture(baseHex: string, seamHex: string, stripeHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 512, 512);

  // Subtle architectural vertical panels
  const cols = 4;
  const w = 512 / cols;
  for (let i = 0; i < cols; i++) {
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.035)' : 'rgba(0,0,0,0.025)';
    ctx.fillRect(i * w + 6, 36, w - 12, 430);
    ctx.strokeStyle = seamHex;
    ctx.lineWidth = 4;
    ctx.strokeRect(i * w + 2, 26, w - 4, 446);
  }

  // Cheerful matte mustard/amber mid-wall band (signature reference detail!)
  ctx.fillStyle = seamHex;
  ctx.fillRect(0, 304, 512, 34);
  ctx.fillStyle = stripeHex;
  ctx.fillRect(0, 308, 512, 26);

  // Lower baseboard shadow tint
  ctx.fillStyle = 'rgba(0, 0, 0, 0.14)';
  ctx.fillRect(0, 466, 512, 46);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.ClampToEdgeWrapping;
  tex.repeat.set(3, 1);
  tex.anisotropy = 4;
  return tex;
}

/** Classic matte yellow-and-charcoal diagonal hazard stripe texture. */
export function createHazardStripeTexture(repeatX = 4): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 64;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#e5ad31';
  ctx.fillRect(0, 0, 256, 64);

  ctx.fillStyle = '#2d3134';
  for (let x = -64; x < 320; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 64);
    ctx.lineTo(x + 22, 64);
    ctx.lineTo(x + 54, 0);
    ctx.lineTo(x + 32, 0);
    ctx.closePath();
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, 1);
  tex.anisotropy = 4;
  return tex;
}

/** Detailed analog dial gauges, LED bars, and tactile buttons for the hero UPS / Generator unit. */
export function createUpsControlPanelTexture(): AnimatedCanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 640;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  let lastDraw = -1;
  const update = (elapsedSec: number) => {
    if (elapsedSec - lastDraw < 0.25) return;
    lastDraw = elapsedSec;

    // Warm cream steel front panel
    ctx.fillStyle = '#dcd6c7';
    ctx.fillRect(0, 0, 512, 640);

    // Subtle vertical split seam
    ctx.strokeStyle = '#6c6a61';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(256, 0);
    ctx.lineTo(256, 640);
    ctx.stroke();

    // Top louvers on both halves
    ctx.fillStyle = '#525658';
    for (const startX of [48, 304]) {
      for (let i = 0; i < 3; i++) {
        roundRectPath(ctx, startX, 54 + i * 20, 152, 9, 4);
        ctx.fill();
      }
    }

    // Yellow horizontal mid-band
    ctx.fillStyle = '#e7af30';
    ctx.fillRect(0, 146, 512, 108);
    ctx.strokeStyle = '#8a691b';
    ctx.lineWidth = 3;
    ctx.strokeRect(0, 146, 512, 108);

    // Left yellow band: dark screen with animated signal bars
    roundRectPath(ctx, 26, 168, 204, 64, 8);
    ctx.fillStyle = '#252c2f';
    ctx.fill();
    for (let i = 0; i < 6; i++) {
      const h = 14 + Math.round((0.5 + 0.45 * Math.sin(elapsedSec * 2 + i * 0.7)) * 32);
      ctx.fillStyle = i < 4 ? '#58c9b9' : '#63d2ff';
      ctx.fillRect(92 + i * 20, 218 - h, 13, h);
    }
    // Rotary dial next to screen
    ctx.beginPath();
    ctx.arc(58, 200, 16, 0, Math.PI * 2);
    ctx.fillStyle = '#4e5559';
    ctx.fill();
    ctx.strokeStyle = '#9aa3a8';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Right yellow band: unit plaque label
    ctx.fillStyle = '#222628';
    ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('UPS POWER UNIT', 384, 194);
    ctx.font = '700 16px "JetBrains Mono", monospace';
    ctx.fillText('· ROOM 2 ·', 384, 222);
    ctx.textAlign = 'left';

    // Lower-left recessed gauge box
    roundRectPath(ctx, 26, 286, 204, 214, 12);
    ctx.fillStyle = '#4b5053';
    ctx.fill();
    ctx.strokeStyle = '#2d3133';
    ctx.lineWidth = 4;
    ctx.stroke();

    // Twin analog dials
    const dials = [
      { cx: 80, cy: 344, angle: -0.7 + Math.sin(elapsedSec * 1.1) * 0.25 },
      { cx: 176, cy: 344, angle: 0.3 + Math.cos(elapsedSec * 0.9) * 0.2 }
    ];
    for (const d of dials) {
      ctx.beginPath();
      ctx.arc(d.cx, d.cy, 34, 0, Math.PI * 2);
      ctx.fillStyle = '#f2efe6';
      ctx.fill();
      ctx.strokeStyle = '#2b2f31';
      ctx.lineWidth = 4;
      ctx.stroke();
      // Needle
      ctx.beginPath();
      ctx.moveTo(d.cx, d.cy);
      ctx.lineTo(d.cx + Math.cos(d.angle) * 24, d.cy + Math.sin(d.angle) * 24);
      ctx.strokeStyle = '#d9534f';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(d.cx, d.cy, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#222';
      ctx.fill();
    }

    // Mini colored charge strip
    roundRectPath(ctx, 46, 404, 110, 26, 5);
    ctx.fillStyle = '#262b2d';
    ctx.fill();
    ['#4cd98e', '#4cd98e', '#f4b942', '#e8685c'].forEach((c, i) => {
      ctx.fillStyle = c;
      ctx.fillRect(54 + i * 24, 410, 18, 14);
    });

    // Lower-right tactile colored push buttons
    const btnColors = ['#e8685c', '#4cd98e', '#5eb8e8', '#4cd98e', '#f4b942', '#4cd98e'];
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 2; c++) {
        ctx.beginPath();
        ctx.arc(312 + c * 42, 326 + r * 42, 11, 0, Math.PI * 2);
        ctx.fillStyle = btnColors[r * 2 + c];
        ctx.fill();
        ctx.strokeStyle = '#33383b';
        ctx.lineWidth = 3;
        ctx.stroke();
      }
    }

    // Small status screen on right
    roundRectPath(ctx, 396, 304, 82, 128, 8);
    ctx.fillStyle = '#32383b';
    ctx.fill();
    for (let i = 0; i < 4; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#6ad47f' : '#f4b942';
      ctx.fillRect(410, 324 + i * 24, 54, 10);
    }

    // Bottom louver vent right side
    roundRectPath(ctx, 294, 480, 184, 112, 8);
    ctx.fillStyle = '#c8c2b4';
    ctx.fill();
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = '#5e6264';
      ctx.fillRect(312, 500 + i * 16, 148, 7);
    }

    texture.needsUpdate = true;
  };

  update(0);
  return { texture, update, dispose: () => texture.dispose() };
}

/** Room 1 animated Master NOC wall dashboard texture. */
export function createNocWallBoardTexture(): AnimatedCanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 460;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  let lastDraw = -1;
  const update = (elapsedSec: number) => {
    if (elapsedSec - lastDraw < 0.25) return;
    lastDraw = elapsedSec;

    ctx.fillStyle = '#eef4f1';
    ctx.fillRect(0, 0, 1024, 460);

    ctx.fillStyle = '#254a40';
    ctx.fillRect(0, 0, 1024, 72);
    ctx.fillStyle = '#faf8f2';
    ctx.font = '700 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('MASTER NOC TELEMETRY', 28, 45);
    ctx.fillStyle = '#f4b942';
    ctx.font = '700 24px "JetBrains Mono", monospace';
    ctx.textAlign = 'right';
    ctx.fillText('99.98% UPTIME', 996, 45);
    ctx.textAlign = 'left';

    roundRectPath(ctx, 26, 98, 560, 265, 14);
    ctx.fillStyle = '#fafcf9';
    ctx.fill();
    ctx.strokeStyle = '#c4d4ce';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#26423a';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('REGIONAL THROUGHPUT (REQ/S)', 48, 132);

    const barColors = ['#5eb8e8', '#45c490', '#f4b942', '#f27968', '#5eb8e8', '#45c490', '#9d82e8', '#e879a8'];
    for (let i = 0; i < 8; i++) {
      const wave = 0.52 + 0.36 * Math.sin(elapsedSec * 1.4 + i * 0.85);
      const bh = Math.round(wave * 172);
      const bx = 56 + i * 64;
      roundRectPath(ctx, bx, 330 - bh, 42, bh, 6);
      ctx.fillStyle = barColors[i];
      ctx.fill();
      ctx.fillStyle = '#4f6d63';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.fillText(`N${i + 1}`, bx + 11, 352);
    }

    const regions = [
      { label: 'US-EAST-1', status: 'OK', color: '#2ea877' },
      { label: 'EU-WEST-1', status: 'OK', color: '#2ea877' },
      { label: 'AP-SOUTH-1', status: 'OK', color: '#3c9ad0' },
      { label: 'CORE-BGP', status: 'UP', color: '#d99326' }
    ];
    regions.forEach((r, idx) => {
      const ry = 98 + idx * 69;
      roundRectPath(ctx, 610, ry, 388, 56, 12);
      ctx.fillStyle = '#fafcf9';
      ctx.fill();
      ctx.strokeStyle = '#c4d4ce';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(642, ry + 28, 9, 0, Math.PI * 2);
      ctx.fillStyle = r.color;
      ctx.fill();

      ctx.fillStyle = '#1e312b';
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillText(r.label, 666, ry + 35);
      ctx.textAlign = 'right';
      ctx.fillStyle = r.color;
      ctx.fillText(r.status, 972, ry + 35);
      ctx.textAlign = 'left';
    });

    roundRectPath(ctx, 26, 384, 972, 50, 10);
    ctx.fillStyle = '#24453c';
    ctx.fill();
    const msgs = '   ● US-EAST OK   ● EU-WEST OK   ● AP-SOUTH OK   ● CORE-BGP UP   ● LOSS 0.01%   ● p95 42ms   ';
    ctx.save();
    roundRectPath(ctx, 26, 384, 972, 50, 10);
    ctx.clip();
    const scroll = (elapsedSec * 48) % 620;
    ctx.fillStyle = '#e7f5f0';
    ctx.font = '600 18px "JetBrains Mono", monospace';
    ctx.fillText(msgs + msgs, 26 - scroll, 416);
    ctx.restore();

    texture.needsUpdate = true;
  };

  update(0);
  return { texture, update, dispose: () => texture.dispose() };
}

/** Room 2 animated Thermal & PUE wall telemetry board. */
export function createThermalWallBoardTexture(): AnimatedCanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 460;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  let lastDraw = -1;
  const update = (elapsedSec: number) => {
    if (elapsedSec - lastDraw < 0.25) return;
    lastDraw = elapsedSec;

    const pue = 1.34 + Math.sin(elapsedSec * 0.7) * 0.03;
    const loadPct = Math.round(68 + Math.sin(elapsedSec * 0.9 + 1) * 4);

    ctx.fillStyle = '#eef2f4';
    ctx.fillRect(0, 0, 1024, 460);

    ctx.fillStyle = '#26485d';
    ctx.fillRect(0, 0, 1024, 72);
    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 25px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('THERMAL & PUE TELEMETRY', 28, 45);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f3a13b';
    ctx.font = '700 23px "JetBrains Mono", monospace';
    ctx.fillText(`LOAD ${loadPct}%  ·  BAT 42 MIN`, 996, 45);
    ctx.textAlign = 'left';

    roundRectPath(ctx, 26, 98, 340, 336, 14);
    ctx.fillStyle = '#fafcfd';
    ctx.fill();
    ctx.strokeStyle = '#c0cfd9';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#243b4d';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('LIVE FACILITY PUE', 196, 134);

    const cx = 196;
    const cy = 278;
    const r = 104;
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.85, Math.PI * 2.15);
    ctx.strokeStyle = '#d3dfe6';
    ctx.lineWidth = 24;
    ctx.lineCap = 'round';
    ctx.stroke();

    const norm = Math.max(0, Math.min(1, (pue - 1.0) / 1.2));
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI * 0.85, Math.PI * 0.85 + norm * Math.PI * 1.3);
    ctx.strokeStyle = pue < 1.38 ? '#42c295' : '#f3a13b';
    ctx.lineWidth = 24;
    ctx.lineCap = 'round';
    ctx.stroke();

    ctx.fillStyle = '#142633';
    ctx.font = '800 54px "JetBrains Mono", monospace';
    ctx.fillText(pue.toFixed(2), cx, cy + 6);
    ctx.fillStyle = '#4f6d80';
    ctx.font = '600 16px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('IDEAL 1.00  ·  TARGET < 1.40', cx, 396);
    ctx.textAlign = 'left';

    roundRectPath(ctx, 390, 98, 608, 224, 14);
    ctx.fillStyle = '#fafcfd';
    ctx.fill();
    ctx.strokeStyle = '#c0cfd9';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.fillStyle = '#243b4d';
    ctx.font = '700 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('AISLE THERMAL ZONES (°C)', 416, 134);

    for (let row = 0; row < 2; row++) {
      for (let col = 0; col < 5; col++) {
        const bx = 416 + col * 112;
        const by = 156 + row * 74;
        const isCold = row === 0;
        const temp = isCold
          ? 21 + Math.round(Math.sin(elapsedSec + col) * 0.8)
          : 31 + Math.round(Math.cos(elapsedSec * 0.9 + col) * 1.1);
        roundRectPath(ctx, bx, by, 100, 60, 10);
        ctx.fillStyle = isCold ? '#c6edf2' : '#fce0c4';
        ctx.fill();
        ctx.strokeStyle = isCold ? '#3aa5b5' : '#e08b3c';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.fillStyle = isCold ? '#144c57' : '#7a3d10';
        ctx.font = '700 22px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(`${temp}°C`, bx + 50, by + 31);
        ctx.font = '600 11px "Plus Jakarta Sans", sans-serif';
        ctx.fillText(isCold ? 'COLD' : 'HOT', bx + 50, by + 49);
      }
    }
    ctx.textAlign = 'left';

    const chips = [
      { title: 'UPS MODE', val: 'ONLINE 2N', color: '#4cc9d8' },
      { title: 'CHILLER', val: 'SUPPLY 14°C', color: '#42c295' },
      { title: 'GEN FUEL', val: '96% READY', color: '#f3a13b' }
    ];
    chips.forEach((chip, i) => {
      const cx2 = 390 + i * 206;
      roundRectPath(ctx, cx2, 342, 194, 92, 12);
      ctx.fillStyle = '#244559';
      ctx.fill();
      ctx.fillStyle = '#b4ccd9';
      ctx.font = '600 13px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(chip.title, cx2 + 16, 372);
      ctx.fillStyle = chip.color;
      ctx.font = '700 20px "JetBrains Mono", monospace';
      ctx.fillText(chip.val, cx2 + 16, 408);
    });

    texture.needsUpdate = true;
  };

  update(0);
  return { texture, update, dispose: () => texture.dispose() };
}

/** Animated small workstation monitor sparkline texture. */
export function createMonitorSparklineTexture(title: string, accentHex: string, seedOffset: number): AnimatedCanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 300;
  const ctx = canvas.getContext('2d')!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;

  let lastDraw = -1;
  const update = (elapsedSec: number) => {
    if (elapsedSec - lastDraw < 0.22) return;
    lastDraw = elapsedSec;

    ctx.fillStyle = '#1e2c30';
    ctx.fillRect(0, 0, 512, 300);

    ctx.fillStyle = accentHex;
    ctx.fillRect(0, 0, 512, 12);
    ctx.fillStyle = '#f2f7f6';
    ctx.font = '700 24px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(title.toUpperCase(), 24, 56, 464);

    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    ctx.lineWidth = 2;
    for (let y = 95; y <= 255; y += 40) {
      ctx.beginPath();
      ctx.moveTo(24, y);
      ctx.lineTo(488, y);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.strokeStyle = accentHex;
    ctx.lineWidth = 6;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    const steps = 20;
    for (let i = 0; i <= steps; i++) {
      const px = 28 + (i / steps) * 456;
      const val =
        0.5 +
        0.26 * Math.sin(elapsedSec * 2.1 + i * 0.65 + seedOffset) +
        0.12 * Math.cos(elapsedSec * 3.4 - i * 0.4 + seedOffset * 2);
      const py = 250 - val * 145;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();

    roundRectPath(ctx, 24, 260, 148, 28, 6);
    ctx.fillStyle = 'rgba(255,255,255,0.1)';
    ctx.fill();
    ctx.fillStyle = '#d4e2df';
    ctx.font = '600 15px "JetBrains Mono", monospace';
    ctx.fillText('LIVE · 60Hz', 40, 280);

    texture.needsUpdate = true;
  };

  update(0);
  return { texture, update, dispose: () => texture.dispose() };
}

/** Crisp warm cream sign plaque with Metal Mania title font. */
export function createSignTexture(
  line1: string,
  line2: string,
  _bgHex: string,
  borderHex: string,
  _textHex = '#1e2622'
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 176;
  const ctx = canvas.getContext('2d')!;
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const draw = () => {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    roundRectPath(ctx, 10, 10, 492, 156, 24);
    ctx.fillStyle = '#f2efe3';
    ctx.fill();
    ctx.lineWidth = 6;
    ctx.strokeStyle = borderHex;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#1e2622';
    ctx.font = '400 44px "Metal Mania", "Plus Jakarta Sans", sans-serif';
    ctx.fillText(line1, 256, 86, 430);

    ctx.fillStyle = '#4e5d56';
    ctx.font = '700 20px "JetBrains Mono", monospace';
    ctx.fillText(line2, 256, 132, 430);
    tex.needsUpdate = true;
  };

  draw();
  if (typeof document !== 'undefined' && document.fonts?.load) {
    document.fonts.load('400 44px "Metal Mania"').then(draw).catch(() => {
      /* fallback already rendered */
    });
  }
  return tex;
}

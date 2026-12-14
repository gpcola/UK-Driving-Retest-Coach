import { HazardClip } from '../types/coach';

function clamp(v: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, v));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * clamp(t, 0, 1);
}

function easeInOut(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

interface ProjectedPoint {
  x: number;
  y: number;
  scale: number;
  halfW: number;
}

interface SharedSprites {
  key: string;
  dashCanvas: HTMLCanvasElement;
  dashY: number;
  mirrorCanvas: HTMLCanvasElement;
  mirrorX: number;
  treeSprites: HTMLCanvasElement[];
  buildingSprites: HTMLCanvasElement[];
  cloudDay: HTMLCanvasElement;
  cloudDark: HTMLCanvasElement;
  cloudWet: HTMLCanvasElement;
}

let sharedSprites: SharedSprites | null = null;
const bgCache = new Map<string, HTMLCanvasElement>();

function createOffscreen(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!];
}

function buildCloudSprite(fill: string): HTMLCanvasElement {
  const [c, ctx] = createOffscreen(180, 48);
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.ellipse(72, 28, 56, 13, 0, 0, Math.PI * 2);
  ctx.ellipse(112, 24, 42, 12, 0, 0, Math.PI * 2);
  ctx.ellipse(46, 29, 32, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  return c;
}

function buildTreeSprite(shade: 'deep' | 'bright'): HTMLCanvasElement {
  const [c, ctx] = createOffscreen(84, 96);
  const cx = 42;
  ctx.fillStyle = '#5c2d0c';
  ctx.fillRect(cx - 5, 62, 10, 32);
  ctx.fillStyle = '#78350f';
  ctx.fillRect(cx - 3, 62, 5, 32);

  ctx.fillStyle = shade === 'deep' ? '#0f3f21' : '#14532d';
  ctx.beginPath();
  ctx.arc(cx - 13, 47, 19, 0, Math.PI * 2);
  ctx.arc(cx + 14, 48, 18, 0, Math.PI * 2);
  ctx.arc(cx, 33, 25, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = shade === 'deep' ? '#14532d' : '#15803d';
  ctx.beginPath();
  ctx.arc(cx - 10, 43, 16, 0, Math.PI * 2);
  ctx.arc(cx + 11, 44, 15, 0, Math.PI * 2);
  ctx.arc(cx, 30, 22, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = shade === 'deep' ? '#166534' : '#22c55e';
  ctx.globalAlpha = 0.45;
  ctx.beginPath();
  ctx.arc(cx - 4, 24, 12, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  return c;
}

function buildBuildingSprite(brickColor: string, roofColor: string): HTMLCanvasElement {
  const [c, ctx] = createOffscreen(110, 124);
  const x = 55;
  const baseY = 122;
  const w = 92;
  const h = 88;

  ctx.fillStyle = brickColor;
  ctx.fillRect(x + 18, baseY - h - 24, 10, 18);
  ctx.fillStyle = '#7c2d12';
  ctx.fillRect(x + 20, baseY - h - 28, 6, 4);

  ctx.fillStyle = brickColor;
  ctx.fillRect(x - w / 2, baseY - h, w, h);

  ctx.fillStyle = 'rgba(15, 23, 42, 0.16)';
  ctx.fillRect(x + w * 0.25, baseY - h, w * 0.25, h);

  ctx.fillStyle = roofColor;
  ctx.beginPath();
  ctx.moveTo(x - w * 0.56, baseY - h);
  ctx.lineTo(x, baseY - h - 24);
  ctx.lineTo(x + w * 0.56, baseY - h);
  ctx.closePath();
  ctx.fill();

  for (let row = 0; row < 2; row++) {
    const wy = baseY - h * (0.79 - row * 0.34);
    for (const col of [-22, 0, 22]) {
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(x + col - 9, wy - 2, 18, 20);
      ctx.fillStyle = row === 0 ? '#bae6fd' : '#7dd3fc';
      ctx.fillRect(x + col - 7, wy, 14, 16);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(x + col - 10, wy + 18, 20, 3);
    }
  }

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x - 9, baseY - 24, 18, 24);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x - 10, baseY - 26, 20, 2);

  return c;
}

function getSharedSprites(width: number, height: number): SharedSprites {
  const key = `${width}x${height}`;
  if (sharedSprites && sharedSprites.key === key) {
    return sharedSprites;
  }

  const dashY = Math.floor(height * 0.83);
  const dashH = height - dashY;
  const [dashCanvas, dk] = createOffscreen(width, dashH);
  const dashGrad = dk.createLinearGradient(0, 0, 0, dashH);
  dashGrad.addColorStop(0, '#1e293b');
  dashGrad.addColorStop(1, '#020617');
  dk.fillStyle = dashGrad;
  dk.beginPath();
  dk.moveTo(0, dashH);
  dk.lineTo(width * 0.08, dashH * 0.34);
  dk.quadraticCurveTo(width * 0.5, 4, width * 0.92, dashH * 0.34);
  dk.lineTo(width, dashH);
  dk.closePath();
  dk.fill();

  dk.fillStyle = '#0f172a';
  dk.beginPath();
  dk.ellipse(width * 0.72, dashH * 0.38, 76, 22, 0, Math.PI, Math.PI * 2);
  dk.fill();
  dk.strokeStyle = '#334155';
  dk.lineWidth = 7;
  dk.beginPath();
  dk.arc(width * 0.72, dashH + 34, 68, Math.PI * 1.15, Math.PI * 1.85);
  dk.stroke();

  const mirrorW = Math.round(width * 0.17);
  const mirrorX = Math.round(width * 0.415);
  const [mirrorCanvas, mk] = createOffscreen(mirrorW, 24);
  mk.fillStyle = '#020617';
  mk.fillRect(0, 0, mirrorW, 22);
  mk.fillStyle = '#475569';
  mk.fillRect(5, 4, mirrorW - 10, 14);
  mk.fillStyle = '#94a3b8';
  mk.fillRect(8, 5, mirrorW - 16, 4);

  sharedSprites = {
    key,
    dashCanvas,
    dashY,
    mirrorCanvas,
    mirrorX,
    treeSprites: [buildTreeSprite('deep'), buildTreeSprite('bright')],
    buildingSprites: [
      buildBuildingSprite('#9f1239', '#1e293b'),
      buildBuildingSprite('#b45309', '#334155'),
      buildBuildingSprite('#475569', '#0f172a'),
    ],
    cloudDay: buildCloudSprite('rgba(255, 255, 255, 0.72)'),
    cloudDark: buildCloudSprite('rgba(148, 163, 184, 0.22)'),
    cloudWet: buildCloudSprite('rgba(71, 85, 105, 0.52)'),
  };
  return sharedSprites;
}

function getBackgroundCanvas(
  width: number,
  height: number,
  clip: HazardClip,
  isDark: boolean
): HTMLCanvasElement {
  const key = `${clip.scenarioKey}:${isDark ? 'd' : 'l'}:${width}x${height}`;
  const existing = bgCache.get(key);
  if (existing) return existing;

  const horizonY = height * 0.41;
  const vanishX = width * 0.5;
  const isWet = clip.scenarioKey === 'wet-dual-braking';
  const isRural =
    clip.scenarioKey === 'rural-tractor' || clip.scenarioKey === 'horse-rider-bend';
  const isMotorway =
    clip.scenarioKey === 'smart-motorway-redx' || clip.scenarioKey === 'wet-dual-braking';
  const isUrban =
    clip.scenarioKey === 'bus-zebra' ||
    clip.scenarioKey === 'cyclist-door' ||
    clip.scenarioKey === 'ice-cream-van';

  const bgCanvas = document.createElement('canvas');
  bgCanvas.width = width;
  bgCanvas.height = height;
  const bg = bgCanvas.getContext('2d', { alpha: false })!;

  const skyGrad = bg.createLinearGradient(0, 0, 0, horizonY);
  if (isWet) {
    skyGrad.addColorStop(0, '#334155');
    skyGrad.addColorStop(0.6, '#64748b');
    skyGrad.addColorStop(1, '#94a3b8');
  } else if (isDark) {
    skyGrad.addColorStop(0, '#0f172a');
    skyGrad.addColorStop(0.55, '#334155');
    skyGrad.addColorStop(1, '#64748b');
  } else {
    skyGrad.addColorStop(0, '#0284c7');
    skyGrad.addColorStop(0.55, '#7dd3fc');
    skyGrad.addColorStop(1, '#e0f2fe');
  }
  bg.fillStyle = skyGrad;
  bg.fillRect(0, 0, width, horizonY);

  bg.fillStyle = isRural ? '#365314' : isMotorway ? '#334155' : '#475569';
  bg.beginPath();
  bg.moveTo(0, horizonY);
  for (let x = 0; x <= width; x += width / 10) {
    const hillH = isRural
      ? 22 + Math.sin(x * 0.012 + 1) * 12
      : isUrban
        ? 18 + ((Math.round(x / 40) * 19) % 22)
        : 13 + Math.cos(x * 0.01) * 8;
    bg.lineTo(x, horizonY - hillH);
  }
  bg.lineTo(width, horizonY);
  bg.closePath();
  bg.fill();

  const groundGrad = bg.createLinearGradient(0, horizonY, 0, height);
  if (isRural) {
    groundGrad.addColorStop(0, '#3f6212');
    groundGrad.addColorStop(1, '#4d7c0f');
  } else if (isMotorway) {
    groundGrad.addColorStop(0, '#334155');
    groundGrad.addColorStop(1, '#365314');
  } else {
    groundGrad.addColorStop(0, '#64748b');
    groundGrad.addColorStop(1, '#94a3b8');
  }
  bg.fillStyle = groundGrad;
  bg.fillRect(0, horizonY, width, height - horizonY);

  const roadTopHalfW = isMotorway ? width * 0.135 : width * 0.075;
  const roadBottomHalfW = isMotorway ? width * 0.61 : width * 0.47;

  if (!isRural) {
    if (isUrban) {
      bg.fillStyle = '#cbd5e1';
      bg.beginPath();
      bg.moveTo(vanishX - roadTopHalfW * 1.48, horizonY);
      bg.lineTo(vanishX + roadTopHalfW * 1.48, horizonY);
      bg.lineTo(vanishX + roadBottomHalfW * 1.52, height);
      bg.lineTo(vanishX - roadBottomHalfW * 1.52, height);
      bg.closePath();
      bg.fill();

      bg.strokeStyle = '#94a3b8';
      bg.lineWidth = 2;
      bg.beginPath();
      bg.moveTo(vanishX - roadTopHalfW * 1.04, horizonY);
      bg.lineTo(vanishX - roadBottomHalfW * 1.04, height);
      bg.moveTo(vanishX + roadTopHalfW * 1.04, horizonY);
      bg.lineTo(vanishX + roadBottomHalfW * 1.04, height);
      bg.stroke();
    }

    const tarmacGrad = bg.createLinearGradient(0, horizonY, 0, height);
    if (isWet) {
      tarmacGrad.addColorStop(0, '#1e293b');
      tarmacGrad.addColorStop(1, '#0f172a');
    } else {
      tarmacGrad.addColorStop(0, '#334155');
      tarmacGrad.addColorStop(1, '#1e293b');
    }
    bg.fillStyle = tarmacGrad;
    bg.beginPath();
    bg.moveTo(vanishX - roadTopHalfW, horizonY);
    bg.lineTo(vanishX + roadTopHalfW, horizonY);
    bg.lineTo(vanishX + roadBottomHalfW, height);
    bg.lineTo(vanishX - roadBottomHalfW, height);
    bg.closePath();
    bg.fill();

    if (isWet) {
      bg.fillStyle = 'rgba(148, 163, 184, 0.16)';
      bg.beginPath();
      bg.moveTo(vanishX - roadTopHalfW * 0.55, horizonY);
      bg.lineTo(vanishX - roadTopHalfW * 0.15, horizonY);
      bg.lineTo(vanishX - roadBottomHalfW * 0.18, height);
      bg.lineTo(vanishX - roadBottomHalfW * 0.68, height);
      bg.closePath();
      bg.fill();
    }

    bg.strokeStyle = '#f8fafc';
    bg.lineWidth = 2.5;
    bg.beginPath();
    bg.moveTo(vanishX - roadTopHalfW, horizonY);
    bg.lineTo(vanishX - roadBottomHalfW, height);
    bg.moveTo(vanishX + roadTopHalfW, horizonY);
    bg.lineTo(vanishX + roadBottomHalfW, height);
    bg.stroke();

    if (isUrban) {
      bg.strokeStyle = '#facc15';
      bg.lineWidth = 2;
      bg.beginPath();
      bg.moveTo(vanishX - roadTopHalfW * 0.94, horizonY);
      bg.lineTo(vanishX - roadBottomHalfW * 0.94, height);
      bg.stroke();
    }

    if (isMotorway) {
      bg.strokeStyle = '#cbd5e1';
      bg.lineWidth = 3.5;
      bg.beginPath();
      bg.moveTo(vanishX - roadTopHalfW * 1.08, horizonY - 2);
      bg.lineTo(vanishX - roadBottomHalfW * 1.08, height - 18);
      bg.moveTo(vanishX + roadTopHalfW * 1.08, horizonY - 2);
      bg.lineTo(vanishX + roadBottomHalfW * 1.08, height - 18);
      bg.stroke();
    }
  }

  bgCache.set(key, bgCanvas);
  return bgCanvas;
}

/**
 * High-detail, sprite-cached 2D UK Driver-POV animated road renderer.
 * Designed to stay well above 24 FPS even on CPU-rendered browsers.
 */
export function renderHazardFrame(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  clip: HazardClip,
  elapsedSec: number,
  isDark: boolean,
  clickFlashAgeSec: number | null
): void {
  const sprites = getSharedSprites(width, height);
  const bgCanvas = getBackgroundCanvas(width, height, clip, isDark);

  const horizonY = height * 0.41;
  const vanishX = width * 0.5;
  const tNorm = clamp(elapsedSec / clip.durationSec, 0, 1);

  const isWet = clip.scenarioKey === 'wet-dual-braking';
  const isRural =
    clip.scenarioKey === 'rural-tractor' || clip.scenarioKey === 'horse-rider-bend';
  const isMotorway =
    clip.scenarioKey === 'smart-motorway-redx' || clip.scenarioKey === 'wet-dual-braking';
  const isUrban =
    clip.scenarioKey === 'bus-zebra' ||
    clip.scenarioKey === 'cyclist-door' ||
    clip.scenarioKey === 'ice-cream-van';

  const bendCurve =
    clip.scenarioKey === 'horse-rider-bend'
      ? Math.sin(tNorm * Math.PI) * -width * 0.085
      : clip.scenarioKey === 'rural-tractor'
        ? Math.sin(tNorm * Math.PI * 0.85) * width * 0.035
        : 0;

  // 1. Blit cached background in 1 call
  ctx.drawImage(bgCanvas, 0, 0);

  // 2. Drifting pre-baked clouds
  const cloudImg = isWet ? sprites.cloudWet : isDark ? sprites.cloudDark : sprites.cloudDay;
  for (let c = 0; c < 3; c++) {
    const cx = ((c * 320 + elapsedSec * (6 + c * 1.4)) % (width + 200)) - 140;
    const cy = horizonY * (0.14 + (c % 2) * 0.16);
    ctx.drawImage(cloudImg, cx, cy);
  }

  const roadTopHalfW = isMotorway ? width * 0.135 : width * 0.075;
  const roadBottomHalfW = isMotorway ? width * 0.61 : width * 0.47;

  // Dynamic curved road for rural scenarios
  if (isRural) {
    ctx.fillStyle = '#334155';
    ctx.beginPath();
    ctx.moveTo(vanishX + bendCurve - roadTopHalfW, horizonY);
    ctx.lineTo(vanishX + bendCurve + roadTopHalfW, horizonY);
    ctx.lineTo(vanishX + roadBottomHalfW, height);
    ctx.lineTo(vanishX - roadBottomHalfW, height);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#f8fafc';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(vanishX + bendCurve - roadTopHalfW, horizonY);
    ctx.lineTo(vanishX - roadBottomHalfW, height);
    ctx.moveTo(vanishX + bendCurve + roadTopHalfW, horizonY);
    ctx.lineTo(vanishX + roadBottomHalfW, height);
    ctx.stroke();
  }

  const project = (d: number, lanePos: number): ProjectedPoint => {
    const clampedD = clamp(d, 0, 1.18);
    const pCurve = clampedD * clampedD;
    const y = horizonY + pCurve * (height - horizonY);
    const halfW = lerp(roadTopHalfW, roadBottomHalfW, clampedD);
    const x = vanishX + bendCurve * (1 - clampedD) + lanePos * halfW;
    const scale = lerp(0.14, 1.28, clampedD);
    return { x, y, scale, halfW };
  };

  // 3. Moving Perspective Lane Markings & Cat's Eyes
  const speedScale = clip.speedMph / 30;
  const dashCount = 6;
  const phase = (elapsedSec * speedScale * 1.3) % 1;

  ctx.strokeStyle = '#f8fafc';
  for (let i = 0; i < dashCount; i++) {
    const p1 = (i + phase) / dashCount;
    const p2 = (i + phase + 0.44) / dashCount;
    if (p1 > 1) continue;

    ctx.lineWidth = lerp(1.5, 5, p1);

    if (isMotorway) {
      const l1a = project(p1, -0.33);
      const l1b = project(Math.min(p2, 1), -0.33);
      const l2a = project(p1, 0.33);
      const l2b = project(Math.min(p2, 1), 0.33);

      ctx.beginPath();
      ctx.moveTo(l1a.x, l1a.y);
      ctx.lineTo(l1b.x, l1b.y);
      ctx.moveTo(l2a.x, l2a.y);
      ctx.lineTo(l2b.x, l2b.y);
      ctx.stroke();

      if (p1 > 0.18) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(l1a.x - 1.5, l1a.y - 1.5, 3 * l1a.scale, 2.5 * l1a.scale);
        ctx.fillRect(l2a.x - 1.5, l2a.y - 1.5, 3 * l2a.scale, 2.5 * l2a.scale);
        const edgeStud = project(p1, -0.96);
        ctx.fillStyle = '#ef4444';
        ctx.fillRect(edgeStud.x - 1.5, edgeStud.y - 1.5, 3 * edgeStud.scale, 2.5 * edgeStud.scale);
      }
    } else {
      const pt1 = project(p1, 0);
      const pt2 = project(Math.min(p2, 1), 0);
      ctx.beginPath();
      ctx.moveTo(pt1.x, pt1.y);
      ctx.lineTo(pt2.x, pt2.y);
      ctx.stroke();
    }
  }

  // 4. Scrolling Pre-Baked Roadside Scenery Sprites
  const propCount = 5;
  const propPhase = (elapsedSec * speedScale * 0.72) % 1;
  for (let i = propCount - 1; i >= 0; i--) {
    const d = (i + propPhase) / propCount;
    if (d < 0.06 || d > 1.05) continue;

    if (isUrban) {
      const leftBldg = project(d, -1.62);
      const rightBldg = project(d, 1.62);
      const spriteL = sprites.buildingSprites[i % 2];
      const spriteR = sprites.buildingSprites[2];
      const bw = 96 * leftBldg.scale;
      const bh = 108 * leftBldg.scale;
      ctx.drawImage(spriteL, leftBldg.x - bw / 2, leftBldg.y - bh, bw, bh);
      ctx.drawImage(spriteR, rightBldg.x - bw / 2, rightBldg.y - bh * 0.94, bw, bh * 0.94);

      if (i % 2 === 0) {
        const lamp = project(d, -1.1);
        drawStreetLamp(ctx, lamp.x, lamp.y, lamp.scale, 'right');
      }
    } else if (isRural) {
      const leftTree = project(d, -1.42);
      const rightTree = project(d, 1.48);
      const twL = 82 * leftTree.scale;
      const thL = 94 * leftTree.scale;
      const twR = 82 * rightTree.scale;
      const thR = 94 * rightTree.scale;
      ctx.drawImage(
        sprites.treeSprites[i % 2],
        leftTree.x - twL / 2,
        leftTree.y - thL,
        twL,
        thL
      );
      ctx.drawImage(
        sprites.treeSprites[(i + 1) % 2],
        rightTree.x - twR / 2,
        rightTree.y - thR,
        twR,
        thR
      );
      const postL = project(d, -1.1);
      ctx.fillStyle = '#78350f';
      ctx.fillRect(
        postL.x - 2 * postL.scale,
        postL.y - 18 * postL.scale,
        4 * postL.scale,
        18 * postL.scale
      );
    } else if (isMotorway) {
      const armL = project(d, -1.07);
      const armR = project(d, 1.07);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(armL.x - 2, armL.y - 14 * armL.scale, 4 * armL.scale, 14 * armL.scale);
      ctx.fillRect(armR.x - 2, armR.y - 14 * armR.scale, 4 * armR.scale, 14 * armR.scale);
    }
  }

  // 5. Scenario-Specific Developing Hazards & Foreground Entities
  switch (clip.scenarioKey) {
    case 'bus-zebra': {
      const zDepth = lerp(0.14, 0.88, tNorm);
      const zPos = project(zDepth, 0);

      for (let s = -4; s <= 4; s += 2) {
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(
          zPos.x + (s / 5) * zPos.halfW,
          zPos.y - 7 * zPos.scale,
          (zPos.halfW / 5) * 0.88,
          16 * zPos.scale
        );
      }

      const beaconOn = Math.sin(elapsedSec * 7.5) > 0;
      for (const side of [-1.04, 1.04]) {
        const bp = project(zDepth, side);
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(bp.x - 2.5 * bp.scale, bp.y - 62 * bp.scale, 5 * bp.scale, 62 * bp.scale);
        ctx.fillStyle = '#f8fafc';
        ctx.fillRect(bp.x - 2.5 * bp.scale, bp.y - 46 * bp.scale, 5 * bp.scale, 12 * bp.scale);
        ctx.fillRect(bp.x - 2.5 * bp.scale, bp.y - 22 * bp.scale, 5 * bp.scale, 12 * bp.scale);
        if (beaconOn) {
          ctx.beginPath();
          ctx.arc(bp.x, bp.y - 65 * bp.scale, 14 * bp.scale, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(245, 158, 11, 0.28)';
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(bp.x, bp.y - 65 * bp.scale, 8 * bp.scale, 0, Math.PI * 2);
        ctx.fillStyle = beaconOn ? '#fbbf24' : '#b45309';
        ctx.fill();
      }

      const busD = clamp(zDepth - 0.09, 0.1, 0.92);
      const bus = project(busD, -0.58);
      drawDoubleDeckerBus(ctx, bus.x, bus.y, bus.scale);

      if (elapsedSec >= clip.windowStartSec - 0.45) {
        const stepOut = easeInOut((elapsedSec - clip.windowStartSec) / 2.3);
        const pedLane = lerp(-0.5, -0.06, stepOut);
        const ped = project(zDepth + 0.015, pedLane);
        drawDetailedPedestrian(
          ctx,
          ped.x,
          ped.y,
          ped.scale,
          '#0284c7',
          elapsedSec,
          stepOut > 0.02
        );
      }
      break;
    }

    case 'cyclist-door': {
      const vanDepth = lerp(0.2, 0.88, tNorm);
      const van = project(vanDepth, -0.78);
      const doorOpen =
        elapsedSec >= clip.windowStartSec - 0.3
          ? easeInOut((elapsedSec - clip.windowStartSec) / 1.3)
          : 0;
      drawDeliveryVan(ctx, van.x, van.y, van.scale, doorOpen);

      const cycDepth = lerp(0.15, 0.72, tNorm);
      const swing = easeInOut((elapsedSec - clip.windowStartSec) / 2.3);
      const cycLane = lerp(-0.74, -0.22, swing);
      const cyc = project(cycDepth, cycLane);
      drawDetailedCyclist(
        ctx,
        cyc.x,
        cyc.y,
        cyc.scale,
        elapsedSec,
        elapsedSec >= clip.windowStartSec - 0.35
      );
      break;
    }

    case 'side-road-merge': {
      const juncDepth = lerp(0.15, 0.92, tNorm);
      const hedgeFar = project(clamp(juncDepth - 0.18, 0.04, 1), -1.18);
      const hedgeNear = project(juncDepth - 0.03, -1.18);
      ctx.fillStyle = '#14532d';
      ctx.beginPath();
      ctx.moveTo(0, hedgeFar.y - 54 * hedgeFar.scale);
      ctx.lineTo(hedgeFar.x, hedgeFar.y - 54 * hedgeFar.scale);
      ctx.lineTo(hedgeNear.x, hedgeNear.y - 56 * hedgeNear.scale);
      ctx.lineTo(hedgeNear.x, hedgeNear.y);
      ctx.lineTo(0, hedgeNear.y);
      ctx.closePath();
      ctx.fill();

      const mouth = project(juncDepth, -1.0);
      ctx.fillStyle = '#334155';
      ctx.fillRect(0, mouth.y - 16 * mouth.scale, mouth.x, 26 * mouth.scale);
      ctx.strokeStyle = '#f8fafc';
      ctx.lineWidth = Math.max(1.5, 3 * mouth.scale);
      ctx.setLineDash([6 * mouth.scale, 5 * mouth.scale]);
      ctx.beginPath();
      ctx.moveTo(mouth.x - 4 * mouth.scale, mouth.y - 14 * mouth.scale);
      ctx.lineTo(mouth.x - 4 * mouth.scale, mouth.y + 10 * mouth.scale);
      ctx.stroke();
      ctx.setLineDash([]);

      const sign = project(clamp(juncDepth - 0.1, 0.08, 0.95), -1.07);
      drawTriangleSign(ctx, sign.x, sign.y - 56 * sign.scale, 20 * sign.scale);

      const emerge = easeInOut((elapsedSec - clip.windowStartSec) / 2.4);
      const carLane = lerp(-1.16, -0.34, emerge);
      const car = project(juncDepth, carLane);
      drawDetailedCar(
        ctx,
        car.x,
        car.y,
        car.scale,
        '#cbd5e1',
        false,
        emerge > 0.05 && Math.sin(elapsedSec * 9) > 0
      );
      break;
    }

    case 'rural-tractor': {
      const tracDepth = lerp(0.18, 0.72, tNorm);
      const gate = project(clamp(tracDepth + 0.07, 0.2, 0.9), -1.08);
      ctx.strokeStyle = '#78350f';
      ctx.lineWidth = Math.max(2, 3 * gate.scale);
      ctx.strokeRect(
        gate.x - 44 * gate.scale,
        gate.y - 28 * gate.scale,
        42 * gate.scale,
        26 * gate.scale
      );

      const swingOut = easeInOut((elapsedSec - clip.windowStartSec) / 2.5);
      const tracLane = lerp(-0.52, -0.06, Math.sin(swingOut * Math.PI * 0.72));
      const tr = project(tracDepth, tracLane);
      drawTractor(
        ctx,
        tr.x,
        tr.y,
        tr.scale,
        elapsedSec,
        elapsedSec >= clip.windowStartSec - 0.4 && Math.sin(elapsedSec * 9) > 0
      );
      break;
    }

    case 'ice-cream-van': {
      const vanD = lerp(0.2, 0.85, tNorm);
      const van = project(vanD, -0.74);
      drawIceCreamVan(ctx, van.x, van.y, van.scale, elapsedSec);

      const spSign = project(0.36, -1.08);
      drawSpeedSign(ctx, spSign.x, spSign.y - 54 * spSign.scale, 16 * spSign.scale, '20');

      if (elapsedSec >= clip.windowStartSec - 0.2) {
        const dash = easeInOut((elapsedSec - clip.windowStartSec) / 2.0);
        const child = project(vanD + 0.045, lerp(-0.66, -0.04, dash));
        drawDetailedPedestrian(
          ctx,
          child.x,
          child.y,
          child.scale * 0.76,
          '#eab308',
          elapsedSec * 1.4,
          true
        );
      }
      break;
    }

    case 'wet-dual-braking': {
      const brakingActive = elapsedSec >= clip.windowStartSec;
      const brakeRamp = brakingActive ? clamp((elapsedSec - clip.windowStartSec) / 2.5, 0, 1) : 0;
      const car1D = lerp(0.25, 0.52, tNorm) + brakeRamp * 0.14;
      const car2D = lerp(0.18, 0.42, tNorm) + brakeRamp * 0.12;
      const c2 = project(car2D, 0.05);
      const c1 = project(car1D, -0.55);

      ctx.fillStyle = 'rgba(226, 232, 240, 0.16)';
      ctx.fillRect(c2.x - 36 * c2.scale, c2.y - 10 * c2.scale, 72 * c2.scale, 10 * c2.scale);
      ctx.fillRect(c1.x - 38 * c1.scale, c1.y - 10 * c1.scale, 76 * c1.scale, 10 * c1.scale);

      drawDetailedCar(
        ctx,
        c2.x,
        c2.y,
        c2.scale,
        '#475569',
        brakingActive,
        brakingActive && Math.sin(elapsedSec * 10) > 0
      );
      drawDetailedCar(ctx, c1.x, c1.y, c1.scale, '#1e293b', brakingActive, false);

      ctx.strokeStyle = 'rgba(226, 232, 240, 0.36)';
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      for (let r = 0; r < 24; r++) {
        const rx = (r * 131 + elapsedSec * 240) % width;
        const ry = (r * 89 + elapsedSec * 520) % height;
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 4, ry + 15);
      }
      ctx.stroke();

      const wiperAngle = -0.35 + Math.sin(elapsedSec * 4.2) * 0.45;
      ctx.strokeStyle = '#0f172a';
      ctx.lineWidth = 4;
      ctx.beginPath();
      for (const baseX of [width * 0.25, width * 0.62]) {
        ctx.moveTo(baseX, height * 0.91);
        ctx.lineTo(baseX + Math.sin(wiperAngle) * 115, height * 0.91 - Math.cos(wiperAngle) * 115);
      }
      ctx.stroke();
      break;
    }

    case 'smart-motorway-redx': {
      const gantryD = lerp(0.18, 0.85, tNorm);
      const gLeft = project(gantryD, -1.04);
      const gRight = project(gantryD, 1.04);
      const gHeight = 96 * gLeft.scale;

      ctx.fillStyle = '#0f172a';
      ctx.fillRect(gLeft.x - 5 * gLeft.scale, gLeft.y - gHeight, 8 * gLeft.scale, gHeight);
      ctx.fillRect(gRight.x - 3 * gRight.scale, gRight.y - gHeight, 8 * gRight.scale, gHeight);
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(gLeft.x, gLeft.y - gHeight, gRight.x - gLeft.x, 28 * gLeft.scale);
      ctx.strokeStyle = '#475569';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(gLeft.x, gLeft.y - gHeight, gRight.x - gLeft.x, 28 * gLeft.scale);

      const redXActive = elapsedSec >= clip.windowStartSec;
      const laneCenters = [0.17, 0.5, 0.83];
      const signY = gLeft.y - gHeight + 14 * gLeft.scale;
      const boxW = 34 * gLeft.scale;
      const boxH = 20 * gLeft.scale;

      laneCenters.forEach((pct, idx) => {
        const lx = lerp(gLeft.x, gRight.x, pct);
        ctx.fillStyle = '#020617';
        ctx.fillRect(lx - boxW / 2, signY - boxH / 2, boxW, boxH);

        if (idx === 0 && redXActive) {
          const xr = 6 * gLeft.scale;
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = Math.max(2, 3 * gLeft.scale);
          ctx.beginPath();
          ctx.moveTo(lx - xr, signY - xr);
          ctx.lineTo(lx + xr, signY + xr);
          ctx.moveTo(lx + xr, signY - xr);
          ctx.lineTo(lx - xr, signY + xr);
          ctx.stroke();
        } else {
          ctx.strokeStyle = '#ef4444';
          ctx.lineWidth = Math.max(1.5, 2 * gLeft.scale);
          ctx.beginPath();
          ctx.arc(lx, signY, 7.5 * gLeft.scale, 0, Math.PI * 2);
          ctx.stroke();
          if (gLeft.scale > 0.48) {
            ctx.font = '700 10px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillStyle = '#f8fafc';
            ctx.fillText(idx === 0 ? '60' : '50', lx, signY + 0.5);
          }
        }
      });

      const stranded = project(clamp(gantryD + 0.05, 0.25, 0.9), -0.68);
      drawDetailedCar(
        ctx,
        stranded.x,
        stranded.y,
        stranded.scale,
        '#94a3b8',
        false,
        Math.sin(elapsedSec * 8) > 0
      );

      const mergeP = easeInOut((elapsedSec - clip.windowStartSec) / 2.2);
      const merger = project(lerp(0.28, 0.62, tNorm), lerp(-0.66, -0.04, mergeP));
      drawDetailedCar(
        ctx,
        merger.x,
        merger.y,
        merger.scale,
        '#0284c7',
        mergeP > 0.1,
        mergeP > 0.04 && Math.sin(elapsedSec * 9) > 0
      );
      break;
    }

    case 'horse-rider-bend': {
      ctx.fillStyle = '#14532d';
      ctx.beginPath();
      ctx.moveTo(0, horizonY - 42);
      ctx.lineTo(vanishX + bendCurve - roadTopHalfW * 0.45, horizonY - 10);
      ctx.lineTo(vanishX - roadBottomHalfW, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      if (elapsedSec >= clip.windowStartSec - 0.55) {
        const emerge = easeInOut((elapsedSec - (clip.windowStartSec - 0.55)) / 4.4);
        const hPos = project(lerp(0.14, 0.68, emerge), -0.44);
        drawDetailedHorseRider(ctx, hPos.x, hPos.y, hPos.scale, elapsedSec);
      }
      break;
    }
  }

  // 6. Lightweight Cockpit Frame
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(width * 0.04, 0);
  ctx.lineTo(width * 0.015, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(width, 0);
  ctx.lineTo(width * 0.96, 0);
  ctx.lineTo(width * 0.985, height);
  ctx.lineTo(width, height);
  ctx.closePath();
  ctx.fill();

  ctx.drawImage(sprites.dashCanvas, 0, sprites.dashY);
  ctx.drawImage(sprites.mirrorCanvas, sprites.mirrorX, 0);

  if (clickFlashAgeSec !== null && clickFlashAgeSec < 0.35) {
    ctx.strokeStyle = `rgba(14, 165, 233, ${1 - clickFlashAgeSec / 0.35})`;
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, width - 6, height - 6);
  }
}

/* --------------------- Detailed Entity Painters --------------------- */

function drawStreetLamp(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  armDir: 'left' | 'right'
) {
  const h = 84 * scale;
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = Math.max(1.5, 3 * scale);
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.lineTo(x, y - h);
  ctx.lineTo(x + (armDir === 'right' ? 18 : -18) * scale, y - h * 0.96);
  ctx.stroke();
}

function drawDetailedCar(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  bodyColor: string,
  brakeLightsOn: boolean,
  hazardFlashOn: boolean
) {
  const w = 78 * scale;
  const h = 50 * scale;

  ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
  ctx.fillRect(x - w * 0.52, y - 4 * scale, w * 1.04, 7 * scale);

  ctx.fillStyle = '#020617';
  ctx.fillRect(x - w * 0.45, y - h * 0.22, w * 0.16, h * 0.24);
  ctx.fillRect(x + w * 0.29, y - h * 0.22, w * 0.16, h * 0.24);

  ctx.fillStyle = bodyColor;
  ctx.fillRect(x - w * 0.5, y - h * 0.62, w, h * 0.48);
  ctx.fillRect(x - w * 0.55, y - h * 0.68, w * 0.08, h * 0.08);
  ctx.fillRect(x + w * 0.47, y - h * 0.68, w * 0.08, h * 0.08);

  ctx.beginPath();
  ctx.moveTo(x - w * 0.44, y - h * 0.62);
  ctx.lineTo(x - w * 0.34, y - h);
  ctx.lineTo(x + w * 0.34, y - h);
  ctx.lineTo(x + w * 0.44, y - h * 0.62);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x - w * 0.33, y - h * 0.92, w * 0.66, h * 0.27);

  ctx.fillStyle = '#facc15';
  ctx.fillRect(x - w * 0.17, y - h * 0.42, w * 0.34, h * 0.14);
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x - w * 0.13, y - h * 0.37, w * 0.26, h * 0.04);

  ctx.fillStyle = brakeLightsOn ? '#ef4444' : '#7f1d1d';
  ctx.fillRect(x - w * 0.46, y - h * 0.54, w * 0.18, h * 0.14);
  ctx.fillRect(x + w * 0.28, y - h * 0.54, w * 0.18, h * 0.14);

  if (brakeLightsOn) {
    ctx.fillStyle = '#ef4444';
    ctx.fillRect(x - w * 0.14, y - h * 0.95, w * 0.28, h * 0.06);
    if (scale > 0.48) {
      ctx.fillStyle = 'rgba(239, 68, 68, 0.26)';
      ctx.fillRect(x - w * 0.52, y - h * 0.62, w * 0.3, h * 0.28);
      ctx.fillRect(x + w * 0.22, y - h * 0.62, w * 0.3, h * 0.28);
    }
  }

  if (hazardFlashOn) {
    ctx.fillStyle = '#fbbf24';
    ctx.fillRect(x - w * 0.46, y - h * 0.38, w * 0.14, h * 0.1);
    ctx.fillRect(x + w * 0.32, y - h * 0.38, w * 0.14, h * 0.1);
  }
}

function drawDoubleDeckerBus(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number
) {
  const bw = 92 * scale;
  const bh = 122 * scale;

  ctx.fillStyle = 'rgba(2, 6, 23, 0.42)';
  ctx.fillRect(x - bw * 0.52, y - 5 * scale, bw * 1.04, 8 * scale);

  ctx.fillStyle = '#020617';
  ctx.fillRect(x - bw * 0.45, y - bh * 0.1, bw * 0.16, bh * 0.11);
  ctx.fillRect(x + bw * 0.29, y - bh * 0.1, bw * 0.16, bh * 0.11);

  ctx.fillStyle = '#dc2626';
  ctx.fillRect(x - bw / 2, y - bh, bw, bh * 0.94);

  ctx.fillStyle = '#1e293b';
  ctx.fillRect(x - bw * 0.42, y - bh * 0.9, bw * 0.84, bh * 0.25);
  ctx.fillRect(x - bw * 0.42, y - bh * 0.54, bw * 0.84, bh * 0.22);

  ctx.fillStyle = '#020617';
  ctx.fillRect(x - bw * 0.28, y - bh * 0.63, bw * 0.56, bh * 0.07);
  if (scale > 0.5) {
    ctx.fillStyle = '#fbbf24';
    ctx.font = '700 10px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('42', x, y - bh * 0.595);
  }

  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(x - bw * 0.36, y - bh * 0.26, bw * 0.72, bh * 0.14);
  ctx.fillStyle = '#facc15';
  ctx.fillRect(x - bw * 0.16, y - bh * 0.15, bw * 0.32, bh * 0.06);
}

function drawDeliveryVan(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  doorOpen: number
) {
  const vw = 74 * scale;
  const vh = 80 * scale;

  ctx.fillStyle = 'rgba(2, 6, 23, 0.4)';
  ctx.fillRect(x - vw * 0.52, y - 4 * scale, vw * 1.04, 7 * scale);

  ctx.fillStyle = '#020617';
  ctx.fillRect(x - vw * 0.45, y - vh * 0.14, vw * 0.16, vh * 0.15);
  ctx.fillRect(x + vw * 0.29, y - vh * 0.14, vw * 0.16, vh * 0.15);

  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x - vw / 2, y - vh, vw, vh * 0.92);
  ctx.strokeStyle = '#94a3b8';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x - vw / 2, y - vh, vw, vh * 0.92);

  ctx.beginPath();
  ctx.moveTo(x, y - vh);
  ctx.lineTo(x, y - vh * 0.12);
  ctx.stroke();

  ctx.fillStyle = '#334155';
  ctx.fillRect(x - vw * 0.38, y - vh * 0.88, vw * 0.32, vh * 0.26);
  ctx.fillRect(x + vw * 0.06, y - vh * 0.88, vw * 0.32, vh * 0.26);

  if (doorOpen > 0.02) {
    ctx.fillStyle = '#e2e8f0';
    ctx.fillRect(x + vw * 0.5, y - vh * 0.68, 28 * scale * doorOpen, vh * 0.52);
    ctx.fillStyle = '#334155';
    ctx.fillRect(x + vw * 0.52, y - vh * 0.64, 22 * scale * doorOpen, vh * 0.2);
  }
}

function drawIceCreamVan(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  elapsedSec: number
) {
  const vw = 82 * scale;
  const vh = 84 * scale;

  ctx.fillStyle = 'rgba(2, 6, 23, 0.4)';
  ctx.fillRect(x - vw * 0.5, y - 4 * scale, vw, 7 * scale);

  ctx.fillStyle = '#fef3c7';
  ctx.fillRect(x - vw / 2, y - vh, vw, vh * 0.92);
  ctx.fillStyle = '#ec4899';
  ctx.fillRect(x - vw / 2, y - vh * 0.52, vw, vh * 0.16);
  ctx.fillStyle = '#334155';
  ctx.fillRect(x - vw * 0.35, y - vh * 0.86, vw * 0.7, vh * 0.25);

  if (Math.sin(elapsedSec * 8) > 0) {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(x, y - vh - 6 * scale, 6 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTractor(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  elapsedSec: number,
  leftIndicatorOn: boolean
) {
  const tw = 90 * scale;
  const th = 88 * scale;

  ctx.fillStyle = 'rgba(2, 6, 23, 0.45)';
  ctx.fillRect(x - tw * 0.56, y - 4 * scale, tw * 1.12, 8 * scale);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x - tw * 0.58, y - th * 0.52, tw * 0.24, th * 0.52);
  ctx.fillRect(x + tw * 0.34, y - th * 0.52, tw * 0.24, th * 0.52);

  ctx.fillStyle = '#15803d';
  ctx.fillRect(x - tw * 0.36, y - th * 0.98, tw * 0.72, th * 0.82);
  ctx.fillStyle = '#bae6fd';
  ctx.fillRect(x - tw * 0.28, y - th * 0.9, tw * 0.56, th * 0.35);

  ctx.fillStyle = Math.sin(elapsedSec * 7) > 0 ? '#fbbf24' : '#b45309';
  ctx.beginPath();
  ctx.arc(x, y - th * 1.03, 5 * scale, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ef4444';
  ctx.fillRect(x - tw * 0.22, y - th * 0.42, tw * 0.44, th * 0.14);

  if (leftIndicatorOn) {
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(x - tw * 0.35, y - th * 0.32, 6 * scale, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawDetailedPedestrian(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  coatColor: string,
  elapsedSec: number,
  isWalking: boolean
) {
  const h = 62 * scale;
  const stride = isWalking ? Math.sin(elapsedSec * 9) * 6 * scale : 0;

  ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
  ctx.fillRect(x - 10 * scale, y - 2 * scale, 20 * scale, 4 * scale);

  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = Math.max(2, 5.5 * scale);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x - 3 * scale, y - h * 0.38);
  ctx.lineTo(x - 4 * scale - stride, y);
  ctx.moveTo(x + 3 * scale, y - h * 0.38);
  ctx.lineTo(x + 4 * scale + stride, y);
  ctx.stroke();

  ctx.fillStyle = coatColor;
  ctx.fillRect(x - 9 * scale, y - h * 0.78, 18 * scale, h * 0.44);

  ctx.beginPath();
  ctx.arc(x, y - h * 0.9, 7.5 * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#fde68a';
  ctx.fill();
}

function drawDetailedCyclist(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  elapsedSec: number,
  shoulderLook: boolean
) {
  ctx.fillStyle = 'rgba(2, 6, 23, 0.35)';
  ctx.fillRect(x - 8 * scale, y - 2 * scale, 16 * scale, 4 * scale);

  ctx.fillStyle = '#0f172a';
  ctx.fillRect(x - 2.5 * scale, y - 32 * scale, 5 * scale, 32 * scale);

  ctx.fillStyle = Math.sin(elapsedSec * 10) > 0 ? '#ef4444' : '#991b1b';
  ctx.beginPath();
  ctx.arc(x, y - 24 * scale, 3 * scale, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#a3e635';
  ctx.fillRect(x - 10 * scale, y - 50 * scale, 20 * scale, 24 * scale);

  ctx.beginPath();
  ctx.arc(x + (shoulderLook ? 4 * scale : 0), y - 58 * scale, 7 * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#ef4444';
  ctx.fill();
}

function drawDetailedHorseRider(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scale: number,
  elapsedSec: number
) {
  const walk = Math.sin(elapsedSec * 4) * 3 * scale;
  ctx.fillStyle = 'rgba(2, 6, 23, 0.38)';
  ctx.fillRect(x - 14 * scale, y - 3 * scale, 28 * scale, 5 * scale);

  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = Math.max(2, 4.5 * scale);
  ctx.beginPath();
  ctx.moveTo(x - 9 * scale, y - 24 * scale);
  ctx.lineTo(x - 10 * scale - walk, y);
  ctx.moveTo(x + 9 * scale, y - 24 * scale);
  ctx.lineTo(x + 10 * scale + walk, y);
  ctx.stroke();

  ctx.fillStyle = '#78350f';
  ctx.beginPath();
  ctx.ellipse(x, y - 36 * scale, 14 * scale, 15 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1c1917';
  ctx.lineWidth = Math.max(2, 4 * scale);
  ctx.beginPath();
  ctx.moveTo(x, y - 34 * scale);
  ctx.lineTo(x + walk * 0.4, y - 14 * scale);
  ctx.stroke();

  ctx.fillStyle = '#bef264';
  ctx.fillRect(x - 9 * scale, y - 68 * scale, 18 * scale, 24 * scale);
  ctx.beginPath();
  ctx.arc(x, y - 76 * scale, 6.5 * scale, 0, Math.PI * 2);
  ctx.fillStyle = '#0f172a';
  ctx.fill();
}

function drawTriangleSign(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  ctx.fillStyle = '#475569';
  ctx.fillRect(x - 2, y, 4, size * 2.1);
  ctx.beginPath();
  ctx.moveTo(x, y - size);
  ctx.lineTo(x + size, y + size * 0.8);
  ctx.lineTo(x - size, y + size * 0.8);
  ctx.closePath();
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = Math.max(2, size * 0.22);
  ctx.stroke();
}

function drawSpeedSign(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  speedText: string
) {
  ctx.fillStyle = '#475569';
  ctx.fillRect(x - 2, y, 4, radius * 2.5);
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = Math.max(2, radius * 0.22);
  ctx.stroke();
  if (radius > 9) {
    ctx.fillStyle = '#0f172a';
    ctx.font = '700 12px monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(speedText, x, y + 1);
  }
}

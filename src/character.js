// Full-Body Grounded Protagonist Rig (HTML5 Canvas 2D)
// Always shows full grounded body with feet on floor/rug/mat (never cut off at waist!)
// Supports standing, brushing, showering, yawning stretch, seated at desk/lab, sleeping in bed, plank, and mirror close-up.

import {
  clamp,
  lerp,
  hexToRgba,
  solveTwoBoneIK,
  drawRoundedRect,
  getOrganicBlink,
} from './math.js';
import { drawAnatomicalBrain } from './brain.js';

const PALETTE = {
  skinLight: '#f2c6a8',
  skinMid: '#e4b08e',
  skinShadow: '#c78d6c',
  blush: 'rgba(214, 112, 94, 0.18)',
  hairBase: '#2a1b16',
  hairMid: '#3c2720',
  hairHi: '#593b30',
  scrunchie: '#b7c9ad',
  sageLight: '#7a9c82',
  sageMid: '#5f8067',
  sageDark: '#425b48',
  sageRib: '#8cae93',
  joggerLight: '#2d313d',
  joggerDark: '#1b1e26',
  sneakerWhite: '#f5f1e8',
  sneakerSole: '#c99b68',
  eyeDark: '#211512',
  lipWarm: '#a65b4c',
};

export function drawProtagonist(ctx, opts = {}) {
  const {
    x = 540,
    y = 1260,         // Hip Y (feet land at y + 328 * scale)
    scale = 1,
    time = 0,
    showLegs = true,
    seated = false,
    facing = 1,       // 1 = right, -1 = left, 0 = front
    expression = 'warm',
    lookX = 0,
    lookY = 0,
    headTiltAdd = 0,
    leanY = 0,
    shiver = 0,
    xrayAlpha = 0,
    brainOpts = {},
    leftHandTarget = null,
    rightHandTarget = null,
    leftHandProp = null,
    rightHandProp = null,
    rimColor = '#f6c453',
    rimAlpha = 0.5,
  } = opts;

  const breath = Math.sin(time * 2.15) * 4.2 * scale;
  const swayX = (Math.sin(time * 1.45) * 5.0 + (shiver > 0 ? Math.sin(time * 42) * 3.0 * shiver : 0)) * scale;
  const headMicroTilt = Math.sin(time * 1.25 + 0.6) * 0.03 + headTiltAdd;
  const blink = getOrganicBlink(time, 0.3);

  const hipX = x + swayX * 0.45;
  const hipY = y;
  const chestX = x + swayX;
  const chestY = y - (215 - leanY * 25) * scale + breath;
  const neckBaseY = chestY - 46 * scale;
  const headX = chestX + facing * 4 * scale;
  const headY = neckBaseY - 88 * scale + leanY * 14 * scale;

  ctx.save();

  // Floor contact shadow when standing
  if (showLegs && !seated) {
    ctx.fillStyle = 'rgba(0, 0, 0, 0.32)';
    ctx.beginPath();
    ctx.ellipse(hipX, hipY + 328 * scale, 95 * scale, 18 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  if (showLegs) {
    drawRelaxedLegs(ctx, hipX, hipY, scale, seated, time);
  }

  // Torso
  ctx.save();
  ctx.translate(chestX, hipY);
  ctx.scale(scale, scale);
  const bOff = (breath - leanY * 18 * scale) / scale;

  const torsoGrad = ctx.createLinearGradient(-90, -265 + bOff, 95, 25);
  torsoGrad.addColorStop(0, PALETTE.sageLight);
  torsoGrad.addColorStop(0.58, PALETTE.sageMid);
  torsoGrad.addColorStop(1, PALETTE.sageDark);

  ctx.fillStyle = torsoGrad;
  ctx.beginPath();
  ctx.moveTo(-88, 16);
  ctx.bezierCurveTo(-96, -85, -104, -205 + bOff, -56, -252 + bOff);
  ctx.quadraticCurveTo(0, -266 + bOff, 56, -252 + bOff);
  ctx.bezierCurveTo(104, -205 + bOff, 96, -85, 88, 16);
  ctx.quadraticCurveTo(0, 26, -88, 16);
  ctx.closePath();
  ctx.fill();

  ctx.save();
  ctx.clip();
  ctx.strokeStyle = 'rgba(28, 42, 32, 0.24)';
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-42, -165 + bOff);
  ctx.quadraticCurveTo(-24, -70, -34, 15);
  ctx.moveTo(44, -155 + bOff);
  ctx.quadraticCurveTo(28, -65, 36, 15);
  ctx.stroke();

  if (rimAlpha > 0.03) {
    ctx.strokeStyle = hexToRgba(rimColor, 0.42 * rimAlpha);
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(52, -252 + bOff);
    ctx.bezierCurveTo(102, -205 + bOff, 96, -85, 88, 16);
    ctx.stroke();
  }
  ctx.restore();

  ctx.fillStyle = PALETTE.sageDark;
  drawRoundedRect(ctx, -88, 2, 176, 20, 8);
  ctx.fill();

  ctx.fillStyle = PALETTE.skinMid;
  drawRoundedRect(ctx, -21, -296 + bOff, 42, 54, 16);
  ctx.fill();
  ctx.fillStyle = 'rgba(138, 82, 58, 0.28)';
  ctx.beginPath();
  ctx.ellipse(0, -264 + bOff, 21, 12, 0, 0, Math.PI);
  ctx.fill();

  ctx.fillStyle = PALETTE.sageRib;
  ctx.beginPath();
  ctx.moveTo(-42, -252 + bOff);
  ctx.quadraticCurveTo(0, -230 + bOff, 42, -252 + bOff);
  ctx.lineTo(31, -264 + bOff);
  ctx.quadraticCurveTo(0, -246 + bOff, -31, -264 + bOff);
  ctx.closePath();
  ctx.fill();

  ctx.restore();

  // Head
  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(headMicroTilt);
  ctx.scale(scale, scale);

  const bunX = -facing * 16;
  const bunY = -92;
  if (xrayAlpha < 0.92) {
    ctx.save();
    ctx.globalAlpha = 1 - xrayAlpha * 0.78;
    const bunGrad = ctx.createLinearGradient(bunX - 40, bunY - 38, bunX + 38, bunY + 26);
    bunGrad.addColorStop(0, PALETTE.hairHi);
    bunGrad.addColorStop(0.5, PALETTE.hairMid);
    bunGrad.addColorStop(1, PALETTE.hairBase);
    ctx.fillStyle = bunGrad;
    ctx.beginPath();
    ctx.moveTo(bunX - 38, bunY + 12);
    ctx.bezierCurveTo(bunX - 48, bunY - 18, bunX - 24, bunY - 42, bunX + 2, bunY - 38);
    ctx.bezierCurveTo(bunX + 28, bunY - 42, bunX + 46, bunY - 16, bunX + 36, bunY + 14);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = PALETTE.scrunchie;
    ctx.beginPath();
    ctx.ellipse(bunX, bunY + 11, 33, 9.5, -0.05 * facing, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = PALETTE.hairBase;
    ctx.beginPath();
    ctx.ellipse(0, -10, 74, 82, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  ctx.save();
  ctx.globalAlpha = lerp(1, 0.35, xrayAlpha);
  ctx.fillStyle = PALETTE.skinShadow;
  ctx.beginPath();
  ctx.ellipse(-65, 8, 10, 17, -0.14, 0, Math.PI * 2);
  ctx.ellipse(65, 8, 10, 17, 0.14, 0, Math.PI * 2);
  ctx.fill();

  const faceGrad = ctx.createLinearGradient(-52, -68, 54, 82);
  faceGrad.addColorStop(0, PALETTE.skinLight);
  faceGrad.addColorStop(0.62, PALETTE.skinMid);
  faceGrad.addColorStop(1, PALETTE.skinShadow);
  ctx.fillStyle = faceGrad;
  ctx.beginPath();
  ctx.moveTo(-63, -20);
  ctx.bezierCurveTo(-65, -70, -34, -84, 0, -84);
  ctx.bezierCurveTo(34, -84, 65, -70, 63, -20);
  ctx.bezierCurveTo(61, 24, 46, 60, 16, 77);
  ctx.quadraticCurveTo(0, 84, -16, 77);
  ctx.bezierCurveTo(-46, 60, -61, 24, -63, -20);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.blush;
  ctx.beginPath();
  ctx.ellipse(-34, 22, 15, 9, 0, 0, Math.PI * 2);
  ctx.ellipse(34, 22, 15, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.globalAlpha = lerp(1, 0.45, xrayAlpha);
  const faceShiftX = facing * 5 + lookX * 4;
  const faceShiftY = lookY * 3;
  const isClosed = expression === 'yawn' || expression === 'splash' || blink > 0.72;

  for (const dir of [-1, 1]) {
    const ex = dir * 23 + faceShiftX;
    const ey = 1 + faceShiftY;
    if (isClosed) {
      ctx.strokeStyle = PALETTE.eyeDark;
      ctx.lineWidth = 2.6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      if (expression === 'yawn') {
        ctx.moveTo(ex - 8, ey + 2);
        ctx.quadraticCurveTo(ex, ey - 4, ex + 8, ey + 2);
      } else {
        ctx.moveTo(ex - 8, ey);
        ctx.quadraticCurveTo(ex, ey + 4, ex + 8, ey);
      }
      ctx.stroke();
    } else {
      const openScale = expression === 'gasp' ? 1.18 : 1 - blink * 0.65;
      ctx.fillStyle = PALETTE.eyeDark;
      ctx.beginPath();
      ctx.ellipse(ex, ey, 3.6, 4.3 * openScale, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#fff9f0';
      ctx.beginPath();
      ctx.arc(ex + 1.3, ey - 1.4 * openScale, 1.15, 0, Math.PI * 2);
      ctx.fill();
    }

    let browLift = 0;
    if (expression === 'gasp') browLift = -5.5;
    else if (expression === 'yawn') browLift = -3.5;
    else if (expression === 'focus' || expression === 'brush') browLift = -1.8;

    ctx.strokeStyle = PALETTE.hairBase;
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(ex - 11, ey - 13 + browLift);
    ctx.quadraticCurveTo(ex, ey - 17.5 + browLift, ex + 11, ey - 12.5 + browLift);
    ctx.stroke();
  }

  ctx.strokeStyle = 'rgba(148, 86, 62, 0.62)';
  ctx.lineWidth = 2.0;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(faceShiftX + facing * 1.5, 4 + faceShiftY);
  ctx.lineTo(faceShiftX + facing * 4.5, 22 + faceShiftY);
  ctx.stroke();

  const mx = faceShiftX;
  const my = 43 + faceShiftY;
  ctx.lineCap = 'round';
  if (expression === 'yawn') {
    ctx.fillStyle = '#5e2822';
    ctx.beginPath();
    ctx.ellipse(mx, my + 3, 10.5, 14, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (expression === 'gasp') {
    ctx.fillStyle = '#632b24';
    ctx.beginPath();
    ctx.ellipse(mx, my + 2, 7.5, 9.5, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (expression === 'speak') {
    const openAmt = 2.5 + 5.5 * Math.abs(Math.sin(time * 8.5));
    ctx.fillStyle = '#6b2f28';
    ctx.beginPath();
    ctx.ellipse(mx, my + 1, 9.5, openAmt, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (expression === 'brush') {
    ctx.strokeStyle = PALETTE.lipWarm;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(mx - 10, my + 1);
    ctx.quadraticCurveTo(mx, my + 4, mx + 10, my + 1);
    ctx.stroke();
    ctx.fillStyle = '#f8fafc';
    for (const [fx, fy, fr] of [[-7, 1, 5.5], [0, 2, 6.5], [8, 1, 5]]) {
      ctx.beginPath();
      ctx.arc(mx + fx, my + fy, fr, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (expression === 'focus' || expression === 'splash') {
    ctx.strokeStyle = PALETTE.lipWarm;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(mx - 9, my + 1);
    ctx.quadraticCurveTo(mx, my + 3, mx + 9, my);
    ctx.stroke();
  } else {
    ctx.strokeStyle = PALETTE.lipWarm;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(mx - 12, my - 1);
    ctx.quadraticCurveTo(mx, my + 7, mx + 12, my - 1);
    ctx.stroke();
  }
  ctx.restore();

  if (xrayAlpha < 0.88) {
    ctx.save();
    ctx.globalAlpha = 1 - xrayAlpha * 0.88;
    const hGrad = ctx.createLinearGradient(-66, -88, 66, -12);
    hGrad.addColorStop(0, PALETTE.hairHi);
    hGrad.addColorStop(0.5, PALETTE.hairMid);
    hGrad.addColorStop(1, PALETTE.hairBase);
    ctx.fillStyle = hGrad;
    ctx.beginPath();
    ctx.moveTo(-65, -14);
    ctx.bezierCurveTo(-70, -64, -36, -92, 0, -90);
    ctx.bezierCurveTo(36, -92, 70, -64, 65, -14);
    ctx.bezierCurveTo(48, -38, 22, -52, -4, -56);
    ctx.bezierCurveTo(-24, -44, -48, -34, -65, -14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  if (xrayAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = clamp(xrayAlpha, 0, 1);
    drawAnatomicalBrain(ctx, {
      x: 0,
      y: -26,
      scale: 0.41,
      facing: facing >= 0 ? 1 : -1,
      time,
      showHeadOutline: true,
      headOutlineAlpha: 0.65,
      ...brainOpts,
    });
    ctx.restore();
  }

  ctx.restore();

  // Arms
  const viewerLeftShoulderX = chestX - 72 * scale;
  const viewerLeftShoulderY = chestY - 22 * scale;
  const viewerRightShoulderX = chestX + 72 * scale;
  const viewerRightShoulderY = chestY - 22 * scale;

  const defaultIdleSwing = Math.sin(time * 2.15 + 1.1) * 7 * scale;
  let rawA = rightHandTarget || { x: chestX - 92 * scale, y: hipY - 8 * scale + defaultIdleSwing };
  let rawB = leftHandTarget || { x: chestX + 92 * scale, y: hipY - 8 * scale - defaultIdleSwing };

  if (!leftHandProp && !rightHandProp && rawA.x > rawB.x) {
    const tmp = rawA;
    rawA = rawB;
    rawB = tmp;
  }

  drawSageArm(ctx, {
    sx: viewerLeftShoulderX,
    sy: viewerLeftShoulderY,
    tx: rawA.x,
    ty: rawA.y,
    scale,
    outwardSign: -1,
    prop: rightHandProp,
    headX,
    headY,
  });

  drawSageArm(ctx, {
    sx: viewerRightShoulderX,
    sy: viewerRightShoulderY,
    tx: rawB.x,
    ty: rawB.y,
    scale,
    outwardSign: 1,
    prop: leftHandProp,
    headX,
    headY,
  });

  ctx.restore();

  return {
    headX,
    headY,
    mouthX: headX + facing * 5 * scale,
    mouthY: headY + 42 * scale,
    chestX,
    chestY,
  };
}

function drawSageArm(ctx, { sx, sy, tx, ty, scale, outwardSign, prop, headX, headY }) {
  const reachDist = Math.hypot(tx - sx, ty - sy);
  const baseSeg = Math.max(94 * scale, Math.min(126 * scale, reachDist * 0.58));
  const ik = solveTwoBoneIK(sx, sy, tx, ty, baseSeg, baseSeg * 0.98, outwardSign);

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  ctx.strokeStyle = PALETTE.sageDark;
  ctx.lineWidth = 36 * scale;
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.lineTo(ik.elbowX, ik.elbowY);
  ctx.lineTo(ik.wristX, ik.wristY);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.sageLight;
  ctx.lineWidth = 30 * scale;
  ctx.beginPath();
  ctx.moveTo(sx, sy - 2 * scale);
  ctx.lineTo(ik.elbowX, ik.elbowY - 2 * scale);
  ctx.lineTo(ik.wristX, ik.wristY - 1.5 * scale);
  ctx.stroke();

  ctx.save();
  ctx.translate(ik.wristX, ik.wristY);
  ctx.rotate(ik.foreAngle);
  ctx.fillStyle = PALETTE.sageRib;
  drawRoundedRect(ctx, -8 * scale, -14 * scale, 15 * scale, 28 * scale, 5 * scale);
  ctx.fill();

  ctx.fillStyle = PALETTE.skinLight;
  ctx.beginPath();
  ctx.ellipse(16 * scale, 0, 17 * scale, 11 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (prop === 'toothbrush') {
    ctx.save();
    const ang = Math.atan2(headY + 42 * scale - ik.wristY, headX - ik.wristX);
    ctx.translate(ik.wristX, ik.wristY);
    ctx.rotate(ang);
    ctx.strokeStyle = '#f97316';
    ctx.lineWidth = 7 * scale;
    ctx.beginPath();
    ctx.moveTo(-14 * scale, 0);
    ctx.lineTo(68 * scale, 0);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    drawRoundedRect(ctx, 52 * scale, -10 * scale, 18 * scale, 9 * scale, 3 * scale);
    ctx.fill();
    ctx.restore();
  } else if (prop === 'phone') {
    ctx.save();
    ctx.translate(ik.wristX + 10 * scale, ik.wristY + 4 * scale);
    ctx.fillStyle = '#1e293b';
    drawRoundedRect(ctx, -26 * scale, -8 * scale, 52 * scale, 14 * scale, 4 * scale);
    ctx.fill();
    ctx.restore();
  } else if (prop === 'cupWater') {
    ctx.save();
    ctx.fillStyle = 'rgba(125, 211, 252, 0.72)';
    ctx.beginPath();
    ctx.arc(ik.wristX + (outwardSign < 0 ? -12 : 12) * scale, ik.wristY - 4 * scale, 14 * scale, 0, Math.PI);
    ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

function drawRelaxedLegs(ctx, hipX, hipY, scale, seated, time) {
  ctx.save();
  ctx.translate(hipX, hipY);
  ctx.scale(scale, scale);

  const kneeShift = Math.sin(time * 1.45) * 3;
  if (!seated) {
    for (const dir of [-1, 1]) {
      const lx = dir * 42;
      ctx.strokeStyle = dir === -1 ? PALETTE.joggerDark : PALETTE.joggerLight;
      ctx.lineWidth = 44;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lx, 12);
      ctx.lineTo(lx + dir * 4 + kneeShift, 155);
      ctx.lineTo(lx + dir * 6, 295);
      ctx.stroke();

      ctx.fillStyle = '#14161d';
      drawRoundedRect(ctx, lx + dir * 6 - 18, 286, 36, 18, 6);
      ctx.fill();

      const sx = lx + dir * 10;
      ctx.fillStyle = PALETTE.sneakerWhite;
      ctx.beginPath();
      ctx.moveTo(sx - 22, 304);
      ctx.lineTo(sx + 24, 304);
      ctx.quadraticCurveTo(sx + 38, 314, sx + 36, 326);
      ctx.lineTo(sx - 24, 326);
      ctx.closePath();
      ctx.fill();

      ctx.fillStyle = PALETTE.sneakerSole;
      drawRoundedRect(ctx, sx - 25, 324, 62, 9, 4);
      ctx.fill();
    }
  } else {
    for (const dir of [-1, 1]) {
      const lx = dir * 46;
      ctx.strokeStyle = dir === -1 ? PALETTE.joggerDark : PALETTE.joggerLight;
      ctx.lineWidth = 44;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(lx, 14);
      ctx.lineTo(lx + dir * 18, 86);
      ctx.lineTo(lx + dir * 16, 238);
      ctx.stroke();

      const sx = lx + dir * 18;
      ctx.fillStyle = PALETTE.sneakerWhite;
      drawRoundedRect(ctx, sx - 22, 238, 52, 24, 10);
      ctx.fill();
      ctx.fillStyle = PALETTE.sneakerSole;
      drawRoundedRect(ctx, sx - 23, 258, 54, 8, 4);
      ctx.fill();
    }
  }
  ctx.restore();
}

export function drawProtagonistPlank(ctx, opts = {}) {
  const { cx = 540, floorY = 1410, scale = 1, time = 0, xrayAlpha = 0 } = opts;

  const breath = Math.sin(time * 3.4) * 3.5 * scale;
  const microTremor = Math.sin(time * 24) * 1.4 * scale;
  const heartPulse = Math.pow(Math.max(0, Math.sin(time * 7.2)), 3);

  ctx.save();
  ctx.translate(cx, floorY);
  ctx.scale(scale, scale);

  ctx.fillStyle = '#3b4d43';
  drawRoundedRect(ctx, -430, -12, 860, 16, 8);
  ctx.fill();

  const toeX = -335, toeY = -14, ankleX = -325, ankleY = -58;
  const hipX = -82, hipY = -128 + breath * 0.6 + microTremor;
  const shoulderX = 168, shoulderY = -172 + breath + microTremor;
  const elbowX = 158, elbowY = -24, handX = 248, handY = -22;
  const headX = 258, headY = -192 + breath * 0.8;

  ctx.fillStyle = PALETTE.sneakerWhite;
  ctx.beginPath();
  ctx.moveTo(ankleX - 18, ankleY - 6);
  ctx.lineTo(ankleX + 16, ankleY + 4);
  ctx.lineTo(toeX + 12, toeY);
  ctx.lineTo(toeX - 16, toeY);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = PALETTE.joggerLight;
  ctx.lineWidth = 46;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(ankleX, ankleY);
  ctx.lineTo(hipX, hipY);
  ctx.stroke();

  const swGrad = ctx.createLinearGradient(hipX, hipY - 40, shoulderX, shoulderY + 40);
  swGrad.addColorStop(0, PALETTE.sageDark);
  swGrad.addColorStop(0.5, PALETTE.sageMid);
  swGrad.addColorStop(1, PALETTE.sageLight);
  ctx.strokeStyle = swGrad;
  ctx.lineWidth = 68;
  ctx.beginPath();
  ctx.moveTo(hipX, hipY);
  ctx.lineTo(shoulderX, shoulderY);
  ctx.stroke();

  ctx.strokeStyle = PALETTE.skinMid;
  ctx.lineWidth = 26;
  ctx.beginPath();
  ctx.moveTo(shoulderX + 24, shoulderY - 8);
  ctx.lineTo(headX - 18, headY + 6);
  ctx.stroke();

  ctx.save();
  ctx.translate(headX, headY);
  ctx.rotate(0.28);
  ctx.fillStyle = PALETTE.hairMid;
  ctx.beginPath();
  ctx.arc(-52, -36, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.skinLight;
  ctx.beginPath();
  ctx.arc(0, 0, 44, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.hairBase;
  ctx.beginPath();
  ctx.arc(-6, -8, 45, Math.PI * 0.72, Math.PI * 1.92);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.eyeDark;
  ctx.beginPath();
  ctx.ellipse(26, -2, 3.2, 3.8, 0, 0, Math.PI * 2);
  ctx.fill();

  if (xrayAlpha > 0.02) {
    ctx.globalAlpha = xrayAlpha;
    drawAnatomicalBrain(ctx, {
      x: -4, y: -8, scale: 0.24, facing: 1, time, showHeadOutline: true,
      prefrontalGlow: 1.0, motorGlow: 0.9, overallGlow: 0.9,
    });
  }
  ctx.restore();

  ctx.strokeStyle = PALETTE.sageLight;
  ctx.lineWidth = 32;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(shoulderX, shoulderY + 6);
  ctx.lineTo(elbowX, elbowY);
  ctx.lineTo(handX, handY);
  ctx.stroke();

  if (xrayAlpha > 0.02) {
    ctx.save();
    ctx.globalAlpha = xrayAlpha;
    const heartX = shoulderX - 38;
    const heartY = shoulderY + 6;
    const hScale = 1 + 0.24 * heartPulse;

    ctx.strokeStyle = '#fb7185';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 6]);
    ctx.lineDashOffset = -time * 48;
    ctx.beginPath();
    ctx.moveTo(heartX, heartY);
    ctx.quadraticCurveTo(shoulderX + 18, shoulderY - 14, headX - 6, headY - 8);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.save();
    ctx.translate(heartX, heartY);
    ctx.scale(hScale, hScale);
    ctx.fillStyle = '#e11d48';
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.bezierCurveTo(-24, 4, -22, -18, -8, -18);
    ctx.bezierCurveTo(-2, -18, 0, -11, 0, -11);
    ctx.bezierCurveTo(0, -11, 2, -18, 8, -18);
    ctx.bezierCurveTo(22, -18, 24, 4, 0, 18);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.restore();
  }

  ctx.restore();
}

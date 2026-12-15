// 10-Beat High-Density 2.5D Documentary Timeline (Video 1 Visual Craft — Auto-Synced EN / ES)
// Dynamically syncs beat boundaries to captions.json so ANY English or Spanish voiceover
// automatically hits every visual cut, full-screen diagram, and camera zoom on the exact spoken cue.

import {
  clamp,
  lerp,
  easeInOutCubic,
  smoothRange,
  popRange,
  hexToRgba,
  drawRoundedRect,
  resetShadow,
} from './math.js';
import { getStrings } from './i18n.js';
import { drawAnatomicalBrain } from './brain.js';
import { drawProtagonist, drawProtagonistPlank } from './character.js';
import {
  drawHabitTrackerHUD,
  drawLivingRoom,
  drawBathroomScene,
  drawShowerStall,
  drawLabRoom,
  drawCircularTimer,
} from './apartments.js';
import {
  drawFannedPapers,
  drawJugglingHandsAndCalendar,
  drawMRIScan,
  drawCircularBrainLens,
  drawJournalPaper,
  draw14DayCalendar,
  drawNetherlandsMap,
  drawDaysOffCalendar,
  drawNoradrenalineMolecule,
  drawBrainThermometer,
  drawSagittalSmellDiagram,
  drawMemoryCardsGame,
  drawUVARotundaAndMen,
  drawECGStrip,
  drawPaperStack27,
  drawFlippingCalendarNov,
  drawPhoneShareSheet,
} from './cutaways.js';

function findPhraseTime(phrases, patterns, fallback) {
  for (const p of phrases) {
    const text = p.words.map((w) => w.word).join(' ').toLowerCase();
    for (const pat of patterns) {
      if (pat.test(text)) return Math.max(0, p.start - 0.15);
    }
  }
  return fallback;
}

let cachedBeatsKey = '';
let cachedBeats = null;

export function getBeatBoundaries(captionsData) {
  const dur = captionsData?.duration ?? 157.4209;
  const phrases = captionsData?.phrases ?? [];
  const key = `${dur}_${phrases.length}`;
  if (cachedBeats && cachedBeatsKey === key) return cachedBeats;

  const h1 = findPhraseTime(phrases, [/\bnumber\s*one\b/i, /\bnúmero\s*uno\b/i, /\bhábito\s*1\b/i, /\buno[,.:]/i], dur * 0.132);
  const h2 = findPhraseTime(phrases, [/\bnumber\s*two\b/i, /\bnúmero\s*dos\b/i, /\bdos[,.:]/i], dur * 0.245);
  const h3 = findPhraseTime(phrases, [/\bnumber\s*three\b/i, /\bnúmero\s*tres\b/i, /\btres[,.:]/i], dur * 0.348);
  const h4 = findPhraseTime(phrases, [/\bnumber\s*four\b/i, /\bnúmero\s*cuatro\b/i, /\bcuatro[,.:]/i], dur * 0.440);
  const h5 = findPhraseTime(phrases, [/\bnumber\s*five\b/i, /\bnúmero\s*cinco\b/i, /\bcinco[,.:]/i], dur * 0.548);
  const h6 = findPhraseTime(phrases, [/\bnumber\s*six\b/i, /\bnúmero\s*seis\b/i, /\bseis[,.:]/i], dur * 0.652);
  const h7 = findPhraseTime(phrases, [/\bnumber\s*seven\b/i, /\bnúmero\s*siete\b/i, /\bsiete[,.:]/i], dur * 0.747);
  const h8 = findPhraseTime(phrases, [/\bnumber\s*eight\b/i, /\bnúmero\s*ocho\b/i, /\bocho[,.:]/i], dur * 0.808);
  const outro = findPhraseTime(phrases, [/\bnone of these\b/i, /\bninguno de estos\b/i, /\bnada de esto\b/i], dur * 0.907);

  cachedBeatsKey = key;
  cachedBeats = { h1, h2, h3, h4, h5, h6, h7, h8, outro, dur };
  return cachedBeats;
}

function applyWorldCamera(ctx, time, scale, focusX = 540, focusY = 980, viewY = 980, driftAmp = 0.8) {
  const s = Math.max(1.02, scale);
  const driftX = Math.sin(time * 0.85) * 8 * driftAmp;
  const driftY = Math.cos(time * 0.65) * 6 * driftAmp;

  const minFX = 540 / s;
  const maxFX = 1080 - 540 / s;
  const fx = clamp(focusX + driftX, Math.min(minFX, 540), Math.max(maxFX, 540));

  const minFY = viewY / s;
  const maxFY = 1920 - (1920 - viewY) / s;
  const fy = clamp(focusY + driftY, Math.min(minFY, viewY), Math.max(maxFY, viewY));

  ctx.fillStyle = '#15110e';
  ctx.fillRect(0, 0, 1080, 1920);
  ctx.translate(540, viewY);
  ctx.scale(s, s);
  ctx.translate(-fx, -fy);
}

export function renderTimelineScene(ctx, t, captionsData) {
  const B = getBeatBoundaries(captionsData);
  const S = getStrings(captionsData?.language || 'en');

  ctx.save();
  let activeHabit = 0;
  let habitLocalT = 0;

  if (t < B.h1) {
    renderBeat1_Intro(ctx, t, B, S);
  } else if (t < B.h2) {
    activeHabit = 1; habitLocalT = t - B.h1;
    renderBeat2_Toothbrush(ctx, t, B.h1, B.h2, S);
  } else if (t < B.h3) {
    activeHabit = 2; habitLocalT = t - B.h2;
    renderBeat3_ColdShower(ctx, t, B.h2, B.h3, S);
  } else if (t < B.h4) {
    activeHabit = 3; habitLocalT = t - B.h3;
    renderBeat4_Yawn(ctx, t, B.h3, B.h4, S);
  } else if (t < B.h5) {
    activeHabit = 4; habitLocalT = t - B.h4;
    renderBeat5_RoseScent(ctx, t, B.h4, B.h5, S);
  } else if (t < B.h6) {
    activeHabit = 5; habitLocalT = t - B.h5;
    renderBeat6_NoPhone(ctx, t, B.h5, B.h6, S);
  } else if (t < B.h7) {
    activeHabit = 6; habitLocalT = t - B.h6;
    renderBeat7_Plank(ctx, t, B.h6, B.h7, S);
  } else if (t < B.h8) {
    activeHabit = 7; habitLocalT = t - B.h7;
    renderBeat8_ColdSplash(ctx, t, B.h7, B.h8, S);
  } else if (t < B.outro) {
    activeHabit = 8; habitLocalT = t - B.h8;
    renderBeat9_MirrorGratitude(ctx, t, B.h8, B.outro, S);
  } else {
    renderBeat10_Outro(ctx, t, B.outro, B.dur, S);
  }

  // Subtle warm documentary edge vignette
  const vig = ctx.createRadialGradient(540, 960, 500, 540, 960, 1220);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(0.78, 'rgba(10,7,5,0.18)');
  vig.addColorStop(1, 'rgba(8,6,4,0.52)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, 1080, 1920);

  if (activeHabit > 0) {
    drawHabitTrackerHUD(ctx, activeHabit, habitLocalT, S.habit);
  }

  ctx.restore();
}

// ============================================================================
// BEAT 1: Intro + Fanned Journals -> Full-Screen Brain -> Juggling + Month 3 -> MRI hMT/V5
// ============================================================================
function renderBeat1_Intro(ctx, t, B, S) {
  const u = clamp(t / B.h1, 0, 1);

  if (u < 0.22) {
    // Sub-beat 1A: Bathroom brushing + fanned Nature/Science/PLOS papers behind
    ctx.save();
    applyWorldCamera(ctx, t, lerp(1.04, 1.18, u / 0.22), 540, 1140, 980, 0.7);
    drawBathroomScene(ctx, { time: t, floorY: 1480 });
    drawFannedPapers(ctx, clamp((u - 0.04) / 0.14, 0, 1));
    drawProtagonist(ctx, {
      x: 420,
      y: 1210,
      scale: 0.96,
      time: t,
      facing: 1,
      expression: 'brush',
      leftHandTarget: { x: 460, y: 890 },
      leftHandProp: 'toothbrush',
    });
    ctx.restore();
  } else if (u < 0.48) {
    // Sub-beat 1B: Full-screen glowing brain + animated neural pathways ("neuroplasticity")
    ctx.fillStyle = '#120f0d';
    ctx.fillRect(0, 0, 1080, 1920);
    drawAnatomicalBrain(ctx, {
      x: 540,
      y: 940,
      scale: lerp(1.55, 1.72, (u - 0.22) / 0.26),
      facing: 1,
      time: t,
      prefrontalGlow: 0.7,
      networkAlpha: smoothRange(0.24, 0.35, u),
      overallGlow: 0.9,
      calloutText: S.neuroplasticity,
    });
  } else if (u < 0.66) {
    // Sub-beat 1C: Juggling hands + Month 3 calendar
    const subU = (u - 0.48) / 0.18;
    drawJugglingHandsAndCalendar(ctx, t, subU > 0.32, clamp((subU - 0.32) / 0.65, 0, 1), S);
  } else {
    // Sub-beat 1D: MRI Brain Scan showing hMT/V5 growing then shrinking back
    const subU = (u - 0.66) / 0.34;
    const grow = smoothRange(0.1, 0.52, subU) * (1 - smoothRange(0.68, 0.95, subU));
    drawMRIScan(ctx, t, grow, S);
  }
}

// ============================================================================
// BEAT 2 (Habit 1): Toothbrush -> Circular Brain Lens -> Journal Paper -> 14-Day Cal -> Wave
// ============================================================================
function renderBeat2_Toothbrush(ctx, t, start, end, S) {
  const u = clamp((t - start) / (end - start), 0, 1);

  ctx.save();
  const camS = u < 0.38 ? lerp(1.06, 1.24, u / 0.38) : 1.08;
  applyWorldCamera(ctx, t, camS, 540, 1140, 980, 0.7);
  drawBathroomScene(ctx, { time: t, floorY: 1480 });

  const wobble = Math.sin(t * 11) * 14;
  drawProtagonist(ctx, {
    x: 385,
    y: 1210,
    scale: 0.96,
    time: t,
    facing: 1,
    expression: 'brush',
    leftHandTarget: { x: 435 + wobble, y: 895 },
    leftHandProp: 'toothbrush',
  });
  ctx.restore();

  if (u >= 0.16 && u < 0.42) {
    // Circular Magnified Brain Lens (autopilot vs attention)
    const pop = popRange(0.16, 0.24, u, 1.2);
    ctx.save();
    ctx.translate(715, 920);
    ctx.scale(pop, pop);
    drawCircularBrainLens(
      ctx,
      0,
      0,
      245,
      { time: t, prefrontalGlow: smoothRange(0.26, 0.38, u), motorGlow: 0.85, networkAlpha: 0.7 },
      S.autopilot,
      S.attention
    );
    ctx.restore();
  } else if (u >= 0.42 && u < 0.68) {
    // Journal Paper Cutaway (Denson et al., 2011)
    drawJournalPaper(ctx, popRange(0.42, 0.49, u, 1.15), smoothRange(0.48, 0.62, u), S);
  } else if (u >= 0.68 && u < 0.84) {
    // 14-Day Calendar ticking off
    draw14DayCalendar(ctx, (u - 0.68) / 0.16, S);
  } else if (u >= 0.84) {
    // Calm flatline vs jagged insult spike
    ctx.save();
    ctx.strokeStyle = '#6ee7b7';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(220, 820);
    ctx.lineTo(860, 820);
    ctx.stroke();

    ctx.strokeStyle = '#ef4444';
    ctx.lineWidth = 5;
    ctx.beginPath();
    for (let i = 0; i <= 40; i++) {
      const px = 220 + (i / 40) * 640;
      const py = 960 + (i > 12 && i < 28 ? Math.sin(i * 2.5 + t * 12) * 58 : 0);
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.stroke();
    ctx.restore();
  }
}

// ============================================================================
// BEAT 3 (Habit 2): Shower Dial -> Goosebumps + C8H11NO3 -> Netherlands Map -> -29% Cal
// ============================================================================
function renderBeat3_ColdShower(ctx, t, start, end, S) {
  const u = clamp((t - start) / (end - start), 0, 1);

  if (u < 0.56) {
    const coldMix = smoothRange(0.12, 0.28, u);
    const camS = lerp(1.06, 1.38, smoothRange(0.18, 0.5, u));
    ctx.save();
    applyWorldCamera(ctx, t, camS, 540, 1080, 980, 0.8 + coldMix * 0.4);
    drawShowerStall(ctx, { time: t, coldMix });

    drawProtagonist(ctx, {
      x: 540,
      y: 1240,
      scale: 0.98,
      time: t,
      facing: 0,
      expression: coldMix > 0.4 ? 'gasp' : 'calm',
      shiver: coldMix,
      leftHandTarget: { x: 640, y: 1020 - coldMix * 60 },
      rightHandTarget: { x: 440, y: 1020 - coldMix * 60 },
      rimColor: '#67e8f9',
      rimAlpha: 0.85,
    });
    ctx.restore();

    // 30s Countdown Dial
    const secLeft = Math.max(0, Math.ceil(30 * (1 - clamp(u / 0.56, 0, 1))));
    drawCircularTimer(ctx, {
      x: 195,
      y: 520,
      radius: 76,
      progress: clamp(u / 0.56, 0.1, 1),
      labelTop: S.sec.toUpperCase(),
      valueText: `0:${String(secLeft).padStart(2, '0')}`,
      color: coldMix > 0.4 ? '#38bdf8' : '#f6c453',
    });

    if (u >= 0.25 && u < 0.56) {
      drawCircularBrainLens(ctx, 255, 860, 145, { time: t, noradrenaline: 1, overallGlow: 0.9 }, '', S.noradrenaline);
      drawNoradrenalineMolecule(ctx, 760, 1280, S);
    }
  } else if (u < 0.78) {
    drawNetherlandsMap(ctx, (u - 0.56) / 0.22, S);
  } else {
    drawDaysOffCalendar(ctx, (u - 0.78) / 0.22, S);
  }
}

// ============================================================================
// BEAT 4 (Habit 3): Yawn Stretch -> Side-Profile Cool Air + Thermometer -> Snowing Window
// ============================================================================
function renderBeat4_Yawn(ctx, t, start, end, S) {
  const u = clamp((t - start) / (end - start), 0, 1);
  const snowAmt = smoothRange(0.68, 0.85, u);
  const zoomP = smoothRange(0.2, 0.4, u) * (1 - smoothRange(0.62, 0.72, u));
  const camS = lerp(1.06, 2.05, zoomP);

  ctx.save();
  applyWorldCamera(ctx, t, camS, 540, lerp(1140, 960, zoomP), 980, 0.8);
  drawLivingRoom(ctx, { time: t, floorY: 1480, snowAmount: snowAmt });

  const yawn = u < 0.65;
  const anchors = drawProtagonist(ctx, {
    x: 470,
    y: 1210,
    scale: 0.96,
    time: t,
    facing: 1,
    expression: yawn ? 'yawn' : 'warm',
    leftHandTarget: yawn ? { x: 580, y: 840 } : { x: 550, y: 1200 },
    rightHandTarget: yawn ? { x: 360, y: 840 } : { x: 390, y: 1200 },
    xrayAlpha: clamp(zoomP * 0.95, 0, 1),
    brainOpts: { coolingFlow: 1.0, prefrontalGlow: 0.75, overallGlow: 0.9 },
  });

  if (yawn) {
    ctx.strokeStyle = 'rgba(103, 232, 249, 0.75)';
    ctx.lineWidth = 4;
    ctx.setLineDash([8, 8]);
    ctx.lineDashOffset = t * 80;
    for (let i = 0; i < 3; i++) {
      ctx.beginPath();
      ctx.moveTo(740, anchors.mouthY - 15 + i * 15);
      ctx.lineTo(anchors.mouthX + 12, anchors.mouthY);
      ctx.stroke();
    }
    ctx.setLineDash([]);
  }
  ctx.restore();

  if (zoomP > 0.35) {
    drawBrainThermometer(ctx, 185, 980, smoothRange(0.32, 0.62, u), S);
  }
  if (snowAmt > 0.25) {
    ctx.fillStyle = 'rgba(17, 23, 31, 0.9)';
    drawRoundedRect(ctx, 110, 1540, 860, 95, 18);
    ctx.fill();
    ctx.fillStyle = '#e2e8f0';
    ctx.font = `700 24px 'Inter', sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(S.winterStudy, 540, 1596);
  }
}

// ============================================================================
// BEAT 5 (Habit 4): Study Desk -> Full-Screen Sagittal Smell Diagram -> Memory Cards -> Sleep
// ============================================================================
function renderBeat5_RoseScent(ctx, t, start, end, S) {
  const u = clamp((t - start) / (end - start), 0, 1);

  if (u < 0.26) {
    // Desk + Diffuser
    ctx.save();
    applyWorldCamera(ctx, t, lerp(1.06, 1.24, u / 0.26), 540, 1140, 980, 0.7);
    drawLivingRoom(ctx, { time: t, floorY: 1480 });
    drawProtagonist(ctx, { x: 400, y: 1210, scale: 0.96, time: t, seated: true, facing: 1, expression: 'focus' });
    // Desk & Diffuser
    ctx.fillStyle = '#5c3a24';
    ctx.fillRect(360, 1180, 460, 24);
    ctx.fillStyle = '#f5ebe0';
    drawRoundedRect(ctx, 680, 1080, 76, 100, 20);
    ctx.fill();
    ctx.restore();
  } else if (u < 0.56) {
    // Full-Screen Sagittal Head Cutaway (Thalamus vs Olfactory Bulb -> Hippocampus)
    drawSagittalSmellDiagram(ctx, t, (u - 0.26) / 0.30, S);
  } else if (u < 0.78) {
    // Memory Card Matching Game + Rose in Vase
    ctx.save();
    applyWorldCamera(ctx, t, 1.15, 540, 1060, 980, 0.6);
    drawLivingRoom(ctx, { time: t, floorY: 1480 });
    ctx.restore();
    drawMemoryCardsGame(ctx, (u - 0.56) / 0.22);
  } else {
    // Sleeping in Bed + Rose Scent Brain Lens
    ctx.save();
    applyWorldCamera(ctx, t, lerp(1.05, 1.28, (u - 0.78) / 0.22), 540, 1140, 980, 0.5);
    drawLivingRoom(ctx, { time: t, floorY: 1480, nightMode: true });
    ctx.fillStyle = '#334155';
    drawRoundedRect(ctx, 180, 1280, 720, 180, 28);
    ctx.fill();
    drawProtagonist(ctx, { x: 350, y: 1420, scale: 0.85, time: t, facing: 1, expression: 'splash', headTiltAdd: -0.25 });
    ctx.restore();
    drawCircularBrainLens(ctx, 430, 860, 180, { time: t, hippocampusGlow: 1.0, networkAlpha: 0.9 });
  }
}

// ============================================================================
// BEAT 6 (Habit 5): 3:00 Timer -> Prefrontal Focus -> UVA Rotunda 12/18 -> Dark Shock Lab
// ============================================================================
function renderBeat6_NoPhone(ctx, t, start, end, S) {
  const u = clamp((t - start) / (end - start), 0, 1);

  if (u < 0.45) {
    const brainZ = smoothRange(0.22, 0.34, u);
    ctx.save();
    applyWorldCamera(ctx, t, lerp(1.06, 2.0, brainZ), 460, lerp(1160, 960, brainZ), 980, 0.7);
    drawLivingRoom(ctx, { time: t, floorY: 1480 });
    drawProtagonist(ctx, {
      x: 420,
      y: 1210,
      scale: 0.96,
      time: t,
      seated: true,
      facing: 1,
      expression: 'calm',
      xrayAlpha: brainZ * 0.92,
      brainOpts: { prefrontalGlow: 1.0, overallGlow: 0.88 },
    });
    ctx.restore();

    const sec = Math.max(54, Math.round(180 * (1 - u / 0.45)));
    drawCircularTimer(ctx, {
      x: 780,
      y: 860,
      radius: 96,
      progress: u / 0.45,
      labelTop: 'MIN',
      valueText: `${Math.floor(sec / 60)}:${String(sec % 60).padStart(2, '0')}`,
      color: '#f6c453',
    });
  } else if (u < 0.72) {
    drawUVARotundaAndMen(ctx, (u - 0.45) / 0.27, S);
  } else {
    // Dark Lab Room with Red Shock Button + Zap
    ctx.save();
    applyWorldCamera(ctx, t, lerp(1.06, 1.25, (u - 0.72) / 0.28), 540, 1140, 980, 0.7);
    drawLabRoom(ctx, { floorY: 1480 });
    drawProtagonist(ctx, { x: 410, y: 1210, scale: 0.96, time: t, seated: true, facing: 1, expression: 'gasp' });
    ctx.fillStyle = '#94a3b8';
    ctx.fillRect(460, 1170, 320, 18);
    ctx.fillStyle = '#ef4444';
    drawRoundedRect(ctx, 570, 1135, 80, 35, 14);
    ctx.fill();
    if (u > 0.85) {
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(410, 820);
      ctx.lineTo(445, 760);
      ctx.lineTo(425, 750);
      ctx.lineTo(465, 690);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// ============================================================================
// BEAT 7 (Habit 6): Plank + 0:30 Stopwatch -> ECG Strip -> Prefrontal Brain Glow
// ============================================================================
function renderBeat7_Plank(ctx, t, start, end, S) {
  const u = clamp((t - start) / (end - start), 0, 1);
  const xray = smoothRange(0.45, 0.6, u);
  const camS = lerp(1.06, 1.65, smoothRange(0.45, 0.7, u) * (1 - smoothRange(0.75, 0.88, u)));

  ctx.save();
  applyWorldCamera(ctx, t, camS, lerp(540, 720, xray), 1240, 980, 0.8);
  drawLivingRoom(ctx, { time: t, floorY: 1480 });
  drawProtagonistPlank(ctx, { cx: 530, floorY: 1465, scale: 1.02, time: t, xrayAlpha: xray });
  ctx.restore();

  const sec = Math.min(30, Math.max(1, Math.round(u * 30)));
  drawCircularTimer(ctx, {
    x: 210,
    y: 540,
    radius: 82,
    progress: sec / 30,
    labelTop: S.sec.toUpperCase(),
    valueText: `0:${String(sec).padStart(2, '0')}`,
    color: '#f6c453',
  });

  if (u >= 0.25 && u < 0.55) {
    drawECGStrip(ctx, t, 760, 0, S);
  } else if (u >= 0.55 && u < 0.82) {
    drawAnatomicalBrain(ctx, {
      x: 540,
      y: 780,
      scale: 1.15,
      facing: 1,
      time: t,
      prefrontalGlow: 1.0,
      overallGlow: 0.9,
      calloutText: S.frontOfBrain,
      calloutSub: S.about10Min,
    });
  }
}

// ============================================================================
// BEAT 8 (Habit 7): Cold Face Splash -> Water-Level Diving Gauge -> Lead II ECG Slowing
// ============================================================================
function renderBeat8_ColdSplash(ctx, t, start, end, S) {
  const u = clamp((t - start) / (end - start), 0, 1);
  const zoom = smoothRange(0.25, 0.55, u);

  ctx.save();
  applyWorldCamera(ctx, t, lerp(1.08, 1.65, zoom), 540, 1120, 980, 0.7);
  drawBathroomScene(ctx, { time: t, floorY: 1480, runningWater: true });

  const splash = Math.sin(u * Math.PI * 3) * 0.5 + 0.5;
  drawProtagonist(ctx, {
    x: 410,
    y: 1210,
    scale: 0.96,
    time: t,
    facing: 1,
    leanY: 0.5,
    expression: splash > 0.6 ? 'splash' : 'calm',
    leftHandTarget: { x: 460, y: lerp(1140, 880, splash) },
    leftHandProp: 'cupWater',
    rimColor: '#38bdf8',
    rimAlpha: 0.85,
  });
  ctx.restore();

  if (u >= 0.32) {
    drawECGStrip(ctx, t, 1540, smoothRange(0.32, 0.85, u), S);
  }
}

// ============================================================================
// BEAT 9 (Habit 8): Mirror Speaking -> 27 Studies Stack -> Rising Mood -> Eye-to-Eye Zoom
// ============================================================================
function renderBeat9_MirrorGratitude(ctx, t, start, end, S) {
  const u = clamp((t - start) / (end - start), 0, 1);
  const closeUp = smoothRange(0.62, 0.88, u);

  ctx.save();
  applyWorldCamera(ctx, t, lerp(1.08, 1.78, closeUp), 540, lerp(1120, 920, closeUp), 980, 0.6);
  drawBathroomScene(ctx, { time: t, floorY: 1480 });

  const anchors = drawProtagonist(ctx, {
    x: 430,
    y: 1210,
    scale: 0.96,
    time: t,
    facing: 1,
    expression: u < 0.85 ? 'speak' : 'warm',
    rimColor: '#f6c453',
    rimAlpha: 0.85,
  });

  // Golden voice ripples
  for (let r = 0; r < 3; r++) {
    const prog = (t * 0.75 + r * 0.33) % 1;
    ctx.strokeStyle = hexToRgba('#f6c453', (1 - prog) * 0.65);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(anchors.mouthX + 18, anchors.mouthY, 20 + prog * 110, -0.6, 0.6);
    ctx.stroke();
  }
  ctx.restore();

  if (u >= 0.24 && u < 0.56) {
    drawPaperStack27(ctx, (u - 0.24) / 0.32, S);
  }
}

// ============================================================================
// BEAT 10 (Outro): Flipping Nov 2026 Calendar -> 8 Pathways -> Phone Share Sheet UI
// ============================================================================
function renderBeat10_Outro(ctx, t, start, end, S) {
  const u = clamp((t - start) / (end - start), 0, 1);

  if (u < 0.72) {
    ctx.fillStyle = '#14100d';
    ctx.fillRect(0, 0, 1080, 1920);
    drawAnatomicalBrain(ctx, {
      x: 540,
      y: 820,
      scale: lerp(1.42, 1.62, u / 0.72),
      facing: 1,
      time: t,
      prefrontalGlow: 1,
      motorGlow: 1,
      hippocampusGlow: 1,
      networkAlpha: smoothRange(0.05, 0.55, u),
      overallGlow: 1,
    });

    if (u < 0.48) {
      drawFlippingCalendarNov(ctx, u / 0.48, S);
    }
  } else {
    drawPhoneShareSheet(ctx, t, (u - 0.72) / 0.28, S);
  }
}

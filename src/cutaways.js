// Bespoke Scientific & Data Cutaways (Video 1 Visual Craft — Bilingual EN / ES)
// Replaces generic text cards with custom visual metaphors: fanned journals, MRI scan,
// C8H11NO3 molecule, Netherlands dot-density map, sagittal smell-to-hippocampus diagram,
// memory cards, UVA Rotunda, Raven's matrix, Lead II ECG, 27-paper stack, and Phone Share Sheet.

import { clamp, lerp, easeInOutCubic, easeOutBack, hash11, hexToRgba, drawRoundedRect, resetShadow } from './math.js';
import { drawAnatomicalBrain } from './brain.js';

export function drawFannedPapers(ctx, progress) {
  const p = easeOutBack(clamp(progress, 0, 1), 1.2);
  if (p <= 0.01) return;
  const papers = [
    { ang: -0.32, title: 'PLOS', sub: 'Buijze et al., 2016', x: -160 },
    { ang: -0.16, title: 'Science', sub: 'Rasch et al., 2007', x: -80 },
    { ang: 0.0, title: 'Nature', sub: 'Draganski et al., 2004', x: 0 },
    { ang: 0.16, title: 'Science', sub: 'Wilson et al., 2014', x: 80 },
    { ang: 0.32, title: 'J. Pers.', sub: 'Denson et al., 2011', x: 160 },
  ];

  ctx.save();
  ctx.translate(540, 1180);
  for (let i = 0; i < papers.length; i++) {
    const item = papers[i];
    ctx.save();
    ctx.rotate(item.ang * p);
    ctx.translate(item.x * p * 0.4, -200 * p);
    ctx.shadowColor = 'rgba(0,0,0,0.45)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#f5efe6';
    drawRoundedRect(ctx, -180, -250, 360, 480, 10);
    ctx.fill();
    resetShadow(ctx);

    ctx.fillStyle = '#1e293b';
    ctx.font = `900 42px Georgia, serif`;
    ctx.textAlign = 'left';
    ctx.fillText(item.title, -148, -175);
    ctx.fillStyle = '#64748b';
    ctx.font = `600 18px 'Inter', sans-serif`;
    ctx.fillText(item.sub, -148, -140);

    // Subtle article lines & chart
    ctx.fillStyle = '#cbd5e1';
    for (let l = 0; l < 5; l++) {
      ctx.fillRect(-148, -95 + l * 22, 280 - (l % 2) * 50, 8);
    }
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-148, 95);
    ctx.lineTo(-40, 55);
    ctx.lineTo(40, 80);
    ctx.lineTo(130, 30);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

export function drawJugglingHandsAndCalendar(ctx, time, showCalendar, calProgress, S) {
  ctx.save();
  ctx.fillStyle = '#12100e';
  ctx.fillRect(0, 0, 1080, 1920);

  // Two upward-facing juggling hands
  const lHandX = 365 + Math.cos(time * 8) * 18;
  const rHandX = 715 - Math.cos(time * 8) * 18;
  const lHandY = 1420 + Math.sin(time * 8) * 16;
  const rHandY = 1420 - Math.sin(time * 8) * 16;

  for (const [hx, hy, dir] of [[lHandX, lHandY, 1], [rHandX, rHandY, -1]]) {
    ctx.fillStyle = '#d99e7a';
    drawRoundedRect(ctx, hx - 32, hy, 64, 240, 26);
    ctx.fill();
    ctx.fillStyle = '#ebc0a4';
    ctx.beginPath();
    ctx.ellipse(hx, hy, 56, 28, dir * -0.15, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3 Juggling Balls (White, Coral, Sage)
  const cols = ['#f8fafc', '#e76f51', '#84a98c'];
  for (let b = 0; b < 3; b++) {
    const ph = (time * 0.95 + b / 3) % 1;
    const bx = lerp(365, 715, 0.5 + 0.5 * Math.sin(ph * Math.PI * 2));
    const by = 1360 - Math.abs(Math.sin(ph * Math.PI * 2)) * 380;

    ctx.fillStyle = cols[b];
    ctx.shadowColor = hexToRgba(cols[b], 0.45);
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.arc(bx, by, 34, 0, Math.PI * 2);
    ctx.fill();
    resetShadow(ctx);
  }

  // Month 3 Calendar with X's ticking off
  if (showCalendar) {
    const pop = easeOutBack(clamp(calProgress * 3, 0, 1), 1.2);
    ctx.save();
    ctx.translate(540, 740);
    ctx.scale(pop, pop);

    ctx.fillStyle = '#f8f5ef';
    drawRoundedRect(ctx, -230, -190, 460, 380, 18);
    ctx.fill();
    ctx.fillStyle = '#c94a38';
    drawRoundedRect(ctx, -230, -190, 460, 74, 18);
    ctx.fill();
    ctx.fillRect(-230, -135, 460, 20);

    ctx.fillStyle = '#ffffff';
    ctx.font = `800 30px 'Inter', sans-serif`;
    ctx.textAlign = 'left';
    ctx.fillText(S.month, -195, -142);
    ctx.textAlign = 'right';
    ctx.fillText('3', 195, -142);

    const totalTicks = Math.floor(clamp(calProgress, 0, 1) * 28);
    for (let d = 0; d < 28; d++) {
      const col = d % 7;
      const row = Math.floor(d / 7);
      const dx = -175 + col * 58;
      const dy = -65 + row * 58;
      ctx.fillStyle = '#94a3b8';
      ctx.font = `700 18px 'Inter', sans-serif`;
      ctx.textAlign = 'center';
      ctx.fillText(String(d + 1), dx, dy);

      if (d < totalTicks) {
        ctx.strokeStyle = '#c94a38';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(dx - 12, dy - 14);
        ctx.lineTo(dx + 12, dy + 6);
        ctx.moveTo(dx + 12, dy - 14);
        ctx.lineTo(dx - 12, dy + 6);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
  ctx.restore();
}

export function drawMRIScan(ctx, time, v5Growth, S) {
  ctx.save();
  ctx.fillStyle = '#0e0d0c';
  ctx.fillRect(0, 0, 1080, 1920);

  // MRI Frame Box
  ctx.fillStyle = '#18181b';
  drawRoundedRect(ctx, 110, 560, 860, 620, 16);
  ctx.fill();
  ctx.strokeStyle = '#3f3f46';
  ctx.lineWidth = 3;
  ctx.stroke();

  // P / A orientation markers
  ctx.fillStyle = '#a1a1aa';
  ctx.font = `700 22px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'left';
  ctx.fillText('P', 140, 605);
  ctx.textAlign = 'right';
  ctx.fillText('A', 940, 605);

  // Monochrome Brain Cutaway inside MRI
  drawAnatomicalBrain(ctx, {
    x: 540,
    y: 880,
    scale: 1.55,
    facing: 1,
    time,
    showHeadOutline: true,
    headOutlineAlpha: 0.75,
    overallGlow: 0.25 + 0.6 * v5Growth,
    v5Glow: 0.4 + 0.6 * v5Growth,
    v5Swelling: v5Growth,
  });

  // Label pointer to hMT/V5
  ctx.fillStyle = '#f6c453';
  ctx.font = `800 26px 'Inter', sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText('hMT / V5', 165, 815);
  ctx.fillStyle = '#e4e4e7';
  ctx.font = `600 20px 'Inter', sans-serif`;
  ctx.fillText(S.motionArea, 165, 845);
  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(295, 825);
  ctx.lineTo(372, 868);
  ctx.stroke();

  ctx.restore();
}

export function drawCircularBrainLens(ctx, cx, cy, r, brainOpts, labelA = '', labelB = '') {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = '#1b1613';
  ctx.fill();
  ctx.save();
  ctx.clip();

  drawAnatomicalBrain(ctx, {
    x: cx,
    y: cy + 12,
    scale: r / 170,
    facing: 1,
    showHeadOutline: false,
    ...brainOpts,
  });

  ctx.restore();
  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  if (labelA) {
    ctx.fillStyle = '#f8fafc';
    ctx.font = `700 22px 'Inter', sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(labelA, cx - r * 0.35, cy + r + 34);
  }
  if (labelB) {
    ctx.fillStyle = '#f6c453';
    ctx.font = `800 22px 'Inter', sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(labelB, cx + r * 0.35, cy - r - 20);
  }
  ctx.restore();
}

export function drawJournalPaper(ctx, pop, highlightP, S) {
  if (pop <= 0.02) return;
  ctx.save();
  ctx.translate(540, 920);
  ctx.scale(pop, pop);

  ctx.shadowColor = 'rgba(0,0,0,0.6)';
  ctx.shadowBlur = 32;
  ctx.fillStyle = '#f6f1e9';
  drawRoundedRect(ctx, -380, -410, 760, 820, 14);
  ctx.fill();
  resetShadow(ctx);

  ctx.fillStyle = '#64748b';
  ctx.font = `600 20px 'Inter', sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText('Journal of Research in Personality · 2011', -320, -340);

  ctx.fillStyle = '#111827';
  ctx.font = `900 38px 'Inter', sans-serif`;
  const words = S.paperTitle.split(' ');
  let line = '';
  let ly = -255;
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > 640) {
      ctx.fillText(line, -320, ly);
      line = w;
      ly += 48;
    } else {
      line = test;
    }
  }
  if (line) ctx.fillText(line, -320, ly);

  // Highlight bar across key text
  if (highlightP > 0.05) {
    ctx.fillStyle = 'rgba(246, 196, 83, 0.45)';
    ctx.fillRect(-320, ly + 40, 620 * clamp(highlightP, 0, 1), 38);
  }
  ctx.fillStyle = '#334155';
  ctx.font = `700 26px 'Inter', sans-serif`;
  ctx.fillText('Denson, Capper, Oaten, Friese & Schofield (2011)', -320, ly + 68);

  // Body placeholder lines
  ctx.fillStyle = '#cbd5e1';
  for (let i = 0; i < 6; i++) {
    ctx.fillRect(-320, ly + 135 + i * 32, 640 - (i % 3) * 80, 12);
  }
  ctx.restore();
}

export function draw14DayCalendar(ctx, progress, S) {
  ctx.save();
  ctx.translate(670, 840);
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#f8f5ef';
  drawRoundedRect(ctx, -230, -180, 460, 360, 18);
  ctx.fill();
  resetShadow(ctx);

  ctx.fillStyle = '#26221f';
  drawRoundedRect(ctx, -230, -180, 460, 74, 18);
  ctx.fill();

  const curDay = Math.min(14, Math.max(1, Math.ceil(progress * 14)));
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 34px 'Inter', sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText(`${curDay} ${S.days}`, -195, -132);

  for (let d = 0; d < 14; d++) {
    const col = d % 7;
    const row = Math.floor(d / 7);
    const dx = -175 + col * 58;
    const dy = -45 + row * 72;
    ctx.fillStyle = '#64748b';
    ctx.font = `700 20px 'Inter', sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(String(d + 1), dx, dy);
    if (d < curDay) {
      ctx.strokeStyle = '#15110e';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.moveTo(dx - 13, dy - 16);
      ctx.lineTo(dx + 13, dy + 8);
      ctx.moveTo(dx + 13, dy - 16);
      ctx.lineTo(dx - 13, dy + 8);
      ctx.stroke();
    }
  }
  ctx.restore();
}

export function drawNetherlandsMap(ctx, progress, S) {
  ctx.save();
  ctx.fillStyle = '#15110e';
  ctx.fillRect(0, 0, 1080, 1920);

  // Stylized Netherlands Polygon Silhouette
  const pts = [
    [470, 520], [640, 500], [740, 560], [790, 680], [720, 820],
    [750, 960], [660, 1080], [560, 1140], [430, 1120], [320, 1040],
    [350, 880], [390, 700], [420, 580],
  ];
  ctx.fillStyle = '#251d17';
  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 4;
  ctx.beginPath();
  pts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Animated Dot-Density Population (703 -> 3,018)
  const dots = Math.floor(lerp(18, 220, clamp(progress, 0, 1)));
  ctx.fillStyle = '#fde68a';
  for (let i = 0; i < dots; i++) {
    const dx = 360 + hash11(i * 3.1) * 380;
    const dy = 540 + hash11(i * 7.7) * 560;
    ctx.beginPath();
    ctx.arc(dx, dy, 3.2, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.fillStyle = '#f6c453';
  ctx.font = `800 32px 'Inter', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(S.netherlands, 540, 465);

  const count = Math.round(lerp(703, 3018, clamp(progress, 0, 1)));
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 76px 'JetBrains Mono', monospace`;
  ctx.fillText(count.toLocaleString(), 540, 1280);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = `700 28px 'Inter', sans-serif`;
  ctx.fillText(S.people, 540, 1330);
  ctx.restore();
}

export function drawDaysOffCalendar(ctx, progress, S) {
  ctx.save();
  ctx.fillStyle = '#15110e';
  ctx.fillRect(0, 0, 1080, 1920);

  ctx.translate(540, 920);
  ctx.fillStyle = '#f8f5ef';
  drawRoundedRect(ctx, -320, -290, 640, 560, 22);
  ctx.fill();
  ctx.fillStyle = '#26221f';
  drawRoundedRect(ctx, -320, -290, 640, 92, 22);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = `800 32px 'Inter', sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText(S.daysOffWork, -275, -234);

  const circled = [2, 6, 10, 13, 15, 17, 20, 24, 27];
  const showN = Math.floor(clamp(progress * 1.4, 0, 1) * circled.length);

  for (let d = 1; d <= 31; d++) {
    const col = (d - 1) % 7;
    const row = Math.floor((d - 1) / 7);
    const dx = -240 + col * 80;
    const dy = -125 + row * 72;
    ctx.fillStyle = '#1e293b';
    ctx.font = `700 26px 'Inter', sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(String(d), dx, dy);

    const cIdx = circled.indexOf(d);
    if (cIdx >= 0 && cIdx < showN) {
      ctx.strokeStyle = '#c94a38';
      ctx.lineWidth = 4.5;
      ctx.beginPath();
      ctx.arc(dx, dy - 8, 24, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = `900 74px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('▼ 29%', 0, 385);
  ctx.restore();
}

export function drawNoradrenalineMolecule(ctx, cx, cy, S) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.fillStyle = 'rgba(18, 16, 14, 0.94)';
  ctx.beginPath();
  ctx.arc(0, 0, 170, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#f6c453';
  ctx.lineWidth = 4;
  ctx.stroke();

  // Benzene hexagon + side chain
  ctx.strokeStyle = '#f8fafc';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i <= 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const px = -42 + Math.cos(a) * 38;
    const py = 5 + Math.sin(a) * 38;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.moveTo(-4, 5);
  ctx.lineTo(35, -18);
  ctx.lineTo(75, 5);
  ctx.stroke();

  ctx.fillStyle = '#f6c453';
  ctx.font = `800 20px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'center';
  ctx.fillText('C8H11NO3', 0, -95);
  ctx.fillStyle = '#e2e8f0';
  ctx.font = `700 22px 'Inter', sans-serif`;
  ctx.fillText(S.noradrenaline, 0, 108);
  ctx.restore();
}

export function drawBrainThermometer(ctx, x, y, coolP, S) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgba(18, 16, 14, 0.9)';
  drawRoundedRect(ctx, -85, -170, 170, 340, 22);
  ctx.fill();
  ctx.strokeStyle = '#67e8f9';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.fillStyle = '#1e293b';
  drawRoundedRect(ctx, -14, -105, 28, 195, 14);
  ctx.fill();

  const fillH = lerp(165, 65, clamp(coolP, 0, 1));
  ctx.fillStyle = coolP > 0.45 ? '#38bdf8' : '#ef4444';
  drawRoundedRect(ctx, -10, 90 - fillH, 20, fillH, 10);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, 105, 24, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#e2e8f0';
  ctx.font = `700 16px 'Inter', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(S.brainTemp, 0, -135);
  ctx.restore();
}

export function drawSagittalSmellDiagram(ctx, time, progress, S) {
  ctx.save();
  ctx.fillStyle = '#16120f';
  ctx.fillRect(0, 0, 1080, 1920);

  // Full-screen sagittal head silhouette + brain
  drawAnatomicalBrain(ctx, {
    x: 520,
    y: 880,
    scale: 1.85,
    facing: 1,
    time,
    showHeadOutline: true,
    headOutlineAlpha: 0.9,
    hippocampusGlow: 1.0,
    networkAlpha: 0.5,
    overallGlow: 0.85,
  });

  // Anatomical Labels (bilingual!)
  const labels = [
    [520, 815, S.thalamus, '#94a3b8'],
    [760, 835, S.sight, '#94a3b8'],
    [220, 955, S.sound, '#94a3b8'],
    [220, 1055, S.touch, '#94a3b8'],
    [755, 920, S.olfactoryBulb, '#f6c453'],
    [430, 995, S.hippocampus, '#f472b6'],
    [585, 1020, S.amygdala, '#fde047'],
  ];

  const a = clamp(progress * 2.2, 0, 1);
  ctx.globalAlpha = a;
  for (const [lx, ly, txt, col] of labels) {
    ctx.fillStyle = 'rgba(18, 14, 12, 0.85)';
    ctx.font = `800 22px 'Inter', sans-serif`;
    const w = ctx.measureText(txt).width + 24;
    drawRoundedRect(ctx, lx - w / 2, ly - 18, w, 36, 10);
    ctx.fill();
    ctx.fillStyle = col;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(txt, lx, ly);
  }
  ctx.restore();
}

export function drawMemoryCardsGame(ctx, progress) {
  ctx.save();
  const cards = [
    [-110, -110, true],
    [110, -110, false],
    [-110, 110, false],
    [110, 110, true],
  ];
  const pop = easeOutBack(clamp(progress * 2.5, 0, 1), 1.2);
  ctx.translate(540, 860);
  ctx.scale(pop, pop);

  for (const [cx, cy, isApple] of cards) {
    ctx.fillStyle = isApple ? '#f8fafc' : '#7c3228';
    drawRoundedRect(ctx, cx - 80, cy - 105, 160, 210, 16);
    ctx.fill();
    ctx.strokeStyle = '#f6c453';
    ctx.lineWidth = 4;
    ctx.stroke();

    if (isApple) {
      // Crisp vector red apple icon
      ctx.fillStyle = '#e11d48';
      ctx.beginPath();
      ctx.arc(cx, cy + 8, 34, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4d7c0f';
      ctx.beginPath();
      ctx.ellipse(cx + 10, cy - 30, 14, 7, -0.5, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = '#e6c280';
      ctx.lineWidth = 3;
      ctx.strokeRect(cx - 56, cy - 82, 112, 164);
    }
  }
  ctx.restore();
}

export function drawUVARotundaAndMen(ctx, progress, S) {
  ctx.save();
  const sky = ctx.createLinearGradient(0, 0, 0, 1920);
  sky.addColorStop(0, '#3b2d4a');
  sky.addColorStop(0.5, '#b56576');
  sky.addColorStop(1, '#2a1d17');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1080, 1920);

  // UVA Rotunda Dome & Columns
  ctx.fillStyle = '#f5efe6';
  ctx.beginPath();
  ctx.arc(540, 680, 180, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#9a4332';
  ctx.fillRect(260, 680, 560, 280);

  // Pediment & White Columns
  ctx.fillStyle = '#faf7f2';
  ctx.beginPath();
  ctx.moveTo(320, 710);
  ctx.lineTo(540, 610);
  ctx.lineTo(760, 710);
  ctx.closePath();
  ctx.fill();
  for (let c = 0; c < 6; c++) {
    ctx.fillRect(360 + c * 68, 710, 22, 230);
  }

  ctx.fillStyle = '#ffffff';
  ctx.font = `700 22px 'Inter', sans-serif`;
  ctx.textAlign = 'right';
  ctx.fillText(S.uvaRotunda, 960, 620);

  // 18 Men Silhouettes (12 lit up in gold/cyan)
  const lit = Math.round(lerp(3, 12, clamp(progress * 1.3, 0, 1)));
  ctx.fillStyle = '#ffffff';
  ctx.font = `900 84px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'left';
  ctx.fillText(String(lit), 110, 1130);
  ctx.font = `700 32px 'Inter', sans-serif`;
  ctx.fillText(S.of18Men, 110, 1180);

  for (let i = 0; i < 18; i++) {
    const col = i % 9;
    const row = Math.floor(i / 9);
    const px = 260 + col * 74;
    const py = 1280 + row * 120;
    const active = i < lit;
    ctx.fillStyle = active ? '#f6c453' : 'rgba(255,255,255,0.22)';
    ctx.beginPath();
    ctx.arc(px, py, 14, 0, Math.PI * 2);
    ctx.fill();
    drawRoundedRect(ctx, px - 16, py + 18, 32, 46, 10);
    ctx.fill();
  }
  ctx.restore();
}

export function drawECGStrip(ctx, time, y, slowFactor = 0, S) {
  ctx.save();
  ctx.translate(540, y);
  ctx.fillStyle = '#f8f5ef';
  drawRoundedRect(ctx, -440, -140, 880, 280, 18);
  ctx.fill();
  ctx.strokeStyle = 'rgba(200, 100, 80, 0.25)';
  ctx.lineWidth = 1.5;
  for (let gx = -400; gx <= 400; gx += 40) {
    ctx.beginPath();
    ctx.moveTo(gx, -120);
    ctx.lineTo(gx, 120);
    ctx.stroke();
  }

  ctx.strokeStyle = '#15110e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  for (let i = 0; i <= 100; i++) {
    const u = i / 100;
    const px = -400 + u * 800;
    const freq = lerp(5.8, 2.6, u * slowFactor);
    const ph = (u * freq - time * 0.85) % 1;
    let spike = 0;
    if (Math.abs(ph - 0.5) < 0.04) spike = -68;
    else if (Math.abs(ph - 0.56) < 0.03) spike = 28;
    if (i === 0) ctx.moveTo(px, spike);
    else ctx.lineTo(px, spike);
  }
  ctx.stroke();

  ctx.fillStyle = '#64748b';
  ctx.font = `700 20px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'left';
  ctx.fillText('Lead II', -405, -105);
  ctx.textAlign = 'center';
  ctx.fillText(S.gapBetweenBeats, 0, -105);
  ctx.restore();
}

export function drawPaperStack27(ctx, progress, S) {
  ctx.save();
  ctx.translate(540, 860);
  const count = Math.max(1, Math.min(27, Math.ceil(progress * 27)));
  for (let i = 0; i < count; i++) {
    const yOff = 120 - i * 8;
    ctx.fillStyle = i === count - 1 ? '#ffffff' : '#e5dfd5';
    drawRoundedRect(ctx, -220, yOff - 140, 440, 260, 10);
    ctx.fill();
    ctx.strokeStyle = '#cbd5e1';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
  ctx.fillStyle = '#1e293b';
  ctx.font = `800 22px 'Inter', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText('Cregg & Cheavens (2020)', 0, 120 - count * 8 - 40);

  ctx.fillStyle = '#ffffff';
  ctx.font = `900 58px 'JetBrains Mono', monospace`;
  ctx.fillText(`${count} ${S.studies}`, 0, 265);
  ctx.fillStyle = '#cbd5e1';
  ctx.font = `700 26px 'Inter', sans-serif`;
  ctx.fillText(S.peopleCount, 0, 315);
  ctx.restore();
}

export function drawFlippingCalendarNov(ctx, progress, S) {
  ctx.save();
  ctx.translate(680, 1220);
  const day = Math.round(lerp(10, 26, clamp(progress, 0, 1)));
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 24;
  ctx.fillStyle = '#f8f5ef';
  drawRoundedRect(ctx, -180, -180, 360, 360, 20);
  ctx.fill();
  resetShadow(ctx);

  ctx.fillStyle = '#64748b';
  ctx.font = `700 22px 'Inter', sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText(S.todayIs, -140, -120);

  ctx.fillStyle = '#15110e';
  ctx.font = `900 120px 'JetBrains Mono', monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(String(day), 0, 28);

  ctx.fillStyle = '#334155';
  ctx.font = `800 28px 'Inter', sans-serif`;
  ctx.fillText(`${S.november} 2026`, 0, 125);
  ctx.restore();
}

export function drawPhoneShareSheet(ctx, time, progress, S) {
  const pop = easeOutBack(clamp(progress * 2.8, 0, 1), 1.15);
  ctx.save();
  ctx.fillStyle = '#0e0c0b';
  ctx.fillRect(0, 0, 1080, 1920);

  ctx.translate(540, 1060);
  ctx.scale(pop, pop);

  // Realistic iPhone Frame
  ctx.fillStyle = '#18181b';
  drawRoundedRect(ctx, -330, -560, 660, 1180, 68);
  ctx.fill();
  ctx.strokeStyle = '#52525b';
  ctx.lineWidth = 8;
  ctx.stroke();

  // Video Preview inside Phone
  ctx.save();
  ctx.beginPath();
  drawRoundedRect(ctx, -305, -535, 610, 440, 52);
  ctx.clip();
  ctx.fillStyle = '#241c16';
  ctx.fillRect(-305, -535, 610, 440);
  drawAnatomicalBrain(ctx, {
    x: 0,
    y: -310,
    scale: 1.05,
    facing: 1,
    time,
    networkAlpha: 1,
    overallGlow: 1,
  });
  ctx.restore();

  // Share Sheet Drawer
  ctx.fillStyle = '#27272a';
  drawRoundedRect(ctx, -305, -60, 610, 645, 36);
  ctx.fill();

  ctx.fillStyle = '#e4e4e7';
  ctx.font = `800 26px 'Inter', sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText('neurolab_', -255, 8);

  const contacts = [S.dad, S.mom, S.sister, S.friend];
  const tappedDad = progress > 0.3;
  const tappedSis = progress > 0.6;
  const isSent = progress > 0.8;

  for (let i = 0; i < 4; i++) {
    const cx = -195 + i * 130;
    const cy = 125;
    const active = (i === 0 && tappedDad) || (i === 2 && tappedSis);
    ctx.fillStyle = active ? '#f6c453' : '#3f3f46';
    ctx.beginPath();
    ctx.arc(cx, cy, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = active ? '#15110e' : '#f4f4f5';
    ctx.font = `800 22px 'Inter', sans-serif`;
    ctx.textAlign = 'center';
    ctx.fillText(contacts[i][0], cx, cy + 8);
    ctx.fillStyle = '#e4e4e7';
    ctx.font = `600 18px 'Inter', sans-serif`;
    ctx.fillText(contacts[i], cx, cy + 70);
  }

  // Message Input & Send Button
  ctx.fillStyle = '#18181b';
  drawRoundedRect(ctx, -255, 250, 510, 74, 18);
  ctx.fill();
  ctx.fillStyle = '#a1a1aa';
  ctx.font = `600 22px 'Inter', sans-serif`;
  ctx.textAlign = 'left';
  ctx.fillText(S.writeMsg, -225, 294);

  ctx.fillStyle = isSent ? '#6ee7b7' : '#f6c453';
  drawRoundedRect(ctx, -255, 360, 510, 86, 22);
  ctx.fill();
  ctx.fillStyle = '#15110e';
  ctx.font = `900 30px 'Inter', sans-serif`;
  ctx.textAlign = 'center';
  ctx.fillText(isSent ? S.sent : S.send, 0, 412);

  ctx.restore();
}

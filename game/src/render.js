// render.js — everything the player sees, drawn on one canvas with
// gradients and shapes: a painted look, no image files anywhere.

import { state } from './state.js';
import { SCENES, visibleHotspots } from './scenes.js';
import { currentLine } from './dialogue.js';
import { BAR, SLOT, slotRect } from './inventory.js';

const W = 1280;
const H = 800;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function brush(ctx, x, y, w, h, color, alpha) {
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ellipse(ctx, x, y, w / 2, h / 2);
  ctx.globalAlpha = 1;
}

// ---- skies and sea -------------------------------------------------------

function duskSky(ctx) {
  const g = ctx.createLinearGradient(0, 0, 0, 520);
  g.addColorStop(0, '#1c2340');
  g.addColorStop(0.45, '#4a3560');
  g.addColorStop(0.75, '#b45a4a');
  g.addColorStop(1, '#e08a4e');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 520);
  // low sun
  const sg = ctx.createRadialGradient(1010, 420, 10, 1010, 420, 180);
  sg.addColorStop(0, 'rgba(255,214,140,0.95)');
  sg.addColorStop(0.35, 'rgba(255,170,90,0.55)');
  sg.addColorStop(1, 'rgba(255,170,90,0)');
  ctx.fillStyle = sg;
  ctx.fillRect(800, 220, 420, 400);
  ctx.fillStyle = '#ffd98c';
  ellipse(ctx, 1010, 420, 46, 46);
  // gulls
  ctx.strokeStyle = 'rgba(20,20,40,0.8)';
  ctx.lineWidth = 2.5;
  for (const [gx, gy, s] of [[300, 120, 14], [360, 150, 10], [700, 90, 12], [520, 180, 9]]) {
    ctx.beginPath();
    ctx.moveTo(gx - s, gy);
    ctx.quadraticCurveTo(gx - s / 2, gy - s * 0.7, gx, gy);
    ctx.quadraticCurveTo(gx + s / 2, gy - s * 0.7, gx + s, gy);
    ctx.stroke();
  }
}

function sea(ctx, top) {
  const g = ctx.createLinearGradient(0, top, 0, 660);
  g.addColorStop(0, '#5a4a6e');
  g.addColorStop(0.4, '#2e4a63');
  g.addColorStop(1, '#16283e');
  ctx.fillStyle = g;
  ctx.fillRect(0, top, W, 660 - top);
  ctx.strokeStyle = 'rgba(255,200,140,0.35)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 9; i++) {
    const y = top + 26 + i * 24;
    ctx.beginPath();
    ctx.moveTo(60 + (i % 3) * 90, y);
    ctx.bezierCurveTo(300 + i * 40, y - 8, 700 - i * 30, y + 8, 1180 - i * 20, y);
    ctx.stroke();
  }
  // sun path on the water
  ctx.fillStyle = 'rgba(255,190,110,0.20)';
  ctx.beginPath();
  ctx.moveTo(960, top + 6);
  ctx.lineTo(1060, top + 6);
  ctx.lineTo(1140, 660);
  ctx.lineTo(880, 660);
  ctx.closePath();
  ctx.fill();
}

function rocks(ctx) {
  ctx.fillStyle = '#241d33';
  ctx.beginPath();
  ctx.moveTo(0, 800);
  ctx.lineTo(0, 660);
  ctx.bezierCurveTo(180, 600, 320, 690, 520, 660);
  ctx.bezierCurveTo(700, 636, 900, 700, 1080, 660);
  ctx.lineTo(1280, 690);
  ctx.lineTo(1280, 800);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#312a45';
  ctx.beginPath();
  ctx.moveTo(0, 800);
  ctx.lineTo(0, 700);
  ctx.bezierCurveTo(240, 660, 480, 730, 760, 700);
  ctx.bezierCurveTo(980, 676, 1140, 730, 1280, 710);
  ctx.lineTo(1280, 800);
  ctx.closePath();
  ctx.fill();
  brush(ctx, 180, 700, 220, 40, '#3d3357', 0.8);
  brush(ctx, 900, 720, 260, 44, '#3d3357', 0.8);
  brush(ctx, 620, 690, 180, 30, '#453a5e', 0.7);
}

function lighthouseFar(ctx) {
  // the lighthouse itself, seen from the cliff path
  const x = 1120;
  ctx.fillStyle = '#2c2438';
  ctx.beginPath();
  ctx.moveTo(x - 46, 660);
  ctx.lineTo(x - 30, 300);
  ctx.lineTo(x + 30, 300);
  ctx.lineTo(x + 46, 660);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(x - 30, 300, 60, 26);
  ctx.fillStyle = '#1a1426';
  ctx.fillRect(x - 24, 262, 48, 38);
  ctx.fillStyle = '#ffd98c';
  ellipse(ctx, x, 281, 20, 14);
  ctx.fillStyle = '#2c2438';
  ctx.beginPath();
  ctx.moveTo(x - 30, 262);
  ctx.lineTo(x, 232);
  ctx.lineTo(x + 30, 262);
  ctx.closePath();
  ctx.fill();
}

// ---- characters ----------------------------------------------------------

function drawWren(ctx, t) {
  const w = state.wren;
  const bob = w.targetX !== null ? Math.abs(Math.sin(t / 90)) * 3 : 0;
  const y = 640 - bob;
  const x = w.x;
  const dir = w.dir;
  // lantern glow
  const lg = ctx.createRadialGradient(x + dir * 34, y - 46, 4, x + dir * 34, y - 46, 70);
  lg.addColorStop(0, 'rgba(255,205,120,0.5)');
  lg.addColorStop(1, 'rgba(255,205,120,0)');
  ctx.fillStyle = lg;
  ctx.fillRect(x - 80, y - 130, 180, 170);
  // cloak
  ctx.fillStyle = '#1e4d4a';
  ctx.beginPath();
  ctx.moveTo(x - 24, y);
  ctx.quadraticCurveTo(x - 30, y - 62, x - 12, y - 88);
  ctx.lineTo(x + 12, y - 88);
  ctx.quadraticCurveTo(x + 30, y - 62, x + 24, y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2a6b66';
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 88);
  ctx.lineTo(x + 12, y - 88);
  ctx.lineTo(x + 6, y - 40);
  ctx.lineTo(x - 6, y - 40);
  ctx.closePath();
  ctx.fill();
  // hood + face
  ctx.fillStyle = '#1e4d4a';
  ellipse(ctx, x, y - 96, 17, 19);
  ctx.fillStyle = '#e8c39a';
  ellipse(ctx, x + dir * 5, y - 94, 10, 12);
  ctx.fillStyle = '#241d33';
  ctx.beginPath();
  ctx.arc(x + dir * 5, y - 96, 11, Math.PI * 1.05, Math.PI * 1.95);
  ctx.fill();
  // lantern in hand
  ctx.strokeStyle = '#3a2f1e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + dir * 14, y - 58);
  ctx.lineTo(x + dir * 30, y - 58);
  ctx.stroke();
  ctx.fillStyle = '#2b2118';
  ctx.fillRect(x + dir * 26, y - 62, 14, 18);
  ctx.fillStyle = '#ffd98c';
  ctx.fillRect(x + dir * 28, y - 59, 10, 12);
}

function drawTom(ctx, t) {
  const x = 880;
  const y = 640;
  const sway = Math.sin(t / 900) * 2;
  // coat
  ctx.fillStyle = '#4a3a28';
  ctx.beginPath();
  ctx.moveTo(x - 30, y);
  ctx.quadraticCurveTo(x - 36, y - 70, x - 14, y - 100);
  ctx.lineTo(x + 14, y - 100);
  ctx.quadraticCurveTo(x + 36, y - 70, x + 30, y);
  ctx.closePath();
  ctx.fill();
  // beard
  ctx.fillStyle = '#d8d2c4';
  ctx.beginPath();
  ctx.moveTo(x - 12, y - 108);
  ctx.quadraticCurveTo(x, y - 76, x + 12, y - 108);
  ctx.quadraticCurveTo(x + 8, y - 96, x, y - 94);
  ctx.quadraticCurveTo(x - 8, y - 96, x - 12, y - 108);
  ctx.fill();
  // face + flat cap
  ctx.fillStyle = '#e8c39a';
  ellipse(ctx, x, y - 116, 14, 15);
  ctx.fillStyle = '#5a4a35';
  ctx.beginPath();
  ctx.ellipse(x, y - 128, 18, 7, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(x - 18, y - 132, 36, 6);
  // fishing rod
  ctx.strokeStyle = '#6b5636';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 26, y - 60);
  ctx.lineTo(x + 70 + sway, y - 150);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(220,210,190,0.7)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x + 70 + sway, y - 150);
  ctx.quadraticCurveTo(x + 90, y - 90, x + 78, y - 20);
  ctx.stroke();
}

// ---- scene painters ------------------------------------------------------

function drawCliff(ctx, t) {
  duskSky(ctx);
  sea(ctx, 470);
  lighthouseFar(ctx);
  rocks(ctx);
  // path stones
  ctx.fillStyle = 'rgba(120,105,140,0.55)';
  for (let i = 0; i < 6; i++) {
    ellipse(ctx, 700 + i * 78, 700 + (i % 2) * 14, 34, 10);
  }
  // crate + oil can (if not taken)
  ctx.fillStyle = '#6b4e2e';
  ctx.fillRect(240, 610, 64, 46);
  ctx.fillStyle = '#8a6a3e';
  ctx.fillRect(240, 610, 64, 10);
  ctx.strokeStyle = '#4a3419';
  ctx.lineWidth = 2;
  ctx.strokeRect(240, 610, 64, 46);
  if (!state.flags.oilTaken) {
    ctx.fillStyle = '#a33327';
    rr(ctx, 318, 622, 34, 30, 5);
    ctx.fill();
    ctx.fillStyle = '#7c241c';
    ctx.beginPath();
    ctx.moveTo(348, 628);
    ctx.lineTo(366, 618);
    ctx.lineTo(366, 626);
    ctx.lineTo(348, 634);
    ctx.closePath();
    ctx.fill();
  }
  // signpost
  ctx.fillStyle = '#4a3419';
  ctx.fillRect(124, 420, 10, 90);
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(96, 396, 66, 30);
  ctx.fillStyle = '#3a2a15';
  ctx.font = 'bold 11px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText('GULL ROCK', 129, 415);
  // grass tufts
  ctx.strokeStyle = '#4d6b4a';
  ctx.lineWidth = 2;
  for (const [gx, gy] of [[60, 700], [420, 730], [980, 700], [1160, 730], [180, 740]]) {
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 6, gy - 16);
    ctx.moveTo(gx + 4, gy);
    ctx.lineTo(gx + 2, gy - 20);
    ctx.moveTo(gx + 8, gy);
    ctx.lineTo(gx + 12, gy - 14);
    ctx.stroke();
  }
  drawTom(ctx, t);
}

function drawDoor(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 724);
  g.addColorStop(0, '#2a2a44');
  g.addColorStop(0.6, '#4a3560');
  g.addColorStop(1, '#1c1c30');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 724);
  // storm sea glimpsed at the edges
  ctx.fillStyle = '#22384e';
  ctx.fillRect(0, 600, 120, 124);
  ctx.fillRect(1160, 600, 120, 124);
  ctx.strokeStyle = 'rgba(255,200,140,0.3)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(10, 630 + i * 22);
    ctx.lineTo(110, 626 + i * 22);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(1170, 630 + i * 22);
    ctx.lineTo(1270, 626 + i * 22);
    ctx.stroke();
  }
  // tower wall
  ctx.fillStyle = '#5d5468';
  ctx.beginPath();
  ctx.moveTo(330, 724);
  ctx.lineTo(350, 120);
  ctx.lineTo(930, 120);
  ctx.lineTo(950, 724);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(30,24,40,0.5)';
  ctx.lineWidth = 2;
  for (let y = 170; y < 700; y += 52) {
    ctx.beginPath();
    ctx.moveTo(344, y);
    ctx.lineTo(936, y);
    ctx.stroke();
  }
  for (let x = 420; x < 920; x += 90) {
    ctx.beginPath();
    ctx.moveTo(x, 130);
    ctx.lineTo(x - 14, 724);
    ctx.stroke();
  }
  // the great door
  const doorOpen = state.flags.doorUnlocked;
  ctx.fillStyle = '#4a3018';
  ctx.beginPath();
  ctx.moveTo(560, 660);
  ctx.lineTo(560, 260);
  ctx.quadraticCurveTo(640, 190, 720, 260);
  ctx.lineTo(720, 660);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#2a1a0c';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(600, 230);
  ctx.lineTo(600, 660);
  ctx.moveTo(640, 210);
  ctx.lineTo(640, 660);
  ctx.moveTo(680, 230);
  ctx.lineTo(680, 660);
  ctx.stroke();
  ctx.fillStyle = '#1c1c26';
  ctx.fillRect(560, 330, 160, 14);
  ctx.fillRect(560, 520, 160, 14);
  // keyhole / handle
  ctx.fillStyle = '#d8a94e';
  ellipse(ctx, 700, 460, 10, 10);
  ctx.fillRect(696, 460, 8, 16);
  if (doorOpen) {
    ctx.fillStyle = '#0e0a14';
    ctx.beginPath();
    ctx.moveTo(640, 660);
    ctx.lineTo(640, 230);
    ctx.quadraticCurveTo(700, 200, 716, 260);
    ctx.lineTo(716, 660);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,205,120,0.25)';
    ctx.beginPath();
    ctx.moveTo(640, 660);
    ctx.lineTo(640, 240);
    ctx.lineTo(700, 280);
    ctx.lineTo(700, 660);
    ctx.closePath();
    ctx.fill();
  }
  // round window
  ctx.fillStyle = '#1a1426';
  ellipse(ctx, 990, 300, 46, 46);
  ctx.fillStyle = state.flags.doorUnlocked ? '#ffd98c' : '#3a3a55';
  ellipse(ctx, 990, 300, 36, 36);
  ctx.strokeStyle = '#2a1a0c';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(990, 264);
  ctx.lineTo(990, 336);
  ctx.moveTo(954, 300);
  ctx.lineTo(1026, 300);
  ctx.stroke();
  // supply crate
  ctx.fillStyle = '#6b4e2e';
  ctx.fillRect(210, 610, 74, 52);
  ctx.fillStyle = '#8a6a3e';
  ctx.fillRect(210, 610, 74, 12);
  ctx.strokeStyle = '#4a3419';
  ctx.lineWidth = 2;
  ctx.strokeRect(210, 610, 74, 52);
  if (!state.flags.lensTaken) {
    ctx.fillStyle = 'rgba(200,180,140,0.9)';
    ctx.beginPath();
    ctx.moveTo(228, 610);
    ctx.lineTo(252, 596);
    ctx.lineTo(272, 610);
    ctx.closePath();
    ctx.fill();
  }
  // rain streaks
  ctx.strokeStyle = 'rgba(200,210,235,0.25)';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 24; i++) {
    const rx = (i * 137) % 1280;
    const ry = ((i * 89 + t / 12) % 724);
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 8, ry + 22);
    ctx.stroke();
  }
}

function drawLamp(ctx, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 724);
  g.addColorStop(0, '#241a30');
  g.addColorStop(0.6, '#3a2a44');
  g.addColorStop(1, '#191222');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, 724);
  // round windows with storm outside
  for (const wx of [180, 1100]) {
    ctx.fillStyle = '#14101f';
    ellipse(ctx, wx, 220, 64, 64);
    const wg = ctx.createLinearGradient(wx - 50, 170, wx + 50, 270);
    wg.addColorStop(0, '#3a4a63');
    wg.addColorStop(1, '#1c2a44');
    ctx.fillStyle = wg;
    ellipse(ctx, wx, 220, 52, 52);
    ctx.strokeStyle = '#2a1a0c';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(wx, 168);
    ctx.lineTo(wx, 272);
    ctx.moveTo(wx - 52, 220);
    ctx.lineTo(wx + 52, 220);
    ctx.stroke();
  }
  // wall panels
  ctx.strokeStyle = 'rgba(20,14,30,0.6)';
  ctx.lineWidth = 3;
  for (let x = 320; x < 1000; x += 110) {
    ctx.beginPath();
    ctx.moveTo(x, 60);
    ctx.lineTo(x, 660);
    ctx.stroke();
  }
  // workbench + drawer
  ctx.fillStyle = '#5a3d22';
  ctx.fillRect(130, 560, 170, 100);
  ctx.fillStyle = '#7a5a34';
  ctx.fillRect(130, 560, 170, 14);
  ctx.fillStyle = '#4a3018';
  ctx.fillRect(150, 600, 130, 40);
  ctx.fillStyle = '#d8a94e';
  ellipse(ctx, 215, 620, 8, 5);
  if (!state.flags.matchesTaken) {
    ctx.fillStyle = '#a33327';
    ctx.fillRect(300, 540, 26, 18);
    ctx.fillStyle = '#e8d8b0';
    ctx.fillRect(300, 540, 26, 6);
  }
  // Mara's note pinned on the wall
  ctx.fillStyle = '#e8dcc0';
  ctx.save();
  ctx.translate(1085, 430);
  ctx.rotate(0.04);
  ctx.fillRect(-26, -34, 52, 68);
  ctx.fillStyle = '#d8a94e';
  ellipse(ctx, 0, -34, 6, 6);
  ctx.strokeStyle = '#4a4a5a';
  ctx.lineWidth = 1.5;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.moveTo(-18, -18 + i * 10);
    ctx.lineTo(18, -18 + i * 10);
    ctx.stroke();
  }
  ctx.restore();
  // the great lamp
  const lit = state.flags.lampLit;
  const lx = 640;
  if (lit) {
    const beam = ctx.createRadialGradient(lx, 330, 20, lx, 330, 420);
    beam.addColorStop(0, 'rgba(255,220,140,0.55)');
    beam.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = beam;
    ctx.fillRect(180, 0, 920, 724);
    ctx.save();
    ctx.globalAlpha = 0.18 + 0.06 * Math.sin(t / 400);
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath();
    ctx.moveTo(lx, 330);
    ctx.lineTo(1280, 180);
    ctx.lineTo(1280, 420);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // pedestal
  ctx.fillStyle = '#3a2f45';
  ctx.fillRect(lx - 70, 560, 140, 100);
  ctx.fillStyle = '#4d4258';
  ctx.fillRect(lx - 80, 548, 160, 16);
  // brass cage
  ctx.fillStyle = '#8a6a2e';
  ctx.fillRect(lx - 78, 300, 156, 250);
  ctx.fillStyle = lit ? '#ffe9a8' : '#2c2438';
  ctx.fillRect(lx - 66, 312, 132, 226);
  // glass panes
  ctx.strokeStyle = '#5a4520';
  ctx.lineWidth = 4;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(lx + i * 44, 312);
    ctx.lineTo(lx + i * 44, 538);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(lx - 66, 420);
  ctx.lineTo(lx + 66, 420);
  ctx.stroke();
  // lens rings
  if (state.flags.lampLens) {
    ctx.strokeStyle = lit ? 'rgba(255,240,190,0.9)' : 'rgba(200,220,240,0.55)';
    ctx.lineWidth = 3;
    for (let r = 12; r <= 48; r += 12) {
      ctx.beginPath();
      ctx.arc(lx, 420, r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  // flame
  if (lit) {
    const flick = Math.sin(t / 130) * 6;
    ctx.fillStyle = '#ffdf8a';
    ctx.beginPath();
    ctx.moveTo(lx, 380 + flick * 0.3);
    ctx.quadraticCurveTo(lx - 22, 420, lx, 452);
    ctx.quadraticCurveTo(lx + 22, 420, lx, 380 + flick * 0.3);
    ctx.fill();
    ctx.fillStyle = '#fff3c4';
    ellipse(ctx, lx, 428, 10, 16);
  } else if (state.flags.lampOiled) {
    ctx.fillStyle = '#1c1626';
    ellipse(ctx, lx, 440, 16, 8);
  }
  // roof cap
  ctx.fillStyle = '#5a4520';
  ctx.beginPath();
  ctx.moveTo(lx - 90, 300);
  ctx.lineTo(lx, 240);
  ctx.lineTo(lx + 90, 300);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#d8a94e';
  ellipse(ctx, lx, 238, 10, 8);
  // oil sheen on the floor when oiled
  if (state.flags.lampOiled && !lit) {
    ctx.fillStyle = 'rgba(60,50,20,0.5)';
    ellipse(ctx, lx, 668, 110, 14);
  }
}

// ---- hotspots, inventory, dialogue, overlays ------------------------------

function drawHotspots(ctx, t) {
  for (const h of visibleHotspots(state)) {
    const isHover = state.hover === h.id;
    const pulse = 1 + 0.12 * Math.sin(t / 350 + h.x);
    const r = h.r * 0.42 * pulse;
    ctx.save();
    ctx.globalAlpha = isHover ? 0.95 : 0.55;
    ctx.strokeStyle = '#ffd98c';
    ctx.lineWidth = isHover ? 4 : 2.5;
    ctx.beginPath();
    ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = isHover ? 0.35 : 0.15;
    ctx.fillStyle = '#ffd98c';
    ctx.beginPath();
    ctx.arc(h.x, h.y, r, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    // label pill
    ctx.font = (isHover ? 'bold 17px' : '15px') + ' Georgia, serif';
    const tw = ctx.measureText(h.label).width;
    const pw = tw + 26;
    const px = Math.max(8, Math.min(W - pw - 8, h.x - pw / 2));
    const py = h.y - r - 34;
    ctx.fillStyle = isHover ? 'rgba(30,22,10,0.92)' : 'rgba(20,16,28,0.78)';
    rr(ctx, px, py, pw, 26, 13);
    ctx.fill();
    ctx.strokeStyle = isHover ? '#ffd98c' : 'rgba(255,217,140,0.45)';
    ctx.lineWidth = 1.5;
    rr(ctx, px, py, pw, 26, 13);
    ctx.stroke();
    ctx.fillStyle = isHover ? '#ffe9a8' : '#f0e6d2';
    ctx.textAlign = 'center';
    ctx.fillText((isHover ? h.verb + ': ' : '') + h.label, px + pw / 2, py + 18);
    // small diamond marker under the ring
    ctx.fillStyle = '#ffd98c';
    ctx.save();
    ctx.translate(h.x, h.y + r + 12);
    ctx.rotate(Math.PI / 4);
    ctx.fillRect(-4, -4, 8, 8);
    ctx.restore();
  }
}

function drawItemIcon(ctx, id, x, y, s) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s / 48, s / 48);
  if (id === 'oilcan') {
    ctx.fillStyle = '#a33327';
    rr(ctx, 6, 14, 28, 26, 5);
    ctx.fill();
    ctx.fillStyle = '#7c241c';
    ctx.beginPath();
    ctx.moveTo(32, 20);
    ctx.lineTo(46, 10);
    ctx.lineTo(46, 18);
    ctx.lineTo(32, 26);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#d8a94e';
    ctx.fillRect(12, 8, 12, 8);
  } else if (id === 'key') {
    ctx.strokeStyle = '#d8a94e';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(14, 24, 9, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(22, 24);
    ctx.lineTo(44, 24);
    ctx.moveTo(38, 24);
    ctx.lineTo(38, 32);
    ctx.moveTo(44, 24);
    ctx.lineTo(44, 30);
    ctx.stroke();
  } else if (id === 'lens') {
    ctx.strokeStyle = '#cfe0f0';
    ctx.lineWidth = 3;
    for (const r of [8, 14, 20]) {
      ctx.beginPath();
      ctx.arc(24, 24, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = 'rgba(255,240,190,0.7)';
    ellipse(ctx, 24, 24, 5, 5);
  } else if (id === 'matches') {
    ctx.fillStyle = '#a33327';
    ctx.fillRect(8, 14, 32, 22);
    ctx.fillStyle = '#e8d8b0';
    ctx.fillRect(8, 14, 32, 7);
    ctx.strokeStyle = '#e8c39a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(16, 40);
    ctx.lineTo(12, 26);
    ctx.moveTo(26, 40);
    ctx.lineTo(24, 26);
    ctx.stroke();
    ctx.fillStyle = '#ffdf8a';
    ellipse(ctx, 12, 24, 2.5, 2.5);
    ellipse(ctx, 24, 24, 2.5, 2.5);
  }
  ctx.restore();
}

function drawInventory(ctx) {
  ctx.fillStyle = 'rgba(12,10,20,0.92)';
  ctx.fillRect(BAR.x, BAR.y, BAR.w, BAR.h);
  ctx.fillStyle = '#2a2438';
  ctx.fillRect(BAR.x, BAR.y, BAR.w, 2);
  ctx.fillStyle = '#8a7fa8';
  ctx.font = 'bold 13px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', 18, BAR.y + 30);
  ctx.font = '13px Georgia, serif';
  ctx.fillStyle = '#6a6285';
  ctx.fillText(SCENES[state.scene].name, 18, BAR.y + 54);
  if (state.inventory.length === 0) {
    ctx.fillStyle = '#6a6285';
    ctx.font = 'italic 15px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText('Your pockets are empty. Click things in the world to pick them up.', 640, BAR.y + 44);
    return;
  }
  for (let i = 0; i < state.inventory.length; i++) {
    const id = state.inventory[i];
    const r = slotRect(i);
    const selected = state.selected === id;
    const hovered = state.hoverSlot === i;
    ctx.fillStyle = selected ? 'rgba(255,217,140,0.22)' : hovered ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.04)';
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd98c' : 'rgba(255,217,140,0.35)';
    ctx.lineWidth = selected ? 3 : 1.5;
    rr(ctx, r.x, r.y, r.w, r.h, 10);
    ctx.stroke();
    drawItemIcon(ctx, id, r.x + 8, r.y + 6, 48);
    ctx.fillStyle = selected ? '#ffe9a8' : '#f0e6d2';
    ctx.font = (selected ? 'bold 15px' : '15px') + ' Georgia, serif';
    ctx.textAlign = 'left';
    const name = { oilcan: 'Oil Can', key: 'Brass Key', lens: 'Fresnel Lens', matches: 'Matches' }[id] || id;
    ctx.fillText(name, r.x + 62, r.y + 26);
    ctx.fillStyle = '#8a7fa8';
    ctx.font = '12px Georgia, serif';
    ctx.fillText(selected ? 'Selected \u2014 click a hotspot to use it' : 'Click to select', r.x + 62, r.y + 46);
  }
}

function drawDialogue(ctx) {
  const line = currentLine();
  if (!line) return;
  const x = 90;
  const y = 604;
  const w = 1100;
  const h = 108;
  ctx.fillStyle = 'rgba(14,11,22,0.94)';
  rr(ctx, x, y, w, h, 14);
  ctx.fill();
  ctx.strokeStyle = '#d8a94e';
  ctx.lineWidth = 2;
  rr(ctx, x, y, w, h, 14);
  ctx.stroke();
  // speaker tag
  ctx.font = 'bold 15px Georgia, serif';
  const sw = ctx.measureText(line.speaker).width + 28;
  ctx.fillStyle = '#d8a94e';
  rr(ctx, x + 18, y - 14, sw, 28, 14);
  ctx.fill();
  ctx.fillStyle = '#241d10';
  ctx.textAlign = 'left';
  ctx.fillText(line.speaker, x + 32, y + 6);
  // text
  ctx.fillStyle = '#f4ecdc';
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, line.text, x + 28, y + 44, w - 56, 26);
  // continue hint
  ctx.fillStyle = '#8a7fa8';
  ctx.font = '13px Georgia, serif';
  ctx.textAlign = 'right';
  const more = state.dialogue.length > 1 ? 'click to continue \u25b8 (' + state.dialogue.length + ' left)' : 'click to continue \u25b8';
  ctx.fillText(more, x + w - 20, y + h - 12);
}

function wrapText(ctx, text, x, y, maxW, lineH) {
  const words = text.split(' ');
  let line = '';
  let cy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineH;
    } else {
      line = test;
    }
  }
  ctx.fillText(line, x, cy);
}

function drawTitle(ctx, t) {
  ctx.fillStyle = 'rgba(8,8,18,0.72)';
  ctx.fillRect(0, 0, W, H);
  // title lighthouse beam
  ctx.save();
  ctx.globalAlpha = 0.25 + 0.08 * Math.sin(t / 500);
  ctx.fillStyle = '#ffe9a8';
  ctx.beginPath();
  ctx.moveTo(640, 300);
  ctx.lineTo(180, 180);
  ctx.lineTo(180, 420);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = '#2c2438';
  ctx.beginPath();
  ctx.moveTo(612, 420);
  ctx.lineTo(624, 240);
  ctx.lineTo(656, 240);
  ctx.lineTo(668, 420);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffd98c';
  ellipse(ctx, 640, 258, 20, 14);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 54px Georgia, serif';
  ctx.fillText('The Last Light of Gull Rock', 640, 500);
  ctx.fillStyle = '#c9bfa8';
  ctx.font = 'italic 21px Georgia, serif';
  ctx.fillText('A point-and-click tale of one dark lighthouse, one missing keeper,', 640, 546);
  ctx.fillText('and the girl who came to light the lamp.', 640, 574);
  const pulse = 0.65 + 0.35 * Math.sin(t / 400);
  ctx.globalAlpha = pulse;
  ctx.fillStyle = '#ffd98c';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText('\u2014 Click anywhere to begin \u2014', 640, 650);
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#8a7fa8';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('Click to walk \u00b7 Click people and things to talk and use them \u00b7 Click an item, then a hotspot, to use it', 640, 700);
}

function drawWin(ctx) {
  ctx.fillStyle = 'rgba(8,8,18,0.78)';
  ctx.fillRect(0, 0, W, H);
  ctx.save();
  ctx.globalAlpha = 0.3;
  ctx.fillStyle = '#ffe9a8';
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.4;
    ctx.beginPath();
    ctx.moveTo(640, 330);
    ctx.lineTo(640 + Math.cos(a - 0.06) * 700, 330 + Math.sin(a - 0.06) * 700);
    ctx.lineTo(640 + Math.cos(a + 0.06) * 700, 330 + Math.sin(a + 0.06) * 700);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9a8';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('THE LIGHT IS LIT', 640, 300);
  ctx.fillStyle = '#f4ecdc';
  ctx.font = 'italic 22px Georgia, serif';
  ctx.fillText('The beam swings out over the black water, and the boats find their way home.', 640, 350);
  ctx.fillText('Mara would be proud. So would Old Tom.', 640, 382);
  const secs = Math.max(1, Math.round((Date.now() - state.startTime) / 1000));
  const mins = Math.floor(secs / 60);
  ctx.fillStyle = '#c9bfa8';
  ctx.font = '18px Georgia, serif';
  ctx.fillText('Finished in ' + mins + 'm ' + (secs % 60) + 's \u00b7 ' + state.clicks + ' clicks \u00b7 ' + state.inventory.length + ' treasures carried', 640, 440);
  ctx.fillStyle = '#d8a94e';
  rr(ctx, 540, 480, 200, 52, 26);
  ctx.fill();
  ctx.fillStyle = '#241d10';
  ctx.font = 'bold 20px Georgia, serif';
  ctx.fillText('Play again', 640, 514);
  ctx.fillStyle = '#8a7fa8';
  ctx.font = '15px Georgia, serif';
  ctx.fillText('The Last Light of Gull Rock \u2014 thank you for playing', 640, 600);
}

export function drawGame(ctx, t) {
  ctx.clearRect(0, 0, W, H);
  if (state.scene === 'cliff') drawCliff(ctx, t);
  else if (state.scene === 'door') drawDoor(ctx, t);
  else drawLamp(ctx, t);
  if (state.started) {
    drawWren(ctx, t);
    drawHotspots(ctx, t);
    drawDialogue(ctx);
    drawInventory(ctx);
  }
  if (!state.started) drawTitle(ctx, t);
  if (state.won && state.dialogue.length === 0) drawWin(ctx);
}

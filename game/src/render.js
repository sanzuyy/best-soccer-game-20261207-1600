// Sunset Strikers — everything drawn on screen.
// One clear job: paint the stadium, the pitch, the players, the HUD and the screens.

import { PALETTE, PITCH, PHYSICS, STRINGS, TEAMS } from './config.js';
import { clockText, countdownNumber } from './match.js';

const OX = 50;
const OY = 40;
const W = 1280;
const H = 720;

let confetti = [];
let crowdDots = null;

function buildCrowd() {
  const dots = [];
  let seed = 20261207;
  const rnd = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const colors = [PALETTE.crowdA, PALETTE.crowdB, PALETTE.crowdC, PALETTE.crowdD, '#ffffff'];
  for (let i = 0; i < 900; i++) {
    const side = Math.floor(rnd() * 4);
    let x;
    let y;
    if (side === 0) {
      x = rnd() * W;
      y = 4 + rnd() * 26;
    } else if (side === 1) {
      x = rnd() * W;
      y = H - 30 + rnd() * 26;
    } else if (side === 2) {
      x = 4 + rnd() * 30;
      y = rnd() * H;
    } else {
      x = W - 34 + rnd() * 30;
      y = rnd() * H;
    }
    dots.push({ x, y, c: colors[Math.floor(rnd() * colors.length)], r: 2 + rnd() * 2.4 });
  }
  return dots;
}

export function spawnConfetti() {
  confetti = [];
  const colors = [PALETTE.gold, '#ff5c5c', '#5c9dff', '#7dff8a', '#ffffff'];
  for (let i = 0; i < 160; i++) {
    confetti.push({
      x: W / 2 + (Math.random() - 0.5) * 500,
      y: 120 + Math.random() * 120,
      vx: (Math.random() - 0.5) * 260,
      vy: 60 + Math.random() * 180,
      c: colors[i % colors.length],
      s: 4 + Math.random() * 6,
      rot: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 8,
    });
  }
}

function drawStands(ctx) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, '#1b1440');
  sky.addColorStop(0.55, '#3a1c5e');
  sky.addColorStop(1, '#0b1026');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, W, H);
  if (!crowdDots) crowdDots = buildCrowd();
  for (const d of crowdDots) {
    ctx.fillStyle = d.c;
    ctx.beginPath();
    ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
    ctx.fill();
  }
  // Floodlight glow in the corners.
  const glow = ctx.createRadialGradient(70, 60, 4, 70, 60, 260);
  glow.addColorStop(0, 'rgba(255,240,180,0.35)');
  glow.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 340, 340);
  const glow2 = ctx.createRadialGradient(W - 70, 60, 4, W - 70, 60, 260);
  glow2.addColorStop(0, 'rgba(255,240,180,0.35)');
  glow2.addColorStop(1, 'rgba(255,240,180,0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(W - 340, 0, 340, 340);
}

function drawPitch(ctx) {
  ctx.save();
  ctx.translate(OX, OY);
  const pw = PITCH.width - PITCH.margin * 2;
  const ph = PITCH.height - PITCH.margin * 2;
  const stripes = 10;
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 === 0 ? PALETTE.grassA : PALETTE.grassB;
    ctx.fillRect(PITCH.margin + (pw / stripes) * i, PITCH.margin, pw / stripes + 1, ph);
  }
  ctx.strokeStyle = PALETTE.line;
  ctx.lineWidth = 3;
  ctx.strokeRect(PITCH.margin, PITCH.margin, pw, ph);
  // Halfway line and centre circle.
  ctx.beginPath();
  ctx.moveTo(PITCH.width / 2, PITCH.margin);
  ctx.lineTo(PITCH.width / 2, PITCH.height - PITCH.margin);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(PITCH.width / 2, PITCH.height / 2, 78, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = PALETTE.line;
  ctx.beginPath();
  ctx.arc(PITCH.width / 2, PITCH.height / 2, 5, 0, Math.PI * 2);
  ctx.fill();
  // Penalty boxes and six-yard boxes, both ends.
  for (const left of [true, false]) {
    const x0 = left ? PITCH.margin : PITCH.width - PITCH.margin;
    const dir = left ? 1 : -1;
    ctx.strokeRect(left ? x0 : x0 - 150, PITCH.height / 2 - 150, 150, 300);
    ctx.strokeRect(left ? x0 : x0 - 62, PITCH.height / 2 - 90, 62, 180);
    ctx.beginPath();
    ctx.arc(left ? x0 + 108 : x0 - 108, PITCH.height / 2, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  // Corner arcs.
  for (const [cx, cy] of [
    [PITCH.margin, PITCH.margin],
    [PITCH.width - PITCH.margin, PITCH.margin],
    [PITCH.margin, PITCH.height - PITCH.margin],
    [PITCH.width - PITCH.margin, PITCH.height - PITCH.margin],
  ]) {
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.stroke();
  }
  drawGoal(ctx, true);
  drawGoal(ctx, false);
  ctx.restore();
}

function drawGoal(ctx, left) {
  const cy = PITCH.height / 2;
  const half = PITCH.goalWidth / 2;
  const gx = left ? PITCH.margin - PITCH.goalDepth : PITCH.width - PITCH.margin;
  const gw = PITCH.goalDepth;
  ctx.save();
  ctx.fillStyle = 'rgba(255,255,255,0.16)';
  ctx.fillRect(left ? gx : gx, cy - half, gw, PITCH.goalWidth);
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(left ? PITCH.margin : PITCH.width - PITCH.margin, cy - half);
  ctx.lineTo(left ? gx : gx + gw, cy - half);
  ctx.lineTo(left ? gx : gx + gw, cy + half);
  ctx.lineTo(left ? PITCH.margin : PITCH.width - PITCH.margin, cy + half);
  ctx.stroke();
  // Net mesh.
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 5; i++) {
    const y = cy - half + (PITCH.goalWidth / 5) * i;
    ctx.beginPath();
    ctx.moveTo(left ? gx : gx, y);
    ctx.lineTo(left ? gx + gw : gx + gw, y);
    ctx.stroke();
  }
  for (let i = 1; i < 3; i++) {
    const x = gx + (gw / 3) * i;
    ctx.beginPath();
    ctx.moveTo(x, cy - half);
    ctx.lineTo(x, cy + half);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPlayer(ctx, p, controlled) {
  ctx.save();
  ctx.translate(OX + p.x, OY + p.y);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(3, 5, PHYSICS.playerRadius, PHYSICS.playerRadius * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();
  if (p === controlled) {
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, PHYSICS.playerRadius + 7, 0, Math.PI * 2);
    ctx.stroke();
  }
  const team = TEAMS[p.team];
  ctx.fillStyle = team.color;
  ctx.beginPath();
  ctx.arc(0, 0, PHYSICS.playerRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = team.trim;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Facing tick.
  ctx.strokeStyle = team.trim;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(p.facing * (PHYSICS.playerRadius + 6), 0);
  ctx.stroke();
  // Shirt number.
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(p.number), 0, 0.5);
  ctx.restore();
}

function drawBall(ctx, ball) {
  ctx.save();
  ctx.translate(OX + ball.x, OY + ball.y);
  ctx.fillStyle = PALETTE.ballShadow;
  ctx.beginPath();
  ctx.ellipse(2, 6, 10, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ball;
  ctx.beginPath();
  ctx.arc(0, 0, PHYSICS.ballRadius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1f2937';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#1f2937';
  ctx.beginPath();
  ctx.arc(0, 0, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawScoreboard(ctx, state) {
  const bw = 420;
  const bh = 54;
  const bx = (W - bw) / 2;
  const by = 6;
  ctx.save();
  ctx.fillStyle = 'rgba(16,24,40,0.92)';
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 10);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.25)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillStyle = TEAMS.home.color;
  ctx.textAlign = 'right';
  ctx.fillText(TEAMS.home.name, bx + 108, by + bh / 2 + 1);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.fillText(`${state.score.home}  -  ${state.score.away}`, bx + bw / 2, by + bh / 2 + 1);
  ctx.fillStyle = TEAMS.away.color;
  ctx.textAlign = 'left';
  ctx.fillText(TEAMS.away.name, bx + bw - 108, by + bh / 2 + 1);
  // Clock chip.
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.roundRect(bx + bw / 2 - 34, by + bh - 8, 68, 24, 8);
  ctx.fill();
  ctx.fillStyle = '#101828';
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(clockText(state), bx + bw / 2, by + bh + 5);
  ctx.restore();
}

function drawHint(ctx, text) {
  ctx.save();
  ctx.font = '15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + 28;
  ctx.fillStyle = 'rgba(16,24,40,0.75)';
  ctx.beginPath();
  ctx.roundRect((W - w) / 2, H - 34, w, 26, 13);
  ctx.fill();
  ctx.fillStyle = '#e5e7eb';
  ctx.fillText(text, W / 2, H - 20);
  ctx.restore();
}

function overlay(ctx, alpha) {
  ctx.fillStyle = `rgba(8,10,24,${alpha})`;
  ctx.fillRect(0, 0, W, H);
}

function bigText(ctx, text, y, size, color) {
  ctx.save();
  ctx.font = `900 ${size}px system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.45)';
  ctx.shadowBlur = 18;
  ctx.fillStyle = color;
  ctx.fillText(text, W / 2, y);
  ctx.restore();
}

function drawTitle(ctx, state) {
  overlay(ctx, 0.55);
  bigText(ctx, STRINGS.title, 250, 84, PALETTE.gold);
  bigText(ctx, STRINGS.subtitle, 330, 26, '#ffffff');
  ctx.save();
  ctx.font = '20px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#d1d5db';
  ctx.fillText('You are Ember #10 — the gold ring marks your player.', W / 2, 390);
  ctx.fillText(STRINGS.pressStart, W / 2, 430);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#9ca3af';
  ctx.fillText(STRINGS.hint, W / 2, 480);
  ctx.restore();
}

function drawCountdown(ctx, state) {
  bigText(ctx, String(countdownNumber(state)), 330, 120, '#ffffff');
  bigText(ctx, 'KICK OFF', 440, 34, PALETTE.gold);
}

function drawGoalBanner(ctx, state) {
  overlay(ctx, 0.18 * state.goalFlash);
  bigText(ctx, STRINGS.goal, 300, 110, PALETTE.gold);
  const scorer = state.lastScorer ? TEAMS[state.lastScorer].fullName : '';
  bigText(ctx, scorer, 400, 34, '#ffffff');
  ctx.save();
  ctx.font = 'bold 30px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${state.score.home}  -  ${state.score.away}`, W / 2, 460);
  ctx.restore();
}

function drawFullTime(ctx, state) {
  overlay(ctx, 0.6);
  bigText(ctx, STRINGS.fullTime, 220, 72, '#ffffff');
  const line =
    state.winner === 'draw'
      ? 'It ends level — honours even under the lights.'
      : `${TEAMS[state.winner].fullName} take the Sunset Cup!`;
  bigText(ctx, line, 300, 30, PALETTE.gold);
  ctx.save();
  ctx.font = '900 64px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${TEAMS.home.name} ${state.score.home}  -  ${state.score.away} ${TEAMS.away.name}`, W / 2, 400);
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillStyle = '#d1d5db';
  ctx.fillText(`Shots on target — Ember ${state.shots.home} · Azure ${state.shots.away}`, W / 2, 470);
  ctx.fillText(STRINGS.pressRestart, W / 2, 520);
  ctx.restore();
}

function drawConfetti(ctx, dt) {
  for (const c of confetti) {
    c.x += c.vx * dt;
    c.y += c.vy * dt;
    c.vy += 60 * dt;
    c.rot += c.vr * dt;
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.rot);
    ctx.fillStyle = c.c;
    ctx.fillRect(-c.s / 2, -c.s / 4, c.s, c.s / 2);
    ctx.restore();
  }
  confetti = confetti.filter((c) => c.y < H + 20);
}

export function drawGame(ctx, state, controlled, dt) {
  drawStands(ctx);
  drawPitch(ctx);
  for (const p of state.players) drawPlayer(ctx, p, controlled);
  drawBall(ctx, state.ball);
  drawScoreboard(ctx, state);
  if (confetti.length > 0) drawConfetti(ctx, dt);
  if (state.phase === 'title') drawTitle(ctx, state);
  else if (state.phase === 'countdown') drawCountdown(ctx, state);
  else if (state.phase === 'goal') drawGoalBanner(ctx, state);
  else if (state.phase === 'fulltime') drawFullTime(ctx, state);
  else drawHint(ctx, STRINGS.hint);
}

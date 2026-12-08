// Sunset Strikers — ball and player physics.
// One clear job: move bodies, bounce the ball, trap it at feet, and spot goals.

import { PITCH, PHYSICS } from './config.js';

export function makeBall() {
  return { x: PITCH.width / 2, y: PITCH.height / 2, vx: 0, vy: 0, spin: 0 };
}

export function makePlayer(team, slot) {
  const dir = team.attackRight ? 1 : -1;
  return {
    team,
    number: slot.number,
    role: slot.role,
    homeX: PITCH.width * (dir > 0 ? slot.spot[0] : 1 - slot.spot[0]),
    homeY: PITCH.height * slot.spot[1],
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    facing: dir,
    hasBall: false,
    kickCooldown: 0,
  };
}

export function placeAtHome(player) {
  player.x = player.homeX;
  player.y = player.homeY;
  player.vx = 0;
  player.vy = 0;
  player.hasBall = false;
}

export function movePlayer(player, dx, dy, dt, speed) {
  const len = Math.hypot(dx, dy);
  if (len < 0.01) {
    player.vx *= 0.8;
    player.vy *= 0.8;
  } else {
    player.vx = (dx / len) * speed;
    player.vy = (dy / len) * speed;
    player.facing = dx !== 0 ? Math.sign(dx) : player.facing;
  }
  player.x += player.vx * dt;
  player.y += player.vy * dt;
  const r = PHYSICS.playerRadius;
  player.x = Math.max(PITCH.margin + r, Math.min(PITCH.width - PITCH.margin - r, player.x));
  player.y = Math.max(PITCH.margin + r, Math.min(PITCH.height - PITCH.margin - r, player.y));
  if (player.kickCooldown > 0) player.kickCooldown -= dt;
}

export function stepBall(ball, dt) {
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.vx *= PHYSICS.ballFriction;
  ball.vy *= PHYSICS.ballFriction;
  if (Math.hypot(ball.vx, ball.vy) < 4) {
    ball.vx = 0;
    ball.vy = 0;
  }
  ball.spin += Math.hypot(ball.vx, ball.vy) * dt * 0.02;

  const top = PITCH.margin + PHYSICS.ballRadius;
  const bottom = PITCH.height - PITCH.margin - PHYSICS.ballRadius;
  if (ball.y < top) {
    ball.y = top;
    ball.vy = Math.abs(ball.vy) * 0.72;
  }
  if (ball.y > bottom) {
    ball.y = bottom;
    ball.vy = -Math.abs(ball.vy) * 0.72;
  }
  return ball;
}

export function ballInGoalMouth(ball) {
  const cy = PITCH.height / 2;
  const half = PITCH.goalWidth / 2;
  return ball.y > cy - half && ball.y < cy + half;
}

// Walls on the left and right ends, except inside the goal mouths where the
// ball flies into the net. Returns 'home' | 'away' | null when a goal is scored.
export function endWalls(ball) {
  const left = PITCH.margin + PHYSICS.ballRadius;
  const right = PITCH.width - PITCH.margin - PHYSICS.ballRadius;
  const inMouth = ballInGoalMouth(ball);
  if (ball.x < left) {
    if (inMouth) return 'away'; // ball crossed the home (left) line: away scores
    ball.x = left;
    ball.vx = Math.abs(ball.vx) * 0.72;
  }
  if (ball.x > right) {
    if (inMouth) return 'home'; // crossed the away (right) line: home scores
    ball.x = right;
    ball.vx = -Math.abs(ball.vx) * 0.72;
  }
  return null;
}

export function nearestPlayer(players, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const p of players) {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best;
}

// A loose ball is trapped by the first player whose feet reach it.
export function trapBall(ball, players) {
  for (const p of players) {
    const d = Math.hypot(p.x - ball.x, p.y - ball.y);
    if (d < PHYSICS.playerRadius + PHYSICS.ballRadius + 2) {
      p.hasBall = true;
      ball.vx = 0;
      ball.vy = 0;
      return p;
    }
  }
  return null;
}

export function dribble(ball, carrier) {
  ball.x = carrier.x + carrier.facing * (PHYSICS.playerRadius + PHYSICS.ballRadius + 2);
  ball.y = carrier.y;
  ball.vx = carrier.vx;
  ball.vy = carrier.vy;
}

export function kick(ball, from, tx, ty, power) {
  const dx = tx - from.x;
  const dy = ty - from.y;
  const len = Math.hypot(dx, dy) || 1;
  const speed = Math.min(power, PHYSICS.ballMaxSpeed);
  ball.vx = (dx / len) * speed;
  ball.vy = (dy / len) * speed;
  from.hasBall = false;
  from.kickCooldown = 0.35;
}

export function collidePlayers(players) {
  for (let i = 0; i < players.length; i++) {
    for (let j = i + 1; j < players.length; j++) {
      const a = players[i];
      const b = players[j];
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const d = Math.hypot(dx, dy);
      const min = PHYSICS.playerRadius * 2;
      if (d > 0 && d < min) {
        const push = (min - d) / 2;
        const nx = dx / d;
        const ny = dy / d;
        a.x -= nx * push;
        a.y -= ny * push;
        b.x += nx * push;
        b.y += ny * push;
      }
    }
  }
}

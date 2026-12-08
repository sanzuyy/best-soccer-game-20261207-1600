// Sunset Strikers — team AI.
// One clear job: decide where each non-controlled player runs and when it shoots.

import { PITCH, PHYSICS } from './config.js';
import { kick, movePlayer, nearestPlayer } from './physics.js';

function steerToward(player, tx, ty, dt, speed) {
  const dx = tx - player.x;
  const dy = ty - player.y;
  const len = Math.hypot(dx, dy);
  if (len < 6) {
    movePlayer(player, 0, 0, dt, speed);
    return;
  }
  movePlayer(player, dx / len, dy / len, dt, speed);
}

function keeperSpot(player, ball) {
  const goalX = player.team.attackRight
    ? PITCH.width - PITCH.margin - 14
    : PITCH.margin + 14;
  const cy = PITCH.height / 2;
  const drift = Math.max(-1, Math.min(1, (ball.y - cy) / (PITCH.goalWidth / 2)));
  return { x: goalX, y: cy + drift * 46 };
}

function shootAtGoal(player, ball) {
  const goalX = player.team.attackRight
    ? PITCH.width - PITCH.margin
    : PITCH.margin;
  const cy = PITCH.height / 2;
  const aimY = cy + (Math.random() - 0.5) * PITCH.goalWidth * 0.55;
  kick(ball, player, goalX, aimY, PHYSICS.kickPower * 0.95);
}

// One AI step for a single player. `controlled` is the human's player (skipped).
export function aiStep(player, all, ball, controlled, dt) {
  if (player === controlled) return;
  const speed = player.role === 'keeper' ? PHYSICS.keeperSpeed : PHYSICS.playerSpeed * 0.88;

  if (player.hasBall) {
    const distToGoal = player.team.attackRight
      ? PITCH.width - PITCH.margin - player.x
      : player.x - PITCH.margin;
    const nearGoal = distToGoal < 320;
    const pressure = nearestPlayer(
      all.filter((p) => p.team !== player.team),
      player.x,
      player.y,
    );
    const pressed = pressure && Math.hypot(pressure.x - player.x, pressure.y - player.y) < 55;
    if (nearGoal || pressed) {
      shootAtGoal(player, ball);
      return;
    }
    // Dribble toward the enemy goal, veering away from the nearest defender.
    const goalX = player.team.attackRight ? PITCH.width - PITCH.margin : PITCH.margin;
    let tx = goalX;
    let ty = PITCH.height / 2 + (player.y < PITCH.height / 2 ? 60 : -60);
    if (pressure) {
      ty += player.y < pressure.y ? -70 : 70;
    }
    steerToward(player, tx, ty, dt, speed);
    return;
  }

  // Nobody has the ball: the closest outfield player of each team chases it.
  const team = all.filter((p) => p.team === player.team && p.role !== 'keeper');
  const chaser = nearestPlayer(team, ball.x, ball.y);
  if (player.role === 'keeper') {
    const spot = keeperSpot(player, ball);
    const ballNear = Math.hypot(ball.x - player.x, ball.y - player.y) < 130;
    if (ballNear) steerToward(player, ball.x, ball.y, dt, speed);
    else steerToward(player, spot.x, spot.y, dt, speed);
    return;
  }
  if (chaser === player) {
    steerToward(player, ball.x, ball.y, dt, speed);
    return;
  }
  // Everyone else drifts back toward their home spot, shaded toward the ball.
  const shadeX = player.homeX + (ball.x - PITCH.width / 2) * 0.18;
  const shadeY = player.homeY + (ball.y - PITCH.height / 2) * 0.18;
  steerToward(player, shadeX, shadeY, dt, speed * 0.8);
}

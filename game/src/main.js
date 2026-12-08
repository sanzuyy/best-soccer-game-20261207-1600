// Sunset Strikers — boot and the game loop.
// One clear job: wire input, AI, physics and match state together every frame.

import { PITCH, PHYSICS, TEAMS } from './config.js';
import { createInput } from './input.js';
import { aiStep } from './ai.js';
import { createAudio } from './audio.js';
import { celebrateGoal, createMatch, startMatch, tickMatch } from './match.js';
import {
  collidePlayers,
  dribble,
  endWalls,
  kick,
  movePlayer,
  nearestPlayer,
  stepBall,
  trapBall,
} from './physics.js';
import { drawGame, spawnConfetti } from './render.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();
const state = createMatch();

let controlled = state.players.find((p) => p.team === 'home' && p.number === 10);
let lastTime = performance.now();

function homeOutfield() {
  return state.players.filter((p) => p.team === 'home' && p.role !== 'keeper');
}

function pickControlled() {
  const carrier = state.players.find((p) => p.hasBall);
  if (carrier && carrier.team === 'home' && carrier.role !== 'keeper') {
    controlled = carrier;
    return;
  }
  if (!carrier) {
    controlled = nearestPlayer(homeOutfield(), state.ball.x, state.ball.y);
  }
}

function shootAtGoal(player) {
  const goalX = player.team.attackRight ? PITCH.width - PITCH.margin : PITCH.margin;
  const aimY = PITCH.height / 2 + (Math.random() - 0.5) * 100;
  kick(state.ball, player, goalX, aimY, PHYSICS.kickPower);
  state.shots[player.team] += 1;
  audio.kick();
}

function passToward(player, tx, ty) {
  kick(state.ball, player, tx, ty, PHYSICS.passPower);
  audio.kick();
}

function handleAction() {
  const pass = input.consumePass();
  if (pass) {
    audio.unlock();
    if (state.phase === 'title' || state.phase === 'fulltime') {
      startMatch(state);
      audio.whistle(1);
      return;
    }
    if (state.phase === 'play' && controlled && controlled.hasBall) {
      passToward(controlled, pass.x - 50, pass.y - 40);
    }
    return;
  }
  if (!input.consumeShoot()) return;
  audio.unlock();
  if (state.phase === 'title' || state.phase === 'fulltime') {
    startMatch(state);
    audio.whistle(1);
    return;
  }
  if (state.phase !== 'play') return;
  if (controlled && controlled.hasBall) shootAtGoal(controlled);
}

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;

  if (input.consumeRestart() && (state.phase === 'fulltime' || state.phase === 'title')) {
    startMatch(state);
  }
  input.togglePause();
  handleAction();

  if (!input.paused && state.phase !== 'title' && state.phase !== 'fulltime') {
    const events = tickMatch(state, dt);
    for (const e of events) {
      if (e === 'whistle') audio.whistle(1);
      if (e === 'fulltime') audio.fullTime();
    }
    if (state.phase === 'play') {
      pickControlled();
      const mv = input.moveVector();
      const speed = PHYSICS.playerSpeed * (input.sprint ? PHYSICS.sprintMultiplier : 1);
      if (controlled) movePlayer(controlled, mv.x, mv.y, dt, speed);
      for (const p of state.players) aiStep(p, state.players, state.ball, controlled, dt);
      const carrier = state.players.find((p) => p.hasBall);
      if (carrier) {
        dribble(state.ball, carrier);
      } else {
        stepBall(state.ball, dt);
        trapBall(state.ball, state.players);
      }
      const scorer = endWalls(state.ball);
      if (scorer) {
        celebrateGoal(state, scorer);
        spawnConfetti();
        audio.goalCheer();
        audio.whistle(1);
      }
      collidePlayers(state.players);
    }
  }

  drawGame(ctx, state, controlled, dt);
  requestAnimationFrame(frame);
}

// Debug handle for automated play-tests (read-only from the console).
window.__match = state;

// Staged screenshot mode: render one fixed scene, then stop.
const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(state, shot);
  drawGame(ctx, state, controlled, 0);
} else {
  requestAnimationFrame(frame);
}

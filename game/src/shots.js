// Sunset Strikers — staged screenshot scenes.
// One clear job: put the match into a fixed, photogenic state for each ?shot= name.

import { PITCH } from './config.js';
import { spawnConfetti } from './render.js';

function setPlayer(state, team, number, x, y) {
  const p = state.players.find((q) => q.team === team && q.number === number);
  if (!p) return;
  p.x = x;
  p.y = y;
  p.vx = 0;
  p.vy = 0;
  p.hasBall = false;
}

function setBall(state, x, y, vx = 0, vy = 0) {
  state.ball.x = x;
  state.ball.y = y;
  state.ball.vx = vx;
  state.ball.vy = vy;
}

// Mid-match scramble in front of the Azure goal.
function stagePlay(state) {
  state.phase = 'play';
  state.clock = 47;
  state.score = { home: 1, away: 0 };
  setBall(state, 940, 300, 240, -60);
  setPlayer(state, 'home', 10, 905, 315);
  setPlayer(state, 'home', 9, 860, 240);
  setPlayer(state, 'home', 4, 700, 420);
  setPlayer(state, 'home', 5, 640, 180);
  setPlayer(state, 'home', 1, 120, 320);
  setPlayer(state, 'away', 1, 1100, 300);
  setPlayer(state, 'away', 4, 980, 350);
  setPlayer(state, 'away', 5, 950, 210);
  setPlayer(state, 'away', 9, 620, 380);
  setPlayer(state, 'away', 10, 560, 250);
}

// The moment after an Ember goal: ball in the net, banner up, confetti falling.
function stageGoal(state) {
  state.phase = 'goal';
  state.clock = 31;
  state.score = { home: 2, away: 1 };
  state.lastScorer = 'home';
  state.goalFlash = 1;
  state.goalMs = 2600;
  setBall(state, PITCH.width - PITCH.margin + 18, PITCH.height / 2 - 20, 0, 0);
  setPlayer(state, 'home', 10, 980, 320);
  setPlayer(state, 'home', 9, 900, 260);
  setPlayer(state, 'home', 4, 760, 430);
  setPlayer(state, 'home', 5, 700, 190);
  setPlayer(state, 'home', 1, 120, 320);
  setPlayer(state, 'away', 1, 1115, 360);
  setPlayer(state, 'away', 4, 1000, 400);
  setPlayer(state, 'away', 5, 960, 220);
  setPlayer(state, 'away', 9, 640, 360);
  setPlayer(state, 'away', 10, 580, 260);
  spawnConfetti();
}

// Full-time panel after a 3-2 Ember win.
function stageEnd(state) {
  state.phase = 'fulltime';
  state.clock = 0;
  state.score = { home: 3, away: 2 };
  state.shots = { home: 7, away: 5 };
  state.winner = 'home';
  setBall(state, PITCH.width / 2, PITCH.height / 2);
  setPlayer(state, 'home', 10, 700, 320);
  setPlayer(state, 'home', 9, 620, 250);
  setPlayer(state, 'home', 4, 420, 420);
  setPlayer(state, 'home', 5, 380, 200);
  setPlayer(state, 'home', 1, 120, 320);
  setPlayer(state, 'away', 1, 1060, 320);
  setPlayer(state, 'away', 4, 820, 380);
  setPlayer(state, 'away', 5, 800, 240);
  setPlayer(state, 'away', 9, 560, 400);
  setPlayer(state, 'away', 10, 500, 260);
}

export function stageShot(state, name) {
  if (name === 'play') stagePlay(state);
  else if (name === 'goal') stageGoal(state);
  else if (name === 'end') stageEnd(state);
  else state.phase = 'title'; // 'start' and anything else: the title screen.
  window.__shotReady = true;
}

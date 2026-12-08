// Sunset Strikers — match state machine.
// One clear job: own the score, the clock, kickoffs and the end of the match.

import { MATCH, PITCH } from './config.js';
import { makeBall, makePlayer, placeAtHome } from './physics.js';
import { ROSTER } from './config.js';

export function createMatch() {
  const players = [];
  for (const team of ['home', 'away']) {
    for (const slot of ROSTER) {
      players.push(makePlayer(team, slot));
    }
  }
  const state = {
    phase: 'title', // title | countdown | play | goal | fulltime
    players,
    ball: makeBall(),
    score: { home: 0, away: 0 },
    clock: MATCH.lengthSeconds,
    countdownMs: MATCH.kickoffCountdownMs,
    goalMs: 0,
    lastScorer: null,
    goalFlash: 0,
    shots: { home: 0, away: 0 },
    winner: null,
  };
  resetPositions(state);
  return state;
}

function resetPositions(state) {
  for (const p of state.players) placeAtHome(p);
  state.ball.x = PITCH.width / 2;
  state.ball.y = PITCH.height / 2;
  state.ball.vx = 0;
  state.ball.vy = 0;
}

export function startMatch(state) {
  state.score = { home: 0, away: 0 };
  state.clock = MATCH.lengthSeconds;
  state.shots = { home: 0, away: 0 };
  state.lastScorer = null;
  state.winner = null;
  state.phase = 'countdown';
  state.countdownMs = MATCH.kickoffCountdownMs;
  resetPositions(state);
}

export function kickoff(state) {
  resetPositions(state);
  state.phase = 'countdown';
  state.countdownMs = MATCH.kickoffCountdownMs;
}

export function celebrateGoal(state, team) {
  state.score[team] += 1;
  state.lastScorer = team;
  state.phase = 'goal';
  state.goalMs = MATCH.goalCelebrateMs;
  state.goalFlash = 1;
}

export function finishMatch(state) {
  state.phase = 'fulltime';
  const { home, away } = state.score;
  state.winner = home === away ? 'draw' : home > away ? 'home' : 'away';
}

// Advance clock and phase timers. Returns events the loop should sound out.
export function tickMatch(state, dt) {
  const events = [];
  if (state.phase === 'countdown') {
    state.countdownMs -= dt * 1000;
    if (state.countdownMs <= 0) {
      state.phase = 'play';
      events.push('whistle');
    }
  } else if (state.phase === 'play') {
    state.clock -= dt;
    if (state.clock <= 0) {
      state.clock = 0;
      finishMatch(state);
      events.push('fulltime');
    }
  } else if (state.phase === 'goal') {
    state.goalMs -= dt * 1000;
    state.goalFlash = Math.max(0, state.goalFlash - dt * 1.4);
    if (state.goalMs <= 0) {
      if (state.clock <= 0) {
        finishMatch(state);
        events.push('fulltime');
      } else {
        kickoff(state);
      }
    }
  }
  return events;
}

export function clockText(state) {
  const total = Math.max(0, Math.ceil(state.clock));
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export function countdownNumber(state) {
  return Math.max(1, Math.ceil(state.countdownMs / 1000));
}

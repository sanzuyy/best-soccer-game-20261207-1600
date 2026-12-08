// Sunset Strikers — tuning, palette and team rosters.
// One clear job: every number the rest of the game shares lives here.

export const PITCH = {
  width: 1180,
  height: 640,
  margin: 50,
  goalDepth: 42,
  goalWidth: 170,
};

export const MATCH = {
  lengthSeconds: 90,
  playersPerTeam: 5,
  kickoffCountdownMs: 3000,
  goalCelebrateMs: 2600,
};

export const PHYSICS = {
  playerSpeed: 265,
  sprintMultiplier: 1.45,
  keeperSpeed: 230,
  ballFriction: 0.985,
  ballMaxSpeed: 900,
  kickPower: 620,
  passPower: 420,
  playerRadius: 15,
  ballRadius: 9,
};

export const PALETTE = {
  grassA: '#2fae4e',
  grassB: '#28a045',
  line: 'rgba(255,255,255,0.92)',
  home: '#e63b2e',
  homeTrim: '#ffffff',
  away: '#2563eb',
  awayTrim: '#dbeafe',
  ball: '#ffffff',
  ballShadow: 'rgba(0,0,0,0.28)',
  crowdA: '#ffcf5c',
  crowdB: '#ff8a5c',
  crowdC: '#7cc7ff',
  crowdD: '#ff7ab8',
  night: '#0b1026',
  board: '#101828',
  gold: '#ffc53d',
};

export const TEAMS = {
  home: {
    name: 'EMBER',
    fullName: 'Ember Strikers',
    color: PALETTE.home,
    trim: PALETTE.homeTrim,
    attackRight: true,
  },
  away: {
    name: 'AZURE',
    fullName: 'Azure Comets',
    color: PALETTE.away,
    trim: PALETTE.awayTrim,
    attackRight: false,
  },
};

// Shirt numbers and home-spot roles, 5-a-side: keeper + 2 defenders + 2 forwards.
export const ROSTER = [
  { number: 1, role: 'keeper', spot: [0.06, 0.5] },
  { number: 4, role: 'defender', spot: [0.28, 0.28] },
  { number: 5, role: 'defender', spot: [0.28, 0.72] },
  { number: 9, role: 'forward', spot: [0.58, 0.32] },
  { number: 10, role: 'forward', spot: [0.58, 0.68] },
];

export const STRINGS = {
  title: 'SUNSET STRIKERS',
  subtitle: 'Ember Strikers vs Azure Comets  ·  90-second cup tie',
  hint: 'WASD / Arrows — move   ·   SPACE — shoot   ·   Click — pass toward cursor   ·   SHIFT — sprint   ·   P — pause',
  fullTime: 'FULL TIME',
  goal: 'GOAL!',
  pressStart: 'Press SPACE or click to kick off',
  pressRestart: 'Press R to play again',
};

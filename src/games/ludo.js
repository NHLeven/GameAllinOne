/* ==========================================================================
   Cờ Cá Ngựa (Vietnamese Ludo) — Pure Engine + Interactive Game Module
   Exports: LudoEngine, ludoGame
   ========================================================================== */

export const LudoEngine = (() => {
  const SEAT_INFO = [
    {
      seat: 0,
      key: 'red',
      name: 'Đỏ',
      short: 'Đ',
      color: '#B9382C',
      light: '#F7DCD8',
      dark: '#85221A',
      accent: '#E05A4B',
      startOffset: 0
    },
    {
      seat: 1,
      key: 'green',
      name: 'Xanh lá',
      short: 'L',
      color: '#237855',
      light: '#D4ECE1',
      dark: '#145138',
      accent: '#39A377',
      startOffset: 13
    },
    {
      seat: 2,
      key: 'yellow',
      name: 'Vàng',
      short: 'V',
      color: '#C69224',
      light: '#F8ECCB',
      dark: '#8B6210',
      accent: '#E5B23E',
      startOffset: 26
    },
    {
      seat: 3,
      key: 'blue',
      name: 'Xanh dương',
      short: 'X',
      color: '#2B629B',
      light: '#D6E6F6',
      dark: '#1A4069',
      accent: '#4A89C7',
      startOffset: 39
    }
  ];

  // 52-tile clockwise outer track on a 15x15 grid.
  // Corner inner bevels: (9,6)->(8,5), (6,5)->(5,6), (5,8)->(6,9), (8,9)->(9,8).
  const TRACK_COORDS = [
    // 0..5: Bottom arm left column going UP (Seat 0 starts at 0: (14,6))
    { r: 14, c: 6 }, { r: 13, c: 6 }, { r: 12, c: 6 }, { r: 11, c: 6 }, { r: 10, c: 6 }, { r: 9, c: 6 },
    // 6..11: Left arm bottom row going LEFT
    { r: 8, c: 5 }, { r: 8, c: 4 }, { r: 8, c: 3 }, { r: 8, c: 2 }, { r: 8, c: 1 }, { r: 8, c: 0 },
    // 12: Left arm doorway for Seat 1 (Green)
    { r: 7, c: 0 },
    // 13..18: Left arm top row going RIGHT (Seat 1 starts at 13: (6,0))
    { r: 6, c: 0 }, { r: 6, c: 1 }, { r: 6, c: 2 }, { r: 6, c: 3 }, { r: 6, c: 4 }, { r: 6, c: 5 },
    // 19..24: Top arm left column going UP
    { r: 5, c: 6 }, { r: 4, c: 6 }, { r: 3, c: 6 }, { r: 2, c: 6 }, { r: 1, c: 6 }, { r: 0, c: 6 },
    // 25: Top arm doorway for Seat 2 (Yellow)
    { r: 0, c: 7 },
    // 26..31: Top arm right column going DOWN (Seat 2 starts at 26: (0,8))
    { r: 0, c: 8 }, { r: 1, c: 8 }, { r: 2, c: 8 }, { r: 3, c: 8 }, { r: 4, c: 8 }, { r: 5, c: 8 },
    // 32..37: Right arm top row going RIGHT
    { r: 6, c: 9 }, { r: 6, c: 10 }, { r: 6, c: 11 }, { r: 6, c: 12 }, { r: 6, c: 13 }, { r: 6, c: 14 },
    // 38: Right arm doorway for Seat 3 (Blue)
    { r: 7, c: 14 },
    // 39..44: Right arm bottom row going LEFT (Seat 3 starts at 39: (8,14))
    { r: 8, c: 14 }, { r: 8, c: 13 }, { r: 8, c: 12 }, { r: 8, c: 11 }, { r: 8, c: 10 }, { r: 8, c: 9 },
    // 45..50: Bottom arm right column going DOWN
    { r: 9, c: 8 }, { r: 10, c: 8 }, { r: 11, c: 8 }, { r: 12, c: 8 }, { r: 13, c: 8 }, { r: 14, c: 8 },
    // 51: Bottom arm doorway for Seat 0 (Red)
    { r: 14, c: 7 }
  ];

  // 6-tile finish staircases (progress 52..57 -> bậc 1..6)
  const STAIR_COORDS = [
    // Seat 0 (Red): UP along col 7
    [{ r: 13, c: 7 }, { r: 12, c: 7 }, { r: 11, c: 7 }, { r: 10, c: 7 }, { r: 9, c: 7 }, { r: 8, c: 7 }],
    // Seat 1 (Green): RIGHT along row 7
    [{ r: 7, c: 1 }, { r: 7, c: 2 }, { r: 7, c: 3 }, { r: 7, c: 4 }, { r: 7, c: 5 }, { r: 7, c: 6 }],
    // Seat 2 (Yellow): DOWN along col 7
    [{ r: 1, c: 7 }, { r: 2, c: 7 }, { r: 3, c: 7 }, { r: 4, c: 7 }, { r: 5, c: 7 }, { r: 6, c: 7 }],
    // Seat 3 (Blue): LEFT along row 7
    [{ r: 7, c: 13 }, { r: 7, c: 12 }, { r: 7, c: 11 }, { r: 7, c: 10 }, { r: 7, c: 9 }, { r: 7, c: 8 }]
  ];

  // Center coordinates for the 4 resting slots inside each 6x6 corner stable (in cell units)
  const STABLE_SLOTS = [
    // Seat 0 (Bottom-Left: rows 9..14, cols 0..5, center r=12, c=3)
    [{ r: 11.0, c: 2.0 }, { r: 11.0, c: 4.0 }, { r: 13.0, c: 2.0 }, { r: 13.0, c: 4.0 }],
    // Seat 1 (Top-Left: rows 0..5, cols 0..5, center r=3, c=3)
    [{ r: 2.0, c: 2.0 }, { r: 2.0, c: 4.0 }, { r: 4.0, c: 2.0 }, { r: 4.0, c: 4.0 }],
    // Seat 2 (Top-Right: rows 0..5, cols 9..14, center r=3, c=12)
    [{ r: 2.0, c: 11.0 }, { r: 2.0, c: 13.0 }, { r: 4.0, c: 11.0 }, { r: 4.0, c: 13.0 }],
    // Seat 3 (Bottom-Right: rows 9..14, cols 9..14, center r=12, c=12)
    [{ r: 11.0, c: 11.0 }, { r: 11.0, c: 13.0 }, { r: 13.0, c: 11.0 }, { r: 13.0, c: 13.0 }]
  ];

  const MAX_PROGRESS = 57; // 0..51 main track, 52..57 finish staircase (bậc 1..6)
  const TRACK_LEN = 52;
  const MAX_BONUS_TURNS = 3;

  function getActiveSeats(playerCount) {
    const n = Number(playerCount) || 4;
    if (n === 2) return [0, 2]; // Opposite corners: Đỏ vs Vàng
    if (n === 3) return [0, 1, 2];
    return [0, 1, 2, 3];
  }

  function normalizeConfig(rawConfig) {
    const playerCount = Math.min(4, Math.max(2, Number(rawConfig?.playerCount) || 4));
    const humanCount = Math.min(playerCount, Math.max(1, Number(rawConfig?.humanCount) || 1));
    const easyDeploy = rawConfig?.easyDeploy !== undefined ? Boolean(rawConfig.easyDeploy) : true;
    return { playerCount, humanCount, easyDeploy };
  }

  function isBonusValue(dice, config) {
    if (dice === 6) return true;
    if (config?.easyDeploy && dice === 1) return true;
    return false;
  }

  function canDeployValue(dice, config) {
    return isBonusValue(dice, config);
  }

  function getTrackIndex(seat, progress) {
    if (progress < 0 || progress >= TRACK_LEN) return -1;
    const offset = SEAT_INFO[seat].startOffset;
    return (offset + progress) % TRACK_LEN;
  }

  function getTrackCoord(seat, progress) {
    if (progress < 0 || progress > MAX_PROGRESS) return null;
    if (progress < TRACK_LEN) {
      return TRACK_COORDS[getTrackIndex(seat, progress)];
    }
    const stairIdx = progress - TRACK_LEN;
    return STAIR_COORDS[seat][stairIdx] || null;
  }

  function getStableCoord(seat, slot) {
    return STABLE_SLOTS[seat][slot % 4];
  }

  function cloneState(state) {
    return {
      config: { ...state.config },
      activeSeats: [...state.activeSeats],
      humanSeats: [...state.humanSeats],
      currentSeatIdx: state.currentSeatIdx,
      turnSeat: state.turnSeat,
      phase: state.phase,
      dice: state.dice,
      consecutiveBonus: state.consecutiveBonus,
      winner: state.winner,
      horses: state.horses.map((h) => ({ ...h })),
      lastMove: state.lastMove ? { ...state.lastMove } : null,
      moveCount: state.moveCount
    };
  }

  function createInitialState(rawConfig) {
    const config = normalizeConfig(rawConfig);
    const activeSeats = getActiveSeats(config.playerCount);
    const humanSeats = activeSeats.slice(0, config.humanCount);
    const horses = [];
    let id = 0;
    for (let i = 0; i < activeSeats.length; i++) {
      const seat = activeSeats[i];
      for (let slot = 0; slot < 4; slot++) {
        horses.push({
          id: id++,
          seat,
          slot,
          state: 'stable', // 'stable' | 'track' | 'finish'
          progress: -1     // -1 stable, 0..51 track, 52..57 staircase
        });
      }
    }
    return {
      config,
      activeSeats,
      humanSeats,
      currentSeatIdx: 0,
      turnSeat: activeSeats[0],
      phase: 'roll', // 'roll' | 'move' | 'moved' | 'over'
      dice: null,
      consecutiveBonus: 0,
      winner: null,
      horses,
      lastMove: null,
      moveCount: 0
    };
  }

  function getSeatFinishedCount(state, seat) {
    let count = 0;
    for (let i = 0; i < state.horses.length; i++) {
      const h = state.horses[i];
      if (h.seat === seat && h.progress >= TRACK_LEN) count++;
    }
    return count;
  }

  function isHumanSeat(state, seat) {
    return Array.isArray(state.humanSeats)
      ? state.humanSeats.includes(seat)
      : state.activeSeats.indexOf(seat) < (state.config?.humanCount || 1);
  }

  function findHorseAtGlobalTrack(state, trackIdx) {
    for (let i = 0; i < state.horses.length; i++) {
      const h = state.horses[i];
      if (h.progress >= 0 && h.progress < TRACK_LEN) {
        if (getTrackIndex(h.seat, h.progress) === trackIdx) return h;
      }
    }
    return null;
  }

  function hasOwnHorseAtProgress(state, seat, progress) {
    for (let i = 0; i < state.horses.length; i++) {
      const h = state.horses[i];
      if (h.seat === seat && h.progress === progress) return true;
    }
    return false;
  }

  function getLegalMoves(state, dice) {
    if (!state || state.phase === 'over') return [];
    const roll = Number(dice);
    if (!(roll >= 1 && roll <= 6)) return [];

    const seat = state.turnSeat;
    const moves = [];
    const ownHorses = state.horses.filter((h) => h.seat === seat);

    for (let i = 0; i < ownHorses.length; i++) {
      const h = ownHorses[i];

      // Case 1: Deploy from stable -> progress 0
      if (h.progress === -1) {
        if (!canDeployValue(roll, state.config)) continue;
        const startTrackIdx = getTrackIndex(seat, 0);
        const occupant = findHorseAtGlobalTrack(state, startTrackIdx);
        if (occupant && occupant.seat === seat) continue; // Own horse blocks start
        moves.push({
          horseId: h.id,
          seat,
          from: -1,
          to: 0,
          kind: 'deploy',
          captureId: occupant ? occupant.id : null,
          captureSeat: occupant ? occupant.seat : null
        });
        continue;
      }

      const next = h.progress + roll;
      if (next > MAX_PROGRESS) continue;

      // Case 2: Staying on main track (0..51)
      if (next < TRACK_LEN) {
        const destTrackIdx = getTrackIndex(seat, next);
        const occupant = findHorseAtGlobalTrack(state, destTrackIdx);
        if (occupant && occupant.seat === seat) continue; // Cannot land on own horse
        moves.push({
          horseId: h.id,
          seat,
          from: h.progress,
          to: next,
          kind: 'move',
          captureId: occupant ? occupant.id : null,
          captureSeat: occupant ? occupant.seat : null
        });
        continue;
      }

      // Case 3: Entering or climbing finish staircase (52..57)
      // Cannot jump over any own horse inside the staircase & target slot must be empty.
      let blocked = false;
      const startCheck = Math.max(TRACK_LEN, h.progress + 1);
      for (let p = startCheck; p <= next; p++) {
        if (hasOwnHorseAtProgress(state, seat, p)) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;

      moves.push({
        horseId: h.id,
        seat,
        from: h.progress,
        to: next,
        kind: h.progress < TRACK_LEN ? 'finish' : 'stair',
        captureId: null,
        captureSeat: null
      });
    }

    return moves;
  }

  function applyMove(state, move, dice) {
    const next = cloneState(state);
    if (!move) return next;
    const horse = next.horses.find((h) => h.id === move.horseId);
    if (!horse) return next;

    let capturedSeat = null;
    let capturedId = null;

    // Kick opponent if occupying destination on main track
    if (move.to >= 0 && move.to < TRACK_LEN) {
      const destTrackIdx = getTrackIndex(horse.seat, move.to);
      const target = findHorseAtGlobalTrack(next, destTrackIdx);
      if (target && target.seat !== horse.seat) {
        target.progress = -1;
        target.state = 'stable';
        capturedSeat = target.seat;
        capturedId = target.id;
      }
    }

    horse.progress = move.to;
    horse.state = move.to >= TRACK_LEN ? 'finish' : (move.to >= 0 ? 'track' : 'stable');

    next.dice = dice ?? state.dice;
    next.moveCount = (state.moveCount || 0) + 1;
    next.lastMove = {
      horseId: horse.id,
      seat: horse.seat,
      from: move.from,
      to: move.to,
      kind: move.kind,
      captureId: capturedId,
      captureSeat: capturedSeat
    };

    if (getSeatFinishedCount(next, horse.seat) >= 4) {
      next.winner = horse.seat;
      next.phase = 'over';
    } else {
      next.phase = 'moved';
    }

    return next;
  }

  function advanceTurn(state, dice, earnedBonus) {
    const next = cloneState(state);
    if (next.phase === 'over' || next.winner !== null) return next;

    const bonus = earnedBonus !== undefined ? Boolean(earnedBonus) : isBonusValue(dice, next.config);
    if (bonus && next.consecutiveBonus < MAX_BONUS_TURNS) {
      next.consecutiveBonus = state.consecutiveBonus + 1;
      next.phase = 'roll';
      next.dice = null;
      return next;
    }

    next.currentSeatIdx = (state.currentSeatIdx + 1) % next.activeSeats.length;
    next.turnSeat = next.activeSeats[next.currentSeatIdx];
    next.consecutiveBonus = 0;
    next.phase = 'roll';
    next.dice = null;
    return next;
  }

  function countThreatsAt(state, seat, trackIdx) {
    if (trackIdx < 0) return 0;
    let threats = 0;
    for (let i = 0; i < state.horses.length; i++) {
      const h = state.horses[i];
      if (h.seat === seat || h.progress < 0 || h.progress >= TRACK_LEN) continue;
      const otherIdx = getTrackIndex(h.seat, h.progress);
      const dist = (trackIdx - otherIdx + TRACK_LEN) % TRACK_LEN;
      if (dist >= 1 && dist <= 6 && h.progress + dist < TRACK_LEN) {
        threats++;
      }
    }
    return threats;
  }

  function getBestMove(state, dice) {
    const moves = getLegalMoves(state, dice);
    if (moves.length === 0) return null;
    if (moves.length === 1) return moves[0];

    const seat = state.turnSeat;
    let bestMove = moves[0];
    let bestScore = -Infinity;

    for (let i = 0; i < moves.length; i++) {
      const m = moves[i];
      let score = 0;

      const fromTrackIdx = m.from >= 0 && m.from < TRACK_LEN ? getTrackIndex(seat, m.from) : -1;
      const toTrackIdx = m.to >= 0 && m.to < TRACK_LEN ? getTrackIndex(seat, m.to) : -1;

      // Huge priority for winning the match
      const after = applyMove(state, m, dice);
      if (after.winner === seat) {
        score += 10000;
      }

      // Entering finish staircase
      if (m.kind === 'finish') {
        score += 420 + (m.to - TRACK_LEN) * 28;
      }

      // Climbing inside finish staircase
      if (m.kind === 'stair') {
        score += 180 + (m.to - TRACK_LEN) * 22;
        // Leave lower stair empty so incoming horses can enter smoothly
        if (m.from === TRACK_LEN) score += 60;
      }

      // Kicking an opponent horse ("Đá ngựa!")
      if (m.captureId !== null) {
        const victim = state.horses.find((h) => h.id === m.captureId);
        const victimProgress = victim ? Math.max(0, victim.progress) : 0;
        score += 320 + victimProgress * 4.5;
      }

      // Deploying from stable
      if (m.kind === 'deploy') {
        const onBoard = state.horses.filter((h) => h.seat === seat && h.progress >= 0 && h.progress < TRACK_LEN).length;
        score += 190 - onBoard * 22;
      }

      // Escaping immediate danger
      if (fromTrackIdx >= 0) {
        const threatsNow = countThreatsAt(state, seat, fromTrackIdx);
        if (threatsNow > 0) {
          score += 75 + m.from * 1.6;
        }
      }

      // Advancing further along the track
      if (m.to >= 0 && m.to < TRACK_LEN) {
        score += m.to * 1.8;
        // Danger penalty at landing tile
        const threatsAfter = countThreatsAt(after, seat, toTrackIdx);
        score -= threatsAfter * (32 + m.to * 0.9);
      }

      // Tiny penalty for sitting right on another active opponent's start tile
      if (toTrackIdx >= 0) {
        for (let s = 0; s < state.activeSeats.length; s++) {
          const os = state.activeSeats[s];
          if (os === seat) continue;
          const hasStable = state.horses.some((h) => h.seat === os && h.progress === -1);
          if (hasStable && toTrackIdx === SEAT_INFO[os].startOffset) {
            score -= 48;
          }
        }
      }

      if (score > bestScore) {
        bestScore = score;
        bestMove = m;
      }
    }

    return bestMove;
  }

  return {
    SEAT_INFO,
    TRACK_COORDS,
    STAIR_COORDS,
    STABLE_SLOTS,
    TRACK_LEN,
    MAX_PROGRESS,
    MAX_BONUS_TURNS,
    getActiveSeats,
    normalizeConfig,
    isBonusValue,
    canDeployValue,
    isHumanSeat,
    getSeatFinishedCount,
    getTrackIndex,
    getTrackCoord,
    getStableCoord,
    cloneState,
    createInitialState,
    getLegalMoves,
    applyMove,
    advanceTurn,
    getBestMove
  };
})();

export const ludoGame = (() => {
  const CELL = 40;
  const BOARD_SIZE = 600; // 15 * 40
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PERSONA_IDS = ['scholar', 'heroine', 'detective', 'master', 'traveler', 'tea_master'];

  const PIP_MAP = {
    1: [[22, 22, true]],
    2: [[12, 12, false], [32, 32, false]],
    3: [[12, 12, false], [22, 22, false], [32, 32, false]],
    4: [[12, 12, true], [32, 12, true], [12, 32, true], [32, 32, true]],
    5: [[12, 12, false], [32, 12, false], [22, 22, false], [12, 32, false], [32, 32, false]],
    6: [[12, 11, false], [32, 11, false], [12, 22, false], [32, 22, false], [12, 33, false], [32, 33, false]]
  };

  function el(tag, attrs = {}, parent = null) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs)) {
      node.setAttribute(k, String(v));
    }
    if (parent) parent.appendChild(node);
    return node;
  }

  function renderDieSvg(value) {
    const v = Math.min(6, Math.max(1, Number(value) || 6));
    const pips = PIP_MAP[v];
    let circles = '';
    for (let i = 0; i < pips.length; i++) {
      const [cx, cy, isRed] = pips[i];
      const fill = isRed ? '#B9382C' : '#2A211A';
      circles += `<circle cx="${cx}" cy="${cy}" r="${v === 1 ? 5.2 : 4.2}" fill="${fill}" />`;
    }
    return `<svg class="ludo-die-svg" viewBox="0 0 44 44" aria-hidden="true">${circles}</svg>`;
  }

  function buildBoardBaseSvg() {
    const svg = el('svg', {
      class: 'ludo-svg',
      viewBox: `0 0 ${BOARD_SIZE} ${BOARD_SIZE}`,
      role: 'img',
      'aria-label': 'Bàn cờ cá ngựa'
    });

    // Defs for soft board grain / shadow gradients
    const defs = el('defs', {}, svg);
    const woodGrad = el('linearGradient', { id: 'ludo-wood-bg', x1: '0', y1: '0', x2: '1', y2: '1' }, defs);
    el('stop', { offset: '0%', 'stop-color': '#F3E7D2' }, woodGrad);
    el('stop', { offset: '100%', 'stop-color': '#E2CFAF' }, woodGrad);

    const drop = el('filter', { id: 'ludo-pawn-shadow', x: '-40%', y: '-40%', width: '180%', height: '180%' }, defs);
    el('feDropShadow', { dx: '0', dy: '2.2', stdDeviation: '1.8', 'flood-color': '#1D1610', 'flood-opacity': '0.35' }, drop);

    // Outer wooden tabletop base
    el('rect', { x: 0, y: 0, width: BOARD_SIZE, height: BOARD_SIZE, fill: 'url(#ludo-wood-bg)' }, svg);

    // Subtle track connector backing under the 4 inner diagonal turns
    const bevelPath = [
      `M ${6.5 * CELL} ${9.5 * CELL} Q ${6.35 * CELL} ${8.65 * CELL} ${5.5 * CELL} ${8.5 * CELL}`,
      `M ${5.5 * CELL} ${6.5 * CELL} Q ${6.35 * CELL} ${6.35 * CELL} ${6.5 * CELL} ${5.5 * CELL}`,
      `M ${8.5 * CELL} ${5.5 * CELL} Q ${8.65 * CELL} ${6.35 * CELL} ${9.5 * CELL} ${6.5 * CELL}`,
      `M ${9.5 * CELL} ${8.5 * CELL} Q ${8.65 * CELL} ${8.65 * CELL} ${8.5 * CELL} ${9.5 * CELL}`
    ];
    for (const d of bevelPath) {
      el('path', {
        d,
        fill: 'none',
        stroke: '#C5AD89',
        'stroke-width': 22,
        'stroke-linecap': 'round'
      }, svg);
      el('path', {
        d,
        fill: 'none',
        stroke: '#FFFBF2',
        'stroke-width': 16,
        'stroke-linecap': 'round'
      }, svg);
    }

    // 4 corner stables (6x6 cells)
    const stables = [
      { seat: 0, x: 0, y: 9 * CELL },
      { seat: 1, x: 0, y: 0 },
      { seat: 2, x: 9 * CELL, y: 0 },
      { seat: 3, x: 9 * CELL, y: 9 * CELL }
    ];
    for (const st of stables) {
      const info = LudoEngine.SEAT_INFO[st.seat];
      el('rect', {
        x: st.x + 6,
        y: st.y + 6,
        width: 6 * CELL - 12,
        height: 6 * CELL - 12,
        rx: 18,
        fill: info.color,
        stroke: info.dark,
        'stroke-width': 2.5
      }, svg);
      el('rect', {
        x: st.x + 24,
        y: st.y + 24,
        width: 6 * CELL - 48,
        height: 6 * CELL - 48,
        rx: 14,
        fill: '#FFFBF4',
        stroke: info.light,
        'stroke-width': 2.5
      }, svg);

      // Corner decorative dots
      const slots = LudoEngine.STABLE_SLOTS[st.seat];
      for (let i = 0; i < slots.length; i++) {
        const sc = slots[i];
        el('circle', {
          cx: sc.c * CELL,
          cy: sc.r * CELL,
          r: 19,
          fill: info.light,
          stroke: info.color,
          'stroke-width': 2.2,
          'stroke-opacity': 0.72
        }, svg);
        el('circle', {
          cx: sc.c * CELL,
          cy: sc.r * CELL,
          r: 11,
          fill: '#FFFDF8',
          stroke: info.color,
          'stroke-width': 1,
          'stroke-opacity': 0.35
        }, svg);
      }

      // Small corner label badge
      const labelY = st.y + 16.5;
      const lbl = el('text', {
        x: st.x + 3 * CELL,
        y: labelY,
        'text-anchor': 'middle',
        'dominant-baseline': 'central',
        fill: '#FFFDF8',
        'font-size': 10.5,
        'font-weight': 700,
        'letter-spacing': '0.06em',
        opacity: 0.92
      }, svg);
      lbl.textContent = info.name.toUpperCase();
    }

    // 52 outer track tiles
    const startMap = { 0: 0, 13: 1, 26: 2, 39: 3 };
    const doorMap = { 51: 0, 12: 1, 25: 2, 38: 3 };
    const startAngles = { 0: 0, 1: 90, 2: 180, 3: 270 };
    const doorAngles = { 0: 0, 1: 90, 2: 180, 3: 270 };

    for (let i = 0; i < LudoEngine.TRACK_COORDS.length; i++) {
      const { r, c } = LudoEngine.TRACK_COORDS[i];
      const cx = (c + 0.5) * CELL;
      const cy = (r + 0.5) * CELL;
      const startSeat = startMap[i];
      const doorSeat = doorMap[i];

      let fill = '#FFFBF2';
      let stroke = '#C5AD89';
      let strokeW = 1.6;
      if (startSeat !== undefined) {
        fill = LudoEngine.SEAT_INFO[startSeat].color;
        stroke = LudoEngine.SEAT_INFO[startSeat].dark;
        strokeW = 2;
      } else if (doorSeat !== undefined) {
        fill = LudoEngine.SEAT_INFO[doorSeat].light;
        stroke = LudoEngine.SEAT_INFO[doorSeat].color;
        strokeW = 1.8;
      }

      el('rect', {
        x: c * CELL + 2.5,
        y: r * CELL + 2.5,
        width: CELL - 5,
        height: CELL - 5,
        rx: 9,
        fill,
        stroke,
        'stroke-width': strokeW
      }, svg);

      // Subtle stepping dot for regular tiles
      if (startSeat === undefined && doorSeat === undefined) {
        el('circle', {
          cx,
          cy,
          r: 4,
          fill: '#D8C4A3'
        }, svg);
      }

      // Direction arrow on start tiles
      if (startSeat !== undefined) {
        const g = el('g', { transform: `translate(${cx}, ${cy}) rotate(${startAngles[startSeat]})` }, svg);
        el('path', {
          d: 'M -7 4 L 0 -6 L 7 4 M 0 -6 L 0 8',
          fill: 'none',
          stroke: '#FFFDF8',
          'stroke-width': 2.6,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round'
        }, g);
      }

      // Entry chevron on doorway tiles
      if (doorSeat !== undefined) {
        const g = el('g', { transform: `translate(${cx}, ${cy}) rotate(${doorAngles[doorSeat]})` }, svg);
        el('path', {
          d: 'M -6 3 L 0 -5 L 6 3',
          fill: 'none',
          stroke: LudoEngine.SEAT_INFO[doorSeat].color,
          'stroke-width': 2.4,
          'stroke-linecap': 'round',
          'stroke-linejoin': 'round'
        }, g);
      }
    }

    // 4 Finish Staircases (6 numbered tiles each, 1..6)
    for (let seat = 0; seat < 4; seat++) {
      const info = LudoEngine.SEAT_INFO[seat];
      const stairs = LudoEngine.STAIR_COORDS[seat];
      for (let idx = 0; idx < stairs.length; idx++) {
        const { r, c } = stairs[idx];
        const cx = (c + 0.5) * CELL;
        const cy = (r + 0.5) * CELL;
        el('rect', {
          x: c * CELL + 2.5,
          y: r * CELL + 2.5,
          width: CELL - 5,
          height: CELL - 5,
          rx: 9,
          fill: idx === 5 ? info.color : info.light,
          stroke: info.color,
          'stroke-width': idx === 5 ? 2 : 1.7
        }, svg);
        const num = el('text', {
          x: cx,
          y: cy + 0.5,
          'text-anchor': 'middle',
          'dominant-baseline': 'central',
          fill: idx === 5 ? '#FFFDF8' : info.dark,
          'font-size': 13,
          'font-weight': 800,
          opacity: idx === 5 ? 0.96 : 0.72
        }, svg);
        num.textContent = String(idx + 1);
      }
    }

    // Central 4-color star emblem centered cleanly inside cell (7, 7) so bậc 6 tiles stay fully visible
    const centerG = el('g', {}, svg);
    const mX = 7.5 * CELL;
    const mY = 7.5 * CELL;
    const triHalf = 15.5;
    el('rect', {
      x: 7 * CELL + 1,
      y: 7 * CELL + 1,
      width: CELL - 2,
      height: CELL - 2,
      rx: 8,
      fill: '#FFFBF2',
      stroke: '#9B7A4D',
      'stroke-width': 2
    }, centerG);
    el('polygon', { points: `${mX},${mY} ${mX - triHalf},${mY + triHalf} ${mX + triHalf},${mY + triHalf}`, fill: LudoEngine.SEAT_INFO[0].color }, centerG);
    el('polygon', { points: `${mX},${mY} ${mX - triHalf},${mY - triHalf} ${mX - triHalf},${mY + triHalf}`, fill: LudoEngine.SEAT_INFO[1].color }, centerG);
    el('polygon', { points: `${mX},${mY} ${mX - triHalf},${mY - triHalf} ${mX + triHalf},${mY - triHalf}`, fill: LudoEngine.SEAT_INFO[2].color }, centerG);
    el('polygon', { points: `${mX},${mY} ${mX + triHalf},${mY - triHalf} ${mX + triHalf},${mY + triHalf}`, fill: LudoEngine.SEAT_INFO[3].color }, centerG);

    // Subtle corner filler diamonds inside the 4 inner diagonal corners (6,6), (6,8), (8,6), (8,8)
    const innerCorners = [
      { r: 8, c: 6, fill: LudoEngine.SEAT_INFO[0].light, stroke: LudoEngine.SEAT_INFO[0].color },
      { r: 6, c: 6, fill: LudoEngine.SEAT_INFO[1].light, stroke: LudoEngine.SEAT_INFO[1].color },
      { r: 6, c: 8, fill: LudoEngine.SEAT_INFO[2].light, stroke: LudoEngine.SEAT_INFO[2].color },
      { r: 8, c: 8, fill: LudoEngine.SEAT_INFO[3].light, stroke: LudoEngine.SEAT_INFO[3].color }
    ];
    for (const ic of innerCorners) {
      el('circle', {
        cx: (ic.c + 0.5) * CELL,
        cy: (ic.r + 0.5) * CELL,
        r: 4.5,
        fill: ic.fill,
        stroke: ic.stroke,
        'stroke-width': 1.2,
        opacity: 0.65
      }, centerG);
    }

    // Center golden medallion
    el('circle', { cx: mX, cy: mY, r: 12.5, fill: '#F7E7C0', stroke: '#8E6723', 'stroke-width': 1.9 }, centerG);
    el('polygon', {
      points: `${mX},${mY - 7.5} ${mX + 2.2},${mY - 2.2} ${mX + 7.5},${mY - 2.2} ${mX + 3.4},${mY + 1.3} ${mX + 4.9},${mY + 6.8} ${mX},${mY + 3.6} ${mX - 4.9},${mY + 6.8} ${mX - 3.4},${mY + 1.3} ${mX - 7.5},${mY - 2.2} ${mX - 2.2},${mY - 2.2}`,
      fill: '#B5842E'
    }, centerG);

    // Layers for dynamic effects & horses
    el('g', { id: 'ludo-fx-layer' }, svg);
    el('g', { id: 'ludo-horses-layer' }, svg);

    return svg;
  }

  function createHorseNode(horse, cx, cy, isMovable, isHint, isJustMoved) {
    const info = LudoEngine.SEAT_INFO[horse.seat];
    const g = el('g', {
      class: `ludo-horse${isMovable ? ' is-movable' : ''}${isHint ? ' is-hint' : ''}${isJustMoved ? ' is-just-moved' : ''}`,
      'data-horse-id': horse.id,
      transform: `translate(${cx}, ${cy})`
    });

    // Large invisible touch target
    el('circle', { class: 'ludo-hit-area', cx: 0, cy: 0, r: 22 }, g);

    // Pulsing selection ring for movable horses
    if (isMovable || isHint) {
      el('circle', {
        class: 'ludo-horse-ring',
        cx: 0,
        cy: 0,
        r: 18.5,
        fill: 'none',
        stroke: isHint ? '#D7A84E' : '#FFFDF8',
        'stroke-width': 3.2
      }, g);
      el('circle', {
        cx: 0,
        cy: 0,
        r: 20,
        fill: 'none',
        stroke: info.dark,
        'stroke-width': 1.4,
        opacity: 0.7
      }, g);
    }

    // Sculpted Vietnamese chess-horse pawn silhouette
    const body = el('g', { class: 'ludo-horse-body', filter: 'url(#ludo-pawn-shadow)' }, g);
    // Pedestal base disc
    el('circle', {
      cx: 0,
      cy: 0,
      r: 14.5,
      fill: info.color,
      stroke: '#FFFDF8',
      'stroke-width': 2.2
    }, body);
    el('circle', {
      cx: 0,
      cy: 0,
      r: 11.4,
      fill: info.dark,
      opacity: 0.35
    }, body);

    // Crisp knight/horse head glyph inside medallion
    el('path', {
      d: 'M -5 7 L 5 7 L 4.5 4.2 C 4.5 1 5.6 -1.5 4.6 -4.2 C 3.9 -6.2 2 -7.4 0 -7.6 L -0.4 -9.5 L -2.6 -7.2 C -4.6 -5.4 -6.6 -3.8 -7 -1.5 C -7.2 0.1 -5.8 0.9 -4.4 0.4 L -1.6 -0.8 C -2.2 1.4 -4.5 3.4 -5 7 Z',
      fill: '#FFFDF8',
      stroke: info.dark,
      'stroke-width': 0.9,
      'stroke-linejoin': 'round'
    }, body);
    // Tiny eye dot
    el('circle', { cx: -2.4, cy: -3.2, r: 0.95, fill: info.dark }, body);

    // Specular rim dot
    el('circle', { cx: -6, cy: -7.5, r: 2.2, fill: '#FFFFFF', opacity: 0.45 }, body);

    return g;
  }

  return {
    id: 'ludo',
    name: 'Cờ Cá Ngựa',
    subtitle: 'Tung xúc xắc, đá ngựa về chuồng',
    category: 'family',
    playersLabel: '2–4 người',
    durationLabel: '15–25 phút',
    accentColor: '#C69224',
    iconSvg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="6" width="52" height="52" rx="14" fill="#F8ECCB" stroke="#C69224" stroke-width="2.5"/>
      <rect x="12" y="12" width="17" height="17" rx="5" fill="#237855"/>
      <rect x="35" y="12" width="17" height="17" rx="5" fill="#C69224"/>
      <rect x="12" y="35" width="17" height="17" rx="5" fill="#B9382C"/>
      <rect x="35" y="35" width="17" height="17" rx="5" fill="#2B629B"/>
      <circle cx="32" cy="32" r="10" fill="#FFFDF8" stroke="#8E6723" stroke-width="2.2"/>
      <path d="M28.5 36.5h7l-.4-2.1c0-2 .8-3.7 0-5.4-.6-1.3-1.8-2-3.2-2.2l-.3-1.6-1.6 1.7c-1.4 1.1-2.8 2.2-3.1 3.9-.2 1.1.7 1.6 1.7 1.2l1.8-.8c-.4 1.6-1.7 3-1.9 5.3z" fill="#B9382C"/>
    </svg>`,
    rulesHtml: `
      <h4>Mục tiêu</h4>
      <p>Đưa cả <strong>4 quân ngựa</strong> của mình đi hết một vòng 52 ô quanh bàn cờ và leo lên <strong>chuồng đích 6 bậc (1–6)</strong> sớm nhất.</p>
      <h4>Luật chơi cơ bản</h4>
      <ul>
        <li><strong>Ra quân:</strong> Tung được <strong>6</strong> (hoặc <strong>1 và 6</strong> khi bật tùy chọn dễ) để xuất chuồng ra ô bắt đầu và được thưởng thêm 1 lượt tung (tối đa 3 lượt liên tiếp).</li>
        <li><strong>Đá ngựa:</strong> Khi đi trúng ô có quân đối thủ trên đường chạy chính, quân đó bị đá văng về chuồng xuất phát. Không được đi chồng lên quân mình.</li>
        <li><strong>Vào chuồng đích:</strong> Khi đến cửa chuồng, tung đúng số để vào ô bậc còn trống (1–6). Trong chuồng đích <em>không được nhảy qua</em> quân đang đứng trước.</li>
        <li><strong>Chiến thắng:</strong> Người chơi đầu tiên đưa đủ 4 quân vào các bậc đích sẽ thắng ván đấu!</li>
      </ul>
    `,
    setupOptions: [
      {
        key: 'playerCount',
        label: 'Số người chơi',
        type: 'segmented',
        defaultValue: '4',
        options: [
          { value: '2', label: '2 người' },
          { value: '3', label: '3 người' },
          { value: '4', label: '4 người' }
        ]
      },
      {
        key: 'humanCount',
        label: 'Người thật (còn lại máy)',
        type: 'segmented',
        defaultValue: '1',
        options: [
          { value: '1', label: '1' },
          { value: '2', label: '2' },
          { value: '3', label: '3' },
          { value: '4', label: '4' }
        ]
      },
      {
        key: 'easyDeploy',
        label: 'Ra quân bằng 1 hoặc 6',
        type: 'toggle',
        defaultValue: true
      }
    ],

    mount(container, config, api, savedState) {
      let destroyed = false;
      let runToken = 0;
      const timers = new Set();

      const normConfig = LudoEngine.normalizeConfig(savedState?.config || config);
      let state = savedState && Array.isArray(savedState.horses)
        ? LudoEngine.cloneState(savedState)
        : LudoEngine.createInitialState(normConfig);

      // Keep config aligned if resumed from older shape
      state.config = LudoEngine.normalizeConfig(state.config);
      if (!Array.isArray(state.humanSeats)) {
        state.humanSeats = state.activeSeats.slice(0, state.config.humanCount);
      }

      let legalMoves = [];
      let isRolling = false;
      let hintHorseId = null;
      let justMovedHorseId = null;
      let statusOverride = null;
      let statusAlert = false;
      let lastDisplayedDie = state.dice || 6;
      const undoStack = [];

      // Build DOM inside container
      container.innerHTML = '';
      const root = document.createElement('div');
      root.className = 'game-ludo';

      const boardWrap = document.createElement('div');
      boardWrap.className = 'ludo-board-wrap';
      const boardBox = document.createElement('div');
      boardBox.className = 'ludo-board';
      const svg = buildBoardBaseSvg();
      boardBox.appendChild(svg);
      boardWrap.appendChild(boardBox);
      root.appendChild(boardWrap);

      const fxLayer = svg.querySelector('#ludo-fx-layer');
      const horsesLayer = svg.querySelector('#ludo-horses-layer');

      // Compact tactile Dice Dock
      const dock = document.createElement('div');
      dock.className = 'ludo-dice-dock';

      const dockInfo = document.createElement('div');
      dockInfo.className = 'ludo-dock-info';

      const turnRow = document.createElement('div');
      turnRow.className = 'ludo-turn-row';
      const turnDot = document.createElement('span');
      turnDot.className = 'ludo-turn-dot';
      const turnName = document.createElement('span');
      turnName.className = 'ludo-turn-name';
      const seatChips = document.createElement('div');
      seatChips.className = 'ludo-seat-chips';
      turnRow.append(turnDot, turnName, seatChips);

      const dockPrompt = document.createElement('div');
      dockPrompt.className = 'ludo-dock-prompt';

      dockInfo.append(turnRow, dockPrompt);

      const dieBtn = document.createElement('button');
      dieBtn.type = 'button';
      dieBtn.className = 'ludo-die-btn';
      dieBtn.setAttribute('aria-label', 'Tung xúc xắc');
      dieBtn.innerHTML = renderDieSvg(lastDisplayedDie);

      dock.append(dockInfo, dieBtn);
      root.appendChild(dock);
      container.appendChild(root);

      function clearTimers() {
        runToken++;
        for (const id of timers) clearTimeout(id);
        timers.clear();
      }

      function schedule(fn, delay) {
        const token = runToken;
        const id = setTimeout(() => {
          timers.delete(id);
          if (destroyed || token !== runToken) return;
          fn();
        }, delay);
        timers.add(id);
        return id;
      }

      function getSeatDisplayName(seat) {
        const base = LudoEngine.SEAT_INFO[seat].name;
        return LudoEngine.isHumanSeat(state, seat) ? base : `${base} (Máy)`;
      }

      function isCurrentHuman() {
        return state.phase !== 'over' && LudoEngine.isHumanSeat(state, state.turnSeat);
      }

      function pushUndoSnapshot() {
        if (!isCurrentHuman()) return;
        undoStack.push(LudoEngine.cloneState(state));
        if (undoStack.length > 20) undoStack.shift();
      }

      function spawnCaptureBurst(coord, color) {
        if (!coord || !fxLayer) return;
        const cx = (coord.c + 0.5) * CELL;
        const cy = (coord.r + 0.5) * CELL;
        const ring = el('circle', {
          class: 'ludo-capture-burst',
          cx,
          cy,
          r: 16,
          fill: 'none',
          stroke: color || '#D45745',
          'stroke-width': 4
        }, fxLayer);
        schedule(() => {
          if (ring.parentNode) ring.parentNode.removeChild(ring);
        }, 600);
      }

      function persistState() {
        if (state.phase === 'over') {
          api.saveState(null);
        } else {
          api.saveState(LudoEngine.cloneState(state));
        }
      }

      function getStatusText() {
        if (statusOverride) return statusOverride;
        if (state.phase === 'over' && state.winner !== null) {
          return `${getSeatDisplayName(state.winner)} đã về đích trước tiên!`;
        }
        const info = LudoEngine.SEAT_INFO[state.turnSeat];
        if (!LudoEngine.isHumanSeat(state, state.turnSeat)) {
          return isRolling ? `${info.name} đang tung...` : `${info.name} (Máy) đang suy nghĩ...`;
        }
        if (isRolling) return 'Đang tung xúc xắc...';
        if (state.phase === 'roll') {
          const ruleHint = state.config.easyDeploy ? '1/6 ra quân' : '6 ra quân';
          return state.consecutiveBonus > 0
            ? `Thưởng lượt! Chạm xúc xắc (${ruleHint})`
            : `Chạm xúc xắc để tung (${ruleHint})`;
        }
        if (state.phase === 'move') {
          return `Tung được ${state.dice} — Chọn quân ngựa phát sáng`;
        }
        return 'Đang chuyển lượt...';
      }

      function updateHud() {
        const primarySeat = state.humanSeats[0] ?? state.activeSeats[0];
        const otherSeats = state.activeSeats.filter((s) => s !== primarySeat);
        const topSeat = state.activeSeats.includes(state.turnSeat) && state.turnSeat !== primarySeat
          ? state.turnSeat
          : (otherSeats.slice().sort((a, b) => LudoEngine.getSeatFinishedCount(state, b) - LudoEngine.getSeatFinishedCount(state, a))[0] ?? primarySeat);

        const bottomDone = LudoEngine.getSeatFinishedCount(state, primarySeat);
        const topDone = LudoEngine.getSeatFinishedCount(state, topSeat);
        const bottomInfo = LudoEngine.SEAT_INFO[primarySeat];
        const topInfo = LudoEngine.SEAT_INFO[topSeat];

        const topCapturedText = state.activeSeats.length > 2
          ? state.activeSeats
              .filter((s) => s !== primarySeat)
              .map((s) => `<span style="color:${LudoEngine.SEAT_INFO[s].color};font-weight:700;margin-right:6px;">● ${LudoEngine.SEAT_INFO[s].short}:${LudoEngine.getSeatFinishedCount(state, s)}/4</span>`)
              .join('')
          : `<span style="font-weight:700;">Đích: ${topDone}/4</span>`;

        const canUndo = undoStack.length > 0 && state.phase !== 'over';
        const canHint = isCurrentHuman() && state.phase === 'move' && legalMoves.length > 1 && !isRolling;

        api.updateHud({
          topPlayer: {
            name: getSeatDisplayName(topSeat),
            avatar: topInfo.short,
            color: topInfo.color,
            score: `${topDone}/4`,
            active: state.turnSeat === topSeat && state.phase !== 'over',
            capturedHtml: topCapturedText,
            thinking: state.turnSeat === topSeat && !LudoEngine.isHumanSeat(state, topSeat) && state.phase !== 'over'
          },
          bottomPlayer: {
            name: state.humanSeats.length > 1 ? `Phe ${bottomInfo.name} (${state.humanSeats.length} người)` : `Bạn (${bottomInfo.name})`,
            avatar: bottomInfo.short,
            color: bottomInfo.color,
            score: `${bottomDone}/4`,
            active: state.turnSeat === primarySeat && state.phase !== 'over',
            capturedHtml: `<span style="font-weight:700;">Đích: ${bottomDone}/4</span>`,
            thinking: false
          },
          statusText: getStatusText(),
          canUndo,
          canHint,
          canFlip: false
        });

        api.fx?.updateTableSeats?.({
          playerCount: state.activeSeats.length,
          mySeatIndex: 0,
          seats: state.activeSeats.map((s, idx) => {
            const info = LudoEngine.SEAT_INFO[s];
            const finished = LudoEngine.getSeatFinishedCount(state, s);
            const onTrack = state.horses.filter((h) => h.seat === s && h.progress >= 0 && h.progress < LudoEngine.TRACK_LEN).length;
            return {
              id: info.key,
              name: getSeatDisplayName(s),
              personaId: PERSONA_IDS[idx % PERSONA_IDS.length],
              color: info.color,
              active: state.turnSeat === s && state.phase !== 'over',
              alive: true,
              thinking: state.turnSeat === s && !LudoEngine.isHumanSeat(state, s) && state.phase !== 'over',
              stash: `🐴 ${finished}/4 đích · ${onTrack} ra quân`,
              badge: state.phase === 'over' && state.winner === s ? '👑 Thắng' : (state.turnSeat === s && state.consecutiveBonus > 0 ? 'Thưởng lượt' : '')
            };
          })
        });
      }

      function renderDock() {
        const info = LudoEngine.SEAT_INFO[state.turnSeat];
        turnDot.style.background = info.color;
        turnName.textContent = state.phase === 'over' && state.winner !== null
          ? `Thắng: ${getSeatDisplayName(state.winner)}`
          : `Lượt ${getSeatDisplayName(state.turnSeat)}`;

        seatChips.innerHTML = '';
        for (const s of state.activeSeats) {
          const si = LudoEngine.SEAT_INFO[s];
          const chip = document.createElement('span');
          chip.className = `ludo-seat-chip${state.turnSeat === s && state.phase !== 'over' ? ' is-active' : ''}`;
          chip.style.background = si.color;
          chip.textContent = `${si.short}${LudoEngine.getSeatFinishedCount(state, s)}`;
          seatChips.appendChild(chip);
        }

        const promptText = getStatusText();
        dockPrompt.textContent = promptText;
        dockPrompt.classList.toggle('is-alert', statusAlert);

        const canTapDie = isCurrentHuman() && state.phase === 'roll' && !isRolling;
        dieBtn.disabled = !canTapDie;
        dieBtn.classList.toggle('is-ready', canTapDie);
        dieBtn.classList.toggle('is-rolling', isRolling);
        if (!isRolling) {
          dieBtn.innerHTML = renderDieSvg(state.dice ?? lastDisplayedDie);
        }
      }

      function renderHorses() {
        horsesLayer.innerHTML = '';
        const movableIds = new Set(
          isCurrentHuman() && state.phase === 'move' && !isRolling
            ? legalMoves.map((m) => m.horseId)
            : []
        );

        // Draw non-movable horses first so movable ones always sit on top for easy tapping
        const ordered = state.horses.slice().sort((a, b) => {
          const am = movableIds.has(a.id) ? 1 : 0;
          const bm = movableIds.has(b.id) ? 1 : 0;
          if (am !== bm) return am - bm;
          return a.progress - b.progress;
        });

        for (const h of ordered) {
          let cx;
          let cy;
          if (h.progress === -1) {
            const sc = LudoEngine.getStableCoord(h.seat, h.slot);
            cx = sc.c * CELL;
            cy = sc.r * CELL;
          } else {
            const tc = LudoEngine.getTrackCoord(h.seat, h.progress);
            cx = (tc.c + 0.5) * CELL;
            cy = (tc.r + 0.5) * CELL;
          }
          const node = createHorseNode(
            h,
            cx,
            cy,
            movableIds.has(h.id),
            hintHorseId === h.id,
            justMovedHorseId === h.id
          );
          horsesLayer.appendChild(node);
        }
      }

      function renderAll() {
        renderHorses();
        renderDock();
        updateHud();
      }

      function finishGame(winnerSeat) {
        clearTimers();
        api.saveState(null);
        api.playSound('win');
        api.vibrate([25, 45, 25, 45, 40]);

        const info = LudoEngine.SEAT_INFO[winnerSeat];
        const summary = state.activeSeats
          .map((s) => `${LudoEngine.SEAT_INFO[s].name}: ${LudoEngine.getSeatFinishedCount(state, s)}/4`)
          .join(' • ');

        let result = 'pvp';
        let title = `${info.name} chiến thắng!`;
        if (state.humanSeats.length === 1) {
          if (state.humanSeats[0] === winnerSeat) {
            result = 'win';
            title = 'Chiến thắng!';
          } else {
            result = 'loss';
            title = `${info.name} (Máy) thắng!`;
          }
        }

        api.onGameOver({
          result,
          title,
          subtitle: `Đã đưa đủ 4 quân ngựa vào chuồng đích`,
          summary
        });
      }

      function completeTurnAfterMove(move, dice) {
        const bonus = LudoEngine.isBonusValue(dice, state.config) && state.consecutiveBonus < LudoEngine.MAX_BONUS_TURNS;
        state = LudoEngine.advanceTurn(state, dice, bonus);
        legalMoves = [];
        hintHorseId = null;
        statusOverride = bonus ? `Thưởng lượt cho ${getSeatDisplayName(state.turnSeat)}!` : null;
        statusAlert = bonus;
        persistState();
        renderAll();

        if (!LudoEngine.isHumanSeat(state, state.turnSeat)) {
          schedule(startAiTurn, 520);
        }
      }

      function executeMove(move, dice) {
        if (destroyed || state.phase === 'over' || !move) return;
        const coordBefore = move.to >= 0 ? LudoEngine.getTrackCoord(move.seat, move.to) : null;
        const hadCapture = move.captureId !== null;
        const victimColor = move.captureSeat !== null ? LudoEngine.SEAT_INFO[move.captureSeat].color : null;

        state = LudoEngine.applyMove(state, move, dice);
        justMovedHorseId = move.horseId;
        hintHorseId = null;
        legalMoves = [];

        if (hadCapture) {
          statusOverride = 'Đá ngựa!';
          statusAlert = true;
          api.playSound('capture');
          api.vibrate([22, 35, 22]);
          api.showToast(`Đá ngựa! ${LudoEngine.SEAT_INFO[move.captureSeat].name} về chuồng`);
          spawnCaptureBurst(coordBefore, victimColor);
        } else if (move.kind === 'finish') {
          statusOverride = 'Lên chuồng đích!';
          statusAlert = false;
          api.playSound('check');
          api.vibrate(18);
          api.showToast(`${LudoEngine.SEAT_INFO[move.seat].name} vào bậc ${move.to - 51}!`);
        } else if (move.kind === 'deploy') {
          statusOverride = 'Xuất chuồng!';
          statusAlert = false;
          api.playSound('woodTap');
          api.vibrate(14);
        } else {
          statusOverride = null;
          statusAlert = false;
          api.playSound('woodTap');
          api.vibrate(10);
        }

        renderAll();

        if (state.phase === 'over' && state.winner !== null) {
          schedule(() => finishGame(state.winner), 420);
          return;
        }

        schedule(() => {
          justMovedHorseId = null;
          completeTurnAfterMove(move, dice);
        }, hadCapture ? 620 : 320);
      }

      function animateRoll(onSettled) {
        if (isRolling || state.phase === 'over') return;
        isRolling = true;
        statusOverride = null;
        statusAlert = false;
        api.playSound('diceRoll');
        api.vibrate(12);
        renderDock();
        updateHud();

        const finalDie = Math.floor(Math.random() * 6) + 1;
        const activeSeatPos = Math.max(0, state.activeSeats.indexOf(state.turnSeat));
        api.fx?.rollDice?.([finalDie], { theme: 'ivory', fromSeatIndex: activeSeatPos });
        let ticks = 0;
        const maxTicks = 6;

        function step() {
          if (destroyed) return;
          ticks++;
          const temp = ticks < maxTicks ? Math.floor(Math.random() * 6) + 1 : finalDie;
          dieBtn.innerHTML = renderDieSvg(temp);
          if (ticks < maxTicks) {
            schedule(step, 58);
          } else {
            isRolling = false;
            lastDisplayedDie = finalDie;
            state.dice = finalDie;
            onSettled(finalDie);
          }
        }
        step();
      }

      function handleRollSettled(dice) {
        const moves = LudoEngine.getLegalMoves(state, dice);
        legalMoves = moves;
        const isHuman = LudoEngine.isHumanSeat(state, state.turnSeat);

        if (moves.length === 0) {
          state.phase = 'moved';
          const info = LudoEngine.SEAT_INFO[state.turnSeat];
          const canBonus = LudoEngine.isBonusValue(dice, state.config) && state.consecutiveBonus < LudoEngine.MAX_BONUS_TURNS;
          statusOverride = canBonus
            ? `Tung ${dice} (hết nước) — Thưởng lượt!`
            : `Tung ${dice} — Không có nước đi`;
          statusAlert = false;
          renderAll();
          if (isHuman && !canBonus) {
            api.showToast(`${info.name} không có quân đi được`);
          }
          schedule(() => {
            completeTurnAfterMove(null, dice);
          }, 720);
          return;
        }

        state.phase = 'move';
        persistState();
        renderAll();

        if (!isHuman) {
          const chosen = LudoEngine.getBestMove(state, dice);
          schedule(() => executeMove(chosen, dice), 460);
          return;
        }

        // Human auto-move if only 1 legal move exists (after brief visible dice pause)
        if (moves.length === 1) {
          statusOverride = `Tung ${dice} — Tự động đi quân duy nhất`;
          renderDock();
          updateHud();
          schedule(() => executeMove(moves[0], dice), 480);
        }
      }

      function startAiTurn() {
        if (destroyed || state.phase === 'over') return;
        if (LudoEngine.isHumanSeat(state, state.turnSeat)) return;
        if (state.phase === 'move' && state.dice) {
          const chosen = LudoEngine.getBestMove(state, state.dice);
          if (chosen) schedule(() => executeMove(chosen, state.dice), 420);
          return;
        }
        animateRoll(handleRollSettled);
      }

      function onDieClick() {
        if (!isCurrentHuman() || state.phase !== 'roll' || isRolling) return;
        pushUndoSnapshot();
        animateRoll(handleRollSettled);
      }

      function onBoardClick(e) {
        if (!isCurrentHuman() || state.phase !== 'move' || isRolling) return;
        const target = e.target.closest?.('.ludo-horse');
        if (!target) return;
        const horseId = Number(target.getAttribute('data-horse-id'));
        const move = legalMoves.find((m) => m.horseId === horseId);
        if (!move) {
          api.playSound('invalid');
          api.vibrate(10);
          return;
        }
        executeMove(move, state.dice);
      }

      dieBtn.addEventListener('click', onDieClick);
      horsesLayer.addEventListener('click', onBoardClick);

      // Recompute legal moves if restored mid-move
      if (state.phase === 'move' && state.dice) {
        legalMoves = LudoEngine.getLegalMoves(state, state.dice);
        if (legalMoves.length === 0) {
          state = LudoEngine.advanceTurn(state, state.dice, false);
        }
      } else if (state.phase === 'moved') {
        state = LudoEngine.advanceTurn(state, state.dice, false);
      }

      renderAll();

      // Resume AI flow if it's currently an AI's turn
      if (state.phase !== 'over' && !LudoEngine.isHumanSeat(state, state.turnSeat)) {
        schedule(startAiTurn, 500);
      }

      return {
        undo() {
          if (undoStack.length === 0 || state.phase === 'over') return;
          clearTimers();
          isRolling = false;
          hintHorseId = null;
          justMovedHorseId = null;
          statusOverride = 'Đã quay lại lượt trước';
          statusAlert = false;
          state = undoStack.pop();
          legalMoves = state.phase === 'move' && state.dice ? LudoEngine.getLegalMoves(state, state.dice) : [];
          lastDisplayedDie = state.dice || lastDisplayedDie;
          persistState();
          renderAll();
          api.playSound('flip');
        },
        hint() {
          if (!isCurrentHuman() || state.phase !== 'move' || isRolling || legalMoves.length === 0) return;
          const best = LudoEngine.getBestMove(state, state.dice);
          if (best) {
            hintHorseId = best.horseId;
            api.showToast('Gợi ý quân ngựa đang nhấp nháy vàng');
            renderHorses();
          }
        },
        restart() {
          clearTimers();
          isRolling = false;
          hintHorseId = null;
          justMovedHorseId = null;
          statusOverride = null;
          statusAlert = false;
          undoStack.length = 0;
          state = LudoEngine.createInitialState(normConfig);
          legalMoves = [];
          lastDisplayedDie = 6;
          api.saveState(null);
          renderAll();
        },
        destroy() {
          destroyed = true;
          clearTimers();
          dieBtn.removeEventListener('click', onDieClick);
          horsesLayer.removeEventListener('click', onBoardClick);
          container.innerHTML = '';
        }
      };
    }
  };
})();

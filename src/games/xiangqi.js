/**
 * Cờ Tướng (Xiangqi / Chinese Chess)
 * - XiangqiEngine: pure logic + alpha-beta AI (zero DOM references)
 * - xiangqiGame: mobile-first bamboo SVG board + sculpted lacquered pieces
 */

export const XiangqiEngine = (() => {
  const ROWS = 10;
  const COLS = 9;

  // Classic Xiangqi material values
  const PIECE_VALUES = {
    k: 100000,
    r: 900,
    c: 460,
    h: 400,
    e: 200,
    a: 200,
    s: 100
  };

  // Positional bonus tables from Red's perspective (row 0 = top/Black side, row 9 = bottom/Red side)
  // Mirrored via [9 - r][c] for Black
  const PST = {
    s: [
      [0, 3, 6, 9, 12, 9, 6, 3, 0],
      [18, 36, 56, 80, 120, 80, 56, 36, 18],
      [14, 26, 42, 60, 80, 60, 42, 26, 14],
      [10, 20, 30, 34, 40, 34, 30, 20, 10],
      [6, 12, 18, 18, 20, 18, 18, 12, 6],
      [2, 0, 8, 0, 8, 0, 8, 0, 2],
      [0, 0, -2, 0, 4, 0, -2, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0]
    ],
    c: [
      [6, 4, 0, -10, -12, -10, 0, 4, 6],
      [2, 2, 0, -4, -14, -4, 0, 2, 2],
      [2, 2, 0, -10, -8, -10, 0, 2, 2],
      [0, 0, -2, 4, 10, 4, -2, 0, 0],
      [0, 0, 0, 2, 8, 2, 0, 0, 0],
      [-2, 0, 4, 2, 6, 2, 4, 0, -2],
      [0, 0, 0, 2, 4, 2, 0, 0, 0],
      [4, 0, 8, 6, 14, 6, 8, 0, 4],
      [0, 2, 4, 6, 6, 6, 4, 2, 0],
      [0, 0, 2, 6, 6, 6, 2, 0, 0]
    ],
    h: [
      [4, 8, 16, 12, 4, 12, 16, 8, 4],
      [4, 10, 28, 16, 8, 16, 28, 10, 4],
      [12, 14, 16, 20, 18, 20, 16, 14, 12],
      [8, 24, 18, 24, 20, 24, 18, 24, 8],
      [6, 16, 14, 18, 16, 18, 14, 16, 6],
      [4, 12, 16, 14, 12, 14, 16, 12, 4],
      [2, 6, 8, 6, 10, 6, 8, 6, 2],
      [4, 2, 8, 8, 4, 8, 8, 2, 4],
      [0, 2, 4, 4, -2, 4, 4, 2, 0],
      [0, -4, 0, 0, 0, 0, 0, -4, 0]
    ],
    r: [
      [14, 14, 12, 18, 16, 18, 12, 14, 14],
      [16, 20, 18, 24, 26, 24, 18, 20, 16],
      [12, 12, 12, 18, 18, 18, 12, 12, 12],
      [12, 18, 16, 22, 22, 22, 16, 18, 12],
      [12, 14, 12, 18, 18, 18, 12, 14, 12],
      [12, 16, 14, 20, 20, 20, 14, 16, 12],
      [6, 10, 8, 14, 14, 14, 8, 10, 6],
      [4, 8, 6, 14, 12, 14, 6, 8, 4],
      [8, 4, 8, 16, 8, 16, 8, 4, 8],
      [-2, 10, 6, 14, 12, 14, 6, 10, -2]
    ],
    e: [
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 4, 0, 0, 0, 4, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [-2, 0, 0, 0, 14, 0, 0, 0, -2],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 6, 0, 0, 0, 6, 0, 0]
    ],
    a: [
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 2, 0, 2, 0, 0, 0],
      [0, 0, 0, 0, 12, 0, 0, 0, 0],
      [0, 0, 0, 6, 0, 6, 0, 0, 0]
    ],
    k: [
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, 0, 0, 0, 0, 0, 0],
      [0, 0, 0, -6, -8, -6, 0, 0, 0],
      [0, 0, 0, 0, 2, 0, 0, 0, 0],
      [0, 0, 0, 6, 12, 6, 0, 0, 0]
    ]
  };

  const ORTH_DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const ADVISOR_DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const ELEPHANT_STEPS = [
    { dr: -2, dc: -2, er: -1, ec: -1 },
    { dr: -2, dc: 2, er: -1, ec: 1 },
    { dr: 2, dc: -2, er: 1, ec: -1 },
    { dr: 2, dc: 2, er: 1, ec: 1 }
  ];
  const HORSE_STEPS = [
    { dr: -2, dc: -1, lr: -1, lc: 0 },
    { dr: -2, dc: 1, lr: -1, lc: 0 },
    { dr: 2, dc: -1, lr: 1, lc: 0 },
    { dr: 2, dc: 1, lr: 1, lc: 0 },
    { dr: -1, dc: -2, lr: 0, lc: -1 },
    { dr: 1, dc: -2, lr: 0, lc: -1 },
    { dr: -1, dc: 2, lr: 0, lc: 1 },
    { dr: 1, dc: 2, lr: 0, lc: 1 }
  ];

  function pieceColor(p) {
    if (!p) return null;
    return p === p.toUpperCase() ? 'r' : 'b';
  }

  function oppColor(c) {
    return c === 'r' ? 'b' : 'r';
  }

  function inBounds(r, c) {
    return r >= 0 && r < ROWS && c >= 0 && c < COLS;
  }

  function inPalace(r, c, color) {
    if (c < 3 || c > 5) return false;
    return color === 'r' ? r >= 7 && r <= 9 : r >= 0 && r <= 2;
  }

  function cloneBoard(board) {
    return board.map((row) => row.slice());
  }

  function createInitialState() {
    const board = [
      ['r', 'h', 'e', 'a', 'k', 'a', 'e', 'h', 'r'],
      [null, null, null, null, null, null, null, null, null],
      [null, 'c', null, null, null, null, null, 'c', null],
      ['s', null, 's', null, 's', null, 's', null, 's'],
      [null, null, null, null, null, null, null, null, null],
      [null, null, null, null, null, null, null, null, null],
      ['S', null, 'S', null, 'S', null, 'S', null, 'S'],
      [null, 'C', null, null, null, null, null, 'C', null],
      [null, null, null, null, null, null, null, null, null],
      ['R', 'H', 'E', 'A', 'K', 'A', 'E', 'H', 'R']
    ];
    return {
      board,
      turn: 'r',
      moveNumber: 1,
      halfmoveClock: 0,
      lastMove: null,
      captured: { r: [], b: [] }
    };
  }

  function cloneState(state) {
    return {
      board: cloneBoard(state.board),
      turn: state.turn,
      moveNumber: state.moveNumber || 1,
      halfmoveClock: state.halfmoveClock || 0,
      lastMove: state.lastMove
        ? {
            from: { r: state.lastMove.from.r, c: state.lastMove.from.c },
            to: { r: state.lastMove.to.r, c: state.lastMove.to.c },
            piece: state.lastMove.piece,
            captured: state.lastMove.captured || null
          }
        : null,
      captured: {
        r: state.captured ? state.captured.r.slice() : [],
        b: state.captured ? state.captured.b.slice() : []
      }
    };
  }

  function findGenerals(board) {
    let rGen = null;
    let bGen = null;
    for (let r = 0; r <= 2; r++) {
      for (let c = 3; c <= 5; c++) {
        if (board[r][c] === 'k') bGen = { r, c };
      }
    }
    for (let r = 7; r <= 9; r++) {
      for (let c = 3; c <= 5; c++) {
        if (board[r][c] === 'K') rGen = { r, c };
      }
    }
    return { r: rGen, b: bGen };
  }

  function isFlyingGeneral(board) {
    const gens = findGenerals(board);
    if (!gens.r || !gens.b) return false;
    if (gens.r.c !== gens.b.c) return false;
    const c = gens.r.c;
    const minR = gens.b.r;
    const maxR = gens.r.r;
    for (let r = minR + 1; r < maxR; r++) {
      if (board[r][c] !== null) return false;
    }
    return true;
  }

  function isInCheck(state, color = state.turn) {
    const board = state.board;
    if (isFlyingGeneral(board)) return true;

    const genChar = color === 'r' ? 'K' : 'k';
    let kr = -1;
    let kc = -1;
    const rStart = color === 'r' ? 7 : 0;
    const rEnd = color === 'r' ? 9 : 2;
    for (let r = rStart; r <= rEnd; r++) {
      for (let c = 3; c <= 5; c++) {
        if (board[r][c] === genChar) {
          kr = r;
          kc = c;
          break;
        }
      }
      if (kr !== -1) break;
    }
    if (kr === -1) return false;

    const opp = oppColor(color);
    const enemyR = opp === 'r' ? 'R' : 'r';
    const enemyC = opp === 'r' ? 'C' : 'c';
    const enemyH = opp === 'r' ? 'H' : 'h';
    const enemyS = opp === 'r' ? 'S' : 's';

    // Check orthogonal rays for enemy Chariot and Cannon
    for (let d = 0; d < 4; d++) {
      const dr = ORTH_DIRS[d][0];
      const dc = ORTH_DIRS[d][1];
      let nr = kr + dr;
      let nc = kc + dc;
      let screenFound = false;
      while (inBounds(nr, nc)) {
        const p = board[nr][nc];
        if (p !== null) {
          if (!screenFound) {
            if (p === enemyR) return true;
            screenFound = true;
          } else {
            if (p === enemyC) return true;
            break;
          }
        }
        nr += dr;
        nc += dc;
      }
    }

    // Check enemy Horse attacks (check from candidate horse position with horse's own leg!)
    for (let i = 0; i < 8; i++) {
      const st = HORSE_STEPS[i];
      const hr = kr - st.dr;
      const hc = kc - st.dc;
      if (inBounds(hr, hc) && board[hr][hc] === enemyH) {
        const lr = hr + st.lr;
        const lc = hc + st.lc;
        if (board[lr][lc] === null) return true;
      }
    }

    // Check enemy Soldier attacks
    if (color === 'r') {
      // Black soldier moves DOWN (+1), attacks sideways on rows 5..9
      if (inBounds(kr - 1, kc) && board[kr - 1][kc] === enemyS) return true;
      if (inBounds(kr, kc - 1) && board[kr][kc - 1] === enemyS) return true;
      if (inBounds(kr, kc + 1) && board[kr][kc + 1] === enemyS) return true;
    } else {
      // Red soldier moves UP (-1), attacks sideways on rows 0..4
      if (inBounds(kr + 1, kc) && board[kr + 1][kc] === enemyS) return true;
      if (inBounds(kr, kc - 1) && board[kr][kc - 1] === enemyS) return true;
      if (inBounds(kr, kc + 1) && board[kr][kc + 1] === enemyS) return true;
    }

    return false;
  }

  function generatePseudoMoves(board, color) {
    const moves = [];
    const opp = oppColor(color);
    const isR = color === 'r';

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const p = board[r][c];
        if (!p || pieceColor(p) !== color) continue;
        const type = p.toLowerCase();

        if (type === 'k') {
          for (let d = 0; d < 4; d++) {
            const nr = r + ORTH_DIRS[d][0];
            const nc = c + ORTH_DIRS[d][1];
            if (!inPalace(nr, nc, color)) continue;
            const target = board[nr][nc];
            if (!target || pieceColor(target) === opp) {
              moves.push({ from: { r, c }, to: { r: nr, c: nc }, piece: p, captured: target || null });
            }
          }
        } else if (type === 'a') {
          for (let d = 0; d < 4; d++) {
            const nr = r + ADVISOR_DIRS[d][0];
            const nc = c + ADVISOR_DIRS[d][1];
            if (!inPalace(nr, nc, color)) continue;
            const target = board[nr][nc];
            if (!target || pieceColor(target) === opp) {
              moves.push({ from: { r, c }, to: { r: nr, c: nc }, piece: p, captured: target || null });
            }
          }
        } else if (type === 'e') {
          for (let i = 0; i < 4; i++) {
            const st = ELEPHANT_STEPS[i];
            const nr = r + st.dr;
            const nc = c + st.dc;
            if (!inBounds(nr, nc)) continue;
            // Cannot cross river
            if (isR && nr < 5) continue;
            if (!isR && nr > 4) continue;
            // Eye must be empty
            if (board[r + st.er][c + st.ec] !== null) continue;
            const target = board[nr][nc];
            if (!target || pieceColor(target) === opp) {
              moves.push({ from: { r, c }, to: { r: nr, c: nc }, piece: p, captured: target || null });
            }
          }
        } else if (type === 'h') {
          for (let i = 0; i < 8; i++) {
            const st = HORSE_STEPS[i];
            const nr = r + st.dr;
            const nc = c + st.dc;
            if (!inBounds(nr, nc)) continue;
            // Leg must be empty
            if (board[r + st.lr][c + st.lc] !== null) continue;
            const target = board[nr][nc];
            if (!target || pieceColor(target) === opp) {
              moves.push({ from: { r, c }, to: { r: nr, c: nc }, piece: p, captured: target || null });
            }
          }
        } else if (type === 'r') {
          for (let d = 0; d < 4; d++) {
            const dr = ORTH_DIRS[d][0];
            const dc = ORTH_DIRS[d][1];
            let nr = r + dr;
            let nc = c + dc;
            while (inBounds(nr, nc)) {
              const target = board[nr][nc];
              if (!target) {
                moves.push({ from: { r, c }, to: { r: nr, c: nc }, piece: p, captured: null });
              } else {
                if (pieceColor(target) === opp) {
                  moves.push({ from: { r, c }, to: { r: nr, c: nc }, piece: p, captured: target });
                }
                break;
              }
              nr += dr;
              nc += dc;
            }
          }
        } else if (type === 'c') {
          for (let d = 0; d < 4; d++) {
            const dr = ORTH_DIRS[d][0];
            const dc = ORTH_DIRS[d][1];
            let nr = r + dr;
            let nc = c + dc;
            let jumped = false;
            while (inBounds(nr, nc)) {
              const target = board[nr][nc];
              if (!jumped) {
                if (!target) {
                  moves.push({ from: { r, c }, to: { r: nr, c: nc }, piece: p, captured: null });
                } else {
                  jumped = true;
                }
              } else {
                if (target) {
                  if (pieceColor(target) === opp) {
                    moves.push({ from: { r, c }, to: { r: nr, c: nc }, piece: p, captured: target });
                  }
                  break;
                }
              }
              nr += dr;
              nc += dc;
            }
          }
        } else if (type === 's') {
          const fr = r + (isR ? -1 : 1);
          if (inBounds(fr, c)) {
            const target = board[fr][c];
            if (!target || pieceColor(target) === opp) {
              moves.push({ from: { r, c }, to: { r: fr, c }, piece: p, captured: target || null });
            }
          }
          const crossed = isR ? r <= 4 : r >= 5;
          if (crossed) {
            for (let dc = -1; dc <= 1; dc += 2) {
              const nc = c + dc;
              if (!inBounds(r, nc)) continue;
              const target = board[r][nc];
              if (!target || pieceColor(target) === opp) {
                moves.push({ from: { r, c }, to: { r, c: nc }, piece: p, captured: target || null });
              }
            }
          }
        }
      }
    }

    return moves;
  }

  function getLegalMovesFast(board, color) {
    const pseudo = generatePseudoMoves(board, color);
    const legal = [];
    const checkState = { board, turn: color };

    for (let i = 0; i < pseudo.length; i++) {
      const m = pseudo[i];
      const moved = board[m.from.r][m.from.c];
      const captured = board[m.to.r][m.to.c];
      board[m.to.r][m.to.c] = moved;
      board[m.from.r][m.from.c] = null;

      if (!isInCheck(checkState, color)) {
        legal.push(m);
      }

      board[m.from.r][m.from.c] = moved;
      board[m.to.r][m.to.c] = captured;
    }

    return legal;
  }

  function getLegalMoves(state, color = state.turn) {
    const board = cloneBoard(state.board);
    return getLegalMovesFast(board, color);
  }

  function applyMove(state, moveInput) {
    const legal = getLegalMoves(state, state.turn);
    let move = null;
    if (moveInput && moveInput.from && moveInput.to) {
      for (let i = 0; i < legal.length; i++) {
        const m = legal[i];
        if (
          m.from.r === moveInput.from.r &&
          m.from.c === moveInput.from.c &&
          m.to.r === moveInput.to.r &&
          m.to.c === moveInput.to.c
        ) {
          move = m;
          break;
        }
      }
    }
    if (!move) {
      throw new Error('Nước đi không hợp lệ');
    }

    const next = cloneState(state);
    const mover = next.turn;
    const movingPiece = next.board[move.from.r][move.from.c];
    const victim = next.board[move.to.r][move.to.c];

    next.board[move.to.r][move.to.c] = movingPiece;
    next.board[move.from.r][move.from.c] = null;

    if (victim) {
      next.captured[mover].push(victim);
      next.halfmoveClock = 0;
    } else {
      next.halfmoveClock = (next.halfmoveClock || 0) + 1;
    }

    next.lastMove = {
      from: { r: move.from.r, c: move.from.c },
      to: { r: move.to.r, c: move.to.c },
      piece: movingPiece,
      captured: victim || null
    };

    if (mover === 'b') {
      next.moveNumber = (next.moveNumber || 1) + 1;
    }
    next.turn = oppColor(mover);
    return next;
  }

  function getStatus(state) {
    const color = state.turn;
    const inCheck = isInCheck(state, color);
    const legal = getLegalMoves(state, color);

    if (legal.length === 0) {
      // In Xiangqi, BOTH checkmate AND stalemate are losses for the side with no legal moves!
      return {
        status: inCheck ? 'checkmate' : 'stalemate',
        over: true,
        inCheck,
        winner: oppColor(color),
        reason: inCheck ? 'checkmate' : 'stalemate',
        turn: color
      };
    }

    if ((state.halfmoveClock || 0) >= 120) {
      return {
        status: 'draw',
        over: true,
        inCheck,
        winner: null,
        reason: 'sixty-move',
        turn: color
      };
    }

    return {
      status: inCheck ? 'check' : 'playing',
      over: false,
      inCheck,
      winner: null,
      reason: null,
      turn: color
    };
  }

  function evaluate(board, sideToMove) {
    let score = 0;
    let totalPieces = 0;
    let rCannons = 0;
    let bCannons = 0;
    let rHorses = 0;
    let bHorses = 0;

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const p = board[r][c];
        if (!p) continue;
        totalPieces++;
        const isR = p === p.toUpperCase();
        const t = p.toLowerCase();
        if (t === 'c') {
          if (isR) rCannons++;
          else bCannons++;
        } else if (t === 'h') {
          if (isR) rHorses++;
          else bHorses++;
        }
        const pstRow = isR ? r : 9 - r;
        const val = PIECE_VALUES[t] + PST[t][pstRow][c];
        score += isR ? val : -val;
      }
    }

    // Dynamic adjustment: cannons slightly stronger with more pieces, horses stronger in open endgame
    if (totalPieces >= 22) {
      score += (rCannons - bCannons) * 18;
    } else if (totalPieces <= 14) {
      score += (rHorses - bHorses) * 20;
    }

    return sideToMove === 'r' ? score : -score;
  }

  function scoreMoveOrder(m) {
    let s = 0;
    if (m.captured) {
      s += 10000 + PIECE_VALUES[m.captured.toLowerCase()] * 10 - PIECE_VALUES[m.piece.toLowerCase()];
    }
    const t = m.piece.toLowerCase();
    // Slight preference for advancing across river and central control
    const isR = m.piece === m.piece.toUpperCase();
    if (t === 'c' && m.to.c === 4) s += 160;
    if (t === 'r' || t === 'h') {
      const centerBonus = 4 - Math.abs(4 - m.to.c);
      s += centerBonus * 12;
      const forward = isR ? m.from.r - m.to.r : m.to.r - m.from.r;
      if (forward > 0) s += forward * 8;
    }
    if (t === 's') {
      s += isR ? (9 - m.to.r) * 10 : m.to.r * 10;
    }
    return s;
  }

  function getBestMove(state, difficulty = 'medium') {
    const board = cloneBoard(state.board);
    const rootColor = state.turn;
    const rootMoves = getLegalMovesFast(board, rootColor);
    if (rootMoves.length === 0) return null;
    if (rootMoves.length === 1) return rootMoves[0];

    rootMoves.sort((a, b) => scoreMoveOrder(b) - scoreMoveOrder(a));

    const depth = difficulty === 'easy' ? 1 : difficulty === 'hard' ? 3 : 2;
    const maxNodes = difficulty === 'hard' ? 160000 : difficulty === 'medium' ? 55000 : 8000;
    let nodes = 0;
    let aborted = false;
    const MATE = 1000000;

    function quiescence(color, alpha, beta, qDepth) {
      nodes++;
      if (nodes > maxNodes) {
        aborted = true;
        return evaluate(board, color);
      }
      const standPat = evaluate(board, color);
      if (qDepth <= 0) return standPat;
      if (standPat >= beta) return beta;
      if (standPat > alpha) alpha = standPat;

      const moves = generatePseudoMoves(board, color);
      const captures = [];
      for (let i = 0; i < moves.length; i++) {
        if (moves[i].captured && PIECE_VALUES[moves[i].captured.toLowerCase()] >= 200) {
          captures.push(moves[i]);
        }
      }
      captures.sort((a, b) => scoreMoveOrder(b) - scoreMoveOrder(a));

      const nextColor = oppColor(color);
      const checkState = { board, turn: color };
      for (let i = 0; i < captures.length; i++) {
        const m = captures[i];
        const moved = board[m.from.r][m.from.c];
        const cap = board[m.to.r][m.to.c];
        board[m.to.r][m.to.c] = moved;
        board[m.from.r][m.from.c] = null;

        if (isInCheck(checkState, color)) {
          board[m.from.r][m.from.c] = moved;
          board[m.to.r][m.to.c] = cap;
          continue;
        }

        const val = -quiescence(nextColor, -beta, -alpha, qDepth - 1);
        board[m.from.r][m.from.c] = moved;
        board[m.to.r][m.to.c] = cap;

        if (aborted) return alpha;
        if (val >= beta) return beta;
        if (val > alpha) alpha = val;
      }
      return alpha;
    }

    function negamax(color, d, alpha, beta, ply) {
      nodes++;
      if (nodes > maxNodes) {
        aborted = true;
        return evaluate(board, color);
      }
      if (d <= 0) {
        return difficulty === 'hard' ? quiescence(color, alpha, beta, 2) : evaluate(board, color);
      }

      const moves = getLegalMovesFast(board, color);
      if (moves.length === 0) {
        return -MATE + ply; // checkmate or stalemate both lose in Xiangqi
      }

      moves.sort((a, b) => scoreMoveOrder(b) - scoreMoveOrder(a));
      const nextColor = oppColor(color);
      let best = -Infinity;

      for (let i = 0; i < moves.length; i++) {
        const m = moves[i];
        const moved = board[m.from.r][m.from.c];
        const cap = board[m.to.r][m.to.c];
        board[m.to.r][m.to.c] = moved;
        board[m.from.r][m.from.c] = null;

        const val = -negamax(nextColor, d - 1, -beta, -alpha, ply + 1);

        board[m.from.r][m.from.c] = moved;
        board[m.to.r][m.to.c] = cap;

        if (aborted) return best > -Infinity ? best : alpha;
        if (val > best) best = val;
        if (val > alpha) alpha = val;
        if (alpha >= beta) break;
      }
      return best;
    }

    const opp = oppColor(rootColor);
    let bestMove = rootMoves[0];
    let bestScore = -Infinity;

    for (let i = 0; i < rootMoves.length; i++) {
      const m = rootMoves[i];
      const moved = board[m.from.r][m.from.c];
      const cap = board[m.to.r][m.to.c];
      board[m.to.r][m.to.c] = moved;
      board[m.from.r][m.from.c] = null;

      let score;
      if (depth === 1) {
        const oppMoves = getLegalMovesFast(board, opp);
        if (oppMoves.length === 0) {
          score = MATE - 1;
        } else {
          score = -evaluate(board, opp);
          if (difficulty === 'easy') {
            score += (Math.random() - 0.5) * 34;
          }
        }
      } else {
        score = -negamax(opp, depth - 1, -Infinity, -bestScore + 1, 1);
        if (score >= bestScore && i > 0 && !aborted) {
          score = -negamax(opp, depth - 1, -Infinity, Infinity, 1);
        }
      }

      board[m.from.r][m.from.c] = moved;
      board[m.to.r][m.to.c] = cap;

      if (score > bestScore) {
        bestScore = score;
        bestMove = m;
      }
      if (aborted) break;
    }

    return bestMove;
  }

  function getMaterialInfo(state) {
    const order = { r: 1, c: 2, h: 3, e: 4, a: 5, s: 6 };
    let rMat = 0;
    let bMat = 0;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const p = state.board[r][c];
        if (!p) continue;
        const t = p.toLowerCase();
        if (t === 'k') continue;
        const val = PIECE_VALUES[t] / 100;
        if (p === p.toUpperCase()) rMat += val;
        else bMat += val;
      }
    }
    const sortFn = (a, b) => (order[a.toLowerCase()] || 9) - (order[b.toLowerCase()] || 9);
    return {
      capturedByR: (state.captured ? state.captured.r : []).slice().sort(sortFn),
      capturedByB: (state.captured ? state.captured.b : []).slice().sort(sortFn),
      rDelta: Math.round(rMat - bMat),
      bDelta: Math.round(bMat - rMat)
    };
  }

  return {
    createInitialState,
    cloneState,
    getLegalMoves,
    applyMove,
    isInCheck,
    isFlyingGeneral,
    getStatus,
    getBestMove,
    getMaterialInfo
  };
})();

export const xiangqiGame = (() => {
  const PIECE_LABELS = {
    K: { han: '帥', vi: 'Tướng' },
    A: { han: '仕', vi: 'Sĩ' },
    E: { han: '相', vi: 'Tượng' },
    H: { han: '馬', vi: 'Mã' },
    R: { han: '車', vi: 'Xe' },
    C: { han: '炮', vi: 'Pháo' },
    S: { han: '兵', vi: 'Binh' },
    k: { han: '將', vi: 'Tướng' },
    a: { han: '士', vi: 'Sĩ' },
    e: { han: '象', vi: 'Tượng' },
    h: { han: '馬', vi: 'Mã' },
    r: { han: '車', vi: 'Xe' },
    c: { han: '砲', vi: 'Pháo' },
    s: { han: '卒', vi: 'Tốt' }
  };

  function buildBoardSvg() {
    const lines = [];
    // Outer frame border (around the 0..8, 0..9 grid)
    lines.push('<rect x="38" y="38" width="824" height="924" rx="8" fill="none" stroke="currentColor" stroke-width="5" opacity="0.88"/>');
    lines.push('<rect x="50" y="50" width="800" height="900" fill="none" stroke="currentColor" stroke-width="2.6" opacity="0.9"/>');

    // Horizontal lines (rows 0..9)
    for (let r = 1; r <= 8; r++) {
      const y = 50 + r * 100;
      lines.push(`<line x1="50" y1="${y}" x2="850" y2="${y}" stroke="currentColor" stroke-width="2" opacity="0.85"/>`);
    }

    // Internal vertical lines (split across Chu River between row 4 y=450 and row 5 y=550)
    for (let c = 1; c <= 7; c++) {
      const x = 50 + c * 100;
      lines.push(`<line x1="${x}" y1="50" x2="${x}" y2="450" stroke="currentColor" stroke-width="2" opacity="0.85"/>`);
      lines.push(`<line x1="${x}" y1="550" x2="${x}" y2="950" stroke="currentColor" stroke-width="2" opacity="0.85"/>`);
    }

    // Palace diagonals
    lines.push('<line x1="350" y1="50" x2="550" y2="250" stroke="currentColor" stroke-width="2" opacity="0.82"/>');
    lines.push('<line x1="550" y1="50" x2="350" y2="250" stroke="currentColor" stroke-width="2" opacity="0.82"/>');
    lines.push('<line x1="350" y1="750" x2="550" y2="950" stroke="currentColor" stroke-width="2" opacity="0.82"/>');
    lines.push('<line x1="550" y1="750" x2="350" y2="950" stroke="currentColor" stroke-width="2" opacity="0.82"/>');

    // Registration star marks for Cannons & Soldiers
    const marks = [
      [2, 1], [2, 7],
      [7, 1], [7, 7],
      [3, 0], [3, 2], [3, 4], [3, 6], [3, 8],
      [6, 0], [6, 2], [6, 4], [6, 6], [6, 8]
    ];
    const g = 9;
    const l = 18;
    for (let i = 0; i < marks.length; i++) {
      const [r, c] = marks[i];
      const cx = 50 + c * 100;
      const cy = 50 + r * 100;
      const p = [];
      if (c > 0) {
        p.push(`M ${cx - g - l} ${cy - g} H ${cx - g} V ${cy - g - l}`);
        p.push(`M ${cx - g - l} ${cy + g} H ${cx - g} V ${cy + g + l}`);
      }
      if (c < 8) {
        p.push(`M ${cx + g + l} ${cy - g} H ${cx + g} V ${cy - g - l}`);
        p.push(`M ${cx + g + l} ${cy + g} H ${cx + g} V ${cy + g + l}`);
      }
      lines.push(`<path d="${p.join(' ')}" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" opacity="0.72"/>`);
    }

    // Chu River / Han Border text
    lines.push(`
      <g class="xq-river-text" fill="currentColor" opacity="0.78" text-anchor="middle" dominant-baseline="central">
        <text x="235" y="500" font-size="44" font-weight="700" font-family="'Noto Serif TC','Songti SC','KaiTi',serif" letter-spacing="12">楚 河</text>
        <text x="665" y="500" font-size="44" font-weight="700" font-family="'Noto Serif TC','Songti SC','KaiTi',serif" letter-spacing="12">漢 界</text>
        <text x="450" y="500" font-size="16" font-weight="600" font-family="'Be Vietnam Pro',system-ui,sans-serif" letter-spacing="2" opacity="0.55">•</text>
      </g>
    `);

    return `<svg class="xq-board-svg" viewBox="0 0 900 1000" aria-hidden="true">${lines.join('')}</svg>`;
  }

  const BOARD_SVG = buildBoardSvg();

  const iconSvg = `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="6" y="6" width="52" height="52" rx="12" fill="#9E3424"/>
    <rect x="10" y="10" width="44" height="44" rx="8" fill="#E8C995"/>
    <path d="M16 32h32M32 16v32" stroke="#7A4C25" stroke-width="1.8" opacity="0.6"/>
    <circle cx="32" cy="32" r="16" fill="#2A1C12" opacity="0.22" transform="translate(0,2)"/>
    <circle cx="32" cy="32" r="16" fill="#FBF3E2" stroke="#A62B1F" stroke-width="2.5"/>
    <circle cx="32" cy="32" r="12.5" fill="none" stroke="#A62B1F" stroke-width="1.2" opacity="0.7"/>
    <text x="32" y="33.5" fill="#A62B1F" font-size="17" font-weight="800" text-anchor="middle" dominant-baseline="central" font-family="'Noto Serif TC','Songti SC','KaiTi',serif">帥</text>
  </svg>`;

  const rulesHtml = `
    <h4>Mục tiêu</h4>
    <p>Bắt hoặc chiếu hết Tướng đối phương. Trong Cờ Tướng, bên bị <strong>hết nước đi (bí cờ)</strong> dù không bị chiếu cũng bị xử thua.</p>
    <h4>Cách đi quân đặc trưng</h4>
    <ul>
      <li><strong>Tướng (帥/將) &amp; Sĩ (仕/士):</strong> Chỉ di chuyển trong cung 3×3. Hai Tướng không được nhìn trực diện nhau trên cùng một cột (luật <em>lộ mặt Tướng</em>).</li>
      <li><strong>Tượng (相/象):</strong> Đi chéo 2 ô, không qua sông, bị cản nếu mắt tượng có quân.</li>
      <li><strong>Mã (馬):</strong> Đi chữ L, bị cản nếu chân mã có quân.</li>
      <li><strong>Pháo (炮/砲):</strong> Đi thẳng như Xe nhưng khi ăn phải nhảy qua <strong>đúng 1 quân ngòi</strong>.</li>
      <li><strong>Binh/Tốt (兵/卒):</strong> Tiến 1 ô; sau khi qua sông được đi ngang thêm sang trái/phải.</li>
    </ul>
  `;

  function buildCapturedHtml(pieces) {
    if (!pieces || pieces.length === 0) return '';
    const chips = pieces
      .slice(0, 10)
      .map((p) => {
        const info = PIECE_LABELS[p] || { han: p };
        const isR = p === p.toUpperCase();
        return `<span class="xq-cap-chip ${isR ? 'is-red' : 'is-black'}">${info.han}</span>`;
      })
      .join('');
    const more = pieces.length > 10 ? `<span class="xq-cap-more">+${pieces.length - 10}</span>` : '';
    return `<span class="xq-captured-strip">${chips}${more}</span>`;
  }

  return {
    id: 'xiangqi',
    name: 'Cờ Tướng',
    subtitle: 'Kỳ nghệ Đông Á bên bờ Sở Hà',
    category: 'strategy',
    playersLabel: '1–2 người',
    durationLabel: '15–30 phút',
    accentColor: '#A63A2B',
    iconSvg,
    rulesHtml,
    setupOptions: [
      {
        key: 'mode',
        label: 'Chế độ chơi',
        type: 'segmented',
        defaultValue: 'ai',
        options: [
          { value: 'ai', label: 'Đấu với máy' },
          { value: 'pvp', label: '2 người chơi' }
        ]
      },
      {
        key: 'difficulty',
        label: 'Độ khó',
        type: 'segmented',
        defaultValue: 'medium',
        showWhen: { key: 'mode', value: 'ai' },
        options: [
          { value: 'easy', label: 'Dễ' },
          { value: 'medium', label: 'Trung bình' },
          { value: 'hard', label: 'Khó' }
        ]
      },
      {
        key: 'playerColor',
        label: 'Bạn cầm quân',
        type: 'segmented',
        defaultValue: 'r',
        showWhen: { key: 'mode', value: 'ai' },
        options: [
          { value: 'r', label: 'Quân Đỏ' },
          { value: 'b', label: 'Quân Đen' }
        ]
      },
      {
        key: 'showVietnameseHint',
        label: 'Hiện nhãn tiếng Việt',
        type: 'toggle',
        defaultValue: true
      }
    ],

    mount(container, config, api, savedState) {
      const mode = config.mode || 'ai';
      const difficulty = config.difficulty || 'medium';
      const playerColor = config.playerColor === 'b' ? 'b' : 'r';
      const showVietnameseHint = config.showVietnameseHint !== false;
      const isAi = mode === 'ai';
      const aiColor = playerColor === 'r' ? 'b' : 'r';

      let state = savedState && savedState.state ? XiangqiEngine.cloneState(savedState.state) : XiangqiEngine.createInitialState();
      let history = savedState && Array.isArray(savedState.history) ? savedState.history.map((s) => XiangqiEngine.cloneState(s)) : [];
      let flipped = savedState && typeof savedState.flipped === 'boolean' ? savedState.flipped : isAi && playerColor === 'b';

      let selected = null;
      let legalForSelected = [];
      let hintMove = null;
      let aiThinking = false;
      let aiTimer = null;
      let aiToken = 0;
      let destroyed = false;
      let gameOverFired = false;
      let lastAnimatedTo = null;

      container.innerHTML = `
        <div class="game-xiangqi ${showVietnameseHint ? 'has-vi-hint' : ''}">
          <div class="xq-board-frame">
            <div class="xq-board-surface">
              ${BOARD_SVG}
              <div class="xq-grid" role="grid" aria-label="Bàn Cờ Tướng"></div>
            </div>
          </div>
        </div>
      `;

      const rootEl = container.querySelector('.game-xiangqi');
      const gridEl = container.querySelector('.xq-grid');

      const cellEls = [];
      for (let i = 0; i < 90; i++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'xq-cell';
        btn.setAttribute('role', 'gridcell');
        gridEl.appendChild(btn);
        cellEls.push(btn);
      }

      function cancelAi() {
        aiToken++;
        if (aiTimer !== null) {
          clearTimeout(aiTimer);
          aiTimer = null;
        }
        aiThinking = false;
      }

      function persist() {
        const status = XiangqiEngine.getStatus(state);
        if (status.over) {
          api.saveState(null);
        } else {
          api.saveState({ state, history, flipped });
        }
      }

      function findGeneralPos(color) {
        const target = color === 'r' ? 'K' : 'k';
        const rStart = color === 'r' ? 7 : 0;
        const rEnd = color === 'r' ? 9 : 2;
        for (let r = rStart; r <= rEnd; r++) {
          for (let c = 3; c <= 5; c++) {
            if (state.board[r][c] === target) return { r, c };
          }
        }
        return null;
      }

      function buildStatusText(status) {
        if (status.over) {
          if (status.reason === 'checkmate' || status.reason === 'stalemate') {
            const winLabel = status.winner === 'r' ? 'Đỏ' : 'Đen';
            return status.reason === 'checkmate'
              ? `Chiếu hết! Quân ${winLabel} thắng`
              : `Bí cờ! Quân ${winLabel} thắng`;
          }
          return 'Hòa cờ (60 nước không ăn quân)';
        }
        if (aiThinking) return 'Máy đang suy nghĩ...';
        const turnName = state.turn === 'r' ? 'Đỏ' : 'Đen';
        if (status.inCheck) {
          return `Chiếu tướng! Lượt ${turnName}`;
        }
        if (isAi) {
          return state.turn === playerColor ? `Lượt bạn (${turnName})` : `Lượt máy (${turnName})`;
        }
        return `Lượt quân ${turnName}`;
      }

      function updateHud(status) {
        const mat = XiangqiEngine.getMaterialInfo(state);
        const topColor = flipped ? 'r' : 'b';
        const bottomColor = flipped ? 'b' : 'r';

        const makePlayer = (color) => {
          const isR = color === 'r';
          const isBot = isAi && color === aiColor;
          const label = isAi
            ? isBot
              ? `Máy (${difficulty === 'easy' ? 'Dễ' : difficulty === 'hard' ? 'Khó' : 'TB'})`
              : 'Bạn'
            : isR
            ? 'Quân Đỏ'
            : 'Quân Đen';
          const cap = isR ? mat.capturedByR : mat.capturedByB;
          const delta = isR ? mat.rDelta : mat.bDelta;
          return {
            name: label,
            avatar: isR ? '帥' : '將',
            color: isR ? '#A62B1F' : '#242926',
            score: delta > 0 ? `+${delta}` : '',
            active: !status.over && state.turn === color,
            capturedHtml: buildCapturedHtml(cap),
            thinking: isBot && aiThinking
          };
        };

        const canUndo =
          isAi ? history.length >= 1 && (state.turn === playerColor || status.over || aiThinking) : history.length >= 1;

        api.updateHud({
          topPlayer: makePlayer(topColor),
          bottomPlayer: makePlayer(bottomColor),
          statusText: buildStatusText(status),
          canUndo,
          canHint: !status.over && !aiThinking && (!isAi || state.turn === playerColor),
          canFlip: true
        });
      }

      function render() {
        const status = XiangqiEngine.getStatus(state);
        const checkedGen = status.inCheck ? findGeneralPos(state.turn) : null;
        const last = state.lastMove;

        for (let vr = 0; vr < 10; vr++) {
          for (let vc = 0; vc < 9; vc++) {
            const r = flipped ? 9 - vr : vr;
            const c = flipped ? 8 - vc : vc;
            const el = cellEls[vr * 9 + vc];
            const piece = state.board[r][c];

            el.dataset.r = String(r);
            el.dataset.c = String(c);

            const classes = ['xq-cell'];
            if (selected && selected.r === r && selected.c === c) classes.push('is-selected');
            if (last && ((last.from.r === r && last.from.c === c) || (last.to.r === r && last.to.c === c))) {
              classes.push('is-last');
            }
            if (checkedGen && checkedGen.r === r && checkedGen.c === c) {
              classes.push('is-check');
            }
            if (
              hintMove &&
              ((hintMove.from.r === r && hintMove.from.c === c) || (hintMove.to.r === r && hintMove.to.c === c))
            ) {
              classes.push('is-hint');
            }

            let targetMove = null;
            for (let i = 0; i < legalForSelected.length; i++) {
              if (legalForSelected[i].to.r === r && legalForSelected[i].to.c === c) {
                targetMove = legalForSelected[i];
                break;
              }
            }
            if (targetMove) {
              classes.push(targetMove.captured ? 'is-capture' : 'is-legal');
            }

            el.className = classes.join(' ');

            let html = '';
            if (last && ((last.from.r === r && last.from.c === c) || (last.to.r === r && last.to.c === c))) {
              html += '<span class="xq-corners" aria-hidden="true"></span>';
            }

            if (piece) {
              const info = PIECE_LABELS[piece] || { han: piece, vi: '' };
              const isR = piece === piece.toUpperCase();
              const popCls = lastAnimatedTo && lastAnimatedTo.r === r && lastAnimatedTo.c === c ? 'is-pop' : '';
              el.setAttribute('aria-label', `${isR ? 'Đỏ' : 'Đen'} ${info.vi}`);
              html += `<span class="xq-piece ${isR ? 'is-red' : 'is-black'} ${popCls}">
                <span class="xq-piece-inner">
                  <span class="xq-han">${info.han}</span>
                  ${showVietnameseHint ? `<span class="xq-vi">${info.vi}</span>` : ''}
                </span>
              </span>`;
            } else {
              el.setAttribute('aria-label', `Ô hàng ${r + 1} cột ${c + 1}`);
            }

            if (targetMove) {
              html += targetMove.captured
                ? '<span class="xq-ring" aria-hidden="true"></span>'
                : '<span class="xq-dot" aria-hidden="true"></span>';
            }

            el.innerHTML = html;
          }
        }

        lastAnimatedTo = null;
        updateHud(status);
      }

      function handleGameOver(status) {
        if (gameOverFired || !status.over) return;
        gameOverFired = true;
        cancelAi();
        persist();

        let result = 'draw';
        let title = 'Hòa cờ!';
        let subtitle = 'Đạt 60 nước liên tiếp không ăn quân.';

        if (status.reason === 'checkmate' || status.reason === 'stalemate') {
          api.playSound('win');
          api.vibrate([30, 50, 30]);
          const winColorName = status.winner === 'r' ? 'Quân Đỏ' : 'Quân Đen';
          const reasonText = status.reason === 'checkmate' ? 'chiếu hết' : 'làm đối phương bí cờ';
          if (isAi) {
            if (status.winner === playerColor) {
              result = 'win';
              title = 'Chiến thắng!';
              subtitle = `Bạn đã ${reasonText} đối thủ bằng ${winColorName}.`;
            } else {
              result = 'loss';
              title = 'Thất bại!';
              subtitle = `Máy đã ${reasonText} bạn bằng ${winColorName}.`;
            }
          } else {
            result = 'pvp';
            title = `${winColorName} thắng!`;
            subtitle = `Ván đấu kết thúc do ${reasonText}.`;
          }
        }

        const mat = XiangqiEngine.getMaterialInfo(state);
        api.onGameOver({
          result,
          title,
          subtitle,
          summary: `Số hiệp: ${state.moveNumber} · Chênh lệch lực lượng: ${
            mat.rDelta === 0 ? 'Cân bằng' : mat.rDelta > 0 ? `Đỏ +${mat.rDelta}` : `Đen +${mat.bDelta}`
          }`
        });
      }

      function executeMove(move) {
        history.push(XiangqiEngine.cloneState(state));
        state = XiangqiEngine.applyMove(state, move);
        selected = null;
        legalForSelected = [];
        hintMove = null;
        lastAnimatedTo = { r: move.to.r, c: move.to.c };

        const status = XiangqiEngine.getStatus(state);
        if (status.inCheck) {
          api.playSound('check');
          api.vibrate([18, 35, 18]);
          if (!status.over) api.showToast('Chiếu tướng!');
        } else if (move.captured) {
          api.playSound('capture');
          api.vibrate(14);
        } else {
          api.playSound('woodTap');
          api.vibrate(8);
        }

        persist();
        render();

        if (status.over) {
          handleGameOver(status);
        } else if (isAi && state.turn === aiColor) {
          scheduleAi();
        }
      }

      function scheduleAi() {
        cancelAi();
        const myToken = ++aiToken;
        aiThinking = true;
        render();

        const delay = difficulty === 'hard' ? 320 : 280;
        aiTimer = setTimeout(() => {
          aiTimer = null;
          if (destroyed || myToken !== aiToken) return;
          const move = XiangqiEngine.getBestMove(state, difficulty);
          aiThinking = false;
          if (destroyed || myToken !== aiToken) return;
          if (move) {
            executeMove(move);
          } else {
            render();
          }
        }, delay);
      }

      function handleCellClick(e) {
        const btn = e.target.closest('.xq-cell');
        if (!btn || destroyed || aiThinking) return;
        const status = XiangqiEngine.getStatus(state);
        if (status.over) return;
        if (isAi && state.turn !== playerColor) return;

        const r = parseInt(btn.dataset.r, 10);
        const c = parseInt(btn.dataset.c, 10);
        if (Number.isNaN(r) || Number.isNaN(c)) return;

        if (selected) {
          const match = legalForSelected.find((m) => m.to.r === r && m.to.c === c);
          if (match) {
            executeMove(match);
            return;
          }
        }

        const clickedPiece = state.board[r][c];
        const isOwn =
          clickedPiece &&
          ((state.turn === 'r' && clickedPiece === clickedPiece.toUpperCase()) ||
            (state.turn === 'b' && clickedPiece === clickedPiece.toLowerCase()));

        if (isOwn) {
          if (selected && selected.r === r && selected.c === c) {
            selected = null;
            legalForSelected = [];
          } else {
            selected = { r, c };
            const allLegal = XiangqiEngine.getLegalMoves(state, state.turn);
            legalForSelected = allLegal.filter((m) => m.from.r === r && m.from.c === c);
            api.vibrate(6);
          }
          render();
        } else if (selected) {
          selected = null;
          legalForSelected = [];
          render();
        }
      }

      gridEl.addEventListener('click', handleCellClick);

      render();
      const initialStatus = XiangqiEngine.getStatus(state);
      if (initialStatus.over) {
        handleGameOver(initialStatus);
      } else if (isAi && state.turn === aiColor) {
        scheduleAi();
      }

      return {
        undo() {
          if (destroyed || history.length === 0) return;

          const wasThinking = aiThinking;
          cancelAi();
          gameOverFired = false;
          selected = null;
          legalForSelected = [];
          hintMove = null;

          if (isAi) {
            if (wasThinking || state.turn === aiColor) {
              state = history.pop();
            } else {
              state = history.pop();
              if (history.length > 0 && state.turn !== playerColor) {
                state = history.pop();
              }
            }
          } else {
            state = history.pop();
          }

          api.playSound('woodTap');
          api.vibrate(8);
          persist();
          render();

          if (isAi && state.turn === aiColor && !XiangqiEngine.getStatus(state).over) {
            scheduleAi();
          }
        },

        hint() {
          if (destroyed || aiThinking) return;
          const status = XiangqiEngine.getStatus(state);
          if (status.over) return;
          if (isAi && state.turn !== playerColor) return;

          const move = XiangqiEngine.getBestMove(state, 'medium');
          if (move) {
            hintMove = move;
            selected = { r: move.from.r, c: move.from.c };
            const allLegal = XiangqiEngine.getLegalMoves(state, state.turn);
            legalForSelected = allLegal.filter((m) => m.from.r === move.from.r && m.from.c === move.from.c);
            const info = PIECE_LABELS[move.piece] || { vi: '' };
            api.playSound('woodTap');
            api.showToast(`Gợi ý: Di chuyển quân ${info.vi}`);
            render();
          }
        },

        flip() {
          if (destroyed) return;
          flipped = !flipped;
          api.playSound('flip');
          api.vibrate(8);
          persist();
          render();
        },

        restart() {
          if (destroyed) return;
          cancelAi();
          state = XiangqiEngine.createInitialState();
          history = [];
          selected = null;
          legalForSelected = [];
          hintMove = null;
          gameOverFired = false;
          lastAnimatedTo = null;
          api.saveState(null);
          render();
          if (isAi && state.turn === aiColor) {
            scheduleAi();
          }
        },

        destroy() {
          destroyed = true;
          cancelAi();
          gridEl.removeEventListener('click', handleCellClick);
          if (rootEl && rootEl.parentNode === container) {
            container.innerHTML = '';
          }
        }
      };
    }
  };
})();

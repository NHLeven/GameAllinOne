export const CoGanhEngine = (() => {
  const SIZE = 5;
  const ORTH_DIRS = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1]
  ];
  const DIAG_DIRS = [
    [-1, -1],
    [-1, 1],
    [1, -1],
    [1, 1]
  ];
  const ORTH_AXES = [
    [0, 1],
    [1, 0]
  ];
  const ALL_AXES = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1]
  ];

  // Positional value table (even-parity hubs have 8 connections vs 4)
  const POS_WEIGHT = [
    [6, 3, 10, 3, 6],
    [3, 11, 5, 11, 3],
    [10, 5, 16, 5, 10],
    [3, 11, 5, 11, 3],
    [6, 3, 10, 3, 6]
  ];

  const INITIAL_B = [
    [0, 0], [0, 1], [0, 2], [0, 3], [0, 4],
    [1, 0], [1, 4], [2, 0]
  ];
  const INITIAL_R = [
    [4, 0], [4, 1], [4, 2], [4, 3], [4, 4],
    [3, 0], [3, 4], [2, 4]
  ];

  function inBounds(r, c) {
    return r >= 0 && r < SIZE && c >= 0 && c < SIZE;
  }

  function opp(color) {
    return color === 'r' ? 'b' : 'r';
  }

  function isHub(r, c) {
    return (r + c) % 2 === 0;
  }

  // Precompute neighbor lists for fast lookup
  const NEIGHBORS = new Array(SIZE * SIZE);
  for (let r = 0; r < SIZE; r++) {
    for (let c = 0; c < SIZE; c++) {
      const list = [];
      for (let i = 0; i < ORTH_DIRS.length; i++) {
        const nr = r + ORTH_DIRS[i][0];
        const nc = c + ORTH_DIRS[i][1];
        if (inBounds(nr, nc)) list.push({ r: nr, c: nc });
      }
      if (isHub(r, c)) {
        for (let i = 0; i < DIAG_DIRS.length; i++) {
          const nr = r + DIAG_DIRS[i][0];
          const nc = c + DIAG_DIRS[i][1];
          if (inBounds(nr, nc)) list.push({ r: nr, c: nc });
        }
      }
      NEIGHBORS[r * SIZE + c] = list;
    }
  }

  function getNeighbors(r, c) {
    if (!inBounds(r, c)) return [];
    return NEIGHBORS[r * SIZE + c].map((p) => ({ r: p.r, c: p.c }));
  }

  function cloneBoard(board) {
    const out = new Array(SIZE);
    for (let r = 0; r < SIZE; r++) {
      out[r] = board[r].slice();
    }
    return out;
  }

  function positionKey(board, turn, forcedTarget) {
    let s = turn + '|';
    for (let r = 0; r < SIZE; r++) {
      const row = board[r];
      for (let c = 0; c < SIZE; c++) {
        s += row[c] || '.';
      }
    }
    if (forcedTarget) {
      s += `|${forcedTarget.r},${forcedTarget.c}`;
    }
    return s;
  }

  function countPieces(board) {
    let r = 0;
    let b = 0;
    for (let row = 0; row < SIZE; row++) {
      const arr = board[row];
      for (let col = 0; col < SIZE; col++) {
        const v = arr[col];
        if (v === 'r') r++;
        else if (v === 'b') b++;
      }
    }
    return { r, b };
  }

  function cloneState(state) {
    const posCounts = {};
    if (state.posCounts && typeof state.posCounts === 'object') {
      const keys = Object.keys(state.posCounts);
      for (let i = 0; i < keys.length; i++) {
        posCounts[keys[i]] = state.posCounts[keys[i]];
      }
    }
    return {
      board: cloneBoard(state.board),
      turn: state.turn === 'b' ? 'b' : 'r',
      openRule: state.openRule !== false,
      forcedTarget: state.forcedTarget
        ? { r: state.forcedTarget.r, c: state.forcedTarget.c }
        : null,
      halfMoveClock: typeof state.halfMoveClock === 'number' ? state.halfMoveClock : 0,
      posCounts,
      lastMove: state.lastMove ? { ...state.lastMove } : null,
      lastFlips: state.lastFlips
        ? {
            ganh: Array.isArray(state.lastFlips.ganh)
              ? state.lastFlips.ganh.map((p) => ({ r: p.r, c: p.c }))
              : [],
            vay: Array.isArray(state.lastFlips.vay)
              ? state.lastFlips.vay.map((p) => ({ r: p.r, c: p.c }))
              : []
          }
        : { ganh: [], vay: [] },
      winner: state.winner === undefined ? null : state.winner,
      drawReason: state.drawReason || null,
      moveCount: typeof state.moveCount === 'number' ? state.moveCount : 0
    };
  }

  function createInitialState(options = {}) {
    const openRule = options && options.openRule === false ? false : true;
    const board = new Array(SIZE);
    for (let r = 0; r < SIZE; r++) {
      board[r] = new Array(SIZE).fill(null);
    }
    for (let i = 0; i < INITIAL_B.length; i++) {
      board[INITIAL_B[i][0]][INITIAL_B[i][1]] = 'b';
    }
    for (let i = 0; i < INITIAL_R.length; i++) {
      board[INITIAL_R[i][0]][INITIAL_R[i][1]] = 'r';
    }
    const key = positionKey(board, 'r', null);
    return {
      board,
      turn: 'r',
      openRule,
      forcedTarget: null,
      halfMoveClock: 0,
      posCounts: { [key]: 1 },
      lastMove: null,
      lastFlips: { ganh: [], vay: [] },
      winner: null,
      drawReason: null,
      moveCount: 0
    };
  }

  function getLegalMoves(state, color) {
    if (!state || state.winner !== null) return [];
    const side = color || state.turn;
    const board = state.board;
    const all = [];

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (board[r][c] !== side) continue;
        const nb = NEIGHBORS[r * SIZE + c];
        for (let i = 0; i < nb.length; i++) {
          const to = nb[i];
          if (board[to.r][to.c] === null) {
            all.push({ fromR: r, fromC: c, toR: to.r, toC: to.c });
          }
        }
      }
    }

    // Luật Mở: restrict opponent's next turn to moves ending at forcedTarget
    if (side === state.turn && state.forcedTarget) {
      const ft = state.forcedTarget;
      if (inBounds(ft.r, ft.c) && board[ft.r][ft.c] === null) {
        const forced = all.filter((m) => m.toR === ft.r && m.toC === ft.c);
        if (forced.length > 0) return forced;
      }
    }

    return all;
  }

  function findGanhFlips(board, r, c, color) {
    const enemy = opp(color);
    const axes = isHub(r, c) ? ALL_AXES : ORTH_AXES;
    const flips = [];

    for (let i = 0; i < axes.length; i++) {
      const dr = axes[i][0];
      const dc = axes[i][1];
      const r1 = r - dr;
      const c1 = c - dc;
      const r2 = r + dr;
      const c2 = c + dc;
      if (
        inBounds(r1, c1) &&
        inBounds(r2, c2) &&
        board[r1][c1] === enemy &&
        board[r2][c2] === enemy
      ) {
        flips.push({ r: r1, c: c1 });
        flips.push({ r: r2, c: c2 });
      }
    }
    return flips;
  }

  function findVayFlips(board, color) {
    const enemy = opp(color);
    const visited = new Array(SIZE * SIZE).fill(false);
    const flips = [];

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const idx = r * SIZE + c;
        if (visited[idx] || board[r][c] !== enemy) continue;

        const queue = [{ r, c }];
        const component = [];
        visited[idx] = true;
        let hasLiberty = false;

        for (let q = 0; q < queue.length; q++) {
          const cur = queue[q];
          component.push(cur);
          const nb = NEIGHBORS[cur.r * SIZE + cur.c];
          for (let k = 0; k < nb.length; k++) {
            const nr = nb[k].r;
            const nc = nb[k].c;
            const cell = board[nr][nc];
            if (cell === null) {
              hasLiberty = true;
            } else if (cell === enemy) {
              const nIdx = nr * SIZE + nc;
              if (!visited[nIdx]) {
                visited[nIdx] = true;
                queue.push({ r: nr, c: nc });
              }
            }
          }
        }

        if (!hasLiberty) {
          for (let m = 0; m < component.length; m++) {
            flips.push(component[m]);
          }
        }
      }
    }
    return flips;
  }

  function checkOpenTrap(board, fromR, fromC, moverColor) {
    // Must be empty now (piece just slid out)
    if (board[fromR][fromC] !== null) return false;
    const enemy = opp(moverColor);

    // Check if fromR,fromC sits directly between two mover pieces along a valid line
    const axes = isHub(fromR, fromC) ? ALL_AXES : ORTH_AXES;
    let sandwiched = false;
    for (let i = 0; i < axes.length; i++) {
      const dr = axes[i][0];
      const dc = axes[i][1];
      const r1 = fromR - dr;
      const c1 = fromC - dc;
      const r2 = fromR + dr;
      const c2 = fromC + dc;
      if (
        inBounds(r1, c1) &&
        inBounds(r2, c2) &&
        board[r1][c1] === moverColor &&
        board[r2][c2] === moverColor
      ) {
        sandwiched = true;
        break;
      }
    }
    if (!sandwiched) return false;

    // AND at least one opponent piece is adjacent to (fromR, fromC) along a valid edge
    const nb = NEIGHBORS[fromR * SIZE + fromC];
    for (let i = 0; i < nb.length; i++) {
      if (board[nb[i].r][nb[i].c] === enemy) {
        return true;
      }
    }
    return false;
  }

  function getStatus(state) {
    const counts = countPieces(state.board);
    if (state.winner !== null) {
      return {
        over: true,
        winner: state.winner,
        drawReason: state.drawReason || null,
        counts
      };
    }
    const legal = getLegalMoves(state, state.turn);
    if (counts[state.turn] === 0 || legal.length === 0) {
      return {
        over: true,
        winner: opp(state.turn),
        drawReason: null,
        counts
      };
    }
    if (state.halfMoveClock >= 80) {
      return {
        over: true,
        winner: 'draw',
        drawReason: '80move',
        counts
      };
    }
    const key = positionKey(state.board, state.turn, state.forcedTarget);
    if (state.posCounts && state.posCounts[key] >= 3) {
      return {
        over: true,
        winner: 'draw',
        drawReason: 'repetition',
        counts
      };
    }
    return {
      over: false,
      winner: null,
      drawReason: null,
      counts
    };
  }

  function applyMove(state, move) {
    if (!state || state.winner !== null) {
      throw new Error('Ván đấu đã kết thúc');
    }
    if (!move) {
      throw new Error('Nước đi không hợp lệ');
    }
    const { fromR, fromC, toR, toC } = move;
    const legal = getLegalMoves(state, state.turn);
    const isOk = legal.some(
      (m) =>
        m.fromR === fromR &&
        m.fromC === fromC &&
        m.toR === toR &&
        m.toC === toC
    );
    if (!isOk) {
      throw new Error('Nước đi không hợp lệ');
    }

    const next = cloneState(state);
    const color = next.turn;
    const enemy = opp(color);

    // Move piece
    next.board[fromR][fromC] = null;
    next.board[toR][toC] = color;
    next.forcedTarget = null;

    // 1. Gánh flips
    const ganh = findGanhFlips(next.board, toR, toC, color);
    for (let i = 0; i < ganh.length; i++) {
      next.board[ganh[i].r][ganh[i].c] = color;
    }

    // 2. Vây (Chẹt) flips
    const vay = findVayFlips(next.board, color);
    for (let i = 0; i < vay.length; i++) {
      next.board[vay[i].r][vay[i].c] = color;
    }

    const totalFlips = ganh.length + vay.length;

    // 3. Luật Mở
    if (next.openRule && totalFlips === 0) {
      if (checkOpenTrap(next.board, fromR, fromC, color)) {
        next.forcedTarget = { r: fromR, c: fromC };
      }
    }

    next.turn = enemy;
    next.moveCount += 1;
    next.halfMoveClock = totalFlips > 0 ? 0 : next.halfMoveClock + 1;
    next.lastMove = { fromR, fromC, toR, toC, color };
    next.lastFlips = { ganh, vay };

    const key = positionKey(next.board, next.turn, next.forcedTarget);
    next.posCounts[key] = (next.posCounts[key] || 0) + 1;

    // Check win/draw
    const status = getStatus(next);
    if (status.over) {
      next.winner = status.winner;
      next.drawReason = status.drawReason;
    }

    return next;
  }

  // ---- Fast unchecked apply for AI search ----
  function applyMoveFast(state, move) {
    const { fromR, fromC, toR, toC } = move;
    const board = cloneBoard(state.board);
    const color = state.turn;
    const enemy = opp(color);

    board[fromR][fromC] = null;
    board[toR][toC] = color;

    const ganh = findGanhFlips(board, toR, toC, color);
    for (let i = 0; i < ganh.length; i++) {
      board[ganh[i].r][ganh[i].c] = color;
    }

    const vay = findVayFlips(board, color);
    for (let i = 0; i < vay.length; i++) {
      board[vay[i].r][vay[i].c] = color;
    }

    const totalFlips = ganh.length + vay.length;
    let forcedTarget = null;
    if (state.openRule && totalFlips === 0) {
      if (checkOpenTrap(board, fromR, fromC, color)) {
        forcedTarget = { r: fromR, c: fromC };
      }
    }

    const next = {
      board,
      turn: enemy,
      openRule: state.openRule,
      forcedTarget,
      halfMoveClock: totalFlips > 0 ? 0 : state.halfMoveClock + 1,
      posCounts: null,
      winner: null,
      drawReason: null,
      lastFlips: { ganh, vay }
    };

    const counts = countPieces(board);
    if (counts[enemy] === 0) {
      next.winner = color;
    } else if (next.halfMoveClock >= 80) {
      next.winner = 'draw';
    }
    return next;
  }

  function evaluate(state, rootColor) {
    const enemy = opp(rootColor);
    if (state.winner !== null) {
      if (state.winner === rootColor) return 10000;
      if (state.winner === enemy) return -10000;
      return 0;
    }

    const board = state.board;
    let myCount = 0;
    let oppCount = 0;
    let posScore = 0;
    let myMob = 0;
    let oppMob = 0;

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const v = board[r][c];
        if (!v) continue;
        const nb = NEIGHBORS[r * SIZE + c];
        let emp = 0;
        for (let k = 0; k < nb.length; k++) {
          if (board[nb[k].r][nb[k].c] === null) emp++;
        }
        if (v === rootColor) {
          myCount++;
          posScore += POS_WEIGHT[r][c];
          myMob += emp;
        } else {
          oppCount++;
          posScore -= POS_WEIGHT[r][c];
          oppMob += emp;
        }
      }
    }

    if (myCount === 0) return -10000;
    if (oppCount === 0) return 10000;

    let score = (myCount - oppCount) * 120 + posScore * 1.4 + (myMob - oppMob) * 2.2;

    if (state.forcedTarget) {
      // Slightly favor forcing the opponent into a trap
      score += state.turn === enemy ? 26 : -26;
    }

    return score;
  }

  function getBestMove(state, difficulty = 'medium') {
    const moves = getLegalMoves(state, state.turn);
    if (moves.length === 0) return null;
    if (moves.length === 1) return moves[0];

    const rootColor = state.turn;
    const depth = difficulty === 'easy' ? 1 : difficulty === 'hard' ? 4 : 3;
    const noise = difficulty === 'easy' ? 55 : difficulty === 'hard' ? 0 : 4;
    const maxNodes = difficulty === 'hard' ? 18000 : 8000;
    let nodes = 0;

    function orderMoves(st, list) {
      const scored = new Array(list.length);
      for (let i = 0; i < list.length; i++) {
        const m = list[i];
        const next = applyMoveFast(st, m);
        const flips = next.lastFlips.ganh.length + next.lastFlips.vay.length;
        const trap = next.forcedTarget ? 12 : 0;
        const hub = POS_WEIGHT[m.toR][m.toC] * 0.4;
        scored[i] = { move: m, next, key: flips * 100 + trap + hub };
      }
      scored.sort((a, b) => b.key - a.key);
      return scored;
    }

    function alphabeta(st, d, alpha, beta) {
      nodes++;
      if (d <= 0 || st.winner !== null || nodes >= maxNodes) {
        return evaluate(st, rootColor);
      }
      const legal = getLegalMoves(st, st.turn);
      if (legal.length === 0) {
        return st.turn === rootColor ? -10000 - d : 10000 + d;
      }

      const isMax = st.turn === rootColor;
      const ordered = d >= 2 ? orderMoves(st, legal) : null;

      if (isMax) {
        let best = -Infinity;
        for (let i = 0; i < legal.length; i++) {
          const child = ordered ? ordered[i].next : applyMoveFast(st, legal[i]);
          const val = alphabeta(child, d - 1, alpha, beta);
          if (val > best) best = val;
          if (val > alpha) alpha = val;
          if (beta <= alpha) break;
        }
        return best;
      } else {
        let best = Infinity;
        for (let i = 0; i < legal.length; i++) {
          const child = ordered ? ordered[i].next : applyMoveFast(st, legal[i]);
          const val = alphabeta(child, d - 1, alpha, beta);
          if (val < best) best = val;
          if (val < beta) beta = val;
          if (beta <= alpha) break;
        }
        return best;
      }
    }

    const rootOrdered = orderMoves(state, moves);
    let bestScore = -Infinity;
    let bestMove = rootOrdered[0].move;
    let alpha = -Infinity;
    const beta = Infinity;

    for (let i = 0; i < rootOrdered.length; i++) {
      const entry = rootOrdered[i];
      let val = alphabeta(entry.next, depth - 1, alpha, beta);
      if (noise > 0) val += (Math.random() - 0.5) * noise;
      if (val > bestScore) {
        bestScore = val;
        bestMove = entry.move;
      }
      if (val > alpha && noise === 0) alpha = val;
    }

    return bestMove;
  }

  return {
    SIZE,
    getNeighbors,
    createInitialState,
    cloneState,
    getLegalMoves,
    applyMove,
    countPieces,
    getStatus,
    getBestMove
  };
})();

export const coganhGame = (() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PAD = 38;
  const STEP = 71; // 38 + 4*71 = 322; 322 + 38 = 360
  const VIEW = 360;

  function nodePos(r, c, flipped) {
    const vr = flipped ? 4 - r : r;
    const vc = flipped ? 4 - c : c;
    return { x: PAD + vc * STEP, y: PAD + vr * STEP };
  }

  const iconSvg = `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="4" y="4" width="56" height="56" rx="12" fill="#E9D6B5" stroke="#6E4B2D" stroke-width="2.5"/>
    <path d="M14 14H50M14 32H50M14 50H50M14 14V50M32 14V50M50 14V50" stroke="#5A3E24" stroke-width="1.8" stroke-linecap="round"/>
    <path d="M14 14L50 50M50 14L14 50M32 14L14 32L32 50L50 32Z" stroke="#5A3E24" stroke-width="1.5" stroke-linejoin="round"/>
    <circle cx="14" cy="32" r="7" fill="#1F6B56" stroke="#124336" stroke-width="1.4"/>
    <circle cx="50" cy="32" r="7" fill="#1F6B56" stroke="#124336" stroke-width="1.4"/>
    <circle cx="32" cy="32" r="7.5" fill="#A63A2B" stroke="#6F2218" stroke-width="1.4"/>
    <ellipse cx="30" cy="29.5" rx="2.5" ry="1.4" fill="rgba(255,240,220,0.45)" transform="rotate(-20 30 29.5)"/>
    <circle cx="32" cy="14" r="6" fill="#1F6B56" stroke="#124336" stroke-width="1.2"/>
    <circle cx="32" cy="50" r="6" fill="#A63A2B" stroke="#6F2218" stroke-width="1.2"/>
  </svg>`;

  const rulesHtml = `
    <h4>Mục tiêu</h4>
    <p>Chuyển hóa toàn bộ quân đối phương thành quân mình bằng các nước <strong>Gánh</strong>, <strong>Vây (Chẹt)</strong>, hoặc làm đối phương hết nước đi.</p>
    <h4>Bàn cờ &amp; Di chuyển</h4>
    <ul>
      <li>Bàn <strong>5×5 giao điểm</strong> (16 quân: 8 Đỏ dưới, 8 Xanh trên). <strong>Quân Đỏ đi trước.</strong></li>
      <li>Mỗi lượt trượt 1 quân sang giao điểm trống liền kề theo đường kẻ (chỉ đi chéo tại các nút có đường chéo).</li>
    </ul>
    <h4>Ăn quân (lật màu)</h4>
    <ul>
      <li><strong>Gánh:</strong> Trượt quân vào giữa 2 quân đối thủ thẳng hàng trên một trục hợp lệ — cả 2 quân đó lập tức đổi sang màu của bạn.</li>
      <li><strong>Vây (Chẹt):</strong> Sau khi gánh, nếu một cụm quân đối thủ không còn ô trống liền kề nào (hết khí), cả cụm bị đổi màu.</li>
      <li><strong>Luật Mở:</strong> Nếu nước đi không ăn quân nhưng tạo thế hở giữa 2 quân mình sát quân đối thủ, đối thủ <em>bắt buộc</em> phải trượt quân vào ô đó để gánh (vòng tròn vàng nhấp nháy).</li>
    </ul>
  `;

  const setupOptions = [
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
      label: 'Độ khó máy',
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
        { value: 'b', label: 'Quân Xanh' }
      ]
    },
    {
      key: 'openRule',
      label: 'Luật Mở (bắt buộc gánh)',
      type: 'toggle',
      defaultValue: true
    }
  ];

  function createSvgEl(tag, attrs = {}) {
    const el = document.createElementNS(SVG_NS, tag);
    const keys = Object.keys(attrs);
    for (let i = 0; i < keys.length; i++) {
      el.setAttribute(keys[i], String(attrs[keys[i]]));
    }
    return el;
  }

  function isValidSaved(saved) {
    if (!saved || !saved.state) return false;
    const s = saved.state;
    return (
      Array.isArray(s.board) &&
      s.board.length === CoGanhEngine.SIZE &&
      (s.turn === 'r' || s.turn === 'b')
    );
  }

  function colorName(c) {
    return c === 'r' ? 'Đỏ' : 'Xanh';
  }

  function renderPieceStrip(color, count) {
    const cls = color === 'r' ? 'is-red' : 'is-blue';
    const dots = [];
    const maxDots = Math.min(count, 8);
    for (let i = 0; i < maxDots; i++) {
      dots.push(`<span class="cg-hud-dot ${cls}"></span>`);
    }
    if (count > 8) {
      dots.push(`<span class="cg-hud-more">+${count - 8}</span>`);
    }
    return `<span class="cg-hud-strip">${dots.join('')}</span>`;
  }

  function mount(container, config, api, savedState) {
    const mode = config.mode === 'pvp' ? 'pvp' : 'ai';
    const difficulty = config.difficulty || 'medium';
    const humanColor = config.playerColor === 'b' ? 'b' : 'r';
    const aiColor = humanColor === 'r' ? 'b' : 'r';
    const openRule = config.openRule === false ? false : true;

    let state;
    let history = [];
    if (isValidSaved(savedState)) {
      state = CoGanhEngine.cloneState(savedState.state);
      history = Array.isArray(savedState.history)
        ? savedState.history.map((h) => CoGanhEngine.cloneState(h))
        : [];
    } else {
      state = CoGanhEngine.createInitialState({ openRule });
      history = [];
    }

    // Default orientation puts human color at bottom in AI mode
    let flipped = mode === 'ai' && humanColor === 'b';
    let selected = null; // { r, c }
    let hintMove = null; // { fromR, fromC, toR, toC }
    let flipBurstSet = new Set(); // "r,c" keys just flipped
    let flipBurstTimer = null;
    let aiTimer = null;
    let runToken = 0;
    let aiThinking = false;
    let destroyed = false;
    let gameOverAnnounced = false;

    function cancelAsync() {
      runToken++;
      if (aiTimer !== null) {
        clearTimeout(aiTimer);
        aiTimer = null;
      }
      if (flipBurstTimer !== null) {
        clearTimeout(flipBurstTimer);
        flipBurstTimer = null;
      }
      aiThinking = false;
    }

    // Build DOM
    container.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'game-coganh cg-root';

    const stage = document.createElement('div');
    stage.className = 'cg-stage';

    const boardWrap = document.createElement('div');
    boardWrap.className = 'cg-board-wrap';

    const svg = createSvgEl('svg', {
      viewBox: `0 0 ${VIEW} ${VIEW}`,
      class: 'cg-svg',
      role: 'img',
      'aria-label': 'Bàn Cờ Gánh 5×5'
    });

    // Defs for wood, bamboo, terracotta & jade gradients
    const defs = createSvgEl('defs');
    defs.innerHTML = `
      <linearGradient id="cg-bamboo-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#F2E4C8"/>
        <stop offset="50%" stop-color="#E7D4B1"/>
        <stop offset="100%" stop-color="#D8BF94"/>
      </linearGradient>
      <radialGradient id="cg-piece-r" cx="35%" cy="28%" r="72%">
        <stop offset="0%" stop-color="#E46C5B"/>
        <stop offset="48%" stop-color="#B13A2B"/>
        <stop offset="100%" stop-color="#6F1F15"/>
      </radialGradient>
      <radialGradient id="cg-piece-b" cx="35%" cy="28%" r="72%">
        <stop offset="0%" stop-color="#4EB396"/>
        <stop offset="48%" stop-color="#1F6B56"/>
        <stop offset="100%" stop-color="#0F3E31"/>
      </radialGradient>
      <filter id="cg-shadow" x="-30%" y="-30%" width="160%" height="160%">
        <feDropShadow dx="0" dy="3" stdDeviation="2.6" flood-color="#1F1208" flood-opacity="0.42"/>
      </filter>
    `;
    svg.appendChild(defs);

    // Inner bamboo board rect
    svg.appendChild(
      createSvgEl('rect', {
        x: 12,
        y: 12,
        width: VIEW - 24,
        height: VIEW - 24,
        rx: 14,
        class: 'cg-surface',
        fill: 'url(#cg-bamboo-grad)'
      })
    );

    // Decorative brass corner brackets
    const corners = [
      `M22 44 L22 22 L44 22`,
      `M${VIEW - 44} 22 L${VIEW - 22} 22 L${VIEW - 22} 44`,
      `M22 ${VIEW - 44} L22 ${VIEW - 22} L44 ${VIEW - 22}`,
      `M${VIEW - 44} ${VIEW - 22} L${VIEW - 22} ${VIEW - 22} L${VIEW - 22} ${VIEW - 44}`
    ];
    for (let i = 0; i < corners.length; i++) {
      svg.appendChild(
        createSvgEl('path', {
          d: corners[i],
          class: 'cg-corner-bracket'
        })
      );
    }

    // Layers: lines, last-move trail, forced/legal markers, pieces, hit targets
    const linesLayer = createSvgEl('g', { class: 'cg-lines-layer' });
    const overlayLayer = createSvgEl('g', { class: 'cg-overlay-layer' });
    const piecesLayer = createSvgEl('g', { class: 'cg-pieces-layer' });
    const hitsLayer = createSvgEl('g', { class: 'cg-hits-layer' });

    // Draw unique edges of 5×5 Cờ Gánh graph (symmetric)
    for (let r = 0; r < CoGanhEngine.SIZE; r++) {
      for (let c = 0; c < CoGanhEngine.SIZE; c++) {
        const nb = CoGanhEngine.getNeighbors(r, c);
        const p1 = { x: PAD + c * STEP, y: PAD + r * STEP };
        for (let i = 0; i < nb.length; i++) {
          const n = nb[i];
          if (n.r < r || (n.r === r && n.c < c)) continue;
          const p2 = { x: PAD + n.c * STEP, y: PAD + n.r * STEP };
          const isDiag = n.r !== r && n.c !== c;
          linesLayer.appendChild(
            createSvgEl('line', {
              x1: p1.x,
              y1: p1.y,
              x2: p2.x,
              y2: p2.y,
              class: isDiag ? 'cg-line cg-line-diag' : 'cg-line'
            })
          );
        }
        // Subtle hub dot markers
        if ((r + c) % 2 === 0) {
          linesLayer.appendChild(
            createSvgEl('circle', {
              cx: p1.x,
              cy: p1.y,
              r: 3.4,
              class: 'cg-hub-dot'
            })
          );
        }
      }
    }

    svg.appendChild(linesLayer);
    svg.appendChild(overlayLayer);
    svg.appendChild(piecesLayer);
    svg.appendChild(hitsLayer);

    // Hit targets (large invisible circles >= 48px on mobile for effortless tapping)
    const hitEls = [];
    for (let r = 0; r < CoGanhEngine.SIZE; r++) {
      for (let c = 0; c < CoGanhEngine.SIZE; c++) {
        const hit = createSvgEl('circle', {
          cx: 0,
          cy: 0,
          r: 30,
          class: 'cg-hit',
          'data-r': String(r),
          'data-c': String(c),
          tabindex: '0',
          role: 'button',
          'aria-label': `Giao điểm ${r + 1},${c + 1}`
        });
        hitsLayer.appendChild(hit);
        hitEls.push({ el: hit, r, c });
      }
    }

    boardWrap.appendChild(svg);

    // Subtle compact info chip below board
    const rulePill = document.createElement('div');
    rulePill.className = 'cg-rule-pill';
    rulePill.textContent = state.openRule
      ? 'Luật Mở đang bật · Chạm quân để trượt'
      : 'Luật Mở tắt · Chạm quân để trượt';

    stage.appendChild(boardWrap);
    stage.appendChild(rulePill);
    root.appendChild(stage);
    container.appendChild(root);

    function syncHitPositions() {
      for (let i = 0; i < hitEls.length; i++) {
        const item = hitEls[i];
        const pos = nodePos(item.r, item.c, flipped);
        item.el.setAttribute('cx', String(pos.x));
        item.el.setAttribute('cy', String(pos.y));
      }
    }

    function isHumanTurn() {
      if (state.winner !== null || aiThinking) return false;
      if (mode === 'pvp') return true;
      return state.turn === humanColor;
    }

    function diffLabel() {
      if (difficulty === 'easy') return 'Dễ';
      if (difficulty === 'hard') return 'Khó';
      return 'Trung bình';
    }

    function persist() {
      if (state.winner !== null) {
        api.saveState(null);
      } else {
        api.saveState({
          state: CoGanhEngine.cloneState(state),
          history: history.slice(-30).map((h) => CoGanhEngine.cloneState(h))
        });
      }
    }

    function renderBoard() {
      syncHitPositions();
      overlayLayer.innerHTML = '';
      piecesLayer.innerHTML = '';

      const canAct = isHumanTurn();
      const legal = canAct ? CoGanhEngine.getLegalMoves(state, state.turn) : [];

      // Destinations for selected piece
      const destSet = new Set();
      if (selected) {
        for (let i = 0; i < legal.length; i++) {
          const m = legal[i];
          if (m.fromR === selected.r && m.fromC === selected.c) {
            destSet.add(`${m.toR},${m.toC}`);
          }
        }
      }

      // Movable pieces set (to highlight when forcedTarget is active)
      const movableSet = new Set();
      for (let i = 0; i < legal.length; i++) {
        movableSet.add(`${legal[i].fromR},${legal[i].fromC}`);
      }

      // Last move line trail
      if (state.lastMove) {
        const a = nodePos(state.lastMove.fromR, state.lastMove.fromC, flipped);
        const b = nodePos(state.lastMove.toR, state.lastMove.toC, flipped);
        overlayLayer.appendChild(
          createSvgEl('line', {
            x1: a.x,
            y1: a.y,
            x2: b.x,
            y2: b.y,
            class: 'cg-last-trail'
          })
        );
        overlayLayer.appendChild(
          createSvgEl('circle', {
            cx: a.x,
            cy: a.y,
            r: 5.5,
            class: 'cg-last-origin'
          })
        );
      }

      // Hint line arrow
      if (hintMove && canAct) {
        const a = nodePos(hintMove.fromR, hintMove.fromC, flipped);
        const b = nodePos(hintMove.toR, hintMove.toC, flipped);
        overlayLayer.appendChild(
          createSvgEl('line', {
            x1: a.x,
            y1: a.y,
            x2: b.x,
            y2: b.y,
            class: 'cg-hint-line'
          })
        );
        overlayLayer.appendChild(
          createSvgEl('circle', {
            cx: b.x,
            cy: b.y,
            r: 14,
            class: 'cg-hint-ring'
          })
        );
      }

      // Forced target pulsing brass ring (Luật Mở)
      if (state.forcedTarget && state.winner === null) {
        const fp = nodePos(state.forcedTarget.r, state.forcedTarget.c, flipped);
        overlayLayer.appendChild(
          createSvgEl('circle', {
            cx: fp.x,
            cy: fp.y,
            r: 18,
            class: 'cg-forced-ring'
          })
        );
        const txt = createSvgEl('text', {
          x: fp.x,
          y: fp.y + 4,
          class: 'cg-forced-label'
        });
        txt.textContent = 'Mở';
        overlayLayer.appendChild(txt);
      }

      // Legal destination dots for currently selected piece
      destSet.forEach((key) => {
        const parts = key.split(',');
        const tr = Number(parts[0]);
        const tc = Number(parts[1]);
        const tp = nodePos(tr, tc, flipped);
        overlayLayer.appendChild(
          createSvgEl('circle', {
            cx: tp.x,
            cy: tp.y,
            r: 11,
            class: 'cg-legal-dot'
          })
        );
      });

      // Pieces
      for (let r = 0; r < CoGanhEngine.SIZE; r++) {
        for (let c = 0; c < CoGanhEngine.SIZE; c++) {
          const v = state.board[r][c];
          if (!v) continue;
          const pos = nodePos(r, c, flipped);
          const key = `${r},${c}`;
          const isSel = selected && selected.r === r && selected.c === c;
          const isHintSrc =
            hintMove && canAct && hintMove.fromR === r && hintMove.fromC === c;
          const isLastDst =
            state.lastMove &&
            state.lastMove.toR === r &&
            state.lastMove.toC === c;
          const isForcedMover =
            Boolean(state.forcedTarget) && canAct && movableSet.has(key);
          const isBurst = flipBurstSet.has(key);

          const g = createSvgEl('g', {
            class: `cg-piece ${v === 'r' ? 'is-red' : 'is-blue'}${
              isSel ? ' is-selected' : ''
            }${isBurst ? ' is-burst' : ''}`,
            transform: `translate(${pos.x}, ${pos.y})`
          });

          if (isSel) {
            g.appendChild(
              createSvgEl('circle', {
                cx: 0,
                cy: 0,
                r: 23.5,
                class: 'cg-select-ring'
              })
            );
          } else if (isHintSrc) {
            g.appendChild(
              createSvgEl('circle', {
                cx: 0,
                cy: 0,
                r: 23,
                class: 'cg-hint-ring'
              })
            );
          } else if (isForcedMover) {
            g.appendChild(
              createSvgEl('circle', {
                cx: 0,
                cy: 0,
                r: 22.5,
                class: 'cg-forced-mover-ring'
              })
            );
          }

          if (isBurst) {
            g.appendChild(
              createSvgEl('circle', {
                cx: 0,
                cy: 0,
                r: 22,
                class: 'cg-burst-halo'
              })
            );
          }

          g.appendChild(
            createSvgEl('circle', {
              cx: 0,
              cy: 0,
              r: 18.5,
              fill: v === 'r' ? 'url(#cg-piece-r)' : 'url(#cg-piece-b)',
              class: 'cg-piece-body',
              filter: 'url(#cg-shadow)'
            })
          );

          g.appendChild(
            createSvgEl('circle', {
              cx: 0,
              cy: 0,
              r: 13.5,
              class: 'cg-piece-inner'
            })
          );

          g.appendChild(
            createSvgEl('ellipse', {
              cx: -5.2,
              cy: -6.5,
              rx: 6.2,
              ry: 3.1,
              transform: 'rotate(-24 -5.2 -6.5)',
              class: 'cg-piece-gloss'
            })
          );

          if (isLastDst) {
            g.appendChild(
              createSvgEl('circle', {
                cx: 0,
                cy: 0,
                r: 3.4,
                class: 'cg-last-dot'
              })
            );
          }

          piecesLayer.appendChild(g);
        }
      }

      // Rule pill message
      if (state.forcedTarget && state.winner === null) {
        rulePill.textContent = 'Luật Mở — Bắt buộc gánh vào vòng vàng!';
        rulePill.classList.add('is-alert');
      } else {
        rulePill.textContent = state.openRule
          ? `Luật Mở bật · Nước ${state.halfMoveClock}/80 không ăn`
          : `Luật Mở tắt · Nước ${state.halfMoveClock}/80 không ăn`;
        rulePill.classList.remove('is-alert');
      }
    }

    function updateHud() {
      const counts = CoGanhEngine.countPieces(state.board);
      const topColor = flipped ? 'r' : 'b';
      const botColor = flipped ? 'b' : 'r';

      function playerMeta(color) {
        const isAi = mode === 'ai' && color === aiColor;
        const name = isAi
          ? `Máy (${diffLabel()})`
          : mode === 'ai'
          ? `Bạn (${colorName(color)})`
          : `Quân ${colorName(color)}`;
        const avatar = isAi ? 'M' : color === 'r' ? 'Đ' : 'X';
        return {
          name,
          avatar,
          color: color === 'r' ? '#A63A2B' : '#1F6B56',
          score: counts[color],
          active: state.winner === null && state.turn === color,
          thinking: isAi && aiThinking,
          capturedHtml: renderPieceStrip(color, counts[color])
        };
      }

      let statusText = '';
      if (state.winner === 'draw') {
        statusText =
          state.drawReason === 'repetition'
            ? 'Hòa do lặp thế cờ 3 lần!'
            : 'Hòa sau 80 nước không ăn quân!';
      } else if (state.winner === 'r' || state.winner === 'b') {
        if (mode === 'ai') {
          statusText =
            state.winner === humanColor
              ? `Bạn (${colorName(humanColor)}) thắng!`
              : `Máy (${colorName(aiColor)}) thắng!`;
        } else {
          statusText = `Quân ${colorName(state.winner)} chiến thắng!`;
        }
      } else if (state.forcedTarget) {
        statusText = `Luật Mở: ${colorName(state.turn)} bắt buộc gánh!`;
      } else if (aiThinking) {
        statusText = `Máy (${diffLabel()}) đang suy nghĩ...`;
      } else {
        statusText =
          mode === 'ai'
            ? state.turn === humanColor
              ? `Lượt của bạn (${colorName(humanColor)})`
              : `Lượt của Máy (${colorName(aiColor)})`
            : `Lượt Quân ${colorName(state.turn)}`;
      }

      api.updateHud({
        topPlayer: playerMeta(topColor),
        bottomPlayer: playerMeta(botColor),
        statusText,
        canUndo: history.length > 0 && !aiThinking,
        canHint: isHumanTurn(),
        canFlip: true
      });
    }

    function maybeFinishGame() {
      if (state.winner === null || gameOverAnnounced) return;
      gameOverAnnounced = true;
      api.saveState(null);
      api.playSound('win');
      api.vibrate([20, 40, 30]);

      const counts = CoGanhEngine.countPieces(state.board);
      let result = 'draw';
      let title = 'Ván cờ hòa';
      let subtitle = `Tỉ số quân: Đỏ ${counts.r} – Xanh ${counts.b}`;

      if (state.winner === 'draw') {
        subtitle =
          state.drawReason === 'repetition'
            ? 'Lặp thế cờ 3 lần liên tiếp'
            : 'Đạt 80 nước liên tiếp không ăn quân';
      } else if (mode === 'ai') {
        if (state.winner === humanColor) {
          result = 'win';
          title = 'Bạn đã thắng!';
          subtitle = `Chiến thắng bằng quân ${colorName(humanColor)} (${counts[humanColor]} – ${counts[aiColor]})`;
        } else {
          result = 'loss';
          title = 'Máy đã thắng';
          subtitle = `Quân ${colorName(aiColor)} chiến thắng (${counts[aiColor]} – ${counts[humanColor]})`;
        }
      } else {
        result = 'pvp';
        title = `Quân ${colorName(state.winner)} thắng!`;
        subtitle = `Đỏ ${counts.r} – Xanh ${counts.b}`;
      }

      const summary = `Tổng ${state.moveCount} nước đi · ${state.openRule ? 'Có Luật Mở' : 'Không Luật Mở'}`;
      api.onGameOver({ result, title, subtitle, summary });
    }

    function commitMove(move) {
      let next;
      try {
        next = CoGanhEngine.applyMove(state, move);
      } catch {
        api.playSound('invalid');
        return;
      }

      history.push(CoGanhEngine.cloneState(state));
      state = next;
      selected = null;
      hintMove = null;

      const ganhCount = state.lastFlips.ganh.length;
      const vayCount = state.lastFlips.vay.length;
      const totalFlips = ganhCount + vayCount;

      if (flipBurstTimer !== null) {
        clearTimeout(flipBurstTimer);
        flipBurstTimer = null;
      }
      flipBurstSet = new Set();
      if (totalFlips > 0) {
        for (let i = 0; i < ganhCount; i++) {
          const p = state.lastFlips.ganh[i];
          flipBurstSet.add(`${p.r},${p.c}`);
        }
        for (let i = 0; i < vayCount; i++) {
          const p = state.lastFlips.vay[i];
          flipBurstSet.add(`${p.r},${p.c}`);
        }
        flipBurstTimer = setTimeout(() => {
          flipBurstTimer = null;
          flipBurstSet = new Set();
          if (!destroyed) renderBoard();
        }, 420);

        api.playSound('capture');
        api.vibrate(totalFlips >= 3 ? [18, 28, 18] : 14);
        if (ganhCount > 0 && vayCount > 0) {
          api.showToast(`Gánh ${ganhCount} & Vây ${vayCount} quân!`);
        } else if (ganhCount > 0) {
          api.showToast(`Gánh ${ganhCount} quân!`);
        } else {
          api.showToast(`Vây ${vayCount} quân!`);
        }
      } else if (state.forcedTarget && state.winner === null) {
        api.playSound('check');
        api.vibrate(14);
        api.showToast('Luật Mở — Bắt buộc gánh!');
      } else {
        api.playSound('woodTap');
        api.vibrate(8);
      }

      persist();
      updateHud();
      renderBoard();

      if (state.winner !== null) {
        maybeFinishGame();
      } else {
        maybeScheduleAi();
      }
    }

    function maybeScheduleAi() {
      if (
        destroyed ||
        mode !== 'ai' ||
        state.winner !== null ||
        state.turn !== aiColor
      ) {
        return;
      }
      const myToken = runToken;
      aiThinking = true;
      updateHud();
      renderBoard();

      aiTimer = setTimeout(() => {
        aiTimer = null;
        if (destroyed || myToken !== runToken) return;
        const best = CoGanhEngine.getBestMove(state, difficulty);
        aiThinking = false;
        if (!best) {
          updateHud();
          renderBoard();
          return;
        }
        commitMove(best);
      }, difficulty === 'easy' ? 240 : 320);
    }

    function onNodeTap(r, c) {
      if (!isHumanTurn()) return;
      const cell = state.board[r][c];
      const legal = CoGanhEngine.getLegalMoves(state, state.turn);

      if (cell === state.turn) {
        const hasMove = legal.some((m) => m.fromR === r && m.fromC === c);
        if (!hasMove) {
          api.playSound('invalid');
          if (state.forcedTarget) {
            api.showToast('Luật Mở: hãy chọn quân kề vòng vàng để gánh!');
          }
          return;
        }
        if (selected && selected.r === r && selected.c === c) {
          selected = null;
        } else {
          selected = { r, c };
          api.playSound('woodTap');
          api.vibrate(6);
        }
        renderBoard();
        return;
      }

      if (selected && cell === null) {
        const match = legal.find(
          (m) =>
            m.fromR === selected.r &&
            m.fromC === selected.c &&
            m.toR === r &&
            m.toC === c
        );
        if (match) {
          commitMove(match);
        } else {
          api.playSound('invalid');
          if (state.forcedTarget) {
            api.showToast('Luật Mở: phải trượt vào ô vòng vàng!');
          }
        }
      }
    }

    function onHitsClick(e) {
      const target = e.target.closest('.cg-hit');
      if (!target) return;
      const r = Number(target.getAttribute('data-r'));
      const c = Number(target.getAttribute('data-c'));
      if (Number.isNaN(r) || Number.isNaN(c)) return;
      onNodeTap(r, c);
    }

    function onHitsKeydown(e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const target = e.target.closest('.cg-hit');
      if (!target) return;
      e.preventDefault();
      const r = Number(target.getAttribute('data-r'));
      const c = Number(target.getAttribute('data-c'));
      if (!Number.isNaN(r) && !Number.isNaN(c)) onNodeTap(r, c);
    }

    hitsLayer.addEventListener('click', onHitsClick);
    hitsLayer.addEventListener('keydown', onHitsKeydown);

    // Initial render
    updateHud();
    renderBoard();
    persist();
    if (state.winner !== null) {
      maybeFinishGame();
    } else {
      maybeScheduleAi();
    }

    return {
      undo() {
        if (history.length === 0) return;
        cancelAsync();
        gameOverAnnounced = false;
        selected = null;
        hintMove = null;
        flipBurstSet = new Set();

        if (mode === 'ai') {
          let popped = history.pop();
          if (popped && popped.turn === aiColor && history.length > 0) {
            popped = history.pop();
          }
          if (popped) state = popped;
        } else {
          state = history.pop();
        }

        api.playSound('flip');
        persist();
        updateHud();
        renderBoard();
      },
      hint() {
        if (!isHumanTurn()) return;
        const best = CoGanhEngine.getBestMove(state, 'hard');
        if (!best) return;
        hintMove = best;
        selected = { r: best.fromR, c: best.fromC };
        api.playSound('woodTap');
        api.showToast('Đã đánh dấu nước đi gợi ý');
        renderBoard();
      },
      flip() {
        flipped = !flipped;
        api.playSound('flip');
        updateHud();
        renderBoard();
      },
      restart() {
        cancelAsync();
        gameOverAnnounced = false;
        state = CoGanhEngine.createInitialState({ openRule });
        history = [];
        selected = null;
        hintMove = null;
        flipBurstSet = new Set();
        api.saveState(null);
        persist();
        updateHud();
        renderBoard();
        maybeScheduleAi();
      },
      destroy() {
        destroyed = true;
        cancelAsync();
        hitsLayer.removeEventListener('click', onHitsClick);
        hitsLayer.removeEventListener('keydown', onHitsKeydown);
        container.innerHTML = '';
      }
    };
  }

  return {
    id: 'coganh',
    name: 'Cờ Gánh',
    subtitle: 'Gánh, chẹt, vây quân xứ Quảng',
    category: 'folk',
    categories: ['folk', 'strategy'],
    playersLabel: '1–2 người',
    durationLabel: '5–15 phút',
    accentColor: '#A63A2B',
    iconSvg,
    rulesHtml,
    setupOptions,
    mount
  };
})();

export const ReversiEngine = (() => {
  const SIZE = 8;
  const DIRS = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1],           [0, 1],
    [1, -1],  [1, 0],  [1, 1]
  ];

  // Classic Othello positional weights
  const WEIGHTS = [
    [100, -12,  10,   6,   6,  10, -12, 100],
    [-12, -25,  -2,  -2,  -2,  -2, -25, -12],
    [ 10,  -2,   4,   2,   2,   4,  -2,  10],
    [  6,  -2,   2,   1,   1,   2,  -2,   6],
    [  6,  -2,   2,   1,   1,   2,  -2,   6],
    [ 10,  -2,   4,   2,   2,   4,  -2,  10],
    [-12, -25,  -2,  -2,  -2,  -2, -25, -12],
    [100, -12,  10,   6,   6,  10, -12, 100]
  ];

  const CORNER_ADJ = [
    { cr: 0, cc: 0, adj: [[0, 1], [1, 0], [1, 1]] },
    { cr: 0, cc: 7, adj: [[0, 6], [1, 7], [1, 6]] },
    { cr: 7, cc: 0, adj: [[7, 1], [6, 0], [6, 1]] },
    { cr: 7, cc: 7, adj: [[7, 6], [6, 7], [6, 6]] }
  ];

  function inBounds(r, c) {
    return r >= 0 && r < SIZE && c >= 0 && c < SIZE;
  }

  function opp(color) {
    return color === 'B' ? 'W' : 'B';
  }

  function cloneBoard(board) {
    const out = new Array(SIZE);
    for (let r = 0; r < SIZE; r++) {
      out[r] = board[r].slice();
    }
    return out;
  }

  function getScores(board) {
    let B = 0;
    let W = 0;
    let empty = 0;
    for (let r = 0; r < SIZE; r++) {
      const row = board[r];
      for (let c = 0; c < SIZE; c++) {
        const v = row[c];
        if (v === 'B') B++;
        else if (v === 'W') W++;
        else empty++;
      }
    }
    return { B, W, empty };
  }

  function createInitialState() {
    const board = new Array(SIZE);
    for (let r = 0; r < SIZE; r++) {
      board[r] = new Array(SIZE).fill(null);
    }
    board[3][3] = 'W';
    board[3][4] = 'B';
    board[4][3] = 'B';
    board[4][4] = 'W';
    return {
      size: SIZE,
      board,
      turn: 'B',
      lastMove: null,
      passed: false,
      passedColor: null,
      winner: null,
      scores: { B: 2, W: 2, empty: 60 },
      moveCount: 0
    };
  }

  function getFlips(board, r, c, color) {
    if (!inBounds(r, c) || board[r][c] !== null) return [];
    const enemy = opp(color);
    const allFlips = [];

    for (let i = 0; i < DIRS.length; i++) {
      const dr = DIRS[i][0];
      const dc = DIRS[i][1];
      let cr = r + dr;
      let cc = c + dc;
      const line = [];

      while (inBounds(cr, cc) && board[cr][cc] === enemy) {
        line.push({ r: cr, c: cc });
        cr += dr;
        cc += dc;
      }

      if (line.length > 0 && inBounds(cr, cc) && board[cr][cc] === color) {
        for (let k = 0; k < line.length; k++) {
          allFlips.push(line[k]);
        }
      }
    }

    return allFlips;
  }

  function getLegalMoves(board, color) {
    const moves = [];
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (board[r][c] !== null) continue;
        const flips = getFlips(board, r, c, color);
        if (flips.length > 0) {
          moves.push({ r, c, flips });
        }
      }
    }
    return moves;
  }

  function determineWinner(scores) {
    if (scores.B > scores.W) return 'B';
    if (scores.W > scores.B) return 'W';
    return 'draw';
  }

  function applyMove(state, r, c) {
    if (!state || state.winner) return null;
    const color = state.turn;
    const flips = getFlips(state.board, r, c, color);
    if (flips.length === 0) return null;

    const nextBoard = cloneBoard(state.board);
    nextBoard[r][c] = color;
    for (let i = 0; i < flips.length; i++) {
      nextBoard[flips[i].r][flips[i].c] = color;
    }

    const scores = getScores(nextBoard);
    const enemy = opp(color);
    let nextTurn = enemy;
    let passed = false;
    let passedColor = null;
    let winner = null;

    if (scores.empty === 0) {
      winner = determineWinner(scores);
    } else {
      const enemyMoves = getLegalMoves(nextBoard, enemy);
      if (enemyMoves.length === 0) {
        const myMoves = getLegalMoves(nextBoard, color);
        if (myMoves.length === 0) {
          winner = determineWinner(scores);
        } else {
          nextTurn = color;
          passed = true;
          passedColor = enemy;
        }
      }
    }

    return {
      size: SIZE,
      board: nextBoard,
      turn: nextTurn,
      lastMove: { r, c, color, flips },
      passed,
      passedColor,
      winner,
      scores,
      moveCount: (state.moveCount || 0) + 1
    };
  }

  // Fast board mutation helpers for search
  function applyInPlace(board, r, c, color, flips) {
    board[r][c] = color;
    for (let i = 0; i < flips.length; i++) {
      board[flips[i].r][flips[i].c] = color;
    }
  }

  function undoInPlace(board, r, c, enemy, flips) {
    board[r][c] = null;
    for (let i = 0; i < flips.length; i++) {
      board[flips[i].r][flips[i].c] = enemy;
    }
  }

  function countMobility(board, color) {
    const enemy = opp(color);
    let count = 0;
    for (let r = 0; r < SIZE; r++) {
      const row = board[r];
      for (let c = 0; c < SIZE; c++) {
        if (row[c] !== null) continue;
        let legal = false;
        for (let i = 0; i < DIRS.length; i++) {
          const dr = DIRS[i][0];
          const dc = DIRS[i][1];
          let cr = r + dr;
          let cc = c + dc;
          if (!inBounds(cr, cc) || board[cr][cc] !== enemy) continue;
          cr += dr;
          cc += dc;
          while (inBounds(cr, cc) && board[cr][cc] === enemy) {
            cr += dr;
            cc += dc;
          }
          if (inBounds(cr, cc) && board[cr][cc] === color) {
            legal = true;
            break;
          }
        }
        if (legal) count++;
      }
    }
    return count;
  }

  function evaluateBoard(board, aiColor, exactEndgame) {
    const enemy = opp(aiColor);
    let B = 0;
    let W = 0;
    let empty = 0;
    let posScore = 0;
    let myFrontier = 0;
    let oppFrontier = 0;

    for (let r = 0; r < SIZE; r++) {
      const row = board[r];
      const wRow = WEIGHTS[r];
      for (let c = 0; c < SIZE; c++) {
        const v = row[c];
        if (v === null) {
          empty++;
          continue;
        }
        if (v === 'B') B++;
        else W++;
        if (exactEndgame) continue;

        const w = wRow[c];
        if (v === aiColor) posScore += w;
        else posScore -= w;

        let isFrontier = false;
        for (let d = 0; d < DIRS.length; d++) {
          const nr = r + DIRS[d][0];
          const nc = c + DIRS[d][1];
          if (inBounds(nr, nc) && board[nr][nc] === null) {
            isFrontier = true;
            break;
          }
        }
        if (isFrontier) {
          if (v === aiColor) myFrontier++;
          else oppFrontier++;
        }
      }
    }

    const discDiff = aiColor === 'B' ? B - W : W - B;
    if (exactEndgame || empty === 0) {
      return discDiff * 1000;
    }

    // Corner ownership neutralizes adjacent X/C square danger
    let cornerBonus = 0;
    for (let i = 0; i < CORNER_ADJ.length; i++) {
      const { cr, cc, adj } = CORNER_ADJ[i];
      const owner = board[cr][cc];
      if (owner === null) continue;
      const sign = owner === aiColor ? 1 : -1;
      cornerBonus += sign * 35;
      for (let k = 0; k < adj.length; k++) {
        const [ar, ac] = adj[k];
        if (board[ar][ac] === owner) {
          cornerBonus += sign * (Math.abs(WEIGHTS[ar][ac]) + 10);
        }
      }
    }

    const myMob = countMobility(board, aiColor);
    const oppMob = countMobility(board, enemy);
    let mobScore = 0;
    if (myMob + oppMob > 0) {
      mobScore = ((myMob - oppMob) / (myMob + oppMob)) * 85;
    }

    let frontierScore = 0;
    if (myFrontier + oppFrontier > 0) {
      frontierScore = ((oppFrontier - myFrontier) / (myFrontier + oppFrontier)) * 42;
    }

    const parityWeight = empty < 16 ? 8 : empty < 30 ? 2 : -1;
    return posScore + cornerBonus + mobScore + frontierScore + discDiff * parityWeight;
  }

  function orderMoves(moves) {
    return moves.slice().sort((a, b) => {
      const wa = WEIGHTS[a.r][a.c] + a.flips.length * 0.5;
      const wb = WEIGHTS[b.r][b.c] + b.flips.length * 0.5;
      return wb - wa;
    });
  }

  function negamax(board, depth, alpha, beta, color, aiColor, exactEndgame, passedPrev) {
    const moves = getLegalMoves(board, color);
    const enemy = opp(color);

    if (moves.length === 0) {
      if (passedPrev) {
        const s = getScores(board);
        const diff = color === 'B' ? s.B - s.W : s.W - s.B;
        if (diff > 0) return 100000 + diff;
        if (diff < 0) return -100000 + diff;
        return 0;
      }
      return -negamax(board, depth, -beta, -alpha, enemy, aiColor, exactEndgame, true);
    }

    if (depth === 0) {
      const evalVal = evaluateBoard(board, aiColor, exactEndgame);
      return color === aiColor ? evalVal : -evalVal;
    }

    const ordered = depth >= 2 ? orderMoves(moves) : moves;
    let best = -Infinity;

    for (let i = 0; i < ordered.length; i++) {
      const mv = ordered[i];
      applyInPlace(board, mv.r, mv.c, color, mv.flips);
      const val = -negamax(board, depth - 1, -beta, -alpha, enemy, aiColor, exactEndgame, false);
      undoInPlace(board, mv.r, mv.c, enemy, mv.flips);

      if (val > best) best = val;
      if (best > alpha) alpha = best;
      if (alpha >= beta) break;
    }

    return best;
  }

  function getBestMove(state, difficulty = 'medium') {
    if (!state || state.winner) return null;
    const aiColor = state.turn;
    const board = cloneBoard(state.board);
    const moves = getLegalMoves(board, aiColor);
    if (moves.length === 0) return null;
    if (moves.length === 1) return moves[0];

    const scores = getScores(board);
    const empty = scores.empty;

    if (difficulty === 'easy') {
      const scored = moves.map((mv) => {
        applyInPlace(board, mv.r, mv.c, aiColor, mv.flips);
        const val = evaluateBoard(board, aiColor, false) + (Math.random() - 0.5) * 45;
        undoInPlace(board, mv.r, mv.c, opp(aiColor), mv.flips);
        return { mv, val };
      });
      scored.sort((a, b) => b.val - a.val);
      return scored[0].mv;
    }

    let depth = 3;
    let exactEndgame = false;

    if (difficulty === 'hard') {
      if (empty <= 8) {
        depth = empty;
        exactEndgame = true;
      } else if (empty <= 10) {
        depth = 6;
        exactEndgame = true;
      } else {
        depth = 5;
      }
    } else {
      if (empty <= 6) {
        depth = empty;
        exactEndgame = true;
      } else {
        depth = 3;
      }
    }

    const ordered = orderMoves(moves);
    const enemy = opp(aiColor);
    let bestMove = ordered[0];
    let bestVal = -Infinity;
    let alpha = -Infinity;
    const beta = Infinity;

    for (let i = 0; i < ordered.length; i++) {
      const mv = ordered[i];
      applyInPlace(board, mv.r, mv.c, aiColor, mv.flips);
      const val = -negamax(board, depth - 1, -beta, -alpha, enemy, aiColor, exactEndgame, false);
      undoInPlace(board, mv.r, mv.c, enemy, mv.flips);

      if (val > bestVal) {
        bestVal = val;
        bestMove = mv;
      }
      if (bestVal > alpha) alpha = bestVal;
    }

    return bestMove;
  }

  return {
    SIZE,
    WEIGHTS,
    createInitialState,
    getFlips,
    getLegalMoves,
    getScores,
    applyMove,
    getBestMove
  };
})();

export const reversiGame = (() => {
  const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  const iconSvg = `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="4" y="4" width="56" height="56" rx="12" fill="#4D301D" stroke="#2F1C10" stroke-width="2"/>
    <rect x="9" y="9" width="46" height="46" rx="7" fill="#1F6B56"/>
    <path d="M32 9V55M9 32H55" stroke="#134839" stroke-width="1.5"/>
    <circle cx="21" cy="21" r="8.5" fill="#1C1916" stroke="#3F3933" stroke-width="1.2"/>
    <ellipse cx="18.5" cy="18" rx="3.2" ry="1.8" fill="rgba(255,255,255,0.22)" transform="rotate(-25 18.5 18)"/>
    <circle cx="43" cy="21" r="8.5" fill="#F6EFE2" stroke="#CFC1A8" stroke-width="1.2"/>
    <circle cx="21" cy="43" r="8.5" fill="#F6EFE2" stroke="#CFC1A8" stroke-width="1.2"/>
    <circle cx="43" cy="43" r="8.5" fill="#1C1916" stroke="#3F3933" stroke-width="1.2"/>
    <ellipse cx="40.5" cy="40" rx="3.2" ry="1.8" fill="rgba(255,255,255,0.22)" transform="rotate(-25 40.5 40)"/>
  </svg>`;

  const rulesHtml = `
    <h4>Mục tiêu</h4>
    <p>Khi ván đấu kết thúc, bên nào có <strong>nhiều quân cùng màu hơn</strong> trên bàn cờ 8×8 sẽ chiến thắng.</p>
    <h4>Luật chơi</h4>
    <ul>
      <li><strong>Quân Đen đi trước.</strong> Bắt đầu với 4 quân xen kẽ ở trung tâm.</li>
      <li>Đặt quân vào ô trống sao cho kẹp chặt ít nhất một quân đối thủ theo hàng ngang, dọc hoặc chéo. Toàn bộ quân bị kẹp sẽ <strong>lật sang màu của bạn</strong>.</li>
      <li>Nếu không có nước đi hợp lệ, bạn bắt buộc <strong>bỏ lượt</strong> cho đối thủ đi tiếp.</li>
      <li>Ván cờ kết thúc khi bàn cờ đầy hoặc cả hai bên đều hết nước đi.</li>
    </ul>
    <h4>Mẹo chiến thuật</h4>
    <ul>
      <li><strong>4 góc bàn cờ</strong> là ô quý nhất vì không bao giờ bị lật lại.</li>
      <li>Hạn chế đi vào ô sát góc sớm kẻo tạo cơ hội cho đối thủ chiếm góc.</li>
    </ul>
  `;

  const setupOptions = [
    {
      key: 'mode',
      label: 'Chế độ chơi',
      type: 'segmented',
      defaultValue: 'ai',
      options: [
        { value: 'ai', label: 'Đấu máy' },
        { value: 'pvp', label: '2 người' }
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
        { value: 'medium', label: 'Vừa' },
        { value: 'hard', label: 'Khó' }
      ]
    },
    {
      key: 'playerColor',
      label: 'Bạn cầm quân',
      type: 'segmented',
      defaultValue: 'B',
      showWhen: { key: 'mode', value: 'ai' },
      options: [
        { value: 'B', label: 'Quân Đen' },
        { value: 'W', label: 'Quân Trắng' }
      ]
    },
    {
      key: 'showFlipCount',
      label: 'Hiện số quân lật',
      type: 'toggle',
      defaultValue: true
    }
  ];

  function cloneState(s) {
    return {
      size: ReversiEngine.SIZE,
      board: s.board.map((row) => row.slice()),
      turn: s.turn,
      lastMove: s.lastMove
        ? {
            r: s.lastMove.r,
            c: s.lastMove.c,
            color: s.lastMove.color,
            flips: Array.isArray(s.lastMove.flips)
              ? s.lastMove.flips.map((p) => ({ r: p.r, c: p.c }))
              : []
          }
        : null,
      passed: Boolean(s.passed),
      passedColor: s.passedColor || null,
      winner: s.winner || null,
      scores: ReversiEngine.getScores(s.board),
      moveCount: typeof s.moveCount === 'number' ? s.moveCount : 0
    };
  }

  function isValidSavedState(saved) {
    return (
      saved &&
      saved.state &&
      Array.isArray(saved.state.board) &&
      saved.state.board.length === ReversiEngine.SIZE &&
      (saved.state.turn === 'B' || saved.state.turn === 'W')
    );
  }

  function isValidSavedPlain(saved) {
    return (
      saved &&
      Array.isArray(saved.board) &&
      saved.board.length === ReversiEngine.SIZE &&
      (saved.turn === 'B' || saved.turn === 'W')
    );
  }

  function mount(container, config, api, savedState) {
    const mode = config.mode === 'pvp' ? 'pvp' : 'ai';
    const difficulty = config.difficulty || 'medium';
    const humanColor = config.playerColor === 'W' ? 'W' : 'B';
    const aiColor = humanColor === 'B' ? 'W' : 'B';
    const showFlipCount = config.showFlipCount !== false;

    let state;
    let history = [];

    if (isValidSavedState(savedState)) {
      state = cloneState(savedState.state);
      history = Array.isArray(savedState.history)
        ? savedState.history.map(cloneState)
        : [];
    } else if (isValidSavedPlain(savedState)) {
      state = cloneState(savedState);
      history = [];
    } else {
      state = ReversiEngine.createInitialState();
      history = [];
    }

    let hintMove = null;
    let aiTimer = null;
    let gameOverTimer = null;
    let runToken = 0;
    let destroyed = false;
    let aiThinking = false;
    let lastGameOverAnnounced = false;

    // Build DOM
    container.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'game-reversi';

    const frame = document.createElement('div');
    frame.className = 'reversi-frame';

    const topCoords = document.createElement('div');
    topCoords.className = 'reversi-coords-x';
    for (let c = 0; c < ReversiEngine.SIZE; c++) {
      const span = document.createElement('span');
      span.textContent = FILES[c];
      topCoords.appendChild(span);
    }

    const leftCoords = document.createElement('div');
    leftCoords.className = 'reversi-coords-y';
    for (let r = 0; r < ReversiEngine.SIZE; r++) {
      const span = document.createElement('span');
      span.textContent = String(r + 1);
      leftCoords.appendChild(span);
    }

    const grid = document.createElement('div');
    grid.className = 'reversi-grid';
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Bàn cờ Lật 8×8');

    const cells = new Array(ReversiEngine.SIZE * ReversiEngine.SIZE);
    const discEls = new Array(ReversiEngine.SIZE * ReversiEngine.SIZE);
    const legalEls = new Array(ReversiEngine.SIZE * ReversiEngine.SIZE);

    for (let r = 0; r < ReversiEngine.SIZE; r++) {
      for (let c = 0; c < ReversiEngine.SIZE; c++) {
        const idx = r * ReversiEngine.SIZE + c;
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'reversi-cell';
        cell.dataset.r = String(r);
        cell.dataset.c = String(c);
        cell.setAttribute('aria-label', `Ô ${FILES[c]}${r + 1}`);

        const slot = document.createElement('div');
        slot.className = 'reversi-disc-slot';

        const disc = document.createElement('div');
        disc.className = 'reversi-disc is-empty';

        const faceB = document.createElement('span');
        faceB.className = 'reversi-face reversi-face-b';
        const faceW = document.createElement('span');
        faceW.className = 'reversi-face reversi-face-w';

        disc.appendChild(faceB);
        disc.appendChild(faceW);
        slot.appendChild(disc);

        const legal = document.createElement('span');
        legal.className = 'reversi-legal';
        legal.setAttribute('aria-hidden', 'true');

        cell.appendChild(slot);
        cell.appendChild(legal);
        grid.appendChild(cell);

        cells[idx] = cell;
        discEls[idx] = disc;
        legalEls[idx] = legal;
      }
    }

    // Star dots overlay (positions 2,2 / 2,6 / 6,2 / 6,6 in 8×8 grid)
    const stars = [
      [25, 25],
      [75, 25],
      [25, 75],
      [75, 75]
    ];
    for (let i = 0; i < stars.length; i++) {
      const dot = document.createElement('span');
      dot.className = 'reversi-star-dot';
      dot.style.left = `${stars[i][0]}%`;
      dot.style.top = `${stars[i][1]}%`;
      dot.setAttribute('aria-hidden', 'true');
      grid.appendChild(dot);
    }

    frame.appendChild(topCoords);
    frame.appendChild(leftCoords);
    frame.appendChild(grid);
    root.appendChild(frame);
    container.appendChild(root);

    function cancelTimers() {
      runToken++;
      if (aiTimer !== null) {
        clearTimeout(aiTimer);
        aiTimer = null;
      }
      if (gameOverTimer !== null) {
        clearTimeout(gameOverTimer);
        gameOverTimer = null;
      }
      aiThinking = false;
    }

    function isHumanTurn() {
      if (state.winner) return false;
      if (mode === 'pvp') return true;
      return state.turn === humanColor;
    }

    function diffLabel() {
      if (difficulty === 'easy') return 'Dễ';
      if (difficulty === 'hard') return 'Khó';
      return 'Vừa';
    }

    function colorLabel(c) {
      return c === 'B' ? 'Đen' : 'Trắng';
    }

    function persistState() {
      if (state.winner) {
        api.saveState(null);
      } else {
        api.saveState({
          state: cloneState(state),
          history: history.slice(-32).map(cloneState)
        });
      }
    }

    function updateHud() {
      const scores = ReversiEngine.getScores(state.board);
      const topColor = mode === 'ai' ? aiColor : 'W';
      const bottomColor = mode === 'ai' ? humanColor : 'B';

      const topName =
        mode === 'ai' ? `Máy (${diffLabel()})` : 'Quân Trắng';
      const bottomName = mode === 'ai' ? 'Bạn' : 'Quân Đen';

      let statusText = '';
      if (state.winner === 'draw') {
        statusText = `Hòa cờ (${scores.B} – ${scores.W})!`;
      } else if (state.winner) {
        if (mode === 'ai') {
          statusText =
            state.winner === humanColor
              ? `Bạn thắng (${scores[humanColor]} – ${scores[aiColor]})!`
              : `Máy thắng (${scores[aiColor]} – ${scores[humanColor]})!`;
        } else {
          statusText = `Quân ${colorLabel(state.winner)} thắng (${scores.B} – ${scores.W})!`;
        }
      } else if (aiThinking) {
        statusText = 'Máy đang suy nghĩ…';
      } else if (mode === 'ai') {
        statusText =
          state.turn === humanColor
            ? `Lượt của bạn (${colorLabel(humanColor)})`
            : `Lượt của máy (${colorLabel(aiColor)})`;
      } else {
        statusText = `Lượt quân ${colorLabel(state.turn)}`;
      }

      const canUndo =
        history.length > 0 &&
        !state.winner &&
        !aiThinking &&
        (mode === 'pvp' || history.some((h) => h.turn === humanColor));

      api.updateHud({
        topPlayer: {
          name: topName,
          avatar: topColor === 'B' ? '●' : '○',
          color: topColor === 'B' ? '#2B241E' : '#8C7A65',
          score: `${scores[topColor]} quân`,
          active: !state.winner && state.turn === topColor,
          thinking: aiThinking && state.turn === topColor
        },
        bottomPlayer: {
          name: bottomName,
          avatar: bottomColor === 'B' ? '●' : '○',
          color: bottomColor === 'B' ? '#2B241E' : '#8C7A65',
          score: `${scores[bottomColor]} quân`,
          active: !state.winner && state.turn === bottomColor,
          thinking: false
        },
        statusText,
        canUndo,
        canHint: Boolean(!state.winner && isHumanTurn() && !aiThinking),
        canFlip: false
      });
    }

    function renderBoard(animateFlips) {
      const legalMoves =
        !state.winner && isHumanTurn() && !aiThinking
          ? ReversiEngine.getLegalMoves(state.board, state.turn)
          : [];
      const legalMap = new Map();
      for (let i = 0; i < legalMoves.length; i++) {
        const mv = legalMoves[i];
        legalMap.set(mv.r * ReversiEngine.SIZE + mv.c, mv.flips.length);
      }

      const flipDelayMap = new Map();
      if (animateFlips && state.lastMove && Array.isArray(state.lastMove.flips)) {
        const sortedFlips = state.lastMove.flips.slice().sort((a, b) => {
          const da = Math.hypot(a.r - state.lastMove.r, a.c - state.lastMove.c);
          const db = Math.hypot(b.r - state.lastMove.r, b.c - state.lastMove.c);
          return da - db;
        });
        for (let i = 0; i < sortedFlips.length; i++) {
          flipDelayMap.set(
            sortedFlips[i].r * ReversiEngine.SIZE + sortedFlips[i].c,
            Math.min(i * 45, 320)
          );
        }
      }

      for (let r = 0; r < ReversiEngine.SIZE; r++) {
        for (let c = 0; c < ReversiEngine.SIZE; c++) {
          const idx = r * ReversiEngine.SIZE + c;
          const cell = cells[idx];
          const disc = discEls[idx];
          const legal = legalEls[idx];
          const val = state.board[r][c];
          const isLast =
            state.lastMove && state.lastMove.r === r && state.lastMove.c === c;
          const isHint = hintMove && hintMove.r === r && hintMove.c === c;
          const flipCount = legalMap.get(idx) || 0;

          cell.classList.toggle('is-last', Boolean(isLast));
          cell.classList.toggle('is-hint', Boolean(isHint));
          cell.classList.toggle('is-legal', flipCount > 0);

          if (val === null) {
            disc.className = 'reversi-disc is-empty';
            disc.style.transitionDelay = '0ms';
          } else {
            const wasEmpty = disc.classList.contains('is-empty');
            disc.classList.remove('is-empty');
            disc.classList.toggle('is-white', val === 'W');
            disc.classList.toggle('is-black', val === 'B');

            if (animateFlips && isLast && wasEmpty) {
              disc.classList.add('is-new');
              disc.style.transitionDelay = '0ms';
            } else {
              disc.classList.remove('is-new');
              const delay = flipDelayMap.get(idx);
              disc.style.transitionDelay = delay !== undefined ? `${delay}ms` : '0ms';
            }
          }

          if (flipCount > 0) {
            legal.classList.add('is-visible');
            legal.classList.toggle('for-white', state.turn === 'W');
            legal.classList.toggle('for-black', state.turn === 'B');
            legal.textContent = showFlipCount ? `+${flipCount}` : '';
          } else {
            legal.classList.remove('is-visible', 'for-white', 'for-black');
            legal.textContent = '';
          }
        }
      }
    }

    function render(animateFlips = false) {
      renderBoard(animateFlips);
      updateHud();
    }

    function announceGameOver() {
      if (lastGameOverAnnounced || !state.winner) return;
      lastGameOverAnnounced = true;
      api.saveState(null);
      api.playSound('win');
      api.vibrate([25, 45, 25]);

      const scores = ReversiEngine.getScores(state.board);
      const winResult = (() => {
        if (state.winner === 'draw') return 'draw';
        if (mode === 'pvp') return 'pvp';
        return state.winner === humanColor ? 'win' : 'loss';
      })();

      const title =
        state.winner === 'draw'
          ? 'Hòa cờ!'
          : mode === 'ai'
            ? state.winner === humanColor
              ? 'Bạn chiến thắng!'
              : 'Máy chiến thắng!'
            : `Quân ${colorLabel(state.winner)} thắng!`;

      const subtitle = `Tỉ số cuối cùng: Đen ${scores.B} – ${scores.W} Trắng`;

      gameOverTimer = setTimeout(() => {
        if (destroyed) return;
        api.onGameOver({
          result: winResult,
          title,
          subtitle,
          summary: `Sau ${state.moveCount} nước đi`
        });
      }, 750);
    }

    function commitMove(r, c) {
      const prev = cloneState(state);
      const next = ReversiEngine.applyMove(state, r, c);
      if (!next) {
        api.playSound('invalid');
        api.vibrate(16);
        return false;
      }

      history.push(prev);
      state = next;
      hintMove = null;

      api.playSound(next.lastMove.flips.length >= 3 ? 'capture' : 'flip');
      api.vibrate(next.lastMove.flips.length >= 4 ? [12, 24, 12] : 10);

      persistState();
      render(true);

      if (state.winner) {
        announceGameOver();
      } else {
        if (state.passed && state.passedColor) {
          api.showToast('Không có nước đi, bỏ lượt!');
        }
        maybeScheduleAi();
      }
      return true;
    }

    function maybeScheduleAi() {
      if (destroyed || state.winner || mode !== 'ai' || state.turn !== aiColor) {
        return;
      }
      const token = ++runToken;
      aiThinking = true;
      render(false);

      const delay = difficulty === 'hard' ? 380 : state.passed ? 520 : 300;
      aiTimer = setTimeout(() => {
        aiTimer = null;
        if (destroyed || token !== runToken || state.winner || state.turn !== aiColor) return;
        const mv = ReversiEngine.getBestMove(state, difficulty);
        aiThinking = false;
        if (!mv) {
          render(false);
          return;
        }
        commitMove(mv.r, mv.c);
      }, delay);
    }

    function onGridClick(e) {
      const cell = e.target.closest('.reversi-cell');
      if (!cell || destroyed) return;
      if (state.winner || !isHumanTurn() || aiThinking) {
        if (!state.winner && aiThinking) {
          api.showToast('Đợi máy lật quân xong nhé!');
        }
        return;
      }
      const r = Number(cell.dataset.r);
      const c = Number(cell.dataset.c);
      commitMove(r, c);
    }

    grid.addEventListener('click', onGridClick);

    function undo() {
      if (destroyed || history.length === 0 || state.winner) return;
      cancelTimers();
      hintMove = null;

      if (mode === 'pvp') {
        state = history.pop();
      } else {
        // Pop back to the last snapshot where it was the human's turn
        let restored = null;
        while (history.length > 0) {
          const snap = history.pop();
          if (snap.turn === humanColor) {
            restored = snap;
            break;
          }
        }
        if (!restored) {
          api.showToast('Không thể đi lại thêm!');
          render(false);
          return;
        }
        state = restored;
      }

      lastGameOverAnnounced = false;
      persistState();
      api.playSound('woodTap');
      render(false);

      if (mode === 'ai' && state.turn === aiColor && !state.winner) {
        maybeScheduleAi();
      }
    }

    function hint() {
      if (destroyed || state.winner || !isHumanTurn() || aiThinking) return;
      const mv = ReversiEngine.getBestMove(state, 'hard');
      if (!mv) return;
      hintMove = mv;
      api.playSound('woodTap');
      api.showToast(`Gợi ý: ${FILES[mv.c]}${mv.r + 1} (lật ${mv.flips.length} quân)`);
      render(false);
    }

    function restart() {
      cancelTimers();
      hintMove = null;
      lastGameOverAnnounced = false;
      history = [];
      state = ReversiEngine.createInitialState();
      api.saveState(null);
      render(false);
      maybeScheduleAi();
    }

    function destroy() {
      destroyed = true;
      cancelTimers();
      grid.removeEventListener('click', onGridClick);
      container.innerHTML = '';
    }

    render(false);
    if (state.winner) {
      announceGameOver();
    } else {
      maybeScheduleAi();
    }

    return { undo, hint, restart, destroy };
  }

  return {
    id: 'reversi',
    name: 'Cờ Lật',
    subtitle: 'Lật cờ chiến thuật 8×8',
    category: 'strategy',
    playersLabel: '1–2 người',
    durationLabel: '8–15 phút',
    accentColor: '#1F6B56',
    iconSvg,
    rulesHtml,
    setupOptions,
    mount
  };
})();

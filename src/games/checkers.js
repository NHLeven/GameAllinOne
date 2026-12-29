/* ==========================================================================
   Cờ Nhảy (English Draughts / Checkers) — Pure Engine + Interactive Game
   Exports: CheckersEngine, checkersGame
   ========================================================================== */

export const CheckersEngine = (() => {
  const SIZE = 8;
  const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];
  const QUIET_HALF_MOVE_LIMIT = 80; // 40 quiet full moves (no capture / no man move)

  function isRed(piece) {
    return piece === 'r' || piece === 'R';
  }

  function isWhite(piece) {
    return piece === 'w' || piece === 'W';
  }

  function isKing(piece) {
    return piece === 'R' || piece === 'W';
  }

  function pieceColor(piece) {
    if (!piece) return null;
    return isRed(piece) ? 'r' : 'w';
  }

  function opponent(color) {
    return color === 'r' ? 'w' : 'r';
  }

  function inBounds(r, c) {
    return r >= 0 && r < SIZE && c >= 0 && c < SIZE;
  }

  function getDirs(piece) {
    if (piece === 'R' || piece === 'W') {
      return [[-1, -1], [-1, 1], [1, -1], [1, 1]];
    }
    if (piece === 'r') {
      return [[-1, -1], [-1, 1]]; // Red moves UP toward row 0
    }
    if (piece === 'w') {
      return [[1, -1], [1, 1]]; // White moves DOWN toward row 7
    }
    return [];
  }

  function createInitialState() {
    const board = Array.from({ length: SIZE }, () => Array(SIZE).fill(null));
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if ((r + c) % 2 !== 1) continue;
        if (r <= 2) board[r][c] = 'w';
        else if (r >= 5) board[r][c] = 'r';
      }
    }
    return {
      board,
      turn: 'r', // Red moves first
      forcedPiece: null, // { r, c } during multi-jump chain
      halfMoveClock: 0,
      lastMove: null,
      captured: { r: 0, w: 0 }, // r: red pieces captured by white; w: white pieces captured by red
      moveCount: 0
    };
  }

  function cloneState(state) {
    return {
      board: state.board.map((row) => row.slice()),
      turn: state.turn,
      forcedPiece: state.forcedPiece ? { r: state.forcedPiece.r, c: state.forcedPiece.c } : null,
      halfMoveClock: state.halfMoveClock || 0,
      lastMove: state.lastMove
        ? {
            from: { r: state.lastMove.from.r, c: state.lastMove.from.c },
            to: { r: state.lastMove.to.r, c: state.lastMove.to.c },
            capture: state.lastMove.capture
              ? { r: state.lastMove.capture.r, c: state.lastMove.capture.c }
              : null,
            promoted: Boolean(state.lastMove.promoted)
          }
        : null,
      captured: {
        r: state.captured?.r || 0,
        w: state.captured?.w || 0
      },
      moveCount: state.moveCount || 0
    };
  }

  function getPieceCaptures(board, r, c) {
    const piece = board[r][c];
    if (!piece) return [];
    const color = pieceColor(piece);
    const enemy = opponent(color);
    const dirs = getDirs(piece);
    const captures = [];

    for (let i = 0; i < dirs.length; i++) {
      const [dr, dc] = dirs[i];
      const mr = r + dr;
      const mc = c + dc;
      const lr = r + dr * 2;
      const lc = c + dc * 2;
      if (!inBounds(lr, lc)) continue;
      const mid = board[mr][mc];
      if (!mid || pieceColor(mid) !== enemy) continue;
      if (board[lr][lc] !== null) continue;
      const promotes = !isKing(piece) && ((color === 'r' && lr === 0) || (color === 'w' && lr === SIZE - 1));
      captures.push({
        from: { r, c },
        to: { r: lr, c: lc },
        capture: { r: mr, c: mc },
        promoted: promotes
      });
    }
    return captures;
  }

  function getPieceQuietMoves(board, r, c) {
    const piece = board[r][c];
    if (!piece) return [];
    const color = pieceColor(piece);
    const dirs = getDirs(piece);
    const moves = [];

    for (let i = 0; i < dirs.length; i++) {
      const [dr, dc] = dirs[i];
      const nr = r + dr;
      const nc = c + dc;
      if (!inBounds(nr, nc) || board[nr][nc] !== null) continue;
      const promotes = !isKing(piece) && ((color === 'r' && nr === 0) || (color === 'w' && nr === SIZE - 1));
      moves.push({
        from: { r, c },
        to: { r: nr, c: nc },
        capture: null,
        promoted: promotes
      });
    }
    return moves;
  }

  function getLegalMoves(state, color) {
    if (!state || !state.board) return [];
    const side = color || state.turn;

    // If locked in a multi-jump chain for the current turn, only that piece can continue jumping.
    if (side === state.turn && state.forcedPiece) {
      const { r, c } = state.forcedPiece;
      const p = state.board[r]?.[c];
      if (!p || pieceColor(p) !== side) return [];
      return getPieceCaptures(state.board, r, c);
    }

    const captures = [];
    const quiet = [];
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const p = state.board[r][c];
        if (!p || pieceColor(p) !== side) continue;
        const pc = getPieceCaptures(state.board, r, c);
        if (pc.length > 0) {
          for (let i = 0; i < pc.length; i++) captures.push(pc[i]);
        } else if (captures.length === 0) {
          const pm = getPieceQuietMoves(state.board, r, c);
          for (let i = 0; i < pm.length; i++) quiet.push(pm[i]);
        }
      }
    }

    // Mandatory capture rule: if any capture exists, quiet moves are illegal
    return captures.length > 0 ? captures : quiet;
  }

  function applyMove(state, move) {
    const next = cloneState(state);
    if (!move) return next;
    const { from, to, capture } = move;
    const piece = next.board[from.r][from.c];
    if (!piece) return next;
    const color = pieceColor(piece);

    next.board[from.r][from.c] = null;
    let placedPiece = piece;
    let promoted = false;

    if (!isKing(piece) && ((color === 'r' && to.r === 0) || (color === 'w' && to.r === SIZE - 1))) {
      placedPiece = color === 'r' ? 'R' : 'W';
      promoted = true;
    }

    next.board[to.r][to.c] = placedPiece;

    if (capture) {
      const victim = next.board[capture.r][capture.c];
      if (victim) {
        const vc = pieceColor(victim);
        next.captured[vc] = (next.captured[vc] || 0) + 1;
      }
      next.board[capture.r][capture.c] = null;
      next.halfMoveClock = 0;
    } else if (!isKing(piece)) {
      next.halfMoveClock = 0;
    } else {
      next.halfMoveClock = (state.halfMoveClock || 0) + 1;
    }

    next.lastMove = {
      from: { r: from.r, c: from.c },
      to: { r: to.r, c: to.c },
      capture: capture ? { r: capture.r, c: capture.c } : null,
      promoted
    };
    next.moveCount = (state.moveCount || 0) + 1;

    // Multi-jump continuation: ONLY after a capture when NOT just promoted (English Draughts)
    if (capture && !promoted) {
      const followUps = getPieceCaptures(next.board, to.r, to.c);
      if (followUps.length > 0) {
        next.forcedPiece = { r: to.r, c: to.c };
        next.turn = color;
        return next;
      }
    }

    next.forcedPiece = null;
    next.turn = opponent(color);
    return next;
  }

  function countPieces(state) {
    let r = 0;
    let w = 0;
    let R = 0;
    let W = 0;
    for (let row = 0; row < SIZE; row++) {
      for (let col = 0; col < SIZE; col++) {
        const p = state.board[row][col];
        if (p === 'r') r++;
        else if (p === 'w') w++;
        else if (p === 'R') R++;
        else if (p === 'W') W++;
      }
    }
    return { r, w, R, W, totalR: r + R, totalW: w + W };
  }

  function getStatus(state) {
    const counts = countPieces(state);
    if (counts.totalR === 0) {
      return { status: 'win', winner: 'w', reason: 'no_pieces' };
    }
    if (counts.totalW === 0) {
      return { status: 'win', winner: 'r', reason: 'no_pieces' };
    }
    const legal = getLegalMoves(state, state.turn);
    if (legal.length === 0) {
      return { status: 'win', winner: opponent(state.turn), reason: 'no_moves' };
    }
    if ((state.halfMoveClock || 0) >= QUIET_HALF_MOVE_LIMIT) {
      return { status: 'draw', winner: null, reason: 'forty_move' };
    }
    return { status: 'ongoing', winner: null, reason: null };
  }

  function evaluate(state, perspective) {
    let score = 0;
    let rCount = 0;
    let wCount = 0;

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const p = state.board[r][c];
        if (!p) continue;
        const centerBonus = r >= 2 && r <= 5 && c >= 2 && c <= 5 ? 10 : 0;
        const innerCenter = r >= 3 && r <= 4 && c >= 2 && c <= 5 ? 8 : 0;
        const edgeBonus = c === 0 || c === 7 ? 5 : 0;

        if (p === 'r') {
          rCount++;
          const adv = (7 - r) * 6;
          const backGuard = r === 7 ? 14 : 0;
          score += 100 + adv + backGuard + centerBonus + innerCenter + edgeBonus;
        } else if (p === 'R') {
          rCount++;
          score += 175 + centerBonus * 1.4 + innerCenter * 1.2;
        } else if (p === 'w') {
          wCount++;
          const adv = r * 6;
          const backGuard = r === 0 ? 14 : 0;
          score -= 100 + adv + backGuard + centerBonus + innerCenter + edgeBonus;
        } else if (p === 'W') {
          wCount++;
          score -= 175 + centerBonus * 1.4 + innerCenter * 1.2;
        }
      }
    }

    if (rCount === 0) return perspective === 'r' ? -100000 : 100000;
    if (wCount === 0) return perspective === 'r' ? 100000 : -100000;

    // Slight mobility bonus
    const curMob = getLegalMoves(state, state.turn).length;
    score += state.turn === 'r' ? curMob * 2 : -curMob * 2;

    return perspective === 'r' ? score : -score;
  }

  function orderMoves(moves) {
    return moves.slice().sort((a, b) => {
      const sa = (a.capture ? 100 : 0) + (a.promoted ? 50 : 0) + (a.to.c >= 2 && a.to.c <= 5 ? 4 : 0);
      const sb = (b.capture ? 100 : 0) + (b.promoted ? 50 : 0) + (b.to.c >= 2 && b.to.c <= 5 ? 4 : 0);
      return sb - sa;
    });
  }

  function alphabeta(state, depth, alpha, beta, perspective, nodeBudget) {
    if (nodeBudget.remaining <= 0) {
      return evaluate(state, perspective);
    }
    nodeBudget.remaining--;

    const status = getStatus(state);
    if (status.status === 'draw') return 0;
    if (status.status === 'win') {
      return status.winner === perspective ? 100000 + depth : -100000 - depth;
    }

    // Do NOT stop searching in the middle of a mandatory multi-jump chain
    if (depth <= 0 && !state.forcedPiece) {
      return evaluate(state, perspective);
    }

    const moves = orderMoves(getLegalMoves(state, state.turn));
    const maximizing = state.turn === perspective;

    if (maximizing) {
      let best = -Infinity;
      for (let i = 0; i < moves.length; i++) {
        const next = applyMove(state, moves[i]);
        const nextDepth = next.forcedPiece ? depth : depth - 1;
        const val = alphabeta(next, nextDepth, alpha, beta, perspective, nodeBudget);
        if (val > best) best = val;
        if (val > alpha) alpha = val;
        if (beta <= alpha) break;
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < moves.length; i++) {
        const next = applyMove(state, moves[i]);
        const nextDepth = next.forcedPiece ? depth : depth - 1;
        const val = alphabeta(next, nextDepth, alpha, beta, perspective, nodeBudget);
        if (val < best) best = val;
        if (val < beta) beta = val;
        if (beta <= alpha) break;
      }
      return best;
    }
  }

  function getBestMove(state, difficulty = 'medium') {
    const moves = getLegalMoves(state, state.turn);
    if (moves.length === 0) return null;
    if (moves.length === 1) return moves[0];

    const perspective = state.turn;
    const depth = difficulty === 'hard' ? 5 : difficulty === 'easy' ? 1 : 3;
    const noiseAmp = difficulty === 'easy' ? 36 : difficulty === 'medium' ? 6 : 0;
    const ordered = orderMoves(moves);
    const nodeBudget = { remaining: difficulty === 'hard' ? 45000 : 18000 };

    let bestMove = ordered[0];
    let bestScore = -Infinity;

    for (let i = 0; i < ordered.length; i++) {
      const m = ordered[i];
      const next = applyMove(state, m);
      const nextDepth = next.forcedPiece ? depth : depth - 1;
      let val = alphabeta(next, nextDepth, -Infinity, Infinity, perspective, nodeBudget);
      if (noiseAmp > 0) {
        val += (Math.random() - 0.5) * noiseAmp;
      }
      if (val > bestScore) {
        bestScore = val;
        bestMove = m;
      }
    }

    return bestMove;
  }

  return {
    SIZE,
    FILES,
    QUIET_HALF_MOVE_LIMIT,
    isRed,
    isWhite,
    isKing,
    pieceColor,
    opponent,
    inBounds,
    createInitialState,
    cloneState,
    getLegalMoves,
    applyMove,
    countPieces,
    getStatus,
    getBestMove
  };
})();

export const checkersGame = (() => {
  const CROWN_SVG = `<svg class="ck-crown" viewBox="0 0 36 28" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
    <path d="M3 22 L6 7 L13.5 14 L18 4 L22.5 14 L30 7 L33 22 Z" fill="#F2C14E" stroke="#7A5212" stroke-width="1.8" stroke-linejoin="round"/>
    <rect x="4" y="22" width="28" height="3.6" rx="1.6" fill="#D99B26" stroke="#7A5212" stroke-width="1.4"/>
    <circle cx="6" cy="6.2" r="2.1" fill="#FFE79B" stroke="#7A5212" stroke-width="1.1"/>
    <circle cx="18" cy="3.6" r="2.3" fill="#FFE79B" stroke="#7A5212" stroke-width="1.1"/>
    <circle cx="30" cy="6.2" r="2.1" fill="#FFE79B" stroke="#7A5212" stroke-width="1.1"/>
  </svg>`;

  function colorLabel(color) {
    return color === 'r' ? 'Quân Đỏ' : 'Quân Trắng';
  }

  return {
    id: 'checkers',
    name: 'Cờ Nhảy',
    subtitle: 'Bắt buộc ăn quân, phong Vua hai chiều',
    category: 'classic',
    playersLabel: '1–2 người',
    durationLabel: '10–20 phút',
    accentColor: '#A63A2B',
    iconSvg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="6" y="6" width="52" height="52" rx="14" fill="#F0E0C2" stroke="#6A4026" stroke-width="2.5"/>
      <rect x="12" y="12" width="20" height="20" rx="2" fill="#7D4F31"/>
      <rect x="32" y="32" width="20" height="20" rx="2" fill="#7D4F31"/>
      <circle cx="22" cy="42" r="10.5" fill="#B43225" stroke="#5C140C" stroke-width="2"/>
      <circle cx="22" cy="42" r="6.2" stroke="#F8CFC8" stroke-width="1.4" stroke-opacity="0.6"/>
      <circle cx="42" cy="22" r="10.5" fill="#FBF6EC" stroke="#9A8463" stroke-width="2"/>
      <path d="M37 25l1.4-6.5L40.5 21 42 17l1.5 4 2.1-2.5L47 25H37z" fill="#D99B26" stroke="#7A5212" stroke-width="1" stroke-linejoin="round"/>
    </svg>`,
    rulesHtml: `
      <h4>Mục tiêu</h4>
      <p>Ăn hết toàn bộ quân cờ của đối thủ hoặc khiến đối phương không còn nước đi hợp lệ.</p>
      <h4>Luật chơi (Cờ Nhảy chuẩn 8×8)</h4>
      <ul>
        <li><strong>Di chuyển:</strong> Quân đi trên các ô tối màu. Quân thường chỉ đi chéo <strong>1 ô về phía trước</strong>; Quân Đỏ đi trước.</li>
        <li><strong>Bắt buộc ăn quân:</strong> Nếu có thể nhảy qua đầu để ăn quân đối thủ, bạn <em>bắt buộc phải ăn</em> (các quân phải ăn sẽ phát sáng viền vàng).</li>
        <li><strong>Ăn liên hoàn:</strong> Sau khi ăn quân, nếu cùng quân đó vẫn ăn được tiếp (và chưa vừa phong Vua), bạn phải nhảy tiếp cho đến hết chuỗi.</li>
        <li><strong>Phong Vua:</strong> Chạm hàng cuối đối diện sẽ phong <strong>Vua</strong> (có vương miện vàng), được đi và ăn chéo cả 4 hướng. Nếu phong Vua giữa chuỗi nhảy thì kết thúc lượt.</li>
        <li><strong>Hòa cờ:</strong> Hòa nếu trải qua 40 nước liên tiếp (80 lượt) không có quân nào bị ăn hoặc không có quân thường di chuyển.</li>
      </ul>
    `,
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
        label: 'Chọn phe',
        type: 'segmented',
        defaultValue: 'r',
        showWhen: { key: 'mode', value: 'ai' },
        options: [
          { value: 'r', label: 'Quân Đỏ' },
          { value: 'w', label: 'Quân Trắng' }
        ]
      }
    ],

    mount(container, config, api, savedState) {
      let destroyed = false;
      let runToken = 0;
      const timers = new Set();

      const mode = config?.mode === 'pvp' ? 'pvp' : 'ai';
      const difficulty = ['easy', 'medium', 'hard'].includes(config?.difficulty) ? config.difficulty : 'medium';
      const playerColor = config?.playerColor === 'w' ? 'w' : 'r';

      let state = savedState && Array.isArray(savedState.board)
        ? CheckersEngine.cloneState(savedState)
        : CheckersEngine.createInitialState();

      let flipped = mode === 'ai' && playerColor === 'w';
      let selected = state.forcedPiece ? { ...state.forcedPiece } : null;
      let hintMove = null;
      let isThinking = false;
      let gameOverNotified = false;
      const undoStack = [];

      // Build DOM
      container.innerHTML = '';
      const root = document.createElement('div');
      root.className = 'game-checkers';

      const frame = document.createElement('div');
      frame.className = 'ck-board-frame';

      const rankCoords = document.createElement('div');
      rankCoords.className = 'ck-rank-coords';

      const grid = document.createElement('div');
      grid.className = 'ck-grid';

      const fileCoords = document.createElement('div');
      fileCoords.className = 'ck-file-coords';

      frame.append(rankCoords, grid, fileCoords);
      root.appendChild(frame);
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

      function isAiTurn() {
        return mode === 'ai' && state.turn !== playerColor;
      }

      function isHumanTurn() {
        return !isAiTurn() && CheckersEngine.getStatus(state).status === 'ongoing';
      }

      function pushUndoSnapshot() {
        // Save start of a full human turn (not mid-chain unless explicitly starting)
        undoStack.push(CheckersEngine.cloneState(state));
        if (undoStack.length > 40) undoStack.shift();
      }

      function persistState() {
        const st = CheckersEngine.getStatus(state);
        if (st.status !== 'ongoing') {
          api.saveState(null);
        } else {
          api.saveState(CheckersEngine.cloneState(state));
        }
      }

      function renderCoords() {
        rankCoords.innerHTML = '';
        fileCoords.innerHTML = '';
        for (let i = 0; i < 8; i++) {
          const r = flipped ? i : 7 - i;
          const spanR = document.createElement('span');
          spanR.textContent = String(r + 1);
          rankCoords.appendChild(spanR);

          const c = flipped ? 7 - i : i;
          const spanF = document.createElement('span');
          spanF.textContent = CheckersEngine.FILES[c];
          fileCoords.appendChild(spanF);
        }
      }

      function getHudCapturedHtml(capturedByColor) {
        const victimColor = CheckersEngine.opponent(capturedByColor);
        const count = state.captured?.[victimColor] || 0;
        if (count === 0) return '';
        const dotColor = victimColor === 'r' ? '#B43225' : '#EFE4CF';
        const border = victimColor === 'r' ? '#7E1E14' : '#9A8463';
        return `<span style="display:inline-flex;align-items:center;gap:4px;font-weight:700;"><span style="width:10px;height:10px;border-radius:50%;background:${dotColor};border:1px solid ${border};display:inline-block;"></span>×${count}</span>`;
      }

      function updateHud() {
        const st = CheckersEngine.getStatus(state);
        const legal = st.status === 'ongoing' ? CheckersEngine.getLegalMoves(state) : [];
        const hasForcedCapture = legal.some((m) => m.capture !== null);
        const counts = CheckersEngine.countPieces(state);

        const bottomColor = flipped ? 'w' : 'r';
        const topColor = CheckersEngine.opponent(bottomColor);

        const nameFor = (col) => {
          if (mode === 'pvp') return colorLabel(col);
          return col === playerColor ? `Bạn (${col === 'r' ? 'Đỏ' : 'Trắng'})` : `Máy (${col === 'r' ? 'Đỏ' : 'Trắng'})`;
        };

        let statusText = '';
        if (st.status === 'win') {
          statusText = `${colorLabel(st.winner)} thắng!`;
        } else if (st.status === 'draw') {
          statusText = 'Hòa cờ (40 nước yên lặng)';
        } else if (isThinking) {
          statusText = 'Máy đang tính nước...';
        } else if (state.forcedPiece) {
          statusText = `${colorLabel(state.turn)} phải ăn liên hoàn!`;
        } else if (hasForcedCapture) {
          statusText = `Bắt buộc ăn quân (${colorLabel(state.turn)})`;
        } else {
          statusText = `Lượt ${colorLabel(state.turn)}`;
        }

        const makePlayer = (col, active) => ({
          name: nameFor(col),
          avatar: col === 'r' ? 'Đ' : 'T',
          color: col === 'r' ? '#B43225' : '#8E7958',
          score: `${col === 'r' ? counts.totalR : counts.totalW} quân`,
          active: st.status === 'ongoing' && active,
          capturedHtml: getHudCapturedHtml(col),
          thinking: isThinking && col === state.turn && mode === 'ai' && col !== playerColor
        });

        api.updateHud({
          topPlayer: makePlayer(topColor, state.turn === topColor),
          bottomPlayer: makePlayer(bottomColor, state.turn === bottomColor),
          statusText,
          canUndo: undoStack.length > 0 && st.status === 'ongoing',
          canHint: isHumanTurn() && !isThinking && legal.length > 0,
          canFlip: true
        });
      }

      function renderBoard() {
        renderCoords();
        const st = CheckersEngine.getStatus(state);
        const legal = st.status === 'ongoing' && isHumanTurn() && !isThinking
          ? CheckersEngine.getLegalMoves(state)
          : [];
        const hasCapture = legal.some((m) => m.capture !== null);

        // Sources that have legal moves (and forced highlights if capture mandatory)
        const forcedSet = new Set();
        if (hasCapture) {
          for (const m of legal) forcedSet.add(`${m.from.r},${m.from.c}`);
        }

        const selectedMoves = selected
          ? legal.filter((m) => m.from.r === selected.r && m.from.c === selected.c)
          : [];
        const targetMap = new Map();
        const victimSet = new Set();
        for (const m of selectedMoves) {
          targetMap.set(`${m.to.r},${m.to.c}`, m);
          if (m.capture) victimSet.add(`${m.capture.r},${m.capture.c}`);
        }

        const last = state.lastMove;
        grid.innerHTML = '';

        for (let vr = 0; vr < 8; vr++) {
          for (let vc = 0; vc < 8; vc++) {
            const r = flipped ? 7 - vr : vr;
            const c = flipped ? 7 - vc : vc;
            const isDark = (r + c) % 2 === 1;
            const piece = state.board[r][c];
            const key = `${r},${c}`;

            const cell = document.createElement('button');
            cell.type = 'button';
            cell.className = `ck-cell ${isDark ? 'is-dark' : 'is-light'}`;
            cell.setAttribute('data-r', String(r));
            cell.setAttribute('data-c', String(c));
            cell.setAttribute('aria-label', `${CheckersEngine.FILES[c]}${8 - r}`);

            if (last && last.from.r === r && last.from.c === c) cell.classList.add('is-last-from');
            if (last && last.to.r === r && last.to.c === c) {
              cell.classList.add('is-last-to', 'is-just-moved');
            }
            if (selected && selected.r === r && selected.c === c) cell.classList.add('is-selected');
            if (forcedSet.has(key)) cell.classList.add('is-forced');
            if (victimSet.has(key)) cell.classList.add('is-victim');
            if (
              hintMove &&
              ((hintMove.from.r === r && hintMove.from.c === c) || (hintMove.to.r === r && hintMove.to.c === c))
            ) {
              cell.classList.add('is-hint');
            }

            if (isDark && (targetMap.has(key) || (piece && CheckersEngine.pieceColor(piece) === state.turn && isHumanTurn() && !isThinking))) {
              cell.classList.add('is-playable');
            }

            if (piece) {
              const disc = document.createElement('span');
              disc.className = `ck-piece ${CheckersEngine.isRed(piece) ? 'is-red' : 'is-white'}`;
              if (CheckersEngine.isKing(piece)) {
                disc.innerHTML = CROWN_SVG;
              }
              cell.appendChild(disc);
            }

            if (targetMap.has(key)) {
              const m = targetMap.get(key);
              const dot = document.createElement('span');
              dot.className = `ck-dot${m.capture ? ' is-capture' : ''}`;
              cell.appendChild(dot);
            }

            grid.appendChild(cell);
          }
        }
      }

      function renderAll() {
        renderBoard();
        updateHud();
      }

      function handleGameOverIfNeeded() {
        const st = CheckersEngine.getStatus(state);
        if (st.status === 'ongoing' || gameOverNotified) return st.status !== 'ongoing';
        gameOverNotified = true;
        isThinking = false;
        api.saveState(null);

        const counts = CheckersEngine.countPieces(state);
        const summary = `Còn lại: Đỏ ${counts.totalR} • Trắng ${counts.totalW}`;

        if (st.status === 'draw') {
          api.playSound('flip');
          api.onGameOver({
            result: 'draw',
            title: 'Hòa cờ!',
            subtitle: '40 nước liên tiếp không ăn quân hoặc đẩy quân thường',
            summary
          });
          return true;
        }

        const winName = colorLabel(st.winner);
        const reasonText = st.reason === 'no_moves' ? 'Đối thủ hết nước đi' : 'Đã ăn hết quân đối thủ';
        let result = 'pvp';
        let title = `${winName} chiến thắng!`;
        if (mode === 'ai') {
          if (st.winner === playerColor) {
            result = 'win';
            title = 'Chiến thắng!';
            api.playSound('win');
            api.vibrate([25, 45, 25]);
          } else {
            result = 'loss';
            title = 'Thua cuộc!';
            api.playSound('invalid');
            api.vibrate([40, 30, 40]);
          }
        } else {
          api.playSound('win');
          api.vibrate([25, 45, 25]);
        }

        api.onGameOver({ result, title, subtitle: reasonText, summary });
        return true;
      }

      function executeMove(move, fromHuman) {
        if (destroyed || !move) return;
        const wasForcedBefore = Boolean(state.forcedPiece);
        if (fromHuman && !wasForcedBefore) {
          pushUndoSnapshot();
        } else if (!fromHuman && mode === 'pvp') {
          pushUndoSnapshot();
        }

        hintMove = null;
        state = CheckersEngine.applyMove(state, move);

        if (move.capture) {
          api.playSound('capture');
          api.vibrate([18, 28, 18]);
        } else if (state.lastMove?.promoted) {
          api.playSound('check');
          api.vibrate(20);
        } else {
          api.playSound('woodTap');
          api.vibrate(10);
        }

        if (state.lastMove?.promoted) {
          api.showToast(`${colorLabel(CheckersEngine.pieceColor(state.board[move.to.r][move.to.c]))} phong Vua!`);
        }

        // Auto-lock selection during multi-jump chain
        if (state.forcedPiece && isHumanTurn()) {
          selected = { ...state.forcedPiece };
          api.showToast('Ăn liên hoàn! Nhảy tiếp bằng quân đang chọn');
        } else {
          selected = null;
        }

        persistState();
        renderAll();

        if (handleGameOverIfNeeded()) return;

        if (isAiTurn()) {
          triggerAiMove();
        }
      }

      function triggerAiMove() {
        if (destroyed || !isAiTurn()) return;
        const st = CheckersEngine.getStatus(state);
        if (st.status !== 'ongoing') return;
        isThinking = true;
        updateHud();

        const delay = state.forcedPiece ? 340 : 300;
        schedule(() => {
          const move = CheckersEngine.getBestMove(state, difficulty);
          isThinking = false;
          if (!move) {
            handleGameOverIfNeeded();
            return;
          }
          executeMove(move, false);
        }, delay);
      }

      function onCellClick(e) {
        if (!isHumanTurn() || isThinking) return;
        const btn = e.target.closest?.('.ck-cell');
        if (!btn) return;
        const r = Number(btn.getAttribute('data-r'));
        const c = Number(btn.getAttribute('data-c'));
        if ((r + c) % 2 !== 1) return;

        const legal = CheckersEngine.getLegalMoves(state);
        const hasCapture = legal.some((m) => m.capture !== null);

        // First: check if clicking a legal destination for the currently selected piece
        if (selected) {
          const move = legal.find(
            (m) => m.from.r === selected.r && m.from.c === selected.c && m.to.r === r && m.to.c === c
          );
          if (move) {
            executeMove(move, true);
            return;
          }
        }

        // Locked in multi-jump: cannot switch to another piece
        if (state.forcedPiece) {
          selected = { ...state.forcedPiece };
          api.showToast('Phải nhảy tiếp bằng quân đang sáng vàng');
          api.playSound('invalid');
          api.vibrate(10);
          renderBoard();
          return;
        }

        const clickedPiece = state.board[r][c];
        if (clickedPiece && CheckersEngine.pieceColor(clickedPiece) === state.turn) {
          const movesFromHere = legal.filter((m) => m.from.r === r && m.from.c === c);
          if (movesFromHere.length === 0) {
            api.playSound('invalid');
            api.vibrate(10);
            if (hasCapture) {
              api.showToast('Bắt buộc phải ăn quân đang phát sáng vàng!');
            }
            return;
          }
          selected = { r, c };
          hintMove = null;
          api.playSound('woodTap');
          renderBoard();
          return;
        }

        if (selected) {
          selected = null;
          renderBoard();
        }
      }

      grid.addEventListener('click', onCellClick);

      renderAll();
      if (!handleGameOverIfNeeded() && isAiTurn()) {
        triggerAiMove();
      }

      return {
        undo() {
          if (undoStack.length === 0 || CheckersEngine.getStatus(state).status !== 'ongoing') return;
          clearTimers();
          isThinking = false;
          hintMove = null;
          gameOverNotified = false;
          state = undoStack.pop();
          selected = state.forcedPiece ? { ...state.forcedPiece } : null;
          persistState();
          renderAll();
          api.playSound('flip');
        },
        hint() {
          if (!isHumanTurn() || isThinking) return;
          const legal = CheckersEngine.getLegalMoves(state);
          if (legal.length === 0) return;
          const best = CheckersEngine.getBestMove(state, 'medium');
          if (best) {
            hintMove = best;
            selected = { r: best.from.r, c: best.from.c };
            api.showToast('Đã gợi ý nước đi tốt nhất');
            renderBoard();
          }
        },
        flip() {
          flipped = !flipped;
          renderBoard();
          updateHud();
          api.playSound('flip');
        },
        restart() {
          clearTimers();
          isThinking = false;
          hintMove = null;
          gameOverNotified = false;
          undoStack.length = 0;
          state = CheckersEngine.createInitialState();
          selected = null;
          api.saveState(null);
          renderAll();
          if (isAiTurn()) triggerAiMove();
        },
        destroy() {
          destroyed = true;
          clearTimers();
          grid.removeEventListener('click', onCellClick);
          container.innerHTML = '';
        }
      };
    }
  };
})();

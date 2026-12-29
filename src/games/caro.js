export const CaroEngine = (() => {
  const SIZE = 15;
  const DIRS = [
    [0, 1],
    [1, 0],
    [1, 1],
    [1, -1]
  ];

  function inBounds(r, c) {
    return r >= 0 && r < SIZE && c >= 0 && c < SIZE;
  }

  function opp(mark) {
    return mark === 'X' ? 'O' : 'X';
  }

  function isEmptyCell(val) {
    return val === null || val === undefined || val === '';
  }

  function cloneBoard(board) {
    const out = new Array(SIZE);
    for (let r = 0; r < SIZE; r++) {
      out[r] = board[r].slice();
    }
    return out;
  }

  function createEmptyBoard() {
    const board = new Array(SIZE);
    for (let r = 0; r < SIZE; r++) {
      board[r] = new Array(SIZE).fill(null);
    }
    return board;
  }

  function countPieces(board) {
    let n = 0;
    for (let r = 0; r < SIZE; r++) {
      const row = board[r];
      for (let c = 0; c < SIZE; c++) {
        if (!isEmptyCell(row[c])) n++;
      }
    }
    return n;
  }

  function createInitialState(options = {}) {
    const blockTwoEnds =
      options && options.blockTwoEnds !== undefined
        ? Boolean(options.blockTwoEnds)
        : true;
    return {
      size: SIZE,
      board: createEmptyBoard(),
      turn: 'X',
      moves: [],
      lastMove: null,
      winner: null,
      winLine: null,
      blockTwoEnds,
      moveCount: 0
    };
  }

  function checkLineAt(board, r, c, dr, dc, blockTwoEnds) {
    const mark = board[r][c];
    if (isEmptyCell(mark)) return null;
    const enemy = opp(mark);

    let sr = r;
    let sc = c;
    while (inBounds(sr - dr, sc - dc) && board[sr - dr][sc - dc] === mark) {
      sr -= dr;
      sc -= dc;
    }

    const line = [];
    let cr = sr;
    let cc = sc;
    while (inBounds(cr, cc) && board[cr][cc] === mark) {
      line.push({ r: cr, c: cc });
      cr += dr;
      cc += dc;
    }

    if (line.length < 5) return null;

    if (blockTwoEnds) {
      const br = sr - dr;
      const bc = sc - dc;
      const blockedBefore = inBounds(br, bc) && board[br][bc] === enemy;
      const blockedAfter = inBounds(cr, cc) && board[cr][cc] === enemy;
      if (blockedBefore && blockedAfter) return null;
    }

    return { winner: mark, winLine: line };
  }

  function checkWinner(board, lastR, lastC, blockTwoEnds = true) {
    const usePoint =
      typeof lastR === 'number' &&
      typeof lastC === 'number' &&
      inBounds(lastR, lastC) &&
      !isEmptyCell(board[lastR][lastC]);

    if (usePoint) {
      for (let i = 0; i < DIRS.length; i++) {
        const res = checkLineAt(
          board,
          lastR,
          lastC,
          DIRS[i][0],
          DIRS[i][1],
          blockTwoEnds
        );
        if (res) return res;
      }
      if (countPieces(board) >= SIZE * SIZE) {
        return { winner: 'draw', winLine: null };
      }
      return null;
    }

    let filled = 0;
    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        const m = board[r][c];
        if (isEmptyCell(m)) continue;
        filled++;
        for (let i = 0; i < DIRS.length; i++) {
          const dr = DIRS[i][0];
          const dc = DIRS[i][1];
          const pr = r - dr;
          const pc = c - dc;
          if (inBounds(pr, pc) && board[pr][pc] === m) continue;
          const res = checkLineAt(board, r, c, dr, dc, blockTwoEnds);
          if (res) return res;
        }
      }
    }

    if (filled >= SIZE * SIZE) {
      return { winner: 'draw', winLine: null };
    }
    return null;
  }

  function isValidMove(state, r, c) {
    if (!state || state.winner) return false;
    if (!inBounds(r, c)) return false;
    return isEmptyCell(state.board[r][c]);
  }

  function applyMove(state, r, c) {
    if (!isValidMove(state, r, c)) return null;
    const mark = state.turn;
    const nextBoard = cloneBoard(state.board);
    nextBoard[r][c] = mark;
    const nextMoves = state.moves.concat({ r, c, mark });
    const nextMoveCount = (state.moveCount || 0) + 1;

    const winRes = checkWinner(nextBoard, r, c, state.blockTwoEnds);
    let winner = null;
    let winLine = null;
    let nextTurn = opp(mark);

    if (winRes) {
      winner = winRes.winner;
      winLine = winRes.winLine;
      nextTurn = mark;
    } else if (nextMoveCount >= SIZE * SIZE) {
      winner = 'draw';
      winLine = null;
      nextTurn = mark;
    }

    return {
      size: SIZE,
      board: nextBoard,
      turn: nextTurn,
      moves: nextMoves,
      lastMove: { r, c },
      winner,
      winLine,
      blockTwoEnds: state.blockTwoEnds,
      moveCount: nextMoveCount
    };
  }

  function getCandidates(board, radius = 2) {
    const seen = new Uint8Array(SIZE * SIZE);
    const out = [];
    let hasPiece = false;

    for (let r = 0; r < SIZE; r++) {
      const row = board[r];
      for (let c = 0; c < SIZE; c++) {
        if (isEmptyCell(row[c])) continue;
        hasPiece = true;
        const r0 = Math.max(0, r - radius);
        const r1 = Math.min(SIZE - 1, r + radius);
        const c0 = Math.max(0, c - radius);
        const c1 = Math.min(SIZE - 1, c + radius);
        for (let nr = r0; nr <= r1; nr++) {
          const base = nr * SIZE;
          for (let nc = c0; nc <= c1; nc++) {
            const idx = base + nc;
            if (!seen[idx] && isEmptyCell(board[nr][nc])) {
              seen[idx] = 1;
              out.push({ r: nr, c: nc });
            }
          }
        }
      }
    }

    if (!hasPiece) {
      return [{ r: 7, c: 7 }];
    }
    return out;
  }

  // Evaluate a single direction around placed mark at (r, c).
  // Board already has board[r][c] === mark when called.
  function evalAxisPattern(board, r, c, dr, dc, mark, blockTwoEnds) {
    const enemy = opp(mark);

    // First check contiguous run & actual winning condition
    let sr = r;
    let sc = c;
    while (inBounds(sr - dr, sc - dc) && board[sr - dr][sc - dc] === mark) {
      sr -= dr;
      sc -= dc;
    }
    let er = r;
    let ec = c;
    while (inBounds(er + dr, ec + dc) && board[er + dr][ec + dc] === mark) {
      er += dr;
      ec += dc;
    }

    const span = Math.max(Math.abs(er - sr), Math.abs(ec - sc)) + 1;
    const beforeIn = inBounds(sr - dr, sc - dc);
    const afterIn = inBounds(er + dr, ec + dc);
    const beforeCell = beforeIn ? board[sr - dr][sc - dc] : null;
    const afterCell = afterIn ? board[er + dr][ec + dc] : null;

    const oppBlockBefore = beforeIn && beforeCell === enemy;
    const oppBlockAfter = afterIn && afterCell === enemy;
    const openBefore = beforeIn && isEmptyCell(beforeCell);
    const openAfter = afterIn && isEmptyCell(afterCell);

    if (span >= 5) {
      if (blockTwoEnds && oppBlockBefore && oppBlockAfter) {
        return { kind: 'blocked5', score: 0 };
      }
      return { kind: 'win', score: 10000000 };
    }

    // Count contiguous reachable space (non-enemy cells) around run
    let spaceBack = 0;
    let tr = sr - dr;
    let tc = sc - dc;
    while (inBounds(tr, tc) && board[tr][tc] !== enemy && spaceBack < 5) {
      spaceBack++;
      tr -= dr;
      tc -= dc;
    }
    let spaceFwd = 0;
    tr = er + dr;
    tc = ec + dc;
    while (inBounds(tr, tc) && board[tr][tc] !== enemy && spaceFwd < 5) {
      spaceFwd++;
      tr += dr;
      tc += dc;
    }
    if (span + spaceBack + spaceFwd < 5) {
      return { kind: 'dead', score: 0 };
    }

    // Check immediate 4s (one move away from a legal winning 5)
    let winThreats = 0;
    if (span === 4) {
      if (openBefore) {
        const b2r = sr - 2 * dr;
        const b2c = sc - 2 * dc;
        const b2Opp = inBounds(b2r, b2c) && board[b2r][b2c] === enemy;
        if (!(blockTwoEnds && b2Opp && oppBlockAfter)) winThreats++;
      }
      if (openAfter) {
        const a2r = er + 2 * dr;
        const a2c = ec + 2 * dc;
        const a2Opp = inBounds(a2r, a2c) && board[a2r][a2c] === enemy;
        if (!(blockTwoEnds && oppBlockBefore && a2Opp)) winThreats++;
      }
      if (winThreats >= 2) return { kind: 'open4', score: 180000 };
      if (winThreats === 1) return { kind: 'closed4', score: 24000 };
      return { kind: 'dead', score: 0 };
    }

    // Check gapped 4s: 4 marks + 1 empty within any 5-window passing through (r, c)
    // and check gapped 3s: 3 marks + 2 empties with room for 5
    let hasGapped4 = false;
    let open3Hit = false;
    let closed3Hit = false;
    let open2Hit = false;

    for (let offset = -4; offset <= 0; offset++) {
      const wr = r + offset * dr;
      const wc = c + offset * dc;
      const wrEnd = wr + 4 * dr;
      const wcEnd = wc + 4 * dc;
      if (!inBounds(wr, wc) || !inBounds(wrEnd, wcEnd)) continue;

      let marks = 0;
      let empties = 0;
      let enemyCount = 0;
      let emptyR = -1;
      let emptyC = -1;

      for (let k = 0; k < 5; k++) {
        const qr = wr + k * dr;
        const qc = wc + k * dc;
        const val = board[qr][qc];
        if (val === mark) marks++;
        else if (isEmptyCell(val)) {
          empties++;
          emptyR = qr;
          emptyC = qc;
        } else {
          enemyCount++;
        }
      }

      if (enemyCount > 0) continue;

      if (marks === 4 && empties === 1) {
        // Verify placing at (emptyR, emptyC) yields a valid win under blockTwoEnds
        if (blockTwoEnds) {
          const prevR = wr - dr;
          const prevC = wc - dc;
          const nextR = wrEnd + dr;
          const nextC = wcEnd + dc;
          const prevIsOpp = inBounds(prevR, prevC) && board[prevR][prevC] === enemy;
          const nextIsOpp = inBounds(nextR, nextC) && board[nextR][nextC] === enemy;
          if (prevIsOpp && nextIsOpp && emptyR !== wr && emptyR !== wrEnd) {
            continue;
          }
          if (prevIsOpp && nextIsOpp) {
            continue;
          }
        }
        hasGapped4 = true;
      } else if (marks === 3 && empties === 2) {
        const prevR = wr - dr;
        const prevC = wc - dc;
        const nextR = wrEnd + dr;
        const nextC = wcEnd + dc;
        const prevOpen = inBounds(prevR, prevC) && isEmptyCell(board[prevR][prevC]);
        const nextOpen = inBounds(nextR, nextC) && isEmptyCell(board[nextR][nextC]);
        const prevOpp = inBounds(prevR, prevC) && board[prevR][prevC] === enemy;
        const nextOpp = inBounds(nextR, nextC) && board[nextR][nextC] === enemy;

        const wStartEmpty = isEmptyCell(board[wr][wc]);
        const wEndEmpty = isEmptyCell(board[wrEnd][wcEnd]);

        if (wStartEmpty && wEndEmpty && (prevOpen || nextOpen) && !(blockTwoEnds && prevOpp && nextOpp)) {
          open3Hit = true;
        } else if (span === 3 && openBefore && openAfter) {
          if (blockTwoEnds && oppBlockBefore && oppBlockAfter) {
            // impossible here since openBefore && openAfter
          } else {
            open3Hit = true;
          }
        } else {
          if (!(blockTwoEnds && prevOpp && nextOpp)) {
            closed3Hit = true;
          }
        }
      } else if (marks === 2 && empties === 3) {
        if (openBefore && openAfter) open2Hit = true;
      }
    }

    if (hasGapped4) return { kind: 'closed4', score: 22000 };

    if (span === 3) {
      if (openBefore && openAfter) {
        // Check if blocked just 1 cell beyond on both sides under blockTwoEnds
        const b2r = sr - 2 * dr;
        const b2c = sc - 2 * dc;
        const a2r = er + 2 * dr;
        const a2c = ec + 2 * dc;
        const b2Opp = inBounds(b2r, b2c) && board[b2r][b2c] === enemy;
        const a2Opp = inBounds(a2r, a2c) && board[a2r][a2c] === enemy;
        if (blockTwoEnds && b2Opp && a2Opp) {
          return { kind: 'closed3', score: 1100 };
        }
        return { kind: 'open3', score: 12000 };
      }
      if (openBefore || openAfter) {
        return { kind: 'closed3', score: 1500 };
      }
      return { kind: 'dead', score: 0 };
    }

    if (open3Hit) return { kind: 'open3', score: 9500 };
    if (closed3Hit) return { kind: 'closed3', score: 1200 };

    if (span === 2) {
      if (openBefore && openAfter) return { kind: 'open2', score: 420 };
      if (openBefore || openAfter) return { kind: 'closed2', score: 90 };
    }
    if (open2Hit) return { kind: 'open2', score: 260 };

    if (span === 1 && (openBefore && openAfter)) return { kind: 'one', score: 20 };
    return { kind: 'one', score: 6 };
  }

  function evaluateMovePoint(board, r, c, mark, blockTwoEnds) {
    board[r][c] = mark;
    let total = 0;
    let wins = 0;
    let open4 = 0;
    let closed4 = 0;
    let open3 = 0;

    for (let i = 0; i < DIRS.length; i++) {
      const res = evalAxisPattern(
        board,
        r,
        c,
        DIRS[i][0],
        DIRS[i][1],
        mark,
        blockTwoEnds
      );
      total += res.score;
      if (res.kind === 'win') wins++;
      else if (res.kind === 'open4') open4++;
      else if (res.kind === 'closed4') closed4++;
      else if (res.kind === 'open3') open3++;
    }

    board[r][c] = null;

    if (wins > 0) total += 10000000;
    else if (open4 > 0 || closed4 >= 2) total += 300000;
    else if (closed4 >= 1 && open3 >= 1) total += 240000;
    else if (open3 >= 2) total += 110000;

    return { total, wins, open4, closed4, open3 };
  }

  function centerBonus(r, c) {
    const dr = r - 7;
    const dc = c - 7;
    return Math.max(0, 14 - Math.sqrt(dr * dr + dc * dc) * 1.4);
  }

  function scoreCandidates(board, mark, blockTwoEnds, limit) {
    const enemy = opp(mark);
    const cands = getCandidates(board, 2);
    const scored = new Array(cands.length);

    for (let i = 0; i < cands.length; i++) {
      const { r, c } = cands[i];
      const atk = evaluateMovePoint(board, r, c, mark, blockTwoEnds);
      const def = evaluateMovePoint(board, r, c, enemy, blockTwoEnds);
      const cBonus = centerBonus(r, c);
      let combined = atk.total + def.total * 0.94 + cBonus;

      if (atk.wins > 0) combined += 50000000;
      else if (def.wins > 0) combined += 20000000;
      else if (atk.open4 > 0 || atk.closed4 >= 2 || (atk.closed4 >= 1 && atk.open3 >= 1)) {
        combined += 3500000;
      } else if (def.open4 > 0 || def.closed4 >= 2 || (def.closed4 >= 1 && def.open3 >= 1)) {
        combined += 2200000;
      } else if (atk.open3 >= 2) {
        combined += 900000;
      } else if (def.open3 >= 2) {
        combined += 650000;
      }

      scored[i] = { r, c, score: combined, atk, def };
    }

    scored.sort((a, b) => b.score - a.score);
    return limit ? scored.slice(0, limit) : scored;
  }

  function evaluateBoardHeuristic(board, perspective, blockTwoEnds) {
    const cands = getCandidates(board, 1);
    const enemy = opp(perspective);
    let myMax = 0;
    let oppMax = 0;
    let mySum = 0;
    let oppSum = 0;
    const cap = Math.min(cands.length, 18);

    for (let i = 0; i < cap; i++) {
      const { r, c } = cands[i];
      const a = evaluateMovePoint(board, r, c, perspective, blockTwoEnds);
      const d = evaluateMovePoint(board, r, c, enemy, blockTwoEnds);
      if (a.total > myMax) myMax = a.total;
      if (d.total > oppMax) oppMax = d.total;
      mySum += a.total;
      oppSum += d.total;
    }

    return myMax * 1.15 + mySum * 0.25 - (oppMax * 1.25 + oppSum * 0.28);
  }

  function minimax(board, depth, alpha, beta, maximizing, aiMark, blockTwoEnds, width) {
    const curMark = maximizing ? aiMark : opp(aiMark);
    const scored = scoreCandidates(board, curMark, blockTwoEnds, width);
    if (scored.length === 0) return 0;

    // Immediate tactical terminal check
    const top = scored[0];
    if (top.atk.wins > 0) {
      return maximizing ? 9000000 + depth * 1000 : -9000000 - depth * 1000;
    }

    if (depth === 0) {
      return evaluateBoardHeuristic(board, aiMark, blockTwoEnds);
    }

    if (maximizing) {
      let best = -Infinity;
      for (let i = 0; i < scored.length; i++) {
        const mv = scored[i];
        board[mv.r][mv.c] = curMark;
        const val = minimax(board, depth - 1, alpha, beta, false, aiMark, blockTwoEnds, Math.max(5, width - 2));
        board[mv.r][mv.c] = null;
        if (val > best) best = val;
        if (best > alpha) alpha = best;
        if (alpha >= beta) break;
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < scored.length; i++) {
        const mv = scored[i];
        board[mv.r][mv.c] = curMark;
        const val = minimax(board, depth - 1, alpha, beta, true, aiMark, blockTwoEnds, Math.max(5, width - 2));
        board[mv.r][mv.c] = null;
        if (val < best) best = val;
        if (best < beta) beta = best;
        if (alpha >= beta) break;
      }
      return best;
    }
  }

  function getBestMove(state, difficulty = 'medium') {
    if (!state || state.winner) return null;
    const board = cloneBoard(state.board);
    const aiMark = state.turn;
    const blockTwoEnds = state.blockTwoEnds !== false;

    const scored = scoreCandidates(board, aiMark, blockTwoEnds, 14);
    if (scored.length === 0) return null;
    if (scored.length === 1) return { r: scored[0].r, c: scored[0].c };

    // Immediate win
    if (scored[0].atk.wins > 0) {
      return { r: scored[0].r, c: scored[0].c };
    }
    // Immediate block
    if (scored[0].def.wins > 0) {
      return { r: scored[0].r, c: scored[0].c };
    }

    if (difficulty === 'easy') {
      const pool = scored.slice(0, Math.min(4, scored.length));
      // Filter out blundering past urgent 4-threats
      const urgent = pool.filter((m) => m.def.open4 > 0 || m.atk.open4 > 0);
      const pickPool = urgent.length > 0 ? urgent : pool;
      const topScore = pickPool[0].score;
      const close = pickPool.filter((m) => m.score >= topScore * 0.45);
      const chosen = close[Math.floor(Math.random() * close.length)] || pickPool[0];
      return { r: chosen.r, c: chosen.c };
    }

    // Immediate unstoppable fork win
    if (scored[0].atk.open4 > 0 || scored[0].atk.closed4 >= 2) {
      return { r: scored[0].r, c: scored[0].c };
    }

    const searchDepth = difficulty === 'hard' ? 2 : 1;
    const rootWidth = difficulty === 'hard' ? 10 : 8;
    const branchWidth = difficulty === 'hard' ? 8 : 6;
    const roots = scored.slice(0, Math.min(rootWidth, scored.length));

    let bestMove = roots[0];
    let bestVal = -Infinity;
    let alpha = -Infinity;
    const beta = Infinity;

    for (let i = 0; i < roots.length; i++) {
      const mv = roots[i];
      board[mv.r][mv.c] = aiMark;
      const val =
        minimax(
          board,
          searchDepth,
          alpha,
          beta,
          false,
          aiMark,
          blockTwoEnds,
          branchWidth
        ) +
        mv.score * 0.002;
      board[mv.r][mv.c] = null;

      if (val > bestVal) {
        bestVal = val;
        bestMove = mv;
      }
      if (bestVal > alpha) alpha = bestVal;
    }

    return { r: bestMove.r, c: bestMove.c };
  }

  return {
    SIZE,
    createInitialState,
    checkWinner,
    isValidMove,
    applyMove,
    getCandidates,
    getBestMove
  };
})();

export const caroGame = (() => {
  const STAR_POINTS = [
    [3, 3],
    [3, 11],
    [7, 7],
    [11, 3],
    [11, 11]
  ];

  const iconSvg = `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="4" y="4" width="56" height="56" rx="12" fill="#FBF4E6" stroke="#C9B28B" stroke-width="2.5"/>
    <path d="M18 4V60M32 4V60M46 4V60M4 18H60M4 32H60M4 46H60" stroke="#D5C4A6" stroke-width="1.4"/>
    <path d="M14 14L28 28M28 14L14 28" stroke="#A63A2B" stroke-width="4.2" stroke-linecap="round"/>
    <path d="M36 36L50 50M50 36L36 50" stroke="#A63A2B" stroke-width="4.2" stroke-linecap="round"/>
    <circle cx="43" cy="21" r="7.5" stroke="#1F6B56" stroke-width="4"/>
    <circle cx="21" cy="43" r="7.5" stroke="#1F6B56" stroke-width="4"/>
  </svg>`;

  const rulesHtml = `
    <h4>Mục tiêu</h4>
    <p>Lần lượt đặt quân <strong>X</strong> (Đỏ son) và <strong>O</strong> (Xanh ngọc) lên bàn cờ 15×15. Ai tạo thành <strong>5 quân liên tiếp trở lên</strong> theo hàng ngang, dọc hoặc chéo trước sẽ thắng.</p>
    <h4>Luật chơi</h4>
    <ul>
      <li><strong>Quân X đi trước.</strong> Mỗi ô chỉ đặt được một quân.</li>
      <li><strong>Luật chặn 2 đầu (tùy chọn):</strong> Khi bật, chuỗi 5 quân (hoặc hơn) bị quân đối thủ chặn sát cả 2 đầu sẽ <em>không</em> được tính thắng. Mép bàn cờ không tính là bị chặn.</li>
      <li><strong>Hòa:</strong> Khi cả 225 ô đều kín mà chưa ai thắng.</li>
    </ul>
    <h4>Mẹo chơi trên điện thoại</h4>
    <ul>
      <li>Bật nút <strong>1.6×</strong> để phóng to bàn cờ và kéo trượt nhẹ nhàng.</li>
      <li>Bật <strong>Chạm 2 lần</strong> để ngắm kỹ vị trí trước khi hạ quân, tránh bấm nhầm.</li>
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
      key: 'playerMark',
      label: 'Bạn cầm quân',
      type: 'segmented',
      defaultValue: 'X',
      showWhen: { key: 'mode', value: 'ai' },
      options: [
        { value: 'X', label: 'X (Đi trước)' },
        { value: 'O', label: 'O (Đi sau)' }
      ]
    },
    {
      key: 'blockTwoEnds',
      label: 'Luật chặn 2 đầu',
      type: 'toggle',
      defaultValue: true
    },
    {
      key: 'doubleTapConfirm',
      label: 'Chạm 2 lần để đặt quân',
      type: 'toggle',
      defaultValue: true
    }
  ];

  function createMarkSvg(mark) {
    if (mark === 'X') {
      return `<svg class="caro-mark caro-mark-x" viewBox="0 0 32 32" aria-hidden="true">
        <path d="M8.5 8.2C13.2 13.4 18.6 18.7 23.6 23.7" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>
        <path d="M23.4 8.3C18.3 13.5 13.2 18.7 8.4 23.6" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/>
      </svg>`;
    }
    return `<svg class="caro-mark caro-mark-o" viewBox="0 0 32 32" aria-hidden="true">
      <path d="M16.1 6.7C21.5 6.8 25.4 10.6 25.3 16.1C25.2 21.6 21.1 25.3 15.8 25.2C10.5 25.1 6.6 21.2 6.8 15.7C6.9 10.5 10.8 6.6 16.1 6.7Z" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/>
    </svg>`;
  }

  function isValidSavedState(s) {
    return (
      s &&
      Array.isArray(s.board) &&
      s.board.length === CaroEngine.SIZE &&
      (s.turn === 'X' || s.turn === 'O')
    );
  }

  function cloneState(s) {
    return {
      size: CaroEngine.SIZE,
      board: s.board.map((row) => row.slice()),
      turn: s.turn,
      moves: Array.isArray(s.moves) ? s.moves.map((m) => ({ r: m.r, c: m.c, mark: m.mark })) : [],
      lastMove: s.lastMove ? { r: s.lastMove.r, c: s.lastMove.c } : null,
      winner: s.winner || null,
      winLine: Array.isArray(s.winLine) ? s.winLine.map((p) => ({ r: p.r, c: p.c })) : null,
      blockTwoEnds: s.blockTwoEnds !== false,
      moveCount: typeof s.moveCount === 'number' ? s.moveCount : (Array.isArray(s.moves) ? s.moves.length : 0)
    };
  }

  function mount(container, config, api, savedState) {
    const mode = config.mode === 'pvp' ? 'pvp' : 'ai';
    const difficulty = config.difficulty || 'medium';
    const humanMark = config.playerMark === 'O' ? 'O' : 'X';
    const aiMark = humanMark === 'X' ? 'O' : 'X';
    const blockTwoEnds = config.blockTwoEnds !== false;

    let doubleTapConfirm = config.doubleTapConfirm !== false;
    let zoomed = false;
    let state = isValidSavedState(savedState)
      ? cloneState(savedState)
      : CaroEngine.createInitialState({ blockTwoEnds });
    let pendingMove = null; // { r, c }
    let hintMove = null; // { r, c }
    let aiTimer = null;
    let gameOverTimer = null;
    let runToken = 0;
    let destroyed = false;
    let aiThinking = false;
    let lastGameOverAnnounced = false;

    // Build DOM
    container.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'game-caro';

    const toolbar = document.createElement('div');
    toolbar.className = 'caro-toolbar';

    const zoomBtn = document.createElement('button');
    zoomBtn.type = 'button';
    zoomBtn.className = 'caro-chip';
    zoomBtn.setAttribute('aria-pressed', 'false');

    const dtBtn = document.createElement('button');
    dtBtn.type = 'button';
    dtBtn.className = 'caro-chip';
    dtBtn.setAttribute('aria-pressed', String(doubleTapConfirm));

    const moveBadge = document.createElement('span');
    moveBadge.className = 'caro-move-count';

    toolbar.appendChild(zoomBtn);
    toolbar.appendChild(dtBtn);
    toolbar.appendChild(moveBadge);

    const stage = document.createElement('div');
    stage.className = 'caro-stage';

    const scrollWrap = document.createElement('div');
    scrollWrap.className = 'caro-scroll';

    const boardFrame = document.createElement('div');
    boardFrame.className = 'caro-board';

    const grid = document.createElement('div');
    grid.className = 'caro-grid';
    grid.setAttribute('role', 'grid');
    grid.setAttribute('aria-label', 'Bàn cờ Caro 15×15');

    const cells = new Array(CaroEngine.SIZE * CaroEngine.SIZE);
    const starSet = new Set(STAR_POINTS.map(([r, c]) => r * CaroEngine.SIZE + c));

    for (let r = 0; r < CaroEngine.SIZE; r++) {
      for (let c = 0; c < CaroEngine.SIZE; c++) {
        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = 'caro-cell';
        cell.dataset.r = String(r);
        cell.dataset.c = String(c);
        cell.setAttribute('aria-label', `Hàng ${r + 1}, Cột ${c + 1}`);
        if (starSet.has(r * CaroEngine.SIZE + c)) {
          cell.classList.add('is-star');
        }
        grid.appendChild(cell);
        cells[r * CaroEngine.SIZE + c] = cell;
      }
    }

    const winOverlay = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    winOverlay.setAttribute('class', 'caro-win-overlay');
    winOverlay.setAttribute('viewBox', '0 0 15 15');
    winOverlay.setAttribute('aria-hidden', 'true');

    boardFrame.appendChild(grid);
    boardFrame.appendChild(winOverlay);
    scrollWrap.appendChild(boardFrame);
    stage.appendChild(scrollWrap);

    const confirmBar = document.createElement('div');
    confirmBar.className = 'caro-confirm-bar';

    root.appendChild(toolbar);
    root.appendChild(stage);
    root.appendChild(confirmBar);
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
      return state.turn === humanMark;
    }

    function diffLabel() {
      if (difficulty === 'easy') return 'Dễ';
      if (difficulty === 'hard') return 'Khó';
      return 'Vừa';
    }

    function updateToolbar() {
      zoomBtn.classList.toggle('is-active', zoomed);
      zoomBtn.setAttribute('aria-pressed', String(zoomed));
      zoomBtn.innerHTML = `<svg viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="9" cy="9" r="5.5"/><path d="M13.2 13.2L17 17"/></svg><span>${zoomed ? 'Thu gọn 1×' : 'Phóng 1.6×'}</span>`;

      dtBtn.classList.toggle('is-active', doubleTapConfirm);
      dtBtn.setAttribute('aria-pressed', String(doubleTapConfirm));
      dtBtn.textContent = doubleTapConfirm ? 'Chạm 2 lần: Bật' : 'Chạm 2 lần: Tắt';

      moveBadge.textContent = `Nước ${state.moveCount}`;
    }

    function updateConfirmBar() {
      confirmBar.innerHTML = '';
      if (state.winner) {
        const msg = document.createElement('span');
        msg.className = 'caro-bar-hint';
        msg.textContent = state.winner === 'draw'
          ? 'Ván cờ hòa'
          : `Chiến thắng thuộc về quân ${state.winner}`;
        confirmBar.appendChild(msg);
        return;
      }

      if (pendingMove && isHumanTurn()) {
        const confirmBtn = document.createElement('button');
        confirmBtn.type = 'button';
        confirmBtn.className = `caro-confirm-btn ${state.turn === 'X' ? 'is-x' : 'is-o'}`;
        confirmBtn.textContent = `Đặt quân ${state.turn} (${pendingMove.r + 1}, ${pendingMove.c + 1})`;
        confirmBtn.addEventListener('click', () => {
          if (!pendingMove || !isHumanTurn()) return;
          const { r, c } = pendingMove;
          commitMove(r, c);
        });

        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'caro-cancel-btn';
        cancelBtn.setAttribute('aria-label', 'Hủy chọn ô');
        cancelBtn.textContent = 'Hủy';
        cancelBtn.addEventListener('click', () => {
          pendingMove = null;
          render();
        });

        confirmBar.appendChild(confirmBtn);
        confirmBar.appendChild(cancelBtn);
        return;
      }

      const hint = document.createElement('span');
      hint.className = 'caro-bar-hint';
      if (aiThinking) {
        hint.textContent = 'Máy đang tính nước đi…';
      } else if (doubleTapConfirm) {
        hint.textContent = 'Chạm 1 lần để ngắm, chạm lại hoặc bấm xác nhận để đặt';
      } else {
        hint.textContent = 'Chạm trực tiếp vào ô trống để đặt quân';
      }
      confirmBar.appendChild(hint);
    }

    function updateHud() {
      const topMark = mode === 'ai' ? aiMark : 'O';
      const bottomMark = mode === 'ai' ? humanMark : 'X';

      const xCount = state.moves.filter((m) => m.mark === 'X').length;
      const oCount = state.moves.filter((m) => m.mark === 'O').length;
      const countOf = (m) => (m === 'X' ? xCount : oCount);

      const topName = mode === 'ai' ? `Máy (${diffLabel()})` : 'Người chơi O';
      const bottomName = mode === 'ai' ? 'Bạn' : 'Người chơi X';

      let statusText = '';
      if (state.winner === 'draw') {
        statusText = 'Hòa cờ — bàn cờ đã kín!';
      } else if (state.winner) {
        if (mode === 'ai') {
          statusText = state.winner === humanMark ? 'Bạn đã thắng!' : 'Máy đã thắng!';
        } else {
          statusText = `Quân ${state.winner} chiến thắng!`;
        }
      } else if (aiThinking) {
        statusText = 'Máy đang suy nghĩ…';
      } else if (mode === 'ai') {
        statusText = state.turn === humanMark
          ? `Lượt của bạn (${humanMark})`
          : `Lượt của máy (${aiMark})`;
      } else {
        statusText = `Lượt quân ${state.turn}`;
      }

      const canUndo =
        state.moves.length > 0 &&
        !state.winner &&
        (mode === 'pvp' || state.moves.some((m) => m.mark === humanMark));

      api.updateHud({
        topPlayer: {
          name: topName,
          avatar: topMark,
          color: topMark === 'X' ? '#A63A2B' : '#1F6B56',
          score: `${countOf(topMark)} quân`,
          active: !state.winner && state.turn === topMark,
          thinking: aiThinking && state.turn === topMark
        },
        bottomPlayer: {
          name: bottomName,
          avatar: bottomMark,
          color: bottomMark === 'X' ? '#A63A2B' : '#1F6B56',
          score: `${countOf(bottomMark)} quân`,
          active: !state.winner && state.turn === bottomMark,
          thinking: false
        },
        statusText,
        canUndo: Boolean(canUndo && !aiThinking),
        canHint: Boolean(!state.winner && isHumanTurn() && !aiThinking),
        canFlip: false
      });
    }

    function renderBoard() {
      const winSet = new Set();
      if (state.winLine && state.winLine.length > 0) {
        for (let i = 0; i < state.winLine.length; i++) {
          winSet.add(state.winLine[i].r * CaroEngine.SIZE + state.winLine[i].c);
        }
      }

      for (let r = 0; r < CaroEngine.SIZE; r++) {
        for (let c = 0; c < CaroEngine.SIZE; c++) {
          const idx = r * CaroEngine.SIZE + c;
          const cell = cells[idx];
          const val = state.board[r][c];
          const isLast = state.lastMove && state.lastMove.r === r && state.lastMove.c === c;
          const isPending = pendingMove && pendingMove.r === r && pendingMove.c === c;
          const isHint = hintMove && hintMove.r === r && hintMove.c === c;
          const isWin = winSet.has(idx);

          cell.classList.toggle('is-last', Boolean(isLast));
          cell.classList.toggle('is-pending', Boolean(isPending));
          cell.classList.toggle('is-hint', Boolean(isHint));
          cell.classList.toggle('is-win', isWin);
          cell.classList.toggle('is-occupied', Boolean(val));
          cell.classList.toggle('is-x', val === 'X');
          cell.classList.toggle('is-o', val === 'O');

          if (val) {
            if (cell.dataset.mark !== val) {
              cell.dataset.mark = val;
              cell.innerHTML = createMarkSvg(val);
            }
          } else if (isPending) {
            const pKey = `pending-${state.turn}`;
            if (cell.dataset.mark !== pKey) {
              cell.dataset.mark = pKey;
              cell.innerHTML = `<span class="caro-preview ${state.turn === 'X' ? 'is-x' : 'is-o'}">${createMarkSvg(state.turn)}</span>`;
            }
          } else {
            if (cell.dataset.mark !== '') {
              cell.dataset.mark = '';
              cell.innerHTML = '';
            }
          }
        }
      }

      // Winning line SVG overlay
      if (state.winLine && state.winLine.length >= 5) {
        const first = state.winLine[0];
        const last = state.winLine[state.winLine.length - 1];
        const x1 = first.c + 0.5;
        const y1 = first.r + 0.5;
        const x2 = last.c + 0.5;
        const y2 = last.r + 0.5;
        const len = Math.hypot(x2 - x1, y2 - y1);
        const color = state.winner === 'X' ? '#A63A2B' : '#1F6B56';
        winOverlay.innerHTML = `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="0.22" stroke-linecap="round" stroke-dasharray="${len}" stroke-dashoffset="${len}" class="caro-win-line"/>`;
      } else {
        winOverlay.innerHTML = '';
      }
    }

    function render() {
      scrollWrap.classList.toggle('is-zoomed', zoomed);
      updateToolbar();
      renderBoard();
      updateConfirmBar();
      updateHud();
    }

    function centerScrollOn(r, c) {
      if (!zoomed) return;
      requestAnimationFrame(() => {
        if (destroyed || !zoomed) return;
        const maxLeft = scrollWrap.scrollWidth - scrollWrap.clientWidth;
        const maxTop = scrollWrap.scrollHeight - scrollWrap.clientHeight;
        if (maxLeft <= 0 && maxTop <= 0) return;
        const targetX = ((c + 0.5) / CaroEngine.SIZE) * scrollWrap.scrollWidth - scrollWrap.clientWidth / 2;
        const targetY = ((r + 0.5) / CaroEngine.SIZE) * scrollWrap.scrollHeight - scrollWrap.clientHeight / 2;
        scrollWrap.scrollTo({
          left: Math.max(0, Math.min(maxLeft, targetX)),
          top: Math.max(0, Math.min(maxTop, targetY)),
          behavior: 'smooth'
        });
      });
    }

    function announceGameOver() {
      if (lastGameOverAnnounced || !state.winner) return;
      lastGameOverAnnounced = true;
      api.saveState(null);
      api.playSound('win');
      api.vibrate([25, 45, 25]);

      const winResult = (() => {
        if (state.winner === 'draw') return 'draw';
        if (mode === 'pvp') return 'pvp';
        return state.winner === humanMark ? 'win' : 'loss';
      })();

      const title =
        state.winner === 'draw'
          ? 'Hòa cờ!'
          : mode === 'ai'
            ? state.winner === humanMark
              ? 'Bạn chiến thắng!'
              : 'Máy chiến thắng!'
            : `Quân ${state.winner} thắng!`;

      const subtitle =
        state.winner === 'draw'
          ? 'Cả 225 ô đã đầy mà không bên nào đủ 5 quân.'
          : `Chuỗi ${state.winLine ? state.winLine.length : 5} quân ${state.winner} liên tiếp sau ${state.moveCount} nước.`;

      gameOverTimer = setTimeout(() => {
        if (destroyed) return;
        api.onGameOver({
          result: winResult,
          title,
          subtitle,
          summary: `${state.blockTwoEnds ? 'Có chặn 2 đầu' : 'Không chặn 2 đầu'} • ${state.moveCount} nước`
        });
      }, 650);
    }

    function persistState() {
      if (state.winner) {
        api.saveState(null);
      } else {
        api.saveState(cloneState(state));
      }
    }

    function commitMove(r, c) {
      const next = CaroEngine.applyMove(state, r, c);
      if (!next) {
        api.playSound('invalid');
        api.vibrate(18);
        return false;
      }
      state = next;
      pendingMove = null;
      hintMove = null;
      api.playSound('woodTap');
      api.vibrate(10);
      persistState();
      render();
      if (zoomed) centerScrollOn(r, c);

      if (state.winner) {
        announceGameOver();
      } else {
        maybeScheduleAi();
      }
      return true;
    }

    function maybeScheduleAi() {
      if (destroyed || state.winner || mode !== 'ai' || state.turn !== aiMark) {
        return;
      }
      const token = ++runToken;
      aiThinking = true;
      updateConfirmBar();
      updateHud();

      const delay = difficulty === 'hard' ? 280 : 230;
      aiTimer = setTimeout(() => {
        aiTimer = null;
        if (destroyed || token !== runToken || state.winner || state.turn !== aiMark) return;
        const mv = CaroEngine.getBestMove(state, difficulty);
        aiThinking = false;
        if (!mv) {
          updateHud();
          return;
        }
        commitMove(mv.r, mv.c);
      }, delay);
    }

    function onGridClick(e) {
      const cell = e.target.closest('.caro-cell');
      if (!cell || destroyed) return;
      if (state.winner || !isHumanTurn() || aiThinking) {
        if (!state.winner && aiThinking) {
          api.showToast('Đợi máy đi xong nhé!');
        }
        return;
      }

      const r = Number(cell.dataset.r);
      const c = Number(cell.dataset.c);

      if (!CaroEngine.isValidMove(state, r, c)) {
        api.playSound('invalid');
        api.vibrate(15);
        return;
      }

      hintMove = null;

      if (doubleTapConfirm) {
        if (pendingMove && pendingMove.r === r && pendingMove.c === c) {
          commitMove(r, c);
        } else {
          pendingMove = { r, c };
          api.playSound('flip');
          api.vibrate(8);
          render();
        }
      } else {
        commitMove(r, c);
      }
    }

    function onZoomClick() {
      zoomed = !zoomed;
      render();
      if (zoomed) {
        const focus = pendingMove || state.lastMove || { r: 7, c: 7 };
        centerScrollOn(focus.r, focus.c);
      } else {
        scrollWrap.scrollLeft = 0;
        scrollWrap.scrollTop = 0;
      }
    }

    function onDtClick() {
      doubleTapConfirm = !doubleTapConfirm;
      if (!doubleTapConfirm && pendingMove) {
        pendingMove = null;
      }
      api.showToast(
        doubleTapConfirm
          ? 'Đã bật chạm 2 lần để đặt quân'
          : 'Đã tắt chạm 2 lần (đặt ngay)'
      );
      render();
    }

    grid.addEventListener('click', onGridClick);
    zoomBtn.addEventListener('click', onZoomClick);
    dtBtn.addEventListener('click', onDtClick);

    function rebuildFromMoves(moves) {
      let s = CaroEngine.createInitialState({ blockTwoEnds: state.blockTwoEnds });
      for (let i = 0; i < moves.length; i++) {
        const next = CaroEngine.applyMove(s, moves[i].r, moves[i].c);
        if (!next) break;
        s = next;
      }
      return s;
    }

    function undo() {
      if (destroyed || state.moves.length === 0 || state.winner) return;
      cancelTimers();
      pendingMove = null;
      hintMove = null;

      let count = mode === 'ai' ? 2 : 1;
      if (mode === 'ai' && state.turn === aiMark) {
        count = 1;
      }
      const keep = Math.max(0, state.moves.length - count);
      const keptMoves = state.moves.slice(0, keep);
      state = rebuildFromMoves(keptMoves);
      lastGameOverAnnounced = false;
      persistState();
      api.playSound('flip');
      render();

      if (mode === 'ai' && state.turn === aiMark && !state.winner) {
        maybeScheduleAi();
      }
    }

    function hint() {
      if (destroyed || state.winner || !isHumanTurn() || aiThinking) return;
      const mv = CaroEngine.getBestMove(state, 'hard');
      if (!mv) return;
      hintMove = mv;
      api.playSound('flip');
      api.showToast(`Gợi ý: Hàng ${mv.r + 1}, Cột ${mv.c + 1}`);
      render();
      if (zoomed) centerScrollOn(mv.r, mv.c);
    }

    function restart() {
      cancelTimers();
      pendingMove = null;
      hintMove = null;
      lastGameOverAnnounced = false;
      state = CaroEngine.createInitialState({ blockTwoEnds });
      api.saveState(null);
      render();
      if (zoomed) centerScrollOn(7, 7);
      maybeScheduleAi();
    }

    function destroy() {
      destroyed = true;
      cancelTimers();
      grid.removeEventListener('click', onGridClick);
      zoomBtn.removeEventListener('click', onZoomClick);
      dtBtn.removeEventListener('click', onDtClick);
      container.innerHTML = '';
    }

    render();
    if (state.winner) {
      announceGameOver();
    } else {
      maybeScheduleAi();
    }

    return { undo, hint, restart, destroy };
  }

  return {
    id: 'caro',
    name: 'Cờ Caro',
    subtitle: 'Năm quân liên tiếp trên ô kẻ',
    category: 'classic',
    playersLabel: '1–2 người',
    durationLabel: '5–15 phút',
    accentColor: '#A63A2B',
    iconSvg,
    rulesHtml,
    setupOptions,
    mount
  };
})();

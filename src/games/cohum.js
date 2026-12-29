export const CoHumEngine = (() => {
  const ROWS = 7;
  const COLS = 5;
  const DRAW_HALF_MOVES = 80;
  const MIN_BUFFALOES_TO_TRAP = 5;

  function nodeKey(r, c) {
    return `${r},${c}`;
  }

  function parseKey(key) {
    const parts = key.split(',');
    return { r: Number(parts[0]), c: Number(parts[1]) };
  }

  function toCoord(v) {
    if (typeof v === 'string') return parseKey(v);
    if (v && typeof v.r === 'number' && typeof v.c === 'number') {
      return { r: v.r, c: v.c };
    }
    return null;
  }

  function isCaveNode(r, c) {
    return (
      (r === 0 && c === 2) ||
      (r === 1 && (c === 1 || c === 2 || c === 3))
    );
  }

  function isMainNode(r, c) {
    return r >= 2 && r <= 6 && c >= 0 && c <= 4;
  }

  // Build exact 29-node graph
  const NODES = [];
  const NODE_SET = new Set();

  // Hang Hùm (4 extra nodes)
  [
    [0, 2],
    [1, 1],
    [1, 2],
    [1, 3]
  ].forEach(([r, c]) => {
    const k = nodeKey(r, c);
    NODES.push({ r, c, key: k, cave: true });
    NODE_SET.add(k);
  });

  // Main 5x5 field (25 nodes)
  for (let r = 2; r <= 6; r++) {
    for (let c = 0; c <= 4; c++) {
      const k = nodeKey(r, c);
      NODES.push({ r, c, key: k, cave: false });
      NODE_SET.add(k);
    }
  }

  const ADJ = {};
  for (let i = 0; i < NODES.length; i++) {
    ADJ[NODES[i].key] = [];
  }

  function addEdge(r1, c1, r2, c2) {
    const k1 = nodeKey(r1, c1);
    const k2 = nodeKey(r2, c2);
    if (!NODE_SET.has(k1) || !NODE_SET.has(k2)) return;
    if (!ADJ[k1].includes(k2)) ADJ[k1].push(k2);
    if (!ADJ[k2].includes(k1)) ADJ[k2].push(k1);
  }

  // Hang Hùm edges (8 exact edges connecting into entrance (2,2))
  addEdge(0, 2, 1, 1);
  addEdge(0, 2, 1, 3);
  addEdge(1, 1, 2, 2);
  addEdge(1, 3, 2, 2);
  addEdge(0, 2, 1, 2);
  addEdge(1, 2, 2, 2);
  addEdge(1, 1, 1, 2);
  addEdge(1, 2, 1, 3);

  // Main 5x5 orthogonal edges
  for (let r = 2; r <= 6; r++) {
    for (let c = 0; c <= 4; c++) {
      if (r + 1 <= 6) addEdge(r, c, r + 1, c);
      if (c + 1 <= 4) addEdge(r, c, r, c + 1);
    }
  }

  // Main 5x5 diagonal edges iff (r + c) % 2 === 0
  for (let r = 2; r <= 6; r++) {
    for (let c = 0; c <= 4; c++) {
      if ((r + c) % 2 !== 0) continue;
      if (r + 1 <= 6 && c + 1 <= 4) addEdge(r, c, r + 1, c + 1);
      if (r + 1 <= 6 && c - 1 >= 0) addEdge(r, c, r + 1, c - 1);
    }
  }

  // Precompute collinear jump triples: from -> [{ over, to }]
  const JUMPS = {};
  for (let i = 0; i < NODES.length; i++) {
    const a = NODES[i];
    const list = [];
    const neighbors = ADJ[a.key];
    for (let j = 0; j < neighbors.length; j++) {
      const mKey = neighbors[j];
      const m = parseKey(mKey);
      const dr = m.r - a.r;
      const dc = m.c - a.c;
      const bKey = nodeKey(m.r + dr, m.c + dc);
      if (NODE_SET.has(bKey) && ADJ[mKey].includes(bKey)) {
        list.push({
          over: mKey,
          overCoord: { r: m.r, c: m.c },
          to: bKey,
          toCoord: { r: m.r + dr, c: m.c + dc }
        });
      }
    }
    JUMPS[a.key] = list;
  }

  // Unique undirected edge list for board rendering
  const EDGES = [];
  const edgeSeen = new Set();
  for (let i = 0; i < NODES.length; i++) {
    const aKey = NODES[i].key;
    const nbs = ADJ[aKey];
    for (let j = 0; j < nbs.length; j++) {
      const bKey = nbs[j];
      const id = aKey < bKey ? `${aKey}|${bKey}` : `${bKey}|${aKey}`;
      if (!edgeSeen.has(id)) {
        edgeSeen.add(id);
        EDGES.push({ a: parseKey(aKey), b: parseKey(bKey), aKey, bKey });
      }
    }
  }

  function hasEdge(aKey, bKey) {
    return Boolean(ADJ[aKey] && ADJ[aKey].includes(bKey));
  }

  function createInitialState() {
    const board = {};
    for (let i = 0; i < NODES.length; i++) {
      board[NODES[i].key] = null;
    }
    // 1 Hùm at center of Hang Hùm (1,2)
    board[nodeKey(1, 2)] = 'T';
    // 15 Trâu on rows 4, 5, 6, cols 0..4
    for (let r = 4; r <= 6; r++) {
      for (let c = 0; c <= 4; c++) {
        board[nodeKey(r, c)] = 'B';
      }
    }
    return {
      board,
      turn: 'T',
      chainNode: null,
      halfMoveClock: 0,
      moveCount: 0,
      capturedCount: 0,
      lastMove: null,
      winner: null,
      winReason: null
    };
  }

  function cloneState(state) {
    const board = {};
    for (let i = 0; i < NODES.length; i++) {
      const k = NODES[i].key;
      board[k] = state.board[k] === 'T' || state.board[k] === 'B' ? state.board[k] : null;
    }
    return {
      board,
      turn: state.turn === 'B' ? 'B' : 'T',
      chainNode: state.chainNode ? { r: state.chainNode.r, c: state.chainNode.c } : null,
      halfMoveClock: typeof state.halfMoveClock === 'number' ? state.halfMoveClock : 0,
      moveCount: typeof state.moveCount === 'number' ? state.moveCount : 0,
      capturedCount: typeof state.capturedCount === 'number' ? state.capturedCount : 0,
      lastMove: state.lastMove
        ? {
            from: { r: state.lastMove.from.r, c: state.lastMove.from.c },
            to: { r: state.lastMove.to.r, c: state.lastMove.to.c },
            capture: state.lastMove.capture
              ? { r: state.lastMove.capture.r, c: state.lastMove.capture.c }
              : null,
            by: state.lastMove.by
          }
        : null,
      winner: state.winner || null,
      winReason: state.winReason || null
    };
  }

  function findTigerKey(board) {
    for (let i = 0; i < NODES.length; i++) {
      const k = NODES[i].key;
      if (board[k] === 'T') return k;
    }
    return null;
  }

  function countBuffaloes(board) {
    let count = 0;
    for (let i = 0; i < NODES.length; i++) {
      if (board[NODES[i].key] === 'B') count++;
    }
    return count;
  }

  function getTigerJumpsFrom(board, tKey) {
    const list = JUMPS[tKey] || [];
    const moves = [];
    const from = parseKey(tKey);
    for (let i = 0; i < list.length; i++) {
      const j = list[i];
      if (board[j.over] === 'B' && board[j.to] === null) {
        moves.push({
          from: { r: from.r, c: from.c },
          to: { r: j.toCoord.r, c: j.toCoord.c },
          capture: { r: j.overCoord.r, c: j.overCoord.c }
        });
      }
    }
    return moves;
  }

  function getTigerAllMoves(board, tKey) {
    const moves = getTigerJumpsFrom(board, tKey);
    const from = parseKey(tKey);
    const nbs = ADJ[tKey] || [];
    for (let i = 0; i < nbs.length; i++) {
      const toKey = nbs[i];
      if (board[toKey] === null) {
        const to = parseKey(toKey);
        moves.push({
          from: { r: from.r, c: from.c },
          to: { r: to.r, c: to.c },
          capture: null
        });
      }
    }
    return moves;
  }

  function getBuffaloAllMoves(board) {
    const moves = [];
    for (let i = 0; i < NODES.length; i++) {
      const fromNode = NODES[i];
      if (board[fromNode.key] !== 'B') continue;
      const nbs = ADJ[fromNode.key];
      for (let j = 0; j < nbs.length; j++) {
        const toKey = nbs[j];
        if (board[toKey] === null) {
          const to = parseKey(toKey);
          moves.push({
            from: { r: fromNode.r, c: fromNode.c },
            to: { r: to.r, c: to.c },
            capture: null
          });
        }
      }
    }
    return moves;
  }

  function getLegalMoves(state) {
    if (!state || state.winner) return [];
    if (state.turn === 'T') {
      const tKey = state.chainNode
        ? nodeKey(state.chainNode.r, state.chainNode.c)
        : findTigerKey(state.board);
      if (!tKey || state.board[tKey] !== 'T') return [];
      if (state.chainNode) {
        return getTigerJumpsFrom(state.board, tKey);
      }
      return getTigerAllMoves(state.board, tKey);
    }
    return getBuffaloAllMoves(state.board);
  }

  function computeWinner(board, halfMoveClock, chainNode) {
    const buffaloes = countBuffaloes(board);
    if (buffaloes <= MIN_BUFFALOES_TO_TRAP) {
      return { winner: 'T', reason: 'captured' };
    }
    if (!chainNode) {
      const tKey = findTigerKey(board);
      if (!tKey) return { winner: 'B', reason: 'trapped' };
      const tMoves = getTigerAllMoves(board, tKey);
      if (tMoves.length === 0) {
        return { winner: 'B', reason: 'trapped' };
      }
    }
    if (halfMoveClock >= DRAW_HALF_MOVES) {
      return { winner: 'draw', reason: 'draw' };
    }
    return { winner: null, reason: null };
  }

  function applyMove(state, move) {
    if (!state || state.winner || !move) return null;
    const fromCoord = toCoord(move.from);
    const toC = toCoord(move.to);
    if (!fromCoord || !toC) return null;

    const fromKey = nodeKey(fromCoord.r, fromCoord.c);
    const toKey = nodeKey(toC.r, toC.c);
    if (!NODE_SET.has(fromKey) || !NODE_SET.has(toKey)) return null;

    const legal = getLegalMoves(state);
    let matched = null;
    for (let i = 0; i < legal.length; i++) {
      const mv = legal[i];
      if (
        mv.from.r === fromCoord.r &&
        mv.from.c === fromCoord.c &&
        mv.to.r === toC.r &&
        mv.to.c === toC.c
      ) {
        matched = mv;
        break;
      }
    }
    if (!matched) return null;

    const next = cloneState(state);
    const piece = next.turn;
    next.board[fromKey] = null;
    next.board[toKey] = piece;
    next.moveCount += 1;

    if (matched.capture) {
      const capKey = nodeKey(matched.capture.r, matched.capture.c);
      next.board[capKey] = null;
      next.capturedCount += 1;
      next.halfMoveClock = 0;
    } else {
      next.halfMoveClock += 1;
    }

    next.lastMove = {
      from: { r: matched.from.r, c: matched.from.c },
      to: { r: matched.to.r, c: matched.to.c },
      capture: matched.capture
        ? { r: matched.capture.r, c: matched.capture.c }
        : null,
      by: piece
    };

    if (piece === 'T') {
      const buffaloesLeft = countBuffaloes(next.board);
      if (buffaloesLeft <= MIN_BUFFALOES_TO_TRAP) {
        next.chainNode = null;
        next.winner = 'T';
        next.winReason = 'captured';
        return next;
      }

      if (matched.capture) {
        const moreJumps = getTigerJumpsFrom(next.board, toKey);
        if (moreJumps.length > 0) {
          next.chainNode = { r: matched.to.r, c: matched.to.c };
          next.turn = 'T';
          return next;
        }
      }

      next.chainNode = null;
      next.turn = 'B';

      // Rare edge case: if buffaloes somehow have 0 moves, avoid deadlock
      if (getBuffaloAllMoves(next.board).length === 0) {
        next.turn = 'T';
      }
    } else {
      next.chainNode = null;
      next.turn = 'T';
    }

    const res = computeWinner(next.board, next.halfMoveClock, next.chainNode);
    next.winner = res.winner;
    next.winReason = res.reason;
    return next;
  }

  function finishChain(state) {
    if (!state || state.winner || state.turn !== 'T' || !state.chainNode) {
      return null;
    }
    const next = cloneState(state);
    next.chainNode = null;
    next.turn = 'B';
    if (getBuffaloAllMoves(next.board).length === 0) {
      next.turn = 'T';
    }
    const res = computeWinner(next.board, next.halfMoveClock, next.chainNode);
    next.winner = res.winner;
    next.winReason = res.reason;
    return next;
  }

  function getStatus(state) {
    const buffaloes = countBuffaloes(state.board);
    const tKey = findTigerKey(state.board);
    const tigerPos = tKey ? parseKey(tKey) : null;
    const tigerMoves = tKey ? getTigerAllMoves(state.board, tKey).length : 0;
    const tigerJumps = tKey ? getTigerJumpsFrom(state.board, tKey).length : 0;
    return {
      winner: state.winner || null,
      reason: state.winReason || null,
      buffaloes,
      captured: 15 - buffaloes,
      tigerPos,
      tigerMoves,
      tigerJumps,
      canFinishChain: Boolean(!state.winner && state.turn === 'T' && state.chainNode),
      halfMoveClock: state.halfMoveClock || 0
    };
  }

  // ---- Alpha-Beta AI (positive favors Hùm 'T', negative favors Trâu 'B') ----
  function evaluate(state) {
    if (state.winner === 'T') return 100000;
    if (state.winner === 'B') return -100000;
    if (state.winner === 'draw') return 0;

    const board = state.board;
    let buffaloes = 0;
    const tKey = findTigerKey(board);
    if (!tKey) return -100000;
    const tPos = parseKey(tKey);

    const tJumps = getTigerJumpsFrom(board, tKey);
    const tMoves = getTigerAllMoves(board, tKey);
    const jumpCount = tJumps.length;
    const moveCount = tMoves.length;
    const stepCount = moveCount - jumpCount;

    if (moveCount === 0 && !state.chainNode) {
      return -100000;
    }

    // Track which buffaloes are immediately jumpable
    const threatened = new Set();
    for (let i = 0; i < tJumps.length; i++) {
      threatened.add(nodeKey(tJumps[i].capture.r, tJumps[i].capture.c));
    }

    let cohesionScore = 0;
    let advanceScore = 0;
    let proximityScore = 0;
    let exposurePenalty = 0;

    for (let i = 0; i < NODES.length; i++) {
      const n = NODES[i];
      if (board[n.key] !== 'B') continue;
      buffaloes++;

      // Count friendly neighbors (cohesion / back-support)
      const nbs = ADJ[n.key];
      let friendlyNbs = 0;
      for (let j = 0; j < nbs.length; j++) {
        if (board[nbs[j]] === 'B') friendlyNbs++;
      }
      cohesionScore += friendlyNbs * 16;

      // Penalize buffaloes currently jumpable by tiger
      if (threatened.has(n.key)) {
        exposurePenalty += 195;
      } else {
        // Lightly penalize isolated buffaloes with open collinear flanks
        const jr = JUMPS[n.key];
        for (let j = 0; j < jr.length; j++) {
          const oppR = n.r - (jr[j].overCoord.r - n.r);
          const oppC = n.c - (jr[j].overCoord.c - n.c);
          const oppKey = nodeKey(oppR, oppC);
          if (NODE_SET.has(oppKey) && hasEdge(n.key, oppKey)) {
            if (board[jr[j].over] === null && board[oppKey] === null) {
              exposurePenalty += 7;
            }
          }
        }
      }

      // Encourage buffaloes advancing to squeeze the tiger
      advanceScore += (6 - n.r) * 14;
      const dist = Math.abs(n.r - tPos.r) + Math.abs(n.c - tPos.c);
      proximityScore += Math.max(0, 8 - dist) * 9;
    }

    if (buffaloes <= MIN_BUFFALOES_TO_TRAP) {
      return 100000;
    }

    // Score components (positive = good for tiger)
    let score = 0;

    // Material: huge reward per captured buffalo
    score += (15 - buffaloes) * 520;

    // Tiger mobility (very high weight!)
    score += stepCount * 58 + jumpCount * 185;
    if (moveCount === 1) score -= 720;
    else if (moveCount === 2) score -= 280;
    else if (moveCount === 3) score -= 90;

    // Tiger prefers active hunting positions near center of main board
    const centerDist = Math.abs(tPos.r - 3.5) + Math.abs(tPos.c - 2);
    score -= centerDist * 12;
    // Slight penalty for letting itself stay pinned deep at cave tip (0,2)
    if (tPos.r === 0 && tPos.c === 2) score -= 45;

    // Herd features subtract from tiger's score
    score -= cohesionScore;
    score -= advanceScore;
    score -= proximityScore;
    score += exposurePenalty;

    return score;
  }

  function orderMoves(state, moves) {
    const tKey = findTigerKey(state.board);
    const tPos = tKey ? parseKey(tKey) : { r: 2, c: 2 };
    const scored = moves.map((mv) => {
      let prio = 0;
      if (mv.finishChain) {
        prio = -50;
      } else if (state.turn === 'T') {
        if (mv.capture) prio += 1000;
        // Prefer stepping toward more open spots / center
        const toKey = nodeKey(mv.to.r, mv.to.c);
        prio += (ADJ[toKey] ? ADJ[toKey].length : 0) * 6;
      } else {
        // Buffalo: prefer moving closer to tiger & keeping cohesion
        const dBefore = Math.abs(mv.from.r - tPos.r) + Math.abs(mv.from.c - tPos.c);
        const dAfter = Math.abs(mv.to.r - tPos.r) + Math.abs(mv.to.c - tPos.c);
        prio += (dBefore - dAfter) * 20;
        if (mv.to.r < mv.from.r) prio += 10;
        const toKey = nodeKey(mv.to.r, mv.to.c);
        const nbs = ADJ[toKey] || [];
        let sup = 0;
        for (let i = 0; i < nbs.length; i++) {
          if (state.board[nbs[i]] === 'B') sup++;
        }
        prio += sup * 8;
        if (dAfter === 1) prio += 18;
      }
      return { mv, prio };
    });
    scored.sort((a, b) => b.prio - a.prio);
    return scored.map((x) => x.mv);
  }

  function getSearchCandidates(state) {
    const legal = getLegalMoves(state);
    if (state.turn === 'T' && state.chainNode) {
      // Allow choosing to end multi-jump early if stopping is safer
      return legal.concat([{ finishChain: true }]);
    }
    return legal;
  }

  function applyCandidate(state, mv) {
    if (mv.finishChain) return finishChain(state);
    return applyMove(state, mv);
  }

  function alphabeta(state, depth, alpha, beta, chainDepth) {
    if (state.winner) {
      if (state.winner === 'T') return 100000 + depth * 50;
      if (state.winner === 'B') return -100000 - depth * 50;
      return 0;
    }
    if (depth <= 0 && !state.chainNode) {
      return evaluate(state);
    }
    if (chainDepth >= 4) {
      return evaluate(state);
    }

    const raw = getSearchCandidates(state);
    if (raw.length === 0) {
      return evaluate(state);
    }

    const candidates = depth >= 2 ? orderMoves(state, raw) : raw;
    const maximizing = state.turn === 'T';

    if (maximizing) {
      let best = -Infinity;
      for (let i = 0; i < candidates.length; i++) {
        const mv = candidates[i];
        const next = applyCandidate(state, mv);
        if (!next) continue;
        const stayTurn = next.turn === 'T' && Boolean(next.chainNode);
        const val = alphabeta(
          next,
          stayTurn ? depth : depth - 1,
          alpha,
          beta,
          stayTurn ? chainDepth + 1 : 0
        );
        if (val > best) best = val;
        if (val > alpha) alpha = val;
        if (beta <= alpha) break;
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < candidates.length; i++) {
        const mv = candidates[i];
        const next = applyCandidate(state, mv);
        if (!next) continue;
        const val = alphabeta(next, depth - 1, alpha, beta, 0);
        if (val < best) best = val;
        if (val < beta) beta = val;
        if (beta <= alpha) break;
      }
      return best;
    }
  }

  function getBestMove(state, difficulty = 'medium') {
    if (!state || state.winner) return null;
    const candidates = orderMoves(state, getSearchCandidates(state));
    if (candidates.length === 0) return null;
    if (candidates.length === 1) return candidates[0];

    const depth =
      difficulty === 'easy' ? 1 : difficulty === 'hard' ? 4 : 3;
    const maximizing = state.turn === 'T';

    const scored = [];
    let alpha = -Infinity;
    let beta = Infinity;

    for (let i = 0; i < candidates.length; i++) {
      const mv = candidates[i];
      const next = applyCandidate(state, mv);
      if (!next) continue;
      const stayTurn = next.turn === 'T' && Boolean(next.chainNode);
      const val = alphabeta(
        next,
        stayTurn ? depth : depth - 1,
        alpha,
        beta,
        stayTurn ? 1 : 0
      );
      scored.push({ mv, val });
      if (maximizing) {
        if (val > alpha) alpha = val;
      } else {
        if (val < beta) beta = val;
      }
    }

    if (scored.length === 0) return candidates[0];
    scored.sort((a, b) => (maximizing ? b.val - a.val : a.val - b.val));

    if (difficulty === 'easy') {
      const pool = Math.min(3, scored.length);
      // 45% pick top, otherwise sample among top 3 for approachable play
      if (Math.random() < 0.45) return scored[0].mv;
      return scored[Math.floor(Math.random() * pool)].mv;
    }

    // Small random tie-break among moves within tiny margin of best
    const bestVal = scored[0].val;
    const margin = difficulty === 'hard' ? 0 : 12;
    const top = scored.filter((x) => Math.abs(x.val - bestVal) <= margin);
    return top[Math.floor(Math.random() * top.length)].mv;
  }

  return {
    ROWS,
    COLS,
    DRAW_HALF_MOVES,
    MIN_BUFFALOES_TO_TRAP,
    NODES,
    ADJ,
    EDGES,
    nodeKey,
    parseKey,
    isCaveNode,
    isMainNode,
    hasEdge,
    createInitialState,
    cloneState,
    getLegalMoves,
    applyMove,
    finishChain,
    getStatus,
    getBestMove
  };
})();

export const cohumGame = (() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const BOARD_W = 500;
  const BOARD_H = 660;
  const STEP_X = 96;
  const STEP_Y = 92;
  const ORIGIN_X = 58;
  const ORIGIN_Y = 56;

  const iconSvg = `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="4" y="4" width="56" height="56" rx="16" fill="#F2DEC1" stroke="#8C5425" stroke-width="2.5"/>
      <polygon points="32,10 47,25 32,40 17,25" fill="#E6BC8A" fill-opacity="0.55" stroke="#8C5425" stroke-width="2"/>
      <line x1="32" y1="10" x2="32" y2="40" stroke="#8C5425" stroke-width="1.6"/>
      <circle cx="32" cy="24" r="11" fill="#D46B27" stroke="#5A280A" stroke-width="2"/>
      <path d="M24 17l-2-5 5 2M40 17l2-5-5 2" fill="#D46B27" stroke="#5A280A" stroke-width="1.6" stroke-linejoin="round"/>
      <path d="M29 19l3 2 3-2M25 25l3-1M39 25l-3-1" stroke="#3B1A06" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="28" cy="23.5" r="1.4" fill="#FFF7DF"/>
      <circle cx="36" cy="23.5" r="1.4" fill="#FFF7DF"/>
      <path d="M30 27.5h4l-2 2.2z" fill="#3B1A06"/>
      <circle cx="19" cy="48" r="7.5" fill="#1F6B56" stroke="#113F32" stroke-width="1.8"/>
      <path d="M14.5 46.5c1.5-2.6 7.5-2.6 9 0" stroke="#EFE6D5" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="32" cy="48" r="7.5" fill="#1F6B56" stroke="#113F32" stroke-width="1.8"/>
      <path d="M27.5 46.5c1.5-2.6 7.5-2.6 9 0" stroke="#EFE6D5" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="45" cy="48" r="7.5" fill="#1F6B56" stroke="#113F32" stroke-width="1.8"/>
      <path d="M40.5 46.5c1.5-2.6 7.5-2.6 9 0" stroke="#EFE6D5" stroke-width="1.8" stroke-linecap="round"/>
    </svg>
  `.trim();

  const rulesHtml = `
    <p><strong>Cờ Hùm</strong> (còn gọi là <em>Cờ Hổ</em>) là trò chơi dân gian đối kháng bất đối xứng thú vị của Việt Nam giữa <strong>1 con Hùm</strong> và <strong>15 con Trâu</strong>.</p>
    <h4>Mục tiêu</h4>
    <ul>
      <li><strong>Phe Trâu (15 quân):</strong> Phối hợp vây kín để <strong>Hùm hết đường đi</strong>.</li>
      <li><strong>Phe Hùm (1 quân):</strong> Nhảy ăn cho đến khi chỉ còn <strong>từ 5 con Trâu trở xuống</strong> (không đủ sức vây).</li>
      <li>Hòa nếu trải qua <strong>80 nước đi liên tiếp</strong> không có quân nào bị ăn.</li>
    </ul>
    <h4>Cách đi</h4>
    <ul>
      <li><strong>Hùm đi trước</strong> từ trung tâm <em>Hang Hùm</em>.</li>
      <li><strong>Trâu:</strong> Mỗi lượt đi 1 bước dọc theo đường nối đến giao điểm trống liền kề (không được ăn quân).</li>
      <li><strong>Hùm:</strong> Đi 1 bước đến giao điểm trống liền kề, <em>hoặc</em> <strong>nhảy thẳng qua 1 con Trâu</strong> sang giao điểm trống phía sau theo cùng 1 đường thẳng để ăn Trâu đó.</li>
      <li><strong>Ăn liên hoàn:</strong> Nếu sau khi nhảy ăn vẫn còn cơ hội nhảy ăn tiếp, Hùm được phép ăn tiếp nhiều Trâu trong 1 lượt (hoặc bấm <em>Kết thúc lượt</em> để dừng sớm).</li>
    </ul>
    <h4>Mẹo nhỏ</h4>
    <ul>
      <li>Phe Trâu nên <strong>đi sát nhau tạo hậu thuẫn</strong> — tránh đứng lẻ tạo khoảng trống phía sau cho Hùm nhảy qua.</li>
      <li>Phe Hùm nên sớm thoát khỏi <em>Hang Hùm</em> để giữ nhiều đường thoát và săn các con Trâu tách đàn.</li>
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
      key: 'playerSide',
      label: 'Chọn phe',
      type: 'segmented',
      defaultValue: 'B',
      showWhen: { key: 'mode', value: 'ai' },
      options: [
        { value: 'B', label: 'Phe Trâu (15)' },
        { value: 'T', label: 'Phe Hùm (1)' }
      ]
    }
  ];

  function createSvgEl(tag, attrs) {
    const el = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      for (const k in attrs) {
        el.setAttribute(k, String(attrs[k]));
      }
    }
    return el;
  }

  function posFor(r, c, flipped) {
    const x = ORIGIN_X + c * STEP_X;
    const y = ORIGIN_Y + r * STEP_Y;
    return flipped ? { x: BOARD_W - x, y: BOARD_H - y } : { x, y };
  }

  function tigerGlyphSvg(x, y, radius, isSelected, isHint) {
    const g = createSvgEl('g', {
      class: `ch-piece ch-tiger${isSelected ? ' is-selected' : ''}${isHint ? ' is-hint' : ''}`,
      transform: `translate(${x}, ${y})`
    });

    if (isSelected) {
      g.appendChild(createSvgEl('circle', { r: radius + 7, class: 'ch-sel-ring' }));
    }

    // Drop shadow
    g.appendChild(createSvgEl('circle', { cy: 4, r: radius, fill: 'rgba(30, 18, 8, 0.34)' }));
    // Outer brass/wood rim
    g.appendChild(createSvgEl('circle', { r: radius, fill: 'url(#ch-tiger-grad)', stroke: '#5C2408', 'stroke-width': 2.6 }));
    // Inner gold ring
    g.appendChild(createSvgEl('circle', { r: radius - 4, fill: 'none', stroke: 'rgba(255, 232, 175, 0.65)', 'stroke-width': 1.2 }));

    // Tiger ears
    g.appendChild(createSvgEl('path', {
      d: 'M -12 -9 L -16 -18 L -6 -13 Z M 12 -9 L 16 -18 L 6 -13 Z',
      fill: '#D97428',
      stroke: '#4A1B05',
      'stroke-width': 1.7,
      'stroke-linejoin': 'round'
    }));
    // Forehead stripes ("Vương" motif)
    g.appendChild(createSvgEl('path', {
      d: 'M -5 -13 L 5 -13 M -7 -8.5 L 7 -8.5 M 0 -13.5 L 0 -5.5',
      stroke: '#3B1504',
      'stroke-width': 2,
      'stroke-linecap': 'round'
    }));
    // Cheek stripes
    g.appendChild(createSvgEl('path', {
      d: 'M -16 1 L -10 2 M -15 6 L -9 5.5 M 16 1 L 10 2 M 15 6 L 9 5.5',
      stroke: '#3B1504',
      'stroke-width': 1.8,
      'stroke-linecap': 'round'
    }));
    // Eyes
    g.appendChild(createSvgEl('ellipse', { cx: -7.2, cy: -1.5, rx: 3.1, ry: 2.3, fill: '#FFF6D6', stroke: '#3B1504', 'stroke-width': 1.3 }));
    g.appendChild(createSvgEl('ellipse', { cx: 7.2, cy: -1.5, rx: 3.1, ry: 2.3, fill: '#FFF6D6', stroke: '#3B1504', 'stroke-width': 1.3 }));
    g.appendChild(createSvgEl('circle', { cx: -7.2, cy: -1.5, r: 1.3, fill: '#2B1206' }));
    g.appendChild(createSvgEl('circle', { cx: 7.2, cy: -1.5, r: 1.3, fill: '#2B1206' }));
    // Snout & nose
    g.appendChild(createSvgEl('ellipse', { cx: 0, cy: 6.5, rx: 7.5, ry: 5.5, fill: '#FBE8C8', opacity: 0.92 }));
    g.appendChild(createSvgEl('path', { d: 'M -3.5 3.6 L 3.5 3.6 L 0 7.6 Z', fill: '#3B1504' }));
    g.appendChild(createSvgEl('path', { d: 'M 0 7.6 Q -3 10.6 -5.5 9.2 M 0 7.6 Q 3 10.6 5.5 9.2', fill: 'none', stroke: '#3B1504', 'stroke-width': 1.5, 'stroke-linecap': 'round' }));

    return g;
  }

  function buffaloGlyphSvg(x, y, radius, isSelected, isThreat, isHint) {
    const g = createSvgEl('g', {
      class: `ch-piece ch-buffalo${isSelected ? ' is-selected' : ''}${isThreat ? ' is-threat' : ''}${isHint ? ' is-hint' : ''}`,
      transform: `translate(${x}, ${y})`
    });

    if (isSelected) {
      g.appendChild(createSvgEl('circle', { r: radius + 6, class: 'ch-sel-ring' }));
    }

    // Drop shadow
    g.appendChild(createSvgEl('circle', { cy: 3.5, r: radius, fill: 'rgba(14, 24, 20, 0.34)' }));
    // Ceramic jade-slate disc
    g.appendChild(createSvgEl('circle', { r: radius, fill: 'url(#ch-buff-grad)', stroke: isThreat ? '#C93A2B' : '#0E3328', 'stroke-width': isThreat ? 2.8 : 2.3 }));
    // Subtle rim highlight
    g.appendChild(createSvgEl('circle', { r: radius - 3.6, fill: 'none', stroke: 'rgba(232, 242, 236, 0.28)', 'stroke-width': 1.1 }));

    // Sweeping buffalo horns (ivory crescent)
    g.appendChild(createSvgEl('path', {
      d: 'M -15 -3 C -17 -13, -7 -16, -2 -10 C 0 -9.5, 0 -9.5, 2 -10 C 7 -16, 17 -13, 15 -3 C 12 -9, 6 -9.5, 3.5 -5.5 L -3.5 -5.5 C -6 -9.5, -12 -9, -15 -3 Z',
      fill: '#F2E8D5',
      stroke: '#21342D',
      'stroke-width': 1.1,
      'stroke-linejoin': 'round'
    }));
    // Broad buffalo head silhouette
    g.appendChild(createSvgEl('path', {
      d: 'M -9 -3.5 L 9 -3.5 L 6.5 9.5 Q 0 13.5 -6.5 9.5 Z',
      fill: '#E7DCC6',
      opacity: 0.92
    }));
    // Eyes
    g.appendChild(createSvgEl('circle', { cx: -4.2, cy: 1.5, r: 1.5, fill: '#16352C' }));
    g.appendChild(createSvgEl('circle', { cx: 4.2, cy: 1.5, r: 1.5, fill: '#16352C' }));
    // Nostrils & ring
    g.appendChild(createSvgEl('circle', { cx: -2.4, cy: 7.4, r: 1.2, fill: '#16352C' }));
    g.appendChild(createSvgEl('circle', { cx: 2.4, cy: 7.4, r: 1.2, fill: '#16352C' }));
    g.appendChild(createSvgEl('path', {
      d: 'M -2.6 9.5 Q 0 12.2 2.6 9.5',
      fill: 'none',
      stroke: '#B5842E',
      'stroke-width': 1.6,
      'stroke-linecap': 'round'
    }));

    return g;
  }

  function isValidSaved(saved) {
    if (!saved || !saved.state || !saved.state.board) return false;
    const keys = CoHumEngine.NODES.map((n) => n.key);
    for (let i = 0; i < keys.length; i++) {
      if (!(keys[i] in saved.state.board)) return false;
    }
    return saved.state.turn === 'T' || saved.state.turn === 'B';
  }

  function mount(container, config, api, savedState) {
    const mode = config.mode === 'pvp' ? 'pvp' : 'ai';
    const difficulty = config.difficulty || 'medium';
    const humanSide = config.playerSide === 'T' ? 'T' : 'B';
    const aiSide = humanSide === 'T' ? 'B' : 'T';

    let state;
    let history = [];
    let flipped = false;

    if (isValidSaved(savedState)) {
      state = CoHumEngine.cloneState(savedState.state);
      history = Array.isArray(savedState.history)
        ? savedState.history.map((s) => CoHumEngine.cloneState(s))
        : [];
      flipped = Boolean(savedState.flipped);
    } else {
      state = CoHumEngine.createInitialState();
      // If human chose Tiger in AI mode, flip board so cave is closer? Actually keeping cave on top is iconic & easy to read.
      flipped = false;
    }

    let selectedKey = null;
    let hintMove = null;
    let aiTimer = null;
    let gameOverTimer = null;
    let runToken = 0;
    let aiThinking = false;
    let destroyed = false;
    let gameOverAnnounced = false;

    // Build DOM
    container.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'game-cohum';

    const boardWrap = document.createElement('div');
    boardWrap.className = 'ch-board-wrap';

    const svg = createSvgEl('svg', {
      viewBox: `0 0 ${BOARD_W} ${BOARD_H}`,
      class: 'ch-board-svg',
      role: 'application',
      'aria-label': 'Bàn cờ Hùm 29 giao điểm'
    });

    const defs = createSvgEl('defs');
    // Bamboo/parchment board gradient
    const boardGrad = createSvgEl('linearGradient', { id: 'ch-board-grad', x1: '0', y1: '0', x2: '0.25', y2: '1' });
    boardGrad.appendChild(createSvgEl('stop', { offset: '0%', 'stop-color': 'var(--ch-paper-1)' }));
    boardGrad.appendChild(createSvgEl('stop', { offset: '55%', 'stop-color': 'var(--ch-paper-2)' }));
    boardGrad.appendChild(createSvgEl('stop', { offset: '100%', 'stop-color': 'var(--ch-paper-3)' }));
    defs.appendChild(boardGrad);

    // Tiger token radial gradient
    const tGrad = createSvgEl('radialGradient', { id: 'ch-tiger-grad', cx: '35%', cy: '28%', r: '75%' });
    tGrad.appendChild(createSvgEl('stop', { offset: '0%', 'stop-color': '#F7A94B' }));
    tGrad.appendChild(createSvgEl('stop', { offset: '55%', 'stop-color': '#D97428' }));
    tGrad.appendChild(createSvgEl('stop', { offset: '100%', 'stop-color': '#9E3E11' }));
    defs.appendChild(tGrad);

    // Buffalo token radial gradient
    const bGrad = createSvgEl('radialGradient', { id: 'ch-buff-grad', cx: '35%', cy: '28%', r: '75%' });
    bGrad.appendChild(createSvgEl('stop', { offset: '0%', 'stop-color': '#378C72' }));
    bGrad.appendChild(createSvgEl('stop', { offset: '60%', 'stop-color': '#1F6B56' }));
    bGrad.appendChild(createSvgEl('stop', { offset: '100%', 'stop-color': '#134235' }));
    defs.appendChild(bGrad);

    svg.appendChild(defs);

    const layerBg = createSvgEl('g', { class: 'ch-layer-bg' });
    const layerLines = createSvgEl('g', { class: 'ch-layer-lines' });
    const layerEffects = createSvgEl('g', { class: 'ch-layer-effects' });
    const layerPieces = createSvgEl('g', { class: 'ch-layer-pieces' });
    const layerTargets = createSvgEl('g', { class: 'ch-layer-targets' });
    const layerHit = createSvgEl('g', { class: 'ch-layer-hit' });

    svg.appendChild(layerBg);
    svg.appendChild(layerLines);
    svg.appendChild(layerEffects);
    svg.appendChild(layerPieces);
    svg.appendChild(layerTargets);
    svg.appendChild(layerHit);

    // Chain-stop floating bar (only visible when tiger can stop multi-jump early)
    const chainBar = document.createElement('div');
    chainBar.className = 'ch-chain-bar';
    chainBar.hidden = true;

    const chainBtn = document.createElement('button');
    chainBtn.type = 'button';
    chainBtn.className = 'ch-chain-btn';
    chainBtn.textContent = 'Kết thúc lượt';
    chainBar.appendChild(chainBtn);

    boardWrap.appendChild(svg);
    boardWrap.appendChild(chainBar);
    root.appendChild(boardWrap);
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
      return state.turn === humanSide;
    }

    function diffLabel() {
      if (difficulty === 'easy') return 'Dễ';
      if (difficulty === 'hard') return 'Khó';
      return 'Trung bình';
    }

    function persistState() {
      if (state.winner) {
        api.saveState(null);
      } else {
        api.saveState({
          state: CoHumEngine.cloneState(state),
          history: history.slice(-40).map((s) => CoHumEngine.cloneState(s)),
          flipped
        });
      }
    }

    function drawStaticBoard() {
      layerBg.innerHTML = '';
      layerLines.innerHTML = '';
      layerHit.innerHTML = '';

      // Main wooden/bamboo frame plate
      layerBg.appendChild(createSvgEl('rect', {
        x: 10, y: 10, width: BOARD_W - 20, height: BOARD_H - 20, rx: 22,
        fill: 'url(#ch-board-grad)',
        stroke: 'var(--ch-frame)',
        'stroke-width': 6
      }));
      layerBg.appendChild(createSvgEl('rect', {
        x: 20, y: 20, width: BOARD_W - 40, height: BOARD_H - 40, rx: 14,
        fill: 'none',
        stroke: 'var(--ch-border-inner)',
        'stroke-width': 1.5,
        opacity: 0.7
      }));

      // Shaded Hang Hùm diamond
      const pTop = posFor(0, 2, flipped);
      const pLeft = posFor(1, 1, flipped);
      const pRight = posFor(1, 3, flipped);
      const pEnt = posFor(2, 2, flipped);

      layerBg.appendChild(createSvgEl('polygon', {
        points: `${pTop.x},${pTop.y} ${pRight.x},${pRight.y} ${pEnt.x},${pEnt.y} ${pLeft.x},${pLeft.y}`,
        class: 'ch-cave-fill'
      }));
      layerBg.appendChild(createSvgEl('polygon', {
        points: `${pTop.x},${pTop.y} ${pRight.x},${pRight.y} ${pEnt.x},${pEnt.y} ${pLeft.x},${pLeft.y}`,
        fill: 'none',
        class: 'ch-cave-border'
      }));

      // Soft cave label positioned cleanly inside Hang Hùm shoulder
      const labelY = flipped ? pTop.y + 34 : pTop.y - 16;
      const lbl = createSvgEl('text', {
        x: pTop.x,
        y: labelY,
        'text-anchor': 'middle',
        class: 'ch-cave-label'
      });
      lbl.textContent = 'HANG HÙM';
      layerBg.appendChild(lbl);

      // Subtle main 5x5 wooden border tint
      const mTL = posFor(2, 0, flipped);
      const mBR = posFor(6, 4, flipped);
      const rx = Math.min(mTL.x, mBR.x);
      const ry = Math.min(mTL.y, mBR.y);
      const rw = Math.abs(mBR.x - mTL.x);
      const rh = Math.abs(mBR.y - mTL.y);
      layerBg.appendChild(createSvgEl('rect', {
        x: rx, y: ry, width: rw, height: rh, rx: 4,
        class: 'ch-main-field'
      }));

      // Draw bamboo slats hint (decorative, ultra-subtle)
      for (let r = 2; r <= 6; r++) {
        const y = posFor(r, 0, flipped).y;
        layerBg.appendChild(createSvgEl('line', {
          x1: rx - 14, y1: y, x2: rx + rw + 14, y2: y,
          stroke: 'var(--ch-grain)',
          'stroke-width': 1
        }));
      }

      // Draw all graph edges
      for (let i = 0; i < CoHumEngine.EDGES.length; i++) {
        const e = CoHumEngine.EDGES[i];
        const a = posFor(e.a.r, e.a.c, flipped);
        const b = posFor(e.b.r, e.b.c, flipped);
        const isCaveEdge =
          CoHumEngine.isCaveNode(e.a.r, e.a.c) || CoHumEngine.isCaveNode(e.b.r, e.b.c);
        layerLines.appendChild(createSvgEl('line', {
          x1: a.x, y1: a.y, x2: b.x, y2: b.y,
          class: isCaveEdge ? 'ch-edge ch-edge-cave' : 'ch-edge'
        }));
      }

      // Draw intersection pegs + touch hit circles (>=44px on mobile)
      for (let i = 0; i < CoHumEngine.NODES.length; i++) {
        const n = CoHumEngine.NODES[i];
        const p = posFor(n.r, n.c, flipped);
        const isEntrance = n.r === 2 && n.c === 2;
        layerLines.appendChild(createSvgEl('circle', {
          cx: p.x, cy: p.y,
          r: isEntrance ? 7.5 : 5,
          class: isEntrance ? 'ch-peg ch-peg-entrance' : 'ch-peg'
        }));

        const hit = createSvgEl('circle', {
          cx: p.x, cy: p.y, r: 34,
          fill: 'transparent',
          class: 'ch-hit-node',
          'data-key': n.key,
          role: 'button',
          'aria-label': n.cave
            ? `Hang Hùm (${n.r},${n.c})`
            : `Ô (${n.r - 1},${n.c + 1})`
        });
        layerHit.appendChild(hit);
      }
    }

    function updateHud() {
      const st = CoHumEngine.getStatus(state);
      const topSide = mode === 'ai' ? aiSide : (flipped ? 'B' : 'T');
      const bottomSide = topSide === 'T' ? 'B' : 'T';

      function playerMeta(side) {
        const isHuman = mode === 'pvp' || side === humanSide;
        const name = side === 'T'
          ? (isHuman ? (mode === 'pvp' ? 'Phe Hùm' : 'Bạn · Hùm') : `Máy · Hùm (${diffLabel()})`)
          : (isHuman ? (mode === 'pvp' ? 'Phe Trâu' : 'Bạn · Trâu') : `Máy · Trâu (${diffLabel()})`);
        const score = side === 'T' ? `Ăn ${st.captured}` : `${st.buffaloes} Trâu`;
        return {
          name,
          avatar: side === 'T' ? '🐯' : '🐃',
          color: side === 'T' ? '#C46326' : '#1F6B56',
          score,
          active: !state.winner && state.turn === side,
          thinking: aiThinking && state.turn === side,
          capturedHtml: side === 'T'
            ? `${st.tigerMoves} đường đi${st.halfMoveClock > 0 ? ` · ${st.halfMoveClock}/80` : ''}`
            : `Mục tiêu: vây kín Hùm`
        };
      }

      let statusText = '';
      if (state.winner === 'T') {
        statusText = mode === 'ai'
          ? (humanSide === 'T' ? 'Bạn (Hùm) chiến thắng!' : 'Máy (Hùm) chiến thắng!')
          : 'Phe Hùm chiến thắng!';
      } else if (state.winner === 'B') {
        statusText = mode === 'ai'
          ? (humanSide === 'B' ? 'Bạn (Trâu) đã vây kín Hùm!' : 'Máy (Trâu) đã vây kín Hùm!')
          : 'Phe Trâu đã vây kín Hùm!';
      } else if (state.winner === 'draw') {
        statusText = 'Hòa cờ (80 nước không ăn)!';
      } else if (aiThinking) {
        statusText = 'Máy đang tính nước…';
      } else if (st.canFinishChain && isHumanTurn()) {
        statusText = 'Ăn liên hoàn! Chọn ô đỏ hoặc Kết thúc lượt';
      } else if (state.turn === 'T') {
        statusText = mode === 'ai'
          ? (humanSide === 'T' ? 'Lượt của bạn (Hùm)' : 'Lượt của máy (Hùm)')
          : 'Lượt Phe Hùm';
      } else {
        statusText = mode === 'ai'
          ? (humanSide === 'B' ? 'Lượt của bạn (Trâu)' : 'Lượt của máy (Trâu)')
          : 'Lượt Phe Trâu';
      }

      const canUndo =
        history.length > 0 &&
        !state.winner &&
        !aiThinking &&
        (mode === 'pvp' || history.some((s) => s.turn === humanSide));

      api.updateHud({
        topPlayer: playerMeta(topSide),
        bottomPlayer: playerMeta(bottomSide),
        statusText,
        canUndo,
        canHint: Boolean(!state.winner && isHumanTurn() && !aiThinking),
        canFlip: true
      });
    }

    function renderBoard() {
      layerEffects.innerHTML = '';
      layerPieces.innerHTML = '';
      layerTargets.innerHTML = '';

      const legal =
        !state.winner && isHumanTurn() && !aiThinking
          ? CoHumEngine.getLegalMoves(state)
          : [];

      // If tiger is in a multi-jump chain, force-select chainNode
      if (state.turn === 'T' && state.chainNode && isHumanTurn() && !state.winner) {
        selectedKey = CoHumEngine.nodeKey(state.chainNode.r, state.chainNode.c);
      } else if (selectedKey && state.board[selectedKey] !== state.turn) {
        selectedKey = null;
      }

      // Compute moves for selected piece
      const activeMoves = selectedKey
        ? legal.filter((m) => CoHumEngine.nodeKey(m.from.r, m.from.c) === selectedKey)
        : [];

      // Determine jumpable buffaloes when it's tiger's turn (subtle visual cue)
      const threatenedKeys = new Set();
      if (!state.winner && state.turn === 'T') {
        const allT = CoHumEngine.getLegalMoves(state);
        for (let i = 0; i < allT.length; i++) {
          if (allT[i].capture) {
            threatenedKeys.add(CoHumEngine.nodeKey(allT[i].capture.r, allT[i].capture.c));
          }
        }
      }

      // Last move trail
      if (state.lastMove) {
        const pFrom = posFor(state.lastMove.from.r, state.lastMove.from.c, flipped);
        const pTo = posFor(state.lastMove.to.r, state.lastMove.to.c, flipped);
        layerEffects.appendChild(createSvgEl('line', {
          x1: pFrom.x, y1: pFrom.y, x2: pTo.x, y2: pTo.y,
          class: state.lastMove.capture ? 'ch-last-line is-capture' : 'ch-last-line'
        }));
        layerEffects.appendChild(createSvgEl('circle', {
          cx: pFrom.x, cy: pFrom.y, r: 7,
          class: 'ch-last-dot'
        }));
        if (state.lastMove.capture) {
          const pCap = posFor(state.lastMove.capture.r, state.lastMove.capture.c, flipped);
          layerEffects.appendChild(createSvgEl('circle', {
            cx: pCap.x, cy: pCap.y, r: 10,
            class: 'ch-capture-mark'
          }));
        }
      }

      // Hint arrow / rings
      if (hintMove && !hintMove.finishChain && !state.winner && isHumanTurn()) {
        const pf = posFor(hintMove.from.r, hintMove.from.c, flipped);
        const pt = posFor(hintMove.to.r, hintMove.to.c, flipped);
        layerEffects.appendChild(createSvgEl('line', {
          x1: pf.x, y1: pf.y, x2: pt.x, y2: pt.y,
          class: 'ch-hint-line'
        }));
        layerEffects.appendChild(createSvgEl('circle', {
          cx: pt.x, cy: pt.y, r: 22,
          class: 'ch-hint-dest'
        }));
      }

      // Jump arc indicators for active tiger capture moves
      for (let i = 0; i < activeMoves.length; i++) {
        const mv = activeMoves[i];
        if (!mv.capture) continue;
        const pf = posFor(mv.from.r, mv.from.c, flipped);
        const pt = posFor(mv.to.r, mv.to.c, flipped);
        layerEffects.appendChild(createSvgEl('line', {
          x1: pf.x, y1: pf.y, x2: pt.x, y2: pt.y,
          class: 'ch-jump-guide'
        }));
      }

      // Render pieces
      for (let i = 0; i < CoHumEngine.NODES.length; i++) {
        const n = CoHumEngine.NODES[i];
        const val = state.board[n.key];
        if (!val) continue;
        const p = posFor(n.r, n.c, flipped);
        const isSel = selectedKey === n.key;
        const isHintFrom =
          hintMove && !hintMove.finishChain &&
          hintMove.from.r === n.r && hintMove.from.c === n.c;

        if (val === 'T') {
          layerPieces.appendChild(tigerGlyphSvg(p.x, p.y, 28, isSel, isHintFrom));
        } else {
          const isThreat = threatenedKeys.has(n.key);
          layerPieces.appendChild(buffaloGlyphSvg(p.x, p.y, 22, isSel, isThreat, isHintFrom));
        }
      }

      // Render legal destination markers for selected piece
      for (let i = 0; i < activeMoves.length; i++) {
        const mv = activeMoves[i];
        const p = posFor(mv.to.r, mv.to.c, flipped);
        if (mv.capture) {
          const cap = createSvgEl('g', { class: 'ch-target-jump' });
          cap.appendChild(createSvgEl('circle', { cx: p.x, cy: p.y, r: 22, class: 'ch-jump-ring-outer' }));
          cap.appendChild(createSvgEl('circle', { cx: p.x, cy: p.y, r: 9, class: 'ch-jump-ring-inner' }));
          layerTargets.appendChild(cap);
        } else {
          layerTargets.appendChild(createSvgEl('circle', {
            cx: p.x, cy: p.y, r: 10.5,
            class: 'ch-step-dot'
          }));
        }
      }

      // Chain finish pill visibility
      const showChainBtn = Boolean(!state.winner && state.turn === 'T' && state.chainNode && isHumanTurn() && !aiThinking);
      chainBar.hidden = !showChainBtn;
    }

    function render() {
      renderBoard();
      updateHud();
    }

    function announceGameOver() {
      if (gameOverAnnounced || !state.winner) return;
      gameOverAnnounced = true;
      api.saveState(null);
      api.playSound('win');
      api.vibrate([25, 45, 25]);

      const st = CoHumEngine.getStatus(state);
      let result = 'draw';
      let title = 'Hòa cờ!';
      let subtitle = '80 nước đi liên tiếp không có quân bị ăn.';

      if (state.winner === 'T') {
        result = mode === 'pvp' ? 'pvp' : (humanSide === 'T' ? 'win' : 'loss');
        title = mode === 'pvp' ? 'Phe Hùm chiến thắng!' : (humanSide === 'T' ? 'Bạn chiến thắng!' : 'Máy chiến thắng!');
        subtitle = `Chỉ còn ${st.buffaloes} Trâu trên bàn (đã ăn ${st.captured}).`;
      } else if (state.winner === 'B') {
        result = mode === 'pvp' ? 'pvp' : (humanSide === 'B' ? 'win' : 'loss');
        title = mode === 'pvp' ? 'Phe Trâu chiến thắng!' : (humanSide === 'B' ? 'Bạn chiến thắng!' : 'Máy chiến thắng!');
        subtitle = `Hùm đã bị vây kín, còn lại ${st.buffaloes} Trâu.`;
      }

      gameOverTimer = setTimeout(() => {
        if (destroyed) return;
        api.onGameOver({
          result,
          title,
          subtitle,
          summary: `Sau ${state.moveCount} nước đi`
        });
      }, 650);
    }

    function commitMove(mv) {
      const prev = CoHumEngine.cloneState(state);
      const next = CoHumEngine.applyMove(state, mv);
      if (!next) {
        api.playSound('invalid');
        api.vibrate(14);
        return false;
      }

      history.push(prev);
      state = next;
      hintMove = null;

      if (next.chainNode && next.turn === 'T') {
        selectedKey = CoHumEngine.nodeKey(next.chainNode.r, next.chainNode.c);
        api.playSound('capture');
        api.vibrate([14, 24, 18]);
        if (isHumanTurn()) {
          api.showToast('Ăn liên hoàn! Nhảy tiếp hoặc Kết thúc lượt');
        }
      } else {
        selectedKey = null;
        if (next.lastMove && next.lastMove.capture) {
          api.playSound('capture');
          api.vibrate([14, 22]);
        } else {
          api.playSound('woodTap');
          api.vibrate(9);
        }
      }

      persistState();
      render();

      if (state.winner) {
        announceGameOver();
      } else {
        maybeScheduleAi();
      }
      return true;
    }

    function commitFinishChain() {
      if (destroyed || state.winner || !state.chainNode || state.turn !== 'T') return;
      const prev = CoHumEngine.cloneState(state);
      const next = CoHumEngine.finishChain(state);
      if (!next) return;

      history.push(prev);
      state = next;
      selectedKey = null;
      hintMove = null;
      api.playSound('woodTap');
      api.vibrate(8);

      persistState();
      render();

      if (state.winner) {
        announceGameOver();
      } else {
        maybeScheduleAi();
      }
    }

    function maybeScheduleAi() {
      if (destroyed || state.winner || mode !== 'ai' || state.turn !== aiSide) return;
      const token = ++runToken;
      aiThinking = true;
      render();

      const delay = state.chainNode ? 420 : difficulty === 'hard' ? 380 : 280;
      aiTimer = setTimeout(() => {
        aiTimer = null;
        if (destroyed || token !== runToken || state.winner || state.turn !== aiSide) return;
        const mv = CoHumEngine.getBestMove(state, difficulty);
        aiThinking = false;
        if (!mv) {
          render();
          return;
        }
        if (mv.finishChain) {
          commitFinishChain();
        } else {
          commitMove(mv);
        }
      }, delay);
    }

    function onNodeClick(e) {
      if (destroyed) return;
      const target = e.target.closest('.ch-hit-node');
      if (!target) return;
      if (state.winner || !isHumanTurn() || aiThinking) {
        if (!state.winner && aiThinking) {
          api.showToast('Đợi máy đi xong nhé!');
        }
        return;
      }

      const key = target.dataset.key;
      if (!key) return;
      const val = state.board[key];
      const legal = CoHumEngine.getLegalMoves(state);

      // In tiger multi-jump chain: only allow valid jump destination
      if (state.turn === 'T' && state.chainNode) {
        const jumpMove = legal.find((m) => CoHumEngine.nodeKey(m.to.r, m.to.c) === key);
        if (jumpMove) {
          commitMove(jumpMove);
        } else if (key !== CoHumEngine.nodeKey(state.chainNode.r, state.chainNode.c)) {
          api.playSound('invalid');
          api.showToast('Chọn ô đỏ để ăn tiếp hoặc bấm Kết thúc lượt');
        }
        return;
      }

      // If a piece is already selected and clicked node is a legal move destination
      if (selectedKey) {
        const chosen = legal.find(
          (m) =>
            CoHumEngine.nodeKey(m.from.r, m.from.c) === selectedKey &&
            CoHumEngine.nodeKey(m.to.r, m.to.c) === key
        );
        if (chosen) {
          commitMove(chosen);
          return;
        }
      }

      // Clicking own piece selects it
      if (val === state.turn) {
        const hasMoves = legal.some((m) => CoHumEngine.nodeKey(m.from.r, m.from.c) === key);
        if (!hasMoves) {
          api.playSound('invalid');
          api.vibrate(12);
          api.showToast('Quân này hiện bị chặn không đi được');
          return;
        }
        selectedKey = selectedKey === key ? null : key;
        api.playSound('woodTap');
        render();
        return;
      }

      // Convenience: if it's Tiger's turn (only 1 tiger!), tapping a valid destination moves it directly!
      if (state.turn === 'T' && val === null) {
        const tMove = legal.find((m) => CoHumEngine.nodeKey(m.to.r, m.to.c) === key);
        if (tMove) {
          commitMove(tMove);
          return;
        }
      }

      if (selectedKey) {
        selectedKey = null;
        render();
      }
    }

    function onChainBtnClick() {
      if (!isHumanTurn() || aiThinking) return;
      commitFinishChain();
    }

    svg.addEventListener('click', onNodeClick);
    chainBtn.addEventListener('click', onChainBtnClick);

    function undo() {
      if (destroyed || history.length === 0 || state.winner) return;
      cancelTimers();
      hintMove = null;
      selectedKey = null;

      if (mode === 'pvp') {
        state = history.pop();
      } else {
        // Pop back to the last snapshot where it was human's turn (handles AI multi-jump cleanly)
        let restored = null;
        while (history.length > 0) {
          const snap = history.pop();
          if (snap.turn === humanSide) {
            restored = snap;
            break;
          }
        }
        if (!restored) {
          api.showToast('Không thể đi lại thêm!');
          render();
          return;
        }
        state = restored;
      }

      if (state.turn === 'T' && state.chainNode) {
        selectedKey = CoHumEngine.nodeKey(state.chainNode.r, state.chainNode.c);
      }

      gameOverAnnounced = false;
      persistState();
      api.playSound('woodTap');
      render();
      maybeScheduleAi();
    }

    function hint() {
      if (destroyed || state.winner || !isHumanTurn() || aiThinking) return;
      const mv = CoHumEngine.getBestMove(state, 'hard');
      if (!mv) return;
      if (mv.finishChain) {
        hintMove = mv;
        api.playSound('woodTap');
        api.showToast('Gợi ý: Nên kết thúc lượt để tránh bị vây');
        render();
        return;
      }
      hintMove = mv;
      selectedKey = CoHumEngine.nodeKey(mv.from.r, mv.from.c);
      api.playSound('woodTap');
      api.showToast(
        mv.capture
          ? 'Gợi ý: Nhảy ăn quân Trâu!'
          : state.turn === 'T'
            ? 'Gợi ý: Di chuyển Hùm giữ đường thoáng'
            : 'Gợi ý: Tiến quân Trâu vây Hùm'
      );
      render();
    }

    function flip() {
      if (destroyed) return;
      flipped = !flipped;
      api.playSound('flip');
      drawStaticBoard();
      persistState();
      render();
    }

    function restart() {
      cancelTimers();
      selectedKey = null;
      hintMove = null;
      gameOverAnnounced = false;
      history = [];
      state = CoHumEngine.createInitialState();
      api.saveState(null);
      render();
      maybeScheduleAi();
    }

    function destroy() {
      destroyed = true;
      cancelTimers();
      svg.removeEventListener('click', onNodeClick);
      chainBtn.removeEventListener('click', onChainBtnClick);
      container.innerHTML = '';
    }

    drawStaticBoard();
    // Auto-select the single tiger if it's human tiger's turn
    if (state.turn === 'T' && isHumanTurn()) {
      const st = CoHumEngine.getStatus(state);
      if (st.tigerPos) selectedKey = CoHumEngine.nodeKey(st.tigerPos.r, st.tigerPos.c);
    }
    render();
    if (state.winner) {
      announceGameOver();
    } else {
      maybeScheduleAi();
    }

    return { undo, hint, flip, restart, destroy };
  }

  return {
    id: 'cohum',
    name: 'Cờ Hùm',
    subtitle: '1 Hùm săn mồi đấu 15 Trâu vây kín',
    category: 'folk',
    categories: ['folk', 'strategy'],
    playersLabel: '1–2 người',
    durationLabel: '5–15 phút',
    accentColor: '#C46326',
    iconSvg,
    rulesHtml,
    setupOptions,
    mount
  };
})();

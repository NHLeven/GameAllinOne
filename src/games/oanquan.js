export const OAnQuanEngine = (() => {
  const PIT_COUNT = 12;
  const BOTTOM_PITS = [1, 2, 3, 4, 5];
  const TOP_PITS = [7, 8, 9, 10, 11];
  const QUAN_PITS = [0, 6];

  function isQuanPit(i) {
    return i === 0 || i === 6;
  }

  function playerPits(player) {
    return player === 0 ? BOTTOM_PITS : TOP_PITS;
  }

  function isPlayerPit(player, pit) {
    if (player === 0) return pit >= 1 && pit <= 5;
    if (player === 1) return pit >= 7 && pit <= 11;
    return false;
  }

  function clonePits(pits) {
    const out = new Array(PIT_COUNT);
    for (let i = 0; i < PIT_COUNT; i++) {
      out[i] = { dan: pits[i].dan, quan: pits[i].quan };
    }
    return out;
  }

  function cloneState(state) {
    return {
      pits: clonePits(state.pits),
      turn: state.turn,
      captured: [
        { dan: state.captured[0].dan, quan: state.captured[0].quan },
        { dan: state.captured[1].dan, quan: state.captured[1].quan }
      ],
      debt: [state.debt[0] || 0, state.debt[1] || 0],
      quanValue: state.quanValue === 5 ? 5 : 10,
      winner: state.winner === undefined ? null : state.winner,
      moveCount: state.moveCount || 0,
      lastMove: state.lastMove
        ? {
            player: state.lastMove.player,
            pit: state.lastMove.pit,
            dir: state.lastMove.dir,
            capturedDan: state.lastMove.capturedDan,
            capturedQuan: state.lastMove.capturedQuan,
            refilled: state.lastMove.refilled
              ? { ...state.lastMove.refilled }
              : null
          }
        : null
    };
  }

  function createInitialState(options = {}) {
    const rawQv = Number(options && options.quanValue);
    const quanValue = rawQv === 5 ? 5 : 10;
    const pits = new Array(PIT_COUNT);
    for (let i = 0; i < PIT_COUNT; i++) {
      if (isQuanPit(i)) {
        pits[i] = { dan: 0, quan: 1 };
      } else {
        pits[i] = { dan: 5, quan: 0 };
      }
    }
    return {
      pits,
      turn: 0,
      captured: [
        { dan: 0, quan: 0 },
        { dan: 0, quan: 0 }
      ],
      debt: [0, 0],
      quanValue,
      winner: null,
      moveCount: 0,
      lastMove: null
    };
  }

  function getScores(state) {
    const qv = state.quanValue === 5 ? 5 : 10;
    const d0 = state.debt[0] || 0;
    const d1 = state.debt[1] || 0;
    const s0 = state.captured[0].dan + state.captured[0].quan * qv - d0 + d1;
    const s1 = state.captured[1].dan + state.captured[1].quan * qv - d1 + d0;
    return [s0, s1];
  }

  function countSideDan(pits, player) {
    const list = playerPits(player);
    let total = 0;
    for (let i = 0; i < list.length; i++) {
      total += pits[list[i]].dan;
    }
    return total;
  }

  function bothQuanEmpty(pits) {
    return (
      pits[0].dan === 0 &&
      pits[0].quan === 0 &&
      pits[6].dan === 0 &&
      pits[6].quan === 0
    );
  }

  function getLegalMoves(state) {
    if (!state || state.winner !== null) return [];
    const list = playerPits(state.turn);
    const moves = [];
    for (let i = 0; i < list.length; i++) {
      const pit = list[i];
      if (state.pits[pit].dan > 0) {
        moves.push({ pit, dir: 1 });
        moves.push({ pit, dir: -1 });
      }
    }
    return moves;
  }

  function snap(state) {
    return {
      pits: clonePits(state.pits),
      captured: [
        { dan: state.captured[0].dan, quan: state.captured[0].quan },
        { dan: state.captured[1].dan, quan: state.captured[1].quan }
      ],
      debt: [state.debt[0], state.debt[1]]
    };
  }

  function finishGame(next) {
    for (let i = 0; i < BOTTOM_PITS.length; i++) {
      const p = BOTTOM_PITS[i];
      next.captured[0].dan += next.pits[p].dan;
      next.pits[p].dan = 0;
    }
    for (let i = 0; i < TOP_PITS.length; i++) {
      const p = TOP_PITS[i];
      next.captured[1].dan += next.pits[p].dan;
      next.pits[p].dan = 0;
    }
    // Also sweep any remaining stones in quan pits if game ended by starvation
    for (let i = 0; i < QUAN_PITS.length; i++) {
      const qp = QUAN_PITS[i];
      if (next.pits[qp].dan > 0 || next.pits[qp].quan > 0) {
        // Assign leftover quan pit stones to nearest owner only if starved
        next.pits[qp].dan = 0;
        next.pits[qp].quan = 0;
      }
    }
    const [s0, s1] = getScores(next);
    if (s0 > s1) next.winner = 0;
    else if (s1 > s0) next.winner = 1;
    else next.winner = 'draw';
  }

  function runMove(state, pit, dir, recordSteps) {
    if (state.winner !== null) {
      throw new Error('Ván đấu đã kết thúc');
    }
    if (dir !== 1 && dir !== -1) {
      throw new Error('Hướng rải không hợp lệ');
    }
    if (!isPlayerPit(state.turn, pit) || state.pits[pit].dan <= 0) {
      throw new Error('Ô được chọn không hợp lệ');
    }

    const next = cloneState(state);
    const player = next.turn;
    const other = 1 - player;
    const steps = recordSteps ? [] : null;

    let pos = pit;
    let hand = next.pits[pos].dan;
    next.pits[pos].dan = 0;

    if (recordSteps) {
      steps.push({
        type: 'pickup',
        pit: pos,
        count: hand,
        hand,
        snapshot: snap(next)
      });
    }

    let capturedDan = 0;
    let capturedQuan = 0;
    let safety = 0;

    while (hand > 0 && safety++ < 260) {
      while (hand > 0) {
        pos = (pos + dir + PIT_COUNT) % PIT_COUNT;
        next.pits[pos].dan += 1;
        hand -= 1;
        if (recordSteps) {
          steps.push({
            type: 'drop',
            pit: pos,
            hand,
            snapshot: snap(next)
          });
        }
      }

      const nextPos = (pos + dir + PIT_COUNT) % PIT_COUNT;
      if (isQuanPit(nextPos)) {
        if (recordSteps) {
          steps.push({
            type: 'stop',
            pit: nextPos,
            reason: 'quan',
            snapshot: snap(next)
          });
        }
        break;
      }

      const np = next.pits[nextPos];
      if (np.dan + np.quan > 0) {
        hand = np.dan;
        np.dan = 0;
        pos = nextPos;
        if (recordSteps) {
          steps.push({
            type: 'continue',
            pit: nextPos,
            count: hand,
            hand,
            snapshot: snap(next)
          });
        }
      } else {
        // Combo capture: skip empty pit, eat non-empty pit, repeat!
        let emptyPos = nextPos;
        let eatPos = (emptyPos + dir + PIT_COUNT) % PIT_COUNT;
        let ateAny = false;
        let eatSafety = 0;

        while (
          eatSafety++ < 6 &&
          next.pits[emptyPos].dan + next.pits[emptyPos].quan === 0 &&
          next.pits[eatPos].dan + next.pits[eatPos].quan > 0
        ) {
          const ep = next.pits[eatPos];
          const gotDan = ep.dan;
          const gotQuan = ep.quan;
          ep.dan = 0;
          ep.quan = 0;
          next.captured[player].dan += gotDan;
          next.captured[player].quan += gotQuan;
          capturedDan += gotDan;
          capturedQuan += gotQuan;
          ateAny = true;

          if (recordSteps) {
            steps.push({
              type: 'eat',
              emptyPit: emptyPos,
              pit: eatPos,
              dan: gotDan,
              quan: gotQuan,
              totalDan: capturedDan,
              totalQuan: capturedQuan,
              snapshot: snap(next)
            });
          }

          emptyPos = (eatPos + dir + PIT_COUNT) % PIT_COUNT;
          eatPos = (emptyPos + dir + PIT_COUNT) % PIT_COUNT;
        }

        if (!ateAny && recordSteps) {
          steps.push({
            type: 'stop',
            pit: emptyPos,
            reason: 'double-empty',
            snapshot: snap(next)
          });
        }
        break;
      }
    }

    let refilled = null;
    next.moveCount = (next.moveCount || 0) + 1;

    if (bothQuanEmpty(next.pits)) {
      finishGame(next);
      if (recordSteps) {
        steps.push({
          type: 'sweep',
          winner: next.winner,
          snapshot: snap(next)
        });
      }
    } else {
      next.turn = other;
      if (countSideDan(next.pits, other) === 0) {
        // Rải lại quân / Vay quân (need up to 5 dân)
        const need = 5;
        const ownAvail = next.captured[other].dan;
        const fromOwn = Math.min(need, ownAvail);
        next.captured[other].dan -= fromOwn;

        let borrowed = 0;
        const shortage = need - fromOwn;
        if (shortage > 0) {
          const oppAvail = next.captured[player].dan;
          borrowed = Math.min(shortage, oppAvail);
          next.captured[player].dan -= borrowed;
          next.debt[other] += borrowed;
        }

        const totalPlaced = fromOwn + borrowed;
        const side = playerPits(other);
        const placedPits = [];
        for (let i = 0; i < totalPlaced && i < side.length; i++) {
          next.pits[side[i]].dan += 1;
          placedPits.push(side[i]);
        }

        refilled = {
          player: other,
          fromOwn,
          borrowed,
          totalPlaced,
          pits: placedPits
        };

        if (totalPlaced === 0) {
          // Neither player has any dân left to refill: end game cleanly
          finishGame(next);
          if (recordSteps) {
            steps.push({
              type: 'sweep',
              winner: next.winner,
              snapshot: snap(next)
            });
          }
        } else if (recordSteps) {
          steps.push({
            type: 'refill',
            player: other,
            fromOwn,
            borrowed,
            totalPlaced,
            pits: placedPits,
            snapshot: snap(next)
          });
        }
      }
    }

    next.lastMove = {
      player,
      pit,
      dir,
      capturedDan,
      capturedQuan,
      refilled
    };

    return {
      nextState: next,
      steps: steps || [],
      capturedDan,
      capturedQuan,
      refilled
    };
  }

  function simulateMove(state, pit, dir) {
    return runMove(state, pit, dir, true);
  }

  function applyMove(state, pit, dir) {
    return runMove(state, pit, dir, false).nextState;
  }

  // ---- AI: Alpha-Beta Minimax ----
  function evaluate(state, rootPlayer) {
    const opp = 1 - rootPlayer;
    const [s0, s1] = getScores(state);
    const myScore = rootPlayer === 0 ? s0 : s1;
    const oppScore = opp === 0 ? s0 : s1;

    if (state.winner !== null) {
      if (state.winner === rootPlayer) return 10000 + (myScore - oppScore) * 10;
      if (state.winner === opp) return -10000 + (myScore - oppScore) * 10;
      return 0;
    }

    let score = (myScore - oppScore) * 16;

    const myDan = countSideDan(state.pits, rootPlayer);
    const oppDan = countSideDan(state.pits, opp);
    score += (myDan - oppDan) * 1.4;

    // Slight bonus for keeping Quan intact when behind, or capturing when ahead
    const quanRemaining =
      (state.pits[0].quan > 0 ? 1 : 0) + (state.pits[6].quan > 0 ? 1 : 0);
    if (quanRemaining > 0) {
      // Check immediate exposure of Quan to opponent (penalize if an empty pit sits adjacent to Quan)
      const qVal = state.quanValue === 5 ? 5 : 10;
      const myEdgeLeft = rootPlayer === 0 ? 1 : 11;
      const myEdgeRight = rootPlayer === 0 ? 5 : 7;
      if (state.pits[0].quan + state.pits[0].dan > 0 && state.pits[myEdgeLeft].dan === 0) {
        score -= qVal * 0.45;
      }
      if (state.pits[6].quan + state.pits[6].dan > 0 && state.pits[myEdgeRight].dan === 0) {
        score -= qVal * 0.45;
      }
    }

    return score;
  }

  function getBestMove(state, difficulty = 'medium') {
    const moves = getLegalMoves(state);
    if (moves.length === 0) return null;
    if (moves.length === 1) return moves[0];

    const rootPlayer = state.turn;
    const depth = difficulty === 'easy' ? 2 : difficulty === 'hard' ? 6 : 4;
    const noise = difficulty === 'easy' ? 26 : difficulty === 'hard' ? 0 : 3;
    const maxNodes = difficulty === 'hard' ? 26000 : 12000;
    let nodes = 0;

    function orderMoves(st, list) {
      const scored = new Array(list.length);
      for (let i = 0; i < list.length; i++) {
        const m = list[i];
        const res = runMove(st, m.pit, m.dir, false);
        const capBonus = res.capturedQuan * 80 + res.capturedDan * 6;
        scored[i] = { move: m, next: res.nextState, key: capBonus };
      }
      scored.sort((a, b) => b.key - a.key);
      return scored;
    }

    function alphabeta(st, d, alpha, beta) {
      nodes++;
      if (d <= 0 || st.winner !== null || nodes >= maxNodes) {
        return evaluate(st, rootPlayer);
      }

      const legal = getLegalMoves(st);
      if (legal.length === 0) {
        return evaluate(st, rootPlayer);
      }

      const isMax = st.turn === rootPlayer;
      const ordered = d >= 2 ? orderMoves(st, legal) : null;

      if (isMax) {
        let best = -Infinity;
        for (let i = 0; i < legal.length; i++) {
          const child = ordered
            ? ordered[i].next
            : runMove(st, legal[i].pit, legal[i].dir, false).nextState;
          const val = alphabeta(child, d - 1, alpha, beta);
          if (val > best) best = val;
          if (val > alpha) alpha = val;
          if (beta <= alpha) break;
        }
        return best;
      } else {
        let best = Infinity;
        for (let i = 0; i < legal.length; i++) {
          const child = ordered
            ? ordered[i].next
            : runMove(st, legal[i].pit, legal[i].dir, false).nextState;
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
      if (noise > 0) {
        val += (Math.random() - 0.5) * noise;
      }
      if (val > bestScore) {
        bestScore = val;
        bestMove = entry.move;
      }
      if (val > alpha && noise === 0) alpha = val;
    }

    return bestMove;
  }

  return {
    PIT_COUNT,
    BOTTOM_PITS,
    TOP_PITS,
    QUAN_PITS,
    createInitialState,
    cloneState,
    getLegalMoves,
    simulateMove,
    applyMove,
    getScores,
    getBestMove
  };
})();

export const oanquanGame = (() => {
  const STEP_MS = 145;
  const EAT_MS = 280;
  const REFILL_MS = 380;

  // Deterministic pebble layouts so stones sit nicely inside each pit without jitter
  const PEBBLE_COLORS = ['p1', 'p2', 'p3', 'p4'];
  const DAN_OFFSETS = [
    [0, 0],
    [-22, -14],
    [21, 13],
    [20, -16],
    [-21, 16],
    [0, -24],
    [0, 22],
    [-30, 0],
    [30, 0],
    [-12, -4],
    [13, 3],
    [-10, 20],
    [12, -20],
    [27, -6],
    [-27, 8]
  ];

  const iconSvg = `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="3" y="16" width="58" height="32" rx="16" fill="#6E4424" stroke="#3B210E" stroke-width="2.2"/>
    <path d="M16 17.5C8 17.5 4.8 24 4.8 32C4.8 40 8 46.5 16 46.5Z" fill="#4A2B14"/>
    <path d="M48 17.5C56 17.5 59.2 24 59.2 32C59.2 40 56 46.5 48 46.5Z" fill="#4A2B14"/>
    <ellipse cx="10.5" cy="32" rx="3.4" ry="6.2" fill="#D7A84E" stroke="#7A5617" stroke-width="1"/>
    <ellipse cx="53.5" cy="32" rx="3.4" ry="6.2" fill="#389B7E" stroke="#184E3E" stroke-width="1"/>
    <g fill="#4A2B14" stroke="#8C5D36" stroke-width="0.9">
      <rect x="17" y="20" width="9" height="10.5" rx="3"/>
      <rect x="27.5" y="20" width="9" height="10.5" rx="3"/>
      <rect x="38" y="20" width="9" height="10.5" rx="3"/>
      <rect x="17" y="33.5" width="9" height="10.5" rx="3"/>
      <rect x="27.5" y="33.5" width="9" height="10.5" rx="3"/>
      <rect x="38" y="33.5" width="9" height="10.5" rx="3"/>
    </g>
    <g fill="#EAE0CE">
      <circle cx="20" cy="24" r="1.5"/>
      <circle cx="23" cy="26.5" r="1.5"/>
      <circle cx="31" cy="25" r="1.5"/>
      <circle cx="34" cy="23.5" r="1.5"/>
      <circle cx="42.5" cy="25.5" r="1.5"/>
      <circle cx="21.5" cy="38.5" r="1.5"/>
      <circle cx="31" cy="37" r="1.5"/>
      <circle cx="33.5" cy="40" r="1.5"/>
      <circle cx="41" cy="39" r="1.5"/>
      <circle cx="44" cy="37.5" r="1.5"/>
    </g>
  </svg>`;

  const rulesHtml = `
    <h4>Mục tiêu</h4>
    <p>Thu thập nhiều điểm nhất bằng cách <strong>rải sỏi (dân)</strong> và <strong>ăn quân (dân + quan)</strong> khi kết thúc ván.</p>
    <h4>Bàn chơi &amp; Cách đi</h4>
    <ul>
      <li>Bàn gồm <strong>10 ô dân</strong> (mỗi ô 5 dân) và <strong>2 ô quan</strong> ở hai đầu (mỗi ô 1 viên quan lớn).</li>
      <li>Đến lượt, chọn 1 ô dân còn sỏi bên phía mình, rồi chọn hướng <strong>← Rải trái</strong> hoặc <strong>Rải phải →</strong>.</li>
      <li>Rải lần lượt từng viên vào các ô kế tiếp. Khi hết sỏi trên tay:
        <ul>
          <li>Ô kế tiếp là <strong>ô dân còn sỏi</strong>: bốc hết và rải tiếp.</li>
          <li>Ô kế tiếp là <strong>ô quan</strong>: dừng lượt.</li>
          <li>Ô kế tiếp <strong>trống</strong> và ô sau nó <strong>có sỏi/quan</strong>: <strong>ăn toàn bộ</strong> ô đó! Tiếp tục xét các cặp trống–có để <strong>ăn liên tiếp</strong>.</li>
        </ul>
      </li>
    </ul>
    <h4>Rải lại &amp; Kết thúc</h4>
    <ul>
      <li>Nếu đến lượt mà 5 ô dân bên mình đều trống, hệ thống tự <strong>rải lại 5 dân</strong> (lấy từ kho mình; thiếu thì <strong>vay đối thủ</strong> và trả nợ cuối ván).</li>
      <li>Khi <strong>cả 2 ô quan đều trống</strong>, ván kết thúc. Mỗi bên gom hết dân còn lại trên hàng của mình và tính điểm (mặc định <strong>Quan = 10 dân</strong>).</li>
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
      key: 'quanValue',
      label: 'Giá trị Quan',
      type: 'segmented',
      defaultValue: '10',
      options: [
        { value: '10', label: 'Quan = 10 dân' },
        { value: '5', label: 'Quan = 5 dân' }
      ]
    }
  ];

  function isValidSaved(saved) {
    if (!saved || !saved.state) return false;
    const s = saved.state;
    return (
      Array.isArray(s.pits) &&
      s.pits.length === 12 &&
      Array.isArray(s.captured) &&
      s.captured.length === 2 &&
      (s.turn === 0 || s.turn === 1)
    );
  }

  function renderPitStones(pitEl, pitIdx, dan, quan) {
    const stonesWrap = pitEl.querySelector('.oq-stones');
    const badge = pitEl.querySelector('.oq-badge');
    const isQuan = pitIdx === 0 || pitIdx === 6;

    if (badge) {
      if (isQuan) {
        if (quan > 0 && dan > 0) badge.textContent = `Q+${dan}`;
        else if (quan > 0) badge.textContent = 'Q';
        else badge.textContent = String(dan);
      } else {
        badge.textContent = String(dan);
      }
      badge.classList.toggle('is-empty', dan === 0 && quan === 0);
      badge.classList.toggle('is-quan', isQuan && quan > 0);
    }

    if (!stonesWrap) return;
    const sig = `${quan}:${dan}`;
    if (stonesWrap.dataset.sig === sig) return;
    stonesWrap.dataset.sig = sig;
    stonesWrap.innerHTML = '';

    if (quan > 0) {
      const qStone = document.createElement('span');
      qStone.className = `oq-stone-quan ${pitIdx === 0 ? 'is-amber' : 'is-jade'}`;
      stonesWrap.appendChild(qStone);
    }

    const visualCap = isQuan ? Math.min(dan, 10) : Math.min(dan, 12);
    for (let i = 0; i < visualCap; i++) {
      const off = DAN_OFFSETS[i % DAN_OFFSETS.length];
      const pebble = document.createElement('span');
      const colorCls = PEBBLE_COLORS[(pitIdx * 3 + i) % PEBBLE_COLORS.length];
      pebble.className = `oq-stone-dan ${colorCls}`;
      const ox = isQuan ? off[0] * 0.65 : off[0];
      const oy = isQuan ? (quan > 0 ? 18 + (i % 3) * 8 + (i > 4 ? -44 : 0) : off[1] * 0.9) : off[1];
      pebble.style.transform = `translate(calc(-50% + ${ox.toFixed(0)}%), calc(-50% + ${oy.toFixed(0)}%))`;
      stonesWrap.appendChild(pebble);
    }
  }

  function renderCapturedStrip(captured, debt, quanValue) {
    const q = captured.quan || 0;
    const d = captured.dan || 0;
    const parts = [];
    if (q > 0) {
      parts.push(`<span class="oq-cap-chip is-quan">◆ ${q} Quan</span>`);
    }
    parts.push(`<span class="oq-cap-chip">● ${d} Dân</span>`);
    if (debt > 0) {
      parts.push(`<span class="oq-cap-chip is-debt">Nợ ${debt}</span>`);
    }
    return `<span class="oq-cap-strip" title="Quan = ${quanValue} dân">${parts.join('')}</span>`;
  }

  function mount(container, config, api, savedState) {
    const mode = config.mode === 'pvp' ? 'pvp' : 'ai';
    const difficulty = config.difficulty || 'medium';
    const quanValue = Number(config.quanValue) === 5 ? 5 : 10;

    let state;
    let history = [];

    if (isValidSaved(savedState)) {
      state = OAnQuanEngine.cloneState(savedState.state);
      history = Array.isArray(savedState.history)
        ? savedState.history.map((h) => OAnQuanEngine.cloneState(h))
        : [];
    } else {
      state = OAnQuanEngine.createInitialState({ quanValue });
      history = [];
    }

    let selectedPit = null;
    let hintMove = null;
    let animating = false;
    let aiThinking = false;
    let destroyed = false;
    let runToken = 0;
    let timers = [];
    let activeStepPit = null;
    let eatingPit = null;
    let gameOverAnnounced = false;
    let lastHandCount = 0;

    function addTimer(fn, ms) {
      const id = setTimeout(() => {
        timers = timers.filter((t) => t !== id);
        if (!destroyed) fn();
      }, ms);
      timers.push(id);
      return id;
    }

    function cancelAsync() {
      runToken++;
      for (let i = 0; i < timers.length; i++) {
        clearTimeout(timers[i]);
      }
      timers = [];
      animating = false;
      aiThinking = false;
      activeStepPit = null;
      eatingPit = null;
      lastHandCount = 0;
    }

    // Build DOM inside container
    container.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'game-oanquan oq-root';

    const stage = document.createElement('div');
    stage.className = 'oq-stage';

    const boardWrap = document.createElement('div');
    boardWrap.className = 'oq-board-wrap';

    const board = document.createElement('div');
    board.className = 'oq-board';
    board.setAttribute('role', 'group');
    board.setAttribute('aria-label', 'Bàn cờ Ô Ăn Quan');

    const pitEls = new Array(12);

    function createPitEl(idx) {
      const isQuan = idx === 0 || idx === 6;
      const el = document.createElement(isQuan ? 'div' : 'button');
      if (!isQuan) el.type = 'button';
      el.className = `oq-pit ${isQuan ? 'oq-pit-quan' : 'oq-pit-dan'} ${
        idx === 0 ? 'oq-quan-left' : idx === 6 ? 'oq-quan-right' : ''
      }`;
      el.dataset.pit = String(idx);
      if (isQuan) {
        el.setAttribute('aria-label', idx === 0 ? 'Ô Quan trái' : 'Ô Quan phải');
      } else {
        const owner = idx <= 5 ? 'dưới' : 'trên';
        el.setAttribute('aria-label', `Ô dân ${owner} số ${idx <= 5 ? idx : 12 - idx}`);
      }

      const cavity = document.createElement('div');
      cavity.className = 'oq-cavity';

      const stones = document.createElement('div');
      stones.className = 'oq-stones';

      const badge = document.createElement('span');
      badge.className = 'oq-badge';

      const hintArrow = document.createElement('span');
      hintArrow.className = 'oq-hint-arrow';
      hintArrow.setAttribute('aria-hidden', 'true');

      cavity.appendChild(stones);
      el.appendChild(cavity);
      el.appendChild(badge);
      if (!isQuan) el.appendChild(hintArrow);

      pitEls[idx] = el;
      return el;
    }

    // Top row left-to-right: 11, 10, 9, 8, 7
    const topRow = document.createElement('div');
    topRow.className = 'oq-row oq-row-top';
    const topOrder = [11, 10, 9, 8, 7];
    for (let i = 0; i < topOrder.length; i++) {
      topRow.appendChild(createPitEl(topOrder[i]));
    }

    // Bottom row left-to-right: 1, 2, 3, 4, 5
    const botRow = document.createElement('div');
    botRow.className = 'oq-row oq-row-bottom';
    const botOrder = [1, 2, 3, 4, 5];
    for (let i = 0; i < botOrder.length; i++) {
      botRow.appendChild(createPitEl(botOrder[i]));
    }

    const middle = document.createElement('div');
    middle.className = 'oq-middle';
    middle.appendChild(topRow);
    middle.appendChild(botRow);

    board.appendChild(createPitEl(0));
    board.appendChild(middle);
    board.appendChild(createPitEl(6));

    // Hand pebble indicator floating cleanly above board edge during animation
    const handPill = document.createElement('div');
    handPill.className = 'oq-hand-pill';
    handPill.setAttribute('aria-live', 'polite');

    boardWrap.appendChild(board);
    boardWrap.appendChild(handPill);

    // Thumb-friendly directional picker right below board
    const picker = document.createElement('div');
    picker.className = 'oq-picker';

    const btnLeft = document.createElement('button');
    btnLeft.type = 'button';
    btnLeft.className = 'oq-dir-btn';
    btnLeft.innerHTML = '<span class="oq-dir-icon">←</span><span>Rải trái</span>';

    const pickerPrompt = document.createElement('span');
    pickerPrompt.className = 'oq-picker-prompt';
    pickerPrompt.textContent = 'Chạm một ô dân của bạn để rải sỏi';

    const btnRight = document.createElement('button');
    btnRight.type = 'button';
    btnRight.className = 'oq-dir-btn';
    btnRight.innerHTML = '<span>Rải phải</span><span class="oq-dir-icon">→</span>';

    picker.appendChild(btnLeft);
    picker.appendChild(pickerPrompt);
    picker.appendChild(btnRight);

    // Subtle visual legend
    const legend = document.createElement('div');
    legend.className = 'oq-legend';
    legend.innerHTML = `<span class="oq-legend-dot is-amber"></span><span>Quan = ${state.quanValue} dân</span><span class="oq-legend-sep">•</span><span class="oq-legend-dot is-pebble"></span><span>Dân = 1 điểm</span>`;

    stage.appendChild(boardWrap);
    stage.appendChild(picker);
    stage.appendChild(legend);
    root.appendChild(stage);
    container.appendChild(root);

    function isHumanTurn() {
      if (state.winner !== null || animating || aiThinking) return false;
      if (mode === 'pvp') return true;
      return state.turn === 0;
    }

    function diffLabel() {
      if (difficulty === 'easy') return 'Dễ';
      if (difficulty === 'hard') return 'Khó';
      return 'Trung bình';
    }

    function screenDirToRingDir(screenDir, player) {
      // Bottom player (0): left = -1, right = +1
      // Top player (1): left = +1, right = -1
      if (player === 0) return screenDir === 'left' ? -1 : 1;
      return screenDir === 'left' ? 1 : -1;
    }

    function ringDirToScreenDir(ringDir, player) {
      if (player === 0) return ringDir === -1 ? 'left' : 'right';
      return ringDir === 1 ? 'left' : 'right';
    }

    function persist() {
      if (state.winner !== null) {
        api.saveState(null);
      } else {
        api.saveState({
          state: OAnQuanEngine.cloneState(state),
          history: history.slice(-30).map((h) => OAnQuanEngine.cloneState(h))
        });
      }
    }

    function renderBoard(overrideSnapshot) {
      const pits = overrideSnapshot ? overrideSnapshot.pits : state.pits;
      const canAct = isHumanTurn();

      for (let i = 0; i < 12; i++) {
        const el = pitEls[i];
        const p = pits[i];
        renderPitStones(el, i, p.dan, p.quan);

        const isQuan = i === 0 || i === 6;
        const isOwn =
          !isQuan &&
          ((state.turn === 0 && i >= 1 && i <= 5) ||
            (state.turn === 1 && i >= 7 && i <= 11));
        const isSelectable = canAct && isOwn && p.dan > 0;
        const isSelected = selectedPit === i && canAct;
        const isHint = Boolean(hintMove && hintMove.pit === i && canAct);
        const isStep = activeStepPit === i;
        const isEat = eatingPit === i;

        el.classList.toggle('is-selectable', isSelectable);
        el.classList.toggle('is-selected', isSelected);
        el.classList.toggle('is-hint', isHint);
        el.classList.toggle('is-step', isStep);
        el.classList.toggle('is-eating', isEat);

        if (!isQuan) {
          el.disabled = !isSelectable;
          const arrow = el.querySelector('.oq-hint-arrow');
          if (arrow) {
            if (isHint) {
              const sDir = ringDirToScreenDir(hintMove.dir, state.turn);
              arrow.textContent = sDir === 'left' ? '←' : '→';
              arrow.classList.add('is-visible');
            } else {
              arrow.textContent = '';
              arrow.classList.remove('is-visible');
            }
          }
        }
      }

      // Hand indicator during sowing
      if (animating && lastHandCount > 0) {
        handPill.textContent = `Trên tay: ${lastHandCount} sỏi`;
        handPill.classList.add('is-visible');
      } else {
        handPill.classList.remove('is-visible');
      }

      // Picker state
      const showDirs = canAct && selectedPit !== null;
      picker.classList.toggle('has-selection', showDirs);
      btnLeft.disabled = !showDirs;
      btnRight.disabled = !showDirs;

      const isHintLeft =
        showDirs &&
        hintMove &&
        hintMove.pit === selectedPit &&
        ringDirToScreenDir(hintMove.dir, state.turn) === 'left';
      const isHintRight =
        showDirs &&
        hintMove &&
        hintMove.pit === selectedPit &&
        ringDirToScreenDir(hintMove.dir, state.turn) === 'right';
      btnLeft.classList.toggle('is-hint', Boolean(isHintLeft));
      btnRight.classList.toggle('is-hint', Boolean(isHintRight));

      if (showDirs) {
        const dan = state.pits[selectedPit].dan;
        pickerPrompt.textContent = `Ô ${dan} sỏi`;
      } else if (state.winner !== null) {
        pickerPrompt.textContent = 'Ván đấu đã kết thúc';
      } else if (aiThinking) {
        pickerPrompt.textContent = 'Máy đang tính nước rải...';
      } else if (animating) {
        pickerPrompt.textContent = 'Đang rải sỏi...';
      } else {
        pickerPrompt.textContent =
          mode === 'pvp'
            ? state.turn === 0
              ? 'Người chơi 1: chạm ô hàng dưới'
              : 'Người chơi 2: chạm ô hàng trên'
            : 'Chạm một ô dân hàng dưới để rải sỏi';
      }
    }

    function updateHud(overrideSnapshot) {
      const cap = overrideSnapshot ? overrideSnapshot.captured : state.captured;
      const debt = overrideSnapshot ? overrideSnapshot.debt : state.debt;
      const [s0, s1] = OAnQuanEngine.getScores({
        captured: cap,
        debt,
        quanValue: state.quanValue
      });

      const topActive = state.winner === null && state.turn === 1;
      const botActive = state.winner === null && state.turn === 0;

      let statusText = '';
      if (state.winner === 'draw') {
        statusText = `Hòa nhau (${s0} – ${s1})!`;
      } else if (state.winner === 0) {
        statusText =
          mode === 'ai'
            ? `Bạn thắng (${s0} – ${s1})!`
            : `Người chơi 1 thắng (${s0} – ${s1})!`;
      } else if (state.winner === 1) {
        statusText =
          mode === 'ai'
            ? `Máy thắng (${s1} – ${s0})!`
            : `Người chơi 2 thắng (${s1} – ${s0})!`;
      } else if (aiThinking) {
        statusText = `Máy (${diffLabel()}) đang suy nghĩ...`;
      } else if (animating) {
        statusText = 'Đang rải sỏi...';
      } else if (mode === 'pvp') {
        statusText =
          state.turn === 0
            ? 'Lượt Người chơi 1 (hàng dưới)'
            : 'Lượt Người chơi 2 (hàng trên)';
      } else {
        statusText = state.turn === 0 ? 'Lượt của bạn — chọn ô dân' : 'Lượt của Máy';
      }

      const canUndo =
        history.length > 0 && !animating && !aiThinking;
      const canHint = isHumanTurn();

      api.updateHud({
        topPlayer: {
          name: mode === 'ai' ? `Máy (${diffLabel()})` : 'Người chơi 2',
          avatar: mode === 'ai' ? 'M' : '2',
          color: '#1F6B56',
          score: s1,
          active: topActive,
          thinking: mode === 'ai' && aiThinking,
          capturedHtml: renderCapturedStrip(cap[1], debt[1], state.quanValue)
        },
        bottomPlayer: {
          name: mode === 'ai' ? 'Bạn' : 'Người chơi 1',
          avatar: mode === 'ai' ? 'B' : '1',
          color: '#B5842E',
          score: s0,
          active: botActive,
          thinking: false,
          capturedHtml: renderCapturedStrip(cap[0], debt[0], state.quanValue)
        },
        statusText,
        canUndo,
        canHint,
        canFlip: false
      });
    }

    function maybeFinishGame() {
      if (state.winner === null || gameOverAnnounced) return;
      gameOverAnnounced = true;
      api.saveState(null);
      api.playSound('win');
      api.vibrate([20, 40, 30]);

      const [s0, s1] = OAnQuanEngine.getScores(state);
      let result = 'draw';
      let title = 'Hòa nhau!';
      let subtitle = `Tỉ số ${s0} – ${s1}`;

      if (mode === 'ai') {
        if (state.winner === 0) {
          result = 'win';
          title = 'Bạn đã thắng!';
          subtitle = `Chiến thắng ấn tượng ${s0} – ${s1}`;
        } else if (state.winner === 1) {
          result = 'loss';
          title = 'Máy đã thắng';
          subtitle = `Bạn thua ${s0} – ${s1}`;
        }
      } else {
        result = state.winner === 'draw' ? 'draw' : 'pvp';
        if (state.winner === 0) {
          title = 'Người chơi 1 thắng!';
          subtitle = `Tỉ số ${s0} – ${s1}`;
        } else if (state.winner === 1) {
          title = 'Người chơi 2 thắng!';
          subtitle = `Tỉ số ${s1} – ${s0}`;
        }
      }

      const d0 = state.debt[0];
      const d1 = state.debt[1];
      let summary = `Quan = ${state.quanValue} dân · Tổng ${state.moveCount} lượt đi`;
      if (d0 > 0) summary += ` · Bên dưới trả nợ ${d0} dân`;
      if (d1 > 0) summary += ` · Bên trên trả nợ ${d1} dân`;

      api.onGameOver({ result, title, subtitle, summary });
    }

    function formatCaptureToast(capturedDan, capturedQuan, refilled, mover) {
      if (capturedQuan > 0 || capturedDan > 0) {
        const parts = [];
        if (capturedQuan > 0) parts.push(`${capturedQuan} Quan`);
        if (capturedDan > 0) parts.push(`${capturedDan} Dân`);
        const prefix =
          capturedQuan > 0 || capturedDan >= 6 ? 'Ăn lớn! +' : 'Ăn +';
        let msg = `${prefix}${parts.join(', ')}`;
        if (refilled && refilled.totalPlaced > 0) {
          msg += refilled.borrowed > 0
            ? ` · Vay ${refilled.borrowed} dân rải lại`
            : ' · Rải lại quân';
        }
        return msg;
      }
      if (refilled && refilled.totalPlaced > 0) {
        const who =
          mode === 'ai'
            ? refilled.player === 0
              ? 'Bạn'
              : 'Máy'
            : refilled.player === 0
            ? 'P1'
            : 'P2';
        return refilled.borrowed > 0
          ? `${who} rải lại quân (vay ${refilled.borrowed} dân)`
          : `${who} tự rải lại 5 dân`;
      }
      return '';
    }

    function executeMove(pit, dir) {
      if (animating || state.winner !== null) return;
      const myToken = ++runToken;
      const mover = state.turn;

      let sim;
      try {
        sim = OAnQuanEngine.simulateMove(state, pit, dir);
      } catch {
        api.playSound('invalid');
        return;
      }

      history.push(OAnQuanEngine.cloneState(state));
      selectedPit = null;
      hintMove = null;
      animating = true;
      aiThinking = false;
      activeStepPit = pit;
      eatingPit = null;

      updateHud();
      renderBoard();

      const steps = sim.steps;
      let idx = 0;

      function playNextStep() {
        if (destroyed || myToken !== runToken) return;
        if (idx >= steps.length) {
          state = sim.nextState;
          animating = false;
          activeStepPit = null;
          eatingPit = null;
          lastHandCount = 0;
          persist();
          updateHud();
          renderBoard();

          const toast = formatCaptureToast(
            sim.capturedDan,
            sim.capturedQuan,
            sim.refilled,
            mover
          );
          if (toast) api.showToast(toast);

          if (state.winner !== null) {
            maybeFinishGame();
          } else {
            maybeScheduleAi();
          }
          return;
        }

        const step = steps[idx++];
        let delay = STEP_MS;

        if (step.type === 'pickup') {
          activeStepPit = step.pit;
          eatingPit = null;
          lastHandCount = step.hand;
          api.playSound('woodTap');
          api.vibrate(8);
          delay = 190;
        } else if (step.type === 'drop') {
          activeStepPit = step.pit;
          eatingPit = null;
          lastHandCount = step.hand;
          api.playSound('woodTap');
          delay = steps.length > 26 ? 95 : STEP_MS;
        } else if (step.type === 'continue') {
          activeStepPit = step.pit;
          eatingPit = null;
          lastHandCount = step.hand;
          api.playSound('flip');
          delay = 220;
        } else if (step.type === 'eat') {
          activeStepPit = step.emptyPit;
          eatingPit = step.pit;
          lastHandCount = 0;
          api.playSound('capture');
          api.vibrate(step.quan > 0 ? [18, 25, 18] : 14);
          delay = EAT_MS;
        } else if (step.type === 'stop') {
          activeStepPit = step.pit;
          eatingPit = null;
          lastHandCount = 0;
          delay = 170;
        } else if (step.type === 'refill') {
          activeStepPit = null;
          eatingPit = null;
          lastHandCount = 0;
          api.playSound('flip');
          delay = REFILL_MS;
        } else if (step.type === 'sweep') {
          activeStepPit = null;
          eatingPit = null;
          lastHandCount = 0;
          api.playSound('capture');
          delay = 260;
        }

        renderBoard(step.snapshot);
        updateHud(step.snapshot);
        addTimer(playNextStep, delay);
      }

      playNextStep();
    }

    function maybeScheduleAi() {
      if (destroyed || mode !== 'ai' || state.winner !== null || state.turn !== 1) {
        return;
      }
      const myToken = runToken;
      aiThinking = true;
      updateHud();
      renderBoard();

      addTimer(() => {
        if (destroyed || myToken !== runToken) return;
        const move = OAnQuanEngine.getBestMove(state, difficulty);
        if (!move) {
          aiThinking = false;
          updateHud();
          renderBoard();
          return;
        }
        aiThinking = false;
        executeMove(move.pit, move.dir);
      }, difficulty === 'easy' ? 240 : 320);
    }

    // Event handlers
    function onBoardClick(e) {
      const target = e.target.closest('.oq-pit-dan');
      if (!target || !isHumanTurn()) return;
      const pit = Number(target.dataset.pit);
      if (Number.isNaN(pit)) return;
      const isOwn =
        (state.turn === 0 && pit >= 1 && pit <= 5) ||
        (state.turn === 1 && pit >= 7 && pit <= 11);
      if (!isOwn || state.pits[pit].dan <= 0) {
        api.playSound('invalid');
        return;
      }

      if (selectedPit === pit) {
        selectedPit = null;
      } else {
        selectedPit = pit;
        api.playSound('woodTap');
        api.vibrate(6);
      }
      renderBoard();
    }

    function onDirClick(screenDir) {
      if (!isHumanTurn() || selectedPit === null) return;
      const ringDir = screenDirToRingDir(screenDir, state.turn);
      executeMove(selectedPit, ringDir);
    }

    board.addEventListener('click', onBoardClick);
    btnLeft.addEventListener('click', () => onDirClick('left'));
    btnRight.addEventListener('click', () => onDirClick('right'));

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
        hintMove = null;
        selectedPit = null;

        if (mode === 'ai') {
          // Pop back to player 0's last state (usually 2 plies)
          let popped = history.pop();
          if (popped && popped.turn === 1 && history.length > 0) {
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
        const best = OAnQuanEngine.getBestMove(state, 'hard');
        if (!best) return;
        hintMove = best;
        selectedPit = best.pit;
        const sDir = ringDirToScreenDir(best.dir, state.turn);
        api.playSound('woodTap');
        api.showToast(
          `Gợi ý: Rải ${sDir === 'left' ? '← sang trái' : 'sang phải →'}`
        );
        renderBoard();
      },
      restart() {
        cancelAsync();
        gameOverAnnounced = false;
        state = OAnQuanEngine.createInitialState({ quanValue });
        history = [];
        selectedPit = null;
        hintMove = null;
        api.saveState(null);
        persist();
        updateHud();
        renderBoard();
      },
      destroy() {
        destroyed = true;
        cancelAsync();
        board.removeEventListener('click', onBoardClick);
        container.innerHTML = '';
      }
    };
  }

  return {
    id: 'oanquan',
    name: 'Ô Ăn Quan',
    subtitle: 'Rải sỏi tính nước, ăn quan dân gian',
    category: 'folk',
    categories: ['folk', 'strategy'],
    playersLabel: '1–2 người',
    durationLabel: '5–15 phút',
    accentColor: '#B5842E',
    iconSvg,
    rulesHtml,
    setupOptions,
    mount
  };
})();

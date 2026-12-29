export const UnoEngine = (() => {
  const COLORS = ['red', 'jade', 'gold', 'blue'];

  const COLOR_INFO = {
    red: { id: 'red', label: 'Đỏ', hex: '#B83B2A', darkHex: '#D85C4A', soft: '#F9E1DC' },
    jade: { id: 'jade', label: 'Xanh ngọc', hex: '#1E6B58', darkHex: '#3AA084', soft: '#DCF0EA' },
    gold: { id: 'gold', label: 'Vàng', hex: '#C78A1F', darkHex: '#E0AC48', soft: '#FAF0DA' },
    blue: { id: 'blue', label: 'Xanh lam', hex: '#245E8A', darkHex: '#4E8FC0', soft: '#DEEBF6' },
    wild: { id: 'wild', label: 'Đổi màu', hex: '#2A2420', darkHex: '#453B34', soft: '#EAE3DA' }
  };

  const AI_PRESETS = [
    { name: 'Minh', avatar: '🦊' },
    { name: 'Lan', avatar: '🪷' },
    { name: 'Hùng', avatar: '🐯' }
  ];

  function createDeck() {
    const deck = [];
    let seq = 0;
    const pushCard = (color, value, type) => {
      deck.push({ id: `u${seq}`, color, value, type });
      seq += 1;
    };

    for (const color of COLORS) {
      pushCard(color, '0', 'number');
      for (let n = 1; n <= 9; n += 1) {
        const val = String(n);
        pushCard(color, val, 'number');
        pushCard(color, val, 'number');
      }
      for (let k = 0; k < 2; k += 1) {
        pushCard(color, 'skip', 'action');
        pushCard(color, 'reverse', 'action');
        pushCard(color, 'draw2', 'action');
      }
    }

    for (let k = 0; k < 4; k += 1) {
      pushCard('wild', 'wild', 'wild');
      pushCard('wild', 'wild4', 'wild');
    }

    return deck;
  }

  function shuffle(arr, rng) {
    const out = arr.slice();
    const rand = typeof rng === 'function' ? rng : Math.random;
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function cloneCard(c) {
    return c ? { id: c.id, color: c.color, value: c.value, type: c.type } : null;
  }

  function stepIndex(current, direction, steps, count) {
    return ((current + direction * steps) % count + count) % count;
  }

  function dominantHandColor(hand) {
    const counts = { red: 0, jade: 0, gold: 0, blue: 0 };
    if (Array.isArray(hand)) {
      for (const c of hand) {
        if (COLORS.includes(c.color)) counts[c.color] += 1;
      }
    }
    let best = COLORS[0];
    let bestVal = -1;
    for (const col of COLORS) {
      if (counts[col] > bestVal) {
        bestVal = counts[col];
        best = col;
      }
    }
    return best;
  }

  function reshuffleIfNeeded(next, rng) {
    if (next.drawPile.length > 0) return;
    if (next.discardPile.length <= 1) return;
    const top = next.discardPile.pop();
    next.drawPile = shuffle(next.discardPile, rng);
    next.discardPile = [top];
  }

  function drawCardsInternal(next, playerIdx, count, rng) {
    const drawn = [];
    for (let i = 0; i < count; i += 1) {
      reshuffleIfNeeded(next, rng);
      if (next.drawPile.length === 0) break;
      const card = next.drawPile.pop();
      next.hands[playerIdx].push(card);
      drawn.push(card);
    }
    if (next.hands[playerIdx].length > 1) {
      delete next.unoSafe[playerIdx];
    }
    return drawn;
  }

  function createInitialState(options = {}) {
    const rng = typeof options.rng === 'function' ? options.rng : Math.random;
    const mode = options.mode === 'pvp' ? 'pvp' : 'ai';
    const stackDraw = options.stackDraw === undefined ? true : Boolean(options.stackDraw);

    let playerObjs = [];
    if (Array.isArray(options.players) && options.players.length >= 2) {
      playerObjs = options.players.slice(0, 4).map((p, idx) => ({
        id: String(p.id || `p${idx}`),
        name: String(p.name || `Người ${idx + 1}`),
        avatar: String(p.avatar || String(idx + 1)),
        isAi: Boolean(p.isAi)
      }));
    } else {
      const parsed = Number(options.playerCount);
      const count = Math.min(4, Math.max(2, Number.isFinite(parsed) ? Math.floor(parsed) : 4));
      for (let i = 0; i < count; i += 1) {
        if (mode === 'ai') {
          if (i === 0) {
            playerObjs.push({ id: 'p0', name: 'Bạn', avatar: 'B', isAi: false });
          } else {
            const preset = AI_PRESETS[(i - 1) % AI_PRESETS.length];
            playerObjs.push({ id: `ai${i}`, name: preset.name, avatar: preset.avatar, isAi: true });
          }
        } else {
          playerObjs.push({ id: `p${i}`, name: `Người ${i + 1}`, avatar: String(i + 1), isAi: false });
        }
      }
    }

    const playerCount = playerObjs.length;
    const drawPile = shuffle(createDeck(), rng);
    const hands = [];
    for (let i = 0; i < playerCount; i += 1) {
      hands.push([]);
    }
    for (let r = 0; r < 7; r += 1) {
      for (let i = 0; i < playerCount; i += 1) {
        hands[i].push(drawPile.pop());
      }
    }

    // Place a number card on discard pile to start cleanly
    let startIdx = -1;
    for (let i = drawPile.length - 1; i >= 0; i -= 1) {
      if (drawPile[i].type === 'number') {
        startIdx = i;
        break;
      }
    }
    const startCard = startIdx >= 0 ? drawPile.splice(startIdx, 1)[0] : drawPile.pop();
    const activeColor = COLORS.includes(startCard.color) ? startCard.color : 'red';

    return {
      mode,
      playerCount,
      stackDraw,
      players: playerObjs,
      hands,
      drawPile,
      discardPile: [startCard],
      activeColor,
      direction: 1,
      turn: 0,
      phase: 'playing',
      pendingDraw: 0,
      drawnCardId: null,
      unoSafe: {},
      winner: null,
      lastAction: null,
      turnNumber: 1
    };
  }

  function cloneState(state) {
    if (!state || typeof state !== 'object') return null;
    const unoSafe = {};
    if (state.unoSafe && typeof state.unoSafe === 'object') {
      for (const k of Object.keys(state.unoSafe)) {
        if (state.unoSafe[k]) unoSafe[k] = true;
      }
    }
    return {
      mode: state.mode === 'pvp' ? 'pvp' : 'ai',
      playerCount: Array.isArray(state.players) ? state.players.length : 0,
      stackDraw: Boolean(state.stackDraw),
      players: Array.isArray(state.players)
        ? state.players.map((p) => ({
            id: p.id,
            name: p.name,
            avatar: p.avatar,
            isAi: Boolean(p.isAi)
          }))
        : [],
      hands: Array.isArray(state.hands)
        ? state.hands.map((hand) => (Array.isArray(hand) ? hand.map(cloneCard) : []))
        : [],
      drawPile: Array.isArray(state.drawPile) ? state.drawPile.map(cloneCard) : [],
      discardPile: Array.isArray(state.discardPile) ? state.discardPile.map(cloneCard) : [],
      activeColor: COLORS.includes(state.activeColor) ? state.activeColor : 'red',
      direction: state.direction === -1 ? -1 : 1,
      turn: Number.isInteger(state.turn) ? state.turn : 0,
      phase: state.phase === 'ended' ? 'ended' : 'playing',
      pendingDraw: Number.isInteger(state.pendingDraw) ? state.pendingDraw : 0,
      drawnCardId: state.drawnCardId || null,
      unoSafe,
      winner: Number.isInteger(state.winner) ? state.winner : null,
      lastAction: state.lastAction
        ? {
            ...state.lastAction,
            card: state.lastAction.card ? cloneCard(state.lastAction.card) : null
          }
        : null,
      turnNumber: Number.isInteger(state.turnNumber) ? state.turnNumber : 1
    };
  }

  function canPlayCard(card, state) {
    if (!card || !state || state.phase !== 'playing') return false;
    if (state.pendingDraw > 0) {
      return Boolean(state.stackDraw && card.value === 'draw2');
    }
    if (card.color === 'wild' || card.value === 'wild' || card.value === 'wild4') {
      return true;
    }
    if (card.color === state.activeColor) return true;
    const top =
      Array.isArray(state.discardPile) && state.discardPile.length > 0
        ? state.discardPile[state.discardPile.length - 1]
        : null;
    if (top && card.value === top.value) return true;
    return false;
  }

  function getPlayableCards(state, playerIdx) {
    if (!state || state.phase !== 'playing') return [];
    const hand = state.hands && state.hands[playerIdx];
    if (!Array.isArray(hand)) return [];
    if (state.drawnCardId) {
      return hand.filter((c) => c.id === state.drawnCardId && canPlayCard(c, state));
    }
    return hand.filter((c) => canPlayCard(c, state));
  }

  function playCard(state, playerIdx, cardId, chosenColor = null, rng = Math.random) {
    if (!state || state.phase !== 'playing') {
      return { ok: false, state, error: 'Ván bài đã kết thúc.' };
    }
    if (playerIdx !== state.turn) {
      return { ok: false, state, error: 'Chưa đến lượt của bạn.' };
    }
    const hand = state.hands[playerIdx];
    if (!Array.isArray(hand)) {
      return { ok: false, state, error: 'Người chơi không hợp lệ.' };
    }
    if (state.drawnCardId && state.drawnCardId !== cardId) {
      return { ok: false, state, error: 'Bạn chỉ có thể đánh lá vừa bốc hoặc bỏ qua.' };
    }
    const cardPos = hand.findIndex((c) => c.id === cardId);
    if (cardPos < 0) {
      return { ok: false, state, error: 'Không tìm thấy lá bài.' };
    }
    const card = hand[cardPos];
    if (!canPlayCard(card, state)) {
      return { ok: false, state, error: 'Lá bài này không đánh được lúc này.' };
    }

    const next = cloneState(state);
    const removed = next.hands[playerIdx].splice(cardPos, 1)[0];
    next.discardPile.push(removed);
    next.drawnCardId = null;

    if (removed.color === 'wild') {
      next.activeColor = COLORS.includes(chosenColor)
        ? chosenColor
        : dominantHandColor(next.hands[playerIdx]);
    } else {
      next.activeColor = removed.color;
    }

    if (next.hands[playerIdx].length > 2) {
      delete next.unoSafe[playerIdx];
    }

    if (next.hands[playerIdx].length === 0) {
      next.winner = playerIdx;
      next.phase = 'ended';
      next.pendingDraw = 0;
      next.lastAction = {
        type: 'win',
        playerIdx,
        card: cloneCard(removed),
        chosenColor: next.activeColor
      };
      return { ok: true, state: next, winner: playerIdx, effect: removed.value };
    }

    const n = next.playerCount;
    let affectedIdx = null;
    let drewCount = 0;

    if (removed.value === 'skip') {
      affectedIdx = stepIndex(playerIdx, next.direction, 1, n);
      next.turn = stepIndex(playerIdx, next.direction, 2, n);
    } else if (removed.value === 'reverse') {
      next.direction *= -1;
      if (n === 2) {
        affectedIdx = stepIndex(playerIdx, next.direction, 1, n);
        next.turn = playerIdx;
      } else {
        next.turn = stepIndex(playerIdx, next.direction, 1, n);
      }
    } else if (removed.value === 'draw2') {
      if (next.stackDraw) {
        next.pendingDraw += 2;
        next.turn = stepIndex(playerIdx, next.direction, 1, n);
      } else {
        affectedIdx = stepIndex(playerIdx, next.direction, 1, n);
        drewCount = drawCardsInternal(next, affectedIdx, 2, rng).length;
        next.turn = stepIndex(playerIdx, next.direction, 2, n);
      }
    } else if (removed.value === 'wild4') {
      affectedIdx = stepIndex(playerIdx, next.direction, 1, n);
      drewCount = drawCardsInternal(next, affectedIdx, 4, rng).length;
      next.turn = stepIndex(playerIdx, next.direction, 2, n);
    } else {
      next.turn = stepIndex(playerIdx, next.direction, 1, n);
    }

    next.turnNumber += 1;
    next.lastAction = {
      type: 'play',
      playerIdx,
      card: cloneCard(removed),
      chosenColor: next.activeColor,
      affectedIdx,
      count: drewCount || next.pendingDraw || 0
    };

    return { ok: true, state: next, effect: removed.value, affectedIdx, drewCount };
  }

  function drawCard(state, playerIdx, rng = Math.random) {
    if (!state || state.phase !== 'playing') {
      return { ok: false, state, error: 'Ván bài đã kết thúc.' };
    }
    if (playerIdx !== state.turn) {
      return { ok: false, state, error: 'Chưa đến lượt của bạn.' };
    }
    if (state.drawnCardId) {
      return { ok: false, state, error: 'Bạn đã bốc bài trong lượt này.' };
    }

    const next = cloneState(state);
    const n = next.playerCount;

    if (next.pendingDraw > 0) {
      const penalty = next.pendingDraw;
      const drawn = drawCardsInternal(next, playerIdx, penalty, rng);
      next.pendingDraw = 0;
      next.drawnCardId = null;
      next.turn = stepIndex(playerIdx, next.direction, 1, n);
      next.turnNumber += 1;
      next.lastAction = {
        type: 'draw_penalty',
        playerIdx,
        count: drawn.length,
        card: null
      };
      return { ok: true, state: next, drawn, autoPassed: true, penaltyCount: drawn.length };
    }

    const drawn = drawCardsInternal(next, playerIdx, 1, rng);
    if (drawn.length === 0) {
      next.turn = stepIndex(playerIdx, next.direction, 1, n);
      next.turnNumber += 1;
      next.lastAction = { type: 'draw_pass', playerIdx, count: 0, card: null };
      return { ok: true, state: next, drawn: [], canPlayDrawn: false, autoPassed: true };
    }

    const card = drawn[0];
    if (canPlayCard(card, next)) {
      next.drawnCardId = card.id;
      next.lastAction = { type: 'draw_playable', playerIdx, count: 1, card: null };
      return { ok: true, state: next, drawn, canPlayDrawn: true, autoPassed: false };
    }

    next.drawnCardId = null;
    next.turn = stepIndex(playerIdx, next.direction, 1, n);
    next.turnNumber += 1;
    next.lastAction = { type: 'draw_pass', playerIdx, count: 1, card: null };
    return { ok: true, state: next, drawn, canPlayDrawn: false, autoPassed: true };
  }

  function passTurn(state, playerIdx) {
    if (!state || state.phase !== 'playing') {
      return { ok: false, state, error: 'Ván bài đã kết thúc.' };
    }
    if (playerIdx !== state.turn || !state.drawnCardId) {
      return { ok: false, state, error: 'Không thể bỏ qua lúc này.' };
    }
    const next = cloneState(state);
    next.drawnCardId = null;
    next.turn = stepIndex(playerIdx, next.direction, 1, next.playerCount);
    next.turnNumber += 1;
    next.lastAction = { type: 'pass', playerIdx, count: 0, card: null };
    return { ok: true, state: next };
  }

  function callUno(state, playerIdx) {
    if (!state || state.phase !== 'playing') {
      return { ok: false, state, error: 'Ván bài đã kết thúc.' };
    }
    const hand = state.hands && state.hands[playerIdx];
    if (!Array.isArray(hand) || hand.length > 2) {
      return { ok: false, state, error: 'Chỉ hô UNO khi còn từ 2 lá trở xuống!' };
    }
    const next = cloneState(state);
    next.unoSafe[playerIdx] = true;
    next.lastAction = { type: 'uno', playerIdx, count: hand.length, card: null };
    return { ok: true, state: next };
  }

  function catchUno(state, targetIdx, rng = Math.random) {
    if (!state || state.phase !== 'playing') {
      return { ok: false, state, error: 'Ván bài đã kết thúc.' };
    }
    const hand = state.hands && state.hands[targetIdx];
    if (!Array.isArray(hand) || hand.length !== 1 || state.unoSafe[targetIdx]) {
      return { ok: false, state, error: 'Người chơi này không quên hô UNO.' };
    }
    const next = cloneState(state);
    const drawn = drawCardsInternal(next, targetIdx, 2, rng);
    next.lastAction = { type: 'catch_uno', playerIdx: targetIdx, count: drawn.length, card: null };
    return { ok: true, state: next, drawn };
  }

  function getBestAction(state, playerIdx) {
    if (!state || state.phase !== 'playing') return { type: 'pass' };
    const playable = getPlayableCards(state, playerIdx);
    if (playable.length === 0) {
      return state.drawnCardId ? { type: 'pass' } : { type: 'draw' };
    }

    const hand = state.hands[playerIdx] || [];
    const colorCounts = { red: 0, jade: 0, gold: 0, blue: 0 };
    for (const c of hand) {
      if (COLORS.includes(c.color)) colorCounts[c.color] += 1;
    }
    const domColor = dominantHandColor(hand);
    const nextIdx = stepIndex(playerIdx, state.direction, 1, state.playerCount);
    const nextHandLen = (state.hands[nextIdx] || []).length;
    const dangerNext = nextHandLen <= 2;

    let bestCard = playable[0];
    let bestScore = -Infinity;

    for (const card of playable) {
      let score = 0;

      if (state.pendingDraw > 0 && card.value === 'draw2') {
        score += 100;
      }

      if (hand.length === 1) {
        score += 1000;
      }

      if (card.color === 'wild') {
        if (card.value === 'wild4') {
          score += dangerNext ? 48 : -22;
        } else {
          score += playable.length === 1 ? 10 : -18;
        }
      } else {
        score += (colorCounts[card.color] || 0) * 4;
        if (card.color === state.activeColor) score += 6;
      }

      if (card.value === 'draw2') score += dangerNext ? 42 : 14;
      else if (card.value === 'skip') score += dangerNext ? 34 : 11;
      else if (card.value === 'reverse') score += dangerNext ? 26 : 9;
      else if (card.type === 'number') score += Number(card.value) * 0.5;

      if (score > bestScore) {
        bestScore = score;
        bestCard = card;
      }
    }

    const shouldCallUno = hand.length === 2 && !state.unoSafe[playerIdx];
    return {
      type: 'play',
      cardId: bestCard.id,
      chosenColor: bestCard.color === 'wild' ? domColor : undefined,
      callUno: shouldCallUno
    };
  }

  function getPlayerView(state, playerId) {
    if (!state) return null;
    const myIndex = state.players.findIndex((p) => p.id === playerId);
    const hand = myIndex >= 0 && Array.isArray(state.hands[myIndex])
      ? state.hands[myIndex].map(cloneCard)
      : [];
    const topCard =
      state.discardPile.length > 0
        ? cloneCard(state.discardPile[state.discardPile.length - 1])
        : null;
    const playableIds =
      myIndex === state.turn && state.phase === 'playing'
        ? getPlayableCards(state, myIndex).map((c) => c.id)
        : [];

    return {
      mode: state.mode,
      playerCount: state.playerCount,
      stackDraw: state.stackDraw,
      myIndex,
      hand,
      players: state.players.map((p, idx) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        isAi: Boolean(p.isAi),
        handCount: (state.hands[idx] || []).length,
        unoSafe: Boolean(state.unoSafe[idx])
      })),
      topCard,
      drawCount: state.drawPile.length,
      discardCount: state.discardPile.length,
      activeColor: state.activeColor,
      direction: state.direction,
      turn: state.turn,
      phase: state.phase,
      pendingDraw: state.pendingDraw,
      drawnCardId: myIndex === state.turn ? state.drawnCardId : null,
      playableIds,
      winner: state.winner,
      lastAction: state.lastAction ? { ...state.lastAction, card: state.lastAction.card ? cloneCard(state.lastAction.card) : null } : null,
      turnNumber: state.turnNumber
    };
  }

  return {
    COLORS,
    COLOR_INFO,
    createDeck,
    createInitialState,
    cloneState,
    canPlayCard,
    getPlayableCards,
    playCard,
    drawCard,
    passTurn,
    callUno,
    catchUno,
    getBestAction,
    getPlayerView
  };
})();

export const unoGame = (() => {
  const EMBLEM_SVG = `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <g transform="rotate(-24 22 44)">
        <rect x="11" y="13" width="24" height="36" rx="4.5" fill="#B83B2A" stroke="#FCF9F3" stroke-width="2.2"/>
        <ellipse cx="23" cy="31" rx="8" ry="12" transform="rotate(20 23 31)" fill="#FCF9F3" opacity="0.9"/>
      </g>
      <g transform="rotate(-8 29 44)">
        <rect x="18" y="11" width="24" height="36" rx="4.5" fill="#245E8A" stroke="#FCF9F3" stroke-width="2.2"/>
        <ellipse cx="30" cy="29" rx="8" ry="12" transform="rotate(20 30 29)" fill="#FCF9F3" opacity="0.9"/>
      </g>
      <g transform="rotate(9 36 44)">
        <rect x="24" y="11" width="24" height="36" rx="4.5" fill="#C78A1F" stroke="#FCF9F3" stroke-width="2.2"/>
        <ellipse cx="36" cy="29" rx="8" ry="12" transform="rotate(20 36 29)" fill="#FCF9F3" opacity="0.9"/>
      </g>
      <g transform="rotate(24 41 44)">
        <rect x="29" y="13" width="24" height="36" rx="4.5" fill="#1E6B58" stroke="#FCF9F3" stroke-width="2.2"/>
        <ellipse cx="41" cy="31" rx="8" ry="12" transform="rotate(20 41 31)" fill="#FCF9F3" opacity="0.9"/>
        <text x="41" y="36" text-anchor="middle" font-size="13" font-weight="800" fill="#1E6B58" font-family="system-ui,sans-serif">+2</text>
      </g>
    </svg>
  `.trim();

  const RULES_HTML = `
    <h4>Mục tiêu</h4>
    <p>Là người đầu tiên đánh hết toàn bộ lá bài trên tay.</p>
    <h4>Cách chơi</h4>
    <ul>
      <li>Đánh lá bài <strong>cùng màu</strong>, <strong>cùng số / ký hiệu</strong> với lá trên cùng của chồng bài, hoặc dùng lá <strong>Đổi màu</strong> bất kỳ lúc nào.</li>
      <li>Nếu không có lá đánh được, chạm vào <strong>Chồng rút bài</strong> để bốc 1 lá; nếu lá vừa bốc đánh được, bạn có thể đánh ngay hoặc chọn <strong>Bỏ qua</strong>.</li>
      <li><strong>Cấm lượt (⊘)</strong>: bỏ qua lượt người kế tiếp.</li>
      <li><strong>Đổi chiều (⇄)</strong>: đảo chiều vòng đánh. Trong ván <strong>2 người</strong>, lá này có tác dụng như <strong>Cấm lượt</strong>.</li>
      <li><strong>+2</strong>: người sau rút 2 lá (nếu bật <em>Cộng dồn +2</em>, có thể đánh tiếp lá +2 khác để dồn phạt!).</li>
      <li><strong>Đổi màu / Đổi màu +4</strong>: chọn màu mới cho vòng kế; +4 bắt người sau rút 4 lá và mất lượt.</li>
      <li><strong>Hô UNO!</strong> khi còn từ <strong>2 lá trở xuống</strong> để tránh bị bắt phạt rút thêm 2 lá!</li>
    </ul>
  `;

  function escapeText(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function cardGlyph(value) {
    if (value === 'skip') return '⊘';
    if (value === 'reverse') return '⇄';
    if (value === 'draw2') return '+2';
    if (value === 'wild') return '✦';
    if (value === 'wild4') return '+4';
    return String(value ?? '');
  }

  function cardCornerText(value) {
    if (value === 'skip') return '⊘';
    if (value === 'reverse') return '⇄';
    if (value === 'draw2') return '+2';
    if (value === 'wild') return '★';
    if (value === 'wild4') return '+4';
    return String(value ?? '');
  }

  function cardAriaLabel(card) {
    if (!card) return '';
    const cLabel = UnoEngine.COLOR_INFO[card.color]?.label || card.color;
    const vMap = {
      skip: 'Cấm lượt',
      reverse: 'Đổi chiều',
      draw2: 'Rút 2',
      wild: 'Đổi màu',
      wild4: 'Đổi màu +4'
    };
    const vLabel = vMap[card.value] || `số ${card.value}`;
    return card.color === 'wild' ? vLabel : `${vLabel} màu ${cLabel}`;
  }

  function describeAction(lastAction, players) {
    if (!lastAction || !Array.isArray(players)) return '';
    const actor = players[lastAction.playerIdx]?.name || 'Người chơi';
    const target =
      Number.isInteger(lastAction.affectedIdx) && players[lastAction.affectedIdx]
        ? players[lastAction.affectedIdx].name
        : '';

    if (lastAction.type === 'win') return `${actor} đã hết bài!`;
    if (lastAction.type === 'uno') return `${actor} hô UNO!`;
    if (lastAction.type === 'catch_uno') return `${actor} quên hô UNO — rút +${lastAction.count}!`;
    if (lastAction.type === 'draw_penalty') return `${actor} rút phạt +${lastAction.count} lá`;
    if (lastAction.type === 'draw_playable') return `${actor} vừa rút 1 lá`;
    if (lastAction.type === 'draw_pass') return `${actor} rút 1 lá & qua lượt`;
    if (lastAction.type === 'pass') return `${actor} bỏ qua lượt`;

    if (lastAction.type === 'play' && lastAction.card) {
      const val = lastAction.card.value;
      const colName = UnoEngine.COLOR_INFO[lastAction.chosenColor]?.label || '';
      if (val === 'skip') return `${actor} cấm lượt ${target}`;
      if (val === 'reverse') return `${actor} đổi chiều!`;
      if (val === 'draw2') {
        return lastAction.affectedIdx !== null && lastAction.affectedIdx !== undefined
          ? `${actor} đánh +2 → ${target} rút 2`
          : `${actor} đánh +2 (dồn +${lastAction.count})`;
      }
      if (val === 'wild4') return `${actor} đổi ${colName} & ${target} rút +4!`;
      if (val === 'wild') return `${actor} đổi sang màu ${colName}`;
      return `${actor} đánh ${cardAriaLabel(lastAction.card)}`;
    }
    return '';
  }

  function buildCardEl(card, opts = {}) {
    const tag = opts.interactive ? 'button' : 'div';
    const el = document.createElement(tag);
    if (opts.interactive) el.type = 'button';

    const col = card?.color || 'wild';
    const val = card?.value || '0';
    el.className = `uno-card is-color-${col}`;
    if (opts.size === 'pile') el.classList.add('is-pile');
    if (opts.playable) el.classList.add('is-playable');
    if (opts.dimmed) el.classList.add('is-dimmed');
    if (opts.hinted) el.classList.add('is-hinted');
    if (opts.drawnHighlight) el.classList.add('is-just-drawn');
    if (opts.interactive) {
      el.disabled = Boolean(opts.disabled);
      el.setAttribute('aria-label', cardAriaLabel(card));
    }

    const corner = cardCornerText(val);
    const glyph = cardGlyph(val);
    const isWild = col === 'wild';

    el.innerHTML = `
      <span class="uno-card-corner is-tl">${escapeText(corner)}</span>
      <span class="uno-card-oval${isWild ? ' is-wild-oval' : ''}">
        <span class="uno-card-glyph">${escapeText(glyph)}</span>
      </span>
      <span class="uno-card-corner is-br">${escapeText(corner)}</span>
    `;
    return el;
  }

  function swatchIcon(hex) {
    return `<span style="display:inline-block;width:28px;height:28px;border-radius:50%;background:${hex};border:2.5px solid #FCF9F3;box-shadow:0 2px 6px rgba(0,0,0,0.22);"></span>`;
  }

  function mount(container, config, api, savedState) {
    const room = api && api.room && api.room.isRoom ? api.room : null;
    const isRoom = Boolean(room);
    const isHost = !isRoom || Boolean(room.isHost);
    const myId = isRoom ? room.myId : (api?.currentUser?.id || 'p0');

    const mode = isRoom ? 'room' : (config?.mode === 'pvp' ? 'pvp' : 'ai');
    const stackDraw = config?.stackDraw === undefined ? true : Boolean(config.stackDraw);
    const rawCount = Number(config?.playerCount);
    const cfgPlayerCount = Math.min(4, Math.max(2, Number.isFinite(rawCount) ? Math.floor(rawCount) : 4));

    let destroyed = false;
    let state = null;
    let view = null;
    let undoStack = [];
    let hintedCardId = null;
    let aiTimer = null;
    let privacyCurtainForTurn = null;
    let revealedTurnIdx = 0;
    let choosingColor = false;
    let reportedGameOver = false;
    const discardPile = api?.fx?.cardStack?.createPile?.({
      maxVisible: 24,
      cardWidth: 50,
      cardHeight: 70
    }) || null;
    const handDetachFns = [];
    let pendingDrop = null;
    let seededInitialTop = false;
    const unsubs = [];

    function makeRoomPlayers() {
      const list = Array.isArray(room.players) ? room.players.slice(0, 4) : [];
      const out = list.map((p, idx) => ({
        id: p.id,
        name: p.name || `Người ${idx + 1}`,
        avatar: p.avatar || String(idx + 1),
        isAi: false
      }));
      if (out.length === 1) {
        out.push({ id: 'ai_bot_1', name: 'Minh (Máy)', avatar: '🦊', isAi: true });
      }
      return out;
    }

    function initFreshState() {
      if (isRoom) {
        return UnoEngine.createInitialState({
          mode: 'pvp',
          stackDraw,
          players: makeRoomPlayers()
        });
      }
      const base = UnoEngine.createInitialState({
        mode,
        playerCount: cfgPlayerCount,
        stackDraw
      });
      if (mode === 'ai' && api?.currentUser?.displayName) {
        base.players[0].name = api.currentUser.displayName;
        if (api.currentUser.avatar) base.players[0].avatar = api.currentUser.avatar;
      }
      return base;
    }

    function getActiveViewerId() {
      if (isRoom) return myId;
      if (mode === 'ai') return state.players[0].id;
      return state.players[state.turn]?.id || state.players[0].id;
    }

    function refreshLocalView() {
      if (!state) return;
      view = UnoEngine.getPlayerView(state, getActiveViewerId());
    }

    if (isRoom) {
      if (isHost) {
        state = initFreshState();
        view = UnoEngine.getPlayerView(state, myId);
      } else {
        view = null;
      }
    } else if (savedState && savedState.state && Array.isArray(savedState.state.hands) && savedState.state.hands.length >= 2) {
      state = UnoEngine.cloneState(savedState.state);
      revealedTurnIdx = state.turn;
      reportedGameOver = state.phase === 'ended';
      refreshLocalView();
    } else {
      state = initFreshState();
      revealedTurnIdx = 0;
      refreshLocalView();
    }

    function clearAiTimer() {
      if (aiTimer) {
        clearTimeout(aiTimer);
        aiTimer = null;
      }
    }

    function persistLocal() {
      if (isRoom || !state || !api?.saveState) return;
      if (state.phase === 'ended') api.saveState(null);
      else api.saveState({ state: UnoEngine.cloneState(state) });
    }

    function syncRoomViews() {
      if (!isRoom || !isHost || !state) return;
      view = UnoEngine.getPlayerView(state, myId);
      room.broadcastView((peerId) => ({
        kind: 'uno-view',
        payload: UnoEngine.getPlayerView(state, peerId)
      }));
    }

    function checkGameOver(v) {
      if (!v || v.phase !== 'ended' || reportedGameOver) return;
      reportedGameOver = true;
      clearAiTimer();
      api?.playSound?.('win');
      api?.vibrate?.([25, 45, 25]);

      const winnerObj = v.players[v.winner] || { name: 'Người chiến thắng' };
      const iWon = v.myIndex === v.winner;
      let result = 'pvp';
      if (mode === 'ai' || isRoom) {
        result = iWon ? 'win' : 'loss';
      }
      const counts = v.players.map((p) => `${p.name}: ${p.handCount} lá`).join(' · ');
      api?.onGameOver?.({
        result,
        title: iWon && (mode === 'ai' || isRoom) ? 'Bạn đã về nhất!' : `${winnerObj.name} chiến thắng!`,
        subtitle: `Đã đánh hết bài sau ${v.turnNumber} lượt.`,
        summary: counts
      });
    }

    function pushUndoIfHumanStart() {
      if (isRoom || mode !== 'ai' || !state) return;
      if (state.turn === 0 && !state.drawnCardId && state.phase === 'playing') {
        undoStack.push(UnoEngine.cloneState(state));
        if (undoStack.length > 20) undoStack.shift();
      }
    }

    function scheduleAiIfNeeded() {
      clearAiTimer();
      if (destroyed || !state || !isHost || state.phase !== 'playing') return;
      const activePlayer = state.players[state.turn];
      if (!activePlayer || !activePlayer.isAi) return;

      aiTimer = setTimeout(() => {
        aiTimer = null;
        if (destroyed || !state || state.phase !== 'playing') return;
        const pIdx = state.turn;
        const action = UnoEngine.getBestAction(state, pIdx);
        if (action.callUno) {
          const uRes = UnoEngine.callUno(state, pIdx);
          if (uRes.ok) {
            state = uRes.state;
            api?.showToast?.(`${state.players[pIdx].name} hô UNO!`);
          }
        }
        applyHostAction(state.players[pIdx].id, action, true);
      }, 680);
    }

    function applyHostAction(fromId, action, fromAi = false) {
      if (!isHost || !state || !action || typeof action !== 'object') return;
      const actorIdx = state.players.findIndex((p) => p.id === fromId);
      if (actorIdx < 0) return;
      const isLocalActor = !fromAi && (!isRoom || fromId === myId);

      if (action.type === 'uno') {
        const res = UnoEngine.callUno(state, actorIdx);
        if (!res.ok) {
          if (isLocalActor) api?.showToast?.(res.error);
          return;
        }
        state = res.state;
        api?.playSound?.('check');
        api?.vibrate?.([18, 25, 18]);
        api?.showToast?.(`${state.players[actorIdx].name} hô UNO!`);
        if (isRoom) syncRoomViews();
        else {
          refreshLocalView();
          persistLocal();
        }
        render();
        return;
      }

      if (action.type === 'catchUno') {
        const res = UnoEngine.catchUno(state, action.targetIdx);
        if (!res.ok) return;
        state = res.state;
        api?.playSound?.('invalid');
        api?.showToast?.(`${state.players[action.targetIdx].name} quên hô UNO (+2 lá)!`);
        if (isRoom) syncRoomViews();
        else {
          refreshLocalView();
          persistLocal();
        }
        render();
        return;
      }

      if (actorIdx !== state.turn) {
        if (isLocalActor) api?.showToast?.('Chưa đến lượt của bạn.');
        return;
      }

      const prevTurn = state.turn;

      if (action.type === 'play') {
        if (!fromAi) pushUndoIfHumanStart();
        const res = UnoEngine.playCard(state, actorIdx, action.cardId, action.chosenColor);
        if (!res.ok) {
          if (isLocalActor) {
            pendingDrop = null;
            api?.playSound?.('invalid');
            api?.showToast?.(res.error);
          }
          if (!fromAi && mode === 'ai' && !isRoom) undoStack.pop();
          return;
        }
        state = res.state;
        hintedCardId = null;
        const drop = isLocalActor ? pendingDrop : null;
        if (isLocalActor) pendingDrop = null;
        const playedColor = state.lastAction?.chosenColor || state.activeColor;
        const actorName = state.players[actorIdx]?.name || '';
        pushCardToDiscardPile(
          state.lastAction?.card,
          playedColor,
          actorName,
          drop || { seed: state.turnNumber * 31 + actorIdx }
        );
        throwUnoCard(
          state.lastAction?.card,
          actorIdx,
          playedColor,
          isLocalActor ? 'me' : actorIdx
        );
        if (res.effect === 'draw2' || res.effect === 'wild4' || res.effect === 'skip') {
          api?.playSound?.('capture');
          api?.vibrate?.(18);
        } else if (res.effect === 'reverse' || res.effect === 'wild') {
          api?.playSound?.('flip');
          api?.vibrate?.(14);
        } else {
          api?.playSound?.('woodTap');
          api?.vibrate?.(10);
        }
      } else if (action.type === 'draw') {
        if (!fromAi) pushUndoIfHumanStart();
        const res = UnoEngine.drawCard(state, actorIdx);
        if (!res.ok) {
          if (!fromAi && mode === 'ai' && !isRoom) undoStack.pop();
          return;
        }
        state = res.state;
        hintedCardId = null;
        throwUnoDraw();
        api?.playSound?.('flip');
        api?.vibrate?.(10);
        if (!fromAi && res.penaltyCount) {
          api?.showToast?.(`Đã rút phạt ${res.penaltyCount} lá bài`);
        } else if (isLocalActor && res.canPlayDrawn) {
          api?.showToast?.('Lá vừa bốc đánh được — chọn đánh hoặc Bỏ qua');
        }
      } else if (action.type === 'pass') {
        const res = UnoEngine.passTurn(state, actorIdx);
        if (!res.ok) return;
        state = res.state;
        hintedCardId = null;
        api?.playSound?.('woodTap');
      } else {
        return;
      }

      if (mode === 'pvp' && !isRoom && state.phase === 'playing' && state.turn !== prevTurn) {
        privacyCurtainForTurn = state.turn;
      } else if (mode === 'pvp' && !isRoom && state.turn === prevTurn) {
        revealedTurnIdx = state.turn;
      }

      if (isRoom) syncRoomViews();
      else {
        refreshLocalView();
        persistLocal();
      }

      render();
      checkGameOver(view);
      scheduleAiIfNeeded();
    }

    function sendOrApply(action) {
      if (isRoom && !isHost) {
        room.sendAction(action);
      } else if (isRoom) {
        applyHostAction(myId, action, false);
      } else {
        applyHostAction(getActiveViewerId(), action, false);
      }
    }

    function handleCardTap(card, dropCoords = null) {
      if (!view || view.phase !== 'playing' || view.turn !== view.myIndex) return;
      if (!view.playableIds.includes(card.id)) {
        pendingDrop = null;
        api?.playSound?.('invalid');
        api?.showToast?.(
          view.pendingDraw > 0
            ? 'Đang cộng dồn +2! Chỉ đánh được +2 hoặc bấm chồng bài để rút.'
            : 'Lá bài chưa trùng màu hoặc số.'
        );
        return;
      }

      pendingDrop = dropCoords || null;
      if (card.color === 'wild') {
        if (choosingColor) return;
        choosingColor = true;
        api.openChoiceModal({
          title: card.value === 'wild4' ? 'Chọn màu mới (+4 lá)' : 'Chọn màu tiếp theo',
          choices: UnoEngine.COLORS.map((col) => ({
            value: col,
            label: UnoEngine.COLOR_INFO[col].label,
            iconHtml: swatchIcon(UnoEngine.COLOR_INFO[col].hex)
          }))
        }).then((chosen) => {
          choosingColor = false;
          if (destroyed) {
            pendingDrop = null;
            return;
          }
          sendOrApply({ type: 'play', cardId: card.id, chosenColor: chosen || 'red' });
        });
      } else {
        sendOrApply({ type: 'play', cardId: card.id });
      }
    }

    function updateHudFromView(v) {
      if (!v) {
        api?.updateHud?.({
          topPlayer: { name: 'Phòng chờ', avatar: '🃏', score: '—', active: false },
          bottomPlayer: { name: api?.currentUser?.displayName || 'Bạn', avatar: api?.currentUser?.avatar || 'B', score: '—', active: false },
          statusText: 'Đang đồng bộ bàn Bài Đổi Màu...',
          canUndo: false,
          canHint: false
        });
        return;
      }

      const activeP = v.players[v.turn] || v.players[0];
      const me = v.myIndex >= 0 ? v.players[v.myIndex] : v.players[0];
      const colInfo = UnoEngine.COLOR_INFO[v.activeColor] || UnoEngine.COLOR_INFO.red;

      let statusText = '';
      if (v.phase === 'ended') {
        statusText = `${v.players[v.winner]?.name || 'Người chơi'} chiến thắng!`;
      } else if (v.pendingDraw > 0) {
        statusText = `Cộng dồn +${v.pendingDraw}! Lượt của ${activeP.name}`;
      } else if (v.turn === v.myIndex && !activeP.isAi) {
        statusText = v.drawnCardId
          ? `Đánh lá vừa bốc hoặc Bỏ qua · Màu ${colInfo.label}`
          : `Lượt của bạn · Màu ${colInfo.label}`;
      } else {
        statusText = `Lượt của ${activeP.name} · Màu ${colInfo.label}`;
      }

      const oppCount = v.players.filter((_, i) => i !== v.myIndex).length;
      const topLabel = oppCount > 1 ? `${oppCount} đối thủ` : (v.players.find((_, i) => i !== v.myIndex)?.name || 'Đối thủ');
      const topActive = v.phase === 'playing' && v.turn !== v.myIndex;
      const topThinking = topActive && Boolean(activeP?.isAi);

      api?.updateHud?.({
        topPlayer: {
          name: oppCount > 1 ? (topActive ? activeP.name : topLabel) : topLabel,
          avatar: topActive ? (activeP?.avatar || '🃏') : '🃏',
          color: colInfo.hex,
          score: `${v.direction === 1 ? '↻' : '↺'}`,
          active: topActive,
          thinking: topThinking,
          capturedHtml: v.pendingDraw > 0 ? `Phạt +${v.pendingDraw} lá` : `Còn ${v.drawCount} lá rút`
        },
        bottomPlayer: {
          name: me?.name || 'Bạn',
          avatar: me?.avatar || 'B',
          color: colInfo.hex,
          score: `${v.hand.length} lá`,
          active: v.phase === 'playing' && v.turn === v.myIndex,
          capturedHtml: me && v.hand.length <= 2 && v.players[v.myIndex]?.unoSafe ? 'Đã hô UNO!' : `Màu: ${colInfo.label}`
        },
        statusText,
        canUndo: !isRoom && mode === 'ai' && undoStack.length > 0 && v.phase === 'playing',
        canHint: v.phase === 'playing' && v.turn === v.myIndex && privacyCurtainForTurn === null
      });
    }

    const PERSONA_IDS = ['scholar', 'heroine', 'detective', 'master', 'traveler', 'tea_master'];
    const SEAT_COLORS = ['#1E6B58', '#B83B2A', '#245E8A', '#C78A1F'];
    let lastGuestActionKey = null;

    function unoCardShortLabel(card) {
      if (!card) return 'Bài';
      if (card.value === 'skip') return 'Cấm lượt';
      if (card.value === 'reverse') return 'Đổi chiều';
      if (card.value === 'draw2') return '+2';
      if (card.value === 'wild') return 'Đổi màu';
      if (card.value === 'wild4') return '+4';
      return String(card.value ?? '');
    }

    function unoCardToStackSpec(card, chosenColor, ownerName) {
      if (!card) return null;
      const colorKey = card.color === 'wild' ? (chosenColor || 'wild') : card.color;
      const info = UnoEngine.COLOR_INFO[colorKey] || UnoEngine.COLOR_INFO.wild;
      const bgMap = {
        red: '#FCE4E0',
        jade: '#DCF4EA',
        gold: '#FFF3CC',
        blue: '#DFECFC',
        wild: '#ECE6DE'
      };
      return {
        id: card.id,
        label: unoCardShortLabel(card),
        sublabel: info.label,
        icon: cardGlyph(card.value),
        badge: ownerName ? ownerName.slice(0, 6) : '',
        color: info.hex,
        bg: bgMap[colorKey] || '#FFF7E6',
        kind: card.type || 'number',
        ownerName: ownerName || ''
      };
    }

    function pushCardToDiscardPile(card, chosenColor, ownerName, rawDrop) {
      if (!discardPile || !card) return;
      const spec = unoCardToStackSpec(card, chosenColor, ownerName);
      if (!spec) return;
      discardPile.push(spec, rawDrop);
    }

    function seedDiscardPileFromView(v) {
      if (!discardPile || !v || !v.topCard) return;
      discardPile.clear();
      pushCardToDiscardPile(v.topCard, v.activeColor, '', { xPct: 58, yPct: 48, rotDeg: -4 });
      seededInitialTop = true;
    }

    function detachHandDrags() {
      while (handDetachFns.length > 0) {
        const fn = handDetachFns.pop();
        try {
          if (typeof fn === 'function') fn();
        } catch {
          // ignore
        }
      }
    }

    function throwUnoCard(card, actorIdx, chosenColor, fromOverride = null) {
      if (!card) return;
      const colorKey = card.color === 'wild' ? (chosenColor || 'wild') : card.color;
      const info = UnoEngine.COLOR_INFO[colorKey] || UnoEngine.COLOR_INFO.wild;
      const from = fromOverride !== null ? fromOverride : actorIdx;
      api?.fx?.throwCard?.(
        {
          label: unoCardShortLabel(card),
          sublabel: info.label,
          color: info.hex,
          icon: cardGlyph(card.value)
        },
        { from, action: 'play' }
      );
    }

    function throwUnoDraw() {
      api?.fx?.throwCard?.(
        { label: 'Rút bài', faceDown: true, color: '#2B241F', icon: '🂠' },
        { from: 'top', action: 'draw' }
      );
    }

    function syncTableSeats(v) {
      if (!v || !Array.isArray(v.players) || v.players.length === 0) return;
      const seats = v.players.map((p, idx) => ({
        id: p.id,
        name: p.name,
        personaId: PERSONA_IDS[idx % PERSONA_IDS.length],
        color: SEAT_COLORS[idx % SEAT_COLORS.length],
        active: v.phase === 'playing' && idx === v.turn,
        alive: true,
        thinking: v.phase === 'playing' && idx === v.turn && Boolean(p.isAi),
        stash: `🃏 ${p.handCount} lá`,
        stashIcon: '🃏',
        badge: p.unoSafe ? 'UNO!' : '',
        holdingCards: p.handCount > 0
      }));
      api?.fx?.updateTableSeats?.({
        playerCount: v.players.length,
        mySeatIndex: v.myIndex >= 0 ? v.myIndex : 0,
        seats
      });
    }

    if (view && view.topCard) {
      seedDiscardPileFromView(view);
    }

    const root = document.createElement('div');
    root.className = 'uno-root';
    container.innerHTML = '';
    container.appendChild(root);

    function render() {
      if (destroyed) return;
      detachHandDrags();
      root.innerHTML = '';

      if (!view) {
        updateHudFromView(null);
        const loading = document.createElement('div');
        loading.className = 'uno-loading';
        loading.textContent = 'Đang chia bài từ chủ phòng...';
        root.appendChild(loading);
        return;
      }

      const v = view;
      updateHudFromView(v);
      syncTableSeats(v);

      const isMyTurn = v.phase === 'playing' && v.turn === v.myIndex;
      const myUnoSafe = Boolean(v.players[v.myIndex]?.unoSafe);
      const colInfo = UnoEngine.COLOR_INFO[v.activeColor] || UnoEngine.COLOR_INFO.red;

      // 1. Opponent Strip
      const oppStrip = document.createElement('div');
      oppStrip.className = 'uno-opponents';
      v.players.forEach((p, idx) => {
        if (idx === v.myIndex) return;
        const pill = document.createElement('div');
        pill.className = `uno-opp-pill${v.turn === idx && v.phase === 'playing' ? ' is-turn' : ''}`;
        const canCatch = p.handCount === 1 && !p.unoSafe && v.phase === 'playing';
        pill.innerHTML = `
          <span class="uno-opp-avatar">${escapeText(p.avatar)}</span>
          <span class="uno-opp-info">
            <span class="uno-opp-name">${escapeText(p.name)}</span>
            <span class="uno-opp-count">${p.handCount} lá</span>
          </span>
          ${p.handCount === 1 && p.unoSafe ? '<span class="uno-opp-tag is-safe">UNO!</span>' : ''}
        `;
        if (canCatch) {
          const catchBtn = document.createElement('button');
          catchBtn.type = 'button';
          catchBtn.className = 'uno-catch-btn';
          catchBtn.textContent = 'Bắt!';
          catchBtn.addEventListener('click', () => {
            sendOrApply({ type: 'catchUno', targetIdx: idx });
          });
          pill.appendChild(catchBtn);
        }
        oppStrip.appendChild(pill);
      });
      root.appendChild(oppStrip);

      // 2. Jade Felt Tabletop
      const table = document.createElement('div');
      table.className = `uno-table is-active-${v.activeColor}${discardPile ? ' has-stack-pile' : ''}`;

      // Direction ring indicator
      const dirRing = document.createElement('div');
      dirRing.className = `uno-dir-ring${v.direction === -1 ? ' is-ccw' : ''}`;
      dirRing.setAttribute('aria-hidden', 'true');
      dirRing.innerHTML = `
        <svg viewBox="0 0 220 220">
          <circle cx="110" cy="110" r="98" fill="none" stroke="currentColor" stroke-width="2" stroke-dasharray="18 14" opacity="0.45"/>
          <path d="M110 7 L122 14 L110 21 Z" fill="currentColor" opacity="0.8"/>
          <path d="M110 213 L98 206 L110 199 Z" fill="currentColor" opacity="0.8"/>
        </svg>
      `;
      table.appendChild(dirRing);

      // Persistent 3D free-drop discard pile surface
      const stackSurface = document.createElement('div');
      stackSurface.className = 'uno-stack-surface cs3d-surface';
      stackSurface.setAttribute('aria-hidden', 'true');
      table.appendChild(stackSurface);
      if (discardPile && typeof discardPile.renderInto === 'function') {
        discardPile.renderInto(stackSurface);
      }

      const pilesRow = document.createElement('div');
      pilesRow.className = 'uno-piles-row';

      // Draw Deck with dynamic 3D cardstock tower thickness
      const canDraw = isMyTurn && !v.drawnCardId;
      const mustDraw = canDraw && (v.pendingDraw > 0 || v.playableIds.length === 0);
      const deckLayers = api?.fx?.models?.getDeckLayerCount?.(v.drawCount, 10)
        ?? (v.drawCount > 0 ? Math.min(10, Math.ceil(v.drawCount / 10)) : 0);
      const drawBtn = document.createElement('button');
      drawBtn.type = 'button';
      drawBtn.className = `uno-draw-deck${mustDraw ? ' is-pulse' : ''}`;
      drawBtn.style.setProperty('--deck-layers', String(deckLayers));
      drawBtn.dataset.deckLayers = String(deckLayers);
      drawBtn.disabled = !canDraw;
      drawBtn.setAttribute('aria-label', v.pendingDraw > 0 ? `Rút phạt ${v.pendingDraw} lá` : 'Rút 1 lá bài');
      drawBtn.innerHTML = `
        <span class="uno-deck-inner">
          <span class="uno-deck-diamond"><span>HCV</span></span>
        </span>
        <span class="uno-deck-count">${v.pendingDraw > 0 ? `+${v.pendingDraw}` : v.drawCount}</span>
      `;
      drawBtn.addEventListener('click', () => {
        if (!canDraw) return;
        sendOrApply({ type: 'draw' });
      });
      pilesRow.appendChild(drawBtn);

      // Discard Pile Ring (subtle target halo beneath 3D dropped stack; fallback card if cardStack unavailable)
      const discardWrap = document.createElement('div');
      discardWrap.className = `uno-discard-ring is-color-${v.activeColor}`;
      if (discardPile) {
        const targetPad = document.createElement('div');
        targetPad.className = 'uno-discard-target';
        targetPad.textContent = 'Thả bài';
        discardWrap.appendChild(targetPad);
      } else if (v.topCard) {
        discardWrap.appendChild(buildCardEl(v.topCard, { size: 'pile' }));
      }
      pilesRow.appendChild(discardWrap);

      table.appendChild(pilesRow);

      // Center caption chip
      const actionNote = describeAction(v.lastAction, v.players);
      const caption = document.createElement('div');
      caption.className = 'uno-table-caption';
      caption.innerHTML = `
        <span class="uno-color-pill is-color-${v.activeColor}">
          <span class="uno-color-dot"></span>${escapeText(colInfo.label)}
        </span>
        ${v.pendingDraw > 0 ? `<span class="uno-stack-badge">Dồn +${v.pendingDraw}</span>` : ''}
        ${actionNote ? `<span class="uno-last-action">${escapeText(actionNote)}</span>` : ''}
      `;
      table.appendChild(caption);

      root.appendChild(table);

      // 3. Action Strip (Hô UNO / Bỏ qua lượt)
      const actions = document.createElement('div');
      actions.className = 'uno-action-strip';

      const canCallUno = v.phase === 'playing' && v.hand.length <= 2 && !myUnoSafe;
      const unoBtn = document.createElement('button');
      unoBtn.type = 'button';
      unoBtn.className = `uno-btn-uno${canCallUno ? ' is-alert' : ''}${myUnoSafe && v.hand.length <= 2 ? ' is-safe' : ''}`;
      unoBtn.disabled = !canCallUno;
      unoBtn.textContent = myUnoSafe && v.hand.length <= 2 ? '✓ Đã hô UNO!' : 'Hô UNO!';
      unoBtn.addEventListener('click', () => {
        if (!canCallUno) return;
        sendOrApply({ type: 'uno' });
      });
      actions.appendChild(unoBtn);

      if (isMyTurn && v.drawnCardId) {
        const passBtn = document.createElement('button');
        passBtn.type = 'button';
        passBtn.className = 'uno-btn-pass';
        passBtn.textContent = 'Bỏ qua lượt';
        passBtn.addEventListener('click', () => {
          sendOrApply({ type: 'pass' });
        });
        actions.appendChild(passBtn);
      } else {
        const turnHint = document.createElement('div');
        turnHint.className = 'uno-turn-hint';
        turnHint.textContent = v.phase === 'ended'
          ? 'Ván đấu kết thúc'
          : isMyTurn
            ? (v.playableIds.length > 0 ? `${v.playableIds.length} lá đánh được` : 'Chạm chồng bài để rút')
            : `Đợi ${v.players[v.turn]?.name || ''}...`;
        actions.appendChild(turnHint);
      }

      root.appendChild(actions);

      // 4. Player Hand Dock
      const handWrap = document.createElement('div');
      handWrap.className = 'uno-hand-dock';
      const handScroll = document.createElement('div');
      handScroll.className = 'uno-hand-scroll uno-hand';
      if (v.hand.length > 8) handScroll.classList.add('is-dense');

      const cards = v.hand;
      const mid = (cards.length - 1) / 2;
      const spreadDeg = Math.min(18, Math.max(6, cards.length * 2.4));

      cards.forEach((card, idx) => {
        const isPlayable = isMyTurn && v.playableIds.includes(card.id);
        const norm = cards.length > 1 ? (idx - mid) / Math.max(mid, 1) : 0;
        const fanDeg = (norm * spreadDeg).toFixed(1);
        const fanY = (norm * norm * (cards.length > 3 ? 14 : 6)).toFixed(1);

        const cardEl = buildCardEl(card, {
          interactive: true,
          playable: isPlayable,
          dimmed: !isPlayable,
          disabled: !isMyTurn,
          hinted: card.id === hintedCardId,
          drawnHighlight: card.id === v.drawnCardId
        });
        cardEl.classList.add('uno-hand-card');
        cardEl.style.setProperty('--fan-deg', `${fanDeg}deg`);
        cardEl.style.setProperty('--fan-y', `${fanY}px`);
        cardEl.style.zIndex = String(idx + 1);
        cardEl.addEventListener('click', () => {
          if (cardEl.dataset.wasDragged === '1') return;
          handleCardTap(card);
        });
        if (isPlayable && api?.fx?.cardStack?.attachDraggableCard) {
          const detach = api.fx.cardStack.attachDraggableCard(cardEl, {
            getDropZoneEl: () => root.querySelector('.uno-table'),
            canDrag: () => !destroyed && isMyTurn && v.playableIds.includes(card.id),
            cardSpec: unoCardToStackSpec(
              card,
              card.color === 'wild' ? v.activeColor : card.color,
              v.players[v.myIndex]?.name || ''
            ),
            onDrop: (dropCoords) => handleCardTap(card, dropCoords),
            onReject: () => api?.playSound?.('woodTap')
          });
          if (typeof detach === 'function') handDetachFns.push(detach);
        }
        handScroll.appendChild(cardEl);
      });

      handWrap.appendChild(handScroll);
      root.appendChild(handWrap);

      // 5. Pass-and-Play Privacy Curtain
      if (!isRoom && mode === 'pvp' && privacyCurtainForTurn !== null && v.phase === 'playing') {
        const nextPlayer = v.players[privacyCurtainForTurn] || v.players[v.turn];
        const curtain = document.createElement('div');
        curtain.className = 'uno-curtain';
        curtain.innerHTML = `
          <div class="uno-curtain-card">
            <div class="uno-curtain-avatar">${escapeText(nextPlayer.avatar)}</div>
            <div class="uno-curtain-title">Chuyền máy cho ${escapeText(nextPlayer.name)}</div>
            <p class="uno-curtain-sub">Các người chơi khác vui lòng quay đi trước khi mở bài.</p>
            <button type="button" class="uno-curtain-btn">Xem bài của tôi</button>
          </div>
        `;
        curtain.querySelector('.uno-curtain-btn').addEventListener('click', () => {
          revealedTurnIdx = privacyCurtainForTurn;
          privacyCurtainForTurn = null;
          api?.playSound?.('flip');
          render();
        });
        root.appendChild(curtain);
      }
    }

    if (isRoom) {
      if (isHost) {
        unsubs.push(room.onAction((fromId, action) => {
          if (destroyed) return;
          applyHostAction(fromId, action, false);
        }));
        syncRoomViews();
      } else {
        unsubs.push(room.onView((msg) => {
          if (destroyed) return;
          const payload = msg && msg.kind === 'uno-view' ? msg.payload : msg;
          if (!payload || !Array.isArray(payload.players)) return;
          const prevView = view;
          const act = payload.lastAction;
          const actKey = act ? `${payload.turnNumber}:${act.type}:${act.playerIdx}:${act.card?.id || ''}:${act.count || 0}` : null;
          if (prevView && payload.turnNumber < prevView.turnNumber) {
            discardPile?.clear?.();
            pendingDrop = null;
            seededInitialTop = false;
            lastGuestActionKey = null;
          }
          if (!seededInitialTop && payload.topCard) {
            seedDiscardPileFromView(payload);
          } else if (lastGuestActionKey !== null && actKey && actKey !== lastGuestActionKey) {
            if ((act.type === 'play' || act.type === 'win') && act.card) {
              const isMeActor = act.playerIdx === payload.myIndex;
              const drop = isMeActor ? pendingDrop : null;
              if (isMeActor) pendingDrop = null;
              const playedColor = act.chosenColor || payload.activeColor;
              pushCardToDiscardPile(
                act.card,
                playedColor,
                payload.players[act.playerIdx]?.name || '',
                drop || { seed: payload.turnNumber * 31 + act.playerIdx }
              );
              throwUnoCard(act.card, act.playerIdx, playedColor, isMeActor ? 'me' : act.playerIdx);
            } else if (act.type === 'draw_penalty' || act.type === 'draw_playable' || act.type === 'draw_pass') {
              throwUnoDraw();
            }
          }
          lastGuestActionKey = actKey || '';
          view = payload;
          hintedCardId = null;
          render();
          checkGameOver(view);
        }));
      }
    }

    render();
    scheduleAiIfNeeded();

    return {
      undo() {
        if (isRoom || mode !== 'ai' || undoStack.length === 0) return;
        clearAiTimer();
        state = undoStack.pop();
        hintedCardId = null;
        pendingDrop = null;
        reportedGameOver = false;
        refreshLocalView();
        discardPile?.clear?.();
        seededInitialTop = false;
        seedDiscardPileFromView(view);
        persistLocal();
        api?.playSound?.('woodTap');
        render();
      },
      hint() {
        if (!view || view.phase !== 'playing' || view.turn !== view.myIndex) return;
        if (isRoom) {
          // Compute hint purely from visible player view (no access to secret deck)
          const playable = view.hand.filter((c) => view.playableIds.includes(c.id));
          if (playable.length === 0) {
            api?.showToast?.(view.drawnCardId ? 'Gợi ý: bấm Bỏ qua lượt.' : 'Gợi ý: chạm chồng bài để rút!');
          } else {
            const pick = playable.find((c) => c.value === 'draw2') || playable.find((c) => c.color !== 'wild') || playable[0];
            hintedCardId = pick.id;
            api?.showToast?.(`Gợi ý đánh: ${cardAriaLabel(pick)}`);
          }
          render();
          return;
        }
        const best = UnoEngine.getBestAction(state, view.myIndex);
        if (best.type === 'play') {
          hintedCardId = best.cardId;
          const card = view.hand.find((c) => c.id === best.cardId);
          api?.showToast?.(`Gợi ý đánh: ${cardAriaLabel(card)}`);
        } else if (best.type === 'draw') {
          hintedCardId = null;
          api?.showToast?.(view.pendingDraw > 0 ? 'Gợi ý: rút phạt để qua lượt.' : 'Gợi ý: chạm chồng bài để rút 1 lá.');
        } else {
          hintedCardId = null;
          api?.showToast?.('Gợi ý: bấm Bỏ qua lượt.');
        }
        api?.playSound?.('woodTap');
        render();
      },
      restart() {
        if (isRoom && !isHost) {
          api?.showToast?.('Chỉ chủ phòng mới tạo được ván mới.');
          return;
        }
        clearAiTimer();
        undoStack = [];
        hintedCardId = null;
        pendingDrop = null;
        privacyCurtainForTurn = null;
        revealedTurnIdx = 0;
        reportedGameOver = false;
        lastGuestActionKey = null;
        discardPile?.clear?.();
        seededInitialTop = false;
        state = initFreshState();
        if (isRoom) {
          syncRoomViews();
        } else {
          refreshLocalView();
          persistLocal();
        }
        seedDiscardPileFromView(view);
        api?.playSound?.('flip');
        render();
        scheduleAiIfNeeded();
      },
      destroy() {
        destroyed = true;
        clearAiTimer();
        detachHandDrags();
        discardPile?.clear?.();
        pendingDrop = null;
        while (unsubs.length > 0) {
          const fn = unsubs.pop();
          try {
            if (typeof fn === 'function') fn();
          } catch {
            // ignore
          }
        }
      }
    };
  }

  return {
    id: 'uno',
    name: 'Bài Đổi Màu',
    subtitle: 'Đánh bài cùng màu, đổi chiều & hô UNO!',
    category: 'party',
    categories: ['party', 'family'],
    playersLabel: '1–4 người',
    durationLabel: '5–15 phút',
    accentColor: '#C27A22',
    supportsRoom: true,
    minRoomPlayers: 2,
    maxRoomPlayers: 4,
    iconSvg: EMBLEM_SVG,
    rulesHtml: RULES_HTML,
    setupOptions: [
      {
        key: 'mode',
        label: 'Chế độ chơi',
        type: 'segmented',
        defaultValue: 'ai',
        options: [
          { value: 'ai', label: 'Đấu với máy' },
          { value: 'pvp', label: 'Chuyền tay 1 máy' }
        ]
      },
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
        key: 'stackDraw',
        label: 'Cộng dồn lá +2',
        type: 'toggle',
        defaultValue: true
      }
    ],
    mount
  };
})();

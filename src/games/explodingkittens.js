export const ExplodingKittensEngine = (() => {
  const CARD_TYPES = [
    'explode',
    'defuse',
    'skip',
    'attack',
    'future',
    'shuffle',
    'favor',
    'nope',
    'cat_pho',
    'cat_tra',
    'cat_non',
    'cat_dua'
  ];

  const CARD_INFO = {
    explode: {
      type: 'explode',
      name: 'Mèo Nổ',
      shortName: 'Mèo Nổ',
      emoji: '💣',
      isCat: false,
      playable: false,
      colorKey: 'bomb',
      desc: 'Rút trúng lá này sẽ nổ tung nếu bạn không có lá Gỡ Bom!'
    },
    defuse: {
      type: 'defuse',
      name: 'Gỡ Bom',
      shortName: 'Gỡ Bom',
      emoji: '🛠️',
      isCat: false,
      playable: false,
      colorKey: 'jade',
      desc: 'Tự động vô hiệu hóa Mèo Nổ và cho phép nhét bom lại vào bất kỳ vị trí nào.'
    },
    skip: {
      type: 'skip',
      name: 'Bỏ Lượt',
      shortName: 'Bỏ Lượt',
      emoji: '⏭️',
      isCat: false,
      playable: true,
      colorKey: 'slate',
      desc: 'Kết thúc lượt ngay mà không cần rút bài (trừ 1 lượt nếu đang bị Tấn Công).'
    },
    attack: {
      type: 'attack',
      name: 'Tấn Công',
      shortName: 'Tấn Công',
      emoji: '⚡',
      isCat: false,
      playable: true,
      colorKey: 'vermilion',
      desc: 'Qua lượt không cần rút và ép người kế tiếp phải rút 2 lượt (cộng dồn nếu nối chiêu!).'
    },
    future: {
      type: 'future',
      name: 'Xem Tương Lai',
      shortName: 'Xem Trước',
      emoji: '🔮',
      isCat: false,
      playable: true,
      colorKey: 'teal',
      desc: 'Bí mật xem trước 3 lá trên cùng của bộ bài rút.'
    },
    shuffle: {
      type: 'shuffle',
      name: 'Tráo Bài',
      shortName: 'Tráo Bài',
      emoji: '🔀',
      isCat: false,
      playable: true,
      colorKey: 'brass',
      desc: 'Xào trộn ngẫu nhiên toàn bộ chồng bài rút hiện tại.'
    },
    favor: {
      type: 'favor',
      name: 'Xin Bài',
      shortName: 'Xin Bài',
      emoji: '🎁',
      isCat: false,
      playable: true,
      colorKey: 'terracotta',
      desc: 'Chọn 1 đối thủ còn bài để lấy về 1 lá từ tay họ.'
    },
    nope: {
      type: 'nope',
      name: 'Không!',
      shortName: 'Không!',
      emoji: '✋',
      isCat: false,
      playable: true,
      colorKey: 'ink',
      desc: 'Chặn đứng lá hành động vừa được đánh ra (Bỏ Lượt, Tấn Công, Tráo Bài, Xem Trước, Xin Bài, Cặp Mèo).'
    },
    cat_pho: {
      type: 'cat_pho',
      name: 'Mèo Phở',
      shortName: 'Mèo Phở',
      emoji: '🍜',
      isCat: true,
      playable: false,
      colorKey: 'cat',
      desc: 'Đánh 1 cặp 2 lá Mèo Phở để cướp ngẫu nhiên 1 lá của đối thủ.'
    },
    cat_tra: {
      type: 'cat_tra',
      name: 'Mèo Trà Sữa',
      shortName: 'Trà Sữa',
      emoji: '🧋',
      isCat: true,
      playable: false,
      colorKey: 'cat',
      desc: 'Đánh 1 cặp 2 lá Mèo Trà Sữa để cướp ngẫu nhiên 1 lá của đối thủ.'
    },
    cat_non: {
      type: 'cat_non',
      name: 'Mèo Nón Lá',
      shortName: 'Nón Lá',
      emoji: '👒',
      isCat: true,
      playable: false,
      colorKey: 'cat',
      desc: 'Đánh 1 cặp 2 lá Mèo Nón Lá để cướp ngẫu nhiên 1 lá của đối thủ.'
    },
    cat_dua: {
      type: 'cat_dua',
      name: 'Mèo Dưa Hấu',
      shortName: 'Dưa Hấu',
      emoji: '🍉',
      isCat: true,
      playable: false,
      colorKey: 'cat',
      desc: 'Đánh 1 cặp 2 lá Mèo Dưa Hấu để cướp ngẫu nhiên 1 lá của đối thủ.'
    }
  };

  const AI_PRESETS = [
    { name: 'Mèo Bông', avatar: '🐱' },
    { name: 'Mèo Mướp', avatar: '🐯' },
    { name: 'Mèo Mun', avatar: '🐈‍⬛' }
  ];

  const SAFE_DECK_COUNTS = [
    ['skip', 4],
    ['attack', 4],
    ['future', 5],
    ['shuffle', 4],
    ['favor', 4],
    ['nope', 5],
    ['cat_pho', 4],
    ['cat_tra', 4],
    ['cat_non', 4],
    ['cat_dua', 4]
  ];

  const TOTAL_DEFUSE_CARDS = 6;
  const MAX_EVENT_LOG = 8;

  function pickRng(rng) {
    return typeof rng === 'function' ? rng : Math.random;
  }

  function shuffle(arr, rng) {
    const out = arr.slice();
    const rand = pickRng(rng);
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function cloneCard(card) {
    return card ? { id: card.id, type: card.type } : null;
  }

  function cloneState(state) {
    if (!state) return null;
    const peekMap = {};
    if (state.peekMap && typeof state.peekMap === 'object') {
      for (const [k, list] of Object.entries(state.peekMap)) {
        if (Array.isArray(list)) {
          peekMap[k] = list.map(cloneCard);
        }
      }
    }
    const lastAction = state.lastAction
      ? {
          ...state.lastAction,
          cards: Array.isArray(state.lastAction.cards) ? state.lastAction.cards.map(cloneCard) : [],
          prevDrawPile: Array.isArray(state.lastAction.prevDrawPile)
            ? state.lastAction.prevDrawPile.map(cloneCard)
            : null,
          transferredCard: state.lastAction.transferredCard
            ? cloneCard(state.lastAction.transferredCard)
            : null
        }
      : null;
    const pendingDefuse = state.pendingDefuse
      ? {
          playerIdx: state.pendingDefuse.playerIdx,
          card: cloneCard(state.pendingDefuse.card)
        }
      : null;

    return {
      phase: state.phase,
      mode: state.mode,
      difficulty: state.difficulty,
      players: state.players.map((p) => ({ ...p })),
      hands: state.hands.map((h) => h.map(cloneCard)),
      drawPile: state.drawPile.map(cloneCard),
      discardPile: state.discardPile.map(cloneCard),
      turn: state.turn,
      turnsRemaining: state.turnsRemaining,
      winner: state.winner,
      turnNumber: state.turnNumber,
      seq: state.seq,
      pendingDefuse,
      peekMap,
      lastAction,
      eventLog: Array.isArray(state.eventLog) ? state.eventLog.slice() : []
    };
  }

  function pushLog(state, text) {
    state.eventLog.push(text);
    if (state.eventLog.length > MAX_EVENT_LOG) {
      state.eventLog.splice(0, state.eventLog.length - MAX_EVENT_LOG);
    }
  }

  function getAliveIndices(state) {
    const out = [];
    for (let i = 0; i < state.players.length; i += 1) {
      if (state.players[i].alive) out.push(i);
    }
    return out;
  }

  function getNextAlive(state, fromIdx) {
    const n = state.players.length;
    for (let step = 1; step <= n; step += 1) {
      const idx = (fromIdx + step) % n;
      if (state.players[idx].alive) return idx;
    }
    return fromIdx;
  }

  function createInitialState(options = {}) {
    const rand = pickRng(options.rng);
    const mode = options.mode === 'pvp' ? 'pvp' : 'ai';
    const difficulty = ['easy', 'medium', 'hard'].includes(options.difficulty)
      ? options.difficulty
      : 'medium';

    let players = [];
    if (Array.isArray(options.players) && options.players.length >= 2) {
      players = options.players.slice(0, 4).map((p, idx) => ({
        id: String(p.id || `p${idx}`),
        name: String(p.name || `Người ${idx + 1}`),
        avatar: String(p.avatar || String(idx + 1)),
        isAi: Boolean(p.isAi),
        alive: true,
        eliminatedAt: null
      }));
    } else {
      const parsed = Number(options.playerCount);
      const count = Math.min(4, Math.max(2, Number.isFinite(parsed) ? Math.floor(parsed) : 4));
      for (let i = 0; i < count; i += 1) {
        if (mode === 'ai') {
          if (i === 0) {
            players.push({ id: 'p0', name: 'Bạn', avatar: 'B', isAi: false, alive: true, eliminatedAt: null });
          } else {
            const preset = AI_PRESETS[(i - 1) % AI_PRESETS.length];
            players.push({ id: `ai${i}`, name: preset.name, avatar: preset.avatar, isAi: true, alive: true, eliminatedAt: null });
          }
        } else {
          players.push({ id: `p${i}`, name: `Người ${i + 1}`, avatar: String(i + 1), isAi: false, alive: true, eliminatedAt: null });
        }
      }
    }

    let idSeq = 1;
    const makeCard = (type) => ({ id: `ek_${idSeq++}`, type });

    let safePool = [];
    for (const [type, qty] of SAFE_DECK_COUNTS) {
      for (let k = 0; k < qty; k += 1) {
        safePool.push(makeCard(type));
      }
    }
    safePool = shuffle(safePool, rand);

    const playerCount = players.length;
    const hands = players.map(() => [makeCard('defuse')]);
    for (let r = 0; r < 4; r += 1) {
      for (let i = 0; i < playerCount; i += 1) {
        hands[i].push(safePool.pop());
      }
    }

    const extraDefuses = Math.max(0, TOTAL_DEFUSE_CARDS - playerCount);
    const drawPool = safePool.slice();
    for (let d = 0; d < extraDefuses; d += 1) {
      drawPool.push(makeCard('defuse'));
    }
    const bombCount = Math.max(1, playerCount - 1);
    for (let b = 0; b < bombCount; b += 1) {
      drawPool.push(makeCard('explode'));
    }

    const drawPile = shuffle(drawPool, rand);

    return {
      phase: 'playing',
      mode,
      difficulty,
      players,
      hands,
      drawPile,
      discardPile: [],
      turn: 0,
      turnsRemaining: 1,
      winner: null,
      turnNumber: 1,
      seq: 1,
      pendingDefuse: null,
      peekMap: {},
      lastAction: null,
      eventLog: [`Ván mới bắt đầu! Có ${bombCount} lá Mèo Nổ đang ẩn trong ${drawPile.length} lá.`]
    };
  }

  function getBombsInDeck(state) {
    let count = 0;
    for (const card of state.drawPile) {
      if (card.type === 'explode') count += 1;
    }
    return count;
  }

  function getDangerPercent(state) {
    if (!state || !Array.isArray(state.drawPile) || state.drawPile.length === 0) return 0;
    return Math.round((getBombsInDeck(state) / state.drawPile.length) * 100);
  }

  function getTopCards(drawPile, n = 3) {
    const out = [];
    for (let i = drawPile.length - 1; i >= 0 && out.length < n; i -= 1) {
      out.push(cloneCard(drawPile[i]));
    }
    return out;
  }

  function isActionCancelable(lastAction) {
    if (!lastAction || lastAction.canceled) return false;
    return ['skip', 'attack', 'future', 'shuffle', 'favor', 'cat_pair'].includes(lastAction.type);
  }

  function findValidTarget(state, actorIdx, targetIdx) {
    const aliveOpps = getAliveIndices(state).filter(
      (i) => i !== actorIdx && state.hands[i].length > 0
    );
    if (aliveOpps.length === 0) return -1;
    if (Number.isInteger(targetIdx) && aliveOpps.includes(targetIdx)) {
      return targetIdx;
    }
    if (aliveOpps.length === 1) return aliveOpps[0];
    return -1;
  }

  function checkWinner(next) {
    const alive = getAliveIndices(next);
    if (alive.length <= 1) {
      next.phase = 'ended';
      next.winner = alive.length === 1 ? alive[0] : null;
      next.pendingDefuse = null;
      next.lastAction = null;
      if (next.winner !== null) {
        pushLog(next, `🏆 ${next.players[next.winner].name} là người sống sót cuối cùng!`);
      }
      return true;
    }
    return false;
  }

  function advanceTurnAfterDrawOrSkip(next) {
    next.turnsRemaining -= 1;
    if (next.turnsRemaining <= 0) {
      next.turn = getNextAlive(next, next.turn);
      next.turnsRemaining = 1;
      next.turnNumber += 1;
    }
  }

  function playCard(state, playerIdx, cardId, targetIdx = null, options = {}) {
    if (!state || state.phase !== 'playing') {
      return { ok: false, error: 'Không thể đánh bài lúc này.' };
    }
    if (!Number.isInteger(playerIdx) || playerIdx < 0 || playerIdx >= state.players.length) {
      return { ok: false, error: 'Người chơi không hợp lệ.' };
    }
    const actor = state.players[playerIdx];
    if (!actor || !actor.alive) {
      return { ok: false, error: 'Bạn đã bị loại khỏi ván chơi.' };
    }

    const hand = state.hands[playerIdx];
    const cardPos = hand.findIndex((c) => c.id === cardId);
    if (cardPos < 0) {
      return { ok: false, error: 'Không tìm thấy lá bài trên tay.' };
    }
    const card = hand[cardPos];
    const info = CARD_INFO[card.type];
    if (!info) return { ok: false, error: 'Loại bài không hợp lệ.' };

    // Handle Nope (can interrupt outside active turn)
    if (card.type === 'nope') {
      if (!isActionCancelable(state.lastAction)) {
        return { ok: false, error: 'Không có lá hành động nào để chặn lúc này.' };
      }
      if (state.lastAction.playerIdx === playerIdx) {
        return { ok: false, error: 'Bạn không thể tự chặn chính mình.' };
      }
      const next = cloneState(state);
      const removed = next.hands[playerIdx].splice(cardPos, 1)[0];
      next.discardPile.push(removed);
      next.seq += 1;

      const canceled = next.lastAction;
      const victimName = next.players[canceled.playerIdx]?.name || 'Đối thủ';
      let canceledDesc = CARD_INFO[canceled.type]?.name || (canceled.type === 'cat_pair' ? 'Cặp Mèo' : 'hành động');

      if (canceled.type === 'skip' || canceled.type === 'attack') {
        next.turn = canceled.prevTurn;
        next.turnsRemaining = canceled.prevTurnsRemaining;
      } else if (canceled.type === 'future') {
        delete next.peekMap[canceled.playerIdx];
      } else if (canceled.type === 'shuffle') {
        if (Array.isArray(canceled.prevDrawPile)) {
          next.drawPile = canceled.prevDrawPile.map(cloneCard);
        }
      } else if (canceled.type === 'favor' || canceled.type === 'cat_pair') {
        if (canceled.transferredCard && Number.isInteger(canceled.targetIdx)) {
          const thiefHand = next.hands[canceled.playerIdx];
          const stealPos = thiefHand.findIndex((c) => c.id === canceled.transferredCard.id);
          if (stealPos >= 0) {
            const retCard = thiefHand.splice(stealPos, 1)[0];
            next.hands[canceled.targetIdx].push(retCard);
          }
        }
      }

      canceled.canceled = true;
      next.lastAction = null;
      pushLog(next, `✋ ${actor.name} đánh KHÔNG! — hủy ${canceledDesc} của ${victimName}!`);
      return {
        ok: true,
        state: next,
        effect: 'nope',
        canceledAction: { type: canceled.type, playerIdx: canceled.playerIdx }
      };
    }

    if (playerIdx !== state.turn) {
      return { ok: false, error: 'Chưa đến lượt của bạn.' };
    }
    if (card.type === 'defuse' || card.type === 'explode') {
      return { ok: false, error: 'Lá này không thể đánh trực tiếp.' };
    }
    if (info.isCat) {
      return { ok: false, error: 'Chọn thêm 1 lá mèo giống hệt để ghép đôi cướp bài!' };
    }

    const rand = pickRng(options.rng);
    const next = cloneState(state);
    const prevTurn = next.turn;
    const prevTurnsRemaining = next.turnsRemaining;

    if (card.type === 'skip') {
      const removed = next.hands[playerIdx].splice(cardPos, 1)[0];
      next.discardPile.push(removed);
      next.seq += 1;
      advanceTurnAfterDrawOrSkip(next);
      next.lastAction = {
        type: 'skip',
        playerIdx,
        cards: [cloneCard(removed)],
        prevTurn,
        prevTurnsRemaining,
        canceled: false,
        desc: `${actor.name} dùng Bỏ Lượt`,
        seq: next.seq
      };
      pushLog(next, `⏭️ ${actor.name} đánh Bỏ Lượt.`);
      return { ok: true, state: next, effect: 'skip' };
    }

    if (card.type === 'attack') {
      const removed = next.hands[playerIdx].splice(cardPos, 1)[0];
      next.discardPile.push(removed);
      next.seq += 1;
      const nextIdx = getNextAlive(next, next.turn);
      const bonusTurns = prevTurnsRemaining === 1 ? 2 : prevTurnsRemaining + 2;
      next.turn = nextIdx;
      next.turnsRemaining = bonusTurns;
      next.turnNumber += 1;
      next.lastAction = {
        type: 'attack',
        playerIdx,
        targetIdx: nextIdx,
        cards: [cloneCard(removed)],
        prevTurn,
        prevTurnsRemaining,
        canceled: false,
        desc: `${actor.name} Tấn Công ${next.players[nextIdx].name} (${bonusTurns} lượt!)`,
        seq: next.seq
      };
      pushLog(next, `⚡ ${actor.name} Tấn Công ${next.players[nextIdx].name} (${bonusTurns} lượt rút)!`);
      return { ok: true, state: next, effect: 'attack', targetIdx: nextIdx, turnsAssigned: bonusTurns };
    }

    if (card.type === 'future') {
      const removed = next.hands[playerIdx].splice(cardPos, 1)[0];
      next.discardPile.push(removed);
      next.seq += 1;
      const peekCards = getTopCards(next.drawPile, 3);
      next.peekMap[playerIdx] = peekCards;
      next.lastAction = {
        type: 'future',
        playerIdx,
        cards: [cloneCard(removed)],
        prevTurn,
        prevTurnsRemaining,
        canceled: false,
        desc: `${actor.name} Xem Tương Lai (3 lá đầu)`,
        seq: next.seq
      };
      pushLog(next, `🔮 ${actor.name} bí mật soi 3 lá trên cùng.`);
      return { ok: true, state: next, effect: 'future', peekCards: peekCards.map(cloneCard) };
    }

    if (card.type === 'shuffle') {
      const removed = next.hands[playerIdx].splice(cardPos, 1)[0];
      const prevDrawPile = next.drawPile.map(cloneCard);
      next.discardPile.push(removed);
      next.drawPile = shuffle(next.drawPile, rand);
      next.peekMap = {};
      next.seq += 1;
      next.lastAction = {
        type: 'shuffle',
        playerIdx,
        cards: [cloneCard(removed)],
        prevTurn,
        prevTurnsRemaining,
        prevDrawPile,
        canceled: false,
        desc: `${actor.name} đã Tráo Bài`,
        seq: next.seq
      };
      pushLog(next, `🔀 ${actor.name} đã xào trộn chồng bài rút.`);
      return { ok: true, state: next, effect: 'shuffle' };
    }

    if (card.type === 'favor') {
      const resolvedTarget = findValidTarget(state, playerIdx, targetIdx);
      if (resolvedTarget < 0) {
        return { ok: false, error: 'Hãy chọn một đối thủ còn bài trên tay.' };
      }
      const removed = next.hands[playerIdx].splice(cardPos, 1)[0];
      next.discardPile.push(removed);
      next.seq += 1;
      const targetHand = next.hands[resolvedTarget];
      // Favor transfers a card chosen by target (or random/non-defuse heuristic in quick mode)
      let giveIdx = Math.floor(rand() * targetHand.length);
      if (Number.isInteger(options.giveCardIndex) && options.giveCardIndex >= 0 && options.giveCardIndex < targetHand.length) {
        giveIdx = options.giveCardIndex;
      } else if (options.preferSafeGive) {
        const nonDefuse = targetHand.findIndex((c) => c.type !== 'defuse');
        if (nonDefuse >= 0) giveIdx = nonDefuse;
      }
      const given = targetHand.splice(giveIdx, 1)[0];
      next.hands[playerIdx].push(given);
      next.lastAction = {
        type: 'favor',
        playerIdx,
        targetIdx: resolvedTarget,
        cards: [cloneCard(removed)],
        transferredCard: cloneCard(given),
        prevTurn,
        prevTurnsRemaining,
        canceled: false,
        desc: `${actor.name} Xin Bài từ ${next.players[resolvedTarget].name}`,
        seq: next.seq
      };
      pushLog(next, `🎁 ${actor.name} xin thành công 1 lá từ ${next.players[resolvedTarget].name}.`);
      return {
        ok: true,
        state: next,
        effect: 'favor',
        targetIdx: resolvedTarget,
        stolenCard: cloneCard(given)
      };
    }

    return { ok: false, error: 'Lá bài chưa hỗ trợ.' };
  }

  function playCatPair(state, playerIdx, cardId1, cardId2, targetIdx = null, options = {}) {
    if (!state || state.phase !== 'playing') {
      return { ok: false, error: 'Không thể đánh cặp mèo lúc này.' };
    }
    if (playerIdx !== state.turn) {
      return { ok: false, error: 'Chưa đến lượt của bạn.' };
    }
    const actor = state.players[playerIdx];
    if (!actor || !actor.alive) {
      return { ok: false, error: 'Bạn đã bị loại khỏi ván chơi.' };
    }
    if (!cardId1 || !cardId2 || cardId1 === cardId2) {
      return { ok: false, error: 'Cần chọn 2 lá mèo khác nhau cùng loại.' };
    }

    const hand = state.hands[playerIdx];
    const c1 = hand.find((c) => c.id === cardId1);
    const c2 = hand.find((c) => c.id === cardId2);
    if (!c1 || !c2) {
      return { ok: false, error: 'Không tìm thấy đủ 2 lá mèo trên tay.' };
    }
    if (!CARD_INFO[c1.type]?.isCat || c1.type !== c2.type) {
      return { ok: false, error: 'Hai lá bài phải là cùng 1 loại Mèo Việt.' };
    }

    const resolvedTarget = findValidTarget(state, playerIdx, targetIdx);
    if (resolvedTarget < 0) {
      return { ok: false, error: 'Hãy chọn một đối thủ còn bài để cướp.' };
    }

    const rand = pickRng(options.rng);
    const next = cloneState(state);
    const removed1 = next.hands[playerIdx].splice(next.hands[playerIdx].findIndex((c) => c.id === cardId1), 1)[0];
    const removed2 = next.hands[playerIdx].splice(next.hands[playerIdx].findIndex((c) => c.id === cardId2), 1)[0];
    next.discardPile.push(removed1, removed2);
    next.seq += 1;

    const targetHand = next.hands[resolvedTarget];
    const stealIdx = Math.floor(rand() * targetHand.length);
    const stolen = targetHand.splice(stealIdx, 1)[0];
    next.hands[playerIdx].push(stolen);

    const catName = CARD_INFO[c1.type].name;
    next.lastAction = {
      type: 'cat_pair',
      playerIdx,
      targetIdx: resolvedTarget,
      cards: [cloneCard(removed1), cloneCard(removed2)],
      transferredCard: cloneCard(stolen),
      prevTurn: next.turn,
      prevTurnsRemaining: next.turnsRemaining,
      canceled: false,
      desc: `${actor.name} ghép cặp ${catName} cướp bài của ${next.players[resolvedTarget].name}`,
      seq: next.seq
    };
    pushLog(next, `🐾 ${actor.name} ghép cặp ${catName}, cướp 1 lá từ ${next.players[resolvedTarget].name}!`);

    return {
      ok: true,
      state: next,
      effect: 'cat_pair',
      targetIdx: resolvedTarget,
      stolenCard: cloneCard(stolen)
    };
  }

  function drawCard(state, playerIdx) {
    if (!state || state.phase !== 'playing') {
      return { ok: false, error: 'Không thể rút bài lúc này.' };
    }
    if (playerIdx !== state.turn) {
      return { ok: false, error: 'Chưa đến lượt rút của bạn.' };
    }
    const actor = state.players[playerIdx];
    if (!actor || !actor.alive) {
      return { ok: false, error: 'Bạn đã bị loại.' };
    }
    if (state.drawPile.length === 0) {
      return { ok: false, error: 'Chồng bài đã hết.' };
    }

    const next = cloneState(state);
    const drawn = next.drawPile.pop();
    next.peekMap = {};
    next.lastAction = null;
    next.seq += 1;

    if (drawn.type !== 'explode') {
      next.hands[playerIdx].push(drawn);
      advanceTurnAfterDrawOrSkip(next);
      pushLog(next, `🃏 ${actor.name} rút 1 lá an toàn.`);
      return {
        ok: true,
        state: next,
        drawnCard: cloneCard(drawn),
        exploded: false,
        defused: false,
        eliminated: false
      };
    }

    // Drew Exploding Kitten!
    const defuseIdx = next.hands[playerIdx].findIndex((c) => c.type === 'defuse');
    if (defuseIdx >= 0) {
      const defuseCard = next.hands[playerIdx].splice(defuseIdx, 1)[0];
      next.discardPile.push(defuseCard);
      next.phase = 'defuse_place';
      next.pendingDefuse = { playerIdx, card: cloneCard(drawn) };
      pushLog(next, `🛠️ ${actor.name} rút trúng Mèo Nổ nhưng đã kịp Gỡ Bom!`);
      return {
        ok: true,
        state: next,
        drawnCard: cloneCard(drawn),
        exploded: true,
        defused: true,
        eliminated: false
      };
    }

    // No defuse -> eliminated!
    next.players[playerIdx].alive = false;
    next.players[playerIdx].eliminatedAt = next.turnNumber;
    next.discardPile.push(drawn);
    pushLog(next, `💥 BÙM! ${actor.name} trúng Mèo Nổ và bị loại!`);

    const ended = checkWinner(next);
    if (!ended) {
      next.turn = getNextAlive(next, playerIdx);
      next.turnsRemaining = 1;
      next.turnNumber += 1;
    }

    return {
      ok: true,
      state: next,
      drawnCard: cloneCard(drawn),
      exploded: true,
      defused: false,
      eliminated: true,
      winner: next.winner
    };
  }

  function insertExplodeCard(state, playerIdx, depthIndex = 'random', options = {}) {
    if (!state || state.phase !== 'defuse_place' || !state.pendingDefuse) {
      return { ok: false, error: 'Không có lá Mèo Nổ nào đang chờ nhét lại.' };
    }
    if (playerIdx !== state.pendingDefuse.playerIdx) {
      return { ok: false, error: 'Đang chờ người vừa gỡ bom đặt lại lá Mèo Nổ.' };
    }

    const rand = pickRng(options.rng);
    const next = cloneState(state);
    const bomb = cloneCard(next.pendingDefuse.card);
    const len = next.drawPile.length;

    let depth;
    if (depthIndex === 'random' || depthIndex === null || depthIndex === undefined) {
      depth = Math.floor(rand() * (len + 1));
    } else {
      const parsed = Math.floor(Number(depthIndex));
      depth = Number.isFinite(parsed) ? Math.max(0, Math.min(len, parsed)) : 0;
    }

    // depth 0 = top (end of drawPile array); depth len = bottom (index 0)
    const splicePos = len - depth;
    next.drawPile.splice(splicePos, 0, bomb);
    next.pendingDefuse = null;
    next.phase = 'playing';
    next.peekMap = {};
    next.seq += 1;

    const actorName = next.players[playerIdx]?.name || 'Người chơi';
    pushLog(next, `🫣 ${actorName} đã lén nhét Mèo Nổ trở lại bộ bài!`);
    advanceTurnAfterDrawOrSkip(next);

    return { ok: true, state: next, insertedDepth: depth };
  }

  function findCatPairsInHand(hand) {
    const byType = {};
    for (const c of hand) {
      if (CARD_INFO[c.type]?.isCat) {
        if (!byType[c.type]) byType[c.type] = [];
        byType[c.type].push(c);
      }
    }
    const pairs = [];
    for (const cards of Object.values(byType)) {
      if (cards.length >= 2) {
        pairs.push([cards[0], cards[1]]);
      }
    }
    return pairs;
  }

  function getBestAction(state, playerIdx, options = {}) {
    const rand = pickRng(options.rng);
    const diff = options.difficulty || state.difficulty || 'medium';

    if (state.phase === 'defuse_place' && state.pendingDefuse?.playerIdx === playerIdx) {
      const len = state.drawPile.length;
      if (len === 0) return { type: 'insert', depthIndex: 0 };
      if (diff === 'easy') {
        return { type: 'insert', depthIndex: Math.floor(rand() * (len + 1)) };
      }
      const hand = state.hands[playerIdx];
      const hasEscape = hand.some((c) => c.type === 'skip' || c.type === 'attack');
      // If still owes another turn and has escape, put bomb on top to trap next player!
      if (diff === 'hard' && state.turnsRemaining > 1 && hasEscape) {
        return { type: 'insert', depthIndex: 0 };
      }
      if (diff === 'hard' && state.turnsRemaining === 1) {
        // Put near top (0 or 1) to ambush opponents
        return { type: 'insert', depthIndex: rand() < 0.72 ? 0 : Math.min(1, len) };
      }
      // Medium: mix of top/mid/random
      return { type: 'insert', depthIndex: rand() < 0.4 ? 0 : Math.floor(rand() * (len + 1)) };
    }

    const hand = state.hands[playerIdx] || [];
    const aliveOpps = getAliveIndices(state).filter(
      (i) => i !== playerIdx && state.hands[i].length > 0
    );
    const danger = getDangerPercent(state);
    const hasDefuse = hand.some((c) => c.type === 'defuse');
    const peek = state.peekMap?.[playerIdx] || null;
    const topKnown = peek && peek.length > 0 ? peek[0] : null;
    const secondKnown = peek && peek.length > 1 ? peek[1] : null;

    const findCard = (type) => hand.find((c) => c.type === type);
    const pickTarget = () => {
      if (aliveOpps.length === 0) return null;
      if (diff === 'hard') {
        // Prefer opponent with fewer cards (higher chance of hitting a Defuse) or highest threat
        const sorted = aliveOpps.slice().sort((a, b) => state.hands[a].length - state.hands[b].length);
        return sorted[0];
      }
      return aliveOpps[Math.floor(rand() * aliveOpps.length)];
    };

    if (diff === 'easy') {
      if (danger >= 50) {
        const sk = findCard('skip');
        if (sk && rand() < 0.6) return { type: 'play', cardId: sk.id };
      }
      const fu = findCard('future');
      if (fu && !peek && rand() < 0.35) return { type: 'play', cardId: fu.id };
      return { type: 'draw' };
    }

    // 1. If top card is KNOWN bomb -> attack, skip, or shuffle!
    if (topKnown && topKnown.type === 'explode') {
      const atk = findCard('attack');
      if (atk) return { type: 'play', cardId: atk.id };
      const sk = findCard('skip');
      if (sk) return { type: 'play', cardId: sk.id };
      const sh = findCard('shuffle');
      if (sh) return { type: 'play', cardId: sh.id };
      // If no escape but has defuse, drawing is forced
      return { type: 'draw' };
    }

    // 2. If top card is KNOWN safe -> draw confidently (maybe steal first on hard)
    if (topKnown && topKnown.type !== 'explode') {
      if (diff === 'hard' && aliveOpps.length > 0) {
        const pairs = findCatPairsInHand(hand);
        if (pairs.length > 0 && rand() < 0.6) {
          return {
            type: 'cat_pair',
            cardId1: pairs[0][0].id,
            cardId2: pairs[0][1].id,
            targetIdx: pickTarget()
          };
        }
      }
      return { type: 'draw' };
    }

    // 3. Scout with See the Future when danger is meaningful
    const futureCard = findCard('future');
    const scoutThreshold = diff === 'hard' ? 18 : 25;
    if (futureCard && !peek && danger >= scoutThreshold && state.drawPile.length >= 2) {
      return { type: 'play', cardId: futureCard.id };
    }

    // 4. Steal with Cat Pair or Favor when safe / seeking Defuse
    const catPairs = findCatPairsInHand(hand);
    if (catPairs.length > 0 && aliveOpps.length > 0 && (!hasDefuse || danger >= 20 || rand() < 0.45)) {
      return {
        type: 'cat_pair',
        cardId1: catPairs[0][0].id,
        cardId2: catPairs[0][1].id,
        targetIdx: pickTarget()
      };
    }
    const favorCard = findCard('favor');
    if (favorCard && aliveOpps.length > 0 && (!hasDefuse || (diff === 'hard' && rand() < 0.5))) {
      return { type: 'play', cardId: favorCard.id, targetIdx: pickTarget() };
    }

    // 5. High danger response
    const evadeThreshold = hasDefuse ? 48 : 34;
    if (danger > evadeThreshold || (state.turnsRemaining > 1 && danger >= 25) || (secondKnown && secondKnown.type === 'explode' && danger >= 30)) {
      const atk = findCard('attack');
      if (atk) return { type: 'play', cardId: atk.id };
      const sk = findCard('skip');
      if (sk) return { type: 'play', cardId: sk.id };
      const sh = findCard('shuffle');
      if (sh) return { type: 'play', cardId: sh.id };
    }

    return { type: 'draw' };
  }

  function getPlayerView(state, playerId) {
    if (!state) return null;
    const myIndex = state.players.findIndex((p) => p.id === playerId);
    const myHand = myIndex >= 0 ? state.hands[myIndex].map(cloneCard) : [];
    const viewerAlive = myIndex >= 0 && Boolean(state.players[myIndex]?.alive);

    const peekCards =
      myIndex >= 0 && Array.isArray(state.peekMap?.[myIndex])
        ? state.peekMap[myIndex].map(cloneCard)
        : null;

    const canNope =
      state.phase === 'playing' &&
      viewerAlive &&
      isActionCancelable(state.lastAction) &&
      state.lastAction.playerIdx !== myIndex &&
      myHand.some((c) => c.type === 'nope');

    const lastActionSummary =
      state.lastAction && !state.lastAction.canceled
        ? {
            type: state.lastAction.type,
            playerIdx: state.lastAction.playerIdx,
            targetIdx: state.lastAction.targetIdx ?? null,
            desc: state.lastAction.desc || '',
            cancelable: isActionCancelable(state.lastAction)
          }
        : null;

    return {
      phase: state.phase,
      mode: state.mode,
      difficulty: state.difficulty,
      turn: state.turn,
      turnsRemaining: state.turnsRemaining,
      winner: state.winner,
      turnNumber: state.turnNumber,
      seq: state.seq,
      myIndex,
      players: state.players.map((p, idx) => ({
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        isAi: Boolean(p.isAi),
        alive: Boolean(p.alive),
        eliminatedAt: p.eliminatedAt ?? null,
        handCount: state.hands[idx].length
      })),
      hand: myHand,
      drawCount: state.drawPile.length,
      bombsRemaining: getBombsInDeck(state),
      dangerPercent: getDangerPercent(state),
      topDiscard: state.discardPile.length > 0 ? cloneCard(state.discardPile[state.discardPile.length - 1]) : null,
      discardCount: state.discardPile.length,
      peekCards,
      canNope,
      lastActionSummary,
      pendingDefuse: state.pendingDefuse
        ? {
            playerIdx: state.pendingDefuse.playerIdx,
            isMe: state.pendingDefuse.playerIdx === myIndex
          }
        : null,
      eventLog: Array.isArray(state.eventLog) ? state.eventLog.slice() : []
    };
  }

  return {
    CARD_TYPES,
    CARD_INFO,
    createInitialState,
    cloneState,
    playCard,
    playCatPair,
    drawCard,
    insertExplodeCard,
    getDangerPercent,
    getBestAction,
    getPlayerView
  };
})();

export const explodingkittensGame = (() => {
  const EMBLEM_SVG = `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="6" y="6" width="52" height="52" rx="16" fill="#C84B28"/>
      <rect x="9" y="9" width="46" height="46" rx="13" fill="#B53E1E" stroke="#F6E6CE" stroke-width="1.5" opacity="0.55"/>
      <path d="M36 16 C40 10 47 11 48 16" stroke="#F4D395" stroke-width="3" stroke-linecap="round"/>
      <circle cx="49" cy="17" r="3.8" fill="#FFD166"/>
      <path d="M49 10 L49 13 M55 17 L52 17 M53 12 L51 14 M45 12 L47 14" stroke="#FFF4D6" stroke-width="1.8" stroke-linecap="round"/>
      <circle cx="31" cy="36" r="16.5" fill="#2A211C" stroke="#F6E6CE" stroke-width="2"/>
      <path d="M19 25 L21 15 L29 22 Z" fill="#2A211C" stroke="#F6E6CE" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M43 25 L41 15 L33 22 Z" fill="#2A211C" stroke="#F6E6CE" stroke-width="1.8" stroke-linejoin="round"/>
      <path d="M22 23 L23 18.5 L26.5 22 Z" fill="#E07B5C"/>
      <path d="M40 23 L39 18.5 L35.5 22 Z" fill="#E07B5C"/>
      <ellipse cx="25.5" cy="34.5" rx="3" ry="3.4" fill="#FCF9F3"/>
      <ellipse cx="36.5" cy="34.5" rx="3" ry="3.4" fill="#FCF9F3"/>
      <circle cx="26.2" cy="34.8" r="1.4" fill="#2A211C"/>
      <circle cx="35.8" cy="34.8" r="1.4" fill="#2A211C"/>
      <path d="M29.5 39 L32.5 39 L31 41 Z" fill="#E07B5C"/>
      <path d="M27.5 43 Q31 40.5 34.5 43" stroke="#FCF9F3" stroke-width="1.8" stroke-linecap="round"/>
      <path d="M14 37 L20 37.5 M14.5 40.5 L20.5 39.5 M42 37.5 L48 37 M41.5 39.5 L47.5 40.5" stroke="#DFB054" stroke-width="1.5" stroke-linecap="round"/>
    </svg>
  `;

  const CARD_ART = {
    explode: `<svg viewBox="0 0 64 52" fill="none"><circle cx="31" cy="30" r="16" fill="#2B211C"/><path d="M20 19 L22 10 L29 17 Z" fill="#2B211C"/><path d="M42 19 L40 10 L33 17 Z" fill="#2B211C"/><path d="M22.5 17.5 L23.5 13 L26.5 16.5 Z" fill="#E6694E"/><path d="M39.5 17.5 L38.5 13 L35.5 16.5 Z" fill="#E6694E"/><path d="M38 14 C44 6 51 8 52 13" stroke="#DFB054" stroke-width="2.6" stroke-linecap="round"/><circle cx="52" cy="14" r="4" fill="#F59E0B"/><circle cx="52" cy="14" r="2" fill="#FFF7D6"/><circle cx="25.5" cy="28" r="3.4" fill="#FCF9F3"/><circle cx="36.5" cy="28" r="3.4" fill="#FCF9F3"/><circle cx="26" cy="28.5" r="1.6" fill="#B5422E"/><circle cx="36" cy="28.5" r="1.6" fill="#B5422E"/><path d="M26 37 Q31 33 36 37" stroke="#FCF9F3" stroke-width="2" stroke-linecap="round"/><path d="M12 14 L16 17 M11 22 L15 22 M49 27 L55 25 M48 34 L54 36" stroke="#D95338" stroke-width="2" stroke-linecap="round"/></svg>`,
    defuse: `<svg viewBox="0 0 64 52" fill="none"><path d="M32 6 L48 12 V25 C48 35 40 43 32 46 C24 43 16 35 16 25 V12 Z" fill="#1E6B58" stroke="#FCF9F3" stroke-width="2"/><circle cx="32" cy="24" r="9.5" fill="#FCF9F3"/><path d="M25 18 L27 12 L31 16 Z" fill="#FCF9F3"/><path d="M39 18 L37 12 L33 16 Z" fill="#FCF9F3"/><path d="M28 24.5 L31 27.5 L36.5 21" stroke="#1E6B58" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/><path d="M24 37 L40 31" stroke="#DFB054" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="37" r="2.2" fill="#DFB054"/><circle cx="40" cy="31" r="2.2" fill="#DFB054"/></svg>`,
    skip: `<svg viewBox="0 0 64 52" fill="none"><path d="M8 18 H22 M6 26 H18 M10 34 H24" stroke="#3F5C7A" stroke-width="2.6" stroke-linecap="round"/><path d="M26 14 L42 26 L26 38 Z" fill="#3F5C7A"/><rect x="44" y="14" width="6.5" height="24" rx="3" fill="#2B4259"/><circle cx="29" cy="14" r="3" fill="#E39D68"/></svg>`,
    attack: `<svg viewBox="0 0 64 52" fill="none"><path d="M36 4 L18 28 H31 L27 48 L47 22 H34 Z" fill="#C84B28" stroke="#F9E5C0" stroke-width="2" stroke-linejoin="round"/><path d="M12 16 L18 19 M46 34 L53 36" stroke="#DFB054" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    future: `<svg viewBox="0 0 64 52" fill="none"><ellipse cx="32" cy="42" rx="16" ry="5" fill="#7D5E3A"/><circle cx="32" cy="24" r="15.5" fill="#2E8B71" stroke="#DFB054" stroke-width="2.2"/><circle cx="32" cy="24" r="10.5" fill="#55B599" opacity="0.5"/><ellipse cx="27" cy="18" rx="4.5" ry="2.8" transform="rotate(-25 27 18)" fill="#E6FAF3"/><circle cx="32" cy="25" r="5" fill="#FCF9F3"/><circle cx="32" cy="25" r="2.2" fill="#1E4B3E"/></svg>`,
    shuffle: `<svg viewBox="0 0 64 52" fill="none"><path d="M10 17 H23 L41 35 H52" stroke="#B7832B" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M47 30 L53 35 L47 40" stroke="#B7832B" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M10 35 H23 L41 17 H52" stroke="#7A5220" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M47 12 L53 17 L47 22" stroke="#7A5220" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
    favor: `<svg viewBox="0 0 64 52" fill="none"><rect x="16" y="21" width="32" height="23" rx="4" fill="#B5422E"/><rect x="14" y="15" width="36" height="8" rx="3" fill="#D45B43"/><rect x="29" y="15" width="6" height="29" fill="#DFB054"/><path d="M32 15 C26 7 18 11 24 15 Z" fill="#F1C96D"/><path d="M32 15 C38 7 46 11 40 15 Z" fill="#F1C96D"/></svg>`,
    nope: `<svg viewBox="0 0 64 52" fill="none"><circle cx="32" cy="26" r="19" fill="#2B241F" stroke="#DD604A" stroke-width="3.2"/><path d="M23 28 V19 A2 2 0 0 1 27 19 V24 V16 A2 2 0 0 1 31 16 V24 V17 A2 2 0 0 1 35 17 V24 V20 A2 2 0 0 1 39 20 V30 C39 36 35 39 30 39 C25 39 21 35 20 30 L18.5 26 A2 2 0 0 1 22.2 24.5 Z" fill="#FCF9F3"/></svg>`,
    cat_pho: `<svg viewBox="0 0 64 52" fill="none"><circle cx="32" cy="21" r="11.5" fill="#E8B06F"/><path d="M23 14 L24 6 L29.5 12 Z" fill="#E8B06F"/><path d="M41 14 L40 6 L34.5 12 Z" fill="#E8B06F"/><circle cx="28" cy="20" r="1.8" fill="#2B211C"/><circle cx="36" cy="20" r="1.8" fill="#2B211C"/><path d="M29.5 24 Q32 26.5 34.5 24" stroke="#2B211C" stroke-width="1.6" stroke-linecap="round"/><path d="M15 31 H49 C48 41 42 46 32 46 C22 46 16 41 15 31 Z" fill="#FCF9F3" stroke="#1E6B58" stroke-width="2"/><path d="M20 35 H44" stroke="#B5422E" stroke-width="2.2" stroke-linecap="round"/><path d="M23 30 C23 26 26 26 26 30 M30 29 C30 25 33 25 33 29 M37 30 C37 26 40 26 40 30" stroke="#F0CC82" stroke-width="2" stroke-linecap="round"/></svg>`,
    cat_tra: `<svg viewBox="0 0 64 52" fill="none"><circle cx="24" cy="26" r="11" fill="#D59A6A"/><path d="M15 20 L16 12 L21 17 Z" fill="#D59A6A"/><path d="M33 20 L32 12 L27 17 Z" fill="#D59A6A"/><circle cx="20.5" cy="25" r="1.7" fill="#2B211C"/><circle cx="27.5" cy="25" r="1.7" fill="#2B211C"/><path d="M22.5 29 Q24 31 25.5 29" stroke="#2B211C" stroke-width="1.5" stroke-linecap="round"/><path d="M38 15 H52 L49 43 H41 Z" fill="#C9945E" stroke="#2B211C" stroke-width="1.8"/><rect x="37" y="13" width="16" height="4" rx="2" fill="#FCF9F3" stroke="#2B211C" stroke-width="1.4"/><line x1="46" y1="6" x2="44" y2="15" stroke="#1E6B58" stroke-width="3" stroke-linecap="round"/><circle cx="43.5" cy="39" r="2.2" fill="#2B211C"/><circle cx="47.5" cy="38.5" r="2.2" fill="#2B211C"/><circle cx="45" cy="34.5" r="2" fill="#2B211C"/></svg>`,
    cat_non: `<svg viewBox="0 0 64 52" fill="none"><circle cx="32" cy="31" r="12.5" fill="#F2E2CC" stroke="#9D7E58" stroke-width="1.5"/><circle cx="27.5" cy="31" r="1.9" fill="#2B211C"/><circle cx="36.5" cy="31" r="1.9" fill="#2B211C"/><path d="M30 35.5 Q32 37.5 34 35.5" stroke="#B5422E" stroke-width="1.8" stroke-linecap="round"/><path d="M10 26 L32 6 L54 26 Q32 32 10 26 Z" fill="#E3C37A" stroke="#9E7328" stroke-width="2" stroke-linejoin="round"/><path d="M21 16 L43 16 M15 22 L49 22" stroke="#C1973F" stroke-width="1.4" opacity="0.8"/><path d="M22 27 C23 39 41 39 42 27" stroke="#B5422E" stroke-width="1.8" fill="none"/></svg>`,
    cat_dua: `<svg viewBox="0 0 64 52" fill="none"><path d="M10 31 A22 22 0 0 1 54 31 Z" fill="#1E6B58"/><path d="M14 31 A18 18 0 0 1 50 31 Z" fill="#FCF9F3"/><path d="M17 31 A15 15 0 0 1 47 31 Z" fill="#D8503E"/><circle cx="32" cy="31" r="10.5" fill="#F4EFE6" stroke="#2B211C" stroke-width="1.4"/><circle cx="28" cy="30" r="1.7" fill="#2B211C"/><circle cx="36" cy="30" r="1.7" fill="#2B211C"/><path d="M29.5 34 Q32 36.5 34.5 34" stroke="#B5422E" stroke-width="1.6" stroke-linecap="round"/><circle cx="23" cy="21" r="1.5" fill="#2B211C"/><circle cx="32" cy="18" r="1.5" fill="#2B211C"/><circle cx="41" cy="21" r="1.5" fill="#2B211C"/></svg>`
  };

  const RULES_HTML = `
    <p><strong>Mèo Nổ</strong> là trò chơi rút bài sinh tồn vui nhộn cho 2–4 người. Ai còn sống sót cuối cùng sẽ chiến thắng!</p>
    <ul>
      <li>Mỗi người khởi đầu với <strong>1 lá Gỡ Bom</strong> và 4 lá bài thường (tổng 5 lá). Trong bộ bài có đúng <strong>(số người - 1) lá Mèo Nổ</strong>.</li>
      <li>Tới lượt: bạn có thể đánh bao nhiêu lá hành động tùy thích, rồi phải <strong>rút 1 lá</strong> từ chồng bài (trừ khi dùng <em>Bỏ Lượt</em> hoặc <em>Tấn Công</em>).</li>
      <li>Rút trúng <strong>Mèo Nổ</strong>: nếu có <em>Gỡ Bom</em> bạn sẽ thoát nạn và tự chọn vị trí nhét bom lại vào bộ bài; nếu hết Gỡ Bom bạn sẽ bị loại!</li>
      <li><strong>Lá hành động:</strong> <em>Tấn Công</em> ép người sau rút 2 lượt (cộng dồn!), <em>Xem Tương Lai</em> soi bí mật 3 lá đầu, <em>Tráo Bài</em> xào lại bộ bài, <em>Xin Bài</em> lấy 1 lá từ đối thủ, <em>Không!</em> chặn hành động vừa đánh.</li>
      <li><strong>Cặp Mèo Việt:</strong> chạm 1 lá mèo (Phở, Trà Sữa, Nón Lá, Dưa Hấu) rồi chọn thêm 1 lá giống hệt để <strong>cướp ngẫu nhiên 1 lá</strong> của đối thủ!</li>
    </ul>
  `;

  function escapeText(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildCardElement(card, opts = {}) {
    const info = ExplodingKittensEngine.CARD_INFO[card.type] || ExplodingKittensEngine.CARD_INFO.skip;
    const el = document.createElement(opts.interactive ? 'button' : 'div');
    if (opts.interactive) el.type = 'button';

    const classes = ['ek-card', `is-type-${card.type}`, `is-tone-${info.colorKey}`];
    if (opts.size === 'pile') classes.push('is-pile');
    if (opts.size === 'peek') classes.push('is-peek');
    if (opts.selected) classes.push('is-selected');
    if (opts.matchHighlight) classes.push('is-match');
    if (opts.hinted) classes.push('is-hint');
    if (opts.dimmed) classes.push('is-dim');
    el.className = classes.join(' ');
    if (opts.disabled) el.disabled = true;

    el.innerHTML = `
      <span class="ek-card-top">
        <span class="ek-card-emoji">${info.emoji}</span>
        ${info.isCat ? '<span class="ek-card-badge">×2</span>' : ''}
      </span>
      <span class="ek-card-art">${CARD_ART[card.type] || ''}</span>
      <span class="ek-card-name">${escapeText(opts.size === 'pile' ? info.name : info.shortName)}</span>
    `;
    el.setAttribute('aria-label', `${info.name}: ${info.desc}`);
    return el;
  }

  function mount(container, config = {}, api = {}, savedState = null) {
    const room = api?.room && api.room.isRoom ? api.room : null;
    const isRoom = Boolean(room);
    const isHost = !isRoom || Boolean(room.isHost);
    const mode = isRoom ? 'room' : (config?.mode === 'pvp' ? 'pvp' : 'ai');
    const difficulty = ['easy', 'medium', 'hard'].includes(config?.difficulty)
      ? config.difficulty
      : 'medium';
    const rawCount = Number(config?.playerCount);
    const cfgPlayerCount = Math.min(4, Math.max(2, Number.isFinite(rawCount) ? Math.floor(rawCount) : 4));

    let destroyed = false;
    let state = null;
    let view = null;
    let undoStack = [];
    let selectedCatCardId = null;
    let hintedCardId = null;
    let aiTimer = null;
    let privacyCurtainForTurn = null;
    let showPeekModal = false;
    let pendingTargetAction = null; // { mode: 'favor' | 'cat_pair', cardId, cardId2? }
    let reportedGameOver = false;
    let lastPeekKey = '';
    const discardPile = api?.fx?.cardStack?.createPile?.({
      maxVisible: 22,
      cardWidth: 48,
      cardHeight: 66
    }) || null;
    const handDetachFns = [];
    let pendingDrop = null;
    let seededDiscard = false;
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
        out.push({ id: 'ai_bot_1', name: 'Mèo Bông', avatar: '🐱', isAi: true });
      }
      return out;
    }

    function initFreshState() {
      if (isRoom) {
        return ExplodingKittensEngine.createInitialState({
          mode: 'pvp',
          difficulty,
          players: makeRoomPlayers()
        });
      }
      const base = ExplodingKittensEngine.createInitialState({
        mode,
        playerCount: cfgPlayerCount,
        difficulty
      });
      if (mode === 'ai' && api?.currentUser?.displayName) {
        base.players[0].name = api.currentUser.displayName;
        if (api.currentUser.avatar) base.players[0].avatar = api.currentUser.avatar;
      }
      return base;
    }

    // Strict seat ID rule: NEVER substitute api.currentUser.id for local engine seat IDs!
    function getActiveViewerId() {
      if (isRoom) return room.myId;
      if (!state) return 'p0';
      if (mode === 'ai') return state.players[0]?.id || 'p0';
      return state.players[state.turn]?.id || state.players[0]?.id || 'p0';
    }

    function refreshLocalView() {
      if (!state) return;
      view = ExplodingKittensEngine.getPlayerView(state, getActiveViewerId());
    }

    function persistLocal() {
      if (isRoom || !state || !api?.saveState) return;
      if (state.phase === 'ended') api.saveState(null);
      else api.saveState({ state: ExplodingKittensEngine.cloneState(state) });
    }

    function syncRoomViews() {
      if (!isRoom || !isHost || !state) return;
      view = ExplodingKittensEngine.getPlayerView(state, room.myId);
      room.broadcastView((peerId) => ({
        kind: 'ek-view',
        payload: ExplodingKittensEngine.getPlayerView(state, peerId)
      }));
    }

    function clearAiTimer() {
      if (aiTimer) {
        clearTimeout(aiTimer);
        aiTimer = null;
      }
    }

    if (isRoom) {
      if (isHost) {
        state = initFreshState();
        view = ExplodingKittensEngine.getPlayerView(state, room.myId);
      } else {
        view = null;
      }
    } else if (
      savedState &&
      savedState.state &&
      Array.isArray(savedState.state.players) &&
      Array.isArray(savedState.state.hands) &&
      savedState.state.hands.length >= 2
    ) {
      state = ExplodingKittensEngine.cloneState(savedState.state);
      reportedGameOver = state.phase === 'ended';
      refreshLocalView();
    } else {
      state = initFreshState();
      refreshLocalView();
    }

    function checkPeekAutoOpen(v) {
      if (!v || !v.peekCards || v.peekCards.length === 0) {
        lastPeekKey = '';
        showPeekModal = false;
        return;
      }
      const key = `${v.seq}:${v.peekCards.map((c) => c.id).join(',')}`;
      if (key !== lastPeekKey) {
        lastPeekKey = key;
        showPeekModal = true;
      }
    }

    function checkGameOver(v) {
      if (!v || v.phase !== 'ended' || reportedGameOver) return;
      reportedGameOver = true;
      clearAiTimer();
      api?.playSound?.('win');
      api?.vibrate?.([25, 40, 35]);

      const winnerObj = v.players[v.winner] || { name: 'Người chiến thắng' };
      const iWon = v.myIndex === v.winner;
      const result = (mode === 'ai' || isRoom) ? (iWon ? 'win' : 'loss') : 'pvp';
      const aliveNames = v.players.map((p) => `${p.name}: ${p.alive ? '✓ Sống' : '💥 Nổ'}`).join(' · ');

      api?.onGameOver?.({
        result,
        title: iWon && (mode === 'ai' || isRoom) ? 'Bạn đã sống sót!' : `${winnerObj.name} thắng cuộc!`,
        subtitle: `Kết thúc sau ${v.turnNumber} lượt rút bài.`,
        summary: aliveNames
      });
    }

    function pushUndoSnapshot() {
      if (isRoom || mode !== 'ai' || !state) return;
      if (state.phase === 'playing' && state.turn === 0) {
        undoStack.push(ExplodingKittensEngine.cloneState(state));
        if (undoStack.length > 15) undoStack.shift();
      }
    }

    function scheduleAiIfNeeded() {
      clearAiTimer();
      if (destroyed || !state || !isHost) return;
      if (state.phase === 'ended') return;

      let aiIdx = -1;
      if (state.phase === 'defuse_place' && state.pendingDefuse) {
        const p = state.players[state.pendingDefuse.playerIdx];
        if (p && p.isAi) aiIdx = state.pendingDefuse.playerIdx;
      } else if (state.phase === 'playing') {
        const p = state.players[state.turn];
        if (p && p.isAi) aiIdx = state.turn;
      }
      if (aiIdx < 0) return;

      aiTimer = setTimeout(() => {
        aiTimer = null;
        if (destroyed || !state || state.phase === 'ended') return;
        const action = ExplodingKittensEngine.getBestAction(state, aiIdx, { difficulty });
        applyHostAction(state.players[aiIdx].id, action, true);
      }, state.phase === 'defuse_place' ? 850 : 720);
    }

    function applyHostAction(fromId, action, fromAi = false) {
      if (!isHost || !state || !action || typeof action !== 'object') return;
      const actorIdx = state.players.findIndex((p) => p.id === fromId);
      if (actorIdx < 0) return;
      const isLocalActor = !fromAi && (!isRoom || fromId === room.myId);
      const prevTurn = state.turn;

      if (action.type === 'play') {
        if (!fromAi) pushUndoSnapshot();
        const playedCard = state.hands[actorIdx]?.find((c) => c.id === action.cardId) || null;
        const res = ExplodingKittensEngine.playCard(state, actorIdx, action.cardId, action.targetIdx ?? null, {
          preferSafeGive: true
        });
        if (!res.ok) {
          if (isLocalActor) pendingDrop = null;
          if (!fromAi && mode === 'ai' && !isRoom) undoStack.pop();
          if (isLocalActor) {
            api?.playSound?.('invalid');
            api?.showToast?.(res.error);
          }
          return;
        }
        state = res.state;
        selectedCatCardId = null;
        hintedCardId = null;
        pendingTargetAction = null;
        const drop = isLocalActor ? pendingDrop : null;
        if (isLocalActor) pendingDrop = null;

        if (playedCard) {
          const info = ExplodingKittensEngine.CARD_INFO[playedCard.type];
          const actorName = state.players[actorIdx]?.name || '';
          pushEkCardToPile(
            playedCard,
            actorName,
            drop || { seed: state.seq * 29 + actorIdx },
            res.effect === 'nope' ? 'KHÔNG!' : null
          );
          api?.fx?.throwCard?.(
            {
              label: info?.shortName || info?.name || 'Hành động',
              sublabel: res.effect === 'nope' ? 'Chặn đứng!' : info?.name,
              color: CARD_HEX[info?.colorKey] || '#B7832B',
              icon: info?.emoji || '🃏'
            },
            { from: isLocalActor ? 'me' : actorIdx, action: 'play' }
          );
        }

        if (res.effect === 'attack' || res.effect === 'nope') {
          api?.playSound?.('capture');
          api?.vibrate?.(18);
        } else if (res.effect === 'future' || res.effect === 'shuffle') {
          api?.playSound?.('flip');
          api?.vibrate?.(12);
        } else {
          api?.playSound?.('woodTap');
          api?.vibrate?.(10);
        }

        if (isLocalActor && res.effect === 'favor' && res.stolenCard) {
          const stolenInfo = ExplodingKittensEngine.CARD_INFO[res.stolenCard.type];
          api?.showToast?.(`Đã xin được lá ${stolenInfo?.name || 'mới'}!`);
        } else if (res.effect === 'nope') {
          api?.showToast?.(`${state.players[actorIdx].name} đánh KHÔNG!`);
        }
      } else if (action.type === 'cat_pair') {
        if (!fromAi) pushUndoSnapshot();
        const pairCard1 = state.hands[actorIdx]?.find((c) => c.id === action.cardId1) || null;
        const pairCard2 = state.hands[actorIdx]?.find((c) => c.id === action.cardId2) || null;
        const res = ExplodingKittensEngine.playCatPair(state, actorIdx, action.cardId1, action.cardId2, action.targetIdx ?? null);
        if (!res.ok) {
          if (isLocalActor) pendingDrop = null;
          if (!fromAi && mode === 'ai' && !isRoom) undoStack.pop();
          if (isLocalActor) {
            api?.playSound?.('invalid');
            api?.showToast?.(res.error);
          }
          return;
        }
        state = res.state;
        selectedCatCardId = null;
        hintedCardId = null;
        pendingTargetAction = null;
        const drop = isLocalActor ? pendingDrop : null;
        if (isLocalActor) pendingDrop = null;
        if (pairCard1) {
          const info = ExplodingKittensEngine.CARD_INFO[pairCard1.type];
          const targetName = state.players[res.targetIdx]?.name || '';
          const actorName = state.players[actorIdx]?.name || '';
          pushEkCardToPile(pairCard1, actorName, drop || { seed: state.seq * 29 + actorIdx });
          if (pairCard2) {
            const offsetDrop = drop && Number.isFinite(drop.xPct) && Number.isFinite(drop.yPct)
              ? {
                  ...drop,
                  xPct: drop.xPct + 4,
                  yPct: drop.yPct - 3,
                  rotDeg: (Number(drop.rotDeg) || 0) + 10
                }
              : { seed: state.seq * 29 + actorIdx + 7 };
            pushEkCardToPile(pairCard2, actorName, offsetDrop);
          }
          api?.fx?.throwCard?.(
            {
              label: `Cặp ${info?.shortName || 'Mèo'}`,
              sublabel: targetName ? `Cướp ${targetName}` : 'Cướp bài!',
              color: CARD_HEX.cat,
              icon: info?.emoji || '🐾'
            },
            { from: isLocalActor ? 'me' : actorIdx, action: 'play' }
          );
        }
        api?.playSound?.('capture');
        api?.vibrate?.(16);
        if (isLocalActor && res.stolenCard) {
          const info = ExplodingKittensEngine.CARD_INFO[res.stolenCard.type];
          api?.showToast?.(`Cướp thành công lá ${info?.name || 'mới'}!`);
        }
      } else if (action.type === 'draw') {
        if (!fromAi) pushUndoSnapshot();
        const res = ExplodingKittensEngine.drawCard(state, actorIdx);
        if (!res.ok) {
          if (!fromAi && mode === 'ai' && !isRoom) undoStack.pop();
          if (isLocalActor) {
            api?.playSound?.('invalid');
            api?.showToast?.(res.error);
          }
          return;
        }
        state = res.state;
        selectedCatCardId = null;
        hintedCardId = null;
        pendingTargetAction = null;
        showPeekModal = false;

        if (res.eliminated) {
          pushEkCardToPile(
            res.drawnCard || { id: `boom_${state.seq}`, type: 'explode' },
            state.players[actorIdx]?.name || '',
            { seed: state.seq * 19 },
            'MÈO NỔ!'
          );
          api?.fx?.throwCard?.(
            {
              label: 'MÈO NỔ!',
              sublabel: `${state.players[actorIdx].name} bị loại!`,
              color: '#9B2226',
              icon: '💥'
            },
            { from: 'top', action: 'flip' }
          );
          api?.playSound?.('check');
          api?.vibrate?.([40, 30, 60]);
          api?.showToast?.(`💥 ${state.players[actorIdx].name} nổ tung và bị loại!`);
        } else if (res.defused) {
          const topDefuse = state.discardPile[state.discardPile.length - 1] || { id: `def_${state.seq}`, type: 'defuse' };
          pushEkCardToPile(
            topDefuse,
            state.players[actorIdx]?.name || '',
            { seed: state.seq * 23 },
            'Gỡ Bom!'
          );
          api?.fx?.throwCard?.(
            {
              label: 'Gỡ Bom!',
              sublabel: 'Thoát nạn Mèo Nổ',
              color: CARD_HEX.jade,
              icon: '🛠️'
            },
            { from: isLocalActor ? 'me' : actorIdx, action: 'flip' }
          );
          api?.playSound?.('check');
          api?.vibrate?.([25, 25, 25]);
          if (isLocalActor) api?.showToast?.('🛠️ Hú vía! Đã Gỡ Bom — chọn chỗ nhét lại Mèo Nổ!');
        } else {
          const drawnInfo = res.drawnCard ? ExplodingKittensEngine.CARD_INFO[res.drawnCard.type] : null;
          api?.fx?.throwCard?.(
            {
              label: 'Rút an toàn',
              sublabel: isLocalActor && drawnInfo ? drawnInfo.shortName : '',
              faceDown: !isLocalActor,
              color: CARD_HEX.jade,
              icon: isLocalActor && drawnInfo ? drawnInfo.emoji : '🂠'
            },
            { from: 'top', action: 'draw' }
          );
          api?.playSound?.('flip');
          api?.vibrate?.(10);
          if (isLocalActor && res.drawnCard) {
            api?.showToast?.(`Rút được: ${drawnInfo?.name || 'lá an toàn'}`);
          }
        }
      } else if (action.type === 'insert') {
        const res = ExplodingKittensEngine.insertExplodeCard(state, actorIdx, action.depthIndex);
        if (!res.ok) {
          if (isLocalActor) api?.showToast?.(res.error);
          return;
        }
        state = res.state;
        api?.fx?.throwCard?.(
          { label: 'Giấu Bom', faceDown: true, color: CARD_HEX.bomb, icon: '💣' },
          { from: isLocalActor ? 'me' : actorIdx, action: 'play' }
        );
        api?.playSound?.('woodTap');
        api?.vibrate?.(14);
        if (isLocalActor) {
          api?.showToast?.(`Đã lén giấu Mèo Nổ ở vị trí #${res.insertedDepth + 1}!`);
        }
      } else {
        return;
      }

      if (mode === 'pvp' && !isRoom && state.phase === 'playing' && state.turn !== prevTurn) {
        privacyCurtainForTurn = state.turn;
      }

      if (isRoom) syncRoomViews();
      else {
        refreshLocalView();
        persistLocal();
      }

      checkPeekAutoOpen(view);
      render();
      checkGameOver(view);
      scheduleAiIfNeeded();
    }

    function sendOrApply(action) {
      if (isRoom && !isHost) {
        room.sendAction(action);
      } else if (isRoom) {
        applyHostAction(room.myId, action, false);
      } else {
        applyHostAction(getActiveViewerId(), action, false);
      }
    }

    function getStealableOpponents(v) {
      if (!v) return [];
      return v.players
        .map((p, idx) => ({ ...p, idx }))
        .filter((p) => p.idx !== v.myIndex && p.alive && p.handCount > 0);
    }

    function handleCardDrop(card, dropCoords) {
      if (!view || view.phase !== 'playing') return;
      const info = ExplodingKittensEngine.CARD_INFO[card.type];
      if (!info) return;

      if (card.type === 'nope') {
        if (view.canNope) {
          pendingDrop = dropCoords || null;
          sendOrApply({ type: 'play', cardId: card.id });
        }
        return;
      }

      if (view.turn !== view.myIndex) return;
      if (card.type === 'defuse' || card.type === 'explode') return;

      if (info.isCat) {
        const partner = view.hand.find((c) => c.type === card.type && c.id !== card.id);
        if (!partner) {
          api?.showToast?.(`Cần thêm 1 lá ${info.name} nữa để ghép đôi cướp bài!`);
          return;
        }
        const targets = getStealableOpponents(view);
        if (targets.length === 0) {
          pendingDrop = null;
          api?.showToast?.('Không có đối thủ nào còn bài để cướp.');
          return;
        }
        pendingDrop = dropCoords || null;
        if (targets.length === 1) {
          sendOrApply({
            type: 'cat_pair',
            cardId1: card.id,
            cardId2: partner.id,
            targetIdx: targets[0].idx
          });
        } else {
          pendingTargetAction = { mode: 'cat_pair', cardId1: card.id, cardId2: partner.id };
          render();
        }
        return;
      }

      if (card.type === 'favor') {
        const targets = getStealableOpponents(view);
        if (targets.length === 0) {
          pendingDrop = null;
          api?.playSound?.('invalid');
          api?.showToast?.('Không có đối thủ nào còn bài để xin.');
          return;
        }
        pendingDrop = dropCoords || null;
        if (targets.length === 1) {
          sendOrApply({ type: 'play', cardId: card.id, targetIdx: targets[0].idx });
        } else {
          pendingTargetAction = { mode: 'favor', cardId: card.id };
          render();
        }
        return;
      }

      pendingDrop = dropCoords || null;
      sendOrApply({ type: 'play', cardId: card.id });
    }

    function handleCardClick(card) {
      if (!view || view.phase !== 'playing') return;
      const info = ExplodingKittensEngine.CARD_INFO[card.type];
      if (!info) return;

      // Nope can be played even outside viewer's turn
      if (card.type === 'nope') {
        if (view.canNope) {
          pendingDrop = null;
          sendOrApply({ type: 'play', cardId: card.id });
        } else {
          api?.playSound?.('invalid');
          api?.showToast?.('Hiện chưa có lá hành động nào để chặn.');
        }
        return;
      }

      if (view.turn !== view.myIndex) {
        api?.playSound?.('invalid');
        api?.showToast?.('Chưa đến lượt của bạn.');
        return;
      }

      if (card.type === 'defuse') {
        api?.showToast?.('Giữ lá Gỡ Bom trên tay — tự kích hoạt khi rút trúng Mèo Nổ!');
        return;
      }

      if (info.isCat) {
        if (!selectedCatCardId) {
          const matches = view.hand.filter((c) => c.type === card.type && c.id !== card.id);
          if (matches.length === 0) {
            api?.showToast?.(`Cần thêm 1 lá ${info.name} nữa để ghép đôi cướp bài!`);
            return;
          }
          selectedCatCardId = card.id;
          api?.playSound?.('woodTap');
          render();
          return;
        }
        if (selectedCatCardId === card.id) {
          selectedCatCardId = null;
          render();
          return;
        }
        const firstCard = view.hand.find((c) => c.id === selectedCatCardId);
        if (firstCard && firstCard.type === card.type) {
          const targets = getStealableOpponents(view);
          if (targets.length === 0) {
            selectedCatCardId = null;
            pendingDrop = null;
            api?.showToast?.('Không có đối thủ nào còn bài để cướp.');
            render();
            return;
          }
          pendingDrop = null;
          if (targets.length === 1) {
            sendOrApply({
              type: 'cat_pair',
              cardId1: firstCard.id,
              cardId2: card.id,
              targetIdx: targets[0].idx
            });
          } else {
            pendingTargetAction = { mode: 'cat_pair', cardId1: firstCard.id, cardId2: card.id };
            render();
          }
          return;
        }
        // Switched selection to another cat
        const matches = view.hand.filter((c) => c.type === card.type && c.id !== card.id);
        selectedCatCardId = matches.length > 0 ? card.id : null;
        render();
        return;
      }

      if (card.type === 'favor') {
        const targets = getStealableOpponents(view);
        if (targets.length === 0) {
          api?.playSound?.('invalid');
          api?.showToast?.('Không có đối thủ nào còn bài để xin.');
          return;
        }
        pendingDrop = null;
        if (targets.length === 1) {
          sendOrApply({ type: 'play', cardId: card.id, targetIdx: targets[0].idx });
        } else {
          pendingTargetAction = { mode: 'favor', cardId: card.id };
          render();
        }
        return;
      }

      pendingDrop = null;
      sendOrApply({ type: 'play', cardId: card.id });
    }

    function updateHudFromView(v) {
      if (!v) {
        api?.updateHud?.({
          topPlayer: { name: 'Phòng chờ', avatar: '💣', score: '—', active: false },
          bottomPlayer: { name: api?.currentUser?.displayName || 'Bạn', avatar: api?.currentUser?.avatar || 'B', score: '—', active: false },
          statusText: 'Đang đồng bộ bàn Mèo Nổ...',
          canUndo: false,
          canHint: false
        });
        return;
      }

      const activeP = v.players[v.turn] || v.players[0];
      const me = v.myIndex >= 0 ? v.players[v.myIndex] : v.players[0];
      const isMyTurn = v.phase === 'playing' && v.turn === v.myIndex;
      const aliveCount = v.players.filter((p) => p.alive).length;

      let statusText = '';
      if (v.phase === 'ended') {
        statusText = `${v.players[v.winner]?.name || 'Người chơi'} chiến thắng!`;
      } else if (v.phase === 'defuse_place' && v.pendingDefuse) {
        statusText = v.pendingDefuse.isMe
          ? 'Chọn vị trí nhét lại Mèo Nổ!'
          : `${v.players[v.pendingDefuse.playerIdx]?.name || ''} đang giấu Mèo Nổ...`;
      } else if (isMyTurn) {
        statusText = v.turnsRemaining > 1
          ? `Bạn bị ép rút ${v.turnsRemaining} lượt!`
          : `Lượt của bạn · Nguy cơ nổ ${v.dangerPercent}%`;
      } else {
        statusText = `Lượt của ${activeP?.name || ''} · Còn ${aliveCount} người sống`;
      }

      api?.updateHud?.({
        topPlayer: {
          name: activeP && v.turn !== v.myIndex ? activeP.name : `${aliveCount} người còn lại`,
          avatar: activeP && v.turn !== v.myIndex ? activeP.avatar : '💣',
          color: '#C84B28',
          score: `${v.dangerPercent}%`,
          active: v.phase !== 'ended' && v.turn !== v.myIndex,
          thinking: v.phase !== 'ended' && v.turn !== v.myIndex && Boolean(activeP?.isAi),
          capturedHtml: `💣 còn ${v.bombsRemaining} lá`
        },
        bottomPlayer: {
          name: me?.name || 'Bạn',
          avatar: me?.avatar || 'B',
          color: '#1E6B58',
          score: me?.alive ? `${v.hand.length} lá` : 'Đã nổ',
          active: isMyTurn || Boolean(v.pendingDefuse?.isMe),
          capturedHtml: me?.alive
            ? (v.hand.some((c) => c.type === 'defuse') ? 'Có Gỡ Bom' : 'Chưa có Gỡ Bom')
            : '💥 Đã bị loại'
        },
        statusText,
        canUndo: !isRoom && mode === 'ai' && undoStack.length > 0 && v.phase === 'playing',
        canHint: isMyTurn && privacyCurtainForTurn === null
      });
    }

    const PERSONA_IDS = ['scholar', 'heroine', 'detective', 'master', 'traveler', 'tea_master'];
    const SEAT_COLORS = ['#C84B28', '#1E6B58', '#3F5C7A', '#B7832B'];
    const CARD_HEX = {
      bomb: '#2C211C',
      jade: '#1E6B58',
      vermilion: '#C84B28',
      slate: '#3F5C7A',
      teal: '#217A70',
      brass: '#B7832B',
      terracotta: '#A9463A',
      ink: '#2B241F',
      cat: '#9C7A4D'
    };
    let lastGuestSeq = null;

    function ekCardToStackSpec(card, ownerName, labelOverride = null) {
      if (!card) return null;
      const info = ExplodingKittensEngine.CARD_INFO[card.type] || ExplodingKittensEngine.CARD_INFO.skip;
      const bgMap = {
        bomb: '#FFE2DC',
        jade: '#E9F9EE',
        vermilion: '#FFEDE9',
        slate: '#EBF3FF',
        teal: '#E6F8F5',
        brass: '#FFF5D6',
        terracotta: '#FFECF3',
        ink: '#F5EEE2',
        cat: '#FFF1DF'
      };
      return {
        id: card.id,
        label: labelOverride || info.shortName || info.name,
        sublabel: ownerName || info.name,
        icon: info.emoji || '🃏',
        badge: info.isCat ? '×2' : '',
        color: CARD_HEX[info.colorKey] || '#B7832B',
        bg: bgMap[info.colorKey] || '#FFF7E6',
        kind: card.type,
        ownerName: ownerName || ''
      };
    }

    function pushEkCardToPile(card, ownerName, rawDrop, labelOverride = null) {
      if (!discardPile || !card) return;
      const spec = ekCardToStackSpec(card, ownerName, labelOverride);
      if (!spec) return;
      discardPile.push(spec, rawDrop);
    }

    function seedDiscardPileFromView(v) {
      if (!discardPile || !v || !v.topDiscard) return;
      discardPile.clear();
      pushEkCardToPile(v.topDiscard, '', { xPct: 62, yPct: 50, rotDeg: -4 });
      seededDiscard = true;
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

    function syncAtmosphereAndSeats(v) {
      if (!v) return;
      const isTense = v.dangerPercent >= 50 || v.phase === 'defuse_place';
      api?.fx?.setAtmosphere?.(isTense ? 'tense' : 'normal');

      if (!Array.isArray(v.players) || v.players.length === 0) return;
      const seats = v.players.map((p, idx) => ({
        id: p.id,
        name: p.name,
        personaId: PERSONA_IDS[idx % PERSONA_IDS.length],
        color: p.alive ? SEAT_COLORS[idx % SEAT_COLORS.length] : '#6B5E50',
        active: v.phase !== 'ended' && Boolean(p.alive) && idx === v.turn,
        alive: Boolean(p.alive),
        thinking: v.phase !== 'ended' && Boolean(p.alive) && idx === v.turn && Boolean(p.isAi),
        stash: p.alive ? `🃏 ${p.handCount} lá` : '💥 Đã nổ',
        stashIcon: p.alive ? '🃏' : '💥',
        badge: !p.alive ? 'Đã nổ' : (v.phase === 'defuse_place' && v.pendingDefuse?.playerIdx === idx ? 'Gỡ bom!' : ''),
        holdingCards: Boolean(p.alive && p.handCount > 0)
      }));
      api?.fx?.updateTableSeats?.({
        playerCount: v.players.length,
        mySeatIndex: v.myIndex >= 0 ? v.myIndex : 0,
        seats
      });
    }

    if (view && view.topDiscard) {
      seedDiscardPileFromView(view);
    }

    const root = document.createElement('div');
    root.className = 'ek-root';
    container.innerHTML = '';
    container.appendChild(root);

    function render() {
      if (destroyed) return;
      detachHandDrags();
      root.innerHTML = '';

      if (!view) {
        updateHudFromView(null);
        const loading = document.createElement('div');
        loading.className = 'ek-loading';
        loading.textContent = 'Đang chia bài Mèo Nổ từ chủ phòng...';
        root.appendChild(loading);
        return;
      }

      const v = view;
      updateHudFromView(v);
      syncAtmosphereAndSeats(v);

      const isMyTurn = v.phase === 'playing' && v.turn === v.myIndex;
      const dangerLevel = v.dangerPercent >= 45 ? 'high' : v.dangerPercent >= 20 ? 'med' : 'low';
      const selectedCatCard = selectedCatCardId ? v.hand.find((c) => c.id === selectedCatCardId) : null;

      // 1. Opponent Strip
      const oppStrip = document.createElement('div');
      oppStrip.className = 'ek-opponents';
      v.players.forEach((p, idx) => {
        if (idx === v.myIndex) return;
        const pill = document.createElement('div');
        pill.className = `ek-opp-pill${v.turn === idx && v.phase !== 'ended' && p.alive ? ' is-turn' : ''}${!p.alive ? ' is-dead' : ''}`;
        pill.innerHTML = `
          <span class="ek-opp-avatar">${escapeText(p.alive ? p.avatar : '💥')}</span>
          <span class="ek-opp-info">
            <span class="ek-opp-name">${escapeText(p.name)}</span>
            <span class="ek-opp-count">${p.alive ? `${p.handCount} lá` : 'Đã nổ'}</span>
          </span>
        `;
        oppStrip.appendChild(pill);
      });
      root.appendChild(oppStrip);

      // 2. Central Tabletop (Danger Gauge + Deck + Discard + Log)
      const table = document.createElement('div');
      table.className = `ek-table is-danger-${dangerLevel}${discardPile ? ' has-stack-pile' : ''}`;

      // Persistent 3D free-drop discard pile surface
      const stackSurface = document.createElement('div');
      stackSurface.className = 'ek-stack-surface cs3d-surface';
      stackSurface.setAttribute('aria-hidden', 'true');
      table.appendChild(stackSurface);
      if (discardPile && typeof discardPile.renderInto === 'function') {
        discardPile.renderInto(stackSurface);
      }

      // Danger Gauge
      const gauge = document.createElement('div');
      gauge.className = 'ek-danger-wrap';
      gauge.innerHTML = `
        <div class="ek-danger-head">
          <span class="ek-danger-label">💣 Tỉ lệ Mèo Nổ: <strong>${v.dangerPercent}%</strong></span>
          <span class="ek-danger-meta">${v.bombsRemaining} bom / ${v.drawCount} lá${v.turnsRemaining > 1 ? ` · Rút ×${v.turnsRemaining}` : ''}</span>
        </div>
        <div class="ek-danger-track" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${v.dangerPercent}">
          <div class="ek-danger-fill is-${dangerLevel}" style="width: ${Math.max(v.bombsRemaining > 0 ? 5 : 0, Math.min(100, v.dangerPercent))}%"></div>
        </div>
      `;
      table.appendChild(gauge);

      // Piles Row
      const piles = document.createElement('div');
      piles.className = 'ek-piles';

      const canDraw = isMyTurn && v.drawCount > 0;
      const deckLayers = api?.fx?.models?.getDeckLayerCount?.(v.drawCount, 10)
        ?? (v.drawCount > 0 ? Math.min(10, Math.ceil(v.drawCount / 5)) : 0);
      const drawBtn = document.createElement('button');
      drawBtn.type = 'button';
      drawBtn.className = `ek-draw-deck${canDraw ? ' is-active' : ''}${dangerLevel === 'high' && canDraw ? ' is-risky' : ''}`;
      drawBtn.style.setProperty('--deck-layers', String(deckLayers));
      drawBtn.dataset.deckLayers = String(deckLayers);
      drawBtn.disabled = !canDraw;
      drawBtn.setAttribute('aria-label', `Rút 1 lá bài (tỉ lệ nổ ${v.dangerPercent}%)`);
      drawBtn.innerHTML = `
        <span class="ek-deck-stack">
          <span class="ek-deck-icon">💣</span>
          <span class="ek-deck-cta">${canDraw ? 'RÚT BÀI' : 'CHỒNG RÚT'}</span>
          <span class="ek-deck-num">${v.drawCount} lá</span>
        </span>
      `;
      drawBtn.addEventListener('click', () => {
        if (!canDraw) return;
        sendOrApply({ type: 'draw' });
      });
      piles.appendChild(drawBtn);

      const discardWrap = document.createElement('div');
      discardWrap.className = 'ek-discard-slot';
      if (discardPile) {
        discardWrap.innerHTML = `<div class="ek-discard-empty">${v.discardCount > 0 ? `${v.discardCount} lá` : 'Thả bài<br/>vào đây'}</div>`;
      } else if (v.topDiscard) {
        discardWrap.appendChild(buildCardElement(v.topDiscard, { size: 'pile' }));
      } else {
        discardWrap.innerHTML = `<div class="ek-discard-empty">Chồng bỏ<br/>trống</div>`;
      }
      piles.appendChild(discardWrap);

      table.appendChild(piles);

      // Recent event ticker
      const lastEvent = v.eventLog && v.eventLog.length > 0 ? v.eventLog[v.eventLog.length - 1] : '';
      const ticker = document.createElement('div');
      ticker.className = 'ek-ticker';
      ticker.textContent = lastEvent;
      table.appendChild(ticker);

      root.appendChild(table);

      // 3. Action Strip (Nope CTA / Cat Pair hint / Peek reopen / Turn status)
      const actionBar = document.createElement('div');
      actionBar.className = 'ek-action-bar';

      if (v.canNope) {
        const nopeCard = v.hand.find((c) => c.type === 'nope');
        const nopeBtn = document.createElement('button');
        nopeBtn.type = 'button';
        nopeBtn.className = 'ek-nope-btn';
        nopeBtn.textContent = `✋ Đánh KHÔNG! (${v.lastActionSummary?.desc || 'Chặn'})`;
        nopeBtn.addEventListener('click', () => {
          pendingDrop = null;
          if (nopeCard) sendOrApply({ type: 'play', cardId: nopeCard.id });
        });
        actionBar.appendChild(nopeBtn);
      } else if (selectedCatCard) {
        const info = ExplodingKittensEngine.CARD_INFO[selectedCatCard.type];
        const hint = document.createElement('div');
        hint.className = 'ek-pair-hint';
        hint.textContent = `Chọn thêm 1 lá ${info.name} để cướp bài!`;
        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'ek-mini-btn';
        cancelBtn.textContent = 'Hủy';
        cancelBtn.addEventListener('click', () => {
          selectedCatCardId = null;
          render();
        });
        actionBar.appendChild(hint);
        actionBar.appendChild(cancelBtn);
      } else {
        const statusMsg = document.createElement('div');
        statusMsg.className = 'ek-turn-note';
        if (v.phase === 'ended') {
          statusMsg.textContent = `Ván kết thúc · ${v.players[v.winner]?.name || ''} thắng`;
        } else if (isMyTurn) {
          statusMsg.textContent = v.turnsRemaining > 1
            ? `⚡ Đang bị ép rút ${v.turnsRemaining} lượt!`
            : 'Đánh lá hỗ trợ hoặc chạm chồng bài để rút';
        } else {
          statusMsg.textContent = `Đợi ${v.players[v.turn]?.name || ''}...`;
        }
        actionBar.appendChild(statusMsg);

        if (v.peekCards && v.peekCards.length > 0 && !showPeekModal) {
          const reopenBtn = document.createElement('button');
          reopenBtn.type = 'button';
          reopenBtn.className = 'ek-mini-btn is-teal';
          reopenBtn.textContent = '🔮 Xem lại';
          reopenBtn.addEventListener('click', () => {
            showPeekModal = true;
            render();
          });
          actionBar.appendChild(reopenBtn);
        }
      }
      root.appendChild(actionBar);

      // 4. Player Hand Dock
      const handDock = document.createElement('div');
      handDock.className = 'ek-hand-dock';
      const handScroll = document.createElement('div');
      handScroll.className = 'ek-hand-scroll ek-hand';
      if (v.hand.length > 7) handScroll.classList.add('is-dense');

      if (!v.players[v.myIndex]?.alive && v.myIndex >= 0) {
        const deadNote = document.createElement('div');
        deadNote.className = 'ek-dead-banner';
        deadNote.textContent = '💥 Bạn đã trúng Mèo Nổ. Chờ người cuối cùng sống sót!';
        handScroll.appendChild(deadNote);
      } else {
        // Curved held-in-hand fanned card arc
        const cards = v.hand;
        const mid = (cards.length - 1) / 2;
        const spreadDeg = Math.min(18, Math.max(6, cards.length * 2.4));
        const myAlive = Boolean(v.players[v.myIndex]?.alive);
        cards.forEach((card, idx) => {
          const info = ExplodingKittensEngine.CARD_INFO[card.type];
          const isMatch = Boolean(
            selectedCatCard &&
            card.id !== selectedCatCard.id &&
            card.type === selectedCatCard.type
          );
          const canPlayNope = card.type === 'nope' && v.canNope;
          const hasCatDuplicate = Boolean(
            info.isCat && cards.some((c) => c.type === card.type && c.id !== card.id)
          );
          const canDragCard =
            myAlive &&
            v.phase === 'playing' &&
            (canPlayNope || (isMyTurn && (hasCatDuplicate || (info.playable && card.type !== 'nope'))));
          const dimmed =
            selectedCatCard
              ? card.id !== selectedCatCard.id && !isMatch
              : (!isMyTurn && !canPlayNope) || (info.type === 'nope' && !v.canNope);

          const norm = cards.length > 1 ? (idx - mid) / Math.max(mid, 1) : 0;
          const fanDeg = (norm * spreadDeg).toFixed(1);
          const fanY = (norm * norm * (cards.length > 3 ? 14 : 6)).toFixed(1);

          const cardEl = buildCardElement(card, {
            interactive: true,
            selected: card.id === selectedCatCardId,
            matchHighlight: isMatch,
            hinted: card.id === hintedCardId,
            dimmed: dimmed && !canPlayNope,
            disabled: false
          });
          cardEl.classList.add('ek-hand-card');
          if (canDragCard) cardEl.classList.add('is-draggable');
          cardEl.style.setProperty('--fan-deg', `${fanDeg}deg`);
          cardEl.style.setProperty('--fan-y', `${fanY}px`);
          cardEl.style.zIndex = String(idx + 1);
          cardEl.addEventListener('click', () => {
            if (cardEl.dataset.wasDragged === '1') return;
            handleCardClick(card);
          });
          if (canDragCard && api?.fx?.cardStack?.attachDraggableCard) {
            const detach = api.fx.cardStack.attachDraggableCard(cardEl, {
              getDropZoneEl: () => root.querySelector('.ek-table'),
              canDrag: () => !destroyed && v.phase === 'playing' && (
                (card.type === 'nope' && v.canNope) ||
                (isMyTurn && (hasCatDuplicate || (info.playable && card.type !== 'nope')))
              ),
              cardSpec: ekCardToStackSpec(
                card,
                v.players[v.myIndex]?.name || '',
                info.isCat ? `Cặp ${info.shortName}` : (card.type === 'nope' ? 'KHÔNG!' : null)
              ),
              onDrop: (dropCoords) => handleCardDrop(card, dropCoords),
              onReject: () => api?.playSound?.('woodTap')
            });
            if (typeof detach === 'function') handDetachFns.push(detach);
          }
          handScroll.appendChild(cardEl);
        });
      }
      handDock.appendChild(handScroll);
      root.appendChild(handDock);

      // 5. Future Top-3 Peek Modal
      if (showPeekModal && v.peekCards && v.peekCards.length > 0 && v.phase === 'playing') {
        const modal = document.createElement('div');
        modal.className = 'ek-overlay';
        const sheet = document.createElement('div');
        sheet.className = 'ek-modal-card';
        sheet.innerHTML = `
          <div class="ek-modal-title">🔮 3 Lá Trên Cùng</div>
          <p class="ek-modal-sub">Thứ tự sắp được rút từ trái sang phải (chỉ mình bạn thấy):</p>
        `;
        const row = document.createElement('div');
        row.className = 'ek-peek-row';
        v.peekCards.forEach((c, idx) => {
          const wrap = document.createElement('div');
          wrap.className = `ek-peek-item${c.type === 'explode' ? ' is-bomb' : ''}`;
          const lbl = document.createElement('div');
          lbl.className = 'ek-peek-pos';
          lbl.textContent = idx === 0 ? 'Kế tiếp (#1)' : `Vị trí #${idx + 1}`;
          wrap.appendChild(lbl);
          wrap.appendChild(buildCardElement(c, { size: 'peek' }));
          row.appendChild(wrap);
        });
        sheet.appendChild(row);
        const okBtn = document.createElement('button');
        okBtn.type = 'button';
        okBtn.className = 'ek-modal-btn is-primary';
        okBtn.textContent = 'Đã nhớ rõ!';
        okBtn.addEventListener('click', () => {
          showPeekModal = false;
          render();
        });
        sheet.appendChild(okBtn);
        modal.appendChild(sheet);
        root.appendChild(modal);
      }

      // 6. Defuse Bomb Re-insert Picker
      if (v.phase === 'defuse_place' && v.pendingDefuse?.isMe) {
        const len = v.drawCount;
        const modal = document.createElement('div');
        modal.className = 'ek-overlay';
        const sheet = document.createElement('div');
        sheet.className = 'ek-modal-card';
        sheet.innerHTML = `
          <div class="ek-modal-title">🛠️ Đã Gỡ Bom Mèo Nổ!</div>
          <p class="ek-modal-sub">Bí mật chọn vị trí nhét lại lá Mèo Nổ vào ${len + 1} khe bài:</p>
        `;
        const grid = document.createElement('div');
        grid.className = 'ek-depth-grid';

        const choices = [
          { label: 'Đỉnh bộ bài (#1)', sub: 'Gài bẫy người kế!', val: 0, cls: 'is-danger' },
          ...(len >= 1 ? [{ label: 'Vị trí #2', sub: 'Ngay dưới lá đầu', val: 1, cls: '' }] : []),
          ...(len >= 2 ? [{ label: 'Vị trí #3', sub: 'An toàn hơn chút', val: 2, cls: '' }] : []),
          { label: `Đáy bộ bài (#${len + 1})`, sub: 'Dời nguy cơ xa nhất', val: len, cls: 'is-safe' },
          { label: 'Ngẫu nhiên', sub: 'Không ai đoán nổi', val: 'random', cls: 'is-brass' }
        ];

        for (const ch of choices) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = `ek-depth-btn ${ch.cls}`;
          btn.innerHTML = `<strong>${escapeText(ch.label)}</strong><span>${escapeText(ch.sub)}</span>`;
          btn.addEventListener('click', () => {
            sendOrApply({ type: 'insert', depthIndex: ch.val });
          });
          grid.appendChild(btn);
        }
        sheet.appendChild(grid);
        modal.appendChild(sheet);
        root.appendChild(modal);
      }

      // 7. Opponent Target Picker (Favor / Cat Pair)
      if (pendingTargetAction) {
        const targets = getStealableOpponents(v);
        const modal = document.createElement('div');
        modal.className = 'ek-overlay';
        const sheet = document.createElement('div');
        sheet.className = 'ek-modal-card';
        const isPair = pendingTargetAction.mode === 'cat_pair';
        sheet.innerHTML = `
          <div class="ek-modal-title">${isPair ? '🐾 Chọn người để cướp bài' : '🎁 Chọn người để xin bài'}</div>
          <p class="ek-modal-sub">${isPair ? 'Rút ngẫu nhiên 1 lá trên tay đối thủ đã chọn.' : 'Xin 1 lá bài từ đối thủ bạn chọn.'}</p>
        `;
        const tGrid = document.createElement('div');
        tGrid.className = 'ek-target-list';
        for (const t of targets) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'ek-target-btn';
          btn.innerHTML = `
            <span class="ek-opp-avatar">${escapeText(t.avatar)}</span>
            <span class="ek-target-name">${escapeText(t.name)}</span>
            <span class="ek-target-count">${t.handCount} lá</span>
          `;
          btn.addEventListener('click', () => {
            const act = pendingTargetAction;
            pendingTargetAction = null;
            if (act.mode === 'cat_pair') {
              sendOrApply({ type: 'cat_pair', cardId1: act.cardId1, cardId2: act.cardId2, targetIdx: t.idx });
            } else {
              sendOrApply({ type: 'play', cardId: act.cardId, targetIdx: t.idx });
            }
          });
          tGrid.appendChild(btn);
        }
        sheet.appendChild(tGrid);
        const cancelBtn = document.createElement('button');
        cancelBtn.type = 'button';
        cancelBtn.className = 'ek-modal-btn';
        cancelBtn.textContent = 'Hủy';
        cancelBtn.addEventListener('click', () => {
          pendingTargetAction = null;
          pendingDrop = null;
          render();
        });
        sheet.appendChild(cancelBtn);
        modal.appendChild(sheet);
        root.appendChild(modal);
      }

      // 8. Pass-and-Play Privacy Curtain
      if (!isRoom && mode === 'pvp' && privacyCurtainForTurn !== null && v.phase === 'playing') {
        const nextP = v.players[privacyCurtainForTurn] || v.players[v.turn];
        const curtain = document.createElement('div');
        curtain.className = 'ek-curtain';
        curtain.innerHTML = `
          <div class="ek-curtain-card">
            <div class="ek-curtain-avatar">${escapeText(nextP.avatar)}</div>
            <div class="ek-curtain-title">Chuyền máy cho ${escapeText(nextP.name)}</div>
            <p class="ek-curtain-sub">Các người chơi khác vui lòng quay đi để giữ bí mật bộ bài.</p>
            <button type="button" class="ek-modal-btn is-primary">Xem bài của tôi</button>
          </div>
        `;
        curtain.querySelector('button').addEventListener('click', () => {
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
          const payload = msg && msg.kind === 'ek-view' ? msg.payload : msg;
          if (!payload || !Array.isArray(payload.players)) return;
          const prevView = view;
          if (prevView && typeof payload.seq === 'number' && payload.seq < prevView.seq) {
            discardPile?.clear?.();
            pendingDrop = null;
            seededDiscard = false;
            lastGuestSeq = null;
          }
          if (lastGuestSeq === null) {
            if (payload.topDiscard && !seededDiscard) {
              seedDiscardPileFromView(payload);
            }
          } else if (typeof payload.seq === 'number' && payload.seq > lastGuestSeq) {
            const topCard = payload.topDiscard;
            const summary = payload.lastActionSummary;
            if (payload.phase === 'defuse_place' && payload.pendingDefuse) {
              pushEkCardToPile(
                { id: `def_${payload.seq}`, type: 'defuse' },
                payload.players[payload.pendingDefuse.playerIdx]?.name || '',
                { seed: payload.seq * 23 },
                'Gỡ Bom!'
              );
              api?.fx?.throwCard?.(
                { label: 'Gỡ Bom!', sublabel: 'Thoát nạn Mèo Nổ', color: CARD_HEX.jade, icon: '🛠️' },
                { from: payload.pendingDefuse.isMe ? 'me' : payload.pendingDefuse.playerIdx, action: 'flip' }
              );
            } else if (summary && topCard) {
              const isMeActor = summary.playerIdx === payload.myIndex;
              const drop = isMeActor ? pendingDrop : null;
              if (isMeActor) pendingDrop = null;
              const actorName = payload.players[summary.playerIdx]?.name || '';
              if (summary.type === 'cat_pair') {
                pushEkCardToPile(topCard, actorName, drop || { seed: payload.seq * 29 + summary.playerIdx });
                const offsetDrop = drop && Number.isFinite(drop.xPct) && Number.isFinite(drop.yPct)
                  ? {
                      ...drop,
                      xPct: drop.xPct + 4,
                      yPct: drop.yPct - 3,
                      rotDeg: (Number(drop.rotDeg) || 0) + 10
                    }
                  : { seed: payload.seq * 29 + summary.playerIdx + 7 };
                pushEkCardToPile({ id: `${topCard.id}_b`, type: topCard.type }, actorName, offsetDrop);
              } else {
                pushEkCardToPile(topCard, actorName, drop || { seed: payload.seq * 29 + summary.playerIdx });
              }
              const info = ExplodingKittensEngine.CARD_INFO[topCard.type];
              api?.fx?.throwCard?.(
                {
                  label: summary.type === 'cat_pair' ? `Cặp ${info?.shortName || 'Mèo'}` : (info?.shortName || info?.name || 'Hành động'),
                  sublabel: summary.desc || '',
                  color: CARD_HEX[info?.colorKey] || '#B7832B',
                  icon: info?.emoji || '🃏'
                },
                { from: isMeActor ? 'me' : summary.playerIdx, action: 'play' }
              );
            } else if (prevView && payload.discardCount > prevView.discardCount && topCard?.type === 'nope') {
              const drop = pendingDrop;
              pendingDrop = null;
              pushEkCardToPile(topCard, '', drop || { seed: payload.seq * 17 }, 'KHÔNG!');
              api?.fx?.throwCard?.(
                { label: 'KHÔNG!', sublabel: 'Chặn đứng!', color: CARD_HEX.ink, icon: '✋' },
                { from: 'top', action: 'play' }
              );
            } else if (prevView && payload.discardCount > prevView.discardCount && topCard?.type === 'explode') {
              pushEkCardToPile(topCard, '', { seed: payload.seq * 19 }, 'MÈO NỔ!');
              api?.fx?.throwCard?.(
                { label: 'MÈO NỔ!', sublabel: 'Có người bị loại!', color: '#9B2226', icon: '💥' },
                { from: 'top', action: 'flip' }
              );
            } else if (prevView && payload.drawCount < prevView.drawCount && payload.phase === 'playing') {
              api?.fx?.throwCard?.(
                { label: 'Rút an toàn', faceDown: true, color: CARD_HEX.jade, icon: '🂠' },
                { from: 'top', action: 'draw' }
              );
            }
          }
          if (typeof payload.seq === 'number') lastGuestSeq = payload.seq;
          view = payload;
          selectedCatCardId = null;
          hintedCardId = null;
          checkPeekAutoOpen(view);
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
        selectedCatCardId = null;
        hintedCardId = null;
        pendingTargetAction = null;
        pendingDrop = null;
        showPeekModal = false;
        reportedGameOver = false;
        refreshLocalView();
        discardPile?.clear?.();
        seededDiscard = false;
        if (view && view.topDiscard) seedDiscardPileFromView(view);
        persistLocal();
        api?.playSound?.('woodTap');
        render();
      },
      hint() {
        if (!view || view.phase !== 'playing' || view.turn !== view.myIndex) return;
        let rec;
        if (!isRoom && state) {
          rec = ExplodingKittensEngine.getBestAction(state, view.myIndex, { difficulty: 'hard' });
        } else {
          // Visible-info-only hint in Room Mode
          const hasFuture = view.hand.find((c) => c.type === 'future');
          const hasSkip = view.hand.find((c) => c.type === 'skip');
          const hasAtk = view.hand.find((c) => c.type === 'attack');
          if (view.peekCards && view.peekCards[0]?.type === 'explode') {
            rec = hasAtk ? { type: 'play', cardId: hasAtk.id } : hasSkip ? { type: 'play', cardId: hasSkip.id } : { type: 'draw' };
          } else if (hasFuture && !view.peekCards && view.dangerPercent >= 25) {
            rec = { type: 'play', cardId: hasFuture.id };
          } else if (view.dangerPercent >= 40 && (hasAtk || hasSkip)) {
            rec = { type: 'play', cardId: (hasAtk || hasSkip).id };
          } else {
            rec = { type: 'draw' };
          }
        }
        if (rec.type === 'play') {
          hintedCardId = rec.cardId;
          const card = view.hand.find((c) => c.id === rec.cardId);
          api?.showToast?.(`Gợi ý đánh: ${ExplodingKittensEngine.CARD_INFO[card?.type]?.name || 'lá hỗ trợ'}`);
        } else if (rec.type === 'cat_pair') {
          hintedCardId = rec.cardId1;
          api?.showToast?.('Gợi ý ghép cặp 2 lá Mèo giống nhau để cướp bài!');
        } else {
          hintedCardId = null;
          api?.showToast?.('Gợi ý: chạm chồng bài để rút (tỉ lệ an toàn vẫn cao!).');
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
        selectedCatCardId = null;
        hintedCardId = null;
        pendingTargetAction = null;
        pendingDrop = null;
        privacyCurtainForTurn = null;
        showPeekModal = false;
        lastPeekKey = '';
        lastGuestSeq = null;
        reportedGameOver = false;
        discardPile?.clear?.();
        seededDiscard = false;
        state = initFreshState();
        if (isRoom) syncRoomViews();
        else {
          refreshLocalView();
          persistLocal();
        }
        api?.playSound?.('flip');
        render();
        scheduleAiIfNeeded();
      },
      destroy() {
        destroyed = true;
        api?.fx?.setAtmosphere?.('normal');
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
    id: 'explodingkittens',
    name: 'Mèo Nổ',
    subtitle: 'Rút bài né bom mèo, gỡ kíp & chơi khăm bạn',
    category: 'party',
    categories: ['party', 'family'],
    playersLabel: '2–4 người',
    durationLabel: '5–15 phút',
    accentColor: '#C84B28',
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
      }
    ],
    mount
  };
})();

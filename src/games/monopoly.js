/* ==========================================================================
   Cờ Tỷ Phú (Vietnamese Monopoly) — Pure Engine + Interactive Game Module
   Exports: MonopolyEngine, monopolyGame
   ========================================================================== */

export const MonopolyEngine = (() => {
  const STARTING_CASH = 1500;
  const PASS_GO_BONUS = 200;
  const BAIL_COST = 50;
  const MAX_JAIL_TURNS = 3;
  const MAX_HOUSES = 4; // 4 = Khách sạn (Hotel)

  const SEAT_PALETTE = [
    { key: 'red', name: 'Đỏ', short: 'Đ', color: '#D9362B', avatar: 'Đ' },
    { key: 'jade', name: 'Ngọc', short: 'N', color: '#1F9D55', avatar: 'N' },
    { key: 'gold', name: 'Vàng', short: 'V', color: '#F4B41A', avatar: 'V' },
    { key: 'blue', name: 'Lam', short: 'L', color: '#1D6FE0', avatar: 'L' }
  ];

  const AI_NAMES = ['Bác Ba', 'Cô Tư', 'Anh Năm'];

  const COLOR_GROUPS = {
    g1: { id: 'g1', name: 'Tây Bắc', color: '#F27A21', tiles: [1, 3] },
    g2: { id: 'g2', name: 'Miền Trung', color: '#169E85', tiles: [7, 9] },
    g3: { id: 'g3', name: 'Cao Nguyên', color: '#E04068', tiles: [10, 11] },
    g4: { id: 'g4', name: 'Biển Đảo', color: '#1D6FE0', tiles: [13, 15] },
    g5: { id: 'g5', name: 'Sông Nước', color: '#1F9D55', tiles: [19, 21] },
    g6: { id: 'g6', name: 'Đô Thị', color: '#DF2A22', tiles: [22, 23] }
  };

  // 24-tile clockwise perimeter around a 7x7 grid (row/col 0-indexed)
  const TILES = [
    { idx: 0, type: 'go', name: 'Xuất Phát', icon: '🏁', r: 6, c: 6 },
    { idx: 1, type: 'property', group: 'g1', name: 'Sa Pa', price: 60, houseCost: 50, rent: [4, 20, 60, 120, 220], r: 6, c: 5 },
    { idx: 2, type: 'chest', name: 'Khí Vận', icon: '🎁', r: 6, c: 4 },
    { idx: 3, type: 'property', group: 'g1', name: 'Mộc Châu', price: 80, houseCost: 50, rent: [6, 30, 80, 160, 280], r: 6, c: 3 },
    { idx: 4, type: 'tax', name: 'Thuế TN', icon: '🧾', amount: 100, r: 6, c: 2 },
    { idx: 5, type: 'station', name: 'Ga Hà Nội', icon: '🚂', price: 150, rent: [30, 60], r: 6, c: 1 },
    { idx: 6, type: 'jail', name: 'Nhà Tù', icon: '⛓', r: 6, c: 0 },

    { idx: 7, type: 'property', group: 'g2', name: 'Huế', price: 100, houseCost: 60, rent: [8, 36, 95, 190, 320], r: 5, c: 0 },
    { idx: 8, type: 'chance', name: 'Cơ Hội', icon: '❓', r: 4, c: 0 },
    { idx: 9, type: 'property', group: 'g2', name: 'Hội An', price: 120, houseCost: 60, rent: [10, 44, 110, 220, 360], r: 3, c: 0 },
    { idx: 10, type: 'property', group: 'g3', name: 'Đà Lạt', price: 140, houseCost: 80, rent: [12, 52, 130, 260, 420], r: 2, c: 0 },
    { idx: 11, type: 'property', group: 'g3', name: 'Nha Trang', price: 160, houseCost: 80, rent: [14, 60, 150, 300, 480], r: 1, c: 0 },
    { idx: 12, type: 'parking', name: 'Bãi Đỗ Xe', icon: '🅿', r: 0, c: 0 },

    { idx: 13, type: 'property', group: 'g4', name: 'Hạ Long', price: 180, houseCost: 100, rent: [16, 72, 175, 340, 540], r: 0, c: 1 },
    { idx: 14, type: 'chance', name: 'Cơ Hội', icon: '❓', r: 0, c: 2 },
    { idx: 15, type: 'property', group: 'g4', name: 'Phú Quốc', price: 200, houseCost: 100, rent: [18, 80, 195, 380, 600], r: 0, c: 3 },
    { idx: 16, type: 'tax', name: 'Thuế XX', icon: '💎', amount: 150, r: 0, c: 4 },
    { idx: 17, type: 'station', name: 'Bến M.Đông', icon: '🚌', price: 150, rent: [30, 60], r: 0, c: 5 },
    { idx: 18, type: 'goto_jail', name: 'Vào Tù', icon: '🚨', r: 0, c: 6 },

    { idx: 19, type: 'property', group: 'g5', name: 'Cần Thơ', price: 220, houseCost: 120, rent: [20, 90, 220, 420, 660], r: 1, c: 6 },
    { idx: 20, type: 'chest', name: 'Khí Vận', icon: '🎁', r: 2, c: 6 },
    { idx: 21, type: 'property', group: 'g5', name: 'Đà Nẵng', price: 260, houseCost: 120, rent: [24, 108, 260, 490, 760], r: 3, c: 6 },
    { idx: 22, type: 'property', group: 'g6', name: 'Hà Nội', price: 300, houseCost: 150, rent: [28, 128, 300, 560, 860], r: 4, c: 6 },
    { idx: 23, type: 'property', group: 'g6', name: 'TP.HCM', price: 360, houseCost: 150, rent: [36, 160, 360, 660, 980], r: 5, c: 6 }
  ];

  const CHANCE_CARDS = [
    { id: 'c1', kind: 'move', target: 0, title: 'Cơ Hội', text: 'Về thẳng ô Xuất Phát, nhận 200!' },
    { id: 'c2', kind: 'jail', title: 'Cơ Hội', text: 'Chạy quá tốc độ! Vào Nhà Tù ngay.' },
    { id: 'c3', kind: 'move', target: 23, title: 'Cơ Hội', text: 'Mời họp tại TP.HCM — tiến thẳng tới ô 23.' },
    { id: 'c4', kind: 'move', target: 5, title: 'Cơ Hội', text: 'Bắt chuyến tàu tốc hành đến Ga Hà Nội.' },
    { id: 'c5', kind: 'cash', amount: 150, title: 'Cơ Hội', text: 'Trúng hợp đồng du lịch! Nhận 150.' },
    { id: 'c6', kind: 'pay_pot', amount: 80, title: 'Cơ Hội', text: 'Sửa xe giữa đường đèo. Nộp 80 vào quỹ.' },
    { id: 'c7', kind: 'repairs', perHouse: 25, perHotel: 80, title: 'Cơ Hội', text: 'Bảo trì nhà đất: trả 25/nhà, 80/khách sạn.' },
    { id: 'c8', kind: 'step', delta: -3, title: 'Cơ Hội', text: 'Quên hộ chiếu! Lùi lại 3 ô.' }
  ];

  const CHEST_CARDS = [
    { id: 'k1', kind: 'cash', amount: 200, title: 'Khí Vận', text: 'Lì xì đầu năm đại phát! Nhận 200.' },
    { id: 'k2', kind: 'cash', amount: 100, title: 'Khí Vận', text: 'Thắng giải Lễ Hội Trà Việt! Nhận 100.' },
    { id: 'k3', kind: 'collect_all', amount: 40, title: 'Khí Vận', text: 'Sinh nhật vui vẻ! Mỗi người mừng bạn 40.' },
    { id: 'k4', kind: 'pay_pot', amount: 60, title: 'Khí Vận', text: 'Khám sức khỏe định kỳ. Nộp 60 vào quỹ.' },
    { id: 'k5', kind: 'move', target: 12, title: 'Khí Vận', text: 'Dạo mát ở Bãi Đỗ Xe và nhận quỹ thưởng!' },
    { id: 'k6', kind: 'cash', amount: 75, title: 'Khí Vận', text: 'Hoàn thuế cuối năm. Nhận 75.' },
    { id: 'k7', kind: 'pay_all', amount: 30, title: 'Khí Vận', text: 'Khao cà phê cả xóm! Trả mỗi người 30.' },
    { id: 'k8', kind: 'move', target: 21, title: 'Khí Vận', text: 'Du lịch cầu Rồng Đà Nẵng — tới ô 21.' }
  ];

  function shuffleArray(arr, rng = Math.random) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  function cloneState(state) {
    return {
      config: { ...state.config },
      players: state.players.map((p) => ({ ...p })),
      tiles: state.tiles.map((t) => ({ ...t })),
      turnIdx: state.turnIdx,
      round: state.round,
      phase: state.phase, // 'roll' | 'buy' | 'action' | 'over'
      doublesCount: state.doublesCount,
      bonusRoll: Boolean(state.bonusRoll),
      pendingTileIdx: state.pendingTileIdx,
      lastDice: state.lastDice ? { ...state.lastDice } : null,
      lastEvent: state.lastEvent ? { ...state.lastEvent } : null,
      parkingPot: state.parkingPot,
      chanceDeck: state.chanceDeck.slice(),
      chestDeck: state.chestDeck.slice(),
      winnerIdx: state.winnerIdx,
      gameOverReason: state.gameOverReason || '',
      turnSeq: state.turnSeq || 0
    };
  }

  function getTile(tileIdx) {
    const len = TILES.length;
    const norm = ((Number(tileIdx) % len) + len) % len;
    return TILES[norm];
  }

  function createInitialState(rawConfig = {}, rng = Math.random) {
    const mode = rawConfig.mode === 'pvp' ? 'pvp' : 'ai';
    const playerCount = Math.min(4, Math.max(2, Number(rawConfig.playerCount) || 4));
    const parsedRounds = rawConfig.rounds === undefined ? 15 : Number(rawConfig.rounds);
    const maxRounds = Number.isFinite(parsedRounds) && parsedRounds > 0 ? Math.floor(parsedRounds) : 0;

    const players = [];
    for (let i = 0; i < playerCount; i += 1) {
      const pal = SEAT_PALETTE[i];
      const isHuman = mode === 'pvp' ? true : i === 0;
      const name = mode === 'pvp'
        ? `Người ${i + 1}`
        : (i === 0 ? (rawConfig.humanName || 'Bạn') : AI_NAMES[i - 1] || `Máy ${i}`);
      players.push({
        idx: i,
        name,
        short: pal.short,
        color: pal.color,
        avatar: pal.avatar,
        isHuman,
        pos: 0,
        cash: STARTING_CASH,
        inJail: false,
        jailTurns: 0,
        bankrupt: false
      });
    }

    const tileStates = TILES.map((t) => ({
      idx: t.idx,
      owner: null,
      houses: 0,
      mortgaged: false
    }));

    return {
      config: { mode, playerCount, maxRounds },
      players,
      tiles: tileStates,
      turnIdx: 0,
      round: 1,
      phase: 'roll',
      doublesCount: 0,
      bonusRoll: false,
      pendingTileIdx: null,
      lastDice: { d1: 1, d2: 1, sum: 2, isDouble: false },
      lastEvent: {
        kind: 'info',
        title: 'Sẵn sàng xuất phát',
        text: `${players[0].name} tung xúc xắc mở màn!`
      },
      parkingPot: 0,
      chanceDeck: shuffleArray(CHANCE_CARDS.map((c) => c.id), rng),
      chestDeck: shuffleArray(CHEST_CARDS.map((c) => c.id), rng),
      winnerIdx: null,
      gameOverReason: '',
      turnSeq: 0
    };
  }

  function rollDice(rng = Math.random) {
    const d1 = 1 + Math.floor(rng() * 6);
    const d2 = 1 + Math.floor(rng() * 6);
    return { d1, d2, sum: d1 + d2, isDouble: d1 === d2 };
  }

  function ownsColorGroup(state, playerIdx, groupId) {
    const group = COLOR_GROUPS[groupId];
    if (!group) return false;
    return group.tiles.every((tid) => state.tiles[tid].owner === playerIdx);
  }

  function countOwnedStations(state, playerIdx) {
    let count = 0;
    for (let i = 0; i < TILES.length; i += 1) {
      if (TILES[i].type === 'station' && state.tiles[i].owner === playerIdx && !state.tiles[i].mortgaged) {
        count += 1;
      }
    }
    return count;
  }

  function calcRent(state, tileIdx) {
    const def = getTile(tileIdx);
    const ts = state.tiles[def.idx];
    if (!ts || ts.owner === null || ts.mortgaged) return 0;

    if (def.type === 'station') {
      const cnt = countOwnedStations(state, ts.owner);
      return cnt >= 2 ? def.rent[1] : def.rent[0];
    }

    if (def.type === 'property') {
      if (ts.houses > 0) {
        return def.rent[Math.min(MAX_HOUSES, ts.houses)];
      }
      const base = def.rent[0];
      return ownsColorGroup(state, ts.owner, def.group) ? base * 2 : base;
    }

    return 0;
  }

  function calcNetWorth(state, playerIdx) {
    const p = state.players[playerIdx];
    if (!p || p.bankrupt) return 0;
    let worth = p.cash;
    for (let i = 0; i < TILES.length; i += 1) {
      const ts = state.tiles[i];
      if (ts.owner !== playerIdx) continue;
      const def = TILES[i];
      worth += ts.mortgaged ? Math.floor((def.price || 0) / 2) : (def.price || 0);
      if (ts.houses > 0 && def.houseCost) {
        worth += ts.houses * def.houseCost;
      }
    }
    return worth;
  }

  function getGroupHouseRange(state, groupId) {
    const group = COLOR_GROUPS[groupId];
    if (!group) return { min: 0, max: 0 };
    let min = Infinity;
    let max = -Infinity;
    for (const tid of group.tiles) {
      const h = state.tiles[tid].houses;
      if (h < min) min = h;
      if (h > max) max = h;
    }
    return { min, max };
  }

  function canBuildHouse(state, playerIdx, tileIdx) {
    const p = state.players[playerIdx];
    const def = getTile(tileIdx);
    const ts = state.tiles[def.idx];
    if (!p || p.bankrupt || def.type !== 'property') return false;
    if (ts.owner !== playerIdx || ts.mortgaged) return false;
    if (!ownsColorGroup(state, playerIdx, def.group)) return false;
    if (COLOR_GROUPS[def.group].tiles.some((tid) => state.tiles[tid].mortgaged)) return false;
    if (ts.houses >= MAX_HOUSES) return false;
    if (p.cash < def.houseCost) return false;
    const { min } = getGroupHouseRange(state, def.group);
    return ts.houses <= min;
  }

  function getBuildableTiles(state, playerIdx) {
    const out = [];
    for (let i = 0; i < TILES.length; i += 1) {
      if (canBuildHouse(state, playerIdx, i)) out.push(i);
    }
    return out;
  }

  function canSellHouse(state, playerIdx, tileIdx) {
    const def = getTile(tileIdx);
    const ts = state.tiles[def.idx];
    if (def.type !== 'property' || ts.owner !== playerIdx || ts.houses <= 0) return false;
    const { max } = getGroupHouseRange(state, def.group);
    return ts.houses >= max;
  }

  function canMortgage(state, playerIdx, tileIdx) {
    const def = getTile(tileIdx);
    const ts = state.tiles[def.idx];
    if (def.type !== 'property' && def.type !== 'station') return false;
    if (ts.owner !== playerIdx || ts.mortgaged) return false;
    if (def.type === 'property') {
      const group = COLOR_GROUPS[def.group];
      if (group.tiles.some((tid) => state.tiles[tid].houses > 0)) return false;
    }
    return true;
  }

  function canUnmortgage(state, playerIdx, tileIdx) {
    const p = state.players[playerIdx];
    const def = getTile(tileIdx);
    const ts = state.tiles[def.idx];
    if (!p || p.bankrupt || !ts.mortgaged || ts.owner !== playerIdx) return false;
    const cost = Math.ceil((def.price || 0) * 0.55);
    return p.cash >= cost;
  }

  function liquidateIfNeeded(next, playerIdx, creditorIdx, events) {
    const p = next.players[playerIdx];
    if (!p || p.bankrupt || p.cash >= 0) return;

    // 1. Sell houses starting from highest house counts
    let guard = 0;
    while (p.cash < 0 && guard < 40) {
      guard += 1;
      let sold = false;
      const ownedWithHouses = TILES
        .filter((def) => def.type === 'property' && next.tiles[def.idx].owner === playerIdx && next.tiles[def.idx].houses > 0)
        .sort((a, b) => next.tiles[b.idx].houses - next.tiles[a.idx].houses);
      if (ownedWithHouses.length === 0) break;
      const def = ownedWithHouses[0];
      const refund = Math.floor(def.houseCost / 2);
      next.tiles[def.idx].houses -= 1;
      p.cash += refund;
      sold = true;
      events.push(`Bán 1 nhà tại ${def.name} (+${refund})`);
      if (!sold) break;
    }

    // 2. Mortgage unmortgaged properties (lowest price first)
    guard = 0;
    while (p.cash < 0 && guard < 40) {
      guard += 1;
      const candidates = TILES
        .filter((def) => (def.type === 'property' || def.type === 'station') &&
          next.tiles[def.idx].owner === playerIdx && !next.tiles[def.idx].mortgaged)
        .sort((a, b) => a.price - b.price);
      if (candidates.length === 0) break;
      const def = candidates[0];
      const mortgageVal = Math.floor(def.price / 2);
      next.tiles[def.idx].mortgaged = true;
      p.cash += mortgageVal;
      events.push(`Thế chấp ${def.name} (+${mortgageVal})`);
    }

    // 3. Bankruptcy if still negative
    if (p.cash < 0) {
      const remaining = Math.max(0, p.cash);
      p.cash = 0;
      p.bankrupt = true;
      p.inJail = false;
      p.jailTurns = 0;
      for (const ts of next.tiles) {
        if (ts.owner !== playerIdx) continue;
        if (creditorIdx !== null && creditorIdx !== undefined && creditorIdx !== playerIdx && !next.players[creditorIdx].bankrupt) {
          ts.owner = creditorIdx;
        } else {
          ts.owner = null;
          ts.houses = 0;
          ts.mortgaged = false;
        }
      }
      if (creditorIdx !== null && creditorIdx !== undefined && remaining > 0) {
        next.players[creditorIdx].cash += remaining;
      }
      events.push(`${p.name} phá sản!`);
      checkEndState(next);
    }
  }

  function chargePlayer(next, payerIdx, amount, toPlayerIdx, toPot, events) {
    const payer = next.players[payerIdx];
    payer.cash -= amount;
    if (toPlayerIdx !== null && toPlayerIdx !== undefined && toPlayerIdx !== payerIdx) {
      next.players[toPlayerIdx].cash += amount;
    } else if (toPot) {
      next.parkingPot += amount;
    }
    if (payer.cash < 0) {
      liquidateIfNeeded(next, payerIdx, toPlayerIdx, events);
    }
  }

  function drawCard(next, deckType, rng) {
    const isChance = deckType === 'chance';
    const deckKey = isChance ? 'chanceDeck' : 'chestDeck';
    const source = isChance ? CHANCE_CARDS : CHEST_CARDS;
    if (next[deckKey].length === 0) {
      next[deckKey] = shuffleArray(source.map((c) => c.id), rng);
    }
    const cardId = next[deckKey].shift();
    next[deckKey].push(cardId);
    return source.find((c) => c.id === cardId) || source[0];
  }

  function sendToJail(next, playerIdx, events) {
    const p = next.players[playerIdx];
    p.pos = 6;
    p.inJail = true;
    p.jailTurns = 0;
    next.doublesCount = 0;
    next.bonusRoll = false;
    events.push(`${p.name} vào Nhà Tù!`);
  }

  function resolveLanding(next, playerIdx, events, rng, depth = 0) {
    if (depth > 3 || next.phase === 'over') return { needsBuyDecision: false };
    const p = next.players[playerIdx];
    if (p.bankrupt) return { needsBuyDecision: false };
    const def = getTile(p.pos);
    const ts = next.tiles[def.idx];

    if (def.type === 'go') {
      next.lastEvent = { kind: 'info', title: 'Xuất Phát', text: `${p.name} dừng ở ô Xuất Phát.` };
      return { needsBuyDecision: false };
    }

    if (def.type === 'jail') {
      next.lastEvent = { kind: 'info', title: 'Thăm Nhà Tù', text: `${p.name} chỉ ghé thăm thôi.` };
      return { needsBuyDecision: false };
    }

    if (def.type === 'goto_jail') {
      sendToJail(next, playerIdx, events);
      next.lastEvent = { kind: 'alert', title: 'Vào Tù!', text: `${p.name} bị đưa vào Nhà Tù.` };
      return { needsBuyDecision: false };
    }

    if (def.type === 'parking') {
      if (next.parkingPot > 0) {
        const gain = next.parkingPot;
        p.cash += gain;
        next.parkingPot = 0;
        events.push(`Nhận quỹ đỗ xe +${gain}`);
        next.lastEvent = { kind: 'chest', title: 'Bãi Đỗ Xe', text: `${p.name} nhận trọn quỹ +${gain}!` };
      } else {
        next.lastEvent = { kind: 'info', title: 'Bãi Đỗ Xe', text: `${p.name} nghỉ chân miễn phí.` };
      }
      return { needsBuyDecision: false };
    }

    if (def.type === 'tax') {
      chargePlayer(next, playerIdx, def.amount, null, true, events);
      events.push(`Nộp ${def.name}: -${def.amount}`);
      next.lastEvent = { kind: 'alert', title: def.name, text: `${p.name} nộp ${def.amount} vào quỹ đỗ xe.` };
      return { needsBuyDecision: false };
    }

    if (def.type === 'chance' || def.type === 'chest') {
      const card = drawCard(next, def.type, rng);
      events.push(`${card.title}: ${card.text}`);
      next.lastEvent = { kind: def.type, title: card.title, text: card.text };

      if (card.kind === 'cash') {
        p.cash += card.amount;
      } else if (card.kind === 'pay_pot') {
        chargePlayer(next, playerIdx, card.amount, null, true, events);
      } else if (card.kind === 'jail') {
        sendToJail(next, playerIdx, events);
      } else if (card.kind === 'move') {
        if (card.target < p.pos || card.target === 0) {
          p.cash += PASS_GO_BONUS;
          events.push(`Qua Xuất Phát +${PASS_GO_BONUS}`);
        }
        p.pos = card.target;
        return resolveLanding(next, playerIdx, events, rng, depth + 1);
      } else if (card.kind === 'step') {
        p.pos = (p.pos + card.delta + TILES.length) % TILES.length;
        return resolveLanding(next, playerIdx, events, rng, depth + 1);
      } else if (card.kind === 'repairs') {
        let total = 0;
        for (const t of next.tiles) {
          if (t.owner === playerIdx && t.houses > 0) {
            total += t.houses >= MAX_HOUSES ? card.perHotel : t.houses * card.perHouse;
          }
        }
        if (total > 0) chargePlayer(next, playerIdx, total, null, true, events);
        events.push(total > 0 ? `Phí bảo trì -${total}` : 'Không có nhà để sửa');
      } else if (card.kind === 'collect_all') {
        let collected = 0;
        for (const op of next.players) {
          if (op.idx !== playerIdx && !op.bankrupt) {
            const gift = Math.min(op.cash, card.amount);
            op.cash -= gift;
            p.cash += gift;
            collected += gift;
          }
        }
        events.push(`Thu về +${collected}`);
      } else if (card.kind === 'pay_all') {
        const activeOthers = next.players.filter((op) => op.idx !== playerIdx && !op.bankrupt);
        for (const op of activeOthers) {
          chargePlayer(next, playerIdx, card.amount, op.idx, false, events);
          if (p.bankrupt) break;
        }
      }
      return { needsBuyDecision: false };
    }

    // Property or Station
    if (ts.owner === null) {
      if (p.cash >= def.price) {
        next.pendingTileIdx = def.idx;
        next.phase = 'buy';
        next.lastEvent = {
          kind: 'info',
          title: `Đất trống: ${def.name}`,
          text: `Giá ${def.price} — ${p.name} có mua không?`
        };
        return { needsBuyDecision: true };
      }
      next.lastEvent = {
        kind: 'info',
        title: def.name,
        text: `${p.name} không đủ ${def.price} để mua.`
      };
      return { needsBuyDecision: false };
    }

    if (ts.owner === playerIdx) {
      next.lastEvent = {
        kind: 'info',
        title: def.name,
        text: `${p.name} ghé thăm đất nhà mình.`
      };
      return { needsBuyDecision: false };
    }

    if (ts.mortgaged) {
      next.lastEvent = {
        kind: 'info',
        title: def.name,
        text: `Đang thế chấp — miễn tiền thuê.`
      };
      return { needsBuyDecision: false };
    }

    const rent = calcRent(next, def.idx);
    const owner = next.players[ts.owner];
    chargePlayer(next, playerIdx, rent, owner.idx, false, events);
    events.push(`Trả thuê ${def.name}: ${rent} cho ${owner.name}`);
    next.lastEvent = {
      kind: 'alert',
      title: `Tiền thuê: ${rent}`,
      text: `${p.name} trả ${rent} cho ${owner.name} (${def.name}).`
    };
    return { needsBuyDecision: false };
  }

  function moveAndResolve(state, playerIdx, dice, rng = Math.random) {
    const next = cloneState(state);
    const p = next.players[playerIdx];
    const events = [];
    let passedGo = false;

    if (!p || p.bankrupt || next.phase === 'over' || next.turnIdx !== playerIdx) {
      return { state: next, events, needsBuyDecision: false, passedGo: false };
    }

    const d = dice || rollDice(rng);
    next.lastDice = { d1: d.d1, d2: d.d2, sum: d.d1 + d.d2, isDouble: d.d1 === d.d2 };
    next.pendingTileIdx = null;
    next.bonusRoll = false;

    if (p.inJail) {
      if (next.lastDice.isDouble) {
        p.inJail = false;
        p.jailTurns = 0;
        events.push(`Đôi ${d.d1}! Ra tù miễn phí!`);
      } else {
        p.jailTurns += 1;
        if (p.jailTurns >= MAX_JAIL_TURNS) {
          p.inJail = false;
          p.jailTurns = 0;
          chargePlayer(next, playerIdx, BAIL_COST, null, true, events);
          events.push(`Hết 3 lượt tù — nộp bảo lãnh ${BAIL_COST}`);
          if (p.bankrupt) {
            next.lastEvent = { kind: 'alert', title: 'Phá sản!', text: events.join(' · ') };
            return { state: next, events, needsBuyDecision: false, passedGo: false };
          }
        } else {
          next.phase = 'action';
          next.lastEvent = {
            kind: 'alert',
            title: 'Đang ở Nhà Tù',
            text: `Không ra đôi (${p.jailTurns}/${MAX_JAIL_TURNS}).`
          };
          events.push(next.lastEvent.text);
          return { state: next, events, needsBuyDecision: false, passedGo: false };
        }
      }
    } else if (next.lastDice.isDouble) {
      next.doublesCount += 1;
      if (next.doublesCount >= 3) {
        sendToJail(next, playerIdx, events);
        next.phase = 'action';
        next.lastEvent = {
          kind: 'alert',
          title: '3 lần đôi liên tiếp!',
          text: `${p.name} bị phạt vào Nhà Tù.`
        };
        return { state: next, events, needsBuyDecision: false, passedGo: false };
      }
      next.bonusRoll = true;
      events.push(`Đôi ${d.d1}! Được tung thêm!`);
    } else {
      next.doublesCount = 0;
    }

    const oldPos = p.pos;
    const rawNew = oldPos + next.lastDice.sum;
    if (rawNew >= TILES.length) {
      passedGo = true;
      p.cash += PASS_GO_BONUS;
      events.push(`Qua Xuất Phát +${PASS_GO_BONUS}`);
    }
    p.pos = rawNew % TILES.length;

    const landed = resolveLanding(next, playerIdx, events, rng, 0);
    if (next.phase !== 'over' && !landed.needsBuyDecision) {
      next.phase = p.bankrupt ? 'action' : (next.bonusRoll ? 'roll' : 'action');
      if (next.bonusRoll && !p.bankrupt && events.length > 0) {
        next.lastEvent = {
          ...next.lastEvent,
          text: `${next.lastEvent.text} (Được tung thêm!)`
        };
      }
    }

    return { state: next, events, needsBuyDecision: landed.needsBuyDecision, passedGo };
  }

  function buyProperty(state, playerIdx) {
    const next = cloneState(state);
    if (next.phase !== 'buy' || next.turnIdx !== playerIdx || next.pendingTileIdx === null) {
      return next;
    }
    const def = getTile(next.pendingTileIdx);
    const ts = next.tiles[def.idx];
    const p = next.players[playerIdx];
    if (ts.owner !== null || p.cash < def.price) {
      next.pendingTileIdx = null;
      next.phase = next.bonusRoll ? 'roll' : 'action';
      return next;
    }
    p.cash -= def.price;
    ts.owner = playerIdx;
    ts.mortgaged = false;
    next.pendingTileIdx = null;
    next.phase = next.bonusRoll && !p.inJail ? 'roll' : 'action';
    const hasSet = def.group && ownsColorGroup(next, playerIdx, def.group);
    next.lastEvent = {
      kind: 'chest',
      title: `Đã mua ${def.name}!`,
      text: hasSet
        ? `${p.name} gom đủ bộ ${COLOR_GROUPS[def.group].name}! Có thể xây nhà.`
        : `${p.name} chi ${def.price} sở hữu ${def.name}.`
    };
    return next;
  }

  function declineBuy(state, playerIdx) {
    const next = cloneState(state);
    if (next.phase !== 'buy' || next.turnIdx !== playerIdx) return next;
    const def = getTile(next.pendingTileIdx);
    next.pendingTileIdx = null;
    next.phase = next.bonusRoll ? 'roll' : 'action';
    next.lastEvent = {
      kind: 'info',
      title: 'Bỏ qua',
      text: `${next.players[playerIdx].name} không mua ${def.name}.`
    };
    return next;
  }

  function buildHouse(state, playerIdx, tileIdx) {
    const next = cloneState(state);
    if (!canBuildHouse(next, playerIdx, tileIdx)) return next;
    const def = getTile(tileIdx);
    const ts = next.tiles[def.idx];
    const p = next.players[playerIdx];
    p.cash -= def.houseCost;
    ts.houses += 1;
    const label = ts.houses >= MAX_HOUSES ? 'Khách sạn' : `nhà thứ ${ts.houses}`;
    next.lastEvent = {
      kind: 'chest',
      title: `Nâng cấp ${def.name}`,
      text: `${p.name} xây ${label} (-${def.houseCost}).`
    };
    return next;
  }

  function sellHouse(state, playerIdx, tileIdx) {
    const next = cloneState(state);
    if (!canSellHouse(next, playerIdx, tileIdx)) return next;
    const def = getTile(tileIdx);
    const refund = Math.floor(def.houseCost / 2);
    next.tiles[def.idx].houses -= 1;
    next.players[playerIdx].cash += refund;
    next.lastEvent = {
      kind: 'info',
      title: `Bán nhà tại ${def.name}`,
      text: `${next.players[playerIdx].name} nhận +${refund}.`
    };
    return next;
  }

  function mortgageProperty(state, playerIdx, tileIdx) {
    const next = cloneState(state);
    if (!canMortgage(next, playerIdx, tileIdx)) return next;
    const def = getTile(tileIdx);
    const val = Math.floor(def.price / 2);
    next.tiles[def.idx].mortgaged = true;
    next.players[playerIdx].cash += val;
    next.lastEvent = {
      kind: 'info',
      title: `Thế chấp ${def.name}`,
      text: `${next.players[playerIdx].name} vay +${val}.`
    };
    return next;
  }

  function unmortgageProperty(state, playerIdx, tileIdx) {
    const next = cloneState(state);
    if (!canUnmortgage(next, playerIdx, tileIdx)) return next;
    const def = getTile(tileIdx);
    const cost = Math.ceil(def.price * 0.55);
    next.tiles[def.idx].mortgaged = false;
    next.players[playerIdx].cash -= cost;
    next.lastEvent = {
      kind: 'chest',
      title: `Chuộc ${def.name}`,
      text: `${next.players[playerIdx].name} trả ${cost} để giải chấp.`
    };
    return next;
  }

  function payBail(state, playerIdx) {
    const next = cloneState(state);
    const p = next.players[playerIdx];
    if (!p || !p.inJail || next.turnIdx !== playerIdx || next.phase !== 'roll') return next;
    if (p.cash < BAIL_COST) return next;
    p.cash -= BAIL_COST;
    next.parkingPot += BAIL_COST;
    p.inJail = false;
    p.jailTurns = 0;
    next.lastEvent = {
      kind: 'info',
      title: 'Đã nộp bảo lãnh',
      text: `${p.name} trả ${BAIL_COST}, tung xúc xắc tiếp!`
    };
    return next;
  }

  function getRankings(state) {
    return state.players
      .map((p) => ({
        idx: p.idx,
        name: p.name,
        color: p.color,
        bankrupt: p.bankrupt,
        cash: p.cash,
        netWorth: calcNetWorth(state, p.idx)
      }))
      .sort((a, b) => {
        if (a.bankrupt !== b.bankrupt) return a.bankrupt ? 1 : -1;
        return b.netWorth - a.netWorth;
      });
  }

  function checkEndState(next) {
    const alive = next.players.filter((p) => !p.bankrupt);
    if (alive.length <= 1) {
      next.phase = 'over';
      next.winnerIdx = alive.length === 1 ? alive[0].idx : 0;
      next.gameOverReason = 'bankruptcy';
      return true;
    }
    if (next.config.maxRounds > 0 && next.round > next.config.maxRounds) {
      const ranks = getRankings(next);
      next.phase = 'over';
      next.winnerIdx = ranks[0].idx;
      next.gameOverReason = 'rounds';
      return true;
    }
    return false;
  }

  function endTurn(state) {
    const next = cloneState(state);
    if (next.phase === 'over') return next;
    if (checkEndState(next)) return next;

    const total = next.players.length;
    let cursor = next.turnIdx;
    let wrapped = false;
    for (let step = 0; step < total; step += 1) {
      cursor = (cursor + 1) % total;
      if (cursor === 0) wrapped = true;
      if (!next.players[cursor].bankrupt) break;
    }

    if (wrapped) {
      next.round += 1;
      if (checkEndState(next)) return next;
    }

    next.turnIdx = cursor;
    next.doublesCount = 0;
    next.bonusRoll = false;
    next.pendingTileIdx = null;
    next.phase = 'roll';
    next.turnSeq = (next.turnSeq || 0) + 1;
    const p = next.players[cursor];
    next.lastEvent = {
      kind: 'info',
      title: `Lượt của ${p.name}`,
      text: p.inJail ? 'Đang ở Nhà Tù — tung đôi hoặc nộp 50.' : 'Nhấn Tung xúc xắc để di chuyển.'
    };
    return next;
  }

  function getAiAction(state, playerIdx) {
    const p = state.players[playerIdx];
    if (!p || p.bankrupt || state.phase === 'over' || state.turnIdx !== playerIdx) {
      return { type: 'end' };
    }

    if (state.phase === 'buy' && state.pendingTileIdx !== null) {
      const def = getTile(state.pendingTileIdx);
      const completesSet = def.group && COLOR_GROUPS[def.group].tiles.some(
        (tid) => tid !== def.idx && state.tiles[tid].owner === playerIdx
      );
      const reserve = completesSet ? 40 : 120;
      if (p.cash >= def.price + reserve || (def.price <= 160 && p.cash >= def.price + 20) || completesSet) {
        return { type: 'buy' };
      }
      return { type: 'decline' };
    }

    if (state.phase === 'roll') {
      if (p.inJail) {
        const earlyGame = state.round <= 8;
        const unownedLeft = TILES.some((d) => (d.type === 'property' || d.type === 'station') && state.tiles[d.idx].owner === null);
        if (earlyGame && unownedLeft && p.cash >= BAIL_COST + 160) {
          return { type: 'payBail' };
        }
      }
      return { type: 'roll' };
    }

    // Build houses opportunistically if buffer stays healthy
    const buildables = getBuildableTiles(state, playerIdx);
    if (buildables.length > 0) {
      const ranked = buildables
        .map((tid) => ({ tid, def: TILES[tid] }))
        .filter((x) => p.cash - x.def.houseCost >= 160)
        .sort((a, b) => b.def.price - a.def.price);
      if (ranked.length > 0) {
        return { type: 'build', tileIdx: ranked[0].tid };
      }
    }

    return { type: 'end' };
  }

  function getStatus(state) {
    const rankings = getRankings(state);
    const activePlayers = state.players.filter((p) => !p.bankrupt);
    const cur = state.players[state.turnIdx];
    const gameOver = state.phase === 'over';
    const winner = gameOver && state.winnerIdx !== null ? state.players[state.winnerIdx] : null;
    const message = gameOver && winner
      ? `${winner.name} chiến thắng (${calcNetWorth(state, winner.idx)}đ)!`
      : (cur ? `Vòng ${Math.min(state.round, state.config.maxRounds || state.round)} · Lượt ${cur.name}` : '');
    return {
      gameOver,
      winnerIdx: state.winnerIdx,
      rankings,
      activePlayers,
      message
    };
  }

  return {
    TILES,
    CHANCE_CARDS,
    CHEST_CARDS,
    COLOR_GROUPS,
    STARTING_CASH,
    PASS_GO_BONUS,
    BAIL_COST,
    MAX_HOUSES,
    createInitialState,
    cloneState,
    rollDice,
    getTile,
    ownsColorGroup,
    calcRent,
    calcNetWorth,
    canBuildHouse,
    getBuildableTiles,
    canSellHouse,
    canMortgage,
    canUnmortgage,
    moveAndResolve,
    buyProperty,
    declineBuy,
    buildHouse,
    sellHouse,
    mortgageProperty,
    unmortgageProperty,
    payBail,
    endTurn,
    getAiAction,
    getStatus
  };
})();

export const monopolyGame = (() => {
  const PERSONA_IDS = ['scholar', 'heroine', 'detective', 'master', 'traveler', 'tea_master'];
  const PIP_MAP = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  };

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function renderDieHtml(val, rolling) {
    const face = Math.min(6, Math.max(1, Number(val) || 1));
    const active = PIP_MAP[face] || PIP_MAP[1];
    const redClass = face === 1 || face === 4 ? ' is-red' : '';
    let cells = '';
    for (let i = 0; i < 9; i += 1) {
      cells += active.includes(i) ? `<span class="mono-pip${redClass}"></span>` : '<span></span>';
    }
    return `<div class="mono-die${rolling ? ' is-rolling' : ''}" aria-label="Xúc xắc ${face}">${cells}</div>`;
  }

  function renderCenterOrnamentSvg() {
    return `<svg viewBox="0 0 180 180" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="90" cy="96" r="68" fill="#FFF7E6" stroke="#1E1510" stroke-width="4.5"/>
      <circle cx="90" cy="96" r="56" fill="#FDECC2" stroke="#8B6334" stroke-width="2.2" stroke-dasharray="6 5"/>
      <circle cx="90" cy="40" r="4.5" fill="#DF2A22" stroke="#1E1510" stroke-width="1.3"/>
      <circle cx="132" cy="56" r="4.2" fill="#1F9D55" stroke="#1E1510" stroke-width="1.3"/>
      <circle cx="146" cy="98" r="4.5" fill="#F4B41A" stroke="#1E1510" stroke-width="1.3"/>
      <circle cx="128" cy="138" r="4.2" fill="#E04068" stroke="#1E1510" stroke-width="1.3"/>
      <circle cx="52" cy="138" r="4.2" fill="#1D6FE0" stroke="#1E1510" stroke-width="1.3"/>
      <circle cx="34" cy="98" r="4.5" fill="#F27A21" stroke="#1E1510" stroke-width="1.3"/>
      <circle cx="48" cy="56" r="4.2" fill="#F4B41A" stroke="#1E1510" stroke-width="1.3"/>
      <rect x="83" y="114" width="14" height="20" rx="3" fill="#8B5A2B" stroke="#1E1510" stroke-width="2"/>
      <path d="M90 66L122 118H58L90 66Z" fill="#178345" stroke="#1E1510" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M90 48L116 92H64L90 48Z" fill="#1F9D55" stroke="#1E1510" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M90 32L108 66H72L90 32Z" fill="#27B866" stroke="#1E1510" stroke-width="2.2" stroke-linejoin="round"/>
      <path d="M90 18L93.5 25.8L102 26.8L95.8 32.5L97.4 40.8L90 36.6L82.6 40.8L84.2 32.5L78 26.8L86.5 25.8L90 18Z" fill="#F4B41A" stroke="#1E1510" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="80" cy="60" r="3.5" fill="#DF2A22" stroke="#1E1510" stroke-width="1.2"/>
      <circle cx="101" cy="76" r="3.6" fill="#F4B41A" stroke="#1E1510" stroke-width="1.2"/>
      <circle cx="77" cy="90" r="3.6" fill="#1D6FE0" stroke="#1E1510" stroke-width="1.2"/>
      <circle cx="103" cy="106" r="3.8" fill="#E04068" stroke="#1E1510" stroke-width="1.2"/>
      <circle cx="88" cy="100" r="3.3" fill="#F4B41A" stroke="#1E1510" stroke-width="1.2"/>
      <rect x="57" y="118" width="19" height="16" rx="3.5" fill="#DF2A22" stroke="#1E1510" stroke-width="2"/>
      <rect x="65" y="118" width="3" height="16" fill="#F4B41A"/>
      <rect x="104" y="120" width="18" height="14" rx="3.5" fill="#1D6FE0" stroke="#1E1510" stroke-width="2"/>
      <rect x="111.5" y="120" width="3" height="14" fill="#FFF7E6"/>
      <rect x="78" y="124" width="16" height="12" rx="3" fill="#F4B41A" stroke="#1E1510" stroke-width="2"/>
      <rect x="84.5" y="124" width="3" height="12" fill="#DF2A22"/>
    </svg>`;
  }

  return {
    id: 'monopoly',
    name: 'Cờ Tỷ Phú',
    subtitle: 'Mua đất Việt Nam, xây khách sạn làm tỷ phú',
    category: 'family',
    categories: ['family', 'strategy'],
    playersLabel: '1–4 người',
    durationLabel: '15–30 phút',
    accentColor: '#F4B41A',
    iconSvg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="8" y="12" width="38" height="44" rx="7" fill="#1E1510"/>
      <rect x="8" y="9" width="38" height="44" rx="7" fill="#FFF7E6" stroke="#1E1510" stroke-width="2.6"/>
      <rect x="10.5" y="11.5" width="33" height="11" rx="3.5" fill="#1F9D55" stroke="#1E1510" stroke-width="2"/>
      <path d="M17 34.5l9.5-7.5L36 34.5v10.5H17V34.5Z" fill="#F4B41A" stroke="#1E1510" stroke-width="2.2" stroke-linejoin="round"/>
      <rect x="23.5" y="37.5" width="6" height="7.5" rx="1.2" fill="#FFF7E6" stroke="#1E1510" stroke-width="1.6"/>
      <rect x="33" y="33" width="23" height="23" rx="6" fill="#1E1510"/>
      <rect x="32" y="30" width="23" height="23" rx="6" fill="#DF2A22" stroke="#1E1510" stroke-width="2.5"/>
      <circle cx="38.5" cy="36.5" r="2.4" fill="#FFF7E6"/>
      <circle cx="48.5" cy="46.5" r="2.4" fill="#FFF7E6"/>
      <circle cx="43.5" cy="41.5" r="2.4" fill="#F4B41A"/>
    </svg>`,
    rulesHtml: `
      <h3>Mục tiêu</h3>
      <p>Mua các danh lam thắng cảnh Việt Nam, gom đủ bộ màu để xây nhà và khách sạn thu tiền thuê, trở thành tỷ phú cuối cùng hoặc có <strong>tổng tài sản</strong> cao nhất khi hết số vòng.</p>
      <h3>Diễn biến mỗi lượt</h3>
      <ul>
        <li><strong>Tung 2 xúc xắc</strong> để đi theo chiều kim đồng hồ quanh 24 ô. Qua <strong>Xuất Phát</strong> nhận <strong>+200</strong>.</li>
        <li>Tung ra <strong>đôi</strong> được thêm lượt; đôi 3 lần liên tiếp sẽ vào <strong>Nhà Tù</strong>.</li>
        <li>Gặp đất trống có thể <strong>Mua</strong> hoặc <strong>Bỏ qua</strong>. Dừng trên đất đối thủ tự động trả tiền thuê.</li>
        <li>Sở hữu <strong>đủ 2 ô cùng màu</strong> để được <strong>xây nhà</strong> (tối đa 4 cấp = Khách sạn) và thu tiền thuê gấp đôi khi chưa có nhà.</li>
        <li><strong>Bến Xe / Ga Tàu</strong>: có cả 2 bến sẽ tăng gấp đôi tiền thuê.</li>
        <li>Tiền thuế và tiền phạt gom vào quỹ <strong>Bãi Đỗ Xe</strong> — ai dừng vào sẽ hưởng trọn!</li>
      </ul>
      <h3>Chạm để xem sổ đỏ</h3>
      <p>Chạm trực tiếp vào bất kỳ ô đất nào để xem bảng giá thuê, xây nhà, bán nhà hoặc thế chấp/chuộc lại.</p>
    `,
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
          { value: '2', label: '2' },
          { value: '3', label: '3' },
          { value: '4', label: '4' }
        ]
      },
      {
        key: 'rounds',
        label: 'Thời lượng',
        type: 'segmented',
        defaultValue: '15',
        options: [
          { value: '15', label: '15 vòng' },
          { value: '25', label: '25 vòng' },
          { value: '0', label: 'Đến phá sản' }
        ]
      }
    ],

    mount(container, config, api, savedState) {
      let destroyed = false;
      const timers = new Set();
      let isRolling = false;
      let selectedTileIdx = null;
      let gameOverSent = false;
      let cardSeq = 0;
      let detachTossDrag = null;
      const tablePile = api?.fx?.cardStack?.createPile?.({ maxVisible: 20, cardWidth: 44, cardHeight: 58 }) || null;

      function clearTossDrag() {
        if (typeof detachTossDrag === 'function') {
          detachTossDrag();
          detachTossDrag = null;
        }
      }

      const normConfig = {
        mode: config?.mode === 'pvp' ? 'pvp' : 'ai',
        playerCount: Math.min(4, Math.max(2, Number(config?.playerCount) || 4)),
        rounds: config?.rounds === undefined ? 15 : Number(config.rounds),
        humanName: api?.currentUser?.displayName ? api.currentUser.displayName.slice(0, 12) : 'Bạn'
      };

      function initState(saved) {
        if (saved && Array.isArray(saved.players) && Array.isArray(saved.tiles) && saved.tiles.length === 24) {
          return MonopolyEngine.cloneState(saved);
        }
        return MonopolyEngine.createInitialState(normConfig);
      }

      let state = initState(savedState);

      function schedule(fn, delay) {
        if (destroyed) return null;
        const id = setTimeout(() => {
          timers.delete(id);
          if (!destroyed) fn();
        }, delay);
        timers.add(id);
        return id;
      }

      function clearTimers() {
        for (const id of timers) clearTimeout(id);
        timers.clear();
      }

      function persist() {
        if (state.phase === 'over') api.saveState(null);
        else api.saveState(state);
      }

      function isCurrentHuman() {
        const p = state.players[state.turnIdx];
        return Boolean(p && !p.bankrupt && p.isHuman && state.phase !== 'over');
      }

      function pushTableCard(cardSpec, rawDrop) {
        if (!tablePile || !cardSpec) return;
        cardSeq += 1;
        const spec = {
          id: cardSpec.id || `mono-${cardSeq}`,
          ...cardSpec
        };
        const drop = rawDrop ? { ...rawDrop } : { seed: cardSeq * 13 + (state.round || 1) * 7 };
        tablePile.push(spec, drop);
      }

      function buildDeedCardSpec(def, player, mode = 'buy') {
        if (!def) return null;
        const groupColor = def.group
          ? (MonopolyEngine.COLOR_GROUPS[def.group]?.color || '#DF2A22')
          : (def.type === 'station' ? '#1E1510' : '#1D6FE0');
        const isMortgage = mode === 'mortgage';
        return {
          label: def.name,
          sublabel: isMortgage ? 'Thế chấp' : 'Sổ Đỏ',
          icon: isMortgage ? '🏦' : (def.icon || '📜'),
          badge: isMortgage ? `+${Math.floor((def.price || 0) / 2)}` : `${def.price || ''}`,
          color: isMortgage ? '#9E2A2B' : groupColor,
          bg: isMortgage ? '#FFF0EE' : '#FFF7E6',
          kind: isMortgage ? 'mortgage' : 'deed',
          ownerName: player?.name || ''
        };
      }

      // Root DOM skeleton
      const root = document.createElement('div');
      root.className = 'mono-root';
      root.style.cssText = 'width:100%;height:100%;display:flex;flex-direction:column;align-items:center;gap:6px;min-height:0;';

      const playersStrip = document.createElement('div');
      playersStrip.className = 'mono-players-strip';
      playersStrip.style.setProperty('--mono-pcount', String(state.players.length));

      const boardWrap = document.createElement('div');
      boardWrap.className = 'mono-board-wrap';

      const boardEl = document.createElement('div');
      boardEl.className = 'mono-board';

      const tileEls = [];
      for (const def of MonopolyEngine.TILES) {
        const tEl = document.createElement('div');
        tEl.className = 'mono-tile';
        tEl.dataset.tileIdx = String(def.idx);
        tEl.style.gridRow = String(def.r + 1);
        tEl.style.gridColumn = String(def.c + 1);
        if (def.group) {
          tEl.style.setProperty('--tile-group', MonopolyEngine.COLOR_GROUPS[def.group].color);
        }
        if (def.type === 'go' || def.type === 'jail' || def.type === 'parking' || def.type === 'goto_jail') {
          tEl.classList.add('is-corner');
        }
        boardEl.appendChild(tEl);
        tileEls.push(tEl);
      }

      const courtyardEl = document.createElement('div');
      courtyardEl.className = 'mono-courtyard';
      boardEl.appendChild(courtyardEl);

      boardWrap.appendChild(boardEl);
      root.appendChild(playersStrip);
      root.appendChild(boardWrap);
      container.innerHTML = '';
      container.appendChild(root);

      function renderHud() {
        const status = MonopolyEngine.getStatus(state);
        const cur = state.players[state.turnIdx];
        const leader = status.rankings.find((r) => r.idx !== state.turnIdx) || status.rankings[0];
        const maxR = state.config.maxRounds;
        const roundStr = maxR > 0 ? `${Math.min(state.round, maxR)}/${maxR}` : `${state.round}`;

        api.updateHud({
          topPlayer: leader ? {
            name: leader.name,
            avatar: state.players[leader.idx]?.avatar || '?',
            color: leader.color,
            score: `${leader.netWorth}`,
            active: leader.idx === state.turnIdx,
            thinking: leader.idx === state.turnIdx && !state.players[leader.idx].isHuman && state.phase !== 'over',
            capturedHtml: leader.bankrupt ? 'Phá sản' : `Tiền ${leader.cash}đ`
          } : null,
          bottomPlayer: cur ? {
            name: cur.name,
            avatar: cur.avatar,
            color: cur.color,
            score: `${MonopolyEngine.calcNetWorth(state, cur.idx)}`,
            active: state.phase !== 'over',
            thinking: !cur.isHuman && state.phase !== 'over',
            capturedHtml: cur.inJail ? `Nhà tù (${cur.jailTurns}/3) · ${cur.cash}đ` : `Tiền ${cur.cash}đ · Vòng ${roundStr}`
          } : null,
          statusText: status.message,
          canUndo: false,
          canHint: isCurrentHuman() && state.phase === 'buy',
          canFlip: false
        });

        api.fx?.updateTableSeats?.({
          playerCount: state.players.length,
          mySeatIndex: 0,
          seats: state.players.map((p, idx) => {
            const propCount = state.tiles.filter((t) => t.owner === p.idx).length;
            return {
              id: `p${p.idx}`,
              name: p.name,
              personaId: PERSONA_IDS[idx % PERSONA_IDS.length],
              color: p.color,
              active: p.idx === state.turnIdx && state.phase !== 'over',
              alive: !p.bankrupt,
              thinking: p.idx === state.turnIdx && !p.isHuman && state.phase !== 'over',
              stash: `💵 ${p.cash}đ · 🏠 ${propCount}`,
              badge: p.bankrupt ? 'Phá sản' : (p.inJail ? 'Tù' : '')
            };
          })
        });
      }

      function renderPlayersStrip() {
        playersStrip.style.setProperty('--mono-pcount', String(state.players.length));
        playersStrip.innerHTML = state.players.map((p) => {
          const isAct = p.idx === state.turnIdx && state.phase !== 'over';
          const cls = `mono-pchip${isAct ? ' is-active' : ''}${p.bankrupt ? ' is-bankrupt' : ''}`;
          const tag = p.bankrupt
            ? '<span class="mono-ptag">×</span>'
            : (p.inJail ? '<span class="mono-ptag is-jail">Tù</span>' : `<span class="mono-ptag">${MonopolyEngine.calcNetWorth(state, p.idx)}</span>`);
          return `
            <div class="${cls}" style="--mono-pcolor:${p.color}">
              <div class="mono-pchip-top">
                <span class="mono-pdot"></span>
                <span class="mono-pname">${esc(p.name)}</span>
              </div>
              <div class="mono-pchip-bot">
                <span class="mono-pcash">${p.cash}</span>
                ${tag}
              </div>
            </div>
          `;
        }).join('');
      }

      function renderTiles() {
        const buildableSet = new Set(isCurrentHuman() ? MonopolyEngine.getBuildableTiles(state, state.turnIdx) : []);
        const tokensByTile = new Map();
        for (const p of state.players) {
          if (p.bankrupt) continue;
          if (!tokensByTile.has(p.pos)) tokensByTile.set(p.pos, []);
          tokensByTile.get(p.pos).push(p);
        }

        for (let i = 0; i < MonopolyEngine.TILES.length; i += 1) {
          const def = MonopolyEngine.TILES[i];
          const ts = state.tiles[i];
          const el = tileEls[i];
          el.classList.toggle('is-selected', selectedTileIdx === i);
          el.classList.toggle('is-buildable', buildableSet.has(i));
          el.classList.toggle('is-mortgaged', Boolean(ts.mortgaged));

          const tokens = tokensByTile.get(i) || [];
          const tokensHtml = tokens.length > 0
            ? `<div class="mono-tokens">${tokens.map((p) => {
              const isActive = p.idx === state.turnIdx;
              const pawnSvg = api?.fx?.models?.renderPawn3D?.(p.color, p.short, isActive);
              if (pawnSvg) {
                return `<span class="mono-token-3d${isActive ? ' is-active' : ''}" title="${esc(p.name)}">${pawnSvg}</span>`;
              }
              return `<span class="mono-token${isActive ? ' is-active' : ''}" style="--mono-pcolor:${p.color}">${esc(p.short)}</span>`;
            }).join('')}</div>`
            : '';

          let inner = '';
          if (def.type === 'property') {
            let housesHtml = '';
            if (ts.houses >= MonopolyEngine.MAX_HOUSES) {
              const hotelSvg = api?.fx?.models?.renderMonopolyHotel3D?.('#DF2A22');
              housesHtml = hotelSvg
                ? `<span class="mono-hotel-3d" title="Khách sạn">${hotelSvg}</span>`
                : '<span class="mono-hotel-pill">KS</span>';
            } else if (ts.houses > 0) {
              const houseSvg = api?.fx?.models?.renderMonopolyHouse3D?.('#1F9D55');
              housesHtml = houseSvg
                ? `<span class="mono-house-3d" title="Nhà">${houseSvg}</span>`.repeat(ts.houses)
                : '<span class="mono-house-dot"></span>'.repeat(ts.houses);
            }
            const ownerColor = ts.owner !== null ? state.players[ts.owner].color : 'transparent';
            const subText = ts.owner !== null ? `Thu ${MonopolyEngine.calcRent(state, i)}` : `${def.price}`;
            inner = `
              <div class="mono-tile-band">${housesHtml}</div>
              <div class="mono-tile-name">${esc(def.name)}</div>
              <div class="mono-tile-price">${esc(subText)}</div>
              <div class="mono-owner-bar" style="--owner-color:${ownerColor}"></div>
            `;
          } else if (def.type === 'station') {
            const ownerColor = ts.owner !== null ? state.players[ts.owner].color : 'transparent';
            const subText = ts.owner !== null ? `Thu ${MonopolyEngine.calcRent(state, i)}` : `${def.price}`;
            inner = `
              <div class="mono-tile-icon">${def.icon}</div>
              <div class="mono-tile-name">${esc(def.name)}</div>
              <div class="mono-tile-price">${esc(subText)}</div>
              <div class="mono-owner-bar" style="--owner-color:${ownerColor}"></div>
            `;
          } else {
            const sub = def.type === 'tax' ? `-${def.amount}` : (def.type === 'go' ? '+200' : '');
            inner = `
              <div class="mono-tile-icon">${def.icon || ''}</div>
              <div class="mono-tile-name">${esc(def.name)}</div>
              ${sub ? `<div class="mono-tile-price">${sub}</div>` : ''}
            `;
          }

          el.innerHTML = inner + tokensHtml;
        }
      }

      function renderDeedOverlay() {
        if (selectedTileIdx === null) return '';
        const def = MonopolyEngine.getTile(selectedTileIdx);
        const ts = state.tiles[def.idx];
        const owner = ts.owner !== null ? state.players[ts.owner] : null;
        const canAct = isCurrentHuman() && ts.owner === state.turnIdx;
        const headerColor = def.group
          ? MonopolyEngine.COLOR_GROUPS[def.group].color
          : (def.type === 'station' ? '#1E1510' : '#1D6FE0');

        let bodyHtml = '';
        if (def.type === 'property') {
          const hasSet = ts.owner !== null && MonopolyEngine.ownsColorGroup(state, ts.owner, def.group);
          const rows = [
            { label: 'Đất trống', val: def.rent[0], active: ts.houses === 0 && !hasSet },
            { label: 'Đủ bộ (×2)', val: def.rent[0] * 2, active: ts.houses === 0 && hasSet },
            { label: '1 nhà', val: def.rent[1], active: ts.houses === 1 },
            { label: '2 nhà', val: def.rent[2], active: ts.houses === 2 },
            { label: '3 nhà', val: def.rent[3], active: ts.houses === 3 },
            { label: 'Khách sạn', val: def.rent[4], active: ts.houses >= 4 }
          ];
          bodyHtml = `
            <div class="mono-deed-meta">
              <span>Giá: <strong>${def.price}</strong></span>
              <span>Xây: <strong>${def.houseCost}</strong></span>
            </div>
            <table class="mono-deed-rents">
              ${rows.map((r) => `<tr class="${r.active ? 'is-current' : ''}"><td>${r.label}</td><td>${r.val}</td></tr>`).join('')}
            </table>
          `;
        } else if (def.type === 'station') {
          bodyHtml = `
            <div class="mono-deed-meta">
              <span>Giá: <strong>${def.price}</strong></span>
              <span>Thế chấp: <strong>${Math.floor(def.price / 2)}</strong></span>
            </div>
            <table class="mono-deed-rents">
              <tr><td>1 bến</td><td>${def.rent[0]}</td></tr>
              <tr><td>Cả 2 bến</td><td>${def.rent[1]}</td></tr>
            </table>
          `;
        } else {
          const desc = def.type === 'go'
            ? 'Đi qua nhận +200.'
            : def.type === 'parking'
              ? `Nhận toàn bộ quỹ đỗ xe (hiện có ${state.parkingPot}).`
              : def.type === 'tax'
                ? `Nộp ${def.amount} vào quỹ đỗ xe.`
                : def.type === 'jail'
                  ? 'Thăm bạn hoặc chờ ra tù (bảo lãnh 50).'
                  : def.type === 'goto_jail'
                    ? 'Di chuyển thẳng về Nhà Tù.'
                    : 'Rút 1 lá bài sự kiện ngẫu nhiên.';
          bodyHtml = `<div style="font-size:0.68rem;color:var(--text-secondary);text-align:center;padding:6px 2px;">${esc(desc)}</div>`;
        }

        const ownerLine = (def.type === 'property' || def.type === 'station')
          ? `<div class="mono-deed-meta"><span>Chủ sở hữu</span><strong class="mono-deed-owner">${owner ? `<span class="mono-owner-dot" style="background:${owner.color}"></span>${esc(owner.name)}` : 'Trống'}${ts.mortgaged ? ' (Thế chấp)' : ''}</strong></div>`
          : '';

        const btns = [];
        if (canAct && MonopolyEngine.canBuildHouse(state, state.turnIdx, def.idx)) {
          btns.push(`<button type="button" class="mono-btn mono-btn-jade" data-act="build" data-tid="${def.idx}">Xây (${def.houseCost})</button>`);
        }
        if (canAct && MonopolyEngine.canSellHouse(state, state.turnIdx, def.idx)) {
          btns.push(`<button type="button" class="mono-btn" data-act="sell" data-tid="${def.idx}">Bán (+${Math.floor(def.houseCost / 2)})</button>`);
        }
        if (canAct && MonopolyEngine.canMortgage(state, state.turnIdx, def.idx)) {
          btns.push(`<button type="button" class="mono-btn mono-btn-danger" data-act="mortgage" data-tid="${def.idx}">TC (+${Math.floor(def.price / 2)})</button>`);
        }
        if (canAct && MonopolyEngine.canUnmortgage(state, state.turnIdx, def.idx)) {
          btns.push(`<button type="button" class="mono-btn mono-btn-brass" data-act="unmortgage" data-tid="${def.idx}">Chuộc (${Math.ceil(def.price * 0.55)})</button>`);
        }

        return `
          <div class="mono-deed-overlay" data-act="close-deed">
            <div class="mono-deed-card" style="--tile-group:${headerColor}">
              <div class="mono-deed-head">
                <span>${esc(def.name)}</span>
                <button type="button" class="mono-deed-close" data-act="close-deed" aria-label="Đóng">×</button>
              </div>
              ${ownerLine}
              ${bodyHtml}
              ${btns.length ? `<div class="mono-deed-actions">${btns.join('')}</div>` : ''}
            </div>
          </div>
        `;
      }

      function renderCourtyard() {
        clearTossDrag();
        const cur = state.players[state.turnIdx];
        const maxR = state.config.maxRounds;
        const roundPillPrefix = maxR > 0 ? `VÒNG ${Math.min(state.round, maxR)}/${maxR}` : `VÒNG ${state.round}`;
        const hasDiceRoll = Boolean(state.lastDice && Number.isFinite(state.lastDice.d1) && Number.isFinite(state.lastDice.d2));
        const darkPillText = (isRolling || !hasDiceRoll)
          ? `${roundPillPrefix} · CHỜ TUNG`
          : `${roundPillPrefix} · ${state.lastDice.d1} + ${state.lastDice.d2} = ${state.lastDice.sum}`;
        const potBadge = state.parkingPot > 0 ? `<span class="mono-pot-pill">🅿 ${state.parkingPot}</span>` : '';
        const d = state.lastDice || { d1: 1, d2: 1, sum: 2 };
        const ev = state.lastEvent || { kind: 'info', title: '', text: '' };
        const evCls = ev.kind === 'chance' ? ' is-chance' : (ev.kind === 'chest' ? ' is-chest' : '');

        const humanTurn = isCurrentHuman() && !isRolling;
        const buildables = humanTurn ? MonopolyEngine.getBuildableTiles(state, state.turnIdx) : [];
        const canAttachDrag = Boolean(api?.fx?.cardStack?.attachDraggableCard);
        const cashSvg = api?.fx?.models?.renderCashStack3D?.(cur.cash) || '';
        const cashStackHtml = cashSvg ? `<span class="mono-cash-3d" aria-hidden="true">${cashSvg}</span>` : '';

        let tossMeta = null;
        let actionsHtml = '';
        if (state.phase === 'over') {
          actionsHtml = '<button type="button" class="mono-btn mono-btn-jade" data-act="restart">Chơi lại</button>';
        } else if (!humanTurn) {
          actionsHtml = `<span class="mono-wait-text">${isRolling ? 'Đang tung...' : `${esc(cur.name)} đang suy nghĩ...`}</span>`;
        } else if (state.phase === 'roll') {
          if (cur.inJail && cur.cash >= MonopolyEngine.BAIL_COST) {
            actionsHtml += `<button type="button" class="mono-btn mono-btn-brass" data-act="bail">Nộp ${MonopolyEngine.BAIL_COST}</button>`;
          }
          actionsHtml += '<button type="button" class="mono-btn mono-btn-primary" data-act="roll">Tung xúc xắc</button>';
          if (buildables.length > 0) {
            actionsHtml += `<button type="button" class="mono-btn mono-btn-jade" data-act="quick-build">Xây (${buildables.length})</button>`;
          }
          if (canAttachDrag) {
            tossMeta = { phase: 'roll', label: 'Quăng', icon: '🎲', color: '#DF2A22', bg: '#FFF4E6' };
            actionsHtml += `<span class="mono-toss-card" style="--toss-color:${tossMeta.color}" title="Kéo lên bàn để quăng" role="button" tabindex="0">🎲 Quăng</span>`;
          }
        } else if (state.phase === 'buy' && state.pendingTileIdx !== null) {
          const def = MonopolyEngine.getTile(state.pendingTileIdx);
          actionsHtml += `<button type="button" class="mono-btn mono-btn-jade" data-act="buy">Mua (${def.price})</button>`;
          actionsHtml += '<button type="button" class="mono-btn" data-act="decline">Bỏ qua</button>';
          if (canAttachDrag) {
            const gCol = def.group
              ? (MonopolyEngine.COLOR_GROUPS[def.group]?.color || '#1F9D55')
              : '#1E1510';
            tossMeta = { phase: 'buy', label: 'Quăng mua', icon: '📜', color: gCol, bg: '#FFF7E6', def };
            actionsHtml += `<span class="mono-toss-card" style="--toss-color:${tossMeta.color}" title="Kéo lên bàn để mua" role="button" tabindex="0">📜 Quăng mua</span>`;
          }
        } else {
          if (buildables.length > 0) {
            actionsHtml += `<button type="button" class="mono-btn mono-btn-jade" data-act="quick-build">Xây (${buildables.length})</button>`;
          }
          actionsHtml += '<button type="button" class="mono-btn mono-btn-primary" data-act="end">Xong lượt</button>';
          if (canAttachDrag) {
            tossMeta = { phase: 'action', label: 'Quăng xong', icon: '💵', color: '#1F9D55', bg: '#E8F9EE' };
            actionsHtml += `<span class="mono-toss-card" style="--toss-color:${tossMeta.color}" title="Kéo lên bàn để xong lượt" role="button" tabindex="0">💵 Quăng xong</span>`;
          }
        }

        courtyardEl.innerHTML = `
          <div class="mono-center-ornament" aria-hidden="true">${renderCenterOrnamentSvg()}</div>
          <div class="mono-stack-surface cs3d-surface" aria-hidden="true"></div>
          <div class="mono-court-head">
            <span class="mono-brand">Cờ Tỷ Phú</span>
            <div class="mono-badges">${potBadge}</div>
          </div>
          <div class="mono-pill-row">
            <span class="mono-dark-pill">${darkPillText}</span>
          </div>
          <div class="mono-dice-row">
            ${renderDieHtml(d.d1, isRolling)}
            ${renderDieHtml(d.d2, isRolling)}
            <span class="mono-dice-sum">${d.sum}</span>
          </div>
          <div class="mono-event-box${evCls}">
            <div class="mono-event-title">${esc(ev.title)}</div>
            <div class="mono-event-text">${esc(ev.text)}</div>
          </div>
          <div class="mono-turn-cash">
            <span>Lượt: <strong class="mono-turn-player" style="--mono-pcolor:${cur.color}"><span class="mono-pdot"></span>${esc(cur.name)}</strong></span>
            <span>·</span>
            <span class="mono-cash-wrap">${cashStackHtml}<span>Tiền: <strong>${cur.cash}</strong></span></span>
          </div>
          <div class="mono-actions">${actionsHtml}</div>
          ${renderDeedOverlay()}
        `;

        const stackEl = courtyardEl.querySelector('.mono-stack-surface');
        tablePile?.renderInto?.(stackEl);

        if (tossMeta && canAttachDrag) {
          const tossEl = courtyardEl.querySelector('.mono-toss-card');
          if (tossEl) {
            const cardSpec = tossMeta.phase === 'buy'
              ? buildDeedCardSpec(tossMeta.def, cur, 'buy')
              : {
                label: tossMeta.phase === 'roll' ? 'Lượt tung' : 'Xong lượt',
                sublabel: cur.name,
                icon: tossMeta.icon,
                color: cur.color || tossMeta.color,
                bg: tossMeta.bg,
                kind: tossMeta.phase === 'roll' ? 'roll' : 'turn',
                ownerName: cur.name
              };
            detachTossDrag = api.fx.cardStack.attachDraggableCard(tossEl, {
              getDropZoneEl: () => courtyardEl,
              canDrag: () => !destroyed && isCurrentHuman() && !isRolling && state.phase === tossMeta.phase,
              cardSpec,
              onDrop: (drop) => {
                if (destroyed || !isCurrentHuman() || isRolling || state.phase !== tossMeta.phase) return;
                if (tossMeta.phase === 'roll') {
                  selectedTileIdx = null;
                  const actor = state.players[state.turnIdx];
                  pushTableCard({
                    label: 'Lượt tung',
                    sublabel: actor?.name || '',
                    icon: '🎲',
                    color: actor?.color || '#DF2A22',
                    bg: '#FFF4E6',
                    kind: 'roll',
                    ownerName: actor?.name || ''
                  }, drop);
                  performRoll(state.turnIdx);
                } else if (tossMeta.phase === 'buy') {
                  const def = state.pendingTileIdx !== null ? MonopolyEngine.getTile(state.pendingTileIdx) : null;
                  const actor = state.players[state.turnIdx];
                  const prevOwner = def ? state.tiles[def.idx].owner : null;
                  const deedSpec = buildDeedCardSpec(def, actor, 'buy');
                  state = MonopolyEngine.buyProperty(state, state.turnIdx);
                  if (def && prevOwner === null && state.tiles[def.idx].owner === actor.idx && deedSpec) {
                    pushTableCard(deedSpec, drop);
                  }
                  api.playSound('capture');
                  persist();
                  renderAll();
                  if (state.phase === 'over') maybeFinishGame();
                  else if (!isCurrentHuman()) schedule(runAiStep, 500);
                } else {
                  selectedTileIdx = null;
                  const actor = state.players[state.turnIdx];
                  pushTableCard({
                    label: 'Xong lượt',
                    sublabel: actor?.name || '',
                    icon: '💵',
                    color: actor?.color || '#1F9D55',
                    bg: '#E8F9EE',
                    kind: 'turn',
                    ownerName: actor?.name || ''
                  }, drop);
                  state = MonopolyEngine.endTurn(state);
                  api.playSound('woodTap');
                  persist();
                  renderAll();
                  if (state.phase === 'over') maybeFinishGame();
                  else if (!isCurrentHuman()) schedule(runAiStep, 520);
                }
              }
            }) || null;
          }
        }
      }

      function renderAll() {
        renderPlayersStrip();
        renderTiles();
        renderCourtyard();
        renderHud();
      }

      function maybeFinishGame() {
        if (state.phase !== 'over' || gameOverSent) return;
        gameOverSent = true;
        persist();
        api.playSound('win');
        const status = MonopolyEngine.getStatus(state);
        const winner = state.players[status.winnerIdx];
        const humanIdx = 0;
        let result = 'win';
        if (state.config.mode === 'ai') {
          result = status.winnerIdx === humanIdx ? 'win' : 'loss';
        }
        const summary = status.rankings
          .map((r, i) => `${i + 1}. ${r.name}: ${r.bankrupt ? 'Phá sản' : `${r.netWorth}đ`}`)
          .join(' · ');
        api.onGameOver({
          result,
          title: state.config.mode === 'ai'
            ? (result === 'win' ? 'Bạn trở thành Tỷ Phú!' : `${winner.name} chiến thắng!`)
            : `${winner.name} chiến thắng!`,
          subtitle: state.gameOverReason === 'bankruptcy' ? 'Tất cả đối thủ đã phá sản' : `Kết thúc sau ${state.config.maxRounds} vòng`,
          summary
        });
      }

      function performRoll(actorIdx) {
        if (isRolling || state.phase !== 'roll' || state.turnIdx !== actorIdx) return;
        isRolling = true;
        const dice = MonopolyEngine.rollDice();
        api.fx?.rollDice?.([dice.d1, dice.d2], { theme: 'ivory', fromSeatIndex: actorIdx });
        api.playSound('diceRoll');
        api.vibrate(14);
        renderCourtyard();

        schedule(() => {
          const res = MonopolyEngine.moveAndResolve(state, actorIdx, dice);
          state = res.state;
          isRolling = false;
          const actorName = state.players[actorIdx]?.name || '';
          const evList = res.events || [];

          if (res.passedGo || evList.some((evStr) => evStr.startsWith('Qua Xuất Phát'))) {
            pushTableCard({
              label: '+200',
              sublabel: 'Xuất Phát',
              icon: '💵',
              badge: '+200',
              color: '#1F9D55',
              bg: '#E8F9EE',
              kind: 'cash',
              ownerName: actorName
            });
          }

          const cardEvent = evList.find((evStr) => evStr.startsWith('Cơ Hội: ') || evStr.startsWith('Khí Vận: '));
          if (cardEvent) {
            const isChance = cardEvent.startsWith('Cơ Hội: ');
            const cardTitle = cardEvent.slice(cardEvent.indexOf(': ') + 2);
            pushTableCard({
              label: isChance ? 'Cơ Hội' : 'Khí Vận',
              sublabel: cardTitle.slice(0, 22),
              icon: isChance ? '❓' : '🎁',
              color: isChance ? '#F27A21' : '#1F9D55',
              bg: isChance ? '#FFF4E6' : '#EBF9F0',
              kind: isChance ? 'chance' : 'chest',
              ownerName: actorName
            });
          }

          const rentEvent = evList.find((evStr) => evStr.startsWith('Trả thuê '));
          if (rentEvent) {
            const rentMatch = rentEvent.match(/^Trả thuê\s+(.+?):\s*(\d+)/);
            pushTableCard({
              label: 'Thuê nhà',
              sublabel: rentMatch ? rentMatch[1] : 'Thuê nhà',
              icon: '💸',
              badge: rentMatch ? `-${rentMatch[2]}` : '',
              color: '#DF2A22',
              bg: '#FFECEA',
              kind: 'rent',
              ownerName: actorName
            });
          }

          for (const evStr of evList) {
            if (evStr.startsWith('Thế chấp ')) {
              const m = evStr.match(/^Thế chấp\s+(.+?)\s*\(\+(\d+)\)/);
              pushTableCard({
                label: m ? m[1] : 'Thế chấp',
                sublabel: 'Thế chấp',
                icon: '🏦',
                badge: m ? `+${m[2]}` : 'TC',
                color: '#9E2A2B',
                bg: '#FFF0EE',
                kind: 'mortgage',
                ownerName: actorName
              });
            }
          }

          if (res.passedGo) api.playSound('flip');
          else api.playSound('woodTap');
          persist();
          renderAll();

          if (cardEvent) {
            const isChance = cardEvent.startsWith('Cơ Hội: ');
            const cardTitle = cardEvent.slice(cardEvent.indexOf(': ') + 2);
            api.fx?.throwCard?.(
              {
                label: isChance ? 'CƠ HỘI' : 'KHÍ VẬN',
                sublabel: cardTitle,
                color: isChance ? '#F27A21' : '#1F9D55',
                icon: isChance ? '❓' : '🎁'
              },
              { from: 'top', action: 'flip' }
            );
          }

          if (state.phase === 'over') {
            maybeFinishGame();
            return;
          }
          if (!isCurrentHuman()) {
            schedule(runAiStep, 520);
          }
        }, 420);
      }

      function runAiStep() {
        if (destroyed || state.phase === 'over' || isCurrentHuman() || isRolling) return;
        const actorIdx = state.turnIdx;
        const act = MonopolyEngine.getAiAction(state, actorIdx);

        if (act.type === 'payBail') {
          state = MonopolyEngine.payBail(state, actorIdx);
          api.playSound('woodTap');
          persist();
          renderAll();
          schedule(runAiStep, 420);
          return;
        }
        if (act.type === 'roll') {
          performRoll(actorIdx);
          return;
        }
        if (act.type === 'buy') {
          const def = state.pendingTileIdx !== null ? MonopolyEngine.getTile(state.pendingTileIdx) : null;
          const prevOwner = def ? state.tiles[def.idx].owner : null;
          const actor = state.players[actorIdx];
          state = MonopolyEngine.buyProperty(state, actorIdx);
          if (def && prevOwner === null && state.tiles[def.idx].owner === actorIdx) {
            pushTableCard(buildDeedCardSpec(def, actor, 'buy'));
          }
          api.playSound('capture');
          persist();
          renderAll();
          schedule(runAiStep, 500);
          return;
        }
        if (act.type === 'decline') {
          state = MonopolyEngine.declineBuy(state, actorIdx);
          api.playSound('flip');
          persist();
          renderAll();
          schedule(runAiStep, 450);
          return;
        }
        if (act.type === 'build') {
          state = MonopolyEngine.buildHouse(state, actorIdx, act.tileIdx);
          api.playSound('capture');
          persist();
          renderAll();
          schedule(runAiStep, 480);
          return;
        }
        state = MonopolyEngine.endTurn(state);
        persist();
        renderAll();
        if (state.phase === 'over') {
          maybeFinishGame();
        } else if (!isCurrentHuman()) {
          schedule(runAiStep, 540);
        }
      }

      function onTileClick(e) {
        const tEl = e.target.closest?.('.mono-tile');
        if (!tEl) return;
        const tid = Number(tEl.dataset.tileIdx);
        selectedTileIdx = selectedTileIdx === tid ? null : tid;
        api.playSound('woodTap');
        renderTiles();
        renderCourtyard();
      }

      function onCourtyardClick(e) {
        const tossEl = e.target.closest?.('.mono-toss-card');
        if (tossEl) {
          if (tossEl.dataset.wasDragged === '1') return;
          api.showToast('Giữ & kéo thẻ lên bàn để quăng!');
          return;
        }
        const target = e.target.closest?.('[data-act]');
        if (!target) return;
        const act = target.dataset.act;

        if (act === 'close-deed') {
          // Only close when clicking backdrop or close button
          if (e.target.classList.contains('mono-deed-overlay') || target.classList.contains('mono-deed-close')) {
            selectedTileIdx = null;
            renderTiles();
            renderCourtyard();
          }
          return;
        }
        if (act === 'restart') {
          restartGame();
          return;
        }
        if (!isCurrentHuman() || isRolling) return;

        if (act === 'roll') {
          selectedTileIdx = null;
          performRoll(state.turnIdx);
        } else if (act === 'bail') {
          state = MonopolyEngine.payBail(state, state.turnIdx);
          api.playSound('woodTap');
          persist();
          renderAll();
        } else if (act === 'buy') {
          const def = state.pendingTileIdx !== null ? MonopolyEngine.getTile(state.pendingTileIdx) : null;
          const prevOwner = def ? state.tiles[def.idx].owner : null;
          const actor = state.players[state.turnIdx];
          state = MonopolyEngine.buyProperty(state, state.turnIdx);
          if (def && prevOwner === null && state.tiles[def.idx].owner === actor.idx) {
            pushTableCard(buildDeedCardSpec(def, actor, 'buy'));
          }
          api.playSound('capture');
          persist();
          renderAll();
        } else if (act === 'decline') {
          state = MonopolyEngine.declineBuy(state, state.turnIdx);
          api.playSound('flip');
          persist();
          renderAll();
        } else if (act === 'quick-build') {
          const list = MonopolyEngine.getBuildableTiles(state, state.turnIdx);
          if (list.length === 1) {
            state = MonopolyEngine.buildHouse(state, state.turnIdx, list[0]);
            api.playSound('capture');
            persist();
            renderAll();
          } else if (list.length > 1) {
            selectedTileIdx = list[0];
            api.showToast('Chọn ô viền xanh để xây nhà');
            renderTiles();
            renderCourtyard();
          }
        } else if (act === 'build') {
          const tid = Number(target.dataset.tid);
          state = MonopolyEngine.buildHouse(state, state.turnIdx, tid);
          api.playSound('capture');
          persist();
          renderAll();
        } else if (act === 'sell') {
          const tid = Number(target.dataset.tid);
          state = MonopolyEngine.sellHouse(state, state.turnIdx, tid);
          api.playSound('flip');
          persist();
          renderAll();
        } else if (act === 'mortgage') {
          const tid = Number(target.dataset.tid);
          const def = MonopolyEngine.getTile(tid);
          const prevMortgaged = Boolean(state.tiles[tid]?.mortgaged);
          const actor = state.players[state.turnIdx];
          state = MonopolyEngine.mortgageProperty(state, state.turnIdx, tid);
          if (!prevMortgaged && state.tiles[tid]?.mortgaged) {
            pushTableCard(buildDeedCardSpec(def, actor, 'mortgage'));
          }
          api.playSound('flip');
          persist();
          renderAll();
        } else if (act === 'unmortgage') {
          const tid = Number(target.dataset.tid);
          state = MonopolyEngine.unmortgageProperty(state, state.turnIdx, tid);
          api.playSound('capture');
          persist();
          renderAll();
        } else if (act === 'end') {
          selectedTileIdx = null;
          state = MonopolyEngine.endTurn(state);
          api.playSound('woodTap');
          persist();
          renderAll();
          if (state.phase === 'over') {
            maybeFinishGame();
          } else if (!isCurrentHuman()) {
            schedule(runAiStep, 520);
          }
        }
      }

      function restartGame() {
        clearTimers();
        clearTossDrag();
        tablePile?.clear?.();
        isRolling = false;
        selectedTileIdx = null;
        gameOverSent = false;
        state = MonopolyEngine.createInitialState(normConfig);
        api.saveState(null);
        renderAll();
      }

      boardEl.addEventListener('click', onTileClick);
      courtyardEl.addEventListener('click', onCourtyardClick);

      renderAll();
      if (state.phase !== 'over' && !isCurrentHuman()) {
        schedule(runAiStep, 520);
      }

      return {
        hint() {
          if (!isCurrentHuman()) return;
          const act = MonopolyEngine.getAiAction(state, state.turnIdx);
          if (act.type === 'buy') api.showToast('Gợi ý: Nên mua lô đất này để tích lũy tài sản!');
          else if (act.type === 'decline') api.showToast('Gợi ý: Nên giữ tiền mặt phòng khi trả thuê!');
          else if (act.type === 'build') api.showToast(`Gợi ý: Nên xây nhà ở ${MonopolyEngine.getTile(act.tileIdx).name}!`);
          else if (act.type === 'payBail') api.showToast('Gợi ý: Nên nộp bảo lãnh để ra mua đất sớm!');
          else if (act.type === 'roll') api.showToast('Nhấn Tung xúc xắc để đi!');
          else api.showToast('Nhấn Xong lượt để chuyển lượt!');
        },
        restart: restartGame,
        destroy() {
          destroyed = true;
          clearTimers();
          clearTossDrag();
          tablePile?.clear?.();
          boardEl.removeEventListener('click', onTileClick);
          courtyardEl.removeEventListener('click', onCourtyardClick);
          container.innerHTML = '';
        }
      };
    }
  };
})();

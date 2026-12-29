export const BauCuaEngine = (() => {
  const FACES = ['nai', 'bau', 'ga', 'ca', 'cua', 'tom'];
  const STARTING_POINTS = 1000;
  const FREE_TOPUP_AMOUNT = 500;

  const FACE_INFO = {
    nai: { id: 'nai', label: 'Nai', color: '#8A5A2B', soft: '#F5E7D3', darkSoft: '#35261A' },
    bau: { id: 'bau', label: 'Bầu', color: '#2F7A4D', soft: '#E0F0E6', darkSoft: '#1B3225' },
    ga: { id: 'ga', label: 'Gà', color: '#C47A18', soft: '#FAEDD3', darkSoft: '#372916' },
    ca: { id: 'ca', label: 'Cá', color: '#1F6F8B', soft: '#DDEFF5', darkSoft: '#182C35' },
    cua: { id: 'cua', label: 'Cua', color: '#B83B2A', soft: '#F9E0DB', darkSoft: '#381E1A' },
    tom: { id: 'tom', label: 'Tôm', color: '#D45732', soft: '#FBE4DA', darkSoft: '#39221A' }
  };

  const PLAYER_COLORS = ['#B83B2A', '#1F6B56', '#B5842E', '#2F5E8E'];

  function emptyBets() {
    return { nai: 0, bau: 0, ga: 0, ca: 0, cua: 0, tom: 0 };
  }

  function isValidFace(face) {
    return FACES.includes(face);
  }

  function isValidPlayer(state, playerIdx) {
    return (
      state &&
      Array.isArray(state.players) &&
      Number.isInteger(playerIdx) &&
      playerIdx >= 0 &&
      playerIdx < state.players.length
    );
  }

  function createInitialState(config = {}) {
    const mode = config.mode === 'party' ? 'party' : 'solo';
    const rawCount = Number(config.playerCount);
    const playerCount =
      mode === 'party'
        ? Math.min(4, Math.max(2, Number.isFinite(rawCount) ? Math.floor(rawCount) : 2))
        : 1;

    const roundsCfg = config.rounds === undefined ? '10' : String(config.rounds);
    const maxRounds =
      roundsCfg === 'free'
        ? null
        : roundsCfg === '20'
          ? 20
          : Number.isFinite(Number(roundsCfg)) && Number(roundsCfg) > 0
            ? Math.floor(Number(roundsCfg))
            : 10;

    const players = [];
    const bets = [];
    for (let i = 0; i < playerCount; i++) {
      players.push({
        index: i,
        name: mode === 'solo' ? 'Bạn' : `Người chơi ${i + 1}`,
        color: PLAYER_COLORS[i % PLAYER_COLORS.length],
        balance: STARTING_POINTS
      });
      bets.push(emptyBets());
    }

    return {
      mode,
      playerCount,
      rounds: roundsCfg === 'free' ? 'free' : String(maxRounds),
      maxRounds,
      round: 0,
      players,
      bets,
      betHistory: [],
      activePlayer: 0,
      lastDice: null,
      lastRoundResult: null,
      gameOver: false,
      winner: null,
      winnerPlayers: []
    };
  }

  function cloneState(state) {
    return {
      mode: state.mode === 'party' ? 'party' : 'solo',
      playerCount: state.players.length,
      rounds: state.maxRounds === null ? 'free' : String(state.maxRounds),
      maxRounds: state.maxRounds === null ? null : Number(state.maxRounds),
      round: typeof state.round === 'number' ? state.round : 0,
      players: state.players.map((p, idx) => ({
        index: typeof p.index === 'number' ? p.index : idx,
        name: p.name,
        color: p.color,
        balance: p.balance
      })),
      bets: state.bets.map((b) => ({
        nai: b.nai || 0,
        bau: b.bau || 0,
        ga: b.ga || 0,
        ca: b.ca || 0,
        cua: b.cua || 0,
        tom: b.tom || 0
      })),
      betHistory: Array.isArray(state.betHistory)
        ? state.betHistory.map((h) => ({
            playerIdx: h.playerIdx,
            face: h.face,
            amount: h.amount
          }))
        : [],
      activePlayer: typeof state.activePlayer === 'number' ? state.activePlayer : 0,
      lastDice: Array.isArray(state.lastDice) ? state.lastDice.slice(0, 3) : null,
      lastRoundResult: state.lastRoundResult
        ? {
            round: state.lastRoundResult.round,
            dice: state.lastRoundResult.dice.slice(0, 3),
            counts: { ...state.lastRoundResult.counts },
            perPlayer: state.lastRoundResult.perPlayer.map((r) => ({ ...r }))
          }
        : null,
      gameOver: Boolean(state.gameOver),
      winner: state.winner || null,
      winnerPlayers: Array.isArray(state.winnerPlayers) ? state.winnerPlayers.slice() : []
    };
  }

  function getTotalBet(state, playerIdx) {
    if (!isValidPlayer(state, playerIdx)) return 0;
    const b = state.bets[playerIdx];
    let sum = 0;
    for (let i = 0; i < FACES.length; i++) {
      sum += b[FACES[i]] || 0;
    }
    return sum;
  }

  function placeBet(state, playerIdx, face, amount) {
    if (!state || state.gameOver) return null;
    if (!isValidPlayer(state, playerIdx)) return null;
    if (!isValidFace(face)) return null;
    const amt = Math.floor(Number(amount));
    if (!Number.isFinite(amt) || amt <= 0) return null;
    if (state.players[playerIdx].balance < amt) return null;

    const next = cloneState(state);
    next.players[playerIdx].balance -= amt;
    next.bets[playerIdx][face] = (next.bets[playerIdx][face] || 0) + amt;
    next.betHistory.push({ playerIdx, face, amount: amt });
    return next;
  }

  function undoBet(state, playerIdx) {
    if (!state || state.gameOver || !Array.isArray(state.betHistory) || state.betHistory.length === 0) {
      return null;
    }

    let targetIdx = -1;
    if (playerIdx === undefined || playerIdx === null) {
      targetIdx = state.betHistory.length - 1;
    } else {
      if (!isValidPlayer(state, playerIdx)) return null;
      for (let i = state.betHistory.length - 1; i >= 0; i--) {
        if (state.betHistory[i].playerIdx === playerIdx) {
          targetIdx = i;
          break;
        }
      }
    }
    if (targetIdx < 0) return null;

    const next = cloneState(state);
    const removed = next.betHistory.splice(targetIdx, 1)[0];
    next.bets[removed.playerIdx][removed.face] = Math.max(
      0,
      (next.bets[removed.playerIdx][removed.face] || 0) - removed.amount
    );
    next.players[removed.playerIdx].balance += removed.amount;
    return next;
  }

  function clearBets(state, playerIdx) {
    if (!state || state.gameOver || !isValidPlayer(state, playerIdx)) return null;
    const total = getTotalBet(state, playerIdx);
    if (total <= 0) return null;

    const next = cloneState(state);
    next.players[playerIdx].balance += total;
    next.bets[playerIdx] = emptyBets();
    next.betHistory = next.betHistory.filter((h) => h.playerIdx !== playerIdx);
    return next;
  }

  function rollDice(rng = Math.random) {
    const out = [];
    for (let i = 0; i < 3; i++) {
      const r = Number(rng());
      const clamped = Math.min(0.999999999, Math.max(0, Number.isFinite(r) ? r : 0));
      out.push(FACES[Math.floor(clamped * FACES.length)]);
    }
    return out;
  }

  function resolveRound(state, dice) {
    if (!state || state.gameOver) return null;
    if (!Array.isArray(dice) || dice.length !== 3) return null;
    for (let i = 0; i < 3; i++) {
      if (!isValidFace(dice[i])) return null;
    }

    const counts = emptyBets();
    for (let i = 0; i < 3; i++) {
      counts[dice[i]] += 1;
    }

    const next = cloneState(state);
    const perPlayer = [];

    for (let p = 0; p < next.players.length; p++) {
      const playerBets = next.bets[p];
      let betTotal = 0;
      let winnings = 0;
      for (let i = 0; i < FACES.length; i++) {
        const f = FACES[i];
        const amt = playerBets[f] || 0;
        if (amt <= 0) continue;
        betTotal += amt;
        const c = counts[f];
        if (c > 0) {
          winnings += amt * (1 + c);
        }
      }
      next.players[p].balance += winnings;
      const net = winnings - betTotal;
      perPlayer.push({
        playerIdx: p,
        betTotal,
        winnings,
        net,
        balance: next.players[p].balance
      });
      next.bets[p] = emptyBets();
    }

    next.betHistory = [];
    next.round += 1;
    next.activePlayer = 0;
    next.lastDice = dice.slice();
    next.lastRoundResult = {
      round: next.round,
      dice: dice.slice(),
      counts,
      perPlayer
    };

    // Check game over conditions cleanly so finite modes never deadlock
    if (next.maxRounds !== null) {
      const roundsDone = next.round >= next.maxRounds;
      const allBroke = next.players.every((p) => p.balance <= 0);
      if (roundsDone || allBroke) {
        next.gameOver = true;
      }
    }

    if (next.gameOver) {
      if (next.mode === 'solo') {
        const bal = next.players[0].balance;
        next.winner = bal > STARTING_POINTS ? 'win' : bal < STARTING_POINTS ? 'loss' : 'draw';
        next.winnerPlayers = bal >= STARTING_POINTS ? [0] : [];
      } else {
        let best = -Infinity;
        for (let i = 0; i < next.players.length; i++) {
          if (next.players[i].balance > best) best = next.players[i].balance;
        }
        const leaders = [];
        for (let i = 0; i < next.players.length; i++) {
          if (next.players[i].balance === best) leaders.push(i);
        }
        next.winnerPlayers = leaders;
        next.winner = leaders.length > 1 ? 'draw' : `p${leaders[0]}`;
      }
    }

    return next;
  }

  function topUpFree(state, playerIdx = 0, amount = FREE_TOPUP_AMOUNT) {
    if (!state || state.maxRounds !== null || !isValidPlayer(state, playerIdx)) {
      return null;
    }
    const amt = Math.floor(Number(amount));
    if (!Number.isFinite(amt) || amt <= 0) return null;
    const next = cloneState(state);
    next.players[playerIdx].balance += amt;
    return next;
  }

  return {
    FACES,
    FACE_INFO,
    PLAYER_COLORS,
    STARTING_POINTS,
    FREE_TOPUP_AMOUNT,
    createInitialState,
    cloneState,
    placeBet,
    undoBet,
    clearBets,
    rollDice,
    resolveRound,
    getTotalBet,
    topUpFree
  };
})();

export const baucuaGame = (() => {
  const PERSONA_IDS = ['scholar', 'heroine', 'detective', 'master', 'traveler', 'tea_master'];
  const MASCOT_SVGS = {
    // Nai (Warm spotted deer)
    nai: `
      <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M23 22L17 9M17 15l-4-2M19 11l3-3M41 22l6-13M47 15l4-2M45 11l-3-3" stroke="#633D1A" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
        <ellipse cx="18" cy="24" rx="7" ry="4" transform="rotate(-22 18 24)" fill="#B87A40" stroke="#5A3616" stroke-width="1.8"/>
        <ellipse cx="46" cy="24" rx="7" ry="4" transform="rotate(22 46 24)" fill="#B87A40" stroke="#5A3616" stroke-width="1.8"/>
        <ellipse cx="18" cy="24" rx="4" ry="2" transform="rotate(-22 18 24)" fill="#F0CAA0"/>
        <ellipse cx="46" cy="24" rx="4" ry="2" transform="rotate(22 46 24)" fill="#F0CAA0"/>
        <path d="M20 26C20 19 44 19 44 26L41 44C40 50 24 50 23 44Z" fill="#B87A40" stroke="#5A3616" stroke-width="2.2"/>
        <ellipse cx="32" cy="43" rx="8.5" ry="6.5" fill="#F2DEC1"/>
        <circle cx="26" cy="33" r="2.6" fill="#2A1A0C"/>
        <circle cx="38" cy="33" r="2.6" fill="#2A1A0C"/>
        <circle cx="25.2" cy="32" r="0.9" fill="#FFFDF8"/>
        <circle cx="37.2" cy="32" r="0.9" fill="#FFFDF8"/>
        <circle cx="29" cy="25" r="1.6" fill="#F5DFBE"/>
        <circle cx="35" cy="25" r="1.6" fill="#F5DFBE"/>
        <circle cx="32" cy="28" r="1.4" fill="#F5DFBE"/>
        <ellipse cx="32" cy="41.5" rx="4" ry="2.8" fill="#3B2310"/>
        <path d="M29 45.2q3 2.4 6 0" stroke="#5A3616" stroke-width="1.7" fill="none" stroke-linecap="round"/>
      </svg>
    `.trim(),

    // Bầu (Jade bottle gourd)
    bau: `
      <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M32 14C32 9 36 7 40 8" stroke="#5C3D1E" stroke-width="3" stroke-linecap="round" fill="none"/>
        <path d="M33 12C39 8 46 11 45 16C41 18 35 16 33 12Z" fill="#4FA362" stroke="#1E5434" stroke-width="1.6"/>
        <path d="M22 14C16 12 14 16 17 19" stroke="#2F7A4D" stroke-width="2" stroke-linecap="round" fill="none"/>
        <path d="M32 14C40 14 43 22 39 29C37.5 31.5 38 33 41 36C48 42 46 54 32 54C18 54 16 42 23 36C26 33 26.5 31.5 25 29C21 22 24 14 32 14Z" fill="#39945C" stroke="#1A4D2F" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M27 21C25 25 26 28 28 30" stroke="#A7E0B7" stroke-width="2.6" stroke-linecap="round" opacity="0.78"/>
        <path d="M25 39C22 44 24 49 29 50.5" stroke="#A7E0B7" stroke-width="3.2" stroke-linecap="round" opacity="0.72"/>
        <ellipse cx="32" cy="43" rx="6" ry="3.2" fill="none" stroke="#F0D07D" stroke-width="1.8" opacity="0.85"/>
        <circle cx="32" cy="32.5" r="2.2" fill="#E6B84C" stroke="#8C6214" stroke-width="1"/>
      </svg>
    `.trim(),

    // Gà (Proud golden rooster)
    ga: `
      <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M26 17C24 10 30 9 31 14C32 9 38 10 37 16C40 13 44 16 41 21Z" fill="#C93326" stroke="#6E1810" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M19 36C11 33 10 23 16 20C14 26 17 31 22 33" fill="#1F6B56" stroke="#103E32" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M19 40C10 39 8 31 13 27C14 33 18 36 22 37" fill="#C47A18" stroke="#5A3509" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M22 31C22 21 31 18 39 21C44 23 45 30 43 36C41 44 34 48 25 46C20 45 19 38 22 31Z" fill="#E5A235" stroke="#6B420A" stroke-width="2.2"/>
        <path d="M25 36C29 33 35 34 37 39C33 43 27 42 25 36Z" fill="#C97318" stroke="#6B420A" stroke-width="1.5"/>
        <path d="M43 25L51 28L43 31Z" fill="#F0B83C" stroke="#6B420A" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M42 31C45 33 45 38 41 38C39 38 39 33 42 31Z" fill="#C93326" stroke="#6E1810" stroke-width="1.4"/>
        <circle cx="38.5" cy="25.5" r="2.1" fill="#2A1A0C"/>
        <circle cx="39.2" cy="24.8" r="0.7" fill="#FFF"/>
        <path d="M29 46L27 54M27 54l-3 1M27 54l3 1M36 46L38 54M38 54l-3 1M38 54l3 1" stroke="#B5651A" stroke-width="2.5" stroke-linecap="round"/>
      </svg>
    `.trim(),

    // Cá (Arched lacquer-teal carp)
    ca: `
      <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M21 21C25 13 36 12 41 19Z" fill="#E39B3E" stroke="#6E440C" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M19 33L8 23C10 31 10 37 8 44L19 35Z" fill="#E39B3E" stroke="#6E440C" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M17 33C20 20 38 17 49 27C53 31 54 34 52 38C45 48 25 49 17 33Z" fill="#247F9E" stroke="#104152" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M23 39C31 44 43 42 49 36C44 45 31 46 23 39Z" fill="#CBEAF2" opacity="0.65"/>
        <path d="M26 29a4 4 0 0 1 0 6M32 26a4 4 0 0 1 0 6M32 33a4 4 0 0 1 0 6M38 28a4 4 0 0 1 0 6" stroke="#A6DFEE" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <path d="M35 39C33 46 29 48 26 45" fill="#E39B3E" stroke="#6E440C" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M43 24C41 30 41 36 44 41" stroke="#104152" stroke-width="1.8" fill="none"/>
        <circle cx="46.5" cy="30" r="2.6" fill="#FFFDF8" stroke="#104152" stroke-width="1.4"/>
        <circle cx="47.2" cy="30" r="1.2" fill="#10252C"/>
        <path d="M52 34c3 1 4 4 2 6" stroke="#104152" stroke-width="1.6" fill="none" stroke-linecap="round"/>
        <circle cx="56" cy="24" r="2" fill="#7FD0E6" opacity="0.8"/>
        <circle cx="52" cy="18" r="1.4" fill="#7FD0E6" opacity="0.65"/>
      </svg>
    `.trim(),

    // Cua (Bold vermilion crab)
    cua: `
      <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M18 28C11 21 9 12 16 10C18 14 21 15 23 12C26 17 24 23 20 27" fill="#C9412E" stroke="#631A10" stroke-width="2" stroke-linejoin="round"/>
        <path d="M46 28C53 21 55 12 48 10C46 14 43 15 41 12C38 17 40 23 44 27" fill="#C9412E" stroke="#631A10" stroke-width="2" stroke-linejoin="round"/>
        <path d="M15 36L6 33M16 42L6 43M20 48L11 53M49 36L58 33M48 42L58 43M44 48L53 53" stroke="#9B2D1E" stroke-width="3.2" stroke-linecap="round"/>
        <ellipse cx="32" cy="39" rx="17" ry="12.5" fill="#C9412E" stroke="#631A10" stroke-width="2.3"/>
        <ellipse cx="32" cy="36" rx="11" ry="5.5" fill="#E67A60" opacity="0.5"/>
        <path d="M26 28l-1-6M38 28l1-6" stroke="#631A10" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="25" cy="21" r="3" fill="#FFFDF8" stroke="#631A10" stroke-width="1.6"/>
        <circle cx="39" cy="21" r="3" fill="#FFFDF8" stroke="#631A10" stroke-width="1.6"/>
        <circle cx="25" cy="21" r="1.4" fill="#2A120D"/>
        <circle cx="39" cy="21" r="1.4" fill="#2A120D"/>
        <path d="M27 42q5 4 10 0" stroke="#631A10" stroke-width="1.9" fill="none" stroke-linecap="round"/>
      </svg>
    `.trim(),

    // Tôm (Curved tangerine prawn)
    tom: `
      <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
        <path d="M41 19C31 11 17 12 11 18M44 21C35 16 24 17 17 22" stroke="#8C3116" stroke-width="1.9" fill="none" stroke-linecap="round"/>
        <path d="M22 44L14 48L17 53L25 49Z" fill="#E8734A" stroke="#7A2810" stroke-width="1.8" stroke-linejoin="round"/>
        <path d="M21 44C18 35 23 23 36 20C43 18 49 21 51 26L46 28C41 26 35 28 33 34C32 39 30 44 22 44Z" fill="#D9562E" stroke="#7A2810" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M28 25c2 4 3 8 3 11M35 21c2 4 2 8 1 11M42 20c1 4 0 7-1 9" stroke="#7A2810" stroke-width="1.7" fill="none" stroke-linecap="round"/>
        <path d="M32 36l4 7M36 33l5 6M40 30l5 5" stroke="#A63A1B" stroke-width="1.9" stroke-linecap="round"/>
        <path d="M48 22L56 18L50 26Z" fill="#F29F74" stroke="#7A2810" stroke-width="1.5" stroke-linejoin="round"/>
        <circle cx="44" cy="24" r="2.2" fill="#2A120D"/>
        <circle cx="44.7" cy="23.3" r="0.8" fill="#FFF"/>
      </svg>
    `.trim()
  };

  const iconSvg = `
    <svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <rect x="4" y="4" width="56" height="56" rx="16" fill="#F8E7CE" stroke="#9B2D1E" stroke-width="2.5"/>
      <ellipse cx="32" cy="40" rx="22" ry="13" fill="#7B261B" stroke="#E5B95C" stroke-width="2"/>
      <ellipse cx="32" cy="38" rx="18" ry="9.5" fill="#9E3426"/>
      <rect x="14" y="18" width="15" height="15" rx="3.5" fill="#FFF8E8" stroke="#633D1A" stroke-width="1.6"/>
      <path d="M21.5 21c2.2 0 3 2.2 2 3.8 1.8 1.4 1.4 4.8-2 4.8s-3.8-3.4-2-4.8c-1-1.6-.2-3.8 2-3.8z" fill="#2F7A4D"/>
      <rect x="35" y="18" width="15" height="15" rx="3.5" fill="#FFF8E8" stroke="#633D1A" stroke-width="1.6"/>
      <ellipse cx="42.5" cy="26.5" rx="4.2" ry="3" fill="#C9412E"/>
      <path d="M38.5 24l-1.5-2.5M46.5 24l1.5-2.5" stroke="#C9412E" stroke-width="1.6" stroke-linecap="round"/>
      <rect x="24.5" y="29" width="15" height="15" rx="3.5" fill="#FFF8E8" stroke="#633D1A" stroke-width="1.6"/>
      <path d="M29 39c0-4 3-6.5 6-6.5 1 0 2 .5 2.5 1.5" stroke="#D9562E" stroke-width="2.6" stroke-linecap="round" fill="none"/>
      <circle cx="35.5" cy="33.5" r="1" fill="#2A120D"/>
    </svg>
  `.trim();

  const rulesHtml = `
    <p><strong>Bầu Cua Tôm Cá</strong> là trò chơi dân gian quen thuộc mỗi dịp Tết cổ truyền với 6 linh vật đậm nét tranh Đông Hồ: <strong>Nai, Bầu, Gà, Cá, Cua, Tôm</strong>.</p>
    <p><em>Lưu ý:</em> Trò chơi sử dụng hoàn toàn <strong>điểm vui giải trí (xu ảo)</strong>, không liên quan đến tiền thật hay đổi thưởng.</p>
    <h4>Cách chơi</h4>
    <ul>
      <li>Mỗi người chơi khởi đầu với <strong>1.000 điểm vui</strong>.</li>
      <li>Chọn mệnh giá điểm (<strong>+10, +50, +100</strong>) rồi chạm vào một hoặc nhiều ô linh vật để đặt.</li>
      <li>Bấm <strong>Lắc Bầu Cua!</strong> để lắc 3 viên xúc xắc trong bát úp và mở kết quả.</li>
    </ul>
    <h4>Cách tính điểm</h4>
    <ul>
      <li>Linh vật không xuất hiện: mất số điểm đã đặt ở ô đó.</li>
      <li>Linh vật xuất hiện <strong>1 lần (×1)</strong>: hoàn vốn + thưởng bằng <strong>1 lần</strong> điểm đặt.</li>
      <li>Xuất hiện <strong>2 lần (×2)</strong>: hoàn vốn + thưởng <strong>2 lần</strong>; <strong>3 lần (×3)</strong>: hoàn vốn + thưởng <strong>3 lần</strong>!</li>
    </ul>
    <h4>Chế độ chơi</h4>
    <ul>
      <li><strong>Chơi đơn:</strong> Thử vận may qua 10 ván, 20 ván hoặc <em>Chơi tự do</em> (có nút <em>+500 vui</em> khi gần hết điểm).</li>
      <li><strong>Nhiều người (2–4):</strong> Luân phiên đặt điểm trên cùng một máy rồi lắc chung mỗi ván. Ai nhiều điểm nhất khi hết ván sẽ thắng!</li>
    </ul>
  `;

  const setupOptions = [
    {
      key: 'mode',
      label: 'Chế độ chơi',
      type: 'segmented',
      defaultValue: 'solo',
      options: [
        { value: 'solo', label: 'Chơi đơn' },
        { value: 'party', label: 'Nhiều người' }
      ]
    },
    {
      key: 'playerCount',
      label: 'Số người chơi',
      type: 'segmented',
      defaultValue: '2',
      showWhen: { key: 'mode', value: 'party' },
      options: [
        { value: '2', label: '2 người' },
        { value: '3', label: '3 người' },
        { value: '4', label: '4 người' }
      ]
    },
    {
      key: 'rounds',
      label: 'Số ván chơi',
      type: 'segmented',
      defaultValue: '10',
      options: [
        { value: '10', label: '10 ván' },
        { value: '20', label: '20 ván' },
        { value: 'free', label: 'Chơi tự do' }
      ]
    }
  ];

  function isValidSaved(saved) {
    return (
      saved &&
      saved.state &&
      Array.isArray(saved.state.players) &&
      saved.state.players.length >= 1 &&
      Array.isArray(saved.state.bets) &&
      saved.state.bets.length === saved.state.players.length
    );
  }

  function formatNum(n) {
    return Number(n || 0).toLocaleString('vi-VN');
  }

  function mount(container, config, api, savedState) {
    let state;
    if (isValidSaved(savedState)) {
      state = BauCuaEngine.cloneState(savedState.state);
    } else {
      state = BauCuaEngine.createInitialState(config);
    }

    let chipValue = 50;
    let isRolling = false;
    let bowlClosed = !state.lastDice; // Closed before first roll, opens smoothly on result
    let rollTimer = null;
    let revealTimer = null;
    let gameOverTimer = null;
    let destroyed = false;
    let gameOverAnnounced = false;
    let displayDice = state.lastDice ? state.lastDice.slice() : ['bau', 'cua', 'tom'];

    // Build DOM
    container.innerHTML = '';
    const root = document.createElement('div');
    root.className = 'game-baucua';

    // 1. Shaker Tray (compact top stage)
    const tray = document.createElement('div');
    tray.className = 'bc-tray';

    const plateWrap = document.createElement('div');
    plateWrap.className = 'bc-plate-wrap';

    const plate = document.createElement('div');
    plate.className = 'bc-plate';

    const diceRow = document.createElement('div');
    diceRow.className = 'bc-dice-row';
    const diceEls = [];
    for (let i = 0; i < 3; i++) {
      const die = document.createElement('div');
      die.className = 'bc-die';
      diceRow.appendChild(die);
      diceEls.push(die);
    }

    // Ceramic bát úp (inverted bowl) with Đông Hồ cobalt lotus motif
    const bowl = document.createElement('div');
    bowl.className = 'bc-bowl';
    bowl.setAttribute('aria-hidden', 'true');
    bowl.innerHTML = `
      <svg viewBox="0 0 180 112" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <radialGradient id="bc-bowl-glaze" cx="38%" cy="28%" r="72%">
            <stop offset="0%" stop-color="#FFFDF8"/>
            <stop offset="68%" stop-color="#EFE7D6"/>
            <stop offset="100%" stop-color="#CFC2AA"/>
          </radialGradient>
        </defs>
        <ellipse cx="90" cy="96" rx="78" ry="12" fill="rgba(26,10,6,0.34)"/>
        <path d="M12 88 C12 24, 52 10, 90 10 C128 10, 168 24, 168 88 Q90 103 12 88 Z" fill="url(#bc-bowl-glaze)" stroke="#234870" stroke-width="2.6"/>
        <ellipse cx="90" cy="24" rx="22" ry="7" fill="#E3DAC6" stroke="#234870" stroke-width="2"/>
        <path d="M26 76 Q90 88 154 76" fill="none" stroke="#2A5888" stroke-width="3" stroke-linecap="round"/>
        <path d="M40 58 Q90 70 140 58" fill="none" stroke="#2A5888" stroke-width="1.6" stroke-dasharray="6 5"/>
        <path d="M74 44 C78 36, 86 35, 90 42 C94 35, 102 36, 106 44 C99 48, 81 48, 74 44 Z" fill="#2A5888" opacity="0.86"/>
        <circle cx="90" cy="48" r="2.6" fill="#C93B2B"/>
        <path d="M48 34 Q64 22 80 22" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity="0.65"/>
      </svg>
    `.trim();

    plate.appendChild(diceRow);
    plate.appendChild(bowl);
    plateWrap.appendChild(plate);

    const trayMeta = document.createElement('div');
    trayMeta.className = 'bc-tray-meta';

    const roundPill = document.createElement('div');
    roundPill.className = 'bc-round-pill';

    const deltaPill = document.createElement('div');
    deltaPill.className = 'bc-delta-pill';

    const trayHint = document.createElement('div');
    trayHint.className = 'bc-tray-hint';

    trayMeta.appendChild(roundPill);
    trayMeta.appendChild(deltaPill);
    trayMeta.appendChild(trayHint);

    tray.appendChild(plateWrap);
    tray.appendChild(trayMeta);

    // 2. 3×2 Mascot Board
    const board = document.createElement('div');
    board.className = 'bc-board';
    board.setAttribute('role', 'group');
    board.setAttribute('aria-label', 'Bàn đặt 6 linh vật Bầu Cua Tôm Cá');

    const cardEls = {};
    const multEls = {};
    const chipStackEls = {};

    for (let i = 0; i < BauCuaEngine.FACES.length; i++) {
      const f = BauCuaEngine.FACES[i];
      const info = BauCuaEngine.FACE_INFO[f];

      const card = document.createElement('button');
      card.type = 'button';
      card.className = `bc-card bc-face-${f}`;
      card.dataset.face = f;
      card.style.setProperty('--face-color', info.color);
      card.style.setProperty('--face-soft', info.soft);
      card.style.setProperty('--face-dark-soft', info.darkSoft);
      card.setAttribute('aria-label', `Đặt ${info.label}`);

      const mult = document.createElement('span');
      mult.className = 'bc-mult-badge';
      mult.hidden = true;

      const art = document.createElement('div');
      art.className = 'bc-card-art';
      art.innerHTML = MASCOT_SVGS[f];

      const label = document.createElement('span');
      label.className = 'bc-card-label';
      label.textContent = info.label;

      const stack = document.createElement('div');
      stack.className = 'bc-chip-stack';

      card.appendChild(mult);
      card.appendChild(art);
      card.appendChild(label);
      card.appendChild(stack);
      board.appendChild(card);

      cardEls[f] = card;
      multEls[f] = mult;
      chipStackEls[f] = stack;
    }

    // 3. Compact Chip & Action Dock
    const dock = document.createElement('div');
    dock.className = 'bc-dock';

    const chipRow = document.createElement('div');
    chipRow.className = 'bc-chip-row';

    const chipValues = [10, 50, 100];
    const chipBtns = [];
    for (let i = 0; i < chipValues.length; i++) {
      const v = chipValues[i];
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'bc-chip-btn';
      b.dataset.value = String(v);
      b.textContent = `+${v}`;
      chipRow.appendChild(b);
      chipBtns.push(b);
    }

    const clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'bc-chip-btn bc-clear-btn';
    clearBtn.textContent = 'Xóa';
    chipRow.appendChild(clearBtn);

    const topUpBtn = document.createElement('button');
    topUpBtn.type = 'button';
    topUpBtn.className = 'bc-chip-btn bc-topup-btn';
    topUpBtn.textContent = '+500 vui';
    topUpBtn.hidden = true;
    chipRow.appendChild(topUpBtn);

    const ctaBtn = document.createElement('button');
    ctaBtn.type = 'button';
    ctaBtn.className = 'bc-cta-btn';

    dock.appendChild(chipRow);
    dock.appendChild(ctaBtn);

    root.appendChild(tray);
    root.appendChild(board);
    root.appendChild(dock);
    container.appendChild(root);

    function cancelTimers() {
      if (rollTimer !== null) {
        clearTimeout(rollTimer);
        rollTimer = null;
      }
      if (revealTimer !== null) {
        clearTimeout(revealTimer);
        revealTimer = null;
      }
      if (gameOverTimer !== null) {
        clearTimeout(gameOverTimer);
        gameOverTimer = null;
      }
    }

    function persistState() {
      if (state.gameOver) {
        api.saveState(null);
      } else {
        api.saveState({ state: BauCuaEngine.cloneState(state) });
      }
    }

    function renderDiceFaces() {
      for (let i = 0; i < 3; i++) {
        const f = displayDice[i] || 'bau';
        const info = BauCuaEngine.FACE_INFO[f];
        diceEls[i].innerHTML = MASCOT_SVGS[f];
        diceEls[i].style.setProperty('--die-accent', info.color);
        diceEls[i].setAttribute('aria-label', info.label);
      }
    }

    function getLeaderIdx() {
      let bestIdx = 0;
      let bestBal = -Infinity;
      for (let i = 0; i < state.players.length; i++) {
        if (state.players[i].balance > bestBal) {
          bestBal = state.players[i].balance;
          bestIdx = i;
        }
      }
      return bestIdx;
    }

    function updateHud() {
      const roundText =
        state.maxRounds === null
          ? `Ván ${state.round + (state.gameOver ? 0 : 1)} (Tự do)`
          : `Ván ${Math.min(state.round + 1, state.maxRounds)}/${state.maxRounds}`;

      const activeP = state.players[state.activePlayer] || state.players[0];
      const activeBet = BauCuaEngine.getTotalBet(state, state.activePlayer);

      let topPlayer;
      let bottomPlayer;

      if (state.mode === 'solo') {
        const p = state.players[0];
        const netTotal = p.balance - BauCuaEngine.STARTING_POINTS;
        topPlayer = {
          name: 'Mâm Bầu Cua',
          avatar: '🎲',
          color: '#B83B2A',
          score: roundText,
          active: isRolling,
          thinking: isRolling,
          capturedHtml: state.lastRoundResult
            ? `Ván trước: ${state.lastRoundResult.dice.map((f) => BauCuaEngine.FACE_INFO[f].label).join(' · ')}`
            : 'Điểm vui giải trí · không tiền thật'
        };
        bottomPlayer = {
          name: 'Bạn',
          avatar: '🧧',
          color: '#B5842E',
          score: `${formatNum(p.balance)} điểm`,
          active: !isRolling && !state.gameOver,
          capturedHtml:
            activeBet > 0
              ? `Đang đặt: ${formatNum(activeBet)}`
              : `Chênh lệch: ${netTotal >= 0 ? '+' : ''}${formatNum(netTotal)}`
        };
      } else {
        const leaderIdx = getLeaderIdx();
        const leader = state.players[leaderIdx];
        topPlayer = {
          name: `Dẫn đầu: ${leader.name}`,
          avatar: '👑',
          color: leader.color,
          score: `${formatNum(leader.balance)} điểm`,
          active: isRolling,
          thinking: isRolling,
          capturedHtml: roundText
        };
        bottomPlayer = {
          name: activeP.name,
          avatar: `P${activeP.index + 1}`,
          color: activeP.color,
          score: `${formatNum(activeP.balance)} điểm`,
          active: !isRolling && !state.gameOver,
          capturedHtml:
            activeBet > 0
              ? `Đang đặt: ${formatNum(activeBet)}`
              : 'Chọn ô để đặt hoặc bỏ qua'
        };
      }

      let statusText = '';
      if (state.gameOver) {
        statusText = 'Kết thúc ván chơi!';
      } else if (isRolling) {
        statusText = 'Đang lắc Bầu Cua…';
      } else if (state.mode === 'party') {
        statusText = `Lượt đặt: ${activeP.name} (${activeP.index + 1}/${state.players.length})`;
      } else if (activeBet > 0) {
        statusText = `Đã đặt ${formatNum(activeBet)} điểm · Bấm Lắc!`;
      } else {
        statusText = 'Chọn mệnh giá rồi chạm linh vật để đặt';
      }

      const canUndo =
        !isRolling &&
        !state.gameOver &&
        state.betHistory.some((h) => h.playerIdx === state.activePlayer);

      api.updateHud({
        topPlayer,
        bottomPlayer,
        statusText,
        canUndo,
        canHint: false,
        canFlip: false
      });

      if (state.mode === 'solo') {
        const p = state.players[0];
        api.fx?.updateTableSeats?.({
          playerCount: 2,
          mySeatIndex: 0,
          seats: [
            {
              id: 'p0',
              name: p.name || 'Bạn',
              personaId: PERSONA_IDS[0],
              color: '#B5842E',
              active: !isRolling && !state.gameOver,
              alive: true,
              thinking: false,
              stash: `💰 ${formatNum(p.balance)}đ`
            },
            {
              id: 'dealer',
              name: 'Chủ Mâm Bầu Cua',
              personaId: PERSONA_IDS[1],
              color: '#B83B2A',
              active: isRolling,
              alive: true,
              thinking: isRolling,
              stash: '🎲 Mâm 6 linh vật'
            }
          ]
        });
      } else {
        api.fx?.updateTableSeats?.({
          playerCount: state.players.length,
          mySeatIndex: 0,
          seats: state.players.map((p, idx) => ({
            id: `p${p.index}`,
            name: p.name,
            personaId: PERSONA_IDS[idx % PERSONA_IDS.length],
            color: p.color,
            active: p.index === state.activePlayer && !state.gameOver,
            alive: true,
            thinking: isRolling,
            stash: `💰 ${formatNum(p.balance)}đ`
          }))
        });
      }
    }

    function render() {
      // Tray
      const roundLabel =
        state.maxRounds === null
          ? `Ván ${state.round + 1}`
          : `Ván ${Math.min(state.round + (state.gameOver ? 0 : 1), state.maxRounds)}/${state.maxRounds}`;
      roundPill.textContent = roundLabel;

      if (state.lastRoundResult && !isRolling) {
        const res = state.lastRoundResult;
        if (state.mode === 'solo') {
          const me = res.perPlayer[0];
          if (me.betTotal === 0) {
            deltaPill.textContent = 'Không đặt';
            deltaPill.className = 'bc-delta-pill';
          } else if (me.net > 0) {
            deltaPill.textContent = `+${formatNum(me.net)}`;
            deltaPill.className = 'bc-delta-pill is-win';
          } else if (me.net < 0) {
            deltaPill.textContent = `${formatNum(me.net)}`;
            deltaPill.className = 'bc-delta-pill is-loss';
          } else {
            deltaPill.textContent = 'Hòa vốn';
            deltaPill.className = 'bc-delta-pill';
          }
        } else {
          const best = res.perPlayer.reduce((a, b) => (b.net > a.net ? b : a), res.perPlayer[0]);
          deltaPill.textContent =
            best.net > 0
              ? `P${best.playerIdx + 1} +${formatNum(best.net)}`
              : `Đã mở bát`;
          deltaPill.className = best.net > 0 ? 'bc-delta-pill is-win' : 'bc-delta-pill';
        }
        trayHint.textContent = res.dice.map((f) => BauCuaEngine.FACE_INFO[f].label).join(' · ');
      } else {
        deltaPill.textContent = isRolling ? 'Lắc…' : 'Sẵn sàng';
        deltaPill.className = 'bc-delta-pill';
        trayHint.textContent = state.maxRounds === null ? 'Chơi tự do · vui vẻ' : 'Điểm vui giải trí';
      }

      plate.classList.toggle('is-rolling', isRolling);
      bowl.classList.toggle('is-open', !bowlClosed && !isRolling);
      renderDiceFaces();

      // 3×2 Board cards
      const matchCounts =
        !isRolling && !bowlClosed && state.lastRoundResult
          ? state.lastRoundResult.counts
          : null;

      for (let i = 0; i < BauCuaEngine.FACES.length; i++) {
        const f = BauCuaEngine.FACES[i];
        const card = cardEls[f];
        const mult = multEls[f];
        const stack = chipStackEls[f];

        const count = matchCounts ? matchCounts[f] || 0 : 0;
        card.classList.toggle('is-matched', count > 0);
        if (count > 0) {
          mult.hidden = false;
          mult.textContent = `×${count}`;
        } else {
          mult.hidden = true;
          mult.textContent = '';
        }

        // Stacked chips per player
        stack.innerHTML = '';
        let hasActiveBet = false;
        for (let p = 0; p < state.players.length; p++) {
          const amt = state.bets[p][f] || 0;
          if (amt <= 0) continue;
          if (p === state.activePlayer) hasActiveBet = true;
          const badge = document.createElement('span');
          badge.className = 'bc-chip-badge';
          badge.style.background = state.players[p].color;
          badge.textContent = state.mode === 'party' ? `P${p + 1}:${amt}` : `${amt}`;
          stack.appendChild(badge);
        }
        card.classList.toggle('has-bet', hasActiveBet);
        card.disabled = isRolling || state.gameOver;
      }

      // Chip Dock
      const activeP = state.players[state.activePlayer] || state.players[0];
      const activeTotalBet = BauCuaEngine.getTotalBet(state, state.activePlayer);
      for (let i = 0; i < chipBtns.length; i++) {
        const v = Number(chipBtns[i].dataset.value);
        chipBtns[i].classList.toggle('is-selected', chipValue === v);
        chipBtns[i].disabled = isRolling || state.gameOver || activeP.balance < v;
      }

      const showTopUp =
        state.maxRounds === null &&
        activeP.balance < 100 &&
        !state.gameOver;
      topUpBtn.hidden = !showTopUp;
      topUpBtn.disabled = isRolling;
      clearBtn.hidden = showTopUp;
      clearBtn.disabled = isRolling || state.gameOver || activeTotalBet <= 0;

      // Primary CTA button
      ctaBtn.disabled = isRolling || state.gameOver;
      if (state.mode === 'party' && state.activePlayer < state.players.length - 1) {
        const nextIdx = state.activePlayer + 2;
        ctaBtn.textContent = `Người tiếp (P${nextIdx}) →`;
        ctaBtn.classList.remove('is-shake');
      } else {
        ctaBtn.textContent = isRolling ? 'Đang lắc bát…' : 'Lắc Bầu Cua!';
        ctaBtn.classList.add('is-shake');
      }

      updateHud();
    }

    function announceGameOver() {
      if (gameOverAnnounced || !state.gameOver) return;
      gameOverAnnounced = true;
      api.saveState(null);
      api.playSound('win');
      api.vibrate([25, 45, 25]);

      let result = 'draw';
      let title = 'Kết thúc ván chơi!';
      let subtitle = '';
      let summary = `Sau ${state.round} ván vui vẻ`;

      if (state.mode === 'solo') {
        const bal = state.players[0].balance;
        const diff = bal - BauCuaEngine.STARTING_POINTS;
        if (bal > BauCuaEngine.STARTING_POINTS) {
          result = 'win';
          title = 'Lộc xuân rực rỡ!';
          subtitle = `Kết thúc với ${formatNum(bal)} điểm (+${formatNum(diff)}).`;
        } else if (bal < BauCuaEngine.STARTING_POINTS) {
          result = 'loss';
          title = 'Chúc may mắn lần sau!';
          subtitle = `Kết thúc với ${formatNum(bal)} điểm (${formatNum(diff)}).`;
        } else {
          result = 'draw';
          title = 'Hòa vốn ngày Tết!';
          subtitle = `Giữ nguyên ${formatNum(bal)} điểm vui.`;
        }
      } else {
        const sorted = state.players
          .slice()
          .sort((a, b) => b.balance - a.balance);
        result = state.winnerPlayers.length > 1 ? 'draw' : 'pvp';
        if (state.winnerPlayers.length > 1) {
          title = 'Đồng hạng nhất!';
          subtitle = sorted
            .map((p) => `${p.name}: ${formatNum(p.balance)}`)
            .join(' · ');
        } else {
          title = `${sorted[0].name} chiến thắng!`;
          subtitle = sorted
            .map((p) => `${p.name}: ${formatNum(p.balance)}`)
            .join(' · ');
        }
      }

      gameOverTimer = setTimeout(() => {
        if (destroyed) return;
        api.onGameOver({ result, title, subtitle, summary });
      }, 950);
    }

    function handlePlaceBet(face) {
      if (destroyed || isRolling || state.gameOver) return;
      const p = state.players[state.activePlayer];
      if (!p) return;

      const amt = chipValue;
      const next = BauCuaEngine.placeBet(state, state.activePlayer, face, amt);
      if (!next) {
        api.playSound('invalid');
        api.vibrate(14);
        if (p.balance === 0) {
          api.showToast(
            state.maxRounds === null
              ? 'Bấm "+500 vui" để nhận thêm điểm chơi tiếp!'
              : 'Bạn đã hết điểm đặt ở ván này!'
          );
        } else {
          api.showToast(`Không đủ điểm (còn ${formatNum(p.balance)})`);
        }
        return;
      }

      state = next;
      api.playSound('woodTap');
      api.vibrate(8);
      persistState();
      render();

      const el = cardEls[face];
      if (el) {
        el.classList.remove('is-pop');
        // trigger reflow for crisp tap feedback
        void el.offsetWidth;
        el.classList.add('is-pop');
      }
    }

    function startRoll() {
      if (destroyed || isRolling || state.gameOver) return;

      // Require at least 1 bet in solo mode (unless broke)
      const totalAllBets = state.players.reduce(
        (sum, _, idx) => sum + BauCuaEngine.getTotalBet(state, idx),
        0
      );
      if (state.mode === 'solo' && totalAllBets <= 0 && state.players[0].balance > 0) {
        api.playSound('invalid');
        api.showToast('Hãy chọn linh vật đặt điểm trước khi lắc!');
        return;
      }

      isRolling = true;
      bowlClosed = true;
      api.playSound('diceRoll');
      api.vibrate([14, 28, 14, 28, 18]);
      render();

      // Fun dice shuffle preview while bowl rattles
      const finalDice = BauCuaEngine.rollDice();
      api.fx?.rollDice?.(finalDice, { theme: 'baucua' });
      rollTimer = setTimeout(() => {
        rollTimer = null;
        if (destroyed) return;
        displayDice = finalDice;
        const resolved = BauCuaEngine.resolveRound(state, finalDice);
        if (!resolved) {
          isRolling = false;
          render();
          return;
        }
        state = resolved;
        isRolling = false;
        bowlClosed = false;

        // Audio & toast feedback
        const res = state.lastRoundResult;
        const diceNames = finalDice.map((f) => BauCuaEngine.FACE_INFO[f].label).join(' – ');
        if (state.mode === 'solo') {
          const me = res.perPlayer[0];
          if (me.net > 0) {
            const hasMulti = Object.values(res.counts).some((c) => c >= 2);
            api.playSound(hasMulti ? 'win' : 'check');
            api.vibrate(hasMulti ? [18, 30, 18] : 14);
            api.showToast(`${diceNames} · Trúng +${formatNum(me.net)}!`);
          } else if (me.net < 0) {
            api.playSound('woodTap');
            api.showToast(`${diceNames} · Trượt ${formatNum(me.net)}`);
          } else {
            api.playSound('flip');
            api.showToast(`${diceNames} · Hòa vốn`);
          }
        } else {
          api.playSound('check');
          api.vibrate(14);
          api.showToast(`Mở bát: ${diceNames}`);
        }

        persistState();
        render();

        if (state.gameOver) {
          announceGameOver();
        }
      }, 680);
    }

    function onBoardClick(e) {
      const card = e.target.closest('.bc-card');
      if (!card) return;
      handlePlaceBet(card.dataset.face);
    }

    function onChipRowClick(e) {
      if (destroyed || isRolling || state.gameOver) return;
      if (e.target === clearBtn) {
        const next = BauCuaEngine.clearBets(state, state.activePlayer);
        if (next) {
          state = next;
          api.playSound('flip');
          persistState();
          render();
        }
        return;
      }
      if (e.target === topUpBtn) {
        const next = BauCuaEngine.topUpFree(state, state.activePlayer, 500);
        if (next) {
          state = next;
          api.playSound('check');
          api.showToast('Đã tặng +500 điểm vui!');
          persistState();
          render();
        }
        return;
      }
      const btn = e.target.closest('.bc-chip-btn[data-value]');
      if (!btn) return;
      const v = Number(btn.dataset.value);
      if (Number.isFinite(v) && v > 0) {
        chipValue = v;
        api.playSound('woodTap');
        render();
      }
    }

    function onCtaClick() {
      if (destroyed || isRolling || state.gameOver) return;
      if (state.mode === 'party' && state.activePlayer < state.players.length - 1) {
        state.activePlayer += 1;
        api.playSound('woodTap');
        persistState();
        render();
        api.showToast(`Lượt ${state.players[state.activePlayer].name} đặt điểm`);
        return;
      }
      startRoll();
    }

    board.addEventListener('click', onBoardClick);
    chipRow.addEventListener('click', onChipRowClick);
    ctaBtn.addEventListener('click', onCtaClick);

    function undo() {
      if (destroyed || isRolling || state.gameOver) return;
      const next = BauCuaEngine.undoBet(state, state.activePlayer);
      if (!next) {
        api.showToast('Chưa có điểm đặt để hoàn lại');
        return;
      }
      state = next;
      api.playSound('woodTap');
      persistState();
      render();
    }

    function restart() {
      cancelTimers();
      isRolling = false;
      gameOverAnnounced = false;
      state = BauCuaEngine.createInitialState(config);
      displayDice = ['bau', 'cua', 'tom'];
      bowlClosed = true;
      api.saveState(null);
      render();
    }

    function destroy() {
      destroyed = true;
      cancelTimers();
      board.removeEventListener('click', onBoardClick);
      chipRow.removeEventListener('click', onChipRowClick);
      ctaBtn.removeEventListener('click', onCtaClick);
      container.innerHTML = '';
    }

    render();
    if (state.gameOver) {
      announceGameOver();
    }

    return { undo, restart, destroy };
  }

  return {
    id: 'baucua',
    name: 'Bầu Cua Tôm Cá',
    subtitle: 'Lắc bát mở xúc xắc 6 linh vật ngày Tết',
    category: 'folk',
    categories: ['folk', 'family'],
    playersLabel: '1–4 người',
    durationLabel: '5–15 phút',
    accentColor: '#B83B2A',
    iconSvg,
    rulesHtml,
    setupOptions,
    mount
  };
})();

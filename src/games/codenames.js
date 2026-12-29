export const CodenamesEngine = (() => {
  const WORD_PACKS = {
    vietnam: [
      'Phở', 'Bánh Mì', 'Bún Chả', 'Gỏi Cuốn', 'Cơm Tấm',
      'Chả Giò', 'Bánh Xèo', 'Bánh Chưng', 'Nem Chua', 'Bún Bò',
      'Trà Đá', 'Cà Phê', 'Nước Mắm', 'Sầu Riêng', 'Thanh Long',
      'Măng Cụt', 'Chôm Chôm', 'Vải Thiều', 'Nhãn', 'Dừa',
      'Chanh', 'Ớt',
      'Áo Dài', 'Nón Lá', 'Áo Bà Ba', 'Lì Xì', 'Đèn Lồng',
      'Múa Lân', 'Tết', 'Trầu Cau', 'Rối Nước', 'Cải Lương',
      'Quan Họ', 'Đàn Bầu', 'Trống Đồng', 'Sáo Trúc', 'Gốm',
      'Sơn Mài', 'Lụa', 'Mây Tre', 'Đông Hồ', 'Chèo',
      'Hạ Long', 'Sapa', 'Hội An', 'Huế', 'Đà Lạt',
      'Cần Thơ', 'Hà Nội', 'Sài Gòn', 'Phú Quốc', 'Mekong',
      'Sông Hồng', 'Cửu Long', 'Fansipan', 'Mũi Né', 'Cát Bà',
      'Tràng An', 'Côn Đảo', 'Tây Nguyên', 'Chợ Nổi', 'Bến Thành',
      'Rồng', 'Lạc Hồng', 'Hoa Sen', 'Hoa Mai', 'Hoa Đào',
      'Tre', 'Lúa', 'Trâu', 'Cá Chép', 'Hạc',
      'Xích Lô', 'Xe Máy', 'Đò', 'Thuyền', 'Thúng',
      'Cây Đa', 'Đình Làng', 'Giếng', 'Bờ Đê', 'Võng',
      'Ô Ăn Quan', 'Bầu Cua', 'Cờ Tướng', 'Diều', 'Con Quay',
      'Đũa', 'Nồi Đất', 'Ấm Trà', 'Chiếu', 'Bếp Lửa',
      'Mưa Rào', 'Gió Mùa', 'Vỉa Hè', 'Quán Cóc', 'Chợ Phiên',
      'Thác', 'Ruộng', 'Miệt Vườn'
    ],
    classic: [
      'Mặt Trăng', 'Mặt Trời', 'Ngôi Sao', 'Sao Chổi', 'Đám Mây',
      'Cầu Vồng', 'Sấm Sét', 'Tuyết', 'Băng', 'Núi Lửa',
      'Sa Mạc', 'Đại Dương', 'Hòn Đảo', 'Hang Động', 'Rừng Già',
      'Sông Băng', 'Lá', 'Hạt', 'Rễ', 'Gió',
      'Đồng Hồ', 'Gương', 'Chìa Khóa', 'Ổ Khóa', 'Bản Đồ',
      'La Bàn', 'Ống Nhòm', 'Kính Lúp', 'Nến', 'Đèn Pin',
      'Bút', 'Sách', 'Thư', 'Tem', 'Máy Ảnh',
      'Piano', 'Violin', 'Búa', 'Cưa', 'Kim',
      'Chỉ', 'Kéo',
      'Lâu Đài', 'Tháp', 'Cầu', 'Nhà Hát', 'Bảo Tàng',
      'Thư Viện', 'Trường Học', 'Bệnh Viện', 'Sân Bay', 'Bến Cảng',
      'Ga Tàu', 'Rạp Phim', 'Hải Đăng', 'Ngân Hàng', 'Vũ Trụ',
      'Khách Sạn',
      'Sư Tử', 'Cáo', 'Sói', 'Gấu', 'Voi',
      'Hươu', 'Ngựa', 'Cú', 'Đại Bàng', 'Cá Mập',
      'Cá Voi', 'Bạch Tuộc', 'Rùa', 'Ếch', 'Bướm',
      'Ong', 'Nhện', 'Dơi',
      'Vua', 'Hoàng Hậu', 'Hiệp Sĩ', 'Phù Thủy', 'Cướp Biển',
      'Thám Tử', 'Phi Công', 'Bác Sĩ', 'Họa Sĩ', 'Đầu Bếp',
      'Bóng Đêm', 'Giấc Mơ', 'Ký Ức', 'Bí Mật', 'Mật Mã',
      'Kho Báu', 'Vương Miện', 'Khiên', 'Kiếm', 'Cung Tên',
      'Kim Cương', 'Ngọc', 'Vàng', 'Bạc'
    ]
  };

  function otherTeam(team) {
    return team === 'red' ? 'blue' : 'red';
  }

  function shuffle(list, rng) {
    const arr = list.slice();
    const rand = typeof rng === 'function' ? rng : Math.random;
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function normalizeText(value) {
    return String(value ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
  }

  function cloneRoles(roles) {
    const out = {};
    if (!roles || typeof roles !== 'object') return out;
    for (const key of Object.keys(roles)) {
      const entry = roles[key];
      if (entry && (entry.team === 'red' || entry.team === 'blue')) {
        out[key] = {
          team: entry.team,
          role: entry.role === 'spymaster' ? 'spymaster' : 'operative'
        };
      }
    }
    return out;
  }

  function createInitialState(options = {}) {
    const rng = typeof options.rng === 'function' ? options.rng : Math.random;
    const rawStart = options.startingTeam;
    const firstTeam =
      rawStart === 'red' || rawStart === 'blue'
        ? rawStart
        : rng() < 0.5
          ? 'red'
          : 'blue';
    const secondTeam = otherTeam(firstTeam);

    const rawPack = options.wordPack;
    const wordPack = rawPack === 'vietnam' || rawPack === 'classic' ? rawPack : 'all';
    const pool =
      wordPack === 'vietnam'
        ? WORD_PACKS.vietnam.slice()
        : wordPack === 'classic'
          ? WORD_PACKS.classic.slice()
          : WORD_PACKS.vietnam.concat(WORD_PACKS.classic);

    const words = shuffle(pool, rng).slice(0, 25);
    const rawTypes = [];
    for (let i = 0; i < 9; i += 1) rawTypes.push(firstTeam);
    for (let i = 0; i < 8; i += 1) rawTypes.push(secondTeam);
    for (let i = 0; i < 7; i += 1) rawTypes.push('neutral');
    rawTypes.push('assassin');
    const types = shuffle(rawTypes, rng);

    return {
      words,
      types,
      revealed: Array(25).fill(false),
      startingTeam: firstTeam,
      wordPack,
      turn: firstTeam,
      phase: 'clue',
      clue: null,
      guessesLeft: 0,
      remaining: {
        red: firstTeam === 'red' ? 9 : 8,
        blue: firstTeam === 'blue' ? 9 : 8
      },
      clueHistory: [],
      guessHistory: [],
      lastRevealedIdx: null,
      winner: null,
      reason: null,
      roles: cloneRoles(options.roles)
    };
  }

  function cloneState(state) {
    if (!state || typeof state !== 'object') return null;
    return {
      words: Array.isArray(state.words) ? state.words.slice(0, 25) : [],
      types: Array.isArray(state.types) ? state.types.slice(0, 25) : [],
      revealed: Array.isArray(state.revealed) ? state.revealed.slice(0, 25).map(Boolean) : Array(25).fill(false),
      startingTeam: state.startingTeam === 'blue' ? 'blue' : 'red',
      wordPack: state.wordPack === 'vietnam' || state.wordPack === 'classic' ? state.wordPack : 'all',
      turn: state.turn === 'blue' ? 'blue' : 'red',
      phase: state.phase === 'guess' || state.phase === 'ended' ? state.phase : 'clue',
      clue: state.clue ? { team: state.clue.team, word: state.clue.word, count: state.clue.count } : null,
      guessesLeft: Number.isInteger(state.guessesLeft) ? state.guessesLeft : 0,
      remaining: {
        red: state.remaining && Number.isInteger(state.remaining.red) ? state.remaining.red : 0,
        blue: state.remaining && Number.isInteger(state.remaining.blue) ? state.remaining.blue : 0
      },
      clueHistory: Array.isArray(state.clueHistory)
        ? state.clueHistory.map((c) => ({ team: c.team, word: c.word, count: c.count }))
        : [],
      guessHistory: Array.isArray(state.guessHistory)
        ? state.guessHistory.map((g) => ({ team: g.team, idx: g.idx, word: g.word, type: g.type }))
        : [],
      lastRevealedIdx: Number.isInteger(state.lastRevealedIdx) ? state.lastRevealedIdx : null,
      winner: state.winner === 'red' || state.winner === 'blue' ? state.winner : null,
      reason: state.reason || null,
      roles: cloneRoles(state.roles)
    };
  }

  function giveClue(state, word, count) {
    if (!state || state.phase !== 'clue') {
      return { ok: false, state, error: 'Chưa đến bước ra gợi ý.' };
    }
    const cleanWord = String(word ?? '').trim().replace(/\s+/g, ' ');
    if (!cleanWord) {
      return { ok: false, state, error: 'Hãy nhập từ gợi ý.' };
    }
    if (cleanWord.length > 28) {
      return { ok: false, state, error: 'Từ gợi ý quá dài (tối đa 28 ký tự).' };
    }
    const numCount = Number(count);
    if (!Number.isInteger(numCount) || numCount < 0 || numCount > 9) {
      return { ok: false, state, error: 'Số lượng mật mã phải từ 0 đến 9.' };
    }

    const normClue = normalizeText(cleanWord);
    for (let i = 0; i < 25; i += 1) {
      if (!state.revealed[i] && normalizeText(state.words[i]) === normClue) {
        return { ok: false, state, error: 'Gợi ý không được trùng thẻ chưa lật.' };
      }
    }

    const next = cloneState(state);
    const clueObj = {
      team: next.turn,
      word: cleanWord,
      count: numCount
    };
    next.clue = clueObj;
    next.clueHistory.push({ ...clueObj });
    next.guessesLeft = numCount === 0 ? 25 : numCount + 1;
    next.phase = 'guess';
    return { ok: true, state: next, clue: clueObj };
  }

  function guessCard(state, idx) {
    if (!state || state.phase !== 'guess') {
      return { ok: false, state, error: 'Chưa đến lượt đoán mật mã.' };
    }
    if (!Number.isInteger(idx) || idx < 0 || idx >= 25) {
      return { ok: false, state, error: 'Vị trí thẻ không hợp lệ.' };
    }
    if (state.revealed[idx]) {
      return { ok: false, state, error: 'Thẻ này đã được lật.' };
    }

    const next = cloneState(state);
    const team = next.turn;
    const opp = otherTeam(team);
    const cardType = next.types[idx];

    next.revealed[idx] = true;
    next.lastRevealedIdx = idx;
    next.guessHistory.push({
      team,
      idx,
      word: next.words[idx],
      type: cardType
    });

    if (cardType === 'assassin') {
      next.winner = opp;
      next.phase = 'ended';
      next.reason = 'assassin';
      next.guessesLeft = 0;
      return { ok: true, state: next, cardType, outcome: 'assassin' };
    }

    if (cardType === team) {
      next.remaining[team] = Math.max(0, next.remaining[team] - 1);
      if (next.remaining[team] === 0) {
        next.winner = team;
        next.phase = 'ended';
        next.reason = 'found_all';
        next.guessesLeft = 0;
        return { ok: true, state: next, cardType, outcome: 'win' };
      }
      next.guessesLeft = Math.max(0, next.guessesLeft - 1);
      if (next.guessesLeft === 0) {
        next.turn = opp;
        next.phase = 'clue';
        next.clue = null;
        return { ok: true, state: next, cardType, outcome: 'correct_end' };
      }
      return { ok: true, state: next, cardType, outcome: 'correct' };
    }

    if (cardType === opp) {
      next.remaining[opp] = Math.max(0, next.remaining[opp] - 1);
      if (next.remaining[opp] === 0) {
        next.winner = opp;
        next.phase = 'ended';
        next.reason = 'opponent_found_all';
        next.guessesLeft = 0;
        return { ok: true, state: next, cardType, outcome: 'opponent_win' };
      }
      next.turn = opp;
      next.phase = 'clue';
      next.clue = null;
      next.guessesLeft = 0;
      return { ok: true, state: next, cardType, outcome: 'opponent' };
    }

    next.turn = opp;
    next.phase = 'clue';
    next.clue = null;
    next.guessesLeft = 0;
    return { ok: true, state: next, cardType, outcome: 'neutral' };
  }

  function endTurn(state) {
    if (!state || state.phase !== 'guess') {
      return { ok: false, state, error: 'Không thể qua lượt lúc này.' };
    }
    const next = cloneState(state);
    next.turn = otherTeam(next.turn);
    next.phase = 'clue';
    next.clue = null;
    next.guessesLeft = 0;
    return { ok: true, state: next };
  }

  function getStatus(state) {
    if (!state) {
      return { phase: 'clue', turn: 'red', remaining: { red: 0, blue: 0 }, winner: null, reason: null };
    }
    return {
      phase: state.phase,
      turn: state.turn,
      remaining: { red: state.remaining.red, blue: state.remaining.blue },
      winner: state.winner,
      reason: state.reason
    };
  }

  function resolveIsSpymaster(state, isSpymasterOrPlayerId) {
    if (!state) return false;
    if (state.phase === 'ended') return true;
    if (typeof isSpymasterOrPlayerId === 'boolean') return isSpymasterOrPlayerId;
    if (isSpymasterOrPlayerId && typeof isSpymasterOrPlayerId === 'object') {
      if (typeof isSpymasterOrPlayerId.isSpymaster === 'boolean') {
        return isSpymasterOrPlayerId.isSpymaster;
      }
      if (typeof isSpymasterOrPlayerId.playerId === 'string') {
        const entry = state.roles && state.roles[isSpymasterOrPlayerId.playerId];
        return Boolean(entry && entry.role === 'spymaster');
      }
    }
    if (typeof isSpymasterOrPlayerId === 'string') {
      const entry = state.roles && state.roles[isSpymasterOrPlayerId];
      return Boolean(entry && entry.role === 'spymaster');
    }
    return false;
  }

  function getPlayerView(state, isSpymasterOrPlayerId = false) {
    if (!state) return null;
    const isSpymaster = resolveIsSpymaster(state, isSpymasterOrPlayerId);
    const revealed = state.revealed.slice(0, 25).map(Boolean);
    const types = state.types.slice(0, 25).map((t, i) => (isSpymaster || revealed[i] ? t : null));
    return {
      words: state.words.slice(0, 25),
      types,
      revealed,
      startingTeam: state.startingTeam,
      wordPack: state.wordPack,
      turn: state.turn,
      phase: state.phase,
      clue: state.clue ? { team: state.clue.team, word: state.clue.word, count: state.clue.count } : null,
      guessesLeft: state.guessesLeft,
      remaining: { red: state.remaining.red, blue: state.remaining.blue },
      clueHistory: state.clueHistory.map((c) => ({ team: c.team, word: c.word, count: c.count })),
      guessHistory: state.guessHistory.map((g) => ({ team: g.team, idx: g.idx, word: g.word, type: g.type })),
      lastRevealedIdx: state.lastRevealedIdx,
      winner: state.winner,
      reason: state.reason,
      roles: cloneRoles(state.roles),
      isSpymaster
    };
  }

  return {
    WORD_PACKS,
    createInitialState,
    cloneState,
    giveClue,
    guessCard,
    endTurn,
    getStatus,
    getPlayerView
  };
})();

export const codenamesGame = (() => {
  const EMBLEM_SVG = `
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <rect x="6" y="16" width="38" height="30" rx="5" transform="rotate(-7 25 31)" fill="#E9DFC9" stroke="#B7A384" stroke-width="2"/>
      <rect x="20" y="18" width="38" height="30" rx="5" transform="rotate(6 39 33)" fill="#FCF9F3" stroke="#9E3A2B" stroke-width="2"/>
      <path d="M12 18h18l4 5h20a3 3 0 0 1 3 3v22a4 4 0 0 1-4 4H12a4 4 0 0 1-4-4V22a4 4 0 0 1 4-4Z" fill="#DFC9A5" stroke="#6E5233" stroke-width="2"/>
      <rect x="13" y="29" width="16" height="10" rx="2.5" fill="#B5422E"/>
      <rect x="31" y="29" width="10" height="10" rx="2.5" fill="#216B7E"/>
      <rect x="43" y="29" width="9" height="10" rx="2.5" fill="#26201B"/>
      <rect x="13" y="41" width="39" height="5" rx="2" fill="#8C7352" opacity="0.5"/>
      <circle cx="46" cy="20" r="8" fill="#FCF9F3" stroke="#9E3A2B" stroke-width="2.5"/>
      <path d="m52 26 5 5" stroke="#9E3A2B" stroke-width="3" stroke-linecap="round"/>
      <circle cx="46" cy="20" r="3" fill="#216B7E"/>
    </svg>
  `.trim();

  const SKULL_SVG = `
    <svg viewBox="0 0 24 24" class="cn-skull-icon" aria-hidden="true">
      <path d="M12 2.5C7.6 2.5 4 5.9 4 10.1c0 2.5 1.2 4.7 3.1 6.1V19a1.5 1.5 0 0 0 1.5 1.5h1.2v-2h1.6v2h1.2v-2h1.6v2h1.2A1.5 1.5 0 0 0 16.9 19v-2.8c1.9-1.4 3.1-3.6 3.1-6.1 0-4.2-3.6-7.6-8-7.6Zm-3.1 9.1a1.9 1.9 0 1 1 0-3.8 1.9 1.9 0 0 1 0 3.8Zm6.2 0a1.9 1.9 0 1 1 0-3.8 1.9 1.9 0 0 1 0 3.8Z" fill="currentColor"/>
    </svg>
  `.trim();

  const EYE_SVG = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/>
      <circle cx="12" cy="12" r="3" fill="none" stroke="currentColor" stroke-width="2"/>
    </svg>
  `.trim();

  const EYE_OFF_SVG = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M10.6 5.1A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.2M6.2 6.2A17 17 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 5.8-1.8M3 3l18 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
    </svg>
  `.trim();

  const RULES_HTML = `
    <h4>Mục tiêu</h4>
    <p>Hai đội <strong>Đỏ</strong> và <strong>Xanh</strong> cùng tìm đủ các mật mã của đội mình trên bảng 25 thẻ (đội đi trước có 9 thẻ, đội sau có 8 thẻ) trước đối thủ.</p>
    <h4>Luật chơi cơ bản</h4>
    <ul>
      <li>Mỗi đội cử 1 <strong>Đội trưởng</strong> (biết bản đồ mật mã) và các <strong>Đặc vụ</strong> (đoán thẻ).</li>
      <li>Đến lượt, Đội trưởng đưa ra <strong>1 gợi ý</strong> kèm <strong>số lượng</strong> thẻ liên quan (ví dụ: <em>"Ẩm thực · 2"</em>).</li>
      <li>Đặc vụ đoán từng thẻ; đoán đúng đội mình được đoán tiếp tối đa <strong>số lượng + 1</strong> lượt (chọn <code>0</code> để đoán không giới hạn).</li>
      <li>Đoán trúng thẻ <strong>Trung tính</strong> hoặc thẻ <strong>đối thủ</strong> sẽ kết thúc lượt ngay.</li>
      <li><strong>Sát thủ (mực đen)</strong>: đội nào lật trúng sẽ thua lập tức!</li>
    </ul>
    <h4>Chế độ nhiều máy</h4>
    <p>Trong Phòng nhiều máy, hãy chọn đội (Đỏ/Xanh) và vai trò (Đội trưởng/Đặc vụ). Chỉ Đội trưởng mới nhận được màu thẻ bí mật — Đặc vụ hoàn toàn không thấy dữ liệu chưa lật.</p>
  `;

  function escapeText(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function teamLabel(team) {
    return team === 'red' ? 'Đội Đỏ' : 'Đội Xanh';
  }

  function teamShort(team) {
    return team === 'red' ? 'Đỏ' : 'Xanh';
  }

  function assignDefaultRoles(players, existingRoles = {}) {
    const roles = {};
    const list = Array.isArray(players) ? players : [];
    const redIds = [];
    const blueIds = [];

    for (const p of list) {
      if (existingRoles[p.id]) {
        roles[p.id] = { ...existingRoles[p.id] };
        if (roles[p.id].team === 'red') redIds.push(p.id);
        else blueIds.push(p.id);
      }
    }

    for (const p of list) {
      if (!roles[p.id]) {
        const team = redIds.length <= blueIds.length ? 'red' : 'blue';
        const teamHasSpy = Object.values(roles).some((r) => r.team === team && r.role === 'spymaster');
        roles[p.id] = { team, role: teamHasSpy ? 'operative' : 'spymaster' };
        if (team === 'red') redIds.push(p.id);
        else blueIds.push(p.id);
      }
    }
    return roles;
  }

  function mount(container, config, api, savedState) {
    const room = api && api.room && api.room.isRoom ? api.room : null;
    const isRoom = Boolean(room);
    const isHost = !isRoom || Boolean(room.isHost);
    const myId = isRoom ? room.myId : (api?.currentUser?.id || 'local');

    let destroyed = false;
    let state = null;
    let view = null;
    let localSpymaster = false;
    let undoStack = [];
    let clueDraft = '';
    let countDraft = 2;
    let historyOpen = false;
    let reportedGameOver = false;
    const unsubs = [];

    function initFreshState(keepRoles = null) {
      const roles = isRoom
        ? assignDefaultRoles(room.players || [], keepRoles || {})
        : {};
      return CodenamesEngine.createInitialState({
        startingTeam: config?.startingTeam || 'random',
        wordPack: config?.wordPack || 'all',
        roles
      });
    }

    if (isRoom) {
      if (isHost) {
        state = initFreshState();
        view = CodenamesEngine.getPlayerView(state, myId);
      } else {
        view = null;
      }
    } else if (savedState && savedState.state && Array.isArray(savedState.state.words) && savedState.state.words.length === 25) {
      state = CodenamesEngine.cloneState(savedState.state);
      localSpymaster = false;
      view = CodenamesEngine.getPlayerView(state, localSpymaster);
      reportedGameOver = state.phase === 'ended';
    } else {
      state = initFreshState();
      view = CodenamesEngine.getPlayerView(state, localSpymaster);
    }

    function pushUndoSnapshot() {
      if (isRoom || !state) return;
      undoStack.push(CodenamesEngine.cloneState(state));
      if (undoStack.length > 30) undoStack.shift();
    }

    function persistLocal() {
      if (isRoom || !state || !api?.saveState) return;
      if (state.phase === 'ended') {
        api.saveState(null);
      } else {
        api.saveState({ state: CodenamesEngine.cloneState(state) });
      }
    }

    function syncRoomViews() {
      if (!isRoom || !isHost || !state) return;
      view = CodenamesEngine.getPlayerView(state, myId);
      room.broadcastView((peerId) => ({
        kind: 'codenames-view',
        payload: CodenamesEngine.getPlayerView(state, peerId)
      }));
    }

    function checkGameOver(currentView) {
      if (!currentView || currentView.phase !== 'ended' || reportedGameOver) return;
      reportedGameOver = true;
      api?.playSound?.('win');
      api?.vibrate?.([30, 50, 30]);

      const winTeam = currentView.winner;
      const winName = teamLabel(winTeam);
      let subtitle = `${winName} đã tìm hết mật mã của đội mình!`;
      if (currentView.reason === 'assassin') {
        subtitle = `${teamLabel(winTeam === 'red' ? 'blue' : 'red')} lật trúng Sát thủ — ${winName} chiến thắng!`;
      } else if (currentView.reason === 'opponent_found_all') {
        subtitle = `Đối thủ vô tình lật hộ thẻ cuối cùng giúp ${winName} chiến thắng!`;
      }

      let result = 'pvp';
      if (isRoom && currentView.roles && currentView.roles[myId]) {
        result = currentView.roles[myId].team === winTeam ? 'win' : 'loss';
      }

      const summary = `Thẻ còn lại — Đỏ: ${currentView.remaining.red} · Xanh: ${currentView.remaining.blue} · Số lượt gợi ý: ${currentView.clueHistory.length}`;
      api?.onGameOver?.({
        result,
        title: `${winName} chiến thắng!`,
        subtitle,
        summary
      });
    }

    function getMyRole(currentView) {
      if (!isRoom) return { team: currentView?.turn || 'red', role: localSpymaster ? 'spymaster' : 'operative' };
      const r = currentView && currentView.roles && currentView.roles[myId];
      if (r) return r;
      return { team: 'red', role: 'operative' };
    }

    function buildHud(currentView) {
      if (!currentView) {
        api?.updateHud?.({
          topPlayer: { name: 'Đội Đỏ', avatar: 'Đ', color: '#B5422E', score: '—', active: false },
          bottomPlayer: { name: 'Đội Xanh', avatar: 'X', color: '#216B7E', score: '—', active: false },
          statusText: 'Đang chờ chủ phòng chia thẻ...',
          canUndo: false
        });
        return;
      }

      const redCount = isRoom && currentView.roles
        ? Object.values(currentView.roles).filter((r) => r.team === 'red').length
        : 0;
      const blueCount = isRoom && currentView.roles
        ? Object.values(currentView.roles).filter((r) => r.team === 'blue').length
        : 0;

      let statusText = '';
      if (currentView.phase === 'ended') {
        statusText = `${teamLabel(currentView.winner)} thắng${currentView.reason === 'assassin' ? ' (trúng Sát thủ)' : ''}!`;
      } else if (currentView.phase === 'clue') {
        statusText = `${teamLabel(currentView.turn)} · Chờ Đội trưởng gợi ý`;
      } else {
        const clueText = currentView.clue
          ? `${currentView.clue.word} (${currentView.clue.count === 0 ? '∞' : currentView.clue.count})`
          : '';
        statusText = `${teamLabel(currentView.turn)} đoán ${clueText} · còn ${currentView.guessesLeft} lượt`;
      }

      api?.updateHud?.({
        topPlayer: {
          name: 'Đội Đỏ',
          avatar: 'Đ',
          color: '#B5422E',
          score: `${currentView.remaining.red}`,
          active: currentView.turn === 'red' && currentView.phase !== 'ended',
          capturedHtml: isRoom ? `${redCount} thành viên` : (currentView.startingTeam === 'red' ? 'Đi trước (9 thẻ)' : '8 thẻ mật mã')
        },
        bottomPlayer: {
          name: 'Đội Xanh',
          avatar: 'X',
          color: '#216B7E',
          score: `${currentView.remaining.blue}`,
          active: currentView.turn === 'blue' && currentView.phase !== 'ended',
          capturedHtml: isRoom ? `${blueCount} thành viên` : (currentView.startingTeam === 'blue' ? 'Đi trước (9 thẻ)' : '8 thẻ mật mã')
        },
        statusText,
        canUndo: !isRoom && undoStack.length > 0
      });
    }

    const root = document.createElement('div');
    root.className = 'cn-root';
    container.innerHTML = '';
    container.appendChild(root);

    function applyHostAction(fromId, action) {
      if (!isHost || !state || !action || typeof action !== 'object') return;

      if (action.type === 'setRole') {
        const team = action.team === 'blue' ? 'blue' : 'red';
        const role = action.role === 'spymaster' ? 'spymaster' : 'operative';
        state.roles = { ...state.roles, [fromId]: { team, role } };
        if (isRoom) syncRoomViews();
        render();
        return;
      }

      const actorRole = isRoom ? (state.roles[fromId] || null) : null;

      if (action.type === 'giveClue') {
        if (isRoom && (!actorRole || actorRole.team !== state.turn || actorRole.role !== 'spymaster')) {
          return;
        }
        if (!isRoom) pushUndoSnapshot();
        const res = CodenamesEngine.giveClue(state, action.word, action.count);
        if (!res.ok) {
          if (fromId === myId) {
            api?.playSound?.('invalid');
            api?.showToast?.(res.error);
          }
          if (!isRoom) undoStack.pop();
          return;
        }
        state = res.state;
        clueDraft = '';
        api?.playSound?.('flip');
        api?.vibrate?.(12);
        if (isRoom) syncRoomViews();
        else {
          view = CodenamesEngine.getPlayerView(state, localSpymaster);
          persistLocal();
        }
        render();
        return;
      }

      if (action.type === 'guess') {
        if (isRoom && (!actorRole || actorRole.team !== state.turn || actorRole.role !== 'operative')) {
          return;
        }
        if (!isRoom) pushUndoSnapshot();
        const res = CodenamesEngine.guessCard(state, action.idx);
        if (!res.ok) {
          if (fromId === myId) api?.playSound?.('invalid');
          if (!isRoom) undoStack.pop();
          return;
        }
        state = res.state;
        if (res.outcome === 'assassin') {
          api?.playSound?.('check');
          api?.vibrate?.([60, 40, 60]);
        } else if (res.outcome === 'correct' || res.outcome === 'correct_end' || res.outcome === 'win') {
          api?.playSound?.('capture');
          api?.vibrate?.(16);
        } else {
          api?.playSound?.('woodTap');
          api?.vibrate?.(10);
        }
        if (isRoom) syncRoomViews();
        else {
          view = CodenamesEngine.getPlayerView(state, localSpymaster);
          persistLocal();
        }
        render();
        checkGameOver(view);
        return;
      }

      if (action.type === 'endTurn') {
        if (isRoom && (!actorRole || actorRole.team !== state.turn)) {
          return;
        }
        if (!isRoom) pushUndoSnapshot();
        const res = CodenamesEngine.endTurn(state);
        if (!res.ok) {
          if (!isRoom) undoStack.pop();
          return;
        }
        state = res.state;
        api?.playSound?.('woodTap');
        api?.vibrate?.(10);
        if (isRoom) syncRoomViews();
        else {
          view = CodenamesEngine.getPlayerView(state, localSpymaster);
          persistLocal();
        }
        render();
      }
    }

    function sendOrApply(action) {
      if (isRoom && !isHost) {
        room.sendAction(action);
      } else {
        applyHostAction(myId, action);
      }
    }

    function handleToggleSpymaster() {
      if (isRoom) return;
      if (localSpymaster) {
        localSpymaster = false;
        view = CodenamesEngine.getPlayerView(state, false);
        api?.playSound?.('flip');
        render();
        return;
      }
      if (typeof api?.openChoiceModal === 'function') {
        api.openChoiceModal({
          title: 'Chỉ Đội Trưởng mới được xem bản đồ mật mã!',
          choices: [
            { value: 'cancel', label: 'Quay lại (giữ bí mật)' },
            { value: 'confirm', label: 'Tôi là Đội Trưởng — Xem bản đồ' }
          ]
        }).then((choice) => {
          if (destroyed || choice !== 'confirm') return;
          localSpymaster = true;
          view = CodenamesEngine.getPlayerView(state, true);
          api?.playSound?.('flip');
          render();
        });
      } else {
        localSpymaster = true;
        view = CodenamesEngine.getPlayerView(state, true);
        render();
      }
    }

    function renderClueBar(v, myRole) {
      const bar = document.createElement('div');
      bar.className = `cn-clue-bar is-${v.turn}`;

      if (v.phase === 'ended') {
        const msg = document.createElement('div');
        msg.className = 'cn-clue-ended';
        msg.innerHTML = `<strong>${escapeText(teamLabel(v.winner))} thắng!</strong> <span>${
          v.reason === 'assassin' ? 'Đã trúng thẻ Sát thủ' : 'Đã mở hết mật mã'
        }</span>`;
        bar.appendChild(msg);
        return bar;
      }

      if (v.phase === 'clue') {
        const canGiveClue = !isRoom || (myRole.team === v.turn && myRole.role === 'spymaster');
        if (!canGiveClue) {
          const wait = document.createElement('div');
          wait.className = 'cn-clue-wait';
          wait.innerHTML = `<span class="cn-dot is-${v.turn}"></span>Chờ Đội trưởng <strong>${teamShort(v.turn)}</strong> ra gợi ý...`;
          bar.appendChild(wait);
          return bar;
        }

        const form = document.createElement('form');
        form.className = 'cn-clue-form';
        form.autocomplete = 'off';

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'cn-clue-input';
        input.maxLength = 28;
        input.placeholder = `Gợi ý cho ${teamLabel(v.turn)}...`;
        input.value = clueDraft;
        input.addEventListener('input', () => {
          clueDraft = input.value;
        });

        const select = document.createElement('select');
        select.className = 'cn-count-select';
        select.setAttribute('aria-label', 'Số thẻ mật mã');
        for (let n = 1; n <= 9; n += 1) {
          const opt = document.createElement('option');
          opt.value = String(n);
          opt.textContent = String(n);
          if (n === countDraft) opt.selected = true;
          select.appendChild(opt);
        }
        const optZero = document.createElement('option');
        optZero.value = '0';
        optZero.textContent = '∞';
        if (countDraft === 0) optZero.selected = true;
        select.appendChild(optZero);
        select.addEventListener('change', () => {
          countDraft = Number(select.value);
        });

        const submitBtn = document.createElement('button');
        submitBtn.type = 'submit';
        submitBtn.className = `cn-send-btn is-${v.turn}`;
        submitBtn.textContent = 'Gửi';

        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const val = input.value.trim();
          if (!val) {
            api?.playSound?.('invalid');
            api?.showToast?.('Hãy nhập từ gợi ý trước khi gửi.');
            input.focus();
            return;
          }
          sendOrApply({ type: 'giveClue', word: val, count: Number(select.value) });
        });

        form.appendChild(input);
        form.appendChild(select);
        form.appendChild(submitBtn);
        bar.appendChild(form);
        return bar;
      }

      // Guessing phase
      const guessRow = document.createElement('div');
      guessRow.className = 'cn-clue-active';

      const badge = document.createElement('div');
      badge.className = 'cn-clue-badge-wrap';
      const countDisp = v.clue ? (v.clue.count === 0 ? '∞' : v.clue.count) : '';
      badge.innerHTML = `
        <span class="cn-clue-word">${escapeText(v.clue?.word || '')}</span>
        <span class="cn-clue-num is-${v.turn}">${escapeText(countDisp)}</span>
        <span class="cn-guesses-left">còn ${v.guessesLeft}</span>
      `;
      guessRow.appendChild(badge);

      const canEndTurn = !isRoom || (myRole.team === v.turn && myRole.role === 'operative');
      if (canEndTurn) {
        const passBtn = document.createElement('button');
        passBtn.type = 'button';
        passBtn.className = 'cn-pass-btn';
        passBtn.textContent = 'Qua lượt';
        passBtn.addEventListener('click', () => {
          sendOrApply({ type: 'endTurn' });
        });
        guessRow.appendChild(passBtn);
      }

      bar.appendChild(guessRow);
      return bar;
    }

    function renderRoleBar(myRole) {
      const wrap = document.createElement('div');
      wrap.className = 'cn-role-bar';

      const teamGroup = document.createElement('div');
      teamGroup.className = 'cn-pill-group';
      for (const t of ['red', 'blue']) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `cn-role-pill is-team-${t}${myRole.team === t ? ' is-selected' : ''}`;
        btn.textContent = t === 'red' ? 'Đỏ' : 'Xanh';
        btn.addEventListener('click', () => {
          sendOrApply({ type: 'setRole', team: t, role: myRole.role });
        });
        teamGroup.appendChild(btn);
      }

      const roleGroup = document.createElement('div');
      roleGroup.className = 'cn-pill-group';
      for (const r of [
        { id: 'operative', label: 'Đặc vụ' },
        { id: 'spymaster', label: 'Đội trưởng' }
      ]) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `cn-role-pill${myRole.role === r.id ? ' is-selected-neutral' : ''}`;
        btn.textContent = r.label;
        btn.addEventListener('click', () => {
          sendOrApply({ type: 'setRole', team: myRole.team, role: r.id });
        });
        roleGroup.appendChild(btn);
      }

      wrap.appendChild(teamGroup);
      wrap.appendChild(roleGroup);
      return wrap;
    }

    function render() {
      if (destroyed) return;
      root.innerHTML = '';

      if (!view) {
        buildHud(null);
        const loading = document.createElement('div');
        loading.className = 'cn-loading';
        loading.textContent = 'Đang đồng bộ bàn Mật Danh từ chủ phòng...';
        root.appendChild(loading);
        return;
      }

      const v = view;
      const myRole = getMyRole(v);
      buildHud(v);

      if (isRoom) {
        root.appendChild(renderRoleBar(myRole));
      }

      root.appendChild(renderClueBar(v, myRole));

      // 5x5 Dossier grid
      const grid = document.createElement('div');
      grid.className = `cn-grid${v.isSpymaster ? ' is-spymaster-view' : ''}`;
      grid.setAttribute('role', 'grid');
      grid.setAttribute('aria-label', 'Bảng 25 mật mã');

      const canGuess =
        v.phase === 'guess' &&
        (!isRoom || (myRole.team === v.turn && myRole.role === 'operative')) &&
        !(!isRoom && localSpymaster);

      for (let i = 0; i < 25; i += 1) {
        const word = v.words[i];
        const revealed = Boolean(v.revealed[i]);
        const cardType = v.types[i];

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cn-card';
        if (revealed) {
          btn.classList.add('is-revealed', `is-type-${cardType || 'neutral'}`);
          if (i === v.lastRevealedIdx) btn.classList.add('is-just-revealed');
        } else if (v.isSpymaster && cardType) {
          btn.classList.add('is-spy-hint', `is-type-${cardType}`);
        }
        if (!canGuess && !revealed) {
          btn.classList.add('is-locked');
        }

        btn.disabled = revealed || !canGuess;
        btn.setAttribute('aria-label', `${word}${revealed ? ' (đã lật)' : ''}`);

        const inner = document.createElement('span');
        inner.className = 'cn-card-inner';

        if (cardType === 'assassin' && (revealed || v.isSpymaster)) {
          const mark = document.createElement('span');
          mark.className = 'cn-card-mark';
          mark.innerHTML = SKULL_SVG;
          inner.appendChild(mark);
        } else if (v.isSpymaster && !revealed && cardType) {
          const pip = document.createElement('span');
          pip.className = `cn-spy-pip is-${cardType}`;
          inner.appendChild(pip);
        }

        const label = document.createElement('span');
        label.className = 'cn-card-word';
        if (word.length >= 10) label.classList.add('is-long');
        else if (word.length >= 7) label.classList.add('is-med');
        label.textContent = word;
        inner.appendChild(label);

        btn.appendChild(inner);
        btn.addEventListener('click', () => {
          if (revealed || !canGuess) return;
          sendOrApply({ type: 'guess', idx: i });
        });

        grid.appendChild(btn);
      }

      root.appendChild(grid);

      // Compact bottom controls
      const footer = document.createElement('div');
      footer.className = 'cn-footer';

      if (!isRoom) {
        const spyBtn = document.createElement('button');
        spyBtn.type = 'button';
        spyBtn.className = `cn-spy-toggle${localSpymaster ? ' is-active' : ''}`;
        spyBtn.innerHTML = `${localSpymaster ? EYE_OFF_SVG : EYE_SVG}<span>${localSpymaster ? 'Ẩn bản đồ mật mã' : 'Đội Trưởng'}</span>`;
        spyBtn.addEventListener('click', handleToggleSpymaster);
        footer.appendChild(spyBtn);
      } else {
        const statusChip = document.createElement('div');
        statusChip.className = 'cn-room-chip';
        statusChip.innerHTML = `<span class="cn-dot is-${myRole.team}"></span>Bạn: ${teamShort(myRole.team)} · ${myRole.role === 'spymaster' ? 'Đội trưởng' : 'Đặc vụ'}`;
        footer.appendChild(statusChip);
      }

      const histBtn = document.createElement('button');
      histBtn.type = 'button';
      histBtn.className = 'cn-hist-btn';
      const lastClue = v.clueHistory.length > 0 ? v.clueHistory[v.clueHistory.length - 1] : null;
      histBtn.textContent = lastClue
        ? `Lịch sử (${v.clueHistory.length})`
        : 'Chưa có gợi ý';
      histBtn.disabled = v.clueHistory.length === 0;
      histBtn.addEventListener('click', () => {
        historyOpen = !historyOpen;
        render();
      });
      footer.appendChild(histBtn);
      root.appendChild(footer);

      if (historyOpen && v.clueHistory.length > 0) {
        const drawer = document.createElement('div');
        drawer.className = 'cn-history-strip';
        const recent = v.clueHistory.slice().reverse();
        for (const item of recent) {
          const pill = document.createElement('span');
          pill.className = `cn-history-pill is-${item.team}`;
          pill.textContent = `${item.word} · ${item.count === 0 ? '∞' : item.count}`;
          drawer.appendChild(pill);
        }
        root.appendChild(drawer);
      }
    }

    if (isRoom) {
      if (isHost) {
        unsubs.push(room.onAction((fromId, action) => {
          if (destroyed) return;
          applyHostAction(fromId, action);
        }));
        unsubs.push(room.onPlayersChange((players) => {
          if (destroyed || !state) return;
          state.roles = assignDefaultRoles(players, state.roles);
          syncRoomViews();
          render();
        }));
        syncRoomViews();
      } else {
        unsubs.push(room.onView((msg) => {
          if (destroyed) return;
          const payload = msg && msg.kind === 'codenames-view' ? msg.payload : msg;
          if (!payload || !Array.isArray(payload.words)) return;
          view = payload;
          render();
          checkGameOver(view);
        }));
      }
    }

    render();

    return {
      undo() {
        if (isRoom || undoStack.length === 0) return;
        state = undoStack.pop();
        reportedGameOver = false;
        view = CodenamesEngine.getPlayerView(state, localSpymaster);
        persistLocal();
        api?.playSound?.('woodTap');
        render();
      },
      restart() {
        if (isRoom && !isHost) {
          api?.showToast?.('Chỉ chủ phòng mới tạo được ván mới.');
          return;
        }
        undoStack = [];
        clueDraft = '';
        historyOpen = false;
        reportedGameOver = false;
        localSpymaster = false;
        const keepRoles = isRoom && state ? state.roles : null;
        state = initFreshState(keepRoles);
        if (isRoom) {
          syncRoomViews();
        } else {
          view = CodenamesEngine.getPlayerView(state, false);
          persistLocal();
        }
        api?.playSound?.('flip');
        render();
      },
      destroy() {
        destroyed = true;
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
    id: 'codenames',
    name: 'Mật Danh',
    subtitle: 'Gợi ý 1 từ dẫn đội tìm 25 mật mã',
    category: 'party',
    categories: ['party', 'strategy'],
    playersLabel: '4–10 người',
    durationLabel: '10–20 phút',
    accentColor: '#9E3A2B',
    supportsRoom: true,
    minRoomPlayers: 4,
    maxRoomPlayers: 10,
    iconSvg: EMBLEM_SVG,
    rulesHtml: RULES_HTML,
    setupOptions: [
      {
        key: 'startingTeam',
        label: 'Đội đi trước',
        type: 'segmented',
        defaultValue: 'random',
        options: [
          { value: 'random', label: 'Ngẫu nhiên' },
          { value: 'red', label: 'Đỏ trước' },
          { value: 'blue', label: 'Xanh trước' }
        ]
      },
      {
        key: 'wordPack',
        label: 'Bộ từ vựng',
        type: 'segmented',
        defaultValue: 'all',
        options: [
          { value: 'all', label: 'Tổng hợp' },
          { value: 'vietnam', label: 'Việt Nam' },
          { value: 'classic', label: 'Kinh điển' }
        ]
      }
    ],
    mount
  };
})();

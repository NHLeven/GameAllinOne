import { storage } from './storage.js';

export const account = (() => {
  const ACCOUNTS_KEY = 'accounts_db';
  const ACTIVE_ID_KEY = 'active_account_id';
  const GUEST_KEY = 'guest_profile';
  const HISTORY_LIMIT = 40;
  const FOLK_GAME_IDS = ['oanquan', 'coganh', 'cohum', 'baucua'];
  const AVATARS = ['🐉', '🪷', '🐯', '🐺', '🐃', '🦊', '🐇', '🐓', '🐟', '🏮'];
  const CHARACTER_IDS = ['scholar', 'heroine', 'detective', 'master', 'traveler', 'tea_master'];

  const ACHIEVEMENTS = [
    {
      id: 'first_game',
      icon: '🎲',
      title: 'Khai Cuộc Đầu Tiên',
      desc: 'Chơi xong 1 ván bất kỳ',
      target: 1,
      progress: (ctx) => ctx.totalPlayed,
      check: (ctx) => ctx.totalPlayed >= 1
    },
    {
      id: 'first_win',
      icon: '🥇',
      title: 'Chiến Thắng Đầu Tay',
      desc: 'Thắng 1 ván trước máy hoặc đối thủ',
      target: 1,
      progress: (ctx) => ctx.totalWins,
      check: (ctx) => ctx.totalWins >= 1
    },
    {
      id: 'win_streak_3',
      icon: '🔥',
      title: 'Chuỗi Thắng Tam Liên',
      desc: 'Thắng liên tiếp 3 ván',
      target: 3,
      progress: (ctx) => ctx.user.bestStreak || 0,
      check: (ctx) => (ctx.user.bestStreak || 0) >= 3
    },
    {
      id: 'win_10',
      icon: '🏆',
      title: 'Cao Thủ Quán Trà',
      desc: 'Đạt tổng cộng 10 trận thắng',
      target: 10,
      progress: (ctx) => ctx.totalWins,
      check: (ctx) => ctx.totalWins >= 10
    },
    {
      id: 'explorer_5',
      icon: '🧭',
      title: 'Du Ngoạn Ngũ Cờ',
      desc: 'Đã chơi ít nhất 5 trò chơi khác nhau',
      target: 5,
      progress: (ctx) => ctx.uniqueGamesPlayed,
      check: (ctx) => ctx.uniqueGamesPlayed >= 5
    },
    {
      id: 'folk_master',
      icon: '🏮',
      title: 'Bậc Thầy Dân Gian',
      desc: 'Thắng 3 ván ở nhóm trò chơi Dân gian',
      target: 3,
      progress: (ctx) => ctx.user.folkWins || 0,
      check: (ctx) => (ctx.user.folkWins || 0) >= 3
    },
    {
      id: 'strategy_master',
      icon: '♟️',
      title: 'Kỳ Thủ Chiến Thuật',
      desc: 'Thắng 3 ván ở nhóm trò chơi Chiến thuật',
      target: 3,
      progress: (ctx) => ctx.user.strategyWins || 0,
      check: (ctx) => (ctx.user.strategyWins || 0) >= 3
    },
    {
      id: 'party_host',
      icon: '🎉',
      title: 'Thủ Lĩnh Tụ Họp',
      desc: 'Hoàn thành 1 ván nhóm Tụ họp hoặc mở phòng nhiều máy',
      target: 1,
      progress: (ctx) => (ctx.user.partyPlays || 0) + (ctx.user.roomsHosted || 0),
      check: (ctx) => (ctx.user.partyPlays || 0) + (ctx.user.roomsHosted || 0) >= 1
    },
    {
      id: 'time_10m',
      icon: '🍵',
      title: 'Ngồi Quán Đủ Lâu',
      desc: 'Tổng thời gian chơi đạt 10 phút',
      target: 600,
      progress: (ctx) => ctx.user.totalPlaySec || 0,
      check: (ctx) => (ctx.user.totalPlaySec || 0) >= 600
    },
    {
      id: 'time_60m',
      icon: '👑',
      title: 'Tri Kỷ Bàn Cờ',
      desc: 'Tổng thời gian chơi đạt 1 giờ',
      target: 3600,
      progress: (ctx) => ctx.user.totalPlaySec || 0,
      check: (ctx) => (ctx.user.totalPlaySec || 0) >= 3600
    },
    {
      id: 'all_folk',
      icon: '🪷',
      title: 'Bảo Tồn Di Sản',
      desc: 'Chơi qua cả 4 trò dân gian: Ô Ăn Quan, Cờ Gánh, Cờ Hùm, Bầu Cua',
      target: 4,
      progress: (ctx) => ctx.folkPlayedCount,
      check: (ctx) => ctx.folkPlayedCount >= 4
    },
    {
      id: 'account_keeper',
      icon: '📜',
      title: 'Ghi Danh Hội Quán',
      desc: 'Tạo tài khoản cá nhân để lưu thành tích',
      target: 1,
      progress: (ctx) => (ctx.user.isGuest ? 0 : 1),
      check: (ctx) => !ctx.user.isGuest
    },
    {
      id: 'detective_ace',
      icon: '🔍',
      title: 'Thám Tử Lừng Danh',
      desc: 'Phá thành công ít nhất 1 vụ án Trinh thám',
      target: 1,
      progress: (ctx) => ctx.user.mysteryWins || 0,
      check: (ctx) => (ctx.user.mysteryWins || 0) >= 1
    },
    {
      id: 'board_tycoon',
      icon: '🏰',
      title: 'Ông Trùm & Nhà Khai Phá',
      desc: 'Thắng 1 ván Cờ Tỷ Phú hoặc Đảo Catan',
      target: 1,
      progress: (ctx) => ctx.user.tycoonWins || 0,
      check: (ctx) => (ctx.user.tycoonWins || 0) >= 1
    }
  ];

  // Pure-JS deterministic salted avalanche hash (no DOM/WebCrypto dependency)
  function hashPin(pin, salt = 'hoicoviet') {
    const input = `hcv::${String(salt)}::${String(pin)}::v1`;
    let h1 = 0x811c9dc5 >>> 0;
    let h2 = 0x9e3779b9 >>> 0;
    for (let round = 0; round < 64; round++) {
      for (let i = 0; i < input.length; i++) {
        const ch = input.charCodeAt(i);
        h1 ^= (ch + round * 31) & 0xff;
        h1 = Math.imul(h1, 0x01000193) >>> 0;
        h2 ^= (ch ^ (h1 >>> 13)) + i * 17 + round;
        h2 = Math.imul(h2 ^ (h2 >>> 15), 0x85ebca6b) >>> 0;
      }
      h1 = Math.imul(h1 ^ (h2 >>> 11), 0xc2b2ae35) >>> 0;
      h2 = Math.imul(h2 ^ (h1 >>> 7), 0x27d4eb2f) >>> 0;
    }
    return h1.toString(16).padStart(8, '0') + h2.toString(16).padStart(8, '0');
  }

  function encodeBase64Utf8(str) {
    if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
      return Buffer.from(str, 'utf8').toString('base64');
    }
    const bytes = new TextEncoder().encode(str);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) {
      bin += String.fromCharCode(bytes[i]);
    }
    return btoa(bin);
  }

  function decodeBase64Utf8(b64) {
    const clean = String(b64 || '').trim().replace(/\s+/g, '');
    if (typeof Buffer !== 'undefined' && typeof Buffer.from === 'function') {
      return Buffer.from(clean, 'base64').toString('utf8');
    }
    const bin = atob(clean);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) {
      bytes[i] = bin.charCodeAt(i);
    }
    return new TextDecoder().decode(bytes);
  }

  function createEmptyRecord({ id, username, displayName, avatar, characterId = 'scholar', isGuest }) {
    return {
      id,
      username,
      displayName: displayName || (isGuest ? 'Khách' : username),
      avatar: AVATARS.includes(avatar) ? avatar : '🪷',
      characterId: CHARACTER_IDS.includes(characterId) ? characterId : 'scholar',
      isGuest: Boolean(isGuest),
      pinHash: '',
      pinSalt: '',
      createdAt: Date.now(),
      totalPlaySec: 0,
      winStreak: 0,
      bestStreak: 0,
      perGamePlaySec: {},
      history: [],
      unlockedAchievements: {},
      roomsHosted: 0,
      folkWins: 0,
      strategyWins: 0,
      partyPlays: 0,
      mysteryWins: 0,
      tycoonWins: 0
    };
  }

  function normalizeRecord(raw, fallbackGuest = false) {
    const base = createEmptyRecord({
      id: raw?.id || (fallbackGuest ? 'guest' : 'acc_unknown'),
      username: raw?.username || (fallbackGuest ? 'guest' : 'user'),
      displayName: raw?.displayName || (fallbackGuest ? 'Khách' : raw?.username || 'Kỳ thủ'),
      avatar: raw?.avatar || '🪷',
      characterId: raw?.characterId || 'scholar',
      isGuest: fallbackGuest ? true : Boolean(raw?.isGuest)
    });
    const perGamePlaySec = raw?.perGamePlaySec && typeof raw.perGamePlaySec === 'object' && !Array.isArray(raw.perGamePlaySec)
      ? { ...raw.perGamePlaySec }
      : {};
    const unlockedAchievements = raw?.unlockedAchievements && typeof raw.unlockedAchievements === 'object' && !Array.isArray(raw.unlockedAchievements)
      ? { ...raw.unlockedAchievements }
      : {};
    const history = Array.isArray(raw?.history) ? raw.history.slice(0, HISTORY_LIMIT) : [];
    return {
      ...base,
      pinHash: typeof raw?.pinHash === 'string' ? raw.pinHash : '',
      pinSalt: typeof raw?.pinSalt === 'string' ? raw.pinSalt : '',
      createdAt: Number(raw?.createdAt) || base.createdAt,
      totalPlaySec: Math.max(0, Math.floor(Number(raw?.totalPlaySec) || 0)),
      winStreak: Math.max(0, Math.floor(Number(raw?.winStreak) || 0)),
      bestStreak: Math.max(0, Math.floor(Number(raw?.bestStreak) || 0)),
      perGamePlaySec,
      history,
      unlockedAchievements,
      roomsHosted: Math.max(0, Math.floor(Number(raw?.roomsHosted) || 0)),
      folkWins: Math.max(0, Math.floor(Number(raw?.folkWins) || 0)),
      strategyWins: Math.max(0, Math.floor(Number(raw?.strategyWins) || 0)),
      partyPlays: Math.max(0, Math.floor(Number(raw?.partyPlays) || 0)),
      mysteryWins: Math.max(0, Math.floor(Number(raw?.mysteryWins) || 0)),
      tycoonWins: Math.max(0, Math.floor(Number(raw?.tycoonWins) || 0))
    };
  }

  function sanitizeUser(rec) {
    return {
      id: rec.id,
      username: rec.username,
      displayName: rec.displayName,
      avatar: rec.avatar,
      characterId: CHARACTER_IDS.includes(rec.characterId) ? rec.characterId : 'scholar',
      isGuest: Boolean(rec.isGuest),
      hasPin: Boolean(rec.pinHash),
      createdAt: rec.createdAt,
      totalPlaySec: rec.totalPlaySec,
      winStreak: rec.winStreak,
      bestStreak: rec.bestStreak,
      perGamePlaySec: { ...rec.perGamePlaySec },
      history: rec.history.map((h) => ({ ...h })),
      unlockedAchievements: { ...rec.unlockedAchievements },
      roomsHosted: rec.roomsHosted,
      folkWins: rec.folkWins,
      strategyWins: rec.strategyWins,
      partyPlays: rec.partyPlays,
      mysteryWins: rec.mysteryWins,
      tycoonWins: rec.tycoonWins
    };
  }

  function readAccountsDb() {
    const db = storage.readJson(ACCOUNTS_KEY, {});
    return db && typeof db === 'object' && !Array.isArray(db) ? db : {};
  }

  function writeAccountsDb(db) {
    storage.writeJson(ACCOUNTS_KEY, db);
  }

  function readGuestRecord() {
    const raw = storage.readJson(GUEST_KEY, null);
    if (!raw || typeof raw !== 'object') {
      const fresh = createEmptyRecord({ id: 'guest', username: 'guest', displayName: 'Khách', avatar: '🪷', isGuest: true });
      return fresh;
    }
    return normalizeRecord(raw, true);
  }

  function writeGuestRecord(rec) {
    storage.writeJson(GUEST_KEY, normalizeRecord(rec, true));
  }

  function getActiveId() {
    const id = storage.readJson(ACTIVE_ID_KEY, 'guest');
    if (!id || id === 'guest') return 'guest';
    const db = readAccountsDb();
    return db[id] ? id : 'guest';
  }

  function readActiveRecord() {
    const id = getActiveId();
    if (id === 'guest') {
      if (storage.getScope() !== 'guest') storage.setScope('guest');
      return readGuestRecord();
    }
    const db = readAccountsDb();
    const raw = db[id];
    if (!raw) {
      storage.writeJson(ACTIVE_ID_KEY, 'guest');
      storage.setScope('guest');
      return readGuestRecord();
    }
    if (storage.getScope() !== id) storage.setScope(id);
    return normalizeRecord(raw, false);
  }

  function writeActiveRecord(rec) {
    if (rec.isGuest || rec.id === 'guest') {
      writeGuestRecord(rec);
    } else {
      const db = readAccountsDb();
      db[rec.id] = normalizeRecord(rec, false);
      writeAccountsDb(db);
    }
  }

  function buildContext(rec, explicitStats = null) {
    const stats = explicitStats || storage.getAllStats();
    let statsPlayed = 0;
    let statsWins = 0;
    const playedGameIds = new Set();

    for (const [gid, entry] of Object.entries(stats || {})) {
      const p = Number(entry?.played) || 0;
      const w = Number(entry?.wins) || 0;
      statsPlayed += p;
      statsWins += w;
      if (p > 0) playedGameIds.add(gid);
    }

    let historyWins = 0;
    for (const h of rec.history || []) {
      if (h?.gameId) playedGameIds.add(h.gameId);
      if (h?.result === 'win') historyWins += 1;
    }

    for (const [gid, sec] of Object.entries(rec.perGamePlaySec || {})) {
      if ((Number(sec) || 0) > 0) playedGameIds.add(gid);
    }

    let folkPlayedCount = 0;
    for (const fid of FOLK_GAME_IDS) {
      if (playedGameIds.has(fid)) folkPlayedCount += 1;
    }

    return {
      user: rec,
      stats,
      totalPlayed: Math.max(statsPlayed, (rec.history || []).length),
      totalWins: Math.max(statsWins, historyWins),
      uniqueGamesPlayed: playedGameIds.size,
      folkPlayedCount
    };
  }

  function evaluateAchievements(rec, explicitStats = null) {
    const ctx = buildContext(rec, explicitStats);
    const newlyUnlocked = [];
    const now = Date.now();
    for (const ach of ACHIEVEMENTS) {
      if (rec.unlockedAchievements[ach.id]) continue;
      if (ach.check(ctx)) {
        rec.unlockedAchievements[ach.id] = now;
        newlyUnlocked.push({
          id: ach.id,
          icon: ach.icon,
          title: ach.title,
          desc: ach.desc,
          target: ach.target,
          unlockedAt: now
        });
      }
    }
    return newlyUnlocked;
  }

  function makeSlug(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/gi, 'd')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '')
      .slice(0, 16) || 'user';
  }

  function init() {
    const id = getActiveId();
    storage.setScope(id);
    if (id === 'guest') {
      const guest = readGuestRecord();
      if (!storage.readJson(GUEST_KEY, null)) {
        writeGuestRecord(guest);
      }
    }
    return sanitizeUser(readActiveRecord());
  }

  function getActiveUser() {
    return sanitizeUser(readActiveRecord());
  }

  function listAccounts() {
    const db = readAccountsDb();
    const list = [];
    for (const id of Object.keys(db)) {
      const rec = normalizeRecord(db[id], false);
      const stats = storage.readJson(`stats_${id}`, {});
      let wins = 0;
      if (stats && typeof stats === 'object') {
        for (const s of Object.values(stats)) {
          wins += Number(s?.wins) || 0;
        }
      }
      list.push({
        id: rec.id,
        username: rec.username,
        displayName: rec.displayName,
        avatar: rec.avatar,
        hasPin: Boolean(rec.pinHash),
        totalPlaySec: rec.totalPlaySec,
        wins,
        achievementCount: Object.keys(rec.unlockedAchievements).length
      });
    }
    return list.sort((a, b) => b.totalPlaySec - a.totalPlaySec);
  }

  function register({ username, displayName = '', pin = '', avatar = '🪷', characterId = 'scholar', migrateGuest = true } = {}) {
    const cleanUsername = String(username || '').trim();
    if (cleanUsername.length < 2 || cleanUsername.length > 24) {
      return { ok: false, error: 'Tên đăng nhập cần từ 2 đến 24 ký tự.' };
    }
    if (!/^[\p{L}\p{N}_.-]+$/u.test(cleanUsername)) {
      return { ok: false, error: 'Tên đăng nhập chỉ gồm chữ, số, dấu gạch dưới, gạch ngang hoặc dấu chấm.' };
    }
    const cleanPin = String(pin || '').trim();
    if (cleanPin && (cleanPin.length < 4 || cleanPin.length > 8)) {
      return { ok: false, error: 'Mã PIN (nếu đặt) cần từ 4 đến 8 ký tự.' };
    }

    const db = readAccountsDb();
    const lower = cleanUsername.toLowerCase();
    if (lower === 'guest') {
      return { ok: false, error: 'Tên đăng nhập này đã được hệ thống sử dụng.' };
    }
    for (const existing of Object.values(db)) {
      if (String(existing?.username || '').toLowerCase() === lower) {
        return { ok: false, error: 'Tên đăng nhập đã tồn tại. Hãy chọn tên khác hoặc đăng nhập.' };
      }
    }

    const id = `acc_${makeSlug(cleanUsername)}_${Date.now().toString(36)}`;
    const finalName = String(displayName || '').trim().slice(0, 32) || cleanUsername;
    const rec = createEmptyRecord({
      id,
      username: cleanUsername,
      displayName: finalName,
      avatar: AVATARS.includes(avatar) ? avatar : '🪷',
      characterId: CHARACTER_IDS.includes(characterId) ? characterId : 'scholar',
      isGuest: false
    });

    if (cleanPin) {
      rec.pinSalt = `${id}:${lower}`;
      rec.pinHash = hashPin(cleanPin, rec.pinSalt);
    }

    if (migrateGuest) {
      const guest = readGuestRecord();
      rec.characterId = CHARACTER_IDS.includes(guest.characterId) ? guest.characterId : rec.characterId;
      rec.totalPlaySec = guest.totalPlaySec;
      rec.winStreak = guest.winStreak;
      rec.bestStreak = guest.bestStreak;
      rec.perGamePlaySec = { ...guest.perGamePlaySec };
      rec.history = guest.history.map((h) => ({ ...h }));
      rec.unlockedAchievements = { ...guest.unlockedAchievements };
      rec.roomsHosted = guest.roomsHosted;
      rec.folkWins = guest.folkWins;
      rec.strategyWins = guest.strategyWins;
      rec.partyPlays = guest.partyPlays;
      rec.mysteryWins = guest.mysteryWins || 0;
      rec.tycoonWins = guest.tycoonWins || 0;

      const guestStats = storage.readJson('stats', {});
      if (guestStats && typeof guestStats === 'object') {
        storage.writeJson(`stats_${id}`, JSON.parse(JSON.stringify(guestStats)));
      }
    }

    db[id] = rec;
    writeAccountsDb(db);
    storage.writeJson(ACTIVE_ID_KEY, id);
    storage.setScope(id);

    const newlyUnlocked = evaluateAchievements(rec);
    writeActiveRecord(rec);

    return { ok: true, user: sanitizeUser(rec), newlyUnlocked };
  }

  function login({ username, pin = '' } = {}) {
    const cleanUsername = String(username || '').trim().toLowerCase();
    if (!cleanUsername) {
      return { ok: false, error: 'Vui lòng nhập tên đăng nhập.' };
    }
    const db = readAccountsDb();
    let found = null;
    for (const raw of Object.values(db)) {
      if (String(raw?.username || '').toLowerCase() === cleanUsername) {
        found = normalizeRecord(raw, false);
        break;
      }
    }
    if (!found) {
      return { ok: false, error: 'Không tìm thấy tài khoản này trên thiết bị.' };
    }
    if (found.pinHash) {
      const attempt = hashPin(String(pin || '').trim(), found.pinSalt);
      if (attempt !== found.pinHash) {
        return { ok: false, error: 'Mã PIN không đúng.' };
      }
    }
    storage.writeJson(ACTIVE_ID_KEY, found.id);
    storage.setScope(found.id);
    return { ok: true, user: sanitizeUser(found) };
  }

  function logout() {
    storage.writeJson(ACTIVE_ID_KEY, 'guest');
    storage.setScope('guest');
    return sanitizeUser(readGuestRecord());
  }

  function updateProfile({ displayName, avatar, characterId } = {}) {
    const rec = readActiveRecord();
    if (typeof displayName === 'string') {
      const clean = displayName.trim().slice(0, 32);
      if (clean) rec.displayName = clean;
    }
    if (typeof avatar === 'string' && AVATARS.includes(avatar)) {
      rec.avatar = avatar;
    }
    if (typeof characterId === 'string' && CHARACTER_IDS.includes(characterId)) {
      rec.characterId = characterId;
    }
    writeActiveRecord(rec);
    return sanitizeUser(rec);
  }

  function addPlaytime(gameId, seconds) {
    const sec = Math.floor(Number(seconds) || 0);
    if (sec <= 0) return [];
    const rec = readActiveRecord();
    rec.totalPlaySec += sec;
    if (gameId) {
      rec.perGamePlaySec[gameId] = (Number(rec.perGamePlaySec[gameId]) || 0) + sec;
    }
    const newlyUnlocked = evaluateAchievements(rec);
    writeActiveRecord(rec);
    return newlyUnlocked;
  }

  function recordMatch({
    gameId,
    gameName = '',
    category = '',
    categories = [],
    result = 'pvp',
    durationSec = 0,
    modeLabel = '',
    recordPlaytime = true
  } = {}) {
    const rec = readActiveRecord();
    const cleanDuration = Math.max(0, Math.floor(Number(durationSec) || 0));

    if (result === 'win') {
      rec.winStreak += 1;
      if (rec.winStreak > rec.bestStreak) rec.bestStreak = rec.winStreak;
    } else if (result === 'loss' || result === 'draw') {
      rec.winStreak = 0;
    }

    const catSet = new Set();
    if (category) catSet.add(category);
    if (Array.isArray(categories)) {
      for (const c of categories) {
        if (c) catSet.add(c);
      }
    }

    if (catSet.has('folk') && result === 'win') rec.folkWins += 1;
    if (catSet.has('strategy') && result === 'win') rec.strategyWins += 1;
    if (catSet.has('party')) rec.partyPlays += 1;
    if (result === 'win' && (catSet.has('mystery') || gameId === 'detective')) {
      rec.mysteryWins = (rec.mysteryWins || 0) + 1;
    }
    if (result === 'win' && (gameId === 'monopoly' || gameId === 'catan')) {
      rec.tycoonWins = (rec.tycoonWins || 0) + 1;
    }

    rec.history.unshift({
      id: `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      gameId: gameId || '',
      gameName: gameName || gameId || 'Trò chơi',
      result,
      durationSec: cleanDuration,
      modeLabel: modeLabel || '',
      playedAt: Date.now()
    });
    if (rec.history.length > HISTORY_LIMIT) {
      rec.history.length = HISTORY_LIMIT;
    }

    writeActiveRecord(rec);

    let timeUnlocked = [];
    if (recordPlaytime && cleanDuration > 0) {
      timeUnlocked = addPlaytime(gameId, cleanDuration);
    }

    const freshRec = readActiveRecord();
    const matchUnlocked = evaluateAchievements(freshRec);
    writeActiveRecord(freshRec);

    const seen = new Set();
    const newlyUnlocked = [];
    for (const a of [...timeUnlocked, ...matchUnlocked]) {
      if (!seen.has(a.id)) {
        seen.add(a.id);
        newlyUnlocked.push(a);
      }
    }

    return { newlyUnlocked, user: sanitizeUser(freshRec) };
  }

  function recordRoomHosted() {
    const rec = readActiveRecord();
    rec.roomsHosted += 1;
    const newlyUnlocked = evaluateAchievements(rec);
    writeActiveRecord(rec);
    return newlyUnlocked;
  }

  function getUnlockedAchievements() {
    const rec = readActiveRecord();
    return ACHIEVEMENTS
      .filter((a) => Boolean(rec.unlockedAchievements[a.id]))
      .map((a) => ({
        id: a.id,
        icon: a.icon,
        title: a.title,
        desc: a.desc,
        target: a.target,
        unlockedAt: rec.unlockedAchievements[a.id]
      }));
  }

  function getAchievementProgress() {
    const rec = readActiveRecord();
    const ctx = buildContext(rec);
    const items = ACHIEVEMENTS.map((a) => {
      const unlockedAt = rec.unlockedAchievements[a.id] || null;
      const unlocked = Boolean(unlockedAt);
      const current = Math.min(a.target, Math.max(0, Math.floor(Number(a.progress(ctx)) || 0)));
      return {
        id: a.id,
        icon: a.icon,
        title: a.title,
        desc: a.desc,
        target: a.target,
        current: unlocked ? a.target : current,
        unlocked,
        unlockedAt
      };
    });
    const unlocked = items.filter((it) => it.unlocked).length;
    return { unlocked, total: items.length, items };
  }

  function formatDuration(seconds) {
    const sec = Math.max(0, Math.floor(Number(seconds) || 0));
    if (sec < 60) return `${sec} giây`;
    if (sec < 3600) {
      const m = Math.floor(sec / 60);
      return `${m} phút`;
    }
    const h = Math.floor(sec / 3600);
    const m = Math.floor((sec % 3600) / 60);
    return m > 0 ? `${h} giờ ${m} phút` : `${h} giờ`;
  }

  function exportProfileCode() {
    const rec = readActiveRecord();
    const payload = {
      v: 1,
      app: 'hoicoviet',
      exportedAt: Date.now(),
      account: rec,
      stats: storage.getAllStats()
    };
    return encodeBase64Utf8(JSON.stringify(payload));
  }

  function importProfileCode(code) {
    try {
      const raw = String(code || '').trim();
      if (!raw) return { ok: false, error: 'Vui lòng dán mã sao lưu hồ sơ.' };
      const parsed = JSON.parse(decodeBase64Utf8(raw));
      if (!parsed || parsed.app !== 'hoicoviet' || !parsed.account || typeof parsed.account !== 'object') {
        return { ok: false, error: 'Mã sao lưu không hợp lệ hoặc không thuộc Hội Cờ Việt.' };
      }

      const incoming = parsed.account;
      const statsObj = parsed.stats && typeof parsed.stats === 'object' && !Array.isArray(parsed.stats)
        ? parsed.stats
        : {};

      if (incoming.isGuest || incoming.id === 'guest') {
        const guest = normalizeRecord({ ...incoming, id: 'guest', username: 'guest', isGuest: true }, true);
        writeGuestRecord(guest);
        storage.writeJson('stats', statsObj);
        storage.writeJson(ACTIVE_ID_KEY, 'guest');
        storage.setScope('guest');
        evaluateAchievements(guest, statsObj);
        writeGuestRecord(guest);
        return { ok: true, user: sanitizeUser(guest) };
      }

      const cleanUser = String(incoming.username || '').trim();
      if (!cleanUser || cleanUser.length < 2) {
        return { ok: false, error: 'Dữ liệu tên đăng nhập trong mã sao lưu bị lỗi.' };
      }

      const db = readAccountsDb();
      let targetId = String(incoming.id || '').trim();
      if (!targetId || targetId === 'guest') {
        targetId = `acc_${makeSlug(cleanUser)}_${Date.now().toString(36)}`;
      }
      // If username already exists locally under another ID, update that slot cleanly
      for (const [k, existing] of Object.entries(db)) {
        if (String(existing?.username || '').toLowerCase() === cleanUser.toLowerCase()) {
          targetId = k;
          break;
        }
      }

      const rec = normalizeRecord({ ...incoming, id: targetId, isGuest: false }, false);
      db[targetId] = rec;
      writeAccountsDb(db);
      storage.writeJson(`stats_${targetId}`, statsObj);
      storage.writeJson(ACTIVE_ID_KEY, targetId);
      storage.setScope(targetId);

      evaluateAchievements(rec, statsObj);
      writeActiveRecord(rec);
      return { ok: true, user: sanitizeUser(rec) };
    } catch {
      return { ok: false, error: 'Không thể giải mã hồ sơ. Vui lòng kiểm tra lại chuỗi sao lưu.' };
    }
  }

  return {
    AVATARS,
    CHARACTER_IDS,
    ACHIEVEMENTS,
    hashPin,
    init,
    getActiveUser,
    listAccounts,
    register,
    login,
    logout,
    updateProfile,
    addPlaytime,
    recordMatch,
    recordRoomHosted,
    getUnlockedAchievements,
    getAchievementProgress,
    formatDuration,
    exportProfileCode,
    importProfileCode
  };
})();

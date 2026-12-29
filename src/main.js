import { storage } from './core/storage.js';
import { audio } from './core/audio.js';
import { account } from './core/account.js';
import { room } from './core/room.js';
import { ui } from './core/ui.js';
import { GAME_LIST, getGameById } from './core/registry.js';

(() => {
  'use strict';

  const ICONS = {
    soundOn: '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    soundOff: '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m22 9-6 6M16 9l6 6"/></svg>',
    sun: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>',
    moon: '<svg viewBox="0 0 24 24"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79Z"/></svg>',
    back: '<svg viewBox="0 0 24 24"><path d="M15 18l-6-6 6-6"/></svg>',
    rules: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3M12 17h.01"/></svg>',
    settings: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.77 1.02 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z"/></svg>',
    undo: '<svg viewBox="0 0 24 24"><path d="M9 14 4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>',
    hint: '<svg viewBox="0 0 24 24"><path d="M9 18h6M10 22h4M12 2a7 7 0 0 0-4 12.74V16a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1v-1.26A7 7 0 0 0 12 2Z"/></svg>',
    flip: '<svg viewBox="0 0 24 24"><path d="m7 16-4-4 4-4M17 8l4 4-4 4M3 12h18"/></svg>',
    restart: '<svg viewBox="0 0 24 24"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>',
    players: '<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/></svg>',
    clock: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    room: '<svg viewBox="0 0 24 24"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M20 8v6M23 11h-6"/></svg>'
  };

  let activeCategory = 'all';
  let activeGame = null;
  let activeConfig = null;
  let activeInstance = null;
  let activeRoom = null;
  let activeMatchEnded = false;
  let gameOverTimer = null;
  let mountToken = 0;

  // Live playtime tracker state
  let playtimeInterval = null;
  let lastTickAt = 0;
  let unrecordedPlaySec = 0;
  let matchActivePlaySec = 0;

  const els = {
    lobbyView: document.getElementById('lobby-view'),
    gameView: document.getElementById('game-view'),
    btnAccount: document.getElementById('btn-account'),
    accountPillAvatar: document.getElementById('account-pill-avatar'),
    accountPillName: document.getElementById('account-pill-name'),
    profileBarInfo: document.getElementById('profile-bar-info'),
    heroAvatar: document.getElementById('hero-avatar'),
    heroName: document.getElementById('hero-name'),
    heroPlaytime: document.getElementById('hero-playtime'),
    heroWins: document.getElementById('hero-wins'),
    heroAchievements: document.getElementById('hero-achievements'),
    btnOpenRooms: document.getElementById('btn-open-rooms'),
    resumeSlot: document.getElementById('resume-banner-slot'),
    filterPills: document.getElementById('filter-pills'),
    shelf: document.getElementById('game-shelf'),
    metaTheme: document.getElementById('meta-theme-color'),
    btnSound: document.getElementById('btn-toggle-sound'),
    btnTheme: document.getElementById('btn-toggle-theme'),
    btnBack: document.getElementById('btn-game-back'),
    btnRules: document.getElementById('btn-game-rules'),
    btnSettings: document.getElementById('btn-game-settings'),
    topbarTitle: document.getElementById('game-topbar-title'),
    topbarMode: document.getElementById('game-topbar-mode'),
    hudTop: document.getElementById('hud-top'),
    hudBottom: document.getElementById('hud-bottom'),
    statusBanner: document.getElementById('game-status'),
    boardMount: document.getElementById('board-mount'),
    btnUndo: document.getElementById('btn-action-undo'),
    btnHint: document.getElementById('btn-action-hint'),
    btnFlip: document.getElementById('btn-action-flip'),
    btnRestart: document.getElementById('btn-action-restart')
  };

  function setHashSafe(hashStr) {
    try {
      if (window.history && typeof window.history.replaceState === 'function') {
        const nextUrl = hashStr ? `#${hashStr}` : window.location.pathname + window.location.search;
        window.history.replaceState(null, '', nextUrl);
      }
    } catch {
      // Ignore inside sandboxed srcdoc iframes or restricted file:// origins
    }
  }

  function applyTheme(theme) {
    const resolved = theme === 'dark' ? 'dark' : 'light';
    document.documentElement.setAttribute('data-theme', resolved);
    if (els.metaTheme) {
      els.metaTheme.setAttribute('content', resolved === 'dark' ? '#161310' : '#F4EFE6');
    }
    if (els.btnTheme) {
      els.btnTheme.innerHTML = resolved === 'dark' ? ICONS.sun : ICONS.moon;
      els.btnTheme.setAttribute('aria-pressed', String(resolved === 'dark'));
      els.btnTheme.title = resolved === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';
    }
  }

  function syncAudioButtons() {
    const snd = audio.isSoundEnabled();
    if (els.btnSound) {
      els.btnSound.innerHTML = snd ? ICONS.soundOn : ICONS.soundOff;
      els.btnSound.classList.toggle('is-muted', !snd);
      els.btnSound.setAttribute('aria-pressed', String(snd));
    }
  }

  function initStaticIcons() {
    if (els.btnBack) els.btnBack.innerHTML = ICONS.back;
    if (els.btnRules) els.btnRules.innerHTML = ICONS.rules;
    if (els.btnSettings) els.btnSettings.innerHTML = ICONS.settings;
    const roomIconSlot = els.btnOpenRooms && els.btnOpenRooms.querySelector('.room-cta-icon');
    if (roomIconSlot) roomIconSlot.innerHTML = ICONS.room;
    const setActionIcon = (btn, svg) => {
      const slot = btn && btn.querySelector('.action-btn-icon');
      if (slot) slot.innerHTML = svg;
    };
    setActionIcon(els.btnUndo, ICONS.undo);
    setActionIcon(els.btnHint, ICONS.hint);
    setActionIcon(els.btnFlip, ICONS.flip);
    setActionIcon(els.btnRestart, ICONS.restart);
  }

  function announceUnlocked(newlyUnlocked) {
    if (!Array.isArray(newlyUnlocked) || newlyUnlocked.length === 0) return;
    const first = newlyUnlocked[0];
    const extra = newlyUnlocked.length > 1 ? ` (+${newlyUnlocked.length - 1})` : '';
    ui.showToast(`🏆 Mở khóa thành tựu: ${first.title}${extra}`, 3200);
  }

  function renderProfileBar() {
    const user = account.getActiveUser();
    const allStats = storage.getAllStats();
    let totalWins = 0;
    for (const s of Object.values(allStats || {})) {
      totalWins += Number(s?.wins) || 0;
    }
    const achProg = account.getAchievementProgress();

    const shortName = user.displayName.length > 10
      ? user.displayName.slice(0, 9) + '…'
      : user.displayName;

    if (els.accountPillAvatar) els.accountPillAvatar.textContent = user.avatar;
    if (els.accountPillName) els.accountPillName.textContent = shortName;
    if (els.heroAvatar) els.heroAvatar.textContent = user.avatar;
    if (els.heroName) els.heroName.textContent = user.displayName;
    if (els.heroPlaytime) els.heroPlaytime.textContent = `⏱ ${account.formatDuration(user.totalPlaySec)}`;
    if (els.heroWins) els.heroWins.textContent = `🏆 ${totalWins} thắng`;
    if (els.heroAchievements) els.heroAchievements.textContent = `🎖 ${achProg.unlocked}/${achProg.total}`;
  }

  function startPlaytimeTracker() {
    stopPlaytimeTracker(false);
    lastTickAt = Date.now();
    unrecordedPlaySec = 0;
    matchActivePlaySec = 0;

    playtimeInterval = window.setInterval(() => {
      if (!activeGame || document.hidden) {
        lastTickAt = Date.now();
        return;
      }
      const now = Date.now();
      const deltaSec = Math.floor((now - lastTickAt) / 1000);
      if (deltaSec >= 1) {
        lastTickAt = now;
        unrecordedPlaySec += deltaSec;
        if (unrecordedPlaySec >= 15) {
          const flushSec = unrecordedPlaySec;
          unrecordedPlaySec = 0;
          matchActivePlaySec += flushSec;
          const unlocked = account.addPlaytime(activeGame.id, flushSec);
          announceUnlocked(unlocked);
        }
      }
    }, 15000);
  }

  function flushPlaytime(shouldAnnounce = true) {
    if (!activeGame || lastTickAt === 0) return [];
    const now = Date.now();
    let delta = 0;
    if (!document.hidden) {
      delta = Math.max(0, Math.floor((now - lastTickAt) / 1000));
    }
    lastTickAt = now;
    const totalToFlush = unrecordedPlaySec + delta;
    unrecordedPlaySec = 0;
    let unlocked = [];
    if (totalToFlush > 0) {
      matchActivePlaySec += totalToFlush;
      unlocked = account.addPlaytime(activeGame.id, totalToFlush);
      if (shouldAnnounce) announceUnlocked(unlocked);
    }
    return unlocked;
  }

  function stopPlaytimeTracker(shouldFlush = true) {
    if (shouldFlush) flushPlaytime(true);
    if (playtimeInterval) {
      clearInterval(playtimeInterval);
      playtimeInterval = null;
    }
    lastTickAt = 0;
    unrecordedPlaySec = 0;
  }

  function getDefaultConfig(game) {
    const cfg = {};
    for (const opt of game.setupOptions || []) {
      cfg[opt.key] = opt.defaultValue;
    }
    return cfg;
  }

  function formatModeLabel(game, config, roomSession = null) {
    if (roomSession && roomSession.isRoom) {
      return `Phòng ${roomSession.roomCode} · ${roomSession.isHost ? 'Chủ phòng' : 'Khách'}`;
    }
    if (!config || !game.setupOptions) return '';
    const parts = [];
    for (const opt of game.setupOptions) {
      if (opt.type === 'toggle') continue;
      if (opt.showWhen) {
        const { key, value } = opt.showWhen;
        if (Array.isArray(value) ? !value.includes(config[key]) : config[key] !== value) {
          continue;
        }
      }
      if (
        opt.key === 'mode' ||
        opt.key === 'difficulty' ||
        opt.key === 'playerCount' ||
        opt.key === 'players' ||
        opt.key === 'rounds' ||
        opt.key === 'playerSide' ||
        opt.key === 'wordPack' ||
        opt.key === 'timerMinutes'
      ) {
        const found = (opt.options || []).find((o) => o.value === config[opt.key]);
        if (found) parts.push(found.label);
      }
    }
    return parts.slice(0, 2).join(' · ') || 'Đang chơi';
  }

  function renderResumeBanner() {
    if (!els.resumeSlot) return;
    const recent = storage.getMostRecentMatch();
    if (!recent) {
      els.resumeSlot.hidden = true;
      els.resumeSlot.innerHTML = '';
      return;
    }
    const game = getGameById(recent.gameId);
    if (!game) {
      els.resumeSlot.hidden = true;
      els.resumeSlot.innerHTML = '';
      return;
    }

    const modeText = formatModeLabel(game, recent.config);
    const timeText = ui.formatRelativeTime(recent.updatedAt);

    els.resumeSlot.innerHTML = '';
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'resume-banner';
    btn.innerHTML = `
      <div class="resume-banner-icon">${game.iconSvg || ''}</div>
      <div class="resume-banner-info">
        <div class="resume-banner-eyebrow">Tiếp tục ván đang chơi</div>
        <div class="resume-banner-title">${ui.escapeHtml(game.name)}</div>
        <div class="resume-banner-meta">${ui.escapeHtml([modeText, timeText].filter(Boolean).join(' · '))}</div>
      </div>
      <span class="resume-banner-cta">Chơi tiếp</span>
    `;
    btn.addEventListener('click', () => {
      audio.unlock();
      audio.playSound('woodTap');
      launchGame(game, recent.config || getDefaultConfig(game), recent.state, null);
    });
    els.resumeSlot.appendChild(btn);
    els.resumeSlot.hidden = false;
  }

  function renderShelf() {
    if (!els.shelf) return;
    els.shelf.innerHTML = '';
    const games = GAME_LIST.filter(
      (g) => g && (activeCategory === 'all' || g.category === activeCategory || (Array.isArray(g.categories) && g.categories.includes(activeCategory)))
    );

    for (const game of games) {
      const stats = storage.getStats(game.id);
      const saved = storage.getSavedMatch(game.id);

      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'game-card';
      card.style.setProperty('--card-accent', game.accentColor || '#B5422E');
      card.setAttribute('aria-label', `${game.name}: ${game.subtitle}`);

      const badges = [];
      if (saved) badges.push('<span class="badge-saved">Đang dở</span>');
      if (game.supportsRoom) badges.push('<span class="badge-room">Nhiều máy</span>');
      if (stats.wins > 0) badges.push(`<span class="badge-wins">${stats.wins} thắng</span>`);

      card.innerHTML = `
        <div class="game-card-art">
          ${badges.length ? `<div class="game-card-badges">${badges.join('')}</div>` : ''}
          ${game.iconSvg || ''}
        </div>
        <div class="game-card-body">
          <h2 class="game-card-title">${ui.escapeHtml(game.name)}</h2>
          <p class="game-card-subtitle">${ui.escapeHtml(game.subtitle)}</p>
          <div class="game-card-meta">
            <span class="meta-item">${ICONS.players}<span>${ui.escapeHtml(game.playersLabel)}</span></span>
            <span class="meta-item">${ICONS.clock}<span>${ui.escapeHtml(game.durationLabel)}</span></span>
          </div>
        </div>
      `;

      card.addEventListener('click', () => {
        audio.unlock();
        audio.playSound('woodTap');
        audio.vibrate(10);
        openGameSetup(game, false);
      });

      els.shelf.appendChild(card);
    }
  }

  function renderLobby() {
    renderProfileBar();
    renderResumeBanner();
    renderShelf();
  }

  function renderPlayerHud(el, player) {
    if (!el) return;
    if (!player) {
      el.innerHTML = '';
      el.classList.remove('is-active');
      return;
    }

    el.classList.toggle('is-active', Boolean(player.active));
    const colorDot = player.color
      ? `<span class="hud-avatar-dot" style="background:${ui.escapeHtml(player.color)}"></span>`
      : '';
    const turnTag = player.active && !player.thinking
      ? '<span class="hud-turn-tag">Đang đi</span>'
      : '';
    const thinkingHtml = player.thinking
      ? '<span class="thinking-dots" aria-label="Đang suy nghĩ"><span></span><span></span><span></span></span>'
      : '';
    const captured = player.capturedHtml
      ? `<div class="hud-captured">${player.capturedHtml}</div>`
      : '';
    const hasScore = player.score !== undefined && player.score !== null && player.score !== '';
    const scoreHtml = hasScore
      ? `<div class="hud-score">${ui.escapeHtml(player.score)}</div>`
      : '';

    el.innerHTML = `
      <div class="hud-avatar">
        <span>${ui.escapeHtml(player.avatar || '?')}</span>
        ${colorDot}
      </div>
      <div class="hud-main">
        <div class="hud-name-row">
          <span class="hud-name">${ui.escapeHtml(player.name || '')}</span>
          ${turnTag}
        </div>
        ${captured}
      </div>
      ${thinkingHtml}
      ${scoreHtml}
    `;
  }

  function updateStatusBanner(text) {
    if (!els.statusBanner) return;
    const msg = text || '';
    els.statusBanner.textContent = msg;
    const lower = msg.toLowerCase();
    const isAlert = lower.includes('chiếu') || lower.includes('thắng') || lower.includes('thua') || lower.includes('hết cờ') || lower.includes('uno');
    els.statusBanner.classList.toggle('is-alert', isAlert);
  }

  function syncActionButtons(hud = {}) {
    const canUndo = Boolean(hud.canUndo) && typeof activeInstance?.undo === 'function';
    const hasHintFn = typeof activeInstance?.hint === 'function';
    const canHint = hasHintFn && (typeof hud.canHint === 'boolean' ? hud.canHint : true);
    const hasFlipFn = typeof activeInstance?.flip === 'function';
    const canFlip = hasFlipFn && (typeof hud.canFlip === 'boolean' ? hud.canFlip : true);

    if (els.btnUndo) els.btnUndo.disabled = !canUndo;
    if (els.btnHint) els.btnHint.disabled = !canHint;
    if (els.btnFlip) els.btnFlip.disabled = !canFlip;
  }

  function destroyActiveGame() {
    stopPlaytimeTracker(true);
    if (gameOverTimer) {
      clearTimeout(gameOverTimer);
      gameOverTimer = null;
    }
    if (activeInstance && typeof activeInstance.destroy === 'function') {
      try {
        activeInstance.destroy();
      } catch {
        // Ignore cleanup errors
      }
    }
    activeInstance = null;
    if (els.boardMount) {
      els.boardMount.innerHTML = '';
      els.boardMount.className = 'board-mount';
    }
  }

  function buildGameApi(game, config, myToken, roomSession) {
    const isCurrent = () => myToken === mountToken && activeGame === game;
    const u = account.getActiveUser();
    const currentUser = {
      id: u.id,
      displayName: u.displayName,
      avatar: u.avatar,
      isGuest: u.isGuest
    };

    return {
      currentUser,
      room: roomSession || null,
      playSound: (name) => {
        if (isCurrent()) audio.playSound(name);
      },
      vibrate: (pattern) => {
        if (isCurrent()) audio.vibrate(pattern);
      },
      updateHud: (hud = {}) => {
        if (!isCurrent()) return;
        if ('topPlayer' in hud) renderPlayerHud(els.hudTop, hud.topPlayer);
        if ('bottomPlayer' in hud) renderPlayerHud(els.hudBottom, hud.bottomPlayer);
        if ('statusText' in hud) updateStatusBanner(hud.statusText);
        syncActionButtons(hud);
      },
      onGameOver: (payload = {}) => {
        if (!isCurrent() || activeMatchEnded) return;
        activeMatchEnded = true;
        const durationSec = Math.max(0, Math.floor((Date.now() - matchStartedAt) / 1000));
        // Flush any remaining seconds via recordMatch (avoid double counting)
        stopPlaytimeTracker(false);

        const result = payload.result || 'pvp';
        storage.clearMatch(game.id);
        storage.recordResult(game.id, result);
        const recOut = account.recordMatch({
          gameId: game.id,
          gameName: game.name,
          category: game.category || '',
          categories: Array.isArray(game.categories) ? game.categories : [],
          result,
          durationSec,
          modeLabel: formatModeLabel(game, config, roomSession)
        });
        announceUnlocked(recOut.newlyUnlocked);

        if (gameOverTimer) clearTimeout(gameOverTimer);
        gameOverTimer = window.setTimeout(() => {
          if (!isCurrent()) return;
          ui.openGameOverSheet({
            game,
            result,
            title: payload.title || 'Kết thúc ván cờ',
            subtitle: payload.subtitle || '',
            summary: payload.summary || '',
            onRematch: () => {
              launchGame(game, config, null, roomSession);
            },
            onChangeSetup: () => {
              if (roomSession && roomSession.isRoom) {
                openRoomsSheet(game.id);
              } else {
                openGameSetup(game, true);
              }
            },
            onLobby: () => {
              exitToLobby({ forceLeaveRoom: true });
            }
          });
        }, 320);
      },
      saveState: (stateOrNull) => {
        if (!isCurrent() || (roomSession && roomSession.isRoom)) return;
        if (stateOrNull === null || stateOrNull === undefined) {
          storage.clearMatch(game.id);
        } else if (!activeMatchEnded) {
          storage.saveMatch(game.id, config, stateOrNull);
        }
      },
      showToast: (message) => {
        if (isCurrent()) ui.showToast(message);
      },
      openChoiceModal: (opts) => ui.openChoiceModal(opts || {})
    };
  }

  function launchGame(game, config, savedState, roomSession = null) {
    destroyActiveGame();
    mountToken += 1;
    const myToken = mountToken;

    activeGame = game;
    activeConfig = { ...getDefaultConfig(game), ...(config || {}) };
    activeRoom = roomSession && roomSession.isRoom ? roomSession : null;
    activeMatchEnded = false;

    if (!savedState && !activeRoom) {
      storage.clearMatch(game.id);
    }

    if (els.topbarTitle) els.topbarTitle.textContent = game.name;
    if (els.topbarMode) els.topbarMode.textContent = formatModeLabel(game, activeConfig, activeRoom);
    renderPlayerHud(els.hudTop, null);
    renderPlayerHud(els.hudBottom, null);
    updateStatusBanner('');

    els.lobbyView.hidden = true;
    els.gameView.hidden = false;
    document.body.classList.add('is-playing');
    setHashSafe(activeRoom ? `room=${encodeURIComponent(activeRoom.roomCode)}` : `game=${encodeURIComponent(game.id)}`);

    if (els.boardMount) {
      els.boardMount.innerHTML = '';
      els.boardMount.className = `board-mount game-${game.id}`;
    }

    const api = buildGameApi(game, activeConfig, myToken, activeRoom);
    startPlaytimeTracker();

    try {
      activeInstance = game.mount(els.boardMount, activeConfig, api, savedState || null) || null;
    } catch (err) {
      console.error('Failed to mount game:', game.id, err);
      ui.showToast('Không thể khởi tạo bàn cờ. Vui lòng thử lại.');
      exitToLobby({ forceLeaveRoom: false });
      return;
    }

    syncActionButtons({
      canUndo: false,
      canHint: typeof activeInstance?.hint === 'function',
      canFlip: typeof activeInstance?.flip === 'function'
    });
  }

  function openAccountModal() {
    audio.unlock();
    audio.playSound('woodTap');
    ui.openAccountSheet({
      accountApi: account,
      storageApi: storage,
      audioApi: audio,
      gameList: GAME_LIST,
      onChanged: (newlyUnlocked) => {
        announceUnlocked(newlyUnlocked);
        renderLobby();
      }
    });
  }

  function openRoomsSheet(defaultGameId = 'werewolf', initialJoinCode = '') {
    audio.unlock();
    audio.playSound('woodTap');
    const u = account.getActiveUser();
    ui.openRoomSheet({
      roomApi: room,
      games: GAME_LIST,
      defaultGameId,
      initialJoinCode,
      currentUser: {
        id: u.id,
        displayName: u.displayName,
        avatar: u.avatar,
        isGuest: u.isGuest
      },
      onRoomCreated: () => {
        const unlocked = account.recordRoomHosted();
        announceUnlocked(unlocked);
        renderProfileBar();
      },
      onLaunchRoomGame: (game, session, config) => {
        audio.playSound('woodTap');
        launchGame(game, config || getDefaultConfig(game), null, session);
      }
    });
  }

  function openGameSetup(game, inGameContext) {
    const savedMatch = inGameContext ? null : storage.getSavedMatch(game.id);
    const currentConfig = inGameContext && activeGame?.id === game.id ? activeConfig : null;
    ui.openSetupSheet({
      game,
      savedMatch,
      currentConfig,
      startLabel: inGameContext ? 'Áp dụng & Ván mới' : 'Bắt đầu ván mới',
      onResume: (match) => {
        audio.playSound('woodTap');
        launchGame(game, match.config, match.state, null);
      },
      onOpenRoom: (g) => {
        openRoomsSheet(g.id);
      },
      onStart: (cfg) => {
        audio.playSound('woodTap');
        launchGame(game, cfg, null, null);
      }
    });
  }

  async function exitToLobby({ forceLeaveRoom = false } = {}) {
    if (activeRoom && !forceLeaveRoom) {
      const ok = await ui.openConfirm({
        title: 'Rời khỏi phòng nhiều máy?',
        message: `Bạn đang ở phòng ${activeRoom.roomCode}. Quay về sảnh sẽ ngắt kết nối khỏi phòng này.`,
        confirmLabel: 'Rời phòng',
        cancelLabel: 'Ở lại',
        danger: true
      });
      if (!ok) return;
    }

    destroyActiveGame();
    if (activeRoom) {
      try { activeRoom.leave(); } catch { /* ignore */ }
      activeRoom = null;
    }
    activeGame = null;
    activeConfig = null;
    activeMatchEnded = false;

    els.gameView.hidden = true;
    els.lobbyView.hidden = false;
    document.body.classList.remove('is-playing');
    setHashSafe('');
    renderLobby();
  }

  function bindEvents() {
    // Unlock Web Audio on first user interaction
    const unlockOnce = () => {
      audio.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('keydown', unlockOnce, { passive: true });

    window.addEventListener('pagehide', () => {
      flushPlaytime();
    });

    if (els.btnAccount) {
      els.btnAccount.addEventListener('click', openAccountModal);
    }

    if (els.profileBarInfo) {
      els.profileBarInfo.addEventListener('click', openAccountModal);
    }

    if (els.btnOpenRooms) {
      els.btnOpenRooms.addEventListener('click', () => {
        openRoomsSheet(activeGame?.id || 'werewolf');
      });
    }

    if (els.btnSound) {
      els.btnSound.addEventListener('click', () => {
        audio.unlock();
        const next = audio.setSoundEnabled(!audio.isSoundEnabled());
        syncAudioButtons();
        ui.showToast(next ? 'Đã bật âm thanh' : 'Đã tắt âm thanh', 1500);
      });
    }

    if (els.btnTheme) {
      els.btnTheme.addEventListener('click', () => {
        audio.unlock();
        audio.playSound('woodTap');
        const next = storage.getTheme() === 'dark' ? 'light' : 'dark';
        storage.setTheme(next);
        applyTheme(next);
      });
    }

    if (els.filterPills) {
      els.filterPills.addEventListener('click', (e) => {
        const pill = e.target.closest('.filter-pill');
        if (!pill) return;
        const cat = pill.dataset.category || 'all';
        if (cat === activeCategory) return;
        activeCategory = cat;
        audio.unlock();
        audio.playSound('woodTap');
        for (const p of els.filterPills.querySelectorAll('.filter-pill')) {
          const isActive = p.dataset.category === cat;
          p.classList.toggle('is-active', isActive);
          p.setAttribute('aria-selected', String(isActive));
        }
        renderShelf();
      });
    }

    if (els.btnBack) {
      els.btnBack.addEventListener('click', () => {
        audio.playSound('woodTap');
        exitToLobby({ forceLeaveRoom: false });
      });
    }

    if (els.btnRules) {
      els.btnRules.addEventListener('click', () => {
        if (!activeGame) return;
        audio.playSound('woodTap');
        ui.openRulesSheet({ game: activeGame });
      });
    }

    if (els.btnSettings) {
      els.btnSettings.addEventListener('click', () => {
        if (!activeGame) return;
        audio.playSound('woodTap');
        if (activeRoom) {
          openRoomsSheet(activeGame.id);
        } else {
          openGameSetup(activeGame, true);
        }
      });
    }

    if (els.btnUndo) {
      els.btnUndo.addEventListener('click', () => {
        if (!activeInstance || typeof activeInstance.undo !== 'function') return;
        audio.playSound('woodTap');
        audio.vibrate(10);
        activeInstance.undo();
      });
    }

    if (els.btnHint) {
      els.btnHint.addEventListener('click', () => {
        if (!activeInstance || typeof activeInstance.hint !== 'function') return;
        audio.playSound('woodTap');
        audio.vibrate(10);
        activeInstance.hint();
      });
    }

    if (els.btnFlip) {
      els.btnFlip.addEventListener('click', () => {
        if (!activeInstance || typeof activeInstance.flip !== 'function') return;
        audio.playSound('flip');
        audio.vibrate(10);
        activeInstance.flip();
      });
    }

    if (els.btnRestart) {
      els.btnRestart.addEventListener('click', async () => {
        if (!activeGame || !activeInstance) return;
        audio.playSound('woodTap');
        if (!activeMatchEnded) {
          const ok = await ui.openConfirm({
            title: 'Bắt đầu ván mới?',
            message: 'Tiến trình ván chơi hiện tại sẽ bị xóa.',
            confirmLabel: 'Chơi mới',
            cancelLabel: 'Hủy',
            danger: true
          });
          if (!ok) return;
        }
        flushPlaytime();
        if (gameOverTimer) {
          clearTimeout(gameOverTimer);
          gameOverTimer = null;
        }
        activeMatchEnded = false;
        if (!activeRoom) storage.clearMatch(activeGame.id);
        startPlaytimeTracker();
        if (typeof activeInstance.restart === 'function') {
          activeInstance.restart();
        } else {
          launchGame(activeGame, activeConfig, null, activeRoom);
        }
      });
    }
  }

  function init() {
    account.init();
    audio.configure({ storage });
    applyTheme(storage.getTheme());
    syncAudioButtons();
    initStaticIcons();
    bindEvents();
    renderLobby();

    // Handle deep-link hashes: #room=XXXXX or #game=<id>
    try {
      const hash = window.location.hash || '';
      const roomMatch = hash.match(/room=([a-z0-9]+)/i);
      if (roomMatch) {
        const code = room.normalizeCode(roomMatch[1]);
        if (code.length >= 4) {
          openRoomsSheet('werewolf', code);
          return;
        }
      }
      const gameMatch = hash.match(/game=([a-z0-9_-]+)/i);
      if (gameMatch) {
        const g = getGameById(gameMatch[1]);
        if (g) {
          const saved = storage.getSavedMatch(g.id);
          if (saved) {
            launchGame(g, saved.config, saved.state, null);
          } else {
            openGameSetup(g, false);
          }
        }
      }
    } catch {
      // Ignore hash parsing errors
    }
  }

  init();
})();

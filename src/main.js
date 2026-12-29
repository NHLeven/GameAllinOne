import { storage } from './core/storage.js';
import { audio } from './core/audio.js';
import { account } from './core/account.js';
import { room } from './core/room.js';
import { voice } from './core/voice.js';
import { table3d } from './core/table3d.js';
import { fx3d } from './core/fx3d.js';
import { cardStack3d } from './core/cardstack3d.js';
import { models3d } from './core/models3d.js';
import { ui } from './core/ui.js';
import { GAME_LIST, getGameById } from './core/registry.js';

(() => {
  'use strict';

  const ICONS = {
    soundOn: '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/></svg>',
    soundOff: '<svg viewBox="0 0 24 24"><path d="M11 5 6 9H2v6h4l5 4V5Z"/><path d="m22 9-6 6M16 9l6 6"/></svg>',
    micOn: '<svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3M8 21h8"/></svg>',
    micOff: '<svg viewBox="0 0 24 24"><path d="M9 9v2a3 3 0 0 0 5.12 2.12M15 9.34V6a3 3 0 0 0-5.94-.6"/><path d="M17 16.95A7 7 0 0 1 5 11M19 11a7 7 0 0 1-.11 1.23M12 18v3M8 21h8M3 3l18 18"/></svg>',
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

  const PERSONA_CYCLE = ['scholar', 'heroine', 'detective', 'master', 'traveler', 'tea_master'];
  const SEAT_ACCENTS = ['#1D6FE0', '#D9362B', '#1F9D55', '#F27A21', '#8B4CE6', '#0D9488'];
  const POV_ZOOM_MIN = 0.88;
  const POV_ZOOM_MAX = 1.10;
  const POV_ZOOM_STEP = 0.08;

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

  // 3D / POV tabletop, panorama, voice & atmosphere state
  let viewMode = '3d';
  let povYaw = 0;
  let povZoom = 1.0;
  let povTiltOffset = 0;
  let povHandTimer = null;
  let currentAtmosphere = 'normal';
  let explicitSeatsActive = false;
  let currentTablePayload = null;
  let focusedSeatIndex = null;
  let detachVoiceRoom = null;
  let lastTopPlayer = null;
  let lastBottomPlayer = null;
  let emotePickerOpen = false;
  let seatBubbleText = { top: '', bottom: '' };
  let seatBubbleTimer = { top: null, bottom: null };
  let seatMoodOverride = { top: null, bottom: null };
  let seatMoodTimer = { top: null, bottom: null };
  let lastRivalReactionAt = 0;
  let lastStatusForReact = '';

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
    btnMic: document.getElementById('btn-game-mic'),
    btn3d: document.getElementById('btn-game-3d'),
    btnRules: document.getElementById('btn-game-rules'),
    btnSettings: document.getElementById('btn-game-settings'),
    btnRailSound: document.getElementById('btn-rail-sound'),
    btnRailMic: document.getElementById('btn-rail-mic'),
    btnRailEmote: document.getElementById('btn-rail-emote'),
    btnRailPov: document.getElementById('btn-rail-pov'),
    povCamRail: document.getElementById('pov-cam-rail'),
    btnPovZoomIn: document.getElementById('btn-pov-zoom-in'),
    btnPovZoomOut: document.getElementById('btn-pov-zoom-out'),
    btnPovPeek: document.getElementById('btn-pov-peek'),
    btnPovTilt: document.getElementById('btn-pov-tilt'),
    btnPovCenter: document.getElementById('btn-pov-center'),
    topbarTitle: document.getElementById('game-topbar-title'),
    topbarMode: document.getElementById('game-topbar-mode'),
    povPanorama: document.getElementById('pov-panorama'),
    povTableBadge: document.getElementById('pov-table-badge'),
    povLookHint: document.getElementById('pov-look-hint'),
    btnPovReset: document.getElementById('btn-pov-reset'),
    povSeatsTrack: document.getElementById('pov-seats-track'),
    povYawSlider: document.getElementById('pov-yaw-slider'),
    povPolygonBg: document.getElementById('pov-polygon-bg'),
    povHands: document.getElementById('pov-hands'),
    fx3dLayer: document.getElementById('fx3d-layer'),
    hudTop: document.getElementById('hud-top'),
    hudBottom: document.getElementById('hud-bottom'),
    statusBanner: document.getElementById('game-status'),
    boardStage: document.getElementById('board-stage'),
    table3dSlab: document.getElementById('table3d-slab'),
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
      els.metaTheme.setAttribute('content', resolved === 'dark' ? '#151218' : '#F3DFBE');
    }
    if (els.btnTheme) {
      els.btnTheme.innerHTML = resolved === 'dark' ? ICONS.sun : ICONS.moon;
      els.btnTheme.setAttribute('aria-pressed', String(resolved === 'dark'));
      els.btnTheme.title = resolved === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối';
    }
  }

  function is3dActive() {
    return viewMode !== '2d';
  }

  function syncPovButtons(is3d) {
    const label = is3d ? 'POV' : '2D';
    const title = is3d ? 'Đang bật góc nhìn POV (chạm để chuyển 2D)' : 'Đang ở bàn phẳng 2D (chạm để bật POV)';
    for (const btn of [els.btn3d, els.btnRailPov]) {
      if (!btn) continue;
      btn.setAttribute('aria-pressed', String(is3d));
      btn.textContent = label;
      btn.title = title;
    }
  }

  function setPovZoom(nextZoom) {
    const num = Number(nextZoom);
    const clamped = Math.max(POV_ZOOM_MIN, Math.min(POV_ZOOM_MAX, Number.isFinite(num) ? Math.round(num * 100) / 100 : 1.0));
    povZoom = clamped;
    if (els.boardStage) {
      els.boardStage.style.setProperty('--pov-zoom', String(clamped));
    }
    if (els.btnPovZoomIn) els.btnPovZoomIn.disabled = clamped >= POV_ZOOM_MAX - 0.001;
    if (els.btnPovZoomOut) els.btnPovZoomOut.disabled = clamped <= POV_ZOOM_MIN + 0.001;
  }

  function setPovTiltOffset(offsetDeg) {
    const allowed = [0, 8, -10];
    const num = Number(offsetDeg);
    povTiltOffset = allowed.includes(num) ? num : 0;
    if (els.boardStage) {
      els.boardStage.style.setProperty('--table-tilt-offset', `${povTiltOffset}deg`);
    }
    if (els.btnPovTilt) {
      els.btnPovTilt.setAttribute('aria-pressed', String(povTiltOffset !== 0));
      els.btnPovTilt.title = povTiltOffset === 0
        ? 'Góc nghiêng bàn: Mặc định'
        : povTiltOffset > 0
          ? `Góc nghiêng bàn: Sâu hơn (+${povTiltOffset}°)`
          : `Góc nghiêng bàn: Phẳng hơn (${povTiltOffset}°)`;
    }
  }

  function applyViewMode(mode) {
    viewMode = mode === '2d' ? '2d' : '3d';
    const is3d = is3dActive();
    document.body.classList.toggle('is-3d-table', is3d);
    syncPovButtons(is3d);
    if (!is3d) {
      emotePickerOpen = false;
      if (els.btnRailEmote) els.btnRailEmote.setAttribute('aria-expanded', 'false');
    }
    if (activeGame) {
      applyGameTilt(activeGame.id);
      renderPlayerHud(els.hudTop, lastTopPlayer, 'top');
      renderPlayerHud(els.hudBottom, lastBottomPlayer, 'bottom');
      renderPovPanorama();
      setPovYaw(is3d ? povYaw : 0);
    }
  }

  function applyGameTilt(gameId) {
    if (!els.boardStage) return;
    const tilt = table3d.getGameTilt(gameId);
    els.boardStage.style.setProperty('--table-tilt', `${tilt.tiltDeg}deg`);
    els.boardStage.style.setProperty('--table-scale', String(tilt.scale));
    els.boardStage.style.setProperty('--table-depth', `${tilt.depthPx}px`);
    els.boardStage.style.setProperty('--table-felt', tilt.feltTint);
    if (els.table3dSlab) {
      els.table3dSlab.classList.toggle('is-dense', tilt.tiltDeg <= 16);
    }
  }

  function setAtmosphere(mode) {
    const allowed = ['normal', 'night', 'dawn', 'tense'];
    const resolved = allowed.includes(mode) ? mode : 'normal';
    currentAtmosphere = resolved;
    document.body.classList.toggle('is-night-atmosphere', resolved === 'night');
    document.body.classList.toggle('is-dawn-atmosphere', resolved === 'dawn');
    document.body.classList.toggle('is-tense-atmosphere', resolved === 'tense');
  }

  function triggerHandReach() {
    if (!els.povHands || !is3dActive()) return;
    if (povHandTimer) {
      clearTimeout(povHandTimer);
      povHandTimer = null;
    }
    els.povHands.classList.remove('is-reaching');
    // Force reflow so rapid consecutive throws replay smoothly
    void els.povHands.offsetWidth;
    els.povHands.classList.add('is-reaching');
    povHandTimer = window.setTimeout(() => {
      povHandTimer = null;
      if (els.povHands) els.povHands.classList.remove('is-reaching');
    }, 460);
  }

  function setPovYaw(deg) {
    const cam = table3d.getPovCameraTransform(deg, 0);
    povYaw = cam.yaw;
    if (els.gameView) {
      els.gameView.style.setProperty('--pov-yaw', `${cam.yaw}deg`);
      els.gameView.style.setProperty('--pov-bg-shift', `${cam.bgShiftPx}px`);
      els.gameView.style.setProperty('--pov-seats-shift', `${cam.seatsShiftPx}px`);
      els.gameView.style.setProperty('--pov-table-shift', `${cam.tableShiftPx}px`);
    }
    if (els.povYawSlider) {
      els.povYawSlider.value = String(Math.round(cam.yaw));
    }
    if (els.btnPovReset) {
      els.btnPovReset.hidden = !cam.isTurned;
    }
    if (els.povLookHint) {
      els.povLookHint.hidden = cam.isTurned;
    }
    if (!cam.isTurned) {
      focusedSeatIndex = null;
    }
    if (els.povSeatsTrack) {
      for (const card of els.povSeatsTrack.querySelectorAll('.pov-seat-card')) {
        const seatIdx = Number(card.getAttribute('data-seat-index'));
        card.classList.toggle('is-focused', cam.isTurned && focusedSeatIndex === seatIdx);
      }
    }
  }

  function getActiveTablePayload() {
    if (explicitSeatsActive && currentTablePayload) {
      return currentTablePayload;
    }
    const cfgCount = Number(activeConfig?.playerCount || activeConfig?.players) || 0;
    if (activeRoom && Array.isArray(activeRoom.players) && activeRoom.players.length >= 2) {
      const myIdx = Math.max(0, activeRoom.players.findIndex((p) => p.id === activeRoom.myId));
      return {
        playerCount: activeRoom.players.length,
        mySeatIndex: myIdx,
        seats: activeRoom.players.map((p, idx) => ({
          id: p.id,
          name: p.name || `Người ${idx + 1}`,
          personaId: idx === myIdx ? (account.getActiveUser().characterId || 'scholar') : PERSONA_CYCLE[idx % PERSONA_CYCLE.length],
          alive: true,
          badge: p.isHost ? 'Chủ' : '',
          stash: p.connected === false ? 'Mất kết nối' : ''
        }))
      };
    }

    const total = Math.max(2, Math.min(12, cfgCount || 2));
    const u = account.getActiveUser();
    const myPersona = u.characterId || 'scholar';
    const oppPersona = activeGame ? table3d.getOpponentPersona(activeGame.id) : 'master';
    const seats = [];

    const topHasScore = lastTopPlayer && lastTopPlayer.score !== undefined && lastTopPlayer.score !== null && lastTopPlayer.score !== '';
    const botHasScore = lastBottomPlayer && lastBottomPlayer.score !== undefined && lastBottomPlayer.score !== null && lastBottomPlayer.score !== '';

    seats.push({
      id: u.id || 'me',
      name: lastBottomPlayer?.name || u.displayName || 'Bạn',
      personaId: myPersona,
      color: lastBottomPlayer?.color || '',
      active: Boolean(lastBottomPlayer?.active),
      alive: true,
      stash: botHasScore ? String(lastBottomPlayer.score) : ''
    });

    for (let i = 1; i < total; i++) {
      if (i === 1 && lastTopPlayer) {
        seats.push({
          id: `opp_${i}`,
          name: lastTopPlayer.name || 'Đối thủ',
          personaId: oppPersona,
          color: lastTopPlayer.color || '',
          active: Boolean(lastTopPlayer.active),
          thinking: Boolean(lastTopPlayer.thinking),
          alive: true,
          stash: topHasScore ? String(lastTopPlayer.score) : '',
          stashHtml: lastTopPlayer.capturedHtml || ''
        });
      } else {
        seats.push({
          id: `opp_${i}`,
          name: total === 2 ? 'Đối thủ' : `Người ${i + 1}`,
          personaId: i === 1 ? oppPersona : PERSONA_CYCLE[i % PERSONA_CYCLE.length],
          alive: true,
          stash: ''
        });
      }
    }

    return {
      playerCount: total,
      mySeatIndex: 0,
      seats
    };
  }

  function renderPovPanorama() {
    if (!activeGame || !els.povPanorama || !els.povSeatsTrack) return;
    const payload = getActiveTablePayload();
    const rawSeats = Array.isArray(payload.seats) ? payload.seats : [];
    const N = Math.max(2, Math.min(12, Math.floor(Number(payload.playerCount) || rawSeats.length || 2)));
    const poly = table3d.getTablePolygon(N);
    const accent = activeGame.accentColor || '#B7832B';

    if (els.povTableBadge) {
      els.povTableBadge.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true"><polygon points="${poly.svgPoints}" fill="color-mix(in srgb, ${ui.escapeHtml(accent)} 26%, transparent)" stroke="${ui.escapeHtml(accent)}" stroke-width="16" stroke-linejoin="round"/></svg><span>${ui.escapeHtml(poly.shapeName)} · ${poly.sides} người</span>`;
    }

    if (els.povPolygonBg) {
      els.povPolygonBg.innerHTML = table3d.renderPolygonTableSvg(poly.sides, accent);
    }

    const mySeatIdx = Math.max(0, Math.min(Math.max(0, rawSeats.length - 1), Number(payload.mySeatIndex) || 0));
    const orderedOpponents = [];
    if (rawSeats.length > 0) {
      for (let offset = 1; offset < rawSeats.length; offset++) {
        const origIdx = (mySeatIdx + offset) % rawSeats.length;
        orderedOpponents.push({ seat: rawSeats[origIdx], origIdx, slotIdx: offset });
      }
    }
    const voiceState = voice.getState();
    const remoteStates = voiceState.remoteStates || {};

    els.povSeatsTrack.classList.toggle('is-crowded', orderedOpponents.length >= 4);
    els.povSeatsTrack.innerHTML = '';

    for (let k = 0; k < orderedOpponents.length; k++) {
      const entry = orderedOpponents[k];
      const s = entry.seat || {};
      const polySeat = poly.seats[Math.min(poly.seats.length - 1, k + 1)] || { yawToLookDeg: 0 };
      const alive = s.alive !== false;
      const isSpeaking = Boolean(s.speaking || (s.id && remoteStates[s.id]?.speaking));
      const isSleeping = Boolean(s.sleeping) && alive;
      let mood = 'idle';
      if (isSleeping) mood = 'sleeping';
      else if (isSpeaking) mood = 'speaking';
      else if (k === 0 && seatMoodOverride.top) mood = seatMoodOverride.top;
      else if (s.thinking) mood = 'thinking';
      else if (s.active) mood = 'active';

      const personaId = s.personaId || PERSONA_CYCLE[(entry.origIdx + 1) % PERSONA_CYCLE.length];
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pov-seat-card';
      btn.setAttribute('role', 'listitem');
      btn.setAttribute('data-seat-index', String(entry.origIdx));
      btn.setAttribute('data-yaw', String(polySeat.yawToLookDeg));
      btn.title = `Quay đầu nhìn ${s.name || 'Người chơi'}`;
      if (s.active && alive) btn.classList.add('is-active');
      if (s.thinking && alive) btn.classList.add('is-thinking');
      if (!alive) btn.classList.add('is-dead');
      if (isSleeping) btn.classList.add('is-sleeping');
      if (isSpeaking) btn.classList.add('is-speaking');
      if (Math.abs(povYaw) > 14 && focusedSeatIndex === entry.origIdx) btn.classList.add('is-focused');

      const seatAccent = (typeof s.color === 'string' && s.color.trim())
        ? s.color.trim()
        : SEAT_ACCENTS[entry.origIdx % SEAT_ACCENTS.length];
      btn.style.setProperty('--seat-accent', seatAccent);

      const stashText = s.stash ? `${s.stashIcon ? s.stashIcon + ' ' : ''}${s.stash}` : '';
      const stashInner = s.stashHtml
        ? `${stashText ? `<span>${ui.escapeHtml(stashText)}</span>` : ''}${s.stashHtml}`
        : ui.escapeHtml(stashText);
      const stashHtml = stashInner
        ? `<span class="pov-seat-stash">${stashInner}</span>`
        : '<span class="pov-seat-stash is-empty">Sẵn sàng</span>';
      const badgeHtml = s.badge
        ? `<span class="pov-seat-badge">${ui.escapeHtml(s.badge)}</span>`
        : '';

      btn.innerHTML = `
        <span class="pov-seat-avatar-box" aria-hidden="true">
          <span class="pov-seat-num">${entry.origIdx + 1}</span>
          <span class="pov-seat-avatar">${table3d.renderStickFigureSvg(personaId, mood, {
            color: seatAccent,
            alive,
            holdingCards: Boolean(s.holdingCards),
            speaking: isSpeaking
          })}</span>
        </span>
        <span class="pov-seat-card-main">
          <span class="pov-seat-head">
            <span class="pov-seat-name">${ui.escapeHtml(s.name || `Người ${entry.origIdx + 1}`)}</span>
            ${badgeHtml}
          </span>
          <span class="pov-seat-body">
            ${stashHtml}
            <span class="pov-seat-pips" aria-hidden="true">
              <i style="background:${ui.escapeHtml(seatAccent)}"></i>
              <i style="background:#1D6FE0"></i>
              <i style="background:#F4B41A"></i>
            </span>
          </span>
        </span>
      `;

      btn.addEventListener('click', () => {
        if (els.povSeatsTrack.dataset.justDragged === '1') return;
        audio.unlock();
        audio.playSound('woodTap');
        focusedSeatIndex = entry.origIdx;
        setPovYaw(polySeat.yawToLookDeg);
      });
      btn.addEventListener('dblclick', () => {
        focusedSeatIndex = null;
        setPovYaw(0);
      });

      els.povSeatsTrack.appendChild(btn);
    }
  }

  function syncMicButton() {
    const st = voice.getState();
    const title = st.micOn
      ? (st.speaking ? 'Đang thu giọng nói (chạm để tắt micro)' : 'Micro đang bật (chạm để tắt)')
      : 'Bật micro đàm thoại trực tiếp';
    for (const btn of [els.btnMic, els.btnRailMic]) {
      if (!btn) continue;
      btn.innerHTML = st.micOn ? ICONS.micOn : ICONS.micOff;
      btn.setAttribute('aria-pressed', String(st.micOn));
      btn.classList.toggle('is-speaking', Boolean(st.micOn && st.speaking));
      btn.title = title;
    }
  }

  function clearSeatEffects() {
    emotePickerOpen = false;
    if (els.btnRailEmote) els.btnRailEmote.setAttribute('aria-expanded', 'false');
    lastRivalReactionAt = 0;
    lastStatusForReact = '';
    for (const role of ['top', 'bottom']) {
      if (seatBubbleTimer[role]) {
        clearTimeout(seatBubbleTimer[role]);
        seatBubbleTimer[role] = null;
      }
      if (seatMoodTimer[role]) {
        clearTimeout(seatMoodTimer[role]);
        seatMoodTimer[role] = null;
      }
      seatBubbleText[role] = '';
      seatMoodOverride[role] = null;
    }
    if (els.povLookHint) {
      els.povLookHint.textContent = 'Kéo để quay đầu nhìn quanh bàn';
      els.povLookHint.hidden = Math.abs(povYaw) > 14;
    }
  }

  function showSeatBubble(role, text, duration = 2600) {
    if (!is3dActive() || !text) return;
    if (seatBubbleTimer[role]) {
      clearTimeout(seatBubbleTimer[role]);
      seatBubbleTimer[role] = null;
    }
    seatBubbleText[role] = text;
    if (role === 'top') {
      renderPlayerHud(els.hudTop, lastTopPlayer, 'top');
      if (els.povLookHint) {
        els.povLookHint.textContent = text;
        els.povLookHint.hidden = false;
      }
    } else {
      renderPlayerHud(els.hudBottom, lastBottomPlayer, 'bottom');
    }

    seatBubbleTimer[role] = window.setTimeout(() => {
      seatBubbleTimer[role] = null;
      seatBubbleText[role] = '';
      if (!activeGame) return;
      if (role === 'top') {
        renderPlayerHud(els.hudTop, lastTopPlayer, 'top');
        if (els.povLookHint) {
          els.povLookHint.textContent = 'Kéo để quay đầu nhìn quanh bàn';
          els.povLookHint.hidden = Math.abs(povYaw) > 14;
        }
      } else {
        renderPlayerHud(els.hudBottom, lastBottomPlayer, 'bottom');
      }
    }, duration);
  }

  function setSeatMoodTemp(role, mood, duration = 1800) {
    if (seatMoodTimer[role]) {
      clearTimeout(seatMoodTimer[role]);
      seatMoodTimer[role] = null;
    }
    seatMoodOverride[role] = mood;
    if (activeGame) {
      if (role === 'top') {
        renderPlayerHud(els.hudTop, lastTopPlayer, 'top');
        renderPovPanorama();
      } else {
        renderPlayerHud(els.hudBottom, lastBottomPlayer, 'bottom');
      }
    }
    seatMoodTimer[role] = window.setTimeout(() => {
      seatMoodTimer[role] = null;
      seatMoodOverride[role] = null;
      if (!activeGame) return;
      if (role === 'top') {
        renderPlayerHud(els.hudTop, lastTopPlayer, 'top');
        renderPovPanorama();
      } else {
        renderPlayerHud(els.hudBottom, lastBottomPlayer, 'bottom');
      }
    }, duration);
  }

  function syncAudioButtons() {
    const snd = audio.isSoundEnabled();
    for (const btn of [els.btnSound, els.btnRailSound]) {
      if (!btn) continue;
      btn.innerHTML = snd ? ICONS.soundOn : ICONS.soundOff;
      btn.classList.toggle('is-muted', !snd);
      btn.setAttribute('aria-pressed', String(snd));
    }
  }

  function initStaticIcons() {
    if (els.btnBack) els.btnBack.innerHTML = ICONS.back;
    if (els.btnRules && !els.btnRules.querySelector('.topbar-rules-badge')) {
      els.btnRules.innerHTML = ICONS.rules;
    }
    if (els.btnSettings) {
      const iconSlot = els.btnSettings.querySelector('.topbar-btn-icon');
      if (iconSlot) iconSlot.innerHTML = ICONS.settings;
      else els.btnSettings.innerHTML = ICONS.settings;
    }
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
    const modeKeys = [
      'mode',
      'difficulty',
      'caseId',
      'topic',
      'targetVp',
      'rounds',
      'playerCount',
      'players',
      'playerSide',
      'wordPack',
      'timerMinutes'
    ];
    const parts = [];
    for (const opt of game.setupOptions) {
      if (opt.type === 'toggle') continue;
      if (opt.showWhen) {
        const { key, value } = opt.showWhen;
        if (Array.isArray(value) ? !value.includes(config[key]) : config[key] !== value) {
          continue;
        }
      }
      if (modeKeys.includes(opt.key)) {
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
      card.style.setProperty('--card-accent', game.accentColor || '#DF2A22');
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

  function resolveSeatMood(player, seatRole) {
    if (seatMoodOverride[seatRole]) return seatMoodOverride[seatRole];
    if (player.thinking) return 'thinking';
    if (player.active) return 'active';
    return 'idle';
  }

  function renderPlayerHud(el, player, seatRole = 'top') {
    if (!el) return;
    if (seatRole === 'top') lastTopPlayer = player || null;
    else lastBottomPlayer = player || null;

    if (!player) {
      el.innerHTML = '';
      el.classList.remove('is-active', 'is-thinking', 'is-alert', 'is-speaking');
      return;
    }

    const use3d = is3dActive() && Boolean(activeGame);
    const localSpeaking = seatRole === 'bottom' && voice.getState().micOn && voice.getState().speaking;
    const mood = localSpeaking ? 'speaking' : resolveSeatMood(player, seatRole);
    el.classList.toggle('is-active', Boolean(player.active));
    el.classList.toggle('is-thinking', Boolean(player.thinking));
    el.classList.toggle('is-alert', mood === 'alert');
    el.classList.toggle('is-speaking', localSpeaking);

    const colorDot = player.color
      ? `<span class="${use3d ? 'seat-char-dot' : 'hud-avatar-dot'}" style="background:${ui.escapeHtml(player.color)}"></span>`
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

    let avatarHtml = '';
    if (use3d) {
      const personaId = seatRole === 'top'
        ? table3d.getOpponentPersona(activeGame.id)
        : (account.getActiveUser().characterId || 'scholar');
      const seatBadgeHtml = seatRole === 'bottom'
        ? '<span class="hud-seat-num" aria-hidden="true">1</span>'
        : '';
      avatarHtml = `
        <div class="seat-char-holder" aria-hidden="true">
          ${seatBadgeHtml}
          <div class="seat-char-wrap">
            ${table3d.renderStickFigureSvg(personaId, mood, {
              color: player.color || '',
              speaking: localSpeaking
            })}
            ${colorDot}
          </div>
        </div>
      `;
    } else {
      avatarHtml = `
        <div class="hud-avatar">
          <span>${ui.escapeHtml(player.avatar || '?')}</span>
          ${colorDot}
        </div>
      `;
    }

    const bubbleHtml = use3d && seatBubbleText[seatRole]
      ? `<div class="seat-speech-bubble" role="status">${ui.escapeHtml(seatBubbleText[seatRole])}</div>`
      : '';

    const emoteBtnHtml = use3d && seatRole === 'bottom'
      ? `<button type="button" class="emote-trigger-btn" aria-label="Thả biểu cảm" aria-expanded="${String(emotePickerOpen)}" title="Biểu cảm nhanh">💬</button>`
      : '';

    const emotePickerHtml = use3d && seatRole === 'bottom' && emotePickerOpen
      ? `<div class="emote-picker" role="menu" aria-label="Chọn biểu cảm nhanh">${table3d.EMOTES.map(
        (em) => `<button type="button" class="emote-chip" role="menuitem" data-emote="${ui.escapeHtml(em)}">${ui.escapeHtml(em)}</button>`
      ).join('')}</div>`
      : '';

    if (use3d && seatRole === 'bottom' && els.btnRailEmote) {
      els.btnRailEmote.setAttribute('aria-expanded', String(emotePickerOpen));
    }

    el.innerHTML = `
      ${bubbleHtml}
      ${emotePickerHtml}
      ${avatarHtml}
      <div class="hud-main">
        <div class="hud-name-row">
          <span class="hud-name">${ui.escapeHtml(player.name || '')}</span>
          ${turnTag}
        </div>
        ${captured}
      </div>
      ${thinkingHtml}
      ${scoreHtml}
      ${emoteBtnHtml}
    `;

    if (use3d && seatRole === 'bottom') {
      const trig = el.querySelector('.emote-trigger-btn');
      if (trig) {
        trig.addEventListener('click', (e) => {
          e.stopPropagation();
          audio.unlock();
          audio.playSound('woodTap');
          emotePickerOpen = !emotePickerOpen;
          renderPlayerHud(els.hudBottom, lastBottomPlayer, 'bottom');
        });
      }
      for (const chip of el.querySelectorAll('.emote-chip')) {
        chip.addEventListener('click', (e) => {
          e.stopPropagation();
          const text = chip.getAttribute('data-emote') || '';
          audio.unlock();
          audio.playSound('woodTap');
          audio.vibrate(8);
          emotePickerOpen = false;
          if (els.btnRailEmote) els.btnRailEmote.setAttribute('aria-expanded', 'false');
          setSeatMoodTemp('bottom', 'win', 1400);
          showSeatBubble('bottom', text, 2600);
        });
      }
    }
  }

  function updateStatusBanner(text) {
    if (!els.statusBanner) return;
    const msg = text || '';
    els.statusBanner.textContent = msg;
    const lower = msg.toLowerCase();
    const isAlert = lower.includes('chiếu') || lower.includes('thắng') || lower.includes('thua') || lower.includes('hết cờ') || lower.includes('uno') || lower.includes('nổ') || lower.includes('phá án');
    els.statusBanner.classList.toggle('is-alert', isAlert);

    if (is3dActive() && activeGame && msg && msg !== lastStatusForReact) {
      lastStatusForReact = msg;
      const now = Date.now();
      const canReact = now - lastRivalReactionAt > 2400;
      if (canReact) {
        if (lower.includes('chiếu')) {
          lastRivalReactionAt = now;
          setSeatMoodTemp('top', 'alert', 1600);
          showSeatBubble('top', '😮 Chiếu tướng rồi!', 2200);
        } else if (lower.includes('ăn ') || lower.includes('nổ')) {
          lastRivalReactionAt = now;
          setSeatMoodTemp('top', 'alert', 1500);
          showSeatBubble('top', '😅 Hú hồn!', 2000);
        }
      }
    }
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
    clearSeatEffects();
    setAtmosphere('normal');
    fx3d.clearFx(els.fx3dLayer);
    if (povHandTimer) {
      clearTimeout(povHandTimer);
      povHandTimer = null;
    }
    if (els.povHands) els.povHands.classList.remove('is-reaching');
    explicitSeatsActive = false;
    currentTablePayload = null;
    focusedSeatIndex = null;
    setPovYaw(0);
    setPovZoom(1.0);
    setPovTiltOffset(0);
    lastTopPlayer = null;
    lastBottomPlayer = null;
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
      characterId: u.characterId || 'scholar',
      isGuest: u.isGuest
    };

    const resolveSeatMeta = () => {
      const payload = getActiveTablePayload();
      const seatCount = Math.max(2, Math.min(12, Number(payload.playerCount) || payload.seats?.length || 2));
      const mySeatIndex = Number(payload.mySeatIndex) || 0;
      return { seatCount, mySeatIndex };
    };

    const fxApi = {
      cardStack: cardStack3d,
      models: models3d,
      rollDice: (values, opts = {}) => {
        if (!isCurrent()) return;
        const { seatCount, mySeatIndex } = resolveSeatMeta();
        fx3d.rollDice3D(els.fx3dLayer, values, { ...opts, seatCount });
        if (opts.fromSeatIndex === undefined || opts.fromSeatIndex === 0 || opts.fromSeatIndex === mySeatIndex) {
          triggerHandReach();
        }
      },
      throwCard: (cardSpec, opts = {}) => {
        if (!isCurrent()) return;
        const { seatCount, mySeatIndex } = resolveSeatMeta();
        fx3d.throwCard3D(els.fx3dLayer, cardSpec, { ...opts, seatCount });
        if (opts.from === undefined || opts.from === 'me' || opts.from === 0 || opts.from === mySeatIndex) {
          triggerHandReach();
        }
      },
      setAtmosphere: (mode) => {
        if (!isCurrent()) return;
        setAtmosphere(mode);
      },
      updateTableSeats: (payload) => {
        if (!isCurrent() || !payload || typeof payload !== 'object') return;
        explicitSeatsActive = true;
        currentTablePayload = payload;
        renderPovPanorama();
      }
    };

    return {
      currentUser,
      room: roomSession || null,
      fx: fxApi,
      playSound: (name) => {
        if (isCurrent()) audio.playSound(name);
      },
      vibrate: (pattern) => {
        if (isCurrent()) audio.vibrate(pattern);
      },
      updateHud: (hud = {}) => {
        if (!isCurrent()) return;
        if ('topPlayer' in hud) renderPlayerHud(els.hudTop, hud.topPlayer, 'top');
        if ('bottomPlayer' in hud) renderPlayerHud(els.hudBottom, hud.bottomPlayer, 'bottom');
        if (('topPlayer' in hud || 'bottomPlayer' in hud) && !explicitSeatsActive) {
          renderPovPanorama();
        }
        if ('statusText' in hud) updateStatusBanner(hud.statusText);
        syncActionButtons(hud);
      },
      onGameOver: (payload = {}) => {
        if (!isCurrent() || activeMatchEnded) return;
        activeMatchEnded = true;
        flushPlaytime(false);
        const durationSec = Math.max(0, Math.floor(matchActivePlaySec));
        stopPlaytimeTracker(false);

        const result = payload.result || 'pvp';
        if (is3dActive()) {
          if (result === 'win') {
            setSeatMoodTemp('bottom', 'win', 4000);
            setSeatMoodTemp('top', 'alert', 4000);
          } else if (result === 'loss') {
            setSeatMoodTemp('top', 'win', 4000);
            setSeatMoodTemp('bottom', 'alert', 4000);
          }
          renderPovPanorama();
        }

        storage.clearMatch(game.id);
        storage.recordResult(game.id, result);
        const recOut = account.recordMatch({
          gameId: game.id,
          gameName: game.name,
          category: game.category || '',
          categories: Array.isArray(game.categories) ? game.categories : [],
          result,
          durationSec,
          modeLabel: formatModeLabel(game, config, roomSession),
          recordPlaytime: false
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

    if (detachVoiceRoom) {
      detachVoiceRoom();
      detachVoiceRoom = null;
    }
    if (activeRoom) {
      detachVoiceRoom = voice.attachRoom(activeRoom);
    }
    syncMicButton();

    if (!savedState && !activeRoom) {
      storage.clearMatch(game.id);
    }

    if (els.topbarTitle) els.topbarTitle.textContent = game.name;
    if (els.topbarMode) els.topbarMode.textContent = formatModeLabel(game, activeConfig, activeRoom);
    applyGameTilt(game.id);
    setAtmosphere('normal');
    setPovYaw(0);
    setPovZoom(1.0);
    setPovTiltOffset(0);
    renderPlayerHud(els.hudTop, null, 'top');
    renderPlayerHud(els.hudBottom, null, 'bottom');
    renderPovPanorama();
    updateStatusBanner('');

    els.lobbyView.hidden = true;
    els.gameView.hidden = false;
    document.body.classList.add('is-playing');
    document.body.classList.toggle('is-3d-table', is3dActive());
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

    if (!explicitSeatsActive) {
      renderPovPanorama();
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
      table3dApi: table3d,
      gameList: GAME_LIST,
      onChanged: (newlyUnlocked) => {
        announceUnlocked(newlyUnlocked);
        renderLobby();
        if (activeGame) {
          renderPlayerHud(els.hudBottom, lastBottomPlayer, 'bottom');
        }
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
        characterId: u.characterId || 'scholar',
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
    if (detachVoiceRoom) {
      detachVoiceRoom();
      detachVoiceRoom = null;
    }
    voice.stop();
    setAtmosphere('normal');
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

    // Close emote picker when tapping elsewhere inside game view
    if (els.gameView) {
      els.gameView.addEventListener('click', (e) => {
        if (!emotePickerOpen) return;
        if (e.target.closest('.emote-picker') || e.target.closest('.emote-trigger-btn') || e.target.closest('#btn-rail-emote')) return;
        emotePickerOpen = false;
        if (els.btnRailEmote) els.btnRailEmote.setAttribute('aria-expanded', 'false');
        renderPlayerHud(els.hudBottom, lastBottomPlayer, 'bottom');
      });
    }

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

    const handleToggleSound = () => {
      audio.unlock();
      const next = audio.setSoundEnabled(!audio.isSoundEnabled());
      syncAudioButtons();
      ui.showToast(next ? 'Đã bật âm thanh' : 'Đã tắt âm thanh', 1500);
    };

    if (els.btnSound) els.btnSound.addEventListener('click', handleToggleSound);
    if (els.btnRailSound) els.btnRailSound.addEventListener('click', handleToggleSound);

    if (els.btnTheme) {
      els.btnTheme.addEventListener('click', () => {
        audio.unlock();
        audio.playSound('woodTap');
        const next = storage.getTheme() === 'dark' ? 'light' : 'dark';
        storage.setTheme(next);
        applyTheme(next);
      });
    }

    const handleToggleMic = async () => {
      audio.unlock();
      const res = await voice.toggleMic();
      syncMicButton();
      if (activeGame) {
        renderPlayerHud(els.hudBottom, lastBottomPlayer, 'bottom');
        renderPovPanorama();
      }
      if (res && res.message) {
        ui.showToast(res.message, 2400);
      }
    };

    if (els.btnMic) els.btnMic.addEventListener('click', handleToggleMic);
    if (els.btnRailMic) els.btnRailMic.addEventListener('click', handleToggleMic);

    if (els.btnRailEmote) {
      els.btnRailEmote.addEventListener('click', (e) => {
        e.stopPropagation();
        if (!activeGame || !is3dActive()) return;
        audio.unlock();
        audio.playSound('woodTap');
        emotePickerOpen = !emotePickerOpen;
        els.btnRailEmote.setAttribute('aria-expanded', String(emotePickerOpen));
        renderPlayerHud(els.hudBottom, lastBottomPlayer, 'bottom');
      });
    }

    const handleTogglePov = () => {
      audio.unlock();
      audio.playSound('woodTap');
      audio.vibrate(8);
      const next = is3dActive() ? '2d' : '3d';
      storage.setViewMode(next);
      applyViewMode(next);
      ui.showToast(next === '3d' ? 'Đã bật góc nhìn bàn POV' : 'Đã chuyển sang bàn phẳng 2D', 1500);
    };

    if (els.btn3d) els.btn3d.addEventListener('click', handleTogglePov);
    if (els.btnRailPov) els.btnRailPov.addEventListener('click', handleTogglePov);

    if (els.btnPovZoomIn) {
      els.btnPovZoomIn.addEventListener('click', () => {
        audio.unlock();
        audio.playSound('woodTap');
        setPovZoom(povZoom + POV_ZOOM_STEP);
      });
    }

    if (els.btnPovZoomOut) {
      els.btnPovZoomOut.addEventListener('click', () => {
        audio.unlock();
        audio.playSound('woodTap');
        setPovZoom(povZoom - POV_ZOOM_STEP);
      });
    }

    if (els.btnPovPeek) {
      els.btnPovPeek.addEventListener('click', () => {
        audio.unlock();
        audio.playSound('woodTap');
        focusedSeatIndex = null;
        if (povYaw < -14) setPovYaw(38);
        else if (povYaw > 14) setPovYaw(0);
        else setPovYaw(-38);
      });
    }

    if (els.btnPovTilt) {
      els.btnPovTilt.addEventListener('click', () => {
        audio.unlock();
        audio.playSound('woodTap');
        let next = 0;
        let label = 'Góc nghiêng: Mặc định';
        if (povTiltOffset === 0) {
          next = 8;
          label = 'Góc nghiêng: Sâu hơn (+8°)';
        } else if (povTiltOffset > 0) {
          next = -10;
          label = 'Góc nghiêng: Phẳng hơn (-10°)';
        }
        setPovTiltOffset(next);
        ui.showToast(label, 1400);
      });
    }

    if (els.btnPovCenter) {
      els.btnPovCenter.addEventListener('click', () => {
        audio.unlock();
        audio.playSound('woodTap');
        focusedSeatIndex = null;
        setPovYaw(0);
        setPovZoom(1.0);
        setPovTiltOffset(0);
      });
    }

    if (els.povYawSlider) {
      els.povYawSlider.addEventListener('input', () => {
        focusedSeatIndex = null;
        setPovYaw(Number(els.povYawSlider.value));
      });
    }

    if (els.btnPovReset) {
      els.btnPovReset.addEventListener('click', () => {
        audio.unlock();
        audio.playSound('woodTap');
        focusedSeatIndex = null;
        setPovYaw(0);
      });
    }

    if (els.povSeatsTrack) {
      let dragging = false;
      let startX = 0;
      let startYaw = 0;
      let moved = false;

      const onDown = (e) => {
        if (e.button && e.button !== 0) return;
        dragging = true;
        moved = false;
        startX = e.clientX;
        startYaw = povYaw;
        els.povSeatsTrack.dataset.justDragged = '0';
      };

      const onMove = (e) => {
        if (!dragging) return;
        const dx = e.clientX - startX;
        if (!moved && Math.abs(dx) > 8) {
          moved = true;
          els.povSeatsTrack.classList.add('is-dragging');
        }
        if (moved) {
          focusedSeatIndex = null;
          setPovYaw(startYaw - dx * 0.45);
        }
      };

      const onUp = () => {
        if (!dragging) return;
        dragging = false;
        els.povSeatsTrack.classList.remove('is-dragging');
        if (moved) {
          els.povSeatsTrack.dataset.justDragged = '1';
          window.setTimeout(() => {
            if (els.povSeatsTrack) els.povSeatsTrack.dataset.justDragged = '0';
          }, 90);
        }
      };

      els.povSeatsTrack.addEventListener('pointerdown', onDown);
      window.addEventListener('pointermove', onMove, { passive: true });
      window.addEventListener('pointerup', onUp);
      window.addEventListener('pointercancel', onUp);
      els.povSeatsTrack.addEventListener('dblclick', () => {
        focusedSeatIndex = null;
        setPovYaw(0);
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
        clearSeatEffects();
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
    applyViewMode(storage.getViewMode());
    setPovZoom(1.0);
    setPovTiltOffset(0);
    syncAudioButtons();
    syncMicButton();
    initStaticIcons();
    voice.onStateChange(() => {
      syncMicButton();
      if (activeGame) {
        renderPlayerHud(els.hudBottom, lastBottomPlayer, 'bottom');
        renderPovPanorama();
      }
    });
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

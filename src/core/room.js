export const room = (() => {
  const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const PEER_PREFIX = 'hoicoviet-room-';
  const PEERJS_URL = 'https://unpkg.com/peerjs@1.5.4/dist/peerjs.min.js';
  const ICE_SERVERS = [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:global.stun.twilio.com:3478' }
  ];

  let activeSession = null;
  let peerLoadPromise = null;

  function randomId(prefix = 'p') {
    return `${prefix}_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-3)}`;
  }

  function generateCode(length = 5) {
    let out = '';
    for (let i = 0; i < length; i++) {
      out += CODE_ALPHABET[Math.floor(Math.random() * CODE_ALPHABET.length)];
    }
    return out;
  }

  function normalizeCode(code) {
    return String(code || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
  }

  function loadPeerJs(timeoutMs = 4000) {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      return Promise.resolve(null);
    }
    if (typeof window.Peer === 'function') {
      return Promise.resolve(window.Peer);
    }
    if (peerLoadPromise) return peerLoadPromise;

    peerLoadPromise = new Promise((resolve) => {
      let done = false;
      const finish = (ctor) => {
        if (done) return;
        done = true;
        if (!ctor) peerLoadPromise = null;
        resolve(ctor || null);
      };

      const timer = setTimeout(() => finish(null), timeoutMs);

      try {
        const existing = document.querySelector('script[data-peerjs-loader="1"]');
        if (existing) {
          existing.addEventListener('load', () => {
            clearTimeout(timer);
            finish(typeof window.Peer === 'function' ? window.Peer : null);
          }, { once: true });
          existing.addEventListener('error', () => {
            clearTimeout(timer);
            finish(null);
          }, { once: true });
          return;
        }

        const script = document.createElement('script');
        script.src = PEERJS_URL;
        script.async = true;
        script.crossOrigin = 'anonymous';
        script.dataset.peerjsLoader = '1';
        script.onload = () => {
          clearTimeout(timer);
          finish(typeof window.Peer === 'function' ? window.Peer : null);
        };
        script.onerror = () => {
          clearTimeout(timer);
          finish(null);
        };
        document.head.appendChild(script);
      } catch {
        clearTimeout(timer);
        finish(null);
      }
    });

    return peerLoadPromise;
  }

  function createSessionObject({ isHost, roomCode, gameId, user, maxPlayers = 12 }) {
    const myId = user?.id && user.id !== 'guest'
      ? `${user.id}_${Math.random().toString(36).slice(2, 5)}`
      : randomId(isHost ? 'host' : 'peer');
    const myName = String(user?.displayName || (isHost ? 'Chủ phòng' : 'Khách')).slice(0, 24);
    const myAvatar = user?.avatar || '🪷';

    let closed = false;
    let currentGameId = gameId || 'werewolf';
    let hostPeerId = isHost ? myId : '';
    let bc = null;
    let peer = null;
    let hostConn = null;
    let peerReady = false;
    let bcReady = false;
    const peerConns = new Map(); // playerId -> DataConnection
    const rawConnToPlayerId = new Map(); // conn.peer -> playerId
    const players = isHost
      ? [{ id: myId, name: myName, avatar: myAvatar, isHost: true, connected: true }]
      : [{ id: myId, name: myName, avatar: myAvatar, isHost: false, connected: true }];

    const actionListeners = new Set();
    const viewListeners = new Set();
    const playersListeners = new Set();
    const gameStartListeners = new Set();
    const transportListeners = new Set();
    const peerCallListeners = new Set();
    const voiceStateListeners = new Set();
    const seenMsgIds = new Set();
    const seenMsgQueue = [];

    function markSeen(msgId) {
      if (!msgId) return false;
      if (seenMsgIds.has(msgId)) return true;
      seenMsgIds.add(msgId);
      seenMsgQueue.push(msgId);
      if (seenMsgQueue.length > 200) {
        const old = seenMsgQueue.shift();
        seenMsgIds.delete(old);
      }
      return false;
    }

    function computeTransport() {
      if (peerReady && bcReady) return 'hybrid';
      if (peerReady) return 'p2p';
      return 'local';
    }

    function notifyTransport() {
      const t = computeTransport();
      session.transport = t;
      for (const fn of transportListeners) {
        try { fn(t); } catch { /* ignore */ }
      }
    }

    function notifyPlayers() {
      const snapshot = players.map((p) => ({ ...p }));
      session.players = snapshot;
      for (const fn of playersListeners) {
        try { fn(snapshot); } catch { /* ignore */ }
      }
    }

    function makeEnvelope(type, payload, to = null) {
      return {
        __hcv: 1,
        msgId: randomId('m'),
        roomCode,
        type,
        from: myId,
        to,
        payload,
        ts: Date.now()
      };
    }

    function sendBc(env) {
      if (!bc || closed) return;
      try {
        bc.postMessage(env);
      } catch {
        // ignore
      }
    }

    function sendToPeer(playerId, env) {
      const conn = peerConns.get(playerId);
      if (conn && conn.open) {
        try {
          conn.send(env);
          return true;
        } catch {
          return false;
        }
      }
      return false;
    }

    function broadcastRoster() {
      if (!isHost || closed) return;
      const env = makeEnvelope('roster', {
        hostId: myId,
        gameId: currentGameId,
        players: players.map((p) => ({ ...p }))
      });
      sendBc(env);
      for (const [pid, conn] of peerConns.entries()) {
        if (pid !== myId && conn && conn.open) {
          try { conn.send(env); } catch { /* ignore */ }
        }
      }
      notifyPlayers();
    }

    function upsertPlayer(info) {
      if (!info || !info.id) return false;
      const idx = players.findIndex((p) => p.id === info.id);
      if (idx >= 0) {
        players[idx] = {
          ...players[idx],
          name: String(info.name || players[idx].name).slice(0, 24),
          avatar: info.avatar || players[idx].avatar,
          connected: true
        };
        return true;
      }
      if (players.length >= maxPlayers) return false;
      players.push({
        id: info.id,
        name: String(info.name || 'Người chơi').slice(0, 24),
        avatar: info.avatar || '🪷',
        isHost: Boolean(info.isHost),
        connected: true
      });
      return true;
    }

    function handleIncoming(env, sourceConn = null) {
      if (closed || !env || env.__hcv !== 1 || env.roomCode !== roomCode) return;
      if (env.from === myId) return;
      if (env.to && env.to !== myId) return;
      if (env.msgId && markSeen(env.msgId)) return;

      switch (env.type) {
        case 'join': {
          if (!isHost) return;
          const info = env.payload || {};
          const pid = info.id || env.from;
          if (sourceConn && pid) {
            peerConns.set(pid, sourceConn);
            if (sourceConn.peer) rawConnToPlayerId.set(sourceConn.peer, pid);
          }
          upsertPlayer({ id: pid, name: info.name, avatar: info.avatar, isHost: false });
          broadcastRoster();
          break;
        }
        case 'roster': {
          if (isHost) return;
          const list = Array.isArray(env.payload?.players) ? env.payload.players : [];
          hostPeerId = env.payload?.hostId || env.from || hostPeerId;
          if (env.payload?.gameId) currentGameId = env.payload.gameId;
          players.length = 0;
          for (const p of list) {
            players.push({ ...p });
          }
          if (!players.some((p) => p.id === myId)) {
            players.push({ id: myId, name: myName, avatar: myAvatar, isHost: false, connected: true });
          }
          notifyPlayers();
          break;
        }
        case 'leave': {
          const leftId = env.payload?.id || env.from;
          if (isHost) {
            const idx = players.findIndex((p) => p.id === leftId);
            if (idx >= 0) {
              players.splice(idx, 1);
            }
            peerConns.delete(leftId);
            broadcastRoster();
          } else if (leftId === hostPeerId) {
            const idx = players.findIndex((p) => p.id === leftId);
            if (idx >= 0) players[idx].connected = false;
            notifyPlayers();
          }
          break;
        }
        case 'start': {
          if (isHost) return;
          const data = {
            gameId: env.payload?.gameId || currentGameId,
            config: env.payload?.config || {}
          };
          for (const fn of gameStartListeners) {
            try { fn(data); } catch { /* ignore */ }
          }
          break;
        }
        case 'view': {
          if (isHost) return;
          const viewData = env.payload?.view;
          for (const fn of viewListeners) {
            try { fn(viewData); } catch { /* ignore */ }
          }
          break;
        }
        case 'action': {
          if (!isHost) return;
          const act = env.payload?.action;
          for (const fn of actionListeners) {
            try { fn(env.from, act); } catch { /* ignore */ }
          }
          break;
        }
        case 'query_roster': {
          if (!isHost) return;
          broadcastRoster();
          break;
        }
        case 'voice_state': {
          const info = env.payload || {};
          const payload = {
            micOn: Boolean(info.micOn),
            speaking: Boolean(info.speaking)
          };
          for (const fn of voiceStateListeners) {
            try { fn(env.from, payload); } catch { /* ignore */ }
          }
          if (isHost) {
            for (const [pid, conn] of peerConns.entries()) {
              if (pid !== env.from && pid !== myId && conn && conn.open) {
                try { conn.send(env); } catch { /* ignore */ }
              }
            }
          }
          break;
        }
        default:
          break;
      }
    }

    function sendJoinAnnouncement() {
      if (isHost || closed) return;
      const env = makeEnvelope('join', { id: myId, name: myName, avatar: myAvatar });
      sendBc(env);
      if (hostConn && hostConn.open) {
        try { hostConn.send(env); } catch { /* ignore */ }
      }
    }

    function initBroadcastChannel() {
      if (typeof BroadcastChannel === 'undefined') return;
      try {
        bc = new BroadcastChannel(`hoicoviet_room_${roomCode}`);
        bcReady = true;
        bc.onmessage = (e) => handleIncoming(e.data, null);
        bc.onmessageerror = () => {};
        if (!isHost) {
          sendJoinAnnouncement();
        }
        notifyTransport();
      } catch {
        bc = null;
        bcReady = false;
      }
    }

    function initPeerJs() {
      loadPeerJs(4000)
        .then((PeerCtor) => {
          if (closed || !PeerCtor) return;
          try {
            peer = isHost
              ? new PeerCtor(`${PEER_PREFIX}${roomCode}`, { config: { iceServers: ICE_SERVERS } })
              : new PeerCtor({ config: { iceServers: ICE_SERVERS } });

            peer.on('open', () => {
              if (closed) return;
              peerReady = true;
              notifyTransport();
              if (!isHost) {
                try {
                  const conn = peer.connect(`${PEER_PREFIX}${roomCode}`, { reliable: true });
                  hostConn = conn;
                  conn.on('open', () => {
                    if (closed) return;
                    sendJoinAnnouncement();
                  });
                  conn.on('data', (data) => handleIncoming(data, conn));
                  conn.on('close', () => {
                    if (hostConn === conn) hostConn = null;
                  });
                  conn.on('error', () => { /* graceful fallback to BroadcastChannel */ });
                } catch {
                  // ignore P2P dial error
                }
              }
            });

            if (isHost) {
              peer.on('connection', (conn) => {
                if (closed) return;
                conn.on('data', (data) => handleIncoming(data, conn));
                conn.on('close', () => {
                  const pid = rawConnToPlayerId.get(conn.peer);
                  if (pid) {
                    rawConnToPlayerId.delete(conn.peer);
                    peerConns.delete(pid);
                    const p = players.find((x) => x.id === pid);
                    if (p) p.connected = false;
                    broadcastRoster();
                  }
                });
                conn.on('error', () => { /* ignore */ });
              });
            }

            peer.on('call', (call) => {
              if (closed) return;
              for (const fn of peerCallListeners) {
                try { fn(call); } catch { /* ignore */ }
              }
            });

            peer.on('error', () => {
              // Gracefully stay on BroadcastChannel without throwing
              peerReady = false;
              notifyTransport();
            });
          } catch {
            peerReady = false;
            notifyTransport();
          }
        })
        .catch(() => {
          peerReady = false;
          notifyTransport();
        });
    }

    function getInviteUrl() {
      try {
        if (typeof window !== 'undefined' && window.location && window.location.href) {
          const base = window.location.href.split('#')[0];
          return `${base}#room=${encodeURIComponent(roomCode)}`;
        }
      } catch {
        // ignore
      }
      return `#room=${roomCode}`;
    }

    function broadcastView(makeViewFn) {
      if (!isHost || closed) return;
      for (const p of players) {
        if (!p || p.id === myId || p.isHost) continue;
        let viewObj = null;
        try {
          viewObj = typeof makeViewFn === 'function' ? makeViewFn(p.id) : makeViewFn;
        } catch {
          continue;
        }
        const env = makeEnvelope('view', { view: viewObj }, p.id);
        sendToPeer(p.id, env);
        sendBc(env);
      }
    }

    function sendAction(actionObj) {
      if (isHost || closed) return;
      const env = makeEnvelope('action', { action: actionObj }, hostPeerId || null);
      if (hostConn && hostConn.open) {
        try { hostConn.send(env); } catch { /* ignore */ }
      }
      sendBc(env);
    }

    function onAction(fn) {
      if (typeof fn !== 'function') return () => {};
      actionListeners.add(fn);
      return () => actionListeners.delete(fn);
    }

    function onView(fn) {
      if (typeof fn !== 'function') return () => {};
      viewListeners.add(fn);
      return () => viewListeners.delete(fn);
    }

    function onPlayersChange(fn) {
      if (typeof fn !== 'function') return () => {};
      playersListeners.add(fn);
      return () => playersListeners.delete(fn);
    }

    function onGameStart(fn) {
      if (typeof fn !== 'function') return () => {};
      gameStartListeners.add(fn);
      return () => gameStartListeners.delete(fn);
    }

    function onTransportChange(fn) {
      if (typeof fn !== 'function') return () => {};
      transportListeners.add(fn);
      return () => transportListeners.delete(fn);
    }

    function getRemotePeerIds() {
      const ids = new Set();
      if (hostConn && hostConn.peer) ids.add(hostConn.peer);
      for (const conn of peerConns.values()) {
        if (conn && conn.peer) ids.add(conn.peer);
      }
      if (peer && peer.id) ids.delete(peer.id);
      return [...ids];
    }

    function onIncomingCall(fn) {
      if (typeof fn !== 'function') return () => {};
      peerCallListeners.add(fn);
      return () => peerCallListeners.delete(fn);
    }

    function broadcastVoiceState({ micOn = false, speaking = false } = {}) {
      if (closed) return;
      const env = makeEnvelope('voice_state', {
        micOn: Boolean(micOn),
        speaking: Boolean(speaking)
      });
      sendBc(env);
      if (hostConn && hostConn.open) {
        try { hostConn.send(env); } catch { /* ignore */ }
      }
      for (const [pid, conn] of peerConns.entries()) {
        if (pid !== myId && conn && conn.open) {
          try { conn.send(env); } catch { /* ignore */ }
        }
      }
    }

    function onVoiceState(fn) {
      if (typeof fn !== 'function') return () => {};
      voiceStateListeners.add(fn);
      return () => voiceStateListeners.delete(fn);
    }

    function startGame(targetGameId, config = {}) {
      if (!isHost || closed) return;
      currentGameId = targetGameId || currentGameId;
      const env = makeEnvelope('start', { gameId: currentGameId, config: config || {} });
      sendBc(env);
      for (const [pid, conn] of peerConns.entries()) {
        if (pid !== myId && conn && conn.open) {
          try { conn.send(env); } catch { /* ignore */ }
        }
      }
    }

    function setSelectedGame(nextGameId) {
      if (!isHost || closed) return;
      currentGameId = nextGameId;
      broadcastRoster();
    }

    function leave() {
      if (closed) return;
      closed = true;
      const env = makeEnvelope('leave', { id: myId });
      sendBc(env);
      if (hostConn && hostConn.open) {
        try { hostConn.send(env); } catch { /* ignore */ }
        try { hostConn.close(); } catch { /* ignore */ }
      }
      for (const conn of peerConns.values()) {
        try {
          conn.send(env);
          conn.close();
        } catch {
          // ignore
        }
      }
      peerConns.clear();
      rawConnToPlayerId.clear();
      if (bc) {
        try { bc.close(); } catch { /* ignore */ }
        bc = null;
      }
      if (peer) {
        try { peer.destroy(); } catch { /* ignore */ }
        peer = null;
      }
      actionListeners.clear();
      viewListeners.clear();
      playersListeners.clear();
      gameStartListeners.clear();
      transportListeners.clear();
      peerCallListeners.clear();
      voiceStateListeners.clear();
      if (activeSession === session) {
        activeSession = null;
      }
    }

    const session = {
      isRoom: true,
      isHost: Boolean(isHost),
      roomCode,
      myId,
      myName,
      myAvatar,
      getGameId: () => currentGameId,
      setSelectedGame,
      players: players.map((p) => ({ ...p })),
      transport: 'local',
      getInviteUrl,
      broadcastView,
      sendAction,
      onAction,
      onView,
      onPlayersChange,
      startGame,
      onGameStart,
      onTransportChange,
      getPeer: () => peer,
      getRemotePeerIds,
      onIncomingCall,
      broadcastVoiceState,
      onVoiceState,
      leave
    };

    initBroadcastChannel();
    initPeerJs();

    return session;
  }

  function createRoom({ gameId = 'werewolf', hostUser = null, maxPlayers = 12 } = {}) {
    if (activeSession) activeSession.leave();
    const code = generateCode(5);
    activeSession = createSessionObject({
      isHost: true,
      roomCode: code,
      gameId,
      user: hostUser,
      maxPlayers
    });
    return activeSession;
  }

  function joinRoom({ roomCode, user = null } = {}) {
    const clean = normalizeCode(roomCode);
    if (clean.length < 4) {
      return null;
    }
    if (activeSession) activeSession.leave();
    activeSession = createSessionObject({
      isHost: false,
      roomCode: clean,
      gameId: null,
      user
    });
    return activeSession;
  }

  function getSession() {
    return activeSession;
  }

  function leaveRoom() {
    if (activeSession) {
      activeSession.leave();
      activeSession = null;
    }
  }

  return {
    generateCode,
    normalizeCode,
    createRoom,
    joinRoom,
    getSession,
    leaveRoom
  };
})();

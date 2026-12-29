export const voice = (() => {
  const VAD_INTERVAL_MS = 130;
  const SPEAK_ON_THRESHOLD = 0.045;
  const SPEAK_OFF_THRESHOLD = 0.025;

  let micOn = false;
  let speaking = false;
  let speakerMuted = false;
  let roomSession = null;
  let localStream = null;
  let audioCtx = null;
  let analyser = null;
  let vadTimer = null;
  let audioHostEl = null;

  const calls = new Map(); // remotePeerId -> MediaConnection
  const audioEls = new Map(); // remotePeerId -> HTMLAudioElement
  const remoteStates = new Map(); // playerId -> { micOn, speaking }
  const stateListeners = new Set();
  let roomUnsubs = [];

  function isSupported() {
    return typeof navigator !== 'undefined'
      && Boolean(navigator.mediaDevices && typeof navigator.mediaDevices.getUserMedia === 'function');
  }

  function snapshotRemoteStates() {
    const out = {};
    for (const [id, st] of remoteStates.entries()) {
      out[id] = { micOn: Boolean(st.micOn), speaking: Boolean(st.speaking) };
    }
    return out;
  }

  function getState() {
    return {
      supported: isSupported(),
      micOn,
      speaking,
      speakerMuted,
      roomConnected: Boolean(roomSession && roomSession.isRoom),
      activePeers: calls.size,
      remoteStates: snapshotRemoteStates()
    };
  }

  function notify() {
    const st = getState();
    for (const fn of stateListeners) {
      try { fn(st); } catch { /* ignore */ }
    }
  }

  function onStateChange(fn) {
    if (typeof fn !== 'function') return () => {};
    stateListeners.add(fn);
    return () => stateListeners.delete(fn);
  }

  function broadcastCurrent() {
    if (roomSession && typeof roomSession.broadcastVoiceState === 'function') {
      try {
        roomSession.broadcastVoiceState({ micOn, speaking });
      } catch {
        // ignore
      }
    }
  }

  function ensureAudioHost() {
    if (typeof document === 'undefined' || !document.body) return null;
    if (audioHostEl && audioHostEl.parentNode) return audioHostEl;
    const host = document.createElement('div');
    host.id = 'voice-audio-host';
    host.setAttribute('aria-hidden', 'true');
    host.style.cssText = 'position:fixed;width:0;height:0;overflow:hidden;pointer-events:none;';
    document.body.appendChild(host);
    audioHostEl = host;
    return host;
  }

  function attachRemoteStream(remotePeerId, stream) {
    if (typeof document === 'undefined' || !remotePeerId || !stream) return;
    const host = ensureAudioHost();
    if (!host) return;
    let el = audioEls.get(remotePeerId);
    if (!el) {
      el = document.createElement('audio');
      el.autoplay = true;
      el.playsInline = true;
      el.setAttribute('data-peer-id', remotePeerId);
      audioEls.set(remotePeerId, el);
      host.appendChild(el);
    }
    el.muted = speakerMuted;
    try {
      el.srcObject = stream;
      const playPromise = el.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => { /* autoplay may wait for gesture */ });
      }
    } catch {
      // ignore stream attach error
    }
  }

  function cleanupCall(remotePeerId) {
    const existing = calls.get(remotePeerId);
    if (existing) {
      calls.delete(remotePeerId);
      try { existing.close(); } catch { /* ignore */ }
    }
    const el = audioEls.get(remotePeerId);
    if (el) {
      audioEls.delete(remotePeerId);
      try { el.srcObject = null; } catch { /* ignore */ }
      if (el.parentNode) el.parentNode.removeChild(el);
    }
  }

  function bindCall(call) {
    if (!call || !call.peer) return;
    const pid = call.peer;
    if (calls.has(pid) && calls.get(pid) !== call) {
      cleanupCall(pid);
    }
    calls.set(pid, call);

    call.on('stream', (remoteStream) => {
      attachRemoteStream(pid, remoteStream);
    });
    call.on('close', () => {
      if (calls.get(pid) === call) {
        cleanupCall(pid);
        notify();
      }
    });
    call.on('error', () => {
      if (calls.get(pid) === call) {
        cleanupCall(pid);
        notify();
      }
    });
    notify();
  }

  function handleIncomingCall(call) {
    if (!call) return;
    try {
      if (localStream && micOn) {
        call.answer(localStream);
      } else {
        call.answer();
      }
      bindCall(call);
    } catch {
      // ignore call answer failure
    }
  }

  function handleRemoteVoiceState(playerId, payload) {
    if (!playerId) return;
    remoteStates.set(playerId, {
      micOn: Boolean(payload?.micOn),
      speaking: Boolean(payload?.speaking)
    });
    notify();
  }

  function dialMissingPeers() {
    if (!roomSession || !micOn || !localStream) return;
    const peer = typeof roomSession.getPeer === 'function' ? roomSession.getPeer() : null;
    if (!peer || typeof peer.call !== 'function') return;
    const ids = typeof roomSession.getRemotePeerIds === 'function'
      ? roomSession.getRemotePeerIds()
      : [];
    for (const remotePeerId of ids) {
      if (!remotePeerId || calls.has(remotePeerId)) continue;
      try {
        const call = peer.call(remotePeerId, localStream);
        if (call) bindCall(call);
      } catch {
        // ignore dial failure
      }
    }
  }

  function clearAllCalls() {
    for (const pid of [...calls.keys()]) {
      cleanupCall(pid);
    }
    for (const [pid, el] of audioEls.entries()) {
      try { el.srcObject = null; } catch { /* ignore */ }
      if (el.parentNode) el.parentNode.removeChild(el);
      audioEls.delete(pid);
    }
  }

  function detachRoomOnly() {
    for (const unsub of roomUnsubs) {
      try { unsub(); } catch { /* ignore */ }
    }
    roomUnsubs = [];
    clearAllCalls();
    remoteStates.clear();
    roomSession = null;
  }

  function attachRoom(nextSession) {
    detachRoomOnly();
    if (!nextSession || !nextSession.isRoom) {
      notify();
      return () => {};
    }
    roomSession = nextSession;

    if (typeof nextSession.onIncomingCall === 'function') {
      roomUnsubs.push(nextSession.onIncomingCall(handleIncomingCall));
    }
    if (typeof nextSession.onVoiceState === 'function') {
      roomUnsubs.push(nextSession.onVoiceState(handleRemoteVoiceState));
    }
    if (typeof nextSession.onPlayersChange === 'function') {
      roomUnsubs.push(nextSession.onPlayersChange(() => {
        if (micOn && localStream) dialMissingPeers();
      }));
    }

    if (micOn) {
      broadcastCurrent();
      dialMissingPeers();
    }
    notify();

    return () => {
      if (roomSession === nextSession) {
        detachRoomOnly();
        notify();
      }
    };
  }

  function startVad(stream) {
    stopVad();
    if (typeof window === 'undefined') return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;

    try {
      audioCtx = new AudioCtx();
      const source = audioCtx.createMediaStreamSource(stream);
      analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.65;
      source.connect(analyser);

      const bins = new Uint8Array(analyser.fftSize);
      vadTimer = setInterval(() => {
        if (!analyser || !micOn) return;
        analyser.getByteTimeDomainData(bins);
        let sumSq = 0;
        for (let i = 0; i < bins.length; i++) {
          const v = (bins[i] - 128) / 128;
          sumSq += v * v;
        }
        const rms = Math.sqrt(sumSq / bins.length);
        const nextSpeaking = speaking ? rms > SPEAK_OFF_THRESHOLD : rms > SPEAK_ON_THRESHOLD;
        if (nextSpeaking !== speaking) {
          speaking = nextSpeaking;
          broadcastCurrent();
          notify();
        }
      }, VAD_INTERVAL_MS);
    } catch {
      stopVad();
    }
  }

  function stopVad() {
    if (vadTimer) {
      clearInterval(vadTimer);
      vadTimer = null;
    }
    analyser = null;
    if (audioCtx) {
      try {
        const res = audioCtx.close();
        if (res && typeof res.catch === 'function') res.catch(() => {});
      } catch {
        // ignore
      }
      audioCtx = null;
    }
  }

  function stopLocalTracks() {
    stopVad();
    if (localStream) {
      try {
        for (const track of localStream.getTracks()) {
          track.stop();
        }
      } catch {
        // ignore
      }
      localStream = null;
    }
  }

  function formatMicError(err) {
    const name = err?.name || '';
    if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
      return 'Chưa cấp quyền micro. Vui lòng cho phép micro trong cài đặt trình duyệt.';
    }
    if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
      return 'Không tìm thấy micro trên thiết bị này.';
    }
    if (name === 'NotReadableError' || name === 'TrackStartError') {
      return 'Micro đang được ứng dụng khác sử dụng.';
    }
    return 'Không thể bật micro lúc này.';
  }

  async function toggleMic() {
    if (micOn) {
      micOn = false;
      speaking = false;
      stopLocalTracks();
      clearAllCalls();
      broadcastCurrent();
      notify();
      return { ok: true, micOn: false, message: 'Đã tắt micro.' };
    }

    if (!isSupported()) {
      return {
        ok: false,
        micOn: false,
        message: 'Trình duyệt này chưa hỗ trợ micro (cần HTTPS hoặc Chrome/Safari mới).'
      };
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true
        }
      });
      localStream = stream;
      micOn = true;
      speaking = false;
      startVad(stream);
      broadcastCurrent();
      dialMissingPeers();
      notify();
      return {
        ok: true,
        micOn: true,
        message: roomSession
          ? 'Đã bật micro trò chuyện trực tiếp!'
          : 'Đã bật micro (tự kết nối khi vào phòng nhiều máy).'
      };
    } catch (err) {
      micOn = false;
      speaking = false;
      stopLocalTracks();
      notify();
      return {
        ok: false,
        micOn: false,
        message: formatMicError(err)
      };
    }
  }

  function toggleSpeakerMute() {
    speakerMuted = !speakerMuted;
    for (const el of audioEls.values()) {
      el.muted = speakerMuted;
    }
    notify();
    return { speakerMuted };
  }

  function stop() {
    const wasActive = micOn || speaking;
    micOn = false;
    speaking = false;
    stopLocalTracks();
    clearAllCalls();
    if (wasActive) broadcastCurrent();
    if (audioHostEl && audioHostEl.parentNode) {
      audioHostEl.parentNode.removeChild(audioHostEl);
      audioHostEl = null;
    }
    notify();
  }

  return {
    isSupported,
    getState,
    onStateChange,
    attachRoom,
    toggleMic,
    toggleSpeakerMute,
    stop
  };
})();

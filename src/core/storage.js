export const storage = (() => {
  const PREFIX = 'bancokd_v1_';
  const memoryFallback = new Map();
  let useMemory = false;
  let scope = 'guest';

  function testLocalStorage() {
    try {
      if (typeof window === 'undefined' || !window.localStorage) {
        return false;
      }
      const probeKey = `${PREFIX}__probe__`;
      window.localStorage.setItem(probeKey, '1');
      window.localStorage.removeItem(probeKey);
      return true;
    } catch {
      return false;
    }
  }

  useMemory = !testLocalStorage();

  function normalizeScope(accountId) {
    if (accountId === null || accountId === undefined) return 'guest';
    const clean = String(accountId).trim();
    return clean ? clean : 'guest';
  }

  function statsKey() {
    return scope === 'guest' ? 'stats' : `stats_${scope}`;
  }

  function matchesKey() {
    return scope === 'guest' ? 'matches' : `matches_${scope}`;
  }

  function readRaw(key) {
    const fullKey = PREFIX + key;
    if (!useMemory) {
      try {
        return window.localStorage.getItem(fullKey);
      } catch {
        useMemory = true;
      }
    }
    return memoryFallback.has(fullKey) ? memoryFallback.get(fullKey) : null;
  }

  function writeRaw(key, value) {
    const fullKey = PREFIX + key;
    if (!useMemory) {
      try {
        window.localStorage.setItem(fullKey, value);
        return;
      } catch {
        useMemory = true;
      }
    }
    memoryFallback.set(fullKey, value);
  }

  function removeRaw(key) {
    const fullKey = PREFIX + key;
    if (!useMemory) {
      try {
        window.localStorage.removeItem(fullKey);
        return;
      } catch {
        useMemory = true;
      }
    }
    memoryFallback.delete(fullKey);
  }

  function readJson(key, fallback) {
    const raw = readRaw(key);
    if (raw === null || raw === undefined) return fallback;
    try {
      const parsed = JSON.parse(raw);
      return parsed === null || parsed === undefined ? fallback : parsed;
    } catch {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      writeRaw(key, JSON.stringify(value));
    } catch {
      // Ignore quota or serialization errors safely
    }
  }

  function getScope() {
    return scope;
  }

  function setScope(accountId) {
    scope = normalizeScope(accountId);
    return scope;
  }

  function getPrefs() {
    const defaults = {
      theme: 'light',
      soundEnabled: true,
      hapticsEnabled: true,
      viewMode: '3d'
    };
    const saved = readJson('prefs', {});
    return {
      theme: saved.theme === 'dark' ? 'dark' : 'light',
      soundEnabled: typeof saved.soundEnabled === 'boolean' ? saved.soundEnabled : defaults.soundEnabled,
      hapticsEnabled: typeof saved.hapticsEnabled === 'boolean' ? saved.hapticsEnabled : defaults.hapticsEnabled,
      viewMode: saved.viewMode === '2d' ? '2d' : '3d'
    };
  }

  function setPrefs(patch) {
    const next = { ...getPrefs(), ...patch };
    next.viewMode = next.viewMode === '2d' ? '2d' : '3d';
    writeJson('prefs', next);
    return next;
  }

  function getAllStats() {
    const stats = readJson(statsKey(), {});
    return stats && typeof stats === 'object' && !Array.isArray(stats) ? stats : {};
  }

  function getStats(gameId) {
    const all = getAllStats();
    const entry = all[gameId];
    return {
      wins: Number(entry?.wins) || 0,
      losses: Number(entry?.losses) || 0,
      draws: Number(entry?.draws) || 0,
      played: Number(entry?.played) || 0
    };
  }

  function recordResult(gameId, result) {
    const all = getAllStats();
    const cur = getStats(gameId);
    cur.played += 1;
    if (result === 'win') cur.wins += 1;
    else if (result === 'loss') cur.losses += 1;
    else if (result === 'draw') cur.draws += 1;
    all[gameId] = cur;
    writeJson(statsKey(), all);
    return cur;
  }

  function getAllMatches() {
    const matches = readJson(matchesKey(), {});
    return matches && typeof matches === 'object' && !Array.isArray(matches) ? matches : {};
  }

  function getSavedMatch(gameId) {
    const all = getAllMatches();
    const entry = all[gameId];
    if (!entry || !entry.state) return null;
    return entry;
  }

  function saveMatch(gameId, config, state) {
    const all = getAllMatches();
    if (state === null || state === undefined) {
      delete all[gameId];
      writeJson(matchesKey(), all);
      return null;
    }
    const payload = {
      gameId,
      config: config ? { ...config } : {},
      state,
      updatedAt: Date.now()
    };
    all[gameId] = payload;
    writeJson(matchesKey(), all);
    return payload;
  }

  function clearMatch(gameId) {
    return saveMatch(gameId, null, null);
  }

  function getMostRecentMatch() {
    const all = getAllMatches();
    let best = null;
    for (const key of Object.keys(all)) {
      const m = all[key];
      if (!m || !m.state) continue;
      if (!best || (m.updatedAt || 0) > (best.updatedAt || 0)) {
        best = m;
      }
    }
    return best;
  }

  function clearAll() {
    removeRaw(statsKey());
    removeRaw(matchesKey());
    if (scope === 'guest') {
      removeRaw('prefs');
    }
  }

  return {
    getTheme: () => getPrefs().theme,
    setTheme: (theme) => setPrefs({ theme: theme === 'dark' ? 'dark' : 'light' }).theme,
    isSoundEnabled: () => getPrefs().soundEnabled,
    setSoundEnabled: (enabled) => setPrefs({ soundEnabled: Boolean(enabled) }).soundEnabled,
    isHapticsEnabled: () => getPrefs().hapticsEnabled,
    setHapticsEnabled: (enabled) => setPrefs({ hapticsEnabled: Boolean(enabled) }).hapticsEnabled,
    getViewMode: () => getPrefs().viewMode,
    setViewMode: (mode) => setPrefs({ viewMode: mode === '2d' ? '2d' : '3d' }).viewMode,
    getPrefs,
    setPrefs,
    getStats,
    getAllStats,
    recordResult,
    getSavedMatch,
    getAllMatches,
    saveMatch,
    clearMatch,
    getMostRecentMatch,
    clearAll,
    readJson,
    writeJson,
    removeRaw,
    getScope,
    setScope
  };
})();

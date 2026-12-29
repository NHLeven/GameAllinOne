export const WerewolfEngine = (() => {
  const ROLES = {
    wolf: {
      id: 'wolf',
      name: 'Ma Sói',
      shortName: 'Sói',
      team: 'wolves',
      color: '#9B2226',
      description: 'Mỗi đêm cùng bầy Sói chọn cắn 1 người phe Dân. Thắng khi số Sói ≥ số người còn lại.'
    },
    seer: {
      id: 'seer',
      name: 'Tiên Tri',
      shortName: 'Tiên Tri',
      team: 'villagers',
      color: '#1F6B56',
      description: 'Mỗi đêm soi 1 người để biết người đó là Ma Sói hay phe Dân.'
    },
    guard: {
      id: 'guard',
      name: 'Bảo Vệ',
      shortName: 'Bảo Vệ',
      team: 'villagers',
      color: '#2B5B6C',
      description: 'Mỗi đêm che chở 1 người khỏi Sói cắn (không bảo vệ trùng 2 đêm liên tiếp).'
    },
    witch: {
      id: 'witch',
      name: 'Phù Thủy',
      shortName: 'Phù Thủy',
      team: 'villagers',
      color: '#7A4A2E',
      description: 'Giữ 1 bình thuốc cứu người bị Sói cắn và 1 bình độc hạ gục 1 người.'
    },
    hunter: {
      id: 'hunter',
      name: 'Thợ Săn',
      shortName: 'Thợ Săn',
      team: 'villagers',
      color: '#B5842E',
      description: 'Khi bị hạ gục ban đêm hoặc bị treo cổ, được bắn kéo theo 1 người chơi khác.'
    },
    villager: {
      id: 'villager',
      name: 'Dân Làng',
      shortName: 'Dân Làng',
      team: 'villagers',
      color: '#6B5E50',
      description: 'Không có năng lực đêm. Lắng nghe, suy luận và bỏ phiếu tìm ra Ma Sói.'
    }
  };

  function shuffle(list, rng = Math.random) {
    const arr = list.slice();
    for (let i = arr.length - 1; i > 0; i -= 1) {
      const r = typeof rng === 'function' ? rng() : Math.random();
      const j = Math.floor(Math.max(0, Math.min(0.999999, r)) * (i + 1));
      const tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function assignRoles(playerCount, options = {}, rng = Math.random) {
    const n = Math.max(4, Math.min(12, Math.floor(Number(playerCount) || 6)));
    const hasWitch = options.hasWitch !== false;
    const hasHunter = options.hasHunter !== false;

    const wolfCount = n <= 5 ? 1 : n <= 8 ? 2 : 3;
    const roles = [];

    for (let i = 0; i < wolfCount; i += 1) roles.push('wolf');
    if (roles.length < n) roles.push('seer');
    if (roles.length < n) roles.push('guard');
    if (hasWitch && roles.length < n) roles.push('witch');
    if (hasHunter && roles.length < n) roles.push('hunter');
    while (roles.length < n) roles.push('villager');

    return shuffle(roles, rng);
  }

  function makeAvatar(name, fallbackIdx) {
    const trimmed = String(name || '').trim();
    if (!trimmed) return String(fallbackIdx + 1);
    const parts = trimmed.split(/\s+/);
    const last = parts[parts.length - 1];
    return Array.from(last)[0].toUpperCase();
  }

  function cloneState(state) {
    if (!state) return null;
    const nightActions = {};
    if (state.nightActions && typeof state.nightActions === 'object') {
      for (const [k, v] of Object.entries(state.nightActions)) {
        nightActions[k] = v ? { ...v } : v;
      }
    }
    const seerResults = {};
    if (state.seerResults && typeof state.seerResults === 'object') {
      for (const [k, arr] of Object.entries(state.seerResults)) {
        seerResults[k] = Array.isArray(arr) ? arr.map((item) => ({ ...item })) : [];
      }
    }
    return {
      players: Array.isArray(state.players)
        ? state.players.map((p) => ({
            id: p.id,
            name: p.name,
            avatar: p.avatar,
            role: p.role,
            alive: Boolean(p.alive)
          }))
        : [],
      round: Number(state.round) || 1,
      phase: state.phase || 'role_reveal',
      roleRevealIndex: Number(state.roleRevealIndex) || 0,
      nightTurnIndex: Number(state.nightTurnIndex) || 0,
      dayVoteIndex: Number(state.dayVoteIndex) || 0,
      nightActions,
      actionSeq: Number(state.actionSeq) || 0,
      seerResult: state.seerResult ? { ...state.seerResult } : null,
      seerResults,
      lastGuardTarget: state.lastGuardTarget || null,
      witchHealUsed: Boolean(state.witchHealUsed),
      witchPoisonUsed: Boolean(state.witchPoisonUsed),
      votes: state.votes && typeof state.votes === 'object' ? { ...state.votes } : {},
      pendingHunterId: state.pendingHunterId || null,
      hunterNextPhase: state.hunterNextPhase || null,
      lastNightReport: state.lastNightReport
        ? {
            ...state.lastNightReport,
            deadIds: Array.isArray(state.lastNightReport.deadIds)
              ? state.lastNightReport.deadIds.slice()
              : [],
            deadNames: Array.isArray(state.lastNightReport.deadNames)
              ? state.lastNightReport.deadNames.slice()
              : [],
            hunterShot: state.lastNightReport.hunterShot
              ? { ...state.lastNightReport.hunterShot }
              : null
          }
        : null,
      lastDayReport: state.lastDayReport
        ? {
            ...state.lastDayReport,
            tally: state.lastDayReport.tally ? { ...state.lastDayReport.tally } : {},
            hunterShot: state.lastDayReport.hunterShot
              ? { ...state.lastDayReport.hunterShot }
              : null
          }
        : null,
      log: Array.isArray(state.log) ? state.log.map((entry) => ({ ...entry })) : [],
      winner: state.winner || null,
      hasWitch: state.hasWitch !== false,
      hasHunter: state.hasHunter !== false,
      dayTimer: Number.isFinite(Number(state.dayTimer)) ? Number(state.dayTimer) : 120,
      revealOnDeath: Boolean(state.revealOnDeath)
    };
  }

  function createInitialState(options = {}) {
    const {
      playerNames,
      players: inputPlayers,
      playerCount,
      hasWitch = true,
      hasHunter = true,
      dayTimer = 120,
      revealOnDeath = false,
      startInSetupNames = false,
      rng = Math.random
    } = options;

    let rawList = [];
    if (Array.isArray(inputPlayers) && inputPlayers.length > 0) {
      rawList = inputPlayers.map((p, i) => ({
        id: String(p.id || `p${i + 1}`),
        name: String(p.name || `Người ${i + 1}`).trim() || `Người ${i + 1}`,
        avatar: p.avatar || makeAvatar(p.name, i)
      }));
    } else if (Array.isArray(playerNames) && playerNames.length > 0) {
      rawList = playerNames.map((n, i) => {
        const clean = String(n || `Người ${i + 1}`).trim() || `Người ${i + 1}`;
        return {
          id: `p${i + 1}`,
          name: clean,
          avatar: makeAvatar(clean, i)
        };
      });
    } else {
      const count = Math.max(4, Math.min(12, Math.floor(Number(playerCount) || 6)));
      for (let i = 0; i < count; i += 1) {
        const nm = `Người ${i + 1}`;
        rawList.push({ id: `p${i + 1}`, name: nm, avatar: String(i + 1) });
      }
    }

    const roles = assignRoles(rawList.length, { hasWitch, hasHunter }, rng);
    const players = rawList.map((p, idx) => ({
      id: p.id,
      name: p.name,
      avatar: p.avatar || makeAvatar(p.name, idx),
      role: roles[idx] || 'villager',
      alive: true
    }));

    return {
      players,
      round: 1,
      phase: startInSetupNames ? 'setup_names' : 'role_reveal',
      roleRevealIndex: 0,
      nightTurnIndex: 0,
      dayVoteIndex: 0,
      nightActions: {},
      actionSeq: 0,
      seerResult: null,
      seerResults: {},
      lastGuardTarget: null,
      witchHealUsed: false,
      witchPoisonUsed: false,
      votes: {},
      pendingHunterId: null,
      hunterNextPhase: null,
      lastNightReport: null,
      lastDayReport: null,
      log: [],
      winner: null,
      hasWitch: hasWitch !== false,
      hasHunter: hasHunter !== false,
      dayTimer: Number.isFinite(Number(dayTimer)) ? Number(dayTimer) : 120,
      revealOnDeath: Boolean(revealOnDeath)
    };
  }

  function findPlayer(state, playerId) {
    if (!state || !Array.isArray(state.players)) return null;
    return state.players.find((p) => p.id === playerId) || null;
  }

  function isAlive(state, playerId) {
    const p = findPlayer(state, playerId);
    return Boolean(p && p.alive);
  }

  function computeWolfTarget(state) {
    if (!state || !Array.isArray(state.players)) return null;
    const aliveWolves = state.players.filter((p) => p.alive && p.role === 'wolf');
    if (aliveWolves.length === 0) return null;

    const counts = {};
    const lastSeq = {};

    for (const w of aliveWolves) {
      const act = state.nightActions && state.nightActions[w.id];
      if (!act || !act.targetId || act.targetId === 'skip') continue;
      if (!isAlive(state, act.targetId)) continue;
      counts[act.targetId] = (counts[act.targetId] || 0) + 1;
      lastSeq[act.targetId] = Math.max(lastSeq[act.targetId] || 0, Number(act.seq) || 0);
    }

    let bestId = null;
    let bestCount = 0;
    let bestSeq = -1;

    for (const [tid, cnt] of Object.entries(counts)) {
      const seq = lastSeq[tid] || 0;
      if (cnt > bestCount || (cnt === bestCount && seq >= bestSeq)) {
        bestId = tid;
        bestCount = cnt;
        bestSeq = seq;
      }
    }
    return bestId;
  }

  function areAllWolvesActed(state) {
    if (!state || !Array.isArray(state.players)) return true;
    const aliveWolves = state.players.filter((p) => p.alive && p.role === 'wolf');
    if (aliveWolves.length === 0) return true;
    return aliveWolves.every((w) => Boolean(state.nightActions && state.nightActions[w.id]));
  }

  function checkWinner(state) {
    if (!state || !Array.isArray(state.players)) return null;
    let wolves = 0;
    let others = 0;
    for (const p of state.players) {
      if (!p.alive) continue;
      if (p.role === 'wolf') wolves += 1;
      else others += 1;
    }
    if (wolves === 0) return 'villagers';
    if (wolves >= others) return 'wolves';
    return null;
  }

  function submitNightAction(state, playerId, action) {
    if (!state || state.phase !== 'night') return null;
    if (!action || typeof action !== 'object') return null;

    const actor = findPlayer(state, playerId);
    if (!actor || !actor.alive) return null;

    const next = cloneState(state);
    next.actionSeq += 1;
    const seq = next.actionSeq;

    if (actor.role === 'wolf') {
      const targetId = action.targetId;
      if (targetId === 'skip' || targetId === null || targetId === undefined) {
        next.nightActions[playerId] = { role: 'wolf', targetId: null, seq };
        return next;
      }
      const target = findPlayer(next, targetId);
      if (!target || !target.alive || target.role === 'wolf') return null;
      next.nightActions[playerId] = { role: 'wolf', targetId, seq };
      return next;
    }

    if (actor.role === 'guard') {
      const targetId = action.targetId;
      if (targetId === 'skip' || targetId === null || targetId === undefined) {
        next.nightActions[playerId] = { role: 'guard', targetId: null, seq };
        return next;
      }
      const target = findPlayer(next, targetId);
      if (!target || !target.alive) return null;
      if (next.lastGuardTarget && targetId === next.lastGuardTarget) return null;
      next.nightActions[playerId] = { role: 'guard', targetId, seq };
      return next;
    }

    if (actor.role === 'seer') {
      const targetId = action.targetId;
      const target = findPlayer(next, targetId);
      if (!target || !target.alive || target.id === playerId) return null;
      const result = {
        targetId: target.id,
        targetName: target.name,
        isWolf: target.role === 'wolf',
        round: next.round
      };
      next.nightActions[playerId] = { role: 'seer', targetId: target.id, isWolf: result.isWolf, seq };
      next.seerResult = { targetId: target.id, isWolf: result.isWolf };
      if (!Array.isArray(next.seerResults[playerId])) {
        next.seerResults[playerId] = [];
      }
      // Replace same-round entry if seer re-checks in same round
      next.seerResults[playerId] = next.seerResults[playerId].filter((r) => r.round !== next.round);
      next.seerResults[playerId].push(result);
      return next;
    }

    if (actor.role === 'witch') {
      const heal = Boolean(action.heal);
      const rawPoison = action.poisonTargetId;
      const poisonTargetId =
        rawPoison && rawPoison !== 'skip' && rawPoison !== 'none' ? String(rawPoison) : null;

      if (heal && next.witchHealUsed) return null;
      if (poisonTargetId && next.witchPoisonUsed) return null;
      if (poisonTargetId) {
        const target = findPlayer(next, poisonTargetId);
        if (!target || !target.alive || target.id === playerId) return null;
      }
      next.nightActions[playerId] = { role: 'witch', heal, poisonTargetId, seq };
      return next;
    }

    // Villager or Hunter
    next.nightActions[playerId] = { role: actor.role, ready: true, seq };
    return next;
  }

  function resolveNight(state) {
    if (!state || state.phase !== 'night') return null;

    const next = cloneState(state);
    const wolfTarget = computeWolfTarget(next);

    const aliveGuard = next.players.find((p) => p.alive && p.role === 'guard') || null;
    const guardAct = aliveGuard ? next.nightActions[aliveGuard.id] : null;
    const guardTarget =
      guardAct && guardAct.targetId && isAlive(next, guardAct.targetId) ? guardAct.targetId : null;

    const aliveWitch = next.players.find((p) => p.alive && p.role === 'witch') || null;
    const witchAct = aliveWitch ? next.nightActions[aliveWitch.id] : null;

    let witchHealed = false;
    let witchPoisonTarget = null;

    if (witchAct) {
      if (witchAct.heal && !next.witchHealUsed) {
        witchHealed = true;
        next.witchHealUsed = true;
      }
      if (witchAct.poisonTargetId && !next.witchPoisonUsed && isAlive(next, witchAct.poisonTargetId)) {
        witchPoisonTarget = witchAct.poisonTargetId;
        next.witchPoisonUsed = true;
      }
    }

    const deadSet = new Set();
    let savedByGuardOrWitch = false;

    if (wolfTarget && isAlive(next, wolfTarget)) {
      if (wolfTarget === guardTarget || witchHealed) {
        savedByGuardOrWitch = true;
      } else {
        deadSet.add(wolfTarget);
      }
    }

    if (witchPoisonTarget && isAlive(next, witchPoisonTarget)) {
      deadSet.add(witchPoisonTarget);
    }

    const deadIds = Array.from(deadSet);
    const deadNames = [];
    let fallenHunter = null;

    for (const id of deadIds) {
      const p = findPlayer(next, id);
      if (p) {
        p.alive = false;
        deadNames.push(p.name);
        if (p.role === 'hunter') {
          fallenHunter = p;
        }
      }
    }

    let reportText = '';
    if (deadNames.length === 0) {
      reportText = `Đêm ${next.round} bình yên, không ai bị hạ gục.`;
    } else if (deadNames.length === 1) {
      reportText = `Đêm ${next.round}, ${deadNames[0]} đã gục ngã trong bóng tối.`;
    } else {
      reportText = `Đêm ${next.round}, ${deadNames.join(' và ')} đã gục ngã trong bóng tối.`;
    }

    next.lastNightReport = {
      round: next.round,
      deadIds,
      deadNames,
      text: reportText,
      savedByGuardOrWitch,
      hunterShot: null
    };
    next.log.push({ round: next.round, phase: 'night', text: reportText });

    next.lastGuardTarget = guardTarget || null;
    next.nightActions = {};
    next.seerResult = null;
    next.votes = {};
    next.nightTurnIndex = 0;
    next.dayVoteIndex = 0;

    if (fallenHunter) {
      next.pendingHunterId = fallenHunter.id;
      next.hunterNextPhase = 'day_discuss';
      next.phase = 'hunter_shot';
      return next;
    }

    const winner = checkWinner(next);
    if (winner) {
      next.winner = winner;
      next.phase = 'ended';
      return next;
    }

    next.phase = 'dawn';
    return next;
  }

  function submitVote(state, voterId, targetId) {
    if (!state || state.phase !== 'day_vote') return null;
    const voter = findPlayer(state, voterId);
    if (!voter || !voter.alive) return null;

    if (targetId === 'skip') {
      const next = cloneState(state);
      next.votes[voterId] = 'skip';
      return next;
    }

    const target = findPlayer(state, targetId);
    if (!target || !target.alive || target.id === voterId) return null;

    const next = cloneState(state);
    next.votes[voterId] = targetId;
    return next;
  }

  function resolveDayVote(state) {
    if (!state || state.phase !== 'day_vote') return null;

    const next = cloneState(state);
    const tally = {};

    for (const [voterId, targetId] of Object.entries(next.votes || {})) {
      if (!isAlive(next, voterId)) continue;
      if (targetId !== 'skip' && !isAlive(next, targetId)) continue;
      tally[targetId] = (tally[targetId] || 0) + 1;
    }

    let maxVotes = 0;
    let leaders = [];
    for (const [tid, count] of Object.entries(tally)) {
      if (count > maxVotes) {
        maxVotes = count;
        leaders = [tid];
      } else if (count === maxVotes) {
        leaders.push(tid);
      }
    }

    const isNone = maxVotes === 0;
    const isTie = leaders.length > 1;
    const isSkip = leaders.length === 1 && leaders[0] === 'skip';

    let lynchedId = null;
    let lynchedName = null;
    let reportText = '';
    let lynchedHunter = null;

    if (isNone || isSkip) {
      reportText = `Ngày ${next.round}: Dân làng đồng thuận bỏ qua, không ai bị treo cổ.`;
    } else if (isTie) {
      reportText = `Ngày ${next.round}: Phiếu bầu hòa nhau, không ai bị treo cổ.`;
    } else {
      lynchedId = leaders[0];
      const victim = findPlayer(next, lynchedId);
      if (victim) {
        victim.alive = false;
        lynchedName = victim.name;
        reportText = `Ngày ${next.round}: ${victim.name} đã bị dân làng đưa ra xét xử.`;
        if (victim.role === 'hunter') {
          lynchedHunter = victim;
        }
      }
    }

    next.lastDayReport = {
      round: next.round,
      lynchedId,
      lynchedName,
      tied: isTie,
      skipped: isNone || isSkip,
      tally,
      text: reportText,
      hunterShot: null
    };
    next.log.push({ round: next.round, phase: 'day', text: reportText });

    next.votes = {};
    next.dayVoteIndex = 0;

    if (lynchedHunter) {
      next.pendingHunterId = lynchedHunter.id;
      next.hunterNextPhase = 'night';
      next.phase = 'hunter_shot';
      return next;
    }

    const winner = checkWinner(next);
    if (winner) {
      next.winner = winner;
      next.phase = 'ended';
      return next;
    }

    next.phase = 'night';
    next.round += 1;
    next.nightActions = {};
    next.nightTurnIndex = 0;
    return next;
  }

  function submitHunterShot(state, hunterId, targetId) {
    if (!state || state.phase !== 'hunter_shot') return null;
    if (!hunterId || state.pendingHunterId !== hunterId) return null;

    const hunter = findPlayer(state, hunterId);
    if (!hunter) return null;

    const next = cloneState(state);
    const nextPhase = next.hunterNextPhase || 'day_discuss';

    if (targetId && targetId !== 'skip') {
      const target = findPlayer(next, targetId);
      if (!target || !target.alive || target.id === hunterId) return null;
      target.alive = false;
      const shotMsg = `Thợ Săn ${hunter.name} đã kéo theo ${target.name} trước khi ngã xuống!`;
      next.log.push({ round: next.round, phase: 'hunter', text: shotMsg });
      if (nextPhase === 'day_discuss' && next.lastNightReport) {
        next.lastNightReport.hunterShot = {
          hunterName: hunter.name,
          targetId: target.id,
          targetName: target.name
        };
      } else if (next.lastDayReport) {
        next.lastDayReport.hunterShot = {
          hunterName: hunter.name,
          targetId: target.id,
          targetName: target.name
        };
      }
    } else {
      const skipMsg = `Thợ Săn ${hunter.name} chọn buông súng, không kéo theo ai.`;
      next.log.push({ round: next.round, phase: 'hunter', text: skipMsg });
    }

    next.pendingHunterId = null;
    next.hunterNextPhase = null;

    const winner = checkWinner(next);
    if (winner) {
      next.winner = winner;
      next.phase = 'ended';
      return next;
    }

    if (nextPhase === 'night') {
      next.phase = 'night';
      next.round += 1;
      next.nightActions = {};
      next.nightTurnIndex = 0;
    } else {
      next.phase = nextPhase;
    }

    return next;
  }

  function getPlayerView(state, playerId) {
    if (!state) return null;
    const viewer = findPlayer(state, playerId);
    const revealAll = state.phase === 'ended';
    const isViewerWolf = Boolean(viewer && viewer.role === 'wolf');
    const isViewerSeer = Boolean(viewer && viewer.role === 'seer');
    const isViewerGuard = Boolean(viewer && viewer.role === 'guard');
    const isViewerWitch = Boolean(viewer && viewer.role === 'witch');

    const players = state.players.map((p) => {
      const canSeeRole =
        revealAll ||
        (viewer && p.id === viewer.id) ||
        (isViewerWolf && p.role === 'wolf') ||
        (!p.alive && state.revealOnDeath);

      return {
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        alive: Boolean(p.alive),
        role: canSeeRole ? p.role : null
      };
    });

    const alivePlayers = state.players.filter((p) => p.alive);
    const nightActedCount = alivePlayers.filter((p) => Boolean(state.nightActions && state.nightActions[p.id])).length;
    const votedCount = alivePlayers.filter((p) => Boolean(state.votes && state.votes[p.id])).length;
    const wolvesDone = areAllWolvesActed(state);
    const wolfTargetRaw = computeWolfTarget(state);

    let wolfTarget = null;
    if (isViewerWolf && state.phase === 'night') {
      wolfTarget = wolfTargetRaw;
    } else if (isViewerWitch && !state.witchHealUsed && state.phase === 'night' && wolvesDone) {
      wolfTarget = wolfTargetRaw;
    }

    const seerHistory = isViewerSeer ? (state.seerResults[playerId] || []).map((r) => ({ ...r })) : [];
    const currentSeerAction =
      isViewerSeer && state.nightActions && state.nightActions[playerId]
        ? state.nightActions[playerId]
        : null;
    const seerResult = isViewerSeer
      ? currentSeerAction && currentSeerAction.targetId
        ? { targetId: currentSeerAction.targetId, isWolf: Boolean(currentSeerAction.isWolf) }
        : seerHistory.length > 0
          ? { targetId: seerHistory[seerHistory.length - 1].targetId, isWolf: Boolean(seerHistory[seerHistory.length - 1].isWolf) }
          : null
      : null;

    return {
      round: state.round,
      phase: state.phase,
      myId: viewer ? viewer.id : null,
      myRole: viewer ? viewer.role : null,
      myAlive: viewer ? Boolean(viewer.alive) : false,
      players,
      aliveCount: alivePlayers.length,
      totalCount: state.players.length,
      actedCount: state.phase === 'night' ? nightActedCount : state.phase === 'day_vote' ? votedCount : 0,
      totalToAct: alivePlayers.length,
      myNightAction: viewer && state.nightActions[playerId] ? { ...state.nightActions[playerId] } : null,
      myVote: viewer && state.votes[playerId] ? state.votes[playerId] : null,
      wolvesDone,
      wolfTarget,
      seerResult,
      seerHistory,
      lastGuardTarget: isViewerGuard ? state.lastGuardTarget || null : null,
      witchHealUsed: isViewerWitch || revealAll ? Boolean(state.witchHealUsed) : null,
      witchPoisonUsed: isViewerWitch || revealAll ? Boolean(state.witchPoisonUsed) : null,
      pendingHunterId: state.phase === 'hunter_shot' ? state.pendingHunterId : null,
      lastNightReport: state.lastNightReport ? { ...state.lastNightReport } : null,
      lastDayReport: state.lastDayReport ? { ...state.lastDayReport } : null,
      log: state.log.slice(-8).map((e) => ({ ...e })),
      winner: state.winner || null,
      dayTimer: state.dayTimer,
      hasWitch: state.hasWitch,
      hasHunter: state.hasHunter
    };
  }

  return {
    ROLES,
    assignRoles,
    createInitialState,
    cloneState,
    submitNightAction,
    resolveNight,
    submitVote,
    resolveDayVote,
    submitHunterShot,
    checkWinner,
    getPlayerView
  };
})();

export const werewolfGame = (() => {
  const SAMPLE_NAMES = ['An', 'Bình', 'Chi', 'Dũng', 'Hà', 'Khoa', 'Linh', 'Minh', 'Nam', 'Thảo', 'Tú', 'Vân'];

  const iconSvg = `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="4" y="4" width="56" height="56" rx="16" fill="#2A1E20"/>
    <circle cx="38" cy="24" r="14" fill="#DFB054"/>
    <circle cx="43" cy="20" r="12" fill="#2A1E20"/>
    <path d="M12 46c7-5 14-8 20-8 8 0 15 3 20 8v4c0 3-2.5 5-5.5 5h-29C14.5 55 12 53 12 50v-4Z" fill="#462B2B"/>
    <path d="M23 47l3-10-4-4 3-3 3 2 5-8 2 6 3-1 3 5-3 3 1 10Z" fill="#F3ECE0"/>
    <circle cx="34" cy="26" r="1.4" fill="#7A2E3A"/>
    <circle cx="19" cy="18" r="1.4" fill="#DFB054" opacity="0.85"/>
    <circle cx="26" cy="13" r="1" fill="#F3ECE0" opacity="0.75"/>
  </svg>`;

  const ROLE_SVGS = {
    wolf: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#9B2226" fill-opacity="0.16" stroke="#9B2226" stroke-width="2"/>
      <path d="M14 34c2-6 4-11 6-14l-2-6 5 3h2l5-3-2 6c2 3 4 8 6 14l-5-3-5 4-5-4-5 3Z" fill="#9B2226"/>
      <circle cx="20.5" cy="23" r="1.6" fill="#FFFDF8"/>
      <circle cx="27.5" cy="23" r="1.6" fill="#FFFDF8"/>
      <path d="M22.5 28h3l-1.5 2-1.5-2Z" fill="#FFFDF8"/>
    </svg>`,
    seer: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#1F6B56" fill-opacity="0.16" stroke="#1F6B56" stroke-width="2"/>
      <path d="M10 24s5.5-9 14-9 14 9 14 9-5.5 9-14 9-14-9-14-9Z" fill="#1F6B56" fill-opacity="0.2" stroke="#1F6B56" stroke-width="2.2" stroke-linejoin="round"/>
      <circle cx="24" cy="24" r="4.5" fill="#1F6B56"/>
      <circle cx="25.5" cy="22.5" r="1.4" fill="#FFFDF8"/>
    </svg>`,
    guard: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#2B5B6C" fill-opacity="0.16" stroke="#2B5B6C" stroke-width="2"/>
      <path d="M24 11l12 4.5V24c0 7.2-5 11.8-12 14-7-2.2-12-6.8-12-14v-8.5L24 11Z" fill="#2B5B6C"/>
      <path d="M24 15.5v18" stroke="#FFFDF8" stroke-width="2" stroke-linecap="round"/>
      <path d="M17.5 23h13" stroke="#FFFDF8" stroke-width="2" stroke-linecap="round"/>
    </svg>`,
    witch: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#7A4A2E" fill-opacity="0.16" stroke="#7A4A2E" stroke-width="2"/>
      <path d="M20 13h8M22 13v6l-7.5 12a3.5 3.5 0 0 0 3 5.3h13a3.5 3.5 0 0 0 3-5.3L26 19v-6" stroke="#7A4A2E" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round" fill="#7A4A2E" fill-opacity="0.22"/>
      <path d="M17.5 28h13l-2.3 4.8h-8.4L17.5 28Z" fill="#B5842E"/>
    </svg>`,
    hunter: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#B5842E" fill-opacity="0.18" stroke="#B5842E" stroke-width="2"/>
      <circle cx="24" cy="24" r="9.5" stroke="#B5842E" stroke-width="2.2"/>
      <circle cx="24" cy="24" r="3" fill="#9B2226"/>
      <path d="M24 10v6M24 32v6M10 24h6M32 24h6" stroke="#B5842E" stroke-width="2.2" stroke-linecap="round"/>
    </svg>`,
    villager: `<svg viewBox="0 0 48 48" fill="none" aria-hidden="true">
      <circle cx="24" cy="24" r="22" fill="#6B5E50" fill-opacity="0.14" stroke="#6B5E50" stroke-width="2"/>
      <path d="M13 24l11-9 11 9v10a2 2 0 0 1-2 2H15a2 2 0 0 1-2-2V24Z" fill="#6B5E50" fill-opacity="0.88"/>
      <path d="M21 36v-7h6v7" fill="#FFFDF8"/>
      <path d="M10.5 24.5 24 13l13.5 11.5" stroke="#4D4237" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`
  };

  const MOON_ICON = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M20.5 13.5A8.5 8.5 0 1 1 10.5 3.5a6.8 6.8 0 0 0 10 10Z" fill="currentColor"/></svg>`;
  const SUN_ICON = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="4.5" fill="currentColor"/><path d="M12 2.5v2.5M12 19v2.5M4.5 12H2M22 12h-2.5M5.6 5.6l1.8 1.8M16.6 16.6l1.8 1.8M18.4 5.6l-1.8 1.8M7.4 16.6l-1.8 1.8" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;
  const SEAL_ICON = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="2" stroke="currentColor" stroke-width="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;

  const rulesHtml = `
    <div class="rules-section">
      <h4>Mục tiêu</h4>
      <p><b>Phe Dân Làng</b> thắng khi loại bỏ hết Ma Sói. <b>Phe Ma Sói</b> thắng khi số Sói còn sống lớn hơn hoặc bằng số người còn lại.</p>
    </div>
    <div class="rules-section">
      <h4>Các vai trò</h4>
      <ul>
        <li><b>Ma Sói:</b> Biết đồng bọn. Mỗi đêm chọn cắn 1 người phe Dân.</li>
        <li><b>Tiên Tri:</b> Mỗi đêm soi 1 người để biết là Sói hay Dân.</li>
        <li><b>Bảo Vệ:</b> Bảo vệ 1 người khỏi Sói cắn (không trùng 2 đêm liền).</li>
        <li><b>Phù Thủy:</b> 1 bình cứu (ngăn Sói cắn) &amp; 1 bình độc (hạ 1 người).</li>
        <li><b>Thợ Săn:</b> Khi bị hạ gục, bắn kéo theo 1 người chơi khác.</li>
        <li><b>Dân Làng:</b> Quan sát, tranh luận và bỏ phiếu treo cổ Ma Sói.</li>
      </ul>
    </div>
    <div class="rules-section">
      <h4>Luồng chơi</h4>
      <p><b>Chơi 1 máy:</b> Chạm mở màn hình bí mật theo lượt tên, ghi nhớ vai hoặc chọn hành động rồi bấm <i>Ẩn &amp; Chuyển người tiếp</i>.</p>
      <p><b>Chơi phòng nhiều máy:</b> Mọi người thao tác đồng thời trên điện thoại riêng; thông tin vai trò được tách biệt an toàn.</p>
    </div>
  `;

  const setupOptions = [
    {
      key: 'playerCount',
      label: 'Số người chơi (1 máy)',
      type: 'segmented',
      defaultValue: '6',
      options: [
        { value: '4', label: '4 người' },
        { value: '6', label: '6 người' },
        { value: '8', label: '8 người' },
        { value: '10', label: '10 người' }
      ]
    },
    {
      key: 'hasWitch',
      label: 'Có Phù Thủy (Cứu & Độc)',
      type: 'toggle',
      defaultValue: true
    },
    {
      key: 'hasHunter',
      label: 'Có Thợ Săn (Kéo theo 1 người)',
      type: 'toggle',
      defaultValue: true
    },
    {
      key: 'dayTimer',
      label: 'Thời gian thảo luận',
      type: 'segmented',
      defaultValue: '120',
      options: [
        { value: '60', label: '1 phút' },
        { value: '120', label: '2 phút' },
        { value: '180', label: '3 phút' },
        { value: '0', label: 'Không giới hạn' }
      ]
    }
  ];

  const ROLE_NIGHT_COLORS = {
    wolf: '#EE7B6A',
    seer: '#6AD1B2',
    guard: '#7FC2D4',
    witch: '#E8A87C',
    hunter: '#ECC268',
    villager: '#E6D8C5'
  };

  function roleNightColor(roleKey) {
    return ROLE_NIGHT_COLORS[roleKey] || '#F4EDE0';
  }

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function phaseLabel(phase, round) {
    switch (phase) {
      case 'setup_names': return 'Đặt tên người chơi';
      case 'role_reveal': return 'Xem vai bí mật';
      case 'night': return `Đêm ${round}`;
      case 'hunter_shot': return 'Thợ Săn ra đòn';
      case 'dawn': return `Bình minh · Ngày ${round}`;
      case 'day_discuss': return `Thảo luận · Ngày ${round}`;
      case 'day_vote': return `Bỏ phiếu · Ngày ${round}`;
      case 'ended': return 'Kết thúc ván chơi';
      default: return 'Ma Sói';
    }
  }

  function mount(container, config, api, savedState) {
    const room = api && api.room && api.room.isRoom ? api.room : null;
    const isRoom = Boolean(room);
    const isHost = !isRoom || Boolean(room.isHost);
    const myId = isRoom ? room.myId : null;

    const hasWitch = config?.hasWitch !== false;
    const hasHunter = config?.hasHunter !== false;
    const dayTimerCfg = Number.isFinite(Number(config?.dayTimer)) ? Number(config.dayTimer) : 120;
    const playerCountCfg = Math.max(4, Math.min(12, Math.floor(Number(config?.playerCount) || 6)));

    let destroyed = false;
    let gameOverAnnounced = false;
    let gameOverTimer = null;
    let discussInterval = null;

    // Authoritative state (only present on host or local pass-and-play)
    let state = null;
    // Sanitized view (used in room mode for both guest and host display)
    let roomView = null;

    // Pass-and-play transient UI state
    let curtainOpen = false;
    let selectedTarget = null;
    let draftWitchHeal = false;
    let draftWitchPoison = null;
    let seerRevealed = false;
    let quickVoteMode = false;
    let discussRemaining = dayTimerCfg;
    let discussPaused = false;
    let draftNames = [];
    let unsubs = [];

    function initLocalState() {
      if (savedState && Array.isArray(savedState.players) && savedState.players.length >= 4) {
        state = WerewolfEngine.cloneState(savedState);
        discussRemaining = state.dayTimer > 0 ? state.dayTimer : 0;
        draftNames = state.players.map((p) => p.name);
        return;
      }
      const names = Array.from({ length: playerCountCfg }, (_, i) => `Người ${i + 1}`);
      draftNames = names.slice();
      state = WerewolfEngine.createInitialState({
        playerNames: names,
        hasWitch,
        hasHunter,
        dayTimer: dayTimerCfg,
        startInSetupNames: true
      });
      discussRemaining = dayTimerCfg;
    }

    function initRoomHostState() {
      const players = (room.players || []).map((p, idx) => ({
        id: p.id,
        name: p.name || `Người ${idx + 1}`,
        avatar: p.avatar || ''
      }));
      if (players.length < 4) {
        roomView = null;
        return;
      }
      state = WerewolfEngine.createInitialState({
        players,
        hasWitch,
        hasHunter,
        dayTimer: dayTimerCfg,
        startInSetupNames: false
      });
      discussRemaining = dayTimerCfg;
      broadcast();
    }

    function persist() {
      if (isRoom || !state || state.phase === 'ended') {
        if (!isRoom && state && state.phase === 'ended') api.saveState(null);
        return;
      }
      api.saveState(WerewolfEngine.cloneState(state));
    }

    function broadcast() {
      if (!isRoom || !isHost || !state) return;
      roomView = WerewolfEngine.getPlayerView(state, myId);
      if (typeof room.broadcastView === 'function') {
        room.broadcastView((peer) => {
          const pid = typeof peer === 'string' ? peer : peer && peer.id;
          return WerewolfEngine.getPlayerView(state, pid);
        });
      }
    }

    function stopTimer() {
      if (discussInterval) {
        clearInterval(discussInterval);
        discussInterval = null;
      }
    }

    function startDiscussTimer() {
      stopTimer();
      const timerSec = isRoom ? (roomView ? roomView.dayTimer : dayTimerCfg) : state.dayTimer;
      if (!timerSec || timerSec <= 0) return;
      if (discussRemaining <= 0) discussRemaining = timerSec;
      discussPaused = false;
      discussInterval = setInterval(() => {
        if (destroyed || discussPaused) return;
        const activePhase = getCurrentPhase();
        if (activePhase !== 'day_discuss') {
          stopTimer();
          return;
        }
        discussRemaining -= 1;
        if (discussRemaining <= 0) {
          discussRemaining = 0;
          stopTimer();
          api.playSound('check');
          api.vibrate([25, 35, 25]);
          api.showToast('Hết giờ thảo luận! Hãy chuyển sang bỏ phiếu.');
        }
        const timerEl = root.querySelector('.ww-timer-digits');
        const timerCard = root.querySelector('.ww-timer-box');
        if (timerEl) timerEl.textContent = formatTime(discussRemaining);
        if (timerCard) timerCard.classList.toggle('is-urgent', discussRemaining > 0 && discussRemaining <= 15);
      }, 1000);
    }

    function getCurrentPhase() {
      if (isRoom) return roomView ? roomView.phase : 'waiting';
      return state ? state.phase : 'setup_names';
    }

    function getActiveView() {
      if (isRoom) return roomView;
      return state;
    }

    function alivePlayersList(src) {
      return (src && Array.isArray(src.players) ? src.players : []).filter((p) => p.alive);
    }

    function resetDraft() {
      selectedTarget = null;
      draftWitchHeal = false;
      draftWitchPoison = null;
      seerRevealed = false;
    }

    function syncHud() {
      const view = getActiveView();
      if (!view) {
        api.updateHud({
          topPlayer: { name: 'Phòng Ma Sói', avatar: 'M', score: isRoom ? `${(room.players || []).length}` : '0' },
          bottomPlayer: { name: api.currentUser?.displayName || 'Bạn', avatar: api.currentUser?.avatar || 'B' },
          statusText: isRoom ? 'Đang chờ chủ phòng chia vai…' : 'Đang khởi tạo',
          canUndo: false,
          canHint: false,
          canFlip: false
        });
        return;
      }

      const alive = alivePlayersList(view).length;
      const total = view.players.length;
      const pLabel = phaseLabel(view.phase, view.round);
      const isNight = view.phase === 'night' || view.phase === 'hunter_shot';

      let bottomInfo = null;
      if (isRoom) {
        const myRoleDef = view.myRole ? WerewolfEngine.ROLES[view.myRole] : null;
        bottomInfo = {
          name: room.myName || api.currentUser?.displayName || 'Bạn',
          avatar: room.myAvatar || api.currentUser?.avatar || 'B',
          color: view.myAlive ? (myRoleDef ? myRoleDef.color : '#1F6B56') : '#6B5E50',
          score: view.myAlive ? (view.phase === 'role_reveal' || view.phase === 'ended' || myRoleDef ? 'Sống' : '…') : 'Loại',
          active: view.myAlive && (view.phase === 'night' || view.phase === 'day_vote')
        };
      } else {
        const passName = getLocalActiveName();
        bottomInfo = {
          name: passName || `Làng ${total} người`,
          avatar: passName ? Array.from(passName.trim())[0].toUpperCase() : 'L',
          color: isNight ? '#9B2226' : '#B5842E',
          score: `${alive}/${total}`,
          active: Boolean(passName)
        };
      }

      const progressSuffix =
        isRoom && (view.phase === 'night' || view.phase === 'day_vote')
          ? ` · Đã chọn ${view.actedCount}/${view.totalToAct}`
          : '';

      api.updateHud({
        topPlayer: {
          name: pLabel,
          avatar: isNight ? 'Đ' : 'N',
          color: isNight ? '#7A2E3A' : '#B5842E',
          score: `${alive}/${total}`,
          active: view.phase === 'dawn' || view.phase === 'day_discuss'
        },
        bottomPlayer: bottomInfo,
        statusText: `${pLabel}${progressSuffix}`,
        canUndo: false,
        canHint: false,
        canFlip: false
      });
    }

    const PERSONA_IDS = ['scholar', 'heroine', 'detective', 'master', 'traveler', 'tea_master'];
    const SEAT_COLORS = ['#7A4E3B', '#2B5B6C', '#5C4A72', '#1F6B56', '#8C6239', '#6B5E50'];

    function resolveAtmosphereMode(phase) {
      if (phase === 'night') return 'night';
      if (phase === 'dawn') return 'dawn';
      if (phase === 'hunter_shot') return 'tense';
      return 'normal';
    }

    function syncAtmosphereAndSeats() {
      const view = getActiveView();
      const phase = view ? view.phase : 'setup_names';
      api?.fx?.setAtmosphere?.(resolveAtmosphereMode(phase));

      const rawPlayers =
        view && Array.isArray(view.players) && view.players.length > 0
          ? view.players
          : (isRoom && Array.isArray(room?.players) ? room.players.map((p, idx) => ({ id: p.id, name: p.name || `Người ${idx + 1}`, alive: true, role: null })) : []);
      if (rawPlayers.length === 0) return;

      const isNight = phase === 'night';
      let activeActorId = null;
      let mySeatIndex = 0;

      if (isRoom) {
        const selfIdx = rawPlayers.findIndex((p) => p.id === myId);
        mySeatIndex = selfIdx >= 0 ? selfIdx : 0;
        if (phase === 'hunter_shot') {
          activeActorId = view?.pendingHunterId || null;
        } else if (phase === 'night') {
          activeActorId = view?.myAlive && !view?.myNightAction ? myId : null;
        } else if (phase === 'day_vote') {
          activeActorId = view?.myAlive && !view?.myVote ? myId : null;
        }
      } else if (state) {
        const alive = alivePlayersList(state);
        if (phase === 'role_reveal') {
          activeActorId = state.players[state.roleRevealIndex]?.id || null;
        } else if (phase === 'night') {
          activeActorId = alive[state.nightTurnIndex]?.id || null;
        } else if (phase === 'day_vote' && !quickVoteMode) {
          activeActorId = alive[state.dayVoteIndex]?.id || null;
        } else if (phase === 'hunter_shot') {
          activeActorId = state.pendingHunterId || null;
        }
        const actIdx = activeActorId ? rawPlayers.findIndex((p) => p.id === activeActorId) : -1;
        mySeatIndex = actIdx >= 0 ? actIdx : 0;
      }

      const seats = rawPlayers.map((p, idx) => {
        const alive = p.alive !== false;
        const isSelfRevealed = isRoom
          ? p.id === myId && Boolean(view?.myRole)
          : curtainOpen && p.id === activeActorId && (phase === 'role_reveal' || phase === 'night');
        const selfRole = isSelfRevealed ? (isRoom ? view?.myRole : p.role) : null;

        let stash = !alive ? '💀 Bị loại' : isNight ? '🌙 Đang ngủ' : '🏮 Còn sống';
        let badge = '';

        if (selfRole === 'witch') {
          const healUsed = Boolean(isRoom ? view?.witchHealUsed : state?.witchHealUsed);
          const poisonUsed = Boolean(isRoom ? view?.witchPoisonUsed : state?.witchPoisonUsed);
          const potions = [];
          if (!healUsed) potions.push('💚');
          if (!poisonUsed) potions.push('☠️');
          stash += potions.length ? ` · ${potions.join('')}` : ' · Hết thuốc';
          badge = 'Phù Thủy';
        } else if (selfRole === 'hunter') {
          stash += ' · 🎯';
          badge = '🎯 Thợ Săn';
        }

        const isActive = Boolean(alive && p.id === activeActorId);
        const roleDef = phase === 'ended' && p.role ? WerewolfEngine.ROLES[p.role] : null;

        return {
          id: p.id,
          name: p.name,
          personaId: PERSONA_IDS[idx % PERSONA_IDS.length],
          color: !alive ? '#6B5E50' : (roleDef ? roleDef.color : SEAT_COLORS[idx % SEAT_COLORS.length]),
          active: isActive,
          alive,
          sleeping: Boolean(isNight && alive && p.id !== activeActorId),
          thinking: Boolean(isActive && (phase === 'night' || phase === 'day_vote')),
          stash,
          stashIcon: !alive ? '💀' : isNight ? '🌙' : '🏮',
          badge,
          holdingCards: Boolean(alive && (phase === 'role_reveal' || phase === 'night' || phase === 'day_vote'))
        };
      });

      api?.fx?.updateTableSeats?.({
        playerCount: rawPlayers.length,
        mySeatIndex,
        seats
      });
    }

    function throwVoteFx(playersList, targetId) {
      const targetName =
        targetId === 'skip'
          ? 'Bỏ phiếu trắng'
          : (playersList.find((p) => p.id === targetId)?.name || 'Nghi phạm');
      api?.fx?.throwCard?.(
        { label: 'Bỏ phiếu', sublabel: targetName, icon: '🗳️', color: '#7A2E3A' },
        { from: 'me', action: 'play' }
      );
    }

    function throwNightFx() {
      api?.fx?.throwCard?.(
        { label: 'Hành động đêm', icon: '🌙', faceDown: true, color: '#1E2940' },
        { from: 'me', action: 'play' }
      );
    }

    function getLocalActiveName() {
      if (isRoom || !state) return '';
      if (state.phase === 'role_reveal') {
        const p = state.players[state.roleRevealIndex];
        return p ? p.name : '';
      }
      if (state.phase === 'night') {
        const alive = alivePlayersList(state);
        const p = alive[state.nightTurnIndex];
        return p ? p.name : '';
      }
      if (state.phase === 'day_vote' && !quickVoteMode) {
        const alive = alivePlayersList(state);
        const p = alive[state.dayVoteIndex];
        return p ? p.name : '';
      }
      if (state.phase === 'hunter_shot') {
        const h = state.players.find((p) => p.id === state.pendingHunterId);
        return h ? h.name : '';
      }
      return '';
    }

    function maybeAnnounceGameOver() {
      const view = getActiveView();
      if (!view || view.phase !== 'ended' || gameOverAnnounced) return;
      gameOverAnnounced = true;
      stopTimer();
      api.playSound('win');
      api.vibrate([25, 45, 25]);
      if (!isRoom) api.saveState(null);

      const wolvesWin = view.winner === 'wolves';
      const title = wolvesWin ? 'Phe Ma Sói chiến thắng!' : 'Phe Dân Làng chiến thắng!';
      const myRoleDef = isRoom && view.myRole ? WerewolfEngine.ROLES[view.myRole] : null;
      const isMyWin = !isRoom || (myRoleDef && (wolvesWin ? myRoleDef.team === 'wolves' : myRoleDef.team === 'villagers'));
      const result = isRoom ? (isMyWin ? 'win' : 'loss') : 'pvp';
      const wolvesNames = view.players.filter((p) => p.role === 'wolf').map((p) => p.name).join(', ');
      const subtitle = `Bầy Sói: ${wolvesNames || 'Không rõ'}`;
      const summary = `Kết thúc sau ${view.round} đêm`;

      gameOverTimer = setTimeout(() => {
        if (destroyed) return;
        api.onGameOver({ result, title, subtitle, summary });
      }, 1500);
    }

    function applyHostMutation(mutated) {
      if (!mutated) {
        api.playSound('invalid');
        api.vibrate(16);
        return false;
      }
      state = mutated;
      if (isRoom) {
        broadcast();
      } else {
        persist();
      }
      if (state.phase === 'day_discuss') {
        discussRemaining = state.dayTimer > 0 ? state.dayTimer : 0;
        startDiscussTimer();
      } else {
        stopTimer();
      }
      render();
      if (state.phase === 'ended') maybeAnnounceGameOver();
      return true;
    }

    function maybeAutoResolveNightHost() {
      if (!isRoom || !isHost || !state || state.phase !== 'night') return;
      const alive = alivePlayersList(state);
      const allDone = alive.every((p) => Boolean(state.nightActions[p.id]));
      if (allDone) {
        applyHostMutation(WerewolfEngine.resolveNight(state));
      }
    }

    function maybeAutoResolveVoteHost() {
      if (!isRoom || !isHost || !state || state.phase !== 'day_vote') return;
      const alive = alivePlayersList(state);
      const allDone = alive.every((p) => Boolean(state.votes[p.id]));
      if (allDone) {
        applyHostMutation(WerewolfEngine.resolveDayVote(state));
      }
    }

    function handleRoomAction(msg, senderId) {
      if (!isRoom || !isHost || !state) return;
      const actorId = (msg && msg.playerId) || senderId;
      const action = (msg && msg.action) || msg;
      if (!action || !actorId) return;

      if (action.type === 'night') {
        const res = WerewolfEngine.submitNightAction(state, actorId, action.payload || action);
        if (res) {
          state = res;
          broadcast();
          maybeAutoResolveNightHost();
          render();
        }
      } else if (action.type === 'vote') {
        const res = WerewolfEngine.submitVote(state, actorId, action.targetId);
        if (res) {
          state = res;
          broadcast();
          maybeAutoResolveVoteHost();
          render();
        }
      } else if (action.type === 'hunter') {
        const res = WerewolfEngine.submitHunterShot(state, actorId, action.targetId);
        if (res) {
          applyHostMutation(res);
        }
      } else if (action.type === 'next' && actorId === myId) {
        handleHostPhaseAdvance();
      }
    }

    function handleHostPhaseAdvance() {
      if (!state) return;
      if (state.phase === 'role_reveal') {
        const next = WerewolfEngine.cloneState(state);
        next.phase = 'night';
        next.nightActions = {};
        next.nightTurnIndex = 0;
        applyHostMutation(next);
      } else if (state.phase === 'night') {
        applyHostMutation(WerewolfEngine.resolveNight(state));
      } else if (state.phase === 'dawn') {
        const next = WerewolfEngine.cloneState(state);
        next.phase = 'day_discuss';
        applyHostMutation(next);
      } else if (state.phase === 'day_discuss') {
        const next = WerewolfEngine.cloneState(state);
        next.phase = 'day_vote';
        next.votes = {};
        applyHostMutation(next);
      } else if (state.phase === 'day_vote') {
        applyHostMutation(WerewolfEngine.resolveDayVote(state));
      }
    }

    function sendRoomOrHostAction(action) {
      if (!isRoom) return;
      if (isHost) {
        handleRoomAction({ action, playerId: myId }, myId);
      } else if (typeof room.sendAction === 'function') {
        room.sendAction(action);
      }
    }

    const root = document.createElement('div');
    root.className = 'ww-root';
    container.innerHTML = '';
    container.appendChild(root);

    function renderRoleMedallion(roleKey) {
      return `<div class="ww-role-emblem">${ROLE_SVGS[roleKey] || ROLE_SVGS.villager}</div>`;
    }

    function renderPhaseBanner(phase, round, subText = '') {
      const isNight = phase === 'night' || phase === 'hunter_shot';
      const icon = isNight ? MOON_ICON : SUN_ICON;
      const cls = isNight ? 'is-night' : 'is-day';
      return `
        <div class="ww-phase-banner ${cls}">
          <span class="ww-phase-icon">${icon}</span>
          <div class="ww-phase-copy">
            <div class="ww-phase-title">${esc(phaseLabel(phase, round))}</div>
            ${subText ? `<div class="ww-phase-sub">${esc(subText)}</div>` : ''}
          </div>
          ${isRoom ? `<span class="ww-room-pill">Phòng ${esc(room.roomCode || '')}</span>` : ''}
        </div>
      `;
    }

    function renderRosterPills(players, highlightIds = []) {
      const hl = new Set(highlightIds);
      return `
        <div class="ww-roster-grid">
          ${players
            .map(
              (p) => `
              <div class="ww-roster-chip ${p.alive ? '' : 'is-dead'} ${hl.has(p.id) ? 'is-highlight' : ''}">
                <span class="ww-mini-avatar">${esc(p.avatar)}</span>
                <span class="ww-chip-name">${esc(p.name)}</span>
                ${p.alive ? '' : '<span class="ww-dead-tag">Loại</span>'}
              </div>`
            )
            .join('')}
        </div>
      `;
    }

    function renderSetupNames() {
      root.classList.remove('is-night-mode');
      const count = draftNames.length || playerCountCfg;
      const previewRoles = WerewolfEngine.assignRoles(count, { hasWitch, hasHunter }, () => 0);
      const roleCounts = {};
      for (const rk of previewRoles) {
        roleCounts[rk] = (roleCounts[rk] || 0) + 1;
      }
      const roleOrder = ['wolf', 'seer', 'guard', 'witch', 'hunter', 'villager'];
      const previewParts = [];
      for (const rk of roleOrder) {
        if (roleCounts[rk]) {
          const def = WerewolfEngine.ROLES[rk];
          previewParts.push(`${roleCounts[rk]} ${def ? def.shortName : rk}`);
        }
      }
      root.innerHTML = `
        <div class="ww-card ww-card-parchment">
          <div class="ww-header-row">
            <div>
              <h3 class="ww-title">Danh sách dân làng</h3>
              <p class="ww-sub">Nhập tên ${count} người chơi trước khi chia vai bí mật.</p>
            </div>
            <button type="button" class="ww-chip-btn" data-action="fill-sample">Tên mẫu</button>
          </div>
          <div class="ww-scroll ww-names-list">
            ${draftNames
              .map(
                (nm, i) => `
                <label class="ww-name-row">
                  <span class="ww-name-index">${i + 1}</span>
                  <input class="ww-name-input" type="text" maxlength="20" data-name-idx="${i}" value="${esc(nm)}" placeholder="Người ${i + 1}" />
                </label>`
              )
              .join('')}
          </div>
          <div class="ww-meta-strip">
            ${previewParts.map((part, idx) => `<span>${idx > 0 ? '· ' : ''}${esc(part)}</span>`).join('')}
          </div>
          <button type="button" class="ww-btn ww-btn-primary" data-action="start-game">Xáo trộn vai &amp; Bắt đầu</button>
        </div>
      `;
    }

    function renderPrivacyCurtain(player, subtitle, ctaText, revealAction, extraTopHtml = '') {
      root.innerHTML = `
        ${extraTopHtml}
        <div class="ww-card ww-curtain-card">
          <div class="ww-wax-seal">${SEAL_ICON}</div>
          <div class="ww-curtain-eyebrow">Chuyền máy cho</div>
          <div class="ww-curtain-avatar">${esc(player.avatar)}</div>
          <h2 class="ww-curtain-name">${esc(player.name)}</h2>
          <p class="ww-curtain-sub">${esc(subtitle)}</p>
          <button type="button" class="ww-btn ww-btn-amber" data-action="${revealAction}">${esc(ctaText)}</button>
        </div>
      `;
    }

    function renderPassRoleReveal() {
      root.classList.add('is-night-mode');
      const player = state.players[state.roleRevealIndex];
      if (!player) return;
      const top = renderPhaseBanner('role_reveal', state.round, `Người ${state.roleRevealIndex + 1}/${state.players.length}`);

      if (!curtainOpen) {
        renderPrivacyCurtain(
          player,
          'Đảm bảo không ai nhìn trộm màn hình của bạn.',
          'Chạm để mở bí mật',
          'open-curtain',
          top
        );
        return;
      }

      const roleDef = WerewolfEngine.ROLES[player.role];
      const packmates =
        player.role === 'wolf'
          ? state.players.filter((p) => p.role === 'wolf' && p.id !== player.id)
          : [];
      const isLast = state.roleRevealIndex >= state.players.length - 1;

      root.innerHTML = `
        ${top}
        <div class="ww-card ww-card-night">
          <div class="ww-scroll ww-role-scroll">
            <div class="ww-role-owner">${esc(player.name)}</div>
            ${renderRoleMedallion(player.role)}
            <div class="ww-team-badge ${roleDef.team === 'wolves' ? 'is-wolf' : 'is-village'}">
              ${roleDef.team === 'wolves' ? 'Phe Ma Sói' : 'Phe Dân Làng'}
            </div>
            <h2 class="ww-role-title" style="color:${esc(roleNightColor(player.role))}">${esc(roleDef.name)}</h2>
            <p class="ww-role-desc">${esc(roleDef.description)}</p>
            ${
              player.role === 'wolf'
                ? `<div class="ww-callout is-danger"><b>Đồng bọn của bạn:</b> ${
                    packmates.length ? packmates.map((p) => esc(p.name)).join(', ') : 'Bạn là con Sói duy nhất.'
                  }</div>`
                : ''
            }
          </div>
          <button type="button" class="ww-btn ww-btn-primary" data-action="next-role-reveal">
            ${isLast ? 'Xong — Bắt đầu Đêm 1' : 'Đã nhớ — Ẩn & Chuyển người tiếp'}
          </button>
        </div>
      `;
    }

    function renderNightActionForm(actor, viewLike, isPassAndPlay) {
      const role = isPassAndPlay ? actor.role : viewLike.myRole;
      const roleDef = WerewolfEngine.ROLES[role] || WerewolfEngine.ROLES.villager;
      const players = viewLike.players || [];
      const aliveOthers = players.filter((p) => p.alive && p.id !== actor.id);
      const aliveAll = players.filter((p) => p.alive);
      const myAction = isPassAndPlay ? null : viewLike.myNightAction;

      if (!isPassAndPlay && myAction) {
        let feedback = 'Đã gửi hành động đêm. Chờ mọi người hoàn tất…';
        if (role === 'seer' && viewLike.seerResult) {
          const t = players.find((p) => p.id === viewLike.seerResult.targetId);
          feedback = `${t ? t.name : 'Người này'} là ${viewLike.seerResult.isWolf ? 'MA SÓI!' : 'người phe Dân.'}`;
        }
        return `
          <div class="ww-callout ${role === 'seer' && viewLike.seerResult?.isWolf ? 'is-danger' : 'is-jade'}">
            <b>✓ Đã khóa lựa chọn</b><br/>${esc(feedback)}
          </div>
          ${
            role === 'seer' && viewLike.seerHistory && viewLike.seerHistory.length
              ? `<div class="ww-history-box">${viewLike.seerHistory
                  .map((h) => `<div>Đêm ${h.round}: <b>${esc(h.targetName)}</b> — ${h.isWolf ? 'Sói' : 'Phe Dân'}</div>`)
                  .join('')}</div>`
              : ''
          }
        `;
      }

      if (role === 'wolf') {
        const candidates = players.filter((p) => p.alive && p.role !== 'wolf');
        const packmates = players.filter((p) => p.role === 'wolf' && p.id !== actor.id && p.alive);
        return `
          ${
            packmates.length
              ? `<div class="ww-callout is-danger"><b>Sói đồng đội:</b> ${packmates.map((p) => esc(p.name)).join(', ')}</div>`
              : ''
          }
          <p class="ww-prompt">Chọn 1 người phe Dân để tấn công đêm nay:</p>
          <div class="ww-target-grid">
            ${candidates
              .map(
                (p) => `
                <button type="button" class="ww-target-btn ${selectedTarget === p.id ? 'is-selected' : ''}" data-pick-target="${esc(p.id)}">
                  <span class="ww-mini-avatar">${esc(p.avatar)}</span>
                  <span class="ww-target-name">${esc(p.name)}</span>
                </button>`
              )
              .join('')}
          </div>
        `;
      }

      if (role === 'guard') {
        const blockedId = isPassAndPlay ? state.lastGuardTarget : viewLike.lastGuardTarget;
        return `
          <p class="ww-prompt">Chọn 1 người để bảo vệ khỏi Sói cắn (có thể tự bảo vệ, không lặp đêm trước):</p>
          <div class="ww-target-grid">
            ${aliveAll
              .map((p) => {
                const blocked = blockedId && p.id === blockedId;
                return `
                  <button type="button" class="ww-target-btn ${selectedTarget === p.id ? 'is-selected' : ''} ${blocked ? 'is-blocked' : ''}" data-pick-target="${esc(p.id)}" ${blocked ? 'disabled' : ''}>
                    <span class="ww-mini-avatar">${esc(p.avatar)}</span>
                    <span class="ww-target-name">${esc(p.name)}${blocked ? ' (đêm trước)' : ''}</span>
                  </button>`;
              })
              .join('')}
          </div>
        `;
      }

      if (role === 'seer') {
        const history = isPassAndPlay ? state.seerResults[actor.id] || [] : viewLike.seerHistory || [];
        const latestSeer = isPassAndPlay
          ? seerRevealed && state.seerResult
            ? state.seerResult
            : null
          : null;
        if (latestSeer) {
          const target = players.find((p) => p.id === latestSeer.targetId);
          return `
            <div class="ww-seer-reveal ${latestSeer.isWolf ? 'is-wolf' : 'is-safe'}">
              <div class="ww-seer-label">Kết quả soi đêm ${viewLike.round}</div>
              <div class="ww-seer-name">${esc(target ? target.name : '')}</div>
              <div class="ww-seer-verdict">${latestSeer.isWolf ? 'LÀ MA SÓI!' : 'PHE DÂN LÀNG'}</div>
            </div>
          `;
        }
        return `
          <p class="ww-prompt">Chọn 1 người để soi thân phận:</p>
          <div class="ww-target-grid">
            ${aliveOthers
              .map(
                (p) => `
                <button type="button" class="ww-target-btn ${selectedTarget === p.id ? 'is-selected' : ''}" data-pick-target="${esc(p.id)}">
                  <span class="ww-mini-avatar">${esc(p.avatar)}</span>
                  <span class="ww-target-name">${esc(p.name)}</span>
                </button>`
              )
              .join('')}
          </div>
          ${
            history.length
              ? `<div class="ww-history-box"><b>Đã soi trước đó:</b>${history
                  .map((h) => `<div>Đêm ${h.round}: ${esc(h.targetName)} — <b>${h.isWolf ? 'Ma Sói' : 'Phe Dân'}</b></div>`)
                  .join('')}</div>`
              : ''
          }
        `;
      }

      if (role === 'witch') {
        const healUsed = isPassAndPlay ? state.witchHealUsed : viewLike.witchHealUsed;
        const poisonUsed = isPassAndPlay ? state.witchPoisonUsed : viewLike.witchPoisonUsed;
        const allWolvesDone = isPassAndPlay ? state.players.filter((p) => p.alive && p.role === 'wolf').every((w) => Boolean(state.nightActions[w.id])) : viewLike.wolvesDone;
        const victimId = isPassAndPlay
          ? allWolvesDone
            ? computeVictimForWitchLocal()
            : null
          : viewLike.wolfTarget;
        const victim = victimId ? players.find((p) => p.id === victimId) : null;

        if (!isPassAndPlay && !allWolvesDone && !healUsed) {
          return `
            <div class="ww-callout">
              <b>Đang chờ Bầy Sói hành động…</b><br/>Bạn sẽ nhìn thấy nạn nhân khi Sói chốt mục tiêu để quyết định dùng thuốc cứu.
            </div>
          `;
        }

        return `
          <div class="ww-witch-box">
            <div class="ww-witch-title">Bình Thuốc Cứu ${healUsed ? '(Đã dùng)' : '(Còn 1)'}</div>
            ${
              healUsed
                ? '<p class="ww-mini-note">Bạn đã dùng hết thuốc cứu.</p>'
                : victim
                  ? `<button type="button" class="ww-toggle-pill ${draftWitchHeal ? 'is-on' : ''}" data-action="toggle-witch-heal">
                      ${draftWitchHeal ? '✓ Đang cứu ' : 'Cứu nạn nhân đêm nay: '}${esc(victim.name)}
                    </button>`
                  : isPassAndPlay && !allWolvesDone
                    ? `<button type="button" class="ww-toggle-pill ${draftWitchHeal ? 'is-on' : ''}" data-action="toggle-witch-heal">
                        ${draftWitchHeal ? '✓ Bật cứu tự động nạn nhân đêm nay' : 'Đặt thuốc cứu dự phòng cho đêm nay'}
                      </button>
                      <p class="ww-mini-note">Sói chưa hành động xong trong lượt chuyền máy — bật nếu muốn cứu bất kỳ ai bị Sói cắn đêm nay.</p>`
                    : '<p class="ww-mini-note">Chưa có nạn nhân bị Sói cắn đêm nay.</p>'
            }
          </div>
          <div class="ww-witch-box">
            <div class="ww-witch-title">Bình Thuốc Độc ${poisonUsed ? '(Đã dùng)' : '(Còn 1)'}</div>
            ${
              poisonUsed
                ? '<p class="ww-mini-note">Bạn đã dùng hết thuốc độc.</p>'
                : `<div class="ww-target-grid">
                    ${aliveOthers
                      .map(
                        (p) => `
                        <button type="button" class="ww-target-btn is-poison ${draftWitchPoison === p.id ? 'is-selected' : ''}" data-pick-poison="${esc(p.id)}">
                          <span class="ww-mini-avatar">${esc(p.avatar)}</span>
                          <span class="ww-target-name">${esc(p.name)}</span>
                        </button>`
                      )
                      .join('')}
                  </div>`
            }
          </div>
        `;
      }

      return `
        <div class="ww-callout">
          <b>${esc(roleDef.name)}:</b> Đêm nay bạn không có năng lực đặc biệt. Hãy suy nghĩ kỹ những biểu hiện hôm qua rồi bấm xác nhận đi ngủ nhé!
        </div>
      `;
    }

    function computeVictimForWitchLocal() {
      const aliveWolves = state.players.filter((p) => p.alive && p.role === 'wolf');
      const counts = {};
      let lastSeq = {};
      for (const w of aliveWolves) {
        const a = state.nightActions[w.id];
        if (a && a.targetId) {
          counts[a.targetId] = (counts[a.targetId] || 0) + 1;
          lastSeq[a.targetId] = Math.max(lastSeq[a.targetId] || 0, a.seq || 0);
        }
      }
      let best = null;
      let bestC = 0;
      let bestS = -1;
      for (const [k, c] of Object.entries(counts)) {
        if (c > bestC || (c === bestC && (lastSeq[k] || 0) >= bestS)) {
          best = k;
          bestC = c;
          bestS = lastSeq[k] || 0;
        }
      }
      return best;
    }

    function renderPassNight() {
      root.classList.add('is-night-mode');
      const alive = alivePlayersList(state);
      const actor = alive[state.nightTurnIndex];
      if (!actor) {
        applyHostMutation(WerewolfEngine.resolveNight(state));
        return;
      }
      const top = renderPhaseBanner('night', state.round, `Lượt ${state.nightTurnIndex + 1}/${alive.length}`);

      if (!curtainOpen) {
        renderPrivacyCurtain(
          actor,
          'Cả làng nhắm mắt — Chạm mở lượt đêm của bạn.',
          'Mở lượt đêm',
          'open-curtain',
          top
        );
        return;
      }

      const roleDef = WerewolfEngine.ROLES[actor.role];
      let ctaText = 'Xác nhận — Ẩn & Chuyền máy';
      let ctaAction = 'submit-pass-night';
      let ctaDisabled = false;

      if (actor.role === 'wolf' || actor.role === 'guard') {
        ctaDisabled = !selectedTarget;
        ctaText = selectedTarget ? 'Xác nhận & Chuyển người tiếp' : 'Chọn 1 mục tiêu trước';
      } else if (actor.role === 'seer') {
        if (!seerRevealed) {
          ctaAction = 'pass-seer-peek';
          ctaDisabled = !selectedTarget;
          ctaText = selectedTarget ? 'Soi ngay' : 'Chọn 1 người để soi';
        } else {
          ctaAction = 'advance-pass-night';
          ctaText = 'Đã nhớ — Ẩn & Chuyển người tiếp';
        }
      } else if (actor.role === 'witch') {
        ctaText = draftWitchHeal || draftWitchPoison ? 'Dùng thuốc & Chuyền máy' : 'Không dùng — Chuyền máy';
      } else {
        ctaText = 'Xác nhận đi ngủ & Chuyền máy';
      }

      root.innerHTML = `
        ${top}
        <div class="ww-card ww-card-night">
          <div class="ww-role-head-mini">
            <span class="ww-mini-role-icon">${ROLE_SVGS[actor.role]}</span>
            <div>
              <div class="ww-role-head-name">${esc(actor.name)} · <span style="color:${esc(roleNightColor(actor.role))}">${esc(roleDef.name)}</span></div>
              <div class="ww-role-head-sub">Đêm thứ ${state.round}</div>
            </div>
          </div>
          <div class="ww-scroll ww-action-scroll">
            ${renderNightActionForm(actor, state, true)}
          </div>
          <button type="button" class="ww-btn ww-btn-primary" data-action="${ctaAction}" ${ctaDisabled ? 'disabled' : ''}>
            ${esc(ctaText)}
          </button>
        </div>
      `;
    }

    function renderDawn(view) {
      root.classList.remove('is-night-mode');
      const report = view.lastNightReport;
      const top = renderPhaseBanner('dawn', view.round, `Còn sống: ${alivePlayersList(view).length}/${view.players.length}`);
      const hasDeaths = report && Array.isArray(report.deadIds) && report.deadIds.length > 0;

      root.innerHTML = `
        ${top}
        <div class="ww-card ww-card-dawn">
          <div class="ww-scroll ww-action-scroll">
            <div class="ww-dawn-sun">${SUN_ICON}</div>
            <h2 class="ww-dawn-title">Trời đã sáng!</h2>
            <div class="ww-report-card ${hasDeaths ? 'is-loss' : 'is-peace'}">
              ${esc(report ? report.text : `Đêm ${view.round} đã trôi qua.`)}
            </div>
            ${renderRosterPills(view.players, report ? report.deadIds : [])}
          </div>
          ${
            isHost
              ? '<button type="button" class="ww-btn ww-btn-primary" data-action="enter-discuss">Bắt đầu thảo luận</button>'
              : '<div class="ww-wait-pill">Đang chờ chủ phòng mở thảo luận…</div>'
          }
        </div>
      `;
    }

    function renderDiscuss(view) {
      root.classList.remove('is-night-mode');
      const top = renderPhaseBanner('day_discuss', view.round, 'Cả làng tranh luận tìm Ma Sói');
      const timerTotal = view.dayTimer || 0;
      const lastRep = view.lastNightReport;
      const hunterShot = lastRep && lastRep.hunterShot;

      root.innerHTML = `
        ${top}
        <div class="ww-card ww-card-parchment">
          <div class="ww-scroll ww-action-scroll">
            ${
              lastRep
                ? `<div class="ww-compact-report">${esc(lastRep.text)}${
                    hunterShot ? `<br/><b>Thợ Săn ${esc(hunterShot.hunterName)} đã bắn ${esc(hunterShot.targetName)}!</b>` : ''
                  }</div>`
                : ''
            }
            ${
              timerTotal > 0
                ? `<div class="ww-timer-box ${discussRemaining > 0 && discussRemaining <= 15 ? 'is-urgent' : ''}">
                    <div class="ww-timer-label">Thời gian thảo luận</div>
                    <div class="ww-timer-digits">${formatTime(discussRemaining)}</div>
                    ${
                      isHost
                        ? `<div class="ww-timer-controls">
                            <button type="button" class="ww-chip-btn" data-action="toggle-timer">${discussPaused ? 'Tiếp tục' : 'Tạm dừng'}</button>
                            <button type="button" class="ww-chip-btn" data-action="add-time">+30 giây</button>
                          </div>`
                        : ''
                    }
                  </div>`
                : '<div class="ww-compact-report">Không giới hạn thời gian — chủ động bấm Bỏ phiếu khi sẵn sàng.</div>'
            }
            <div class="ww-section-label">Người chơi còn sống (${alivePlayersList(view).length}/${view.players.length})</div>
            ${renderRosterPills(view.players)}
          </div>
          ${
            isHost
              ? '<button type="button" class="ww-btn ww-btn-primary" data-action="enter-vote">Chuyển sang Bỏ phiếu</button>'
              : '<div class="ww-wait-pill">Đang thảo luận — chờ chủ phòng mở bỏ phiếu…</div>'
          }
        </div>
      `;
    }

    function renderPassVote() {
      root.classList.remove('is-night-mode');
      const alive = alivePlayersList(state);
      const top = renderPhaseBanner('day_vote', state.round, quickVoteMode ? 'Chốt nhanh cả nhóm' : `Phiếu ${state.dayVoteIndex + 1}/${alive.length}`);

      if (quickVoteMode) {
        root.innerHTML = `
          ${top}
          <div class="ww-card ww-card-parchment">
            <div class="ww-header-row">
              <p class="ww-prompt" style="margin:0">Chọn người bị dân làng biểu quyết treo cổ:</p>
              <button type="button" class="ww-chip-btn" data-action="toggle-quick-vote">Bầu kín</button>
            </div>
            <div class="ww-scroll ww-action-scroll">
              <div class="ww-target-grid">
                ${alive
                  .map(
                    (p) => `
                    <button type="button" class="ww-target-btn ${selectedTarget === p.id ? 'is-selected' : ''}" data-pick-target="${esc(p.id)}">
                      <span class="ww-mini-avatar">${esc(p.avatar)}</span>
                      <span class="ww-target-name">${esc(p.name)}</span>
                    </button>`
                  )
                  .join('')}
                <button type="button" class="ww-target-btn ${selectedTarget === 'skip' ? 'is-selected' : ''}" data-pick-target="skip">
                  <span class="ww-mini-avatar">—</span>
                  <span class="ww-target-name">Không treo cổ ai</span>
                </button>
              </div>
            </div>
            <button type="button" class="ww-btn ww-btn-primary" data-action="submit-quick-vote" ${!selectedTarget ? 'disabled' : ''}>
              Xác nhận kết quả bỏ phiếu
            </button>
          </div>
        `;
        return;
      }

      const voter = alive[state.dayVoteIndex];
      if (!voter) {
        applyHostMutation(WerewolfEngine.resolveDayVote(state));
        return;
      }

      if (!curtainOpen) {
        renderPrivacyCurtain(
          voter,
          'Chọn nghi phạm Ma Sói trong bí mật (hoặc bấm Chốt nhanh phía trên).',
          'Mở phiếu bầu',
          'open-curtain',
          `${top}<div class="ww-inline-mode-row"><button type="button" class="ww-chip-btn" data-action="toggle-quick-vote">Chốt phiếu nhóm trực tiếp</button></div>`
        );
        return;
      }

      const candidates = alive.filter((p) => p.id !== voter.id);
      root.innerHTML = `
        ${top}
        <div class="ww-card ww-card-parchment">
          <div class="ww-header-row">
            <div>
              <div class="ww-role-head-name">Phiếu của ${esc(voter.name)}</div>
              <div class="ww-role-head-sub">Chọn 1 người nghi là Ma Sói</div>
            </div>
            <button type="button" class="ww-chip-btn" data-action="toggle-quick-vote">Chốt nhanh</button>
          </div>
          <div class="ww-scroll ww-action-scroll">
            <div class="ww-target-grid">
              ${candidates
                .map(
                  (p) => `
                  <button type="button" class="ww-target-btn ${selectedTarget === p.id ? 'is-selected' : ''}" data-pick-target="${esc(p.id)}">
                    <span class="ww-mini-avatar">${esc(p.avatar)}</span>
                    <span class="ww-target-name">${esc(p.name)}</span>
                  </button>`
                )
                .join('')}
              <button type="button" class="ww-target-btn ${selectedTarget === 'skip' ? 'is-selected' : ''}" data-pick-target="skip">
                <span class="ww-mini-avatar">—</span>
                <span class="ww-target-name">Bỏ phiếu trắng</span>
              </button>
            </div>
          </div>
          <button type="button" class="ww-btn ww-btn-primary" data-action="submit-pass-vote" ${!selectedTarget ? 'disabled' : ''}>
            ${state.dayVoteIndex >= alive.length - 1 ? 'Chốt phiếu & Công bố' : 'Gửi phiếu & Chuyển người tiếp'}
          </button>
        </div>
      `;
    }

    function renderHunterShot(view) {
      root.classList.add('is-night-mode');
      const hunter = view.players.find((p) => p.id === view.pendingHunterId);
      const isMyTurn = !isRoom || view.pendingHunterId === myId || isHost;
      const alive = alivePlayersList(view).filter((p) => p.id !== view.pendingHunterId);
      const top = renderPhaseBanner('hunter_shot', view.round, `${hunter ? hunter.name : 'Thợ Săn'} kéo theo 1 người`);

      root.innerHTML = `
        ${top}
        <div class="ww-card ww-card-night">
          <div class="ww-scroll ww-action-scroll">
            ${renderRoleMedallion('hunter')}
            <h2 class="ww-role-title" style="color:#DFB054">Thợ Săn ${esc(hunter ? hunter.name : '')} ra đòn cuối!</h2>
            <p class="ww-prompt" style="text-align:center">Trước khi gục ngã, hãy chọn 1 người để kéo theo hoặc buông súng.</p>
            ${
              isMyTurn
                ? `<div class="ww-target-grid">
                    ${alive
                      .map(
                        (p) => `
                        <button type="button" class="ww-target-btn is-poison ${selectedTarget === p.id ? 'is-selected' : ''}" data-pick-target="${esc(p.id)}">
                          <span class="ww-mini-avatar">${esc(p.avatar)}</span>
                          <span class="ww-target-name">${esc(p.name)}</span>
                        </button>`
                      )
                      .join('')}
                    <button type="button" class="ww-target-btn ${selectedTarget === 'skip' ? 'is-selected' : ''}" data-pick-target="skip">
                      <span class="ww-mini-avatar">—</span>
                      <span class="ww-target-name">Không bắn ai</span>
                    </button>
                  </div>`
                : '<div class="ww-wait-pill">Đang chờ Thợ Săn chọn mục tiêu…</div>'
            }
          </div>
          ${
            isMyTurn
              ? `<button type="button" class="ww-btn ww-btn-primary" data-action="submit-hunter" ${!selectedTarget ? 'disabled' : ''}>Bóp cò xác nhận</button>`
              : ''
          }
        </div>
      `;
    }

    function renderEnded(view) {
      root.classList.remove('is-night-mode');
      const wolvesWin = view.winner === 'wolves';
      const top = renderPhaseBanner('ended', view.round, wolvesWin ? 'Bầy Sói chiến thắng' : 'Dân Làng chiến thắng');

      root.innerHTML = `
        ${top}
        <div class="ww-card ww-card-parchment">
          <div class="ww-scroll ww-action-scroll">
            <div class="ww-win-banner ${wolvesWin ? 'is-wolf' : 'is-village'}">
              ${wolvesWin ? 'Phe Ma Sói đã kiểm soát ngôi làng!' : 'Ngôi làng đã sạch bóng Ma Sói!'}
            </div>
            <div class="ww-section-label">Mở khóa toàn bộ vai trò</div>
            <div class="ww-reveal-table">
              ${view.players
                .map((p) => {
                  const r = WerewolfEngine.ROLES[p.role] || WerewolfEngine.ROLES.villager;
                  return `
                    <div class="ww-reveal-row ${p.alive ? '' : 'is-dead'}">
                      <span class="ww-mini-avatar">${esc(p.avatar)}</span>
                      <span class="ww-reveal-name">${esc(p.name)}${p.alive ? '' : ' · (Loại)'}</span>
                      <span class="ww-reveal-role" style="color:${esc(r.color)}">${esc(r.name)}</span>
                    </div>`;
                })
                .join('')}
            </div>
          </div>
          <button type="button" class="ww-btn ww-btn-primary" data-action="open-summary">Xem bảng tổng kết</button>
        </div>
      `;
    }

    function renderRoomView() {
      const view = roomView;
      if (!view) {
        root.classList.add('is-night-mode');
        const cnt = (room.players || []).length;
        root.innerHTML = `
          <div class="ww-card ww-card-night">
            <div class="ww-wax-seal">${MOON_ICON}</div>
            <h2 class="ww-curtain-name">Phòng Ma Sói</h2>
            <p class="ww-curtain-sub">Cần ít nhất 4 người chơi để chia vai (hiện có ${cnt} người).</p>
            ${isHost ? '<button type="button" class="ww-btn ww-btn-amber" data-action="room-retry-start">Bắt đầu lại</button>' : ''}
          </div>
        `;
        return;
      }

      if (view.phase === 'ended') {
        renderEnded(view);
        return;
      }
      if (view.phase === 'hunter_shot') {
        renderHunterShot(view);
        return;
      }
      if (view.phase === 'dawn') {
        renderDawn(view);
        return;
      }
      if (view.phase === 'day_discuss') {
        renderDiscuss(view);
        return;
      }

      const myPlayer = view.players.find((p) => p.id === myId) || { id: myId, name: room.myName || 'Bạn', avatar: room.myAvatar || 'B', alive: true };
      const myRoleDef = WerewolfEngine.ROLES[view.myRole] || WerewolfEngine.ROLES.villager;

      if (view.phase === 'role_reveal') {
        root.classList.add('is-night-mode');
        const packmates = view.myRole === 'wolf' ? view.players.filter((p) => p.role === 'wolf' && p.id !== myId) : [];
        root.innerHTML = `
          ${renderPhaseBanner('role_reveal', view.round, 'Ghi nhớ vai trò của riêng bạn')}
          <div class="ww-card ww-card-night">
            <div class="ww-scroll ww-role-scroll">
              ${renderRoleMedallion(view.myRole)}
              <div class="ww-team-badge ${myRoleDef.team === 'wolves' ? 'is-wolf' : 'is-village'}">
                ${myRoleDef.team === 'wolves' ? 'Phe Ma Sói' : 'Phe Dân Làng'}
              </div>
              <h2 class="ww-role-title" style="color:${esc(roleNightColor(view.myRole))}">${esc(myRoleDef.name)}</h2>
              <p class="ww-role-desc">${esc(myRoleDef.description)}</p>
              ${
                view.myRole === 'wolf'
                  ? `<div class="ww-callout is-danger"><b>Đồng bọn:</b> ${
                      packmates.length ? packmates.map((p) => esc(p.name)).join(', ') : 'Bạn là con Sói duy nhất.'
                    }</div>`
                  : ''
              }
            </div>
            ${
              isHost
                ? '<button type="button" class="ww-btn ww-btn-primary" data-action="host-next">Bắt đầu Đêm 1</button>'
                : '<div class="ww-wait-pill">Chờ chủ phòng bắt đầu Đêm 1…</div>'
            }
          </div>
        `;
        return;
      }

      if (view.phase === 'night') {
        root.classList.add('is-night-mode');
        const top = renderPhaseBanner('night', view.round, `Đã xong: ${view.actedCount}/${view.totalToAct} người`);
        if (!view.myAlive) {
          root.innerHTML = `
            ${top}
            <div class="ww-card ww-card-night">
              <div class="ww-scroll ww-action-scroll">
                <div class="ww-callout">Bạn đã bị loại khỏi ván chơi. Giữ im lặng theo dõi nhé!</div>
                ${renderRosterPills(view.players)}
              </div>
              ${isHost ? '<button type="button" class="ww-btn ww-btn-amber" data-action="host-next">Kết thúc đêm ngay</button>' : ''}
            </div>
          `;
          return;
        }
        const alreadyActed = Boolean(view.myNightAction);
        const role = view.myRole;
        const needPick = (role === 'wolf' || role === 'guard' || role === 'seer') && !alreadyActed;
        const waitingWitch = role === 'witch' && !view.wolvesDone && !view.witchHealUsed;
        const ctaText =
          role === 'witch'
            ? draftWitchHeal || draftWitchPoison
              ? 'Dùng thuốc'
              : 'Không dùng thuốc'
            : role === 'seer'
              ? 'Soi ngay'
              : role === 'wolf' || role === 'guard'
                ? 'Xác nhận mục tiêu'
                : 'Sẵn sàng qua đêm';

        root.innerHTML = `
          ${top}
          <div class="ww-card ww-card-night">
            <div class="ww-role-head-mini">
              <span class="ww-mini-role-icon">${ROLE_SVGS[role]}</span>
              <div>
                <div class="ww-role-head-name">${esc(myRoleDef.name)}</div>
                <div class="ww-role-head-sub">Đêm ${view.round} · Tiến độ ${view.actedCount}/${view.totalToAct}</div>
              </div>
            </div>
            <div class="ww-scroll ww-action-scroll">
              ${renderNightActionForm(myPlayer, view, false)}
            </div>
            ${
              !alreadyActed && !waitingWitch
                ? `<button type="button" class="ww-btn ww-btn-primary" data-action="submit-room-night" ${needPick && !selectedTarget ? 'disabled' : ''}>${esc(ctaText)}</button>`
                : ''
            }
            ${
              isHost && view.actedCount >= 1
                ? `<button type="button" class="ww-btn ww-btn-ghost" data-action="host-next">Chốt đêm sớm (${view.actedCount}/${view.totalToAct})</button>`
                : ''
            }
          </div>
        `;
        return;
      }

      if (view.phase === 'day_vote') {
        root.classList.remove('is-night-mode');
        const top = renderPhaseBanner('day_vote', view.round, `Đã bỏ phiếu: ${view.actedCount}/${view.totalToAct}`);
        const alive = alivePlayersList(view).filter((p) => p.id !== myId);
        const alreadyVoted = Boolean(view.myVote);
        root.innerHTML = `
          ${top}
          <div class="ww-card ww-card-parchment">
            <div class="ww-scroll ww-action-scroll">
              ${
                !view.myAlive
                  ? `<div class="ww-callout">Bạn đã bị loại — không thể bỏ phiếu.</div>${renderRosterPills(view.players)}`
                  : alreadyVoted
                    ? `<div class="ww-callout is-jade"><b>✓ Đã gửi phiếu bầu.</b> Đang chờ người chơi khác (${view.actedCount}/${view.totalToAct}).</div>${renderRosterPills(view.players)}`
                    : `<p class="ww-prompt">Chọn nghi phạm Ma Sói hoặc bỏ phiếu trắng:</p>
                      <div class="ww-target-grid">
                        ${alive
                          .map(
                            (p) => `
                            <button type="button" class="ww-target-btn ${selectedTarget === p.id ? 'is-selected' : ''}" data-pick-target="${esc(p.id)}">
                              <span class="ww-mini-avatar">${esc(p.avatar)}</span>
                              <span class="ww-target-name">${esc(p.name)}</span>
                            </button>`
                          )
                          .join('')}
                        <button type="button" class="ww-target-btn ${selectedTarget === 'skip' ? 'is-selected' : ''}" data-pick-target="skip">
                          <span class="ww-mini-avatar">—</span>
                          <span class="ww-target-name">Bỏ phiếu trắng</span>
                        </button>
                      </div>`
              }
            </div>
            ${
              view.myAlive && !alreadyVoted
                ? `<button type="button" class="ww-btn ww-btn-primary" data-action="submit-room-vote" ${!selectedTarget ? 'disabled' : ''}>Gửi phiếu bầu</button>`
                : ''
            }
            ${
              isHost
                ? `<button type="button" class="ww-btn ww-btn-ghost" data-action="host-next">Chốt phiếu ngay (${view.actedCount}/${view.totalToAct})</button>`
                : ''
            }
          </div>
        `;
      }
    }

    function render() {
      if (destroyed) return;
      if (isRoom) {
        renderRoomView();
      } else {
        if (!state) return;
        switch (state.phase) {
          case 'setup_names': renderSetupNames(); break;
          case 'role_reveal': renderPassRoleReveal(); break;
          case 'night': renderPassNight(); break;
          case 'hunter_shot': renderHunterShot(state); break;
          case 'dawn': renderDawn(state); break;
          case 'day_discuss': renderDiscuss(state); break;
          case 'day_vote': renderPassVote(); break;
          case 'ended': renderEnded(state); break;
          default: renderSetupNames();
        }
      }
      syncHud();
      syncAtmosphereAndSeats();
    }

    function onRootInput(e) {
      const inp = e.target.closest('input[data-name-idx]');
      if (!inp) return;
      const idx = Number(inp.dataset.nameIdx);
      if (Number.isInteger(idx) && idx >= 0 && idx < draftNames.length) {
        draftNames[idx] = inp.value;
      }
    }

    function onRootClick(e) {
      if (destroyed) return;

      const targetBtn = e.target.closest('button[data-pick-target]');
      if (targetBtn && !targetBtn.disabled) {
        selectedTarget = targetBtn.dataset.pickTarget;
        api.playSound('woodTap');
        api.vibrate(8);
        render();
        return;
      }

      const poisonBtn = e.target.closest('button[data-pick-poison]');
      if (poisonBtn && !poisonBtn.disabled) {
        const pid = poisonBtn.dataset.pickPoison;
        draftWitchPoison = draftWitchPoison === pid ? null : pid;
        api.playSound('woodTap');
        api.vibrate(8);
        render();
        return;
      }

      const actBtn = e.target.closest('[data-action]');
      if (!actBtn || actBtn.disabled) return;
      const act = actBtn.dataset.action;

      if (act === 'fill-sample') {
        draftNames = draftNames.map((_, i) => SAMPLE_NAMES[i % SAMPLE_NAMES.length]);
        api.playSound('woodTap');
        render();
        return;
      }

      if (act === 'start-game') {
        const cleaned = draftNames.map((n, i) => String(n || '').trim() || `Người ${i + 1}`);
        state = WerewolfEngine.createInitialState({
          playerNames: cleaned,
          hasWitch,
          hasHunter,
          dayTimer: dayTimerCfg,
          startInSetupNames: false
        });
        curtainOpen = false;
        resetDraft();
        api.playSound('flip');
        persist();
        render();
        return;
      }

      if (act === 'open-curtain') {
        curtainOpen = true;
        api.playSound('flip');
        api.vibrate(10);
        render();
        return;
      }

      if (act === 'next-role-reveal') {
        curtainOpen = false;
        resetDraft();
        api.playSound('woodTap');
        if (state.roleRevealIndex >= state.players.length - 1) {
          state.phase = 'night';
          state.nightTurnIndex = 0;
        } else {
          state.roleRevealIndex += 1;
        }
        persist();
        render();
        return;
      }

      if (act === 'toggle-witch-heal') {
        draftWitchHeal = !draftWitchHeal;
        api.playSound('woodTap');
        render();
        return;
      }

      if (act === 'pass-seer-peek') {
        const alive = alivePlayersList(state);
        const actor = alive[state.nightTurnIndex];
        if (!actor || !selectedTarget) return;
        const next = WerewolfEngine.submitNightAction(state, actor.id, { targetId: selectedTarget });
        if (!next) {
          api.playSound('invalid');
          return;
        }
        state = next;
        seerRevealed = true;
        throwNightFx();
        api.playSound('check');
        api.vibrate(14);
        persist();
        render();
        return;
      }

      if (act === 'advance-pass-night') {
        const alive = alivePlayersList(state);
        curtainOpen = false;
        resetDraft();
        api.playSound('woodTap');
        if (state.nightTurnIndex >= alive.length - 1) {
          applyHostMutation(WerewolfEngine.resolveNight(state));
        } else {
          state.nightTurnIndex += 1;
          persist();
          render();
        }
        return;
      }

      if (act === 'submit-pass-night') {
        const alive = alivePlayersList(state);
        const actor = alive[state.nightTurnIndex];
        if (!actor) return;
        let payload = { ready: true };
        if (actor.role === 'wolf' || actor.role === 'guard') {
          payload = { targetId: selectedTarget };
        } else if (actor.role === 'witch') {
          payload = { heal: draftWitchHeal, poisonTargetId: draftWitchPoison };
        }
        const next = WerewolfEngine.submitNightAction(state, actor.id, payload);
        if (!next) {
          api.playSound('invalid');
          api.showToast('Lựa chọn chưa hợp lệ');
          return;
        }
        state = next;
        curtainOpen = false;
        resetDraft();
        throwNightFx();
        api.playSound('woodTap');
        if (state.nightTurnIndex >= alive.length - 1) {
          applyHostMutation(WerewolfEngine.resolveNight(state));
        } else {
          state.nightTurnIndex += 1;
          persist();
          render();
        }
        return;
      }

      if (act === 'enter-discuss') {
        if (isRoom) {
          sendRoomOrHostAction({ type: 'next' });
        } else {
          state.phase = 'day_discuss';
          discussRemaining = state.dayTimer > 0 ? state.dayTimer : 0;
          persist();
          startDiscussTimer();
          api.playSound('flip');
          render();
        }
        return;
      }

      if (act === 'toggle-timer') {
        discussPaused = !discussPaused;
        api.playSound('woodTap');
        render();
        return;
      }

      if (act === 'add-time') {
        discussRemaining += 30;
        api.playSound('woodTap');
        render();
        return;
      }

      if (act === 'enter-vote') {
        stopTimer();
        quickVoteMode = false;
        curtainOpen = false;
        resetDraft();
        api.playSound('flip');
        if (isRoom) {
          sendRoomOrHostAction({ type: 'next' });
        } else {
          state.phase = 'day_vote';
          state.votes = {};
          state.dayVoteIndex = 0;
          persist();
          render();
        }
        return;
      }

      if (act === 'toggle-quick-vote') {
        quickVoteMode = !quickVoteMode;
        curtainOpen = false;
        resetDraft();
        api.playSound('woodTap');
        render();
        return;
      }

      if (act === 'submit-pass-vote') {
        const alive = alivePlayersList(state);
        const voter = alive[state.dayVoteIndex];
        if (!voter || !selectedTarget) return;
        const next = WerewolfEngine.submitVote(state, voter.id, selectedTarget);
        if (!next) {
          api.playSound('invalid');
          return;
        }
        state = next;
        curtainOpen = false;
        const votedTargetId = selectedTarget;
        resetDraft();
        throwVoteFx(alive, votedTargetId);
        api.playSound('woodTap');
        if (state.dayVoteIndex >= alive.length - 1) {
          applyHostMutation(WerewolfEngine.resolveDayVote(state));
        } else {
          state.dayVoteIndex += 1;
          persist();
          render();
        }
        return;
      }

      if (act === 'submit-quick-vote') {
        if (!selectedTarget) return;
        const votedTargetId = selectedTarget;
        const alive = alivePlayersList(state);
        const next = WerewolfEngine.cloneState(state);
        next.votes = {};
        // Apply group consensus vote
        for (const v of alive) {
          if (selectedTarget === 'skip' || v.id !== selectedTarget) {
            next.votes[v.id] = selectedTarget;
          }
        }
        quickVoteMode = false;
        resetDraft();
        throwVoteFx(alive, votedTargetId);
        api.playSound('check');
        applyHostMutation(WerewolfEngine.resolveDayVote(next));
        return;
      }

      if (act === 'submit-hunter') {
        if (!selectedTarget) return;
        const view = getActiveView();
        const hid = view ? view.pendingHunterId : null;
        if (!hid) return;
        resetDraft();
        api.playSound('check');
        api.vibrate([20, 30, 20]);
        if (isRoom) {
          sendRoomOrHostAction({ type: 'hunter', targetId: selectedTarget });
        } else {
          applyHostMutation(WerewolfEngine.submitHunterShot(state, hid, selectedTarget));
        }
        return;
      }

      if (act === 'submit-room-night') {
        const view = roomView;
        if (!view) return;
        let payload = { ready: true };
        if (view.myRole === 'wolf' || view.myRole === 'guard' || view.myRole === 'seer') {
          payload = { targetId: selectedTarget };
        } else if (view.myRole === 'witch') {
          payload = { heal: draftWitchHeal, poisonTargetId: draftWitchPoison };
        }
        resetDraft();
        throwNightFx();
        api.playSound('woodTap');
        sendRoomOrHostAction({ type: 'night', payload });
        return;
      }

      if (act === 'submit-room-vote') {
        if (!selectedTarget) return;
        const targetId = selectedTarget;
        resetDraft();
        throwVoteFx(roomView?.players || [], targetId);
        api.playSound('woodTap');
        sendRoomOrHostAction({ type: 'vote', targetId });
        return;
      }

      if (act === 'host-next') {
        resetDraft();
        api.playSound('flip');
        handleHostPhaseAdvance();
        return;
      }

      if (act === 'room-retry-start') {
        initRoomHostState();
        render();
        return;
      }

      if (act === 'open-summary') {
        gameOverAnnounced = false;
        maybeAnnounceGameOver();
      }
    }

    root.addEventListener('click', onRootClick);
    root.addEventListener('input', onRootInput);

    if (isRoom) {
      if (typeof room.onView === 'function') {
        const u = room.onView((v) => {
          if (destroyed) return;
          const prevPhase = roomView ? roomView.phase : null;
          roomView = v;
          if (v && v.phase !== prevPhase) {
            resetDraft();
            if (v.phase === 'day_discuss') {
              discussRemaining = v.dayTimer > 0 ? v.dayTimer : 0;
              startDiscussTimer();
            } else {
              stopTimer();
            }
          }
          render();
          if (v && v.phase === 'ended') maybeAnnounceGameOver();
        });
        if (typeof u === 'function') unsubs.push(u);
      }

      if (isHost && typeof room.onAction === 'function') {
        const u = room.onAction((payload, senderId) => {
          if (destroyed) return;
          handleRoomAction(payload, senderId);
        });
        if (typeof u === 'function') unsubs.push(u);
      }

      if (typeof room.onPlayersChange === 'function') {
        const u = room.onPlayersChange(() => {
          if (destroyed) return;
          if (isHost && !state) {
            initRoomHostState();
          }
          render();
        });
        if (typeof u === 'function') unsubs.push(u);
      }

      if (isHost) {
        initRoomHostState();
      }
    } else {
      initLocalState();
      if (state.phase === 'day_discuss') {
        startDiscussTimer();
      }
    }

    render();
    if (!isRoom && state && state.phase === 'ended') {
      maybeAnnounceGameOver();
    }

    function restart() {
      if (isRoom && !isHost) {
        api.showToast('Chỉ chủ phòng mới có thể bắt đầu ván mới');
        return;
      }
      stopTimer();
      if (gameOverTimer) {
        clearTimeout(gameOverTimer);
        gameOverTimer = null;
      }
      gameOverAnnounced = false;
      curtainOpen = false;
      quickVoteMode = false;
      resetDraft();
      if (isRoom) {
        initRoomHostState();
      } else {
        api.saveState(null);
        const names =
          draftNames && draftNames.length === playerCountCfg
            ? draftNames.map((n, i) => String(n || '').trim() || `Người ${i + 1}`)
            : Array.from({ length: playerCountCfg }, (_, i) => `Người ${i + 1}`);
        draftNames = names.slice();
        state = WerewolfEngine.createInitialState({
          playerNames: names,
          hasWitch,
          hasHunter,
          dayTimer: dayTimerCfg,
          startInSetupNames: false
        });
        discussRemaining = dayTimerCfg;
        persist();
      }
      render();
    }

    function destroy() {
      destroyed = true;
      api?.fx?.setAtmosphere?.('normal');
      stopTimer();
      if (gameOverTimer) {
        clearTimeout(gameOverTimer);
        gameOverTimer = null;
      }
      for (const u of unsubs) {
        try {
          u();
        } catch {
          // ignore cleanup error
        }
      }
      unsubs = [];
      root.removeEventListener('click', onRootClick);
      root.removeEventListener('input', onRootInput);
      container.innerHTML = '';
    }

    return { restart, destroy };
  }

  return {
    id: 'werewolf',
    name: 'Ma Sói',
    subtitle: 'Suy luận ban ngày, ẩn mình trong đêm',
    category: 'party',
    categories: ['party', 'strategy'],
    playersLabel: '4–12 người',
    durationLabel: '15–30 phút',
    accentColor: '#7A2E3A',
    supportsRoom: true,
    minRoomPlayers: 4,
    maxRoomPlayers: 12,
    iconSvg,
    rulesHtml,
    setupOptions,
    mount
  };
})();

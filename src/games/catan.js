/* ==========================================================================
   Đảo Catan — Pure Engine + Interactive SVG Hex Island Game Module
   Exports: CatanEngine, catanGame
   ========================================================================== */

export const CatanEngine = (() => {
  const RESOURCES = ['wood', 'brick', 'sheep', 'wheat', 'ore'];

  const RES_INFO = {
    wood: { key: 'wood', label: 'Gỗ', icon: '🪵', color: '#2F6F4E', tileFill: '#3B7A54', tileDark: '#2E6243' },
    brick: { key: 'brick', label: 'Gạch', icon: '🧱', color: '#B5422E', tileFill: '#C15B3E', tileDark: '#9D462E' },
    sheep: { key: 'sheep', label: 'Cừu', icon: '🐑', color: '#6E9E3B', tileFill: '#86B454', tileDark: '#6E9643' },
    wheat: { key: 'wheat', label: 'Lúa', icon: '🌾', color: '#C89222', tileFill: '#DFB348', tileDark: '#C49A36' },
    ore: { key: 'ore', label: 'Quặng', icon: '🪨', color: '#5E6C7A', tileFill: '#788592', tileDark: '#5E6A76' },
    desert: { key: 'desert', label: 'Sa mạc', icon: '🏜', color: '#C8B08A', tileFill: '#D9C39A', tileDark: '#BFA77E' }
  };

  const COSTS = {
    road: { wood: 1, brick: 1 },
    settlement: { wood: 1, brick: 1, sheep: 1, wheat: 1 },
    city: { ore: 3, wheat: 2 },
    dev: { ore: 1, sheep: 1, wheat: 1 }
  };

  const DEV_CARDS = {
    knight: { type: 'knight', label: 'Hiệp sĩ', desc: 'Dời cướp & cướp 1 lá (≥3 lá: +2 Đ).', count: 14 },
    vp: { type: 'vp', label: 'Điểm thắng', desc: 'Tự cộng +1 Điểm chiến thắng.', count: 5 },
    road_building: { type: 'road_building', label: 'Mở đường', desc: 'Xây miễn phí tối đa 2 đường.', count: 2 },
    year_of_plenty: { type: 'year_of_plenty', label: 'Phong thu', desc: 'Nhận 2 tài nguyên tùy chọn.', count: 2 },
    monopoly: { type: 'monopoly', label: 'Độc quyền', desc: 'Thu hết 1 loại tài nguyên đối thủ.', count: 2 }
  };

  const MAX_ROADS = 15;
  const MAX_SETTLEMENTS = 5;
  const MAX_CITIES = 4;

  const SEAT_PALETTE = [
    { key: 'red', name: 'Đỏ', short: 'Đ', color: '#B5422E', avatar: 'Đ' },
    { key: 'blue', name: 'Lam', short: 'L', color: '#2F6494', avatar: 'L' },
    { key: 'gold', name: 'Vàng', short: 'V', color: '#C48A22', avatar: 'V' },
    { key: 'jade', name: 'Ngọc', short: 'N', color: '#1E6B58', avatar: 'N' }
  ];

  const AI_NAMES = ['Thuyền Trưởng', 'Bà Tám', 'Ông Mười'];

  const TILE_POOL = [
    'wood', 'wood', 'wood', 'wood',
    'sheep', 'sheep', 'sheep', 'sheep',
    'wheat', 'wheat', 'wheat', 'wheat',
    'brick', 'brick', 'brick',
    'ore', 'ore', 'ore',
    'desert'
  ];

  const NUMBER_TOKENS = [2, 3, 3, 4, 4, 5, 5, 6, 6, 8, 8, 9, 9, 10, 10, 11, 11, 12];

  const HEX_R = 38;
  const SX = (HEX_R * Math.sqrt(3)) / 2;
  const SY = HEX_R / 2;
  // Exact integer lattice corners for pointy-top hex around (cx = 2q + r, cy = 3r)
  const CORNER_OFFSETS = [
    [1, -1], [1, 1], [0, 2], [-1, 1], [-1, -1], [0, -2]
  ];

  function pipValue(num) {
    if (!num) return 0;
    if (num === 6 || num === 8) return 5;
    if (num === 5 || num === 9) return 4;
    if (num === 4 || num === 10) return 3;
    if (num === 3 || num === 11) return 2;
    return 1;
  }

  function buildBoardGeometry() {
    const hexCoords = [];
    for (let r = -2; r <= 2; r += 1) {
      for (let q = -2; q <= 2; q += 1) {
        if (Math.abs(q + r) <= 2) {
          hexCoords.push({ q, r });
        }
      }
    }

    const vertexKeyMap = new Map();
    const vertices = [];
    const edgeKeyMap = new Map();
    const edges = [];
    const hexes = [];

    function getOrAddVertex(ix, iy) {
      const key = `${ix},${iy}`;
      if (vertexKeyMap.has(key)) return vertexKeyMap.get(key);
      const id = vertices.length;
      vertexKeyMap.set(key, id);
      vertices.push({
        id,
        ix,
        iy,
        x: Number((ix * SX).toFixed(2)),
        y: Number((iy * SY).toFixed(2)),
        adjVertices: [],
        adjEdges: [],
        adjHexes: []
      });
      return id;
    }

    function getOrAddEdge(v1, v2) {
      const a = v1 < v2 ? v1 : v2;
      const b = v1 < v2 ? v2 : v1;
      const key = `${a}-${b}`;
      if (edgeKeyMap.has(key)) return edgeKeyMap.get(key);
      const id = edges.length;
      edgeKeyMap.set(key, id);
      const va = vertices[a];
      const vb = vertices[b];
      edges.push({
        id,
        v1: a,
        v2: b,
        mx: Number(((va.x + vb.x) / 2).toFixed(2)),
        my: Number(((va.y + vb.y) / 2).toFixed(2)),
        adjHexes: []
      });
      va.adjEdges.push(id);
      vb.adjEdges.push(id);
      if (!va.adjVertices.includes(b)) va.adjVertices.push(b);
      if (!vb.adjVertices.includes(a)) vb.adjVertices.push(a);
      return id;
    }

    for (let hIdx = 0; hIdx < hexCoords.length; hIdx += 1) {
      const { q, r } = hexCoords[hIdx];
      const cx = 2 * q + r;
      const cy = 3 * r;
      const hx = Number((cx * SX).toFixed(2));
      const hy = Number((cy * SY).toFixed(2));
      const hVerts = [];
      for (const [dx, dy] of CORNER_OFFSETS) {
        const vid = getOrAddVertex(cx + dx, cy + dy);
        hVerts.push(vid);
        if (!vertices[vid].adjHexes.includes(hIdx)) {
          vertices[vid].adjHexes.push(hIdx);
        }
      }
      const hEdges = [];
      for (let i = 0; i < 6; i += 1) {
        const eid = getOrAddEdge(hVerts[i], hVerts[(i + 1) % 6]);
        hEdges.push(eid);
        if (!edges[eid].adjHexes.includes(hIdx)) {
          edges[eid].adjHexes.push(hIdx);
        }
      }
      hexes.push({
        idx: hIdx,
        q,
        r,
        x: hx,
        y: hy,
        vertices: hVerts,
        edges: hEdges,
        adjHexes: []
      });
    }

    // Hex adjacency (shared edge)
    for (const edge of edges) {
      if (edge.adjHexes.length === 2) {
        const [a, b] = edge.adjHexes;
        if (!hexes[a].adjHexes.includes(b)) hexes[a].adjHexes.push(b);
        if (!hexes[b].adjHexes.includes(a)) hexes[b].adjHexes.push(a);
      }
    }

    // Pick 4 evenly spaced coastal 3:1 ports
    const coastalEdges = edges
      .filter((e) => e.adjHexes.length === 1)
      .map((e) => ({ e, angle: Math.atan2(e.my, e.mx) }))
      .sort((a, b) => a.angle - b.angle);

    const ports = [];
    const portVertexIds = new Set();
    const step = coastalEdges.length / 4;
    for (let i = 0; i < 4; i += 1) {
      const idx = Math.floor(i * step + step * 0.35) % coastalEdges.length;
      const edge = coastalEdges[idx].e;
      const h = hexes[edge.adjHexes[0]];
      let nx = edge.mx - h.x;
      let ny = edge.my - h.y;
      const len = Math.hypot(nx, ny) || 1;
      nx /= len;
      ny /= len;
      ports.push({
        idx: i,
        edgeId: edge.id,
        v1: edge.v1,
        v2: edge.v2,
        rate: 3,
        type: 'any',
        bx: Number((edge.mx + nx * 24).toFixed(2)),
        by: Number((edge.my + ny * 24).toFixed(2))
      });
      portVertexIds.add(edge.v1);
      portVertexIds.add(edge.v2);
    }

    return {
      hexes,
      vertices,
      edges,
      ports,
      portVertexIds: Array.from(portVertexIds),
      vertexAdjVertices: vertices.map((v) => v.adjVertices),
      vertexAdjEdges: vertices.map((v) => v.adjEdges),
      vertexAdjHexes: vertices.map((v) => v.adjHexes),
      edgeVertices: edges.map((e) => [e.v1, e.v2])
    };
  }

  const GEOM = buildBoardGeometry();

  function shuffle(arr, rng = Math.random) {
    const out = arr.slice();
    for (let i = out.length - 1; i > 0; i -= 1) {
      const j = Math.floor(rng() * (i + 1));
      const t = out[i];
      out[i] = out[j];
      out[j] = t;
    }
    return out;
  }

  function makeEmptyRes() {
    return { wood: 0, brick: 0, sheep: 0, wheat: 0, ore: 0 };
  }

  function totalRes(res) {
    return RESOURCES.reduce((s, r) => s + (res[r] || 0), 0);
  }

  function canAfford(res, cost) {
    return Object.entries(cost).every(([k, v]) => (res[k] || 0) >= v);
  }

  function spendRes(res, cost) {
    for (const [k, v] of Object.entries(cost)) {
      res[k] -= v;
    }
  }

  function cloneState(state) {
    return {
      config: { ...state.config },
      hexes: state.hexes.map((h) => ({ ...h })),
      vertices: state.vertices.map((v) => (v ? { ...v } : null)),
      edges: state.edges.map((e) => (e === null || e === undefined ? null : e)),
      players: state.players.map((p) => ({
        ...p,
        res: { ...p.res },
        devCards: p.devCards.map((c) => ({ ...c }))
      })),
      devDeck: state.devDeck.map((c) => ({ ...c })),
      robberHex: state.robberHex,
      phase: state.phase, // 'setup_settlement' | 'setup_road' | 'roll' | 'discard' | 'robber' | 'action' | 'over'
      returnPhase: state.returnPhase || 'action',
      turnPlayer: state.turnPlayer,
      turnNumber: state.turnNumber,
      setupOrder: state.setupOrder.slice(),
      setupIndex: state.setupIndex,
      lastSetupVertex: state.lastSetupVertex,
      lastDice: state.lastDice ? { ...state.lastDice } : null,
      lastMessage: state.lastMessage || '',
      pendingDiscards: (state.pendingDiscards || []).map((d) => ({ ...d })),
      longestRoadOwner: state.longestRoadOwner,
      longestRoadLen: state.longestRoadLen || 0,
      largestArmyOwner: state.largestArmyOwner,
      largestArmyCount: state.largestArmyCount || 0,
      devPlayedThisTurn: Boolean(state.devPlayedThisTurn),
      roadBuildingLeft: state.roadBuildingLeft || 0,
      nextCardSeq: state.nextCardSeq || 1,
      winnerIdx: state.winnerIdx
    };
  }

  function generateHexLayout(rng) {
    for (let attempt = 0; attempt < 40; attempt += 1) {
      const resources = shuffle(TILE_POOL, rng);
      const numbers = shuffle(NUMBER_TOKENS, rng);
      const hexes = [];
      let ni = 0;
      for (let i = 0; i < GEOM.hexes.length; i += 1) {
        const res = resources[i];
        const num = res === 'desert' ? null : numbers[ni++];
        hexes.push({ idx: i, resource: res, number: num });
      }
      // Reject layouts with adjacent 6 and 8 tokens
      let bad = false;
      for (let i = 0; i < hexes.length; i += 1) {
        const n = hexes[i].number;
        if (n !== 6 && n !== 8) continue;
        for (const adj of GEOM.hexes[i].adjHexes) {
          const an = hexes[adj].number;
          if (an === 6 || an === 8) {
            bad = true;
            break;
          }
        }
        if (bad) break;
      }
      if (!bad || attempt === 39) return hexes;
    }
    return [];
  }

  function buildDevDeck(rng) {
    const raw = [];
    let seq = 1;
    for (const info of Object.values(DEV_CARDS)) {
      for (let i = 0; i < info.count; i += 1) {
        raw.push({ id: `d${seq++}`, type: info.type, boughtTurn: 0 });
      }
    }
    return { deck: shuffle(raw, rng), nextCardSeq: seq };
  }

  function createInitialState(rawConfig = {}, rng = Math.random) {
    const mode = rawConfig.mode === 'pvp' ? 'pvp' : 'ai';
    const playerCount = Math.min(4, Math.max(2, Number(rawConfig.playerCount) || 3));
    const targetVp = Number(rawConfig.targetVp) === 10 ? 10 : 8;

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
        res: makeEmptyRes(),
        devCards: [],
        roadsBuilt: 0,
        settlementsBuilt: 0,
        citiesBuilt: 0,
        knightsPlayed: 0
      });
    }

    const setupOrder = [];
    for (let i = 0; i < playerCount; i += 1) setupOrder.push(i);
    for (let i = playerCount - 1; i >= 0; i -= 1) setupOrder.push(i);

    const hexes = generateHexLayout(rng);
    const desertIdx = Math.max(0, hexes.findIndex((h) => h.resource === 'desert'));
    const { deck, nextCardSeq } = buildDevDeck(rng);

    return {
      config: { mode, playerCount, targetVp },
      hexes,
      vertices: Array(GEOM.vertices.length).fill(null),
      edges: Array(GEOM.edges.length).fill(null),
      players,
      devDeck: deck,
      robberHex: desertIdx,
      phase: 'setup_settlement',
      returnPhase: 'action',
      turnPlayer: setupOrder[0],
      turnNumber: 1,
      setupOrder,
      setupIndex: 0,
      lastSetupVertex: null,
      lastDice: { d1: 3, d2: 4, sum: 7 },
      lastMessage: `${players[setupOrder[0]].name} đặt Làng đầu tiên`,
      pendingDiscards: [],
      longestRoadOwner: null,
      longestRoadLen: 0,
      largestArmyOwner: null,
      largestArmyCount: 0,
      devPlayedThisTurn: false,
      roadBuildingLeft: 0,
      nextCardSeq,
      winnerIdx: null
    };
  }

  function hasDistanceClearance(state, vertexId) {
    if (state.vertices[vertexId] !== null) return false;
    return GEOM.vertexAdjVertices[vertexId].every((adj) => state.vertices[adj] === null);
  }

  function getSetupValidVertices(state) {
    const out = [];
    for (let v = 0; v < GEOM.vertices.length; v += 1) {
      if (hasDistanceClearance(state, v)) out.push(v);
    }
    return out;
  }

  function getSetupValidEdges(state, playerIdx) {
    if (state.lastSetupVertex === null || state.lastSetupVertex === undefined) return [];
    return GEOM.vertexAdjEdges[state.lastSetupVertex].filter((eid) => state.edges[eid] === null);
  }

  function isEdgeConnectedToPlayer(state, playerIdx, edgeId) {
    const [v1, v2] = GEOM.edgeVertices[edgeId];
    for (const v of [v1, v2]) {
      const occ = state.vertices[v];
      if (occ && occ.owner === playerIdx) return true;
      if (occ && occ.owner !== playerIdx) continue; // Opponent blocks extending through vertex
      if (GEOM.vertexAdjEdges[v].some((ae) => ae !== edgeId && state.edges[ae] === playerIdx)) {
        return true;
      }
    }
    return false;
  }

  function getValidRoadEdges(state, playerIdx) {
    const p = state.players[playerIdx];
    if (!p || p.roadsBuilt >= MAX_ROADS) return [];
    if (state.roadBuildingLeft <= 0 && !canAfford(p.res, COSTS.road)) return [];
    const out = [];
    for (let e = 0; e < GEOM.edges.length; e += 1) {
      if (state.edges[e] === null && isEdgeConnectedToPlayer(state, playerIdx, e)) {
        out.push(e);
      }
    }
    return out;
  }

  function getValidSettlementVertices(state, playerIdx) {
    const p = state.players[playerIdx];
    if (!p || p.settlementsBuilt >= MAX_SETTLEMENTS || !canAfford(p.res, COSTS.settlement)) return [];
    const out = [];
    for (let v = 0; v < GEOM.vertices.length; v += 1) {
      if (!hasDistanceClearance(state, v)) continue;
      if (GEOM.vertexAdjEdges[v].some((e) => state.edges[e] === playerIdx)) {
        out.push(v);
      }
    }
    return out;
  }

  function getValidCityVertices(state, playerIdx) {
    const p = state.players[playerIdx];
    if (!p || p.citiesBuilt >= MAX_CITIES || !canAfford(p.res, COSTS.city)) return [];
    const out = [];
    for (let v = 0; v < GEOM.vertices.length; v += 1) {
      const occ = state.vertices[v];
      if (occ && occ.owner === playerIdx && occ.type === 'settlement') {
        out.push(v);
      }
    }
    return out;
  }

  function getTradeRate(state, playerIdx) {
    for (const vid of GEOM.portVertexIds) {
      const occ = state.vertices[vid];
      if (occ && occ.owner === playerIdx) return 3;
    }
    return 4;
  }

  function computeLongestRoad(state, playerIdx) {
    const playerEdges = new Set();
    for (let e = 0; e < GEOM.edges.length; e += 1) {
      if (state.edges[e] === playerIdx) playerEdges.add(e);
    }
    if (playerEdges.size === 0) return 0;

    let best = 0;
    const used = new Set();

    function dfs(v, len) {
      if (len > best) best = len;
      const occ = state.vertices[v];
      // Opponent building breaks continuous road traversal
      if (len > 0 && occ && occ.owner !== playerIdx) return;

      for (const eid of GEOM.vertexAdjEdges[v]) {
        if (!playerEdges.has(eid) || used.has(eid)) continue;
        used.add(eid);
        const [a, b] = GEOM.edgeVertices[eid];
        dfs(a === v ? b : a, len + 1);
        used.delete(eid);
      }
    }

    const startVertices = new Set();
    for (const eid of playerEdges) {
      const [a, b] = GEOM.edgeVertices[eid];
      startVertices.add(a);
      startVertices.add(b);
    }

    for (const sv of startVertices) {
      dfs(sv, 0);
    }
    return best;
  }

  function updateAwards(next) {
    // Longest Road (>= 5)
    let curRoadOwner = next.longestRoadOwner;
    let curRoadLen = curRoadOwner !== null ? computeLongestRoad(next, curRoadOwner) : 0;
    if (curRoadLen < 5) {
      curRoadOwner = null;
      curRoadLen = 0;
    }
    for (const p of next.players) {
      const len = computeLongestRoad(next, p.idx);
      if (len >= 5 && len > curRoadLen) {
        curRoadOwner = p.idx;
        curRoadLen = len;
      }
    }
    next.longestRoadOwner = curRoadOwner;
    next.longestRoadLen = curRoadLen;

    // Largest Army (>= 3)
    let curArmyOwner = next.largestArmyOwner;
    let curArmyCnt = curArmyOwner !== null ? next.players[curArmyOwner].knightsPlayed : 0;
    if (curArmyCnt < 3) {
      curArmyOwner = null;
      curArmyCnt = 0;
    }
    for (const p of next.players) {
      if (p.knightsPlayed >= 3 && p.knightsPlayed > curArmyCnt) {
        curArmyOwner = p.idx;
        curArmyCnt = p.knightsPlayed;
      }
    }
    next.largestArmyOwner = curArmyOwner;
    next.largestArmyCount = curArmyCnt;
  }

  function computeVP(state, playerIdx) {
    const p = state.players[playerIdx];
    if (!p) return 0;
    let vp = p.settlementsBuilt + p.citiesBuilt * 2;
    for (const c of p.devCards) {
      if (c.type === 'vp') vp += 1;
    }
    if (state.longestRoadOwner === playerIdx) vp += 2;
    if (state.largestArmyOwner === playerIdx) vp += 2;
    return vp;
  }

  function checkVictory(next) {
    for (const p of next.players) {
      if (computeVP(next, p.idx) >= next.config.targetVp) {
        next.phase = 'over';
        next.winnerIdx = p.idx;
        next.lastMessage = `${p.name} đạt ${computeVP(next, p.idx)} điểm — Chiến thắng!`;
        return true;
      }
    }
    return false;
  }

  function placeSetupSettlement(state, playerIdx, vertexId) {
    const next = cloneState(state);
    if (next.phase !== 'setup_settlement' || next.turnPlayer !== playerIdx) return next;
    if (!hasDistanceClearance(next, vertexId)) return next;

    const p = next.players[playerIdx];
    next.vertices[vertexId] = { owner: playerIdx, type: 'settlement' };
    p.settlementsBuilt += 1;
    next.lastSetupVertex = vertexId;
    next.phase = 'setup_road';

    // Second placement grants starting resources from adjacent non-desert hexes
    const isSecondRound = next.setupIndex >= next.config.playerCount;
    const gained = [];
    if (isSecondRound) {
      for (const hIdx of GEOM.vertexAdjHexes[vertexId]) {
        const res = next.hexes[hIdx].resource;
        if (res !== 'desert') {
          p.res[res] += 1;
          gained.push(RES_INFO[res].icon);
        }
      }
    }
    next.lastMessage = gained.length
      ? `${p.name} đặt Làng 2 (+${gained.join('')}) — đặt Đường`
      : `${p.name} đặt Đường liền kề Làng vừa xây`;
    return next;
  }

  function placeSetupRoad(state, playerIdx, edgeId) {
    const next = cloneState(state);
    if (next.phase !== 'setup_road' || next.turnPlayer !== playerIdx) return next;
    const valid = getSetupValidEdges(next, playerIdx);
    if (!valid.includes(edgeId)) return next;

    next.edges[edgeId] = playerIdx;
    next.players[playerIdx].roadsBuilt += 1;
    next.lastSetupVertex = null;
    next.setupIndex += 1;

    if (next.setupIndex >= next.setupOrder.length) {
      next.phase = 'roll';
      next.turnPlayer = 0;
      next.turnNumber = 1;
      next.lastMessage = `Khai cuộc xong! ${next.players[0].name} tung xúc xắc.`;
    } else {
      next.turnPlayer = next.setupOrder[next.setupIndex];
      next.phase = 'setup_settlement';
      next.lastMessage = `${next.players[next.turnPlayer].name} đặt Làng`;
    }
    return next;
  }

  function rollDice(state, rng = Math.random) {
    const next = cloneState(state);
    if (next.phase !== 'roll') return next;
    const d1 = 1 + Math.floor(rng() * 6);
    const d2 = 1 + Math.floor(rng() * 6);
    const sum = d1 + d2;
    next.lastDice = { d1, d2, sum };

    if (sum === 7) {
      const discards = [];
      for (const p of next.players) {
        const tot = totalRes(p.res);
        if (tot > 7) {
          discards.push({ playerIdx: p.idx, count: Math.floor(tot / 2) });
        }
      }
      next.pendingDiscards = discards;
      next.returnPhase = 'action';
      if (discards.length > 0) {
        next.phase = 'discard';
        next.lastMessage = `Ra 7! ${next.players[discards[0].playerIdx].name} phải bỏ ${discards[0].count} lá.`;
      } else {
        next.phase = 'robber';
        next.lastMessage = `Ra 7! ${next.players[next.turnPlayer].name} dời Kẻ Cướp.`;
      }
      return next;
    }

    // Produce resources
    let producedTotal = 0;
    const byPlayer = next.players.map(() => 0);
    for (const h of next.hexes) {
      if (h.number !== sum || h.resource === 'desert' || h.idx === next.robberHex) continue;
      for (const vid of GEOM.hexes[h.idx].vertices) {
        const occ = next.vertices[vid];
        if (!occ) continue;
        const amt = occ.type === 'city' ? 2 : 1;
        next.players[occ.owner].res[h.resource] += amt;
        byPlayer[occ.owner] += amt;
        producedTotal += amt;
      }
    }
    next.phase = 'action';
    if (producedTotal === 0) {
      next.lastMessage = `Xúc xắc ${sum} — không ai thu hoạch thêm.`;
    } else {
      const parts = next.players
        .map((p, i) => (byPlayer[i] > 0 ? `${p.name} +${byPlayer[i]}` : ''))
        .filter(Boolean);
      next.lastMessage = `Xúc xắc ${sum}: ${parts.join(', ')}`;
    }
    return next;
  }

  function discardResources(state, playerIdx, discardMap) {
    const next = cloneState(state);
    if (next.phase !== 'discard') return next;
    const slotIdx = next.pendingDiscards.findIndex((d) => d.playerIdx === playerIdx);
    if (slotIdx === -1) return next;
    const req = next.pendingDiscards[slotIdx].count;
    const p = next.players[playerIdx];

    let sum = 0;
    for (const r of RESOURCES) {
      const n = Math.max(0, Math.floor(Number(discardMap?.[r]) || 0));
      if (n > p.res[r]) return next;
      sum += n;
    }
    if (sum !== req) return next;

    for (const r of RESOURCES) {
      const n = Math.max(0, Math.floor(Number(discardMap?.[r]) || 0));
      p.res[r] -= n;
    }
    next.pendingDiscards.splice(slotIdx, 1);

    if (next.pendingDiscards.length > 0) {
      const nxt = next.pendingDiscards[0];
      next.lastMessage = `${next.players[nxt.playerIdx].name} phải bỏ ${nxt.count} lá.`;
    } else {
      next.phase = 'robber';
      next.lastMessage = `${next.players[next.turnPlayer].name} chọn ô mới để đặt Kẻ Cướp.`;
    }
    return next;
  }

  function getRobberVictims(state, hexIdx, moverIdx) {
    const ids = new Set();
    for (const vid of GEOM.hexes[hexIdx].vertices) {
      const occ = state.vertices[vid];
      if (occ && occ.owner !== moverIdx && totalRes(state.players[occ.owner].res) > 0) {
        ids.add(occ.owner);
      }
    }
    return Array.from(ids);
  }

  function moveRobber(state, hexIdx, victimIdx, rng = Math.random) {
    const next = cloneState(state);
    if (next.phase !== 'robber') return next;
    if (hexIdx < 0 || hexIdx >= next.hexes.length || hexIdx === next.robberHex) return next;

    next.robberHex = hexIdx;
    const moverIdx = next.turnPlayer;
    const victims = getRobberVictims(next, hexIdx, moverIdx);

    let stealMsg = 'Không cướp được ai.';
    if (victims.length > 0) {
      const chosen = victims.includes(victimIdx) ? victimIdx : victims[0];
      const vp = next.players[chosen];
      const bag = [];
      for (const r of RESOURCES) {
        for (let k = 0; k < vp.res[r]; k += 1) bag.push(r);
      }
      if (bag.length > 0) {
        const stolen = bag[Math.floor(rng() * bag.length)];
        vp.res[stolen] -= 1;
        next.players[moverIdx].res[stolen] += 1;
        stealMsg = `${next.players[moverIdx].name} cướp 1 ${RES_INFO[stolen].icon} của ${vp.name}!`;
      }
    }
    next.phase = next.returnPhase || 'action';
    next.returnPhase = 'action';
    next.lastMessage = stealMsg;
    return next;
  }

  function buildRoad(state, playerIdx, edgeId) {
    const next = cloneState(state);
    if (next.phase !== 'action' || next.turnPlayer !== playerIdx) return next;
    const valid = getValidRoadEdges(next, playerIdx);
    if (!valid.includes(edgeId)) return next;

    const p = next.players[playerIdx];
    if (next.roadBuildingLeft > 0) {
      next.roadBuildingLeft -= 1;
    } else {
      spendRes(p.res, COSTS.road);
    }
    next.edges[edgeId] = playerIdx;
    p.roadsBuilt += 1;
    updateAwards(next);
    next.lastMessage = `${p.name} xây 1 Đường.`;
    checkVictory(next);
    return next;
  }

  function buildSettlement(state, playerIdx, vertexId) {
    const next = cloneState(state);
    if (next.phase !== 'action' || next.turnPlayer !== playerIdx) return next;
    const valid = getValidSettlementVertices(next, playerIdx);
    if (!valid.includes(vertexId)) return next;

    const p = next.players[playerIdx];
    spendRes(p.res, COSTS.settlement);
    next.vertices[vertexId] = { owner: playerIdx, type: 'settlement' };
    p.settlementsBuilt += 1;
    updateAwards(next);
    next.lastMessage = `${p.name} xây 1 Làng mới!`;
    checkVictory(next);
    return next;
  }

  function upgradeCity(state, playerIdx, vertexId) {
    const next = cloneState(state);
    if (next.phase !== 'action' || next.turnPlayer !== playerIdx) return next;
    const valid = getValidCityVertices(next, playerIdx);
    if (!valid.includes(vertexId)) return next;

    const p = next.players[playerIdx];
    spendRes(p.res, COSTS.city);
    next.vertices[vertexId] = { owner: playerIdx, type: 'city' };
    p.settlementsBuilt -= 1;
    p.citiesBuilt += 1;
    updateAwards(next);
    next.lastMessage = `${p.name} nâng cấp Thành phố!`;
    checkVictory(next);
    return next;
  }

  function bankTrade(state, playerIdx, giveRes, getRes) {
    const next = cloneState(state);
    if (next.phase !== 'action' || next.turnPlayer !== playerIdx) return next;
    if (!RESOURCES.includes(giveRes) || !RESOURCES.includes(getRes) || giveRes === getRes) return next;
    const rate = getTradeRate(next, playerIdx);
    const p = next.players[playerIdx];
    if (p.res[giveRes] < rate) return next;
    p.res[giveRes] -= rate;
    p.res[getRes] += 1;
    next.lastMessage = `${p.name} đổi ${rate}${RES_INFO[giveRes].icon} lấy 1${RES_INFO[getRes].icon}.`;
    return next;
  }

  function buyDevCard(state, playerIdx) {
    const next = cloneState(state);
    if (next.phase !== 'action' || next.turnPlayer !== playerIdx) return next;
    const p = next.players[playerIdx];
    if (!canAfford(p.res, COSTS.dev) || next.devDeck.length === 0) return next;

    spendRes(p.res, COSTS.dev);
    const card = next.devDeck.shift();
    card.boughtTurn = next.turnNumber;
    p.devCards.push(card);
    next.lastMessage = card.type === 'vp'
      ? `${p.name} mua được thẻ +1 Điểm thắng!`
      : `${p.name} mua 1 thẻ Phát triển (${DEV_CARDS[card.type].label}).`;
    checkVictory(next);
    return next;
  }

  function playDevCard(state, playerIdx, cardId, params = {}) {
    const next = cloneState(state);
    if (next.turnPlayer !== playerIdx) return next;
    if (next.phase !== 'action' && next.phase !== 'roll') return next;
    if (next.devPlayedThisTurn) return next;

    const p = next.players[playerIdx];
    const idx = p.devCards.findIndex((c) => c.id === cardId);
    if (idx === -1) return next;
    const card = p.devCards[idx];
    if (card.type === 'vp' || card.boughtTurn >= next.turnNumber) return next;

    p.devCards.splice(idx, 1);
    next.devPlayedThisTurn = true;

    if (card.type === 'knight') {
      p.knightsPlayed += 1;
      updateAwards(next);
      next.returnPhase = next.phase;
      next.phase = 'robber';
      next.lastMessage = `${p.name} tung Hiệp sĩ! Chọn ô dời Kẻ Cướp.`;
      checkVictory(next);
    } else if (card.type === 'road_building') {
      next.roadBuildingLeft = Math.min(2, MAX_ROADS - p.roadsBuilt);
      next.lastMessage = `${p.name} dùng Mở đường (+${next.roadBuildingLeft} đường miễn phí).`;
    } else if (card.type === 'year_of_plenty') {
      const r1 = RESOURCES.includes(params.res1) ? params.res1 : 'wood';
      const r2 = RESOURCES.includes(params.res2) ? params.res2 : 'wheat';
      p.res[r1] += 1;
      p.res[r2] += 1;
      next.lastMessage = `${p.name} dùng Phong thu (+${RES_INFO[r1].icon}${RES_INFO[r2].icon}).`;
    } else if (card.type === 'monopoly') {
      const target = RESOURCES.includes(params.res) ? params.res : 'wheat';
      let gained = 0;
      for (const op of next.players) {
        if (op.idx === playerIdx) continue;
        gained += op.res[target];
        op.res[target] = 0;
      }
      p.res[target] += gained;
      next.lastMessage = `${p.name} Độc quyền ${RES_INFO[target].icon}, thu ${gained} lá!`;
    }
    return next;
  }

  function endTurn(state) {
    const next = cloneState(state);
    if (next.phase !== 'action') return next;
    if (checkVictory(next)) return next;

    next.roadBuildingLeft = 0;
    next.devPlayedThisTurn = false;
    next.turnPlayer = (next.turnPlayer + 1) % next.players.length;
    next.turnNumber += 1;
    next.phase = 'roll';
    next.lastMessage = `Lượt của ${next.players[next.turnPlayer].name} — Tung xúc xắc.`;
    return next;
  }

  function scoreVertex(state, vid, playerIdx) {
    let pips = 0;
    const seenRes = new Set();
    for (const hIdx of GEOM.vertexAdjHexes[vid]) {
      const h = state.hexes[hIdx];
      if (h.resource === 'desert') continue;
      pips += pipValue(h.number);
      seenRes.add(h.resource);
    }
    let score = pips * 10 + seenRes.size * 8;
    if (GEOM.portVertexIds.includes(vid)) score += 6;
    // Slight preference for rare brick/ore early
    if (playerIdx >= 0 && seenRes.has('wheat') && seenRes.has('ore')) score += 4;
    return score;
  }

  function getAiAction(state, playerIdx) {
    if (state.phase === 'over') return { type: 'none' };

    // Handle AI discard even if not turnPlayer
    if (state.phase === 'discard') {
      const slot = state.pendingDiscards.find((d) => d.playerIdx === playerIdx);
      if (!slot) return { type: 'none' };
      const p = state.players[playerIdx];
      const map = makeEmptyRes();
      const copy = { ...p.res };
      let left = slot.count;
      while (left > 0) {
        const bestRes = RESOURCES.slice().sort((a, b) => copy[b] - copy[a])[0];
        if (!bestRes || copy[bestRes] <= 0) break;
        copy[bestRes] -= 1;
        map[bestRes] += 1;
        left -= 1;
      }
      return { type: 'discard', discardMap: map };
    }

    if (state.turnPlayer !== playerIdx) return { type: 'none' };
    const p = state.players[playerIdx];

    if (state.phase === 'setup_settlement') {
      const valid = getSetupValidVertices(state);
      valid.sort((a, b) => scoreVertex(state, b, playerIdx) - scoreVertex(state, a, playerIdx));
      return { type: 'setup_settlement', vertexId: valid[0] };
    }

    if (state.phase === 'setup_road') {
      const valid = getSetupValidEdges(state, playerIdx);
      let bestEdge = valid[0];
      let bestScore = -1;
      for (const eid of valid) {
        const [a, b] = GEOM.edgeVertices[eid];
        const other = a === state.lastSetupVertex ? b : a;
        let sc = 0;
        for (const nv of GEOM.vertexAdjVertices[other]) {
          if (hasDistanceClearance(state, nv)) sc = Math.max(sc, scoreVertex(state, nv, playerIdx));
        }
        if (sc > bestScore) {
          bestScore = sc;
          bestEdge = eid;
        }
      }
      return { type: 'setup_road', edgeId: bestEdge };
    }

    if (state.phase === 'robber') {
      let bestHex = (state.robberHex + 1) % state.hexes.length;
      let bestScore = -999;
      let bestVictim = null;
      for (const h of state.hexes) {
        if (h.idx === state.robberHex) continue;
        let sc = h.resource === 'desert' ? -20 : pipValue(h.number) * 2;
        const victims = [];
        for (const vid of GEOM.hexes[h.idx].vertices) {
          const occ = state.vertices[vid];
          if (!occ) continue;
          if (occ.owner === playerIdx) sc -= 35;
          else {
            const mult = occ.type === 'city' ? 2 : 1;
            sc += (10 + computeVP(state, occ.owner) * 2) * mult;
            if (totalRes(state.players[occ.owner].res) > 0) victims.push(occ.owner);
          }
        }
        if (sc > bestScore) {
          bestScore = sc;
          bestHex = h.idx;
          victims.sort((a, b) => computeVP(state, b) - computeVP(state, a));
          bestVictim = victims[0] ?? null;
        }
      }
      return { type: 'robber', hexIdx: bestHex, victimIdx: bestVictim };
    }

    if (state.phase === 'roll') {
      // Play knight before roll if robber blocks our hex
      if (!state.devPlayedThisTurn) {
        const knight = p.devCards.find((c) => c.type === 'knight' && c.boughtTurn < state.turnNumber);
        const blocked = GEOM.hexes[state.robberHex].vertices.some((v) => state.vertices[v]?.owner === playerIdx);
        if (knight && blocked) {
          return { type: 'playDev', cardId: knight.id };
        }
      }
      return { type: 'roll' };
    }

    // Action phase
    if (state.roadBuildingLeft > 0) {
      const roads = getValidRoadEdges(state, playerIdx);
      if (roads.length > 0) return { type: 'road', edgeId: roads[0] };
    }

    const cities = getValidCityVertices(state, playerIdx);
    if (cities.length > 0) {
      cities.sort((a, b) => scoreVertex(state, b, playerIdx) - scoreVertex(state, a, playerIdx));
      return { type: 'city', vertexId: cities[0] };
    }

    const settlements = getValidSettlementVertices(state, playerIdx);
    if (settlements.length > 0) {
      settlements.sort((a, b) => scoreVertex(state, b, playerIdx) - scoreVertex(state, a, playerIdx));
      return { type: 'settlement', vertexId: settlements[0] };
    }

    // Build road if affordable and helpful
    if (canAfford(p.res, COSTS.road)) {
      const roads = getValidRoadEdges(state, playerIdx);
      if (roads.length > 0 && (p.roadsBuilt < 6 || state.longestRoadOwner !== playerIdx)) {
        return { type: 'road', edgeId: roads[0] };
      }
    }

    // Smart bank trade toward Settlement or City
    const rate = getTradeRate(state, playerIdx);
    const surplus = RESOURCES.filter((r) => p.res[r] >= rate);
    if (surplus.length > 0) {
      const goal = p.settlementsBuilt < 4 ? COSTS.settlement : COSTS.city;
      const missing = RESOURCES.filter((r) => (goal[r] || 0) > p.res[r]);
      if (missing.length === 1) {
        const giveRes = surplus.find((r) => p.res[r] - rate >= (goal[r] || 0));
        if (giveRes) return { type: 'trade', giveRes, getRes: missing[0] };
      }
    }

    // Buy dev card when able
    if (canAfford(p.res, COSTS.dev) && state.devDeck.length > 0) {
      return { type: 'buyDev' };
    }

    // Play unplayed utility dev cards
    if (!state.devPlayedThisTurn) {
      const playable = p.devCards.find((c) => c.type !== 'vp' && c.boughtTurn < state.turnNumber);
      if (playable) {
        if (playable.type === 'road_building' && p.roadsBuilt < MAX_ROADS) {
          return { type: 'playDev', cardId: playable.id };
        }
        if (playable.type === 'year_of_plenty') {
          return { type: 'playDev', cardId: playable.id, params: { res1: 'ore', res2: 'wheat' } };
        }
        if (playable.type === 'monopoly') {
          const bestTarget = RESOURCES.slice().sort((a, b) => {
            const sa = state.players.reduce((s, op) => s + (op.idx === playerIdx ? 0 : op.res[a]), 0);
            const sb = state.players.reduce((s, op) => s + (op.idx === playerIdx ? 0 : op.res[b]), 0);
            return sb - sa;
          })[0];
          return { type: 'playDev', cardId: playable.id, params: { res: bestTarget } };
        }
      }
    }

    return { type: 'end' };
  }

  function getStatus(state) {
    const rankings = state.players
      .map((p) => ({ idx: p.idx, name: p.name, color: p.color, vp: computeVP(state, p.idx), cards: totalRes(p.res) }))
      .sort((a, b) => b.vp - a.vp);
    const cur = state.players[state.turnPlayer];
    const gameOver = state.phase === 'over';
    return {
      gameOver,
      winnerIdx: state.winnerIdx,
      rankings,
      message: state.lastMessage || (cur ? `Lượt ${cur.name}` : '')
    };
  }

  return {
    RESOURCES,
    RES_INFO,
    COSTS,
    DEV_CARDS,
    GEOM,
    pipValue,
    totalRes,
    canAfford,
    createInitialState,
    cloneState,
    getSetupValidVertices,
    getSetupValidEdges,
    getValidRoadEdges,
    getValidSettlementVertices,
    getValidCityVertices,
    getTradeRate,
    getRobberVictims,
    placeSetupSettlement,
    placeSetupRoad,
    rollDice,
    discardResources,
    moveRobber,
    buildRoad,
    buildSettlement,
    upgradeCity,
    bankTrade,
    buyDevCard,
    playDevCard,
    computeLongestRoad,
    computeVP,
    endTurn,
    getAiAction,
    getStatus
  };
})();

export const catanGame = (() => {
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const PERSONA_IDS = ['scholar', 'heroine', 'detective', 'master', 'traveler', 'tea_master'];
  const HEX_R = 37; // Slight seam padding so wooden rims look sharp

  function esc(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function hexPointsStr(cx, cy, radius) {
    const pts = [];
    for (let i = 0; i < 6; i += 1) {
      const ang = ((60 * i - 30) * Math.PI) / 180;
      pts.push(`${(cx + radius * Math.cos(ang)).toFixed(1)},${(cy + radius * Math.sin(ang)).toFixed(1)}`);
    }
    return pts.join(' ');
  }

  function renderTerrainMotif(res, cx, cy) {
    const y = cy - 11;
    if (res === 'wood') {
      return `
        <g transform="translate(${cx},${y})" opacity="0.88">
          <polygon points="-11,8 -6,-5 -1,8" fill="#1F4D32"/>
          <polygon points="1,8 6,-6 11,8" fill="#255A3B"/>
          <polygon points="-5,9 0,-9 5,9" fill="#1B422B"/>
        </g>`;
    }
    if (res === 'brick') {
      return `
        <g transform="translate(${cx},${y})" fill="#8C2F1E" stroke="#E4A38D" stroke-width="0.7" opacity="0.86">
          <rect x="-11" y="-1" width="10" height="5" rx="1"/>
          <rect x="0" y="-1" width="10" height="5" rx="1"/>
          <rect x="-6" y="-7" width="12" height="5" rx="1"/>
        </g>`;
    }
    if (res === 'sheep') {
      return `
        <g transform="translate(${cx},${y})" opacity="0.92">
          <circle cx="-6" cy="2" r="4.5" fill="#F8F5EC"/>
          <circle cx="-2" cy="1" r="4" fill="#F8F5EC"/>
          <circle cx="5" cy="2" r="4" fill="#F8F5EC"/>
          <circle cx="8" cy="1" r="2.2" fill="#3B3128"/>
        </g>`;
    }
    if (res === 'wheat') {
      return `
        <g transform="translate(${cx},${y})" stroke="#9A6814" stroke-width="1.6" stroke-linecap="round" fill="#F8DF8A">
          <path d="M-6,7 L-8,-6 M0,7 L0,-8 M6,7 L8,-6"/>
          <ellipse cx="-8" cy="-4" rx="2" ry="3.5" stroke="none"/>
          <ellipse cx="0" cy="-6" rx="2.2" ry="3.8" stroke="none"/>
          <ellipse cx="8" cy="-4" rx="2" ry="3.5" stroke="none"/>
        </g>`;
    }
    if (res === 'ore') {
      return `
        <g transform="translate(${cx},${y})" opacity="0.9">
          <polygon points="-13,8 -5,-8 4,8" fill="#46515C"/>
          <polygon points="-2,8 6,-10 14,8" fill="#52606E"/>
          <polygon points="3,-3 6,-10 9,-3 6,-1" fill="#E8EEF3"/>
        </g>`;
    }
    // Desert dunes
    return `
      <g transform="translate(${cx},${y})" fill="none" stroke="#B4986B" stroke-width="1.8" stroke-linecap="round" opacity="0.8">
        <path d="M-12,5 Q-5,-2 2,5 Q8,10 13,4"/>
        <path d="M-7,10 Q0,5 7,10"/>
      </g>`;
  }

  function renderNumberDisc(num, cx, cy) {
    if (!num) return '';
    const isHot = num === 6 || num === 8;
    const pips = CatanEngine.pipValue(num);
    const dotSpan = (pips - 1) * 3.1;
    let dots = '';
    for (let i = 0; i < pips; i += 1) {
      dots += `<circle cx="${(cx - dotSpan / 2 + i * 3.1).toFixed(1)}" cy="${cy + 14.5}" r="1.15" fill="${isHot ? '#B53224' : '#3A3128'}"/>`;
    }
    return `
      <g>
        <circle cx="${cx}" cy="${cy + 9}" r="10.8" fill="#FBF5E8" stroke="${isHot ? '#B53224' : '#8D7656'}" stroke-width="1.3"/>
        <text x="${cx}" y="${cy + 11.4}" text-anchor="middle" font-size="11.2" font-weight="800" fill="${isHot ? '#B53224' : '#26201B'}" font-family="system-ui, sans-serif">${num}</text>
        ${dots}
      </g>`;
  }

  return {
    id: 'catan',
    name: 'Đảo Catan',
    subtitle: 'Khai phá lục giác, trao đổi tài nguyên',
    category: 'strategy',
    categories: ['strategy', 'family'],
    playersLabel: '1–4 người',
    durationLabel: '15–35 phút',
    accentColor: '#C47A2A',
    iconSvg: `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
      <circle cx="32" cy="32" r="27" fill="#2A6D7E" stroke="#8A6943" stroke-width="2.5"/>
      <polygon points="32,12 43,18 43,31 32,37 21,31 21,18" fill="#3B7A54" stroke="#FCF9F3" stroke-width="1.6"/>
      <polygon points="21,31 32,37 32,50 21,56 10,50 10,37" fill="#DFB348" stroke="#FCF9F3" stroke-width="1.6"/>
      <polygon points="43,31 54,37 54,50 43,56 32,50 32,37" fill="#C15B3E" stroke="#FCF9F3" stroke-width="1.6"/>
      <circle cx="32" cy="24.5" r="5" fill="#FCF9F3"/>
      <text x="32" y="27.5" text-anchor="middle" font-size="8" font-weight="800" fill="#B53224">6</text>
      <path d="M27 39l5-4 5 4v6H27v-6Z" fill="#B5422E" stroke="#FCF9F3" stroke-width="1.5" stroke-linejoin="round"/>
    </svg>`,
    rulesHtml: `
      <h3>Mục tiêu</h3>
      <p>Khai phá đảo lục giác, xây <strong>Làng</strong>, <strong>Đường</strong>, nâng cấp <strong>Thành phố</strong> và tích lũy thẻ phát triển để đạt <strong>8 hoặc 10 Điểm chiến thắng</strong> trước.</p>
      <h3>Giai đoạn mở màn</h3>
      <ul>
        <li>Mỗi người lần lượt đặt <strong>2 Làng + 2 Đường</strong> theo thứ tự đi rồi quay ngược lại. Làng thứ 2 cho tài nguyên khởi đầu từ các ô liền kề.</li>
        <li><strong>Quy tắc khoảng cách</strong>: không được đặt Làng ở đỉnh kề sát bất kỳ Làng/Thành phố nào khác.</li>
      </ul>
      <h3>Trong mỗi lượt</h3>
      <ul>
        <li><strong>Tung 2 xúc xắc</strong>: ô có số trùng (và không bị Kẻ Cướp đứng) sẽ phát <strong>1 tài nguyên/Làng</strong>, <strong>2/Thành phố</strong>.</li>
        <li>Ra số <strong>7</strong>: ai có <strong>&gt; 7 lá</strong> phải bỏ đi một nửa; người đang đi dời <strong>Kẻ Cướp</strong> để chặn ô và cướp 1 lá.</li>
        <li><strong>Chi phí xây dựng</strong>: Đường (1🪵 1🧱) · Làng (1🪵 1🧱 1🐑 1🌾) · Thành phố (3🪨 2🌾) · Thẻ PT (1🪨 1🐑 1🌾).</li>
        <li><strong>Đổi Ngân hàng</strong>: 4:1 (hoặc <strong>3:1</strong> nếu có Làng/Thành phố ở <strong>Cảng biển</strong>).</li>
        <li><strong>Đường dài nhất</strong> (≥5 đoạn) = <strong>+2 Đ</strong> · <strong>Quân đội lớn nhất</strong> (≥3 Hiệp sĩ) = <strong>+2 Đ</strong>.</li>
      </ul>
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
        defaultValue: '3',
        options: [
          { value: '2', label: '2' },
          { value: '3', label: '3' },
          { value: '4', label: '4' }
        ]
      },
      {
        key: 'targetVp',
        label: 'Điểm thắng',
        type: 'segmented',
        defaultValue: '8',
        options: [
          { value: '8', label: '8 điểm' },
          { value: '10', label: '10 điểm' }
        ]
      }
    ],

    mount(container, config, api, savedState) {
      let destroyed = false;
      const timers = new Set();
      let isRolling = false;
      let buildMode = null; // null | 'road' | 'settlement' | 'city'
      let modal = null; // null | 'trade' | 'dev' | 'discard' | 'robber_victim' | 'dev_yop' | 'dev_mono'
      let tradeGive = 'wood';
      let tradeGet = 'brick';
      let pendingCardId = null;
      let yopRes1 = 'wood';
      let yopRes2 = 'wheat';
      let monoRes = 'wheat';
      let robberPendingHex = null;
      let discardDraft = { wood: 0, brick: 0, sheep: 0, wheat: 0, ore: 0 };
      let gameOverSent = false;
      let cardSeq = 0;
      const handDragCleanups = [];
      const tablePile = api?.fx?.cardStack?.createPile?.({ maxVisible: 22, cardWidth: 42, cardHeight: 56 }) || null;

      function clearHandDrags() {
        while (handDragCleanups.length > 0) {
          const fn = handDragCleanups.pop();
          if (typeof fn === 'function') fn();
        }
      }

      const normConfig = {
        mode: config?.mode === 'pvp' ? 'pvp' : 'ai',
        playerCount: Math.min(4, Math.max(2, Number(config?.playerCount) || 3)),
        targetVp: Number(config?.targetVp) === 10 ? 10 : 8,
        humanName: api?.currentUser?.displayName ? api.currentUser.displayName.slice(0, 12) : 'Bạn'
      };

      function initState(saved) {
        if (saved && Array.isArray(saved.hexes) && saved.hexes.length === 19 && Array.isArray(saved.players)) {
          return CatanEngine.cloneState(saved);
        }
        return CatanEngine.createInitialState(normConfig);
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

      function getActingHumanIdx() {
        if (state.phase === 'over') return -1;
        if (state.phase === 'discard' && state.pendingDiscards.length > 0) {
          const d = state.pendingDiscards[0];
          return state.players[d.playerIdx]?.isHuman ? d.playerIdx : -1;
        }
        return state.players[state.turnPlayer]?.isHuman ? state.turnPlayer : -1;
      }

      // Root DOM
      const root = document.createElement('div');
      root.className = 'catan-root';

      const playersStrip = document.createElement('div');
      playersStrip.className = 'catan-players-strip';

      const mapWrap = document.createElement('div');
      mapWrap.className = 'catan-map-wrap';

      const svgEl = document.createElementNS(SVG_NS, 'svg');
      svgEl.setAttribute('class', 'catan-svg');
      svgEl.setAttribute('viewBox', '-208 -195 416 390');
      svgEl.setAttribute('preserveAspectRatio', 'xMidYMid meet');

      const stackSurface = document.createElement('div');
      stackSurface.className = 'catan-stack-surface cs3d-surface';
      stackSurface.setAttribute('aria-hidden', 'true');

      const diceChip = document.createElement('div');
      diceChip.className = 'catan-dice-chip';
      const modePill = document.createElement('div');
      modePill.className = 'catan-mode-pill';
      const freeBanner = document.createElement('div');
      freeBanner.className = 'catan-free-banner';
      const overlaySlot = document.createElement('div');

      mapWrap.appendChild(svgEl);
      mapWrap.appendChild(stackSurface);
      mapWrap.appendChild(diceChip);
      mapWrap.appendChild(modePill);
      mapWrap.appendChild(freeBanner);
      mapWrap.appendChild(overlaySlot);

      function pushTableCard(cardSpec, rawDrop) {
        if (!tablePile || !cardSpec) return;
        cardSeq += 1;
        const drop = rawDrop ? { ...rawDrop } : { seed: cardSeq * 17 + (state.turnNumber || 1) * 5 };
        tablePile.push({ id: cardSpec.id || `catan-${cardSeq}`, ...cardSpec }, drop);
        tablePile.renderInto?.(stackSurface);
      }

      function pushResCard(resKey, opts = {}) {
        const info = CatanEngine.RES_INFO[resKey];
        if (!info) return;
        pushTableCard({
          label: opts.label || info.label,
          sublabel: opts.sublabel || '',
          icon: info.icon,
          badge: opts.badge || '',
          color: info.color,
          bg: opts.bg || '#FFF7E6',
          kind: opts.kind || 'resource',
          ownerName: opts.ownerName || ''
        }, opts.rawDrop);
      }

      const handStrip = document.createElement('div');
      handStrip.className = 'catan-hand-strip';

      const actionsEl = document.createElement('div');
      actionsEl.className = 'catan-actions';

      root.appendChild(playersStrip);
      root.appendChild(mapWrap);
      root.appendChild(handStrip);
      root.appendChild(actionsEl);

      container.innerHTML = '';
      container.appendChild(root);

      function getFocusPlayerIdx() {
        if (state.config.mode === 'ai') return 0;
        if (state.phase === 'discard' && state.pendingDiscards.length > 0) return state.pendingDiscards[0].playerIdx;
        return state.turnPlayer;
      }

      function renderHud() {
        const st = CatanEngine.getStatus(state);
        const cur = state.players[state.turnPlayer];
        const leader = st.rankings.find((r) => r.idx !== state.turnPlayer) || st.rankings[0];
        api.updateHud({
          topPlayer: leader ? {
            name: leader.name,
            avatar: state.players[leader.idx]?.avatar || '?',
            color: leader.color,
            score: `${leader.vp}/${state.config.targetVp}`,
            active: leader.idx === state.turnPlayer,
            thinking: leader.idx === state.turnPlayer && !state.players[leader.idx].isHuman && state.phase !== 'over',
            capturedHtml: `${leader.cards} lá bài`
          } : null,
          bottomPlayer: cur ? {
            name: cur.name,
            avatar: cur.avatar,
            color: cur.color,
            score: `${CatanEngine.computeVP(state, cur.idx)}/${state.config.targetVp}`,
            active: state.phase !== 'over',
            thinking: !cur.isHuman && state.phase !== 'over',
            capturedHtml: `${CatanEngine.totalRes(cur.res)} lá · Cảng ${CatanEngine.getTradeRate(state, cur.idx)}:1`
          } : null,
          statusText: st.message,
          canUndo: false,
          canHint: getActingHumanIdx() >= 0,
          canFlip: false
        });

        api.fx?.updateTableSeats?.({
          playerCount: state.players.length,
          mySeatIndex: 0,
          seats: state.players.map((p, idx) => {
            const vp = CatanEngine.computeVP(state, p.idx);
            const resTotal = CatanEngine.totalRes(p.res);
            const badges = [];
            if (state.longestRoadOwner === p.idx) badges.push('🛤️');
            if (state.largestArmyOwner === p.idx) badges.push('⚔️');
            return {
              id: `p${p.idx}`,
              name: p.name,
              personaId: PERSONA_IDS[idx % PERSONA_IDS.length],
              color: p.color,
              active: p.idx === state.turnPlayer && state.phase !== 'over',
              alive: true,
              thinking: p.idx === state.turnPlayer && !p.isHuman && state.phase !== 'over',
              stash: `⭐ ${vp}Đ · 🪵${resTotal} TN`,
              badge: badges.join(' '),
              holdingCards: p.devCards.length > 0
            };
          })
        });
      }

      function renderPlayersStrip() {
        playersStrip.style.setProperty('--catan-pcount', String(state.players.length));
        playersStrip.innerHTML = state.players.map((p) => {
          const isAct = p.idx === state.turnPlayer && state.phase !== 'over';
          const vp = CatanEngine.computeVP(state, p.idx);
          const cards = CatanEngine.totalRes(p.res);
          const badges = [];
          if (state.longestRoadOwner === p.idx) badges.push('<span class="catan-badge">Đường</span>');
          if (state.largestArmyOwner === p.idx) badges.push('<span class="catan-badge">Quân</span>');
          return `
            <div class="catan-pchip${isAct ? ' is-active' : ''}" style="--catan-pcolor:${p.color}">
              <div class="catan-pchip-row">
                <span class="catan-pchip-name-wrap">
                  <span class="catan-pdot"></span>
                  <span class="catan-pname">${esc(p.name)}</span>
                </span>
                <span class="catan-pvp">${vp}Đ</span>
              </div>
              <div class="catan-pmeta">
                <span>🃏${cards}</span>
                <span>⚔${p.knightsPlayed}</span>
                ${badges.join('')}
              </div>
            </div>
          `;
        }).join('');
      }

      function renderMap() {
        const humanIdx = getActingHumanIdx();
        const isRobberTurn = humanIdx >= 0 && state.phase === 'robber' && modal !== 'robber_victim';

        let validVerts = [];
        let validEdges = [];
        if (humanIdx >= 0 && !modal) {
          if (state.phase === 'setup_settlement') validVerts = CatanEngine.getSetupValidVertices(state);
          else if (state.phase === 'setup_road') validEdges = CatanEngine.getSetupValidEdges(state, humanIdx);
          else if (state.phase === 'action') {
            if (state.roadBuildingLeft > 0) {
              validEdges = CatanEngine.getValidRoadEdges(state, humanIdx);
            } else if (buildMode === 'road') {
              validEdges = CatanEngine.getValidRoadEdges(state, humanIdx);
            } else if (buildMode === 'settlement') {
              validVerts = CatanEngine.getValidSettlementVertices(state, humanIdx);
            } else if (buildMode === 'city') {
              validVerts = CatanEngine.getValidCityVertices(state, humanIdx);
            }
          }
        }
        const validVertSet = new Set(validVerts);
        const validEdgeSet = new Set(validEdges);

        // Decorative ocean ripples + subtle compass rose
        let parts = [
          `<g opacity="0.12" fill="none" stroke="#FCF9F3" stroke-width="1.2">
            <circle cx="0" cy="0" r="176" stroke-dasharray="10 14"/>
            <circle cx="0" cy="0" r="192" stroke-dasharray="5 18"/>
          </g>`,
          `<g transform="translate(174,158)" opacity="0.45">
            <circle r="15" fill="none" stroke="#DFB054" stroke-width="1"/>
            <polygon points="0,-13 3,0 0,13 -3,0" fill="#DFB054"/>
            <polygon points="-13,0 0,-3 13,0 0,3" fill="#FCF9F3"/>
            <text y="-16" text-anchor="middle" font-size="7" font-weight="800" fill="#DFB054">B</text>
          </g>`
        ];

        // 1. Coastal ports (pier lines behind hex rim)
        for (const port of CatanEngine.GEOM.ports) {
          const v1 = CatanEngine.GEOM.vertices[port.v1];
          const v2 = CatanEngine.GEOM.vertices[port.v2];
          parts.push(`
            <g>
              <line x1="${v1.x}" y1="${v1.y}" x2="${port.bx}" y2="${port.by}" stroke="#8F6A40" stroke-width="2.6" stroke-dasharray="3 2"/>
              <line x1="${v2.x}" y1="${v2.y}" x2="${port.bx}" y2="${port.by}" stroke="#8F6A40" stroke-width="2.6" stroke-dasharray="3 2"/>
              <circle cx="${port.bx}" cy="${port.by}" r="11" fill="#FCF9F3" stroke="#8A6943" stroke-width="1.8"/>
              <text x="${port.bx}" y="${port.by + 3}" text-anchor="middle" font-size="7.6" font-weight="800" fill="#26201B">3:1</text>
            </g>
          `);
        }

        // 2. Hex tiles
        for (const h of state.hexes) {
          const g = CatanEngine.GEOM.hexes[h.idx];
          const info = CatanEngine.RES_INFO[h.resource];
          const canRob = isRobberTurn && h.idx !== state.robberHex;
          const terrainSvg = api?.fx?.models?.renderCatanTerrain3D?.(h.resource, g.x, g.y)
            || renderTerrainMotif(h.resource, g.x, g.y);
          parts.push(`
            <g class="${canRob ? 'catan-robber-target' : ''}" data-hex="${h.idx}">
              <polygon points="${hexPointsStr(g.x, g.y + 4.5, HEX_R)}" fill="${info.tileDark}" stroke="#1E1510" stroke-width="1.6" stroke-linejoin="round"/>
              <polygon class="catan-hex-top" points="${hexPointsStr(g.x, g.y, HEX_R)}" fill="${info.tileFill}" stroke="#E6D2AF" stroke-width="2.4" stroke-linejoin="round"/>
              <polygon points="${hexPointsStr(g.x, g.y, HEX_R - 3.5)}" fill="none" stroke="${info.tileDark}" stroke-width="1.2" opacity="0.5"/>
              ${terrainSvg}
              ${renderNumberDisc(h.number, g.x, g.y)}
            </g>
          `);
        }

        // 3. Built roads (3D beveled raised beams)
        for (const e of CatanEngine.GEOM.edges) {
          const owner = state.edges[e.id];
          if (owner === null || owner === undefined) continue;
          const v1 = CatanEngine.GEOM.vertices[e.v1];
          const v2 = CatanEngine.GEOM.vertices[e.v2];
          const col = state.players[owner].color;
          parts.push(`
            <g pointer-events="none">
              <line x1="${v1.x}" y1="${v1.y + 2.5}" x2="${v2.x}" y2="${v2.y + 2.5}" stroke="#1E1510" stroke-width="8.8" stroke-linecap="round"/>
              <line x1="${v1.x}" y1="${v1.y}" x2="${v2.x}" y2="${v2.y}" stroke="#FCF9F3" stroke-width="8.4" stroke-linecap="round"/>
              <line x1="${v1.x}" y1="${v1.y}" x2="${v2.x}" y2="${v2.y}" stroke="${col}" stroke-width="5.2" stroke-linecap="round"/>
            </g>
          `);
        }

        // 4. Valid road edge tap targets
        for (const eid of validEdgeSet) {
          const e = CatanEngine.GEOM.edges[eid];
          const v1 = CatanEngine.GEOM.vertices[e.v1];
          const v2 = CatanEngine.GEOM.vertices[e.v2];
          parts.push(`
            <g class="catan-valid-edge" data-edge="${eid}">
              <line class="catan-e-glow" x1="${v1.x}" y1="${v1.y}" x2="${v2.x}" y2="${v2.y}" stroke="#DFB054" stroke-width="7.5" stroke-linecap="round"/>
              <circle class="catan-e-glow" cx="${e.mx}" cy="${e.my}" r="5.5" fill="#FCF9F3" stroke="#B7832B" stroke-width="2"/>
              <circle cx="${e.mx}" cy="${e.my}" r="12" fill="transparent"/>
              <line x1="${v1.x}" y1="${v1.y}" x2="${v2.x}" y2="${v2.y}" stroke="transparent" stroke-width="20" stroke-linecap="round"/>
            </g>
          `);
        }

        // 5. Built settlements & cities
        for (let vid = 0; vid < CatanEngine.GEOM.vertices.length; vid += 1) {
          const occ = state.vertices[vid];
          if (!occ) continue;
          const v = CatanEngine.GEOM.vertices[vid];
          const col = state.players[occ.owner].color;
          const isCityUp = validVertSet.has(vid);
          if (occ.type === 'settlement') {
            const setSvg = api?.fx?.models?.renderCatanSettlement3D?.(v.x, v.y, col)
              || `<path d="M${v.x - 7},${v.y + 6} L${v.x - 7},${v.y - 1} L${v.x},${v.y - 8} L${v.x + 7},${v.y - 1} L${v.x + 7},${v.y + 6} Z" fill="${col}" stroke="#FCF9F3" stroke-width="1.8" stroke-linejoin="round"/>`;
            parts.push(`
              <g class="${isCityUp ? 'catan-valid-vertex' : ''}" data-vertex="${vid}">
                ${isCityUp ? `<circle class="catan-v-ring" cx="${v.x}" cy="${v.y}" r="13" fill="rgba(223,176,84,0.35)" stroke="#DFB054" stroke-width="2.2"/>` : ''}
                ${setSvg}
                ${isCityUp ? `<circle cx="${v.x}" cy="${v.y}" r="16" fill="transparent"/>` : ''}
              </g>
            `);
          } else {
            const citySvg = api?.fx?.models?.renderCatanCity3D?.(v.x, v.y, col)
              || `<path d="M${v.x - 9.5},${v.y + 7} L${v.x - 9.5},${v.y - 2} L${v.x - 3},${v.y - 2} L${v.x - 3},${v.y - 9} L${v.x + 3.5},${v.y - 12} L${v.x + 9.5},${v.y - 8} L${v.x + 9.5},${v.y + 7} Z" fill="${col}" stroke="#FCF9F3" stroke-width="1.9" stroke-linejoin="round"/><circle cx="${v.x + 3.5}" cy="${v.y - 4}" r="1.6" fill="#DFB054"/>`;
            parts.push(`
              <g pointer-events="none">
                ${citySvg}
              </g>
            `);
          }
        }

        // 6. Valid empty vertex tap targets
        for (const vid of validVertSet) {
          if (state.vertices[vid] !== null) continue; // Cities handled above
          const v = CatanEngine.GEOM.vertices[vid];
          parts.push(`
            <g class="catan-valid-vertex" data-vertex="${vid}">
              <circle class="catan-v-ring" cx="${v.x}" cy="${v.y}" r="8.5" fill="rgba(252,249,243,0.88)" stroke="#B7832B" stroke-width="2.2"/>
              <circle cx="${v.x}" cy="${v.y}" r="16" fill="transparent"/>
            </g>
          `);
        }

        // 7. Robber pawn
        const rg = CatanEngine.GEOM.hexes[state.robberHex];
        if (rg) {
          const robberSvg = api?.fx?.models?.renderCatanRobber3D?.(rg.x + 15, rg.y - 2)
            || `<g transform="translate(${rg.x + 15},${rg.y - 2})">
              <ellipse cx="0" cy="8" rx="6.5" ry="3" fill="rgba(0,0,0,0.35)"/>
              <path d="M-5.5,7 L-4,-3 C-4,-6 4,-6 4,-3 L5.5,7 Z" fill="#2A231E" stroke="#DFB054" stroke-width="1.3"/>
              <circle cx="0" cy="-7.5" r="4.2" fill="#2A231E" stroke="#DFB054" stroke-width="1.3"/>
            </g>`;
          parts.push(`<g pointer-events="none">${robberSvg}</g>`);
        }

        svgEl.innerHTML = parts.join('');

        // Floating chips
        const d = state.lastDice || { d1: 1, d2: 1, sum: 2 };
        diceChip.className = `catan-dice-chip${isRolling ? ' is-rolling' : ''}`;
        diceChip.innerHTML = `<span class="catan-die-mini">${d.d1}</span><span class="catan-die-mini">${d.d2}</span><span>=${d.sum}</span>`;

        const pillText = state.phase === 'setup_settlement'
          ? 'Đặt Làng'
          : state.phase === 'setup_road'
            ? 'Đặt Đường'
            : state.phase === 'robber'
              ? 'Chọn ô cướp'
              : state.phase === 'discard'
                ? 'Bỏ bớt bài'
                : buildMode === 'road'
                  ? 'Chọn cạnh Đường'
                  : buildMode === 'settlement'
                    ? 'Chọn đỉnh Làng'
                    : buildMode === 'city'
                      ? 'Chọn Làng nâng cấp'
                      : `Đích ${state.config.targetVp}Đ`;
        modePill.textContent = pillText;

        if (state.roadBuildingLeft > 0) {
          freeBanner.hidden = false;
          freeBanner.textContent = `Mở đường miễn phí: còn ${state.roadBuildingLeft} đoạn`;
        } else {
          freeBanner.hidden = true;
        }
      }

      function renderHandStrip() {
        clearHandDrags();
        const focusIdx = getFocusPlayerIdx();
        const p = state.players[focusIdx] || state.players[0];
        const canDragApi = Boolean(api?.fx?.cardStack?.attachDraggableCard);
        handStrip.innerHTML = CatanEngine.RESOURCES.map((r) => {
          const info = CatanEngine.RES_INFO[r];
          const cnt = p.res[r] || 0;
          const layers = cnt > 1 ? Math.min(4, cnt) : (cnt === 1 ? 1 : 0);
          return `
            <div class="catan-res-pill${cnt === 0 ? ' is-zero' : ''}${cnt > 0 && canDragApi ? ' is-draggable' : ''}" data-res="${r}" data-layers="${layers}" style="--res-color:${info.color}; --res-layers:${layers}" title="${info.label}${cnt > 0 ? ' — kéo lên đảo để quăng' : ''}">
              <span class="catan-res-icon">${info.icon}</span>
              <span>${cnt}</span>
            </div>
          `;
        }).join('') + `<div class="catan-dev-count" title="Thẻ phát triển">📜${p.devCards.length}</div>`;

        if (canDragApi) {
          for (const r of CatanEngine.RESOURCES) {
            const cnt = p.res[r] || 0;
            if (cnt <= 0) continue;
            const info = CatanEngine.RES_INFO[r];
            const pillEl = handStrip.querySelector(`.catan-res-pill[data-res="${r}"]`);
            if (!pillEl) continue;
            const detach = api.fx.cardStack.attachDraggableCard(pillEl, {
              getDropZoneEl: () => mapWrap,
              canDrag: () => !destroyed && (state.players[getFocusPlayerIdx()]?.res[r] || 0) > 0,
              cardSpec: {
                label: info.label,
                icon: info.icon,
                color: info.color,
                bg: '#FFF7E6',
                kind: 'resource',
                ownerName: p.name
              },
              onDrop: (drop) => {
                if (destroyed) return;
                const fIdx = getFocusPlayerIdx();
                const curP = state.players[fIdx] || p;
                pushResCard(r, {
                  sublabel: state.phase === 'discard' ? 'Bỏ bài' : 'Đã quăng',
                  ownerName: curP.name,
                  rawDrop: drop
                });
                api.playSound('flip');
                const actingIdx = getActingHumanIdx();
                if (state.phase === 'discard' && actingIdx === fIdx) {
                  const req = state.pendingDiscards[0]?.count || 0;
                  if (CatanEngine.totalRes(discardDraft) < req && discardDraft[r] < (curP.res[r] || 0)) {
                    discardDraft[r] += 1;
                    renderOverlay();
                  }
                } else if (state.phase === 'action' && actingIdx === fIdx) {
                  const rate = CatanEngine.getTradeRate(state, fIdx);
                  if ((curP.res[r] || 0) >= rate) {
                    api.showToast(`Đã quăng ${info.label} lên bàn · Đủ ${rate}:1 để bấm Đổi!`);
                  }
                }
              }
            });
            if (typeof detach === 'function') handDragCleanups.push(detach);
          }
        }
      }

      function renderActions() {
        const humanIdx = getActingHumanIdx();
        if (state.phase === 'over') {
          actionsEl.innerHTML = '<button type="button" class="catan-btn catan-btn-jade" data-act="restart">Chơi lại</button>';
          return;
        }
        if (humanIdx < 0) {
          const name = state.phase === 'discard' && state.pendingDiscards.length > 0
            ? state.players[state.pendingDiscards[0].playerIdx].name
            : state.players[state.turnPlayer].name;
          actionsEl.innerHTML = `<button type="button" class="catan-btn" disabled>${esc(name)} đang suy nghĩ...</button>`;
          return;
        }
        if (state.phase === 'setup_settlement') {
          actionsEl.innerHTML = '<button type="button" class="catan-btn" disabled>Chạm đỉnh sáng để đặt Làng</button>';
          return;
        }
        if (state.phase === 'setup_road') {
          actionsEl.innerHTML = '<button type="button" class="catan-btn" disabled>Chạm cạnh sáng để đặt Đường</button>';
          return;
        }
        if (state.phase === 'robber') {
          actionsEl.innerHTML = '<button type="button" class="catan-btn" disabled>Chạm ô đất để dời Kẻ Cướp</button>';
          return;
        }
        if (state.phase === 'discard') {
          actionsEl.innerHTML = '<button type="button" class="catan-btn catan-btn-primary" data-act="open-discard">Chọn bài bỏ</button>';
          return;
        }
        if (state.phase === 'roll') {
          const p = state.players[humanIdx];
          const hasPlayableKnight = !state.devPlayedThisTurn && p.devCards.some((c) => c.type === 'knight' && c.boughtTurn < state.turnNumber);
          actionsEl.innerHTML = `
            <button type="button" class="catan-btn catan-btn-primary" data-act="roll"${isRolling ? ' disabled' : ''}>🎲 Tung xúc xắc</button>
            ${hasPlayableKnight ? '<button type="button" class="catan-btn catan-btn-brass" data-act="open-dev">⚔ Hiệp sĩ</button>' : ''}
          `;
          return;
        }

        // Action phase
        const p = state.players[humanIdx];
        const canRoad = CatanEngine.getValidRoadEdges(state, humanIdx).length > 0;
        const canSet = CatanEngine.getValidSettlementVertices(state, humanIdx).length > 0;
        const canCity = CatanEngine.getValidCityVertices(state, humanIdx).length > 0;
        const rate = CatanEngine.getTradeRate(state, humanIdx);
        const canTrade = CatanEngine.RESOURCES.some((r) => p.res[r] >= rate);
        const hasDevAction = (CatanEngine.canAfford(p.res, CatanEngine.COSTS.dev) && state.devDeck.length > 0) ||
          (!state.devPlayedThisTurn && p.devCards.some((c) => c.type !== 'vp' && c.boughtTurn < state.turnNumber));

        actionsEl.innerHTML = `
          <button type="button" class="catan-btn${buildMode === 'road' ? ' is-armed' : (canRoad ? ' is-ready' : '')}" data-act="mode-road"${canRoad ? '' : ' disabled'}>Đường</button>
          <button type="button" class="catan-btn${buildMode === 'settlement' ? ' is-armed' : (canSet ? ' is-ready' : '')}" data-act="mode-settlement"${canSet ? '' : ' disabled'}>Làng</button>
          <button type="button" class="catan-btn${buildMode === 'city' ? ' is-armed' : (canCity ? ' is-ready' : '')}" data-act="mode-city"${canCity ? '' : ' disabled'}>Thành</button>
          <button type="button" class="catan-btn${canTrade ? ' is-ready' : ''}" data-act="open-trade"${canTrade ? '' : ' disabled'}>Đổi</button>
          <button type="button" class="catan-btn${hasDevAction ? ' is-ready' : ''}" data-act="open-dev">Thẻ</button>
          <button type="button" class="catan-btn catan-btn-primary" data-act="end">Xong</button>
        `;
      }

      function renderOverlay() {
        const humanIdx = getActingHumanIdx();
        if (!modal || humanIdx < 0) {
          overlaySlot.innerHTML = '';
          return;
        }
        const p = state.players[humanIdx];

        if (modal === 'trade') {
          const rate = CatanEngine.getTradeRate(state, humanIdx);
          if (p.res[tradeGive] < rate) {
            const avail = CatanEngine.RESOURCES.find((r) => p.res[r] >= rate);
            if (avail) tradeGive = avail;
          }
          if (tradeGet === tradeGive) {
            tradeGet = CatanEngine.RESOURCES.find((r) => r !== tradeGive) || 'wood';
          }
          const ok = p.res[tradeGive] >= rate && tradeGive !== tradeGet;
          overlaySlot.innerHTML = `
            <div class="catan-overlay" data-act="close-modal-bg">
              <div class="catan-modal">
                <div class="catan-modal-head">
                  <span class="catan-modal-title">Đổi Ngân hàng (${rate}:1)</span>
                  <button type="button" class="catan-modal-close" data-act="close-modal">×</button>
                </div>
                <p class="catan-modal-sub">Chọn <strong>${rate} lá</strong> đưa đi:</p>
                <div class="catan-picker-row">
                  ${CatanEngine.RESOURCES.map((r) => {
                    const info = CatanEngine.RES_INFO[r];
                    const en = p.res[r] >= rate;
                    return `<button type="button" class="catan-pick-btn${tradeGive === r ? ' is-selected' : ''}" data-act="trade-give" data-res="${r}"${en ? '' : ' disabled'}><span>${info.icon}</span><span>${p.res[r]}</span></button>`;
                  }).join('')}
                </div>
                <p class="catan-modal-sub">Chọn <strong>1 lá</strong> nhận về:</p>
                <div class="catan-picker-row">
                  ${CatanEngine.RESOURCES.map((r) => {
                    const info = CatanEngine.RES_INFO[r];
                    return `<button type="button" class="catan-pick-btn${tradeGet === r ? ' is-selected' : ''}" data-act="trade-get" data-res="${r}"${r === tradeGive ? ' disabled' : ''}><span>${info.icon}</span><span>${info.label}</span></button>`;
                  }).join('')}
                </div>
                <div class="catan-modal-footer">
                  <button type="button" class="catan-btn" data-act="close-modal">Hủy</button>
                  <button type="button" class="catan-btn catan-btn-jade" data-act="confirm-trade"${ok ? '' : ' disabled'}>Đổi ngay</button>
                </div>
              </div>
            </div>
          `;
          return;
        }

        if (modal === 'dev') {
          const canBuy = state.phase === 'action' && CatanEngine.canAfford(p.res, CatanEngine.COSTS.dev) && state.devDeck.length > 0;
          const items = p.devCards.map((c) => {
            const info = CatanEngine.DEV_CARDS[c.type];
            const usable = c.type !== 'vp' && !state.devPlayedThisTurn && c.boughtTurn < state.turnNumber &&
              (state.phase === 'action' || (state.phase === 'roll' && c.type === 'knight'));
            return `
              <div class="catan-dev-item">
                <div><strong>${esc(info.label)}</strong><small>${esc(info.desc)}</small></div>
                ${c.type === 'vp'
                  ? '<span class="catan-badge">+1Đ</span>'
                  : `<button type="button" class="catan-btn catan-btn-brass" style="flex:0 0 auto;padding:5px 9px;min-height:30px;" data-act="use-dev" data-cid="${c.id}"${usable ? '' : ' disabled'}>${c.boughtTurn >= state.turnNumber ? 'Chờ lượt sau' : 'Dùng'}</button>`}
              </div>
            `;
          }).join('');
          overlaySlot.innerHTML = `
            <div class="catan-overlay" data-act="close-modal-bg">
              <div class="catan-modal">
                <div class="catan-modal-head">
                  <span class="catan-modal-title">Thẻ Phát triển (${state.devDeck.length} còn)</span>
                  <button type="button" class="catan-modal-close" data-act="close-modal">×</button>
                </div>
                <div class="catan-cost-row">Mua: 1🪨 1🐑 1🌾</div>
                <button type="button" class="catan-btn catan-btn-jade" style="flex:none;width:100%;" data-act="buy-dev"${canBuy ? '' : ' disabled'}>Mua 1 thẻ mới</button>
                <div class="catan-dev-list">${items || '<p class="catan-modal-sub" style="text-align:center;">Chưa có thẻ nào.</p>'}</div>
                <div class="catan-cost-row">Đường: 1🪵1🧱 · Làng: 1🪵1🧱1🐑1🌾 · Thành: 3🪨2🌾</div>
              </div>
            </div>
          `;
          return;
        }

        if (modal === 'dev_yop') {
          overlaySlot.innerHTML = `
            <div class="catan-overlay">
              <div class="catan-modal">
                <div class="catan-modal-head">
                  <span class="catan-modal-title">Phong thu — Chọn 2 tài nguyên</span>
                  <button type="button" class="catan-modal-close" data-act="close-modal">×</button>
                </div>
                <div class="catan-picker-row">
                  ${CatanEngine.RESOURCES.map((r) => `<button type="button" class="catan-pick-btn${yopRes1 === r ? ' is-selected' : ''}" data-act="yop1" data-res="${r}"><span>${CatanEngine.RES_INFO[r].icon}</span><span>${CatanEngine.RES_INFO[r].label}</span></button>`).join('')}
                </div>
                <div class="catan-picker-row">
                  ${CatanEngine.RESOURCES.map((r) => `<button type="button" class="catan-pick-btn${yopRes2 === r ? ' is-selected' : ''}" data-act="yop2" data-res="${r}"><span>${CatanEngine.RES_INFO[r].icon}</span><span>${CatanEngine.RES_INFO[r].label}</span></button>`).join('')}
                </div>
                <div class="catan-modal-footer">
                  <button type="button" class="catan-btn" data-act="close-modal">Hủy</button>
                  <button type="button" class="catan-btn catan-btn-jade" data-act="confirm-yop">Nhận</button>
                </div>
              </div>
            </div>
          `;
          return;
        }

        if (modal === 'dev_mono') {
          overlaySlot.innerHTML = `
            <div class="catan-overlay">
              <div class="catan-modal">
                <div class="catan-modal-head">
                  <span class="catan-modal-title">Độc quyền — Chọn 1 loại</span>
                  <button type="button" class="catan-modal-close" data-act="close-modal">×</button>
                </div>
                <div class="catan-picker-row">
                  ${CatanEngine.RESOURCES.map((r) => `<button type="button" class="catan-pick-btn${monoRes === r ? ' is-selected' : ''}" data-act="mono-pick" data-res="${r}"><span>${CatanEngine.RES_INFO[r].icon}</span><span>${CatanEngine.RES_INFO[r].label}</span></button>`).join('')}
                </div>
                <div class="catan-modal-footer">
                  <button type="button" class="catan-btn" data-act="close-modal">Hủy</button>
                  <button type="button" class="catan-btn catan-btn-primary" data-act="confirm-mono">Thu hết</button>
                </div>
              </div>
            </div>
          `;
          return;
        }

        if (modal === 'discard' && state.phase === 'discard' && state.pendingDiscards.length > 0) {
          const req = state.pendingDiscards[0].count;
          const curSum = CatanEngine.totalRes(discardDraft);
          overlaySlot.innerHTML = `
            <div class="catan-overlay">
              <div class="catan-modal">
                <div class="catan-modal-head">
                  <span class="catan-modal-title">${esc(p.name)}: bỏ ${curSum}/${req} lá</span>
                </div>
                <div class="catan-discard-list">
                  ${CatanEngine.RESOURCES.map((r) => {
                    const info = CatanEngine.RES_INFO[r];
                    return `
                      <div class="catan-discard-row">
                        <span>${info.icon} ${info.label} (có ${p.res[r]})</span>
                        <div class="catan-step-grp">
                          <button type="button" class="catan-step-btn" data-act="disc-dec" data-res="${r}">−</button>
                          <span>${discardDraft[r]}</span>
                          <button type="button" class="catan-step-btn" data-act="disc-inc" data-res="${r}">+</button>
                        </div>
                      </div>
                    `;
                  }).join('')}
                </div>
                <div class="catan-modal-footer">
                  <button type="button" class="catan-btn" data-act="disc-auto">Chọn nhanh</button>
                  <button type="button" class="catan-btn catan-btn-primary" data-act="confirm-discard"${curSum === req ? '' : ' disabled'}>Xác nhận</button>
                </div>
              </div>
            </div>
          `;
          return;
        }

        if (modal === 'robber_victim' && robberPendingHex !== null) {
          const victims = CatanEngine.getRobberVictims(state, robberPendingHex, state.turnPlayer);
          overlaySlot.innerHTML = `
            <div class="catan-overlay">
              <div class="catan-modal">
                <div class="catan-modal-head">
                  <span class="catan-modal-title">Chọn đối thủ để cướp 1 lá</span>
                </div>
                <div class="catan-victim-list">
                  ${victims.map((vi) => {
                    const vp = state.players[vi];
                    return `<button type="button" class="catan-btn" style="flex:none;border-color:${vp.color};" data-act="pick-victim" data-vidx="${vi}">${esc(vp.name)} (${CatanEngine.totalRes(vp.res)} lá)</button>`;
                  }).join('')}
                </div>
              </div>
            </div>
          `;
          return;
        }

        overlaySlot.innerHTML = '';
      }

      function renderAll() {
        // Automatically open discard sheet for active human
        if (state.phase === 'discard' && getActingHumanIdx() >= 0 && modal !== 'discard') {
          discardDraft = { wood: 0, brick: 0, sheep: 0, wheat: 0, ore: 0 };
          modal = 'discard';
        }
        renderPlayersStrip();
        renderMap();
        renderHandStrip();
        renderActions();
        renderOverlay();
        renderHud();
      }

      function maybeFinishGame() {
        if (state.phase !== 'over' || gameOverSent) return;
        gameOverSent = true;
        persist();
        api.playSound('win');
        const st = CatanEngine.getStatus(state);
        const winner = state.players[st.winnerIdx];
        const result = state.config.mode === 'ai'
          ? (st.winnerIdx === 0 ? 'win' : 'loss')
          : 'win';
        api.onGameOver({
          result,
          title: state.config.mode === 'ai'
            ? (result === 'win' ? 'Bạn chinh phục Đảo Catan!' : `${winner.name} chiến thắng!`)
            : `${winner.name} chiến thắng!`,
          subtitle: `Đạt ${CatanEngine.computeVP(state, winner.idx)}/${state.config.targetVp} điểm chiến thắng`,
          summary: st.rankings.map((r, i) => `${i + 1}. ${r.name}: ${r.vp}Đ`).join(' · ')
        });
      }

      function checkAiSchedule() {
        if (destroyed || state.phase === 'over' || isRolling) return;
        const actingHuman = getActingHumanIdx();
        if (actingHuman < 0) {
          schedule(runAiStep, 460);
        }
      }

      function emitDevCardFx(pIdx, cardType) {
        const info = CatanEngine.DEV_CARDS[cardType];
        if (!info) return;
        const iconMap = {
          knight: '⚔️',
          road_building: '🛣️',
          year_of_plenty: '🌾',
          monopoly: '👑',
          vp: '⭐'
        };
        const ownerName = state.players[pIdx]?.name || '';
        pushTableCard({
          label: info.label,
          sublabel: ownerName,
          icon: iconMap[cardType] || '📜',
          color: '#B7832B',
          bg: '#FFF6D6',
          kind: 'dev',
          ownerName
        });
        api.fx?.throwCard?.(
          { label: info.label, icon: '📜', color: '#B7832B' },
          { from: pIdx === 0 ? 'me' : pIdx, action: 'play' }
        );
      }

      function pushBuildCards(kind, player, wasFree = false) {
        const ownerName = player?.name || '';
        if (kind === 'road') {
          if (wasFree) {
            pushTableCard({ label: 'Mở đường', sublabel: ownerName, icon: '🛣️', color: player?.color || '#B7832B', bg: '#FFF6D6', kind: 'dev', ownerName });
          } else {
            pushResCard('wood', { sublabel: 'Đường', ownerName });
            pushResCard('brick', { sublabel: 'Đường', ownerName });
          }
        } else if (kind === 'settlement') {
          pushTableCard({
            label: 'Làng mới',
            sublabel: '🪵🧱🐑🌾',
            icon: '🏠',
            color: player?.color || '#1F9D55',
            bg: '#FFF7E6',
            kind: 'build',
            ownerName
          });
          pushResCard('wood', { sublabel: 'Làng', ownerName });
        } else if (kind === 'city') {
          pushResCard('ore', { sublabel: 'Thành phố', badge: '×3', ownerName });
          pushResCard('wheat', { sublabel: 'Thành phố', badge: '×2', ownerName });
        }
      }

      function pushDiscardCards(discardMap, player) {
        const ownerName = player?.name || '';
        for (const r of CatanEngine.RESOURCES) {
          const n = Math.max(0, Math.floor(Number(discardMap?.[r]) || 0));
          if (n > 0) {
            pushResCard(r, { sublabel: 'Bỏ bài', badge: `-${n}`, ownerName });
          }
        }
      }

      function performRoll() {
        if (isRolling || state.phase !== 'roll') return;
        isRolling = true;
        const d1 = 1 + Math.floor(Math.random() * 6);
        const d2 = 1 + Math.floor(Math.random() * 6);
        const rolls = [(d1 - 1 + 0.5) / 6, (d2 - 1 + 0.5) / 6];
        let rIdx = 0;
        api.fx?.rollDice?.([d1, d2], { theme: 'brass', fromSeatIndex: state.turnPlayer });
        api.playSound('diceRoll');
        api.vibrate(14);
        renderMap();
        renderActions();

        schedule(() => {
          state = CatanEngine.rollDice(state, () => rolls[rIdx++] ?? Math.random());
          isRolling = false;
          if (state.lastDice.sum === 7) api.playSound('check');
          else api.playSound('woodTap');
          persist();
          renderAll();
          checkAiSchedule();
        }, 380);
      }

      function runAiStep() {
        if (destroyed || state.phase === 'over' || isRolling) return;
        let actorIdx = state.turnPlayer;
        if (state.phase === 'discard' && state.pendingDiscards.length > 0) {
          actorIdx = state.pendingDiscards[0].playerIdx;
        }
        if (state.players[actorIdx]?.isHuman) return;

        const actor = state.players[actorIdx];
        const act = CatanEngine.getAiAction(state, actorIdx);
        if (act.type === 'discard') {
          const prevDiscLen = state.pendingDiscards.length;
          state = CatanEngine.discardResources(state, actorIdx, act.discardMap);
          if (state.pendingDiscards.length < prevDiscLen) {
            pushDiscardCards(act.discardMap, actor);
          }
          api.playSound('flip');
        } else if (act.type === 'setup_settlement') {
          state = CatanEngine.placeSetupSettlement(state, actorIdx, act.vertexId);
          api.playSound('woodTap');
        } else if (act.type === 'setup_road') {
          state = CatanEngine.placeSetupRoad(state, actorIdx, act.edgeId);
          api.playSound('woodTap');
        } else if (act.type === 'roll') {
          performRoll();
          return;
        } else if (act.type === 'robber') {
          state = CatanEngine.moveRobber(state, act.hexIdx, act.victimIdx);
          api.playSound('capture');
        } else if (act.type === 'road') {
          const prevEdge = state.edges[act.edgeId];
          const wasFree = state.roadBuildingLeft > 0;
          state = CatanEngine.buildRoad(state, actorIdx, act.edgeId);
          if (prevEdge === null && state.edges[act.edgeId] === actorIdx) {
            pushBuildCards('road', actor, wasFree);
          }
          api.playSound('woodTap');
        } else if (act.type === 'settlement') {
          const prevV = state.vertices[act.vertexId];
          state = CatanEngine.buildSettlement(state, actorIdx, act.vertexId);
          if (!prevV && state.vertices[act.vertexId]?.owner === actorIdx) {
            pushBuildCards('settlement', actor);
          }
          api.playSound('capture');
        } else if (act.type === 'city') {
          const prevType = state.vertices[act.vertexId]?.type;
          state = CatanEngine.upgradeCity(state, actorIdx, act.vertexId);
          if (prevType !== 'city' && state.vertices[act.vertexId]?.type === 'city') {
            pushBuildCards('city', actor);
          }
          api.playSound('capture');
        } else if (act.type === 'trade') {
          const prevGive = state.players[actorIdx].res[act.giveRes] || 0;
          const rate = CatanEngine.getTradeRate(state, actorIdx);
          state = CatanEngine.bankTrade(state, actorIdx, act.giveRes, act.getRes);
          if ((state.players[actorIdx].res[act.giveRes] || 0) < prevGive) {
            pushResCard(act.giveRes, { sublabel: 'Đổi NH', badge: `×${rate}`, ownerName: actor?.name || '' });
          }
          api.playSound('flip');
        } else if (act.type === 'buyDev') {
          const prevDeck = state.devDeck.length;
          state = CatanEngine.buyDevCard(state, actorIdx);
          if (state.devDeck.length < prevDeck) {
            pushTableCard({ label: 'Thẻ PT', sublabel: actor?.name || '', icon: '📜', color: '#B7832B', bg: '#FFF6D6', kind: 'dev', ownerName: actor?.name || '' });
          }
          api.playSound('flip');
        } else if (act.type === 'playDev') {
          const playedCard = state.players[actorIdx]?.devCards.find((c) => c.id === act.cardId);
          state = CatanEngine.playDevCard(state, actorIdx, act.cardId, act.params);
          if (playedCard && !state.players[actorIdx]?.devCards.some((c) => c.id === act.cardId)) {
            emitDevCardFx(actorIdx, playedCard.type);
          }
          api.playSound('check');
        } else if (act.type === 'end') {
          state = CatanEngine.endTurn(state);
          api.playSound('woodTap');
        } else {
          return;
        }

        persist();
        renderAll();
        if (state.phase === 'over') maybeFinishGame();
        else checkAiSchedule();
      }

      function onSvgClick(e) {
        const humanIdx = getActingHumanIdx();
        if (humanIdx < 0 || isRolling || modal) return;

        const actor = state.players[humanIdx];
        const vEl = e.target.closest?.('[data-vertex]');
        if (vEl) {
          const vid = Number(vEl.dataset.vertex);
          if (state.phase === 'setup_settlement') {
            state = CatanEngine.placeSetupSettlement(state, humanIdx, vid);
            api.playSound('woodTap');
          } else if (state.phase === 'action' && buildMode === 'settlement') {
            const prevV = state.vertices[vid];
            state = CatanEngine.buildSettlement(state, humanIdx, vid);
            if (!prevV && state.vertices[vid]?.owner === humanIdx) {
              pushBuildCards('settlement', actor);
            }
            buildMode = null;
            api.playSound('capture');
          } else if (state.phase === 'action' && buildMode === 'city') {
            const prevType = state.vertices[vid]?.type;
            state = CatanEngine.upgradeCity(state, humanIdx, vid);
            if (prevType !== 'city' && state.vertices[vid]?.type === 'city') {
              pushBuildCards('city', actor);
            }
            buildMode = null;
            api.playSound('capture');
          } else {
            return;
          }
          persist();
          renderAll();
          if (state.phase === 'over') maybeFinishGame();
          else checkAiSchedule();
          return;
        }

        const eEl = e.target.closest?.('[data-edge]');
        if (eEl) {
          const eid = Number(eEl.dataset.edge);
          if (state.phase === 'setup_road') {
            state = CatanEngine.placeSetupRoad(state, humanIdx, eid);
            api.playSound('woodTap');
          } else if (state.phase === 'action' && (buildMode === 'road' || state.roadBuildingLeft > 0)) {
            const prevEdge = state.edges[eid];
            const wasFree = state.roadBuildingLeft > 0;
            state = CatanEngine.buildRoad(state, humanIdx, eid);
            if (prevEdge === null && state.edges[eid] === humanIdx) {
              pushBuildCards('road', actor, wasFree);
            }
            if (state.roadBuildingLeft <= 0) buildMode = null;
            api.playSound('woodTap');
          } else {
            return;
          }
          persist();
          renderAll();
          if (state.phase === 'over') maybeFinishGame();
          else checkAiSchedule();
          return;
        }

        const hEl = e.target.closest?.('[data-hex]');
        if (hEl && state.phase === 'robber') {
          const hIdx = Number(hEl.dataset.hex);
          if (hIdx === state.robberHex) return;
          const victims = CatanEngine.getRobberVictims(state, hIdx, humanIdx);
          if (victims.length > 1) {
            robberPendingHex = hIdx;
            modal = 'robber_victim';
            renderOverlay();
            return;
          }
          state = CatanEngine.moveRobber(state, hIdx, victims[0]);
          api.playSound('capture');
          persist();
          renderAll();
          checkAiSchedule();
        }
      }

      function onRootClick(e) {
        const btn = e.target.closest?.('[data-act]');
        if (!btn) return;
        const act = btn.dataset.act;

        if (act === 'restart') {
          restartGame();
          return;
        }
        if (act === 'close-modal') {
          modal = null;
          renderOverlay();
          renderMap();
          return;
        }
        if (act === 'close-modal-bg') {
          if (e.target.classList.contains('catan-overlay')) {
            modal = null;
            renderOverlay();
            renderMap();
          }
          return;
        }

        const humanIdx = getActingHumanIdx();
        if (humanIdx < 0 || isRolling) return;
        const p = state.players[humanIdx];

        if (act === 'roll') {
          performRoll();
        } else if (act === 'mode-road') {
          buildMode = buildMode === 'road' ? null : 'road';
          renderMap();
          renderActions();
        } else if (act === 'mode-settlement') {
          buildMode = buildMode === 'settlement' ? null : 'settlement';
          renderMap();
          renderActions();
        } else if (act === 'mode-city') {
          buildMode = buildMode === 'city' ? null : 'city';
          renderMap();
          renderActions();
        } else if (act === 'open-trade') {
          buildMode = null;
          modal = 'trade';
          renderOverlay();
        } else if (act === 'trade-give') {
          tradeGive = btn.dataset.res;
          renderOverlay();
        } else if (act === 'trade-get') {
          tradeGet = btn.dataset.res;
          renderOverlay();
        } else if (act === 'confirm-trade') {
          const prevGive = p.res[tradeGive] || 0;
          const rate = CatanEngine.getTradeRate(state, humanIdx);
          state = CatanEngine.bankTrade(state, humanIdx, tradeGive, tradeGet);
          if ((state.players[humanIdx].res[tradeGive] || 0) < prevGive) {
            pushResCard(tradeGive, { sublabel: 'Đổi NH', badge: `×${rate}`, ownerName: p.name });
          }
          modal = null;
          api.playSound('flip');
          persist();
          renderAll();
        } else if (act === 'open-dev') {
          buildMode = null;
          modal = 'dev';
          renderOverlay();
        } else if (act === 'buy-dev') {
          const prevDeck = state.devDeck.length;
          state = CatanEngine.buyDevCard(state, humanIdx);
          if (state.devDeck.length < prevDeck) {
            pushTableCard({ label: 'Thẻ PT', sublabel: p.name, icon: '📜', color: '#B7832B', bg: '#FFF6D6', kind: 'dev', ownerName: p.name });
          }
          api.playSound('flip');
          persist();
          renderAll();
          if (state.phase === 'over') maybeFinishGame();
        } else if (act === 'use-dev') {
          const cid = btn.dataset.cid;
          const card = p.devCards.find((c) => c.id === cid);
          if (!card) return;
          if (card.type === 'year_of_plenty') {
            pendingCardId = cid;
            modal = 'dev_yop';
            renderOverlay();
            return;
          }
          if (card.type === 'monopoly') {
            pendingCardId = cid;
            modal = 'dev_mono';
            renderOverlay();
            return;
          }
          state = CatanEngine.playDevCard(state, humanIdx, cid);
          if (!state.players[humanIdx]?.devCards.some((c) => c.id === cid)) {
            emitDevCardFx(humanIdx, card.type);
          }
          modal = null;
          api.playSound('check');
          persist();
          renderAll();
          if (state.phase === 'over') maybeFinishGame();
        } else if (act === 'yop1') {
          yopRes1 = btn.dataset.res;
          renderOverlay();
        } else if (act === 'yop2') {
          yopRes2 = btn.dataset.res;
          renderOverlay();
        } else if (act === 'confirm-yop') {
          const cid = pendingCardId;
          state = CatanEngine.playDevCard(state, humanIdx, cid, { res1: yopRes1, res2: yopRes2 });
          if (cid && !state.players[humanIdx]?.devCards.some((c) => c.id === cid)) {
            emitDevCardFx(humanIdx, 'year_of_plenty');
          }
          pendingCardId = null;
          modal = null;
          api.playSound('capture');
          persist();
          renderAll();
        } else if (act === 'mono-pick') {
          monoRes = btn.dataset.res;
          renderOverlay();
        } else if (act === 'confirm-mono') {
          const cid = pendingCardId;
          state = CatanEngine.playDevCard(state, humanIdx, cid, { res: monoRes });
          if (cid && !state.players[humanIdx]?.devCards.some((c) => c.id === cid)) {
            emitDevCardFx(humanIdx, 'monopoly');
          }
          pendingCardId = null;
          modal = null;
          api.playSound('capture');
          persist();
          renderAll();
        } else if (act === 'open-discard') {
          discardDraft = { wood: 0, brick: 0, sheep: 0, wheat: 0, ore: 0 };
          modal = 'discard';
          renderOverlay();
        } else if (act === 'disc-inc') {
          const r = btn.dataset.res;
          const req = state.pendingDiscards[0]?.count || 0;
          if (CatanEngine.totalRes(discardDraft) < req && discardDraft[r] < p.res[r]) {
            discardDraft[r] += 1;
            renderOverlay();
          }
        } else if (act === 'disc-dec') {
          const r = btn.dataset.res;
          if (discardDraft[r] > 0) {
            discardDraft[r] -= 1;
            renderOverlay();
          }
        } else if (act === 'disc-auto') {
          const req = state.pendingDiscards[0]?.count || 0;
          discardDraft = { wood: 0, brick: 0, sheep: 0, wheat: 0, ore: 0 };
          const copy = { ...p.res };
          let left = req;
          while (left > 0) {
            const top = CatanEngine.RESOURCES.slice().sort((a, b) => copy[b] - copy[a])[0];
            if (!top || copy[top] <= 0) break;
            copy[top] -= 1;
            discardDraft[top] += 1;
            left -= 1;
          }
          renderOverlay();
        } else if (act === 'confirm-discard') {
          const prevDiscLen = state.pendingDiscards.length;
          state = CatanEngine.discardResources(state, humanIdx, discardDraft);
          if (state.pendingDiscards.length < prevDiscLen) {
            pushDiscardCards(discardDraft, p);
          }
          modal = null;
          api.playSound('flip');
          persist();
          renderAll();
          checkAiSchedule();
        } else if (act === 'pick-victim') {
          const vi = Number(btn.dataset.vidx);
          state = CatanEngine.moveRobber(state, robberPendingHex, vi);
          robberPendingHex = null;
          modal = null;
          api.playSound('capture');
          persist();
          renderAll();
          checkAiSchedule();
        } else if (act === 'end') {
          buildMode = null;
          modal = null;
          state = CatanEngine.endTurn(state);
          api.playSound('woodTap');
          persist();
          renderAll();
          if (state.phase === 'over') maybeFinishGame();
          else checkAiSchedule();
        }
      }

      function restartGame() {
        clearTimers();
        clearHandDrags();
        tablePile?.clear?.();
        tablePile?.renderInto?.(stackSurface);
        isRolling = false;
        buildMode = null;
        modal = null;
        robberPendingHex = null;
        pendingCardId = null;
        gameOverSent = false;
        state = CatanEngine.createInitialState(normConfig);
        api.saveState(null);
        renderAll();
      }

      svgEl.addEventListener('click', onSvgClick);
      actionsEl.addEventListener('click', onRootClick);
      overlaySlot.addEventListener('click', onRootClick);

      renderAll();
      checkAiSchedule();

      return {
        hint() {
          const hi = getActingHumanIdx();
          if (hi < 0) return;
          const act = CatanEngine.getAiAction(state, hi);
          const labels = {
            setup_settlement: 'Gợi ý: Chọn đỉnh giao nhau giữa các ô số 6, 8, 5, 9!',
            setup_road: 'Gợi ý: Hướng đường ra phía ô đất trống đẹp nhất.',
            roll: 'Nhấn Tung xúc xắc để thu hoạch tài nguyên!',
            robber: 'Gợi ý: Đặt Kẻ Cướp lên ô 6 hoặc 8 của người dẫn đầu.',
            city: 'Gợi ý: Nâng cấp Thành phố để nhân đôi tài nguyên!',
            settlement: 'Gợi ý: Mở thêm Làng mới để tăng sản lượng và +1 Điểm!',
            road: 'Gợi ý: Xây thêm Đường để mở rộng mạng lưới.',
            trade: `Gợi ý: Đổi ${CatanEngine.getTradeRate(state, hi)} ${CatanEngine.RES_INFO[act.giveRes]?.label || ''} lấy 1 ${CatanEngine.RES_INFO[act.getRes]?.label || ''}!`,
            buyDev: 'Gợi ý: Mua thẻ Phát triển để săn điểm & Hiệp sĩ!',
            discard: 'Gợi ý: Bỏ bớt loại tài nguyên đang dư nhiều nhất.',
            end: 'Nhấn Xong để kết thúc lượt.'
          };
          api.showToast(labels[act.type] || 'Chơi theo chiến thuật của bạn!');
        },
        restart: restartGame,
        destroy() {
          destroyed = true;
          clearTimers();
          clearHandDrags();
          tablePile?.clear?.();
          svgEl.removeEventListener('click', onSvgClick);
          actionsEl.removeEventListener('click', onRootClick);
          overlaySlot.removeEventListener('click', onRootClick);
          container.innerHTML = '';
        }
      };
    }
  };
})();

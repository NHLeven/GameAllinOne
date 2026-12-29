export const fx3d = (() => {
  const FACE_ROTATIONS = {
    1: { x: 0, y: 0 },
    2: { x: 0, y: -90 },
    3: { x: -90, y: 0 },
    4: { x: 90, y: 0 },
    5: { x: 0, y: 90 },
    6: { x: 0, y: 180 }
  };

  const BAUCUA_FACES = {
    nai: { icon: '🦌', label: 'Nai', bg: '#F3E3CF' },
    bau: { icon: '🍐', label: 'Bầu', bg: '#DCEFE3' },
    ga: { icon: '🐓', label: 'Gà', bg: '#F9E8C2' },
    ca: { icon: '🐟', label: 'Cá', bg: '#D8EAF5' },
    cua: { icon: '🦀', label: 'Cua', bg: '#F7D7D2' },
    tom: { icon: '🦐', label: 'Tôm', bg: '#FADFCF' }
  };

  const BAUCUA_KEYS = Object.keys(BAUCUA_FACES);
  const PIP_LAYOUTS = {
    1: [4],
    2: [0, 8],
    3: [0, 4, 8],
    4: [0, 2, 6, 8],
    5: [0, 2, 4, 6, 8],
    6: [0, 2, 3, 5, 6, 8]
  };

  const layerTimers = new WeakMap();

  function trackTimer(layerEl, id) {
    if (!layerEl) return;
    let set = layerTimers.get(layerEl);
    if (!set) {
      set = new Set();
      layerTimers.set(layerEl, set);
    }
    set.add(id);
  }

  function removeTimer(layerEl, id) {
    const set = layerTimers.get(layerEl);
    if (set) set.delete(id);
  }

  function stripDiacritics(str) {
    return String(str || '')
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase()
      .trim();
  }

  function normalizeDiceSpec(values, opts = {}) {
    const rawList = Array.isArray(values) ? values : [values];
    const sliced = rawList.filter((v) => v !== undefined && v !== null).slice(0, 3);
    if (sliced.length === 0) sliced.push(1);

    let hasBauCua = opts.theme === 'baucua';
    const dice = sliced.map((val) => {
      if (typeof val === 'string') {
        const key = stripDiacritics(val);
        if (BAUCUA_FACES[key]) {
          hasBauCua = true;
          return { kind: 'baucua', key, ...BAUCUA_FACES[key] };
        }
        const parsed = parseInt(val, 10);
        if (Number.isFinite(parsed)) {
          const clamped = Math.max(1, Math.min(6, Math.round(parsed)));
          return { kind: 'pip', value: clamped };
        }
        if (hasBauCua) {
          return { kind: 'baucua', key: 'nai', ...BAUCUA_FACES.nai };
        }
        return { kind: 'pip', value: 1 };
      }
      const num = Math.max(1, Math.min(6, Math.round(Number(val) || 1)));
      if (opts.theme === 'baucua') {
        const bKey = BAUCUA_KEYS[(num - 1) % BAUCUA_KEYS.length];
        return { kind: 'baucua', key: bKey, ...BAUCUA_FACES[bKey] };
      }
      return { kind: 'pip', value: num };
    });

    let theme = 'ivory';
    if (hasBauCua || opts.theme === 'baucua') theme = 'baucua';
    else if (opts.theme === 'brass') theme = 'brass';

    const fromSeatIndex = Number.isFinite(Number(opts.fromSeatIndex))
      ? Number(opts.fromSeatIndex)
      : 0;

    return { dice, theme, fromSeatIndex };
  }

  function normalizeCardSpec(cardSpec, opts = {}) {
    const spec = typeof cardSpec === 'string'
      ? { label: cardSpec }
      : (cardSpec && typeof cardSpec === 'object' ? cardSpec : {});

    const allowedActions = ['play', 'draw', 'flip'];
    const rawAction = String(opts.action || 'play').toLowerCase();
    const action = allowedActions.includes(rawAction) ? rawAction : 'play';

    let from = 'me';
    if (typeof opts.from === 'number' && Number.isFinite(opts.from)) {
      from = opts.from;
    } else if (['me', 'top', 'left', 'right'].includes(opts.from)) {
      from = opts.from;
    }

    return {
      label: String(spec.label ?? '').slice(0, 28) || 'Bài',
      sublabel: String(spec.sublabel ?? '').slice(0, 28),
      color: typeof spec.color === 'string' && spec.color.trim() ? spec.color.trim() : '#B5422E',
      icon: String(spec.icon ?? '').slice(0, 8),
      faceDown: Boolean(spec.faceDown),
      from,
      action
    };
  }

  function escapeText(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderPipGrid(faceVal) {
    const active = PIP_LAYOUTS[faceVal] || PIP_LAYOUTS[1];
    const isRed = faceVal === 1 || faceVal === 4;
    let html = '';
    for (let i = 0; i < 9; i++) {
      if (active.includes(i)) {
        html += `<span class="fx3d-pip${isRed ? ' is-red' : ''}${faceVal === 1 ? ' is-ace' : ''}"></span>`;
      } else {
        html += '<span class="fx3d-pip-empty"></span>';
      }
    }
    return html;
  }

  function renderDiceCubeHtml(dieSpec, theme) {
    if (dieSpec.kind === 'baucua') {
      const targetKey = dieSpec.key || 'nai';
      const ordered = [targetKey, ...BAUCUA_KEYS.filter((k) => k !== targetKey)];
      const facesHtml = ordered.slice(0, 6).map((key, idx) => {
        const f = BAUCUA_FACES[key];
        return `<div class="fx3d-face fx3d-face-${idx + 1} is-baucua" style="background:${f.bg}">
          <span class="fx3d-baucua-icon">${f.icon}</span>
          <span class="fx3d-baucua-label">${escapeText(f.label)}</span>
        </div>`;
      }).join('');
      return { html: facesHtml, targetRot: FACE_ROTATIONS[1] };
    }

    const facesHtml = [1, 2, 3, 4, 5, 6].map((n) => (
      `<div class="fx3d-face fx3d-face-${n} is-${theme}">${renderPipGrid(n)}</div>`
    )).join('');
    return {
      html: facesHtml,
      targetRot: FACE_ROTATIONS[dieSpec.value] || FACE_ROTATIONS[1]
    };
  }

  function resolveOriginVector(from, seatCount = 4) {
    if (from === 'me' || from === 0) return { sx: 0, sy: 165, sz: -10, rot: -6 };
    if (from === 'top') return { sx: 0, sy: -145, sz: -8, rot: 8 };
    if (from === 'left') return { sx: -148, sy: -30, sz: -12, rot: -22 };
    if (from === 'right') return { sx: 148, sy: -30, sz: -12, rot: 22 };
    if (typeof from === 'number' && Number.isFinite(from) && from > 0) {
      const count = Math.max(2, Number(seatCount) || 4);
      const frac = from / count;
      const angle = Math.PI / 2 + frac * Math.PI * 2;
      return {
        sx: Math.round(Math.cos(angle) * 145),
        sy: Math.round(Math.sin(angle) * 125),
        sz: -10,
        rot: Math.round(Math.cos(angle) * 24)
      };
    }
    return { sx: 0, sy: 165, sz: -10, rot: -6 };
  }

  function clearFx(layerEl) {
    if (!layerEl) return;
    const set = layerTimers.get(layerEl);
    if (set) {
      for (const id of set) {
        clearTimeout(id);
      }
      set.clear();
    }
    if ('innerHTML' in layerEl) {
      layerEl.innerHTML = '';
    }
  }

  function rollDice3D(layerEl, values, opts = {}) {
    if (typeof document === 'undefined' || !layerEl) return;
    const spec = normalizeDiceSpec(values, opts);
    const origin = resolveOriginVector(spec.fromSeatIndex, opts.seatCount || 4);

    // Replace previous dice cluster cleanly if still showing
    const prev = layerEl.querySelectorAll('.fx3d-dice-cluster');
    for (const node of prev) node.remove();

    const cluster = document.createElement('div');
    cluster.className = `fx3d-dice-cluster count-${spec.dice.length}`;

    spec.dice.forEach((die, idx) => {
      const slot = document.createElement('div');
      slot.className = 'fx3d-die-slot';
      const stagger = idx * 55;
      const lateralOffset = spec.dice.length === 1 ? 0 : (idx - (spec.dice.length - 1) / 2) * 58;
      const spinX = 720 + (idx % 2 === 0 ? 0 : 360);
      const spinY = 540 + (idx === 1 ? 360 : 0);
      const built = renderDiceCubeHtml(die, spec.theme);

      slot.style.setProperty('--fx-delay', `${stagger}ms`);
      slot.style.setProperty('--fx-dx', `${lateralOffset}px`);
      slot.style.setProperty('--fx-sx', `${Math.round(origin.sx * 0.45)}px`);
      slot.style.setProperty('--fx-sy', `${Math.round(origin.sy * 0.55)}px`);
      slot.style.setProperty('--fx-rx', `${built.targetRot.x}deg`);
      slot.style.setProperty('--fx-ry', `${built.targetRot.y}deg`);
      slot.style.setProperty('--fx-spin-x', `${spinX + built.targetRot.x}deg`);
      slot.style.setProperty('--fx-spin-y', `${spinY + built.targetRot.y}deg`);
      slot.style.setProperty('--fx-tilt-z', `${(idx - 1) * 7}deg`);

      slot.innerHTML = `
        <div class="fx3d-die-shadow"></div>
        <div class="fx3d-die-mover">
          <div class="fx3d-die-cube is-${spec.theme}">
            ${built.html}
          </div>
        </div>
      `;
      cluster.appendChild(slot);
    });

    layerEl.appendChild(cluster);

    // 780ms tumble + 560ms rest + 260ms fade (+ max stagger)
    const maxStagger = (spec.dice.length - 1) * 55;
    const fadeTimer = setTimeout(() => {
      removeTimer(layerEl, fadeTimer);
      cluster.classList.add('is-fading');
    }, 780 + 560 + maxStagger);
    trackTimer(layerEl, fadeTimer);

    const removeTimerId = setTimeout(() => {
      removeTimer(layerEl, removeTimerId);
      if (cluster.parentNode) cluster.parentNode.removeChild(cluster);
    }, 780 + 560 + 260 + maxStagger + 30);
    trackTimer(layerEl, removeTimerId);
  }

  function throwCard3D(layerEl, cardSpec, opts = {}) {
    if (typeof document === 'undefined' || !layerEl) return;
    const spec = normalizeCardSpec(cardSpec, opts);
    const origin = resolveOriginVector(spec.from, opts.seatCount || 4);

    const card = document.createElement('div');
    card.className = `fx3d-card-flight is-action-${spec.action}${spec.faceDown ? ' is-facedown' : ''}`;
    card.style.setProperty('--fx-sx', `${origin.sx}px`);
    card.style.setProperty('--fx-sy', `${origin.sy}px`);
    card.style.setProperty('--fx-ex', spec.action === 'draw' ? '0px' : '0px');
    card.style.setProperty('--fx-ey', spec.action === 'draw' ? '110px' : '-6px');
    card.style.setProperty('--fx-rot', `${origin.rot}deg`);
    card.style.setProperty('--fx-card-color', spec.color);

    const iconHtml = spec.icon
      ? `<span class="fx3d-card-icon">${escapeText(spec.icon)}</span>`
      : '';
    const subHtml = spec.sublabel
      ? `<span class="fx3d-card-sublabel">${escapeText(spec.sublabel)}</span>`
      : '';

    const frontFace = `
      <div class="fx3d-card-face fx3d-card-front">
        <div class="fx3d-card-inner">
          ${iconHtml}
          <span class="fx3d-card-label">${escapeText(spec.label)}</span>
          ${subHtml}
        </div>
      </div>
    `;
    const backFace = `
      <div class="fx3d-card-face fx3d-card-back">
        <div class="fx3d-card-back-pattern">
          <span class="fx3d-card-back-seal">${spec.icon ? escapeText(spec.icon) : '❖'}</span>
        </div>
      </div>
    `;

    card.innerHTML = `
      <div class="fx3d-card-shadow"></div>
      <div class="fx3d-card-body">
        ${frontFace}
        ${backFace}
      </div>
    `;

    layerEl.appendChild(card);

    // 650ms arc + 300ms pause + 240ms fade
    const fadeTimer = setTimeout(() => {
      removeTimer(layerEl, fadeTimer);
      card.classList.add('is-fading');
    }, 650 + 300);
    trackTimer(layerEl, fadeTimer);

    const removeTimerId = setTimeout(() => {
      removeTimer(layerEl, removeTimerId);
      if (card.parentNode) card.parentNode.removeChild(card);
    }, 650 + 300 + 240 + 30);
    trackTimer(layerEl, removeTimerId);
  }

  return {
    FACE_ROTATIONS,
    BAUCUA_FACES,
    normalizeDiceSpec,
    normalizeCardSpec,
    rollDice3D,
    throwCard3D,
    clearFx
  };
})();

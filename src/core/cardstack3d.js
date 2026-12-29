export const cardStack3d = (() => {
  const DEFAULT_COLOR = '#D9362B';
  const DEFAULT_BG = '#FFF7E6';

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function round1(val) {
    const r = Math.round(val * 10) / 10;
    return r === 0 ? 0 : r;
  }

  function isFiniteNum(val) {
    return val !== null && val !== undefined && val !== '' && typeof val !== 'boolean' && Number.isFinite(Number(val));
  }

  function pseudoRand(n) {
    const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  function escapeText(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeCssColor(val, fallback) {
    if (typeof val !== 'string') return fallback;
    const trimmed = val.trim();
    if (!trimmed) return fallback;
    // Strip characters that could break out of inline style attribute values
    if (/[;"'<>\\{}]/.test(trimmed) || /url\s*\(/i.test(trimmed)) return fallback;
    return trimmed;
  }

  function normalizeSpec(cardSpec) {
    const spec = typeof cardSpec === 'string'
      ? { label: cardSpec }
      : (cardSpec && typeof cardSpec === 'object' ? cardSpec : {});
    return {
      label: String(spec.label ?? '').slice(0, 24) || 'Bài',
      sublabel: String(spec.sublabel ?? '').slice(0, 24),
      icon: String(spec.icon ?? '').slice(0, 8),
      badge: String(spec.badge ?? '').slice(0, 12),
      color: safeCssColor(spec.color, DEFAULT_COLOR),
      bg: safeCssColor(spec.bg, DEFAULT_BG),
      faceDown: Boolean(spec.faceDown)
    };
  }

  function computeDropPlacement(pileItems, rawDrop = {}) {
    const items = Array.isArray(pileItems) ? pileItems : [];
    const drop = rawDrop && typeof rawDrop === 'object' ? rawDrop : {};
    const vx = Number(drop.vx) || 0;
    const vy = Number(drop.vy) || 0;
    const layer = items.length;
    const seed = isFiniteNum(drop.seed) ? Number(drop.seed) : 0;

    const rx = pseudoRand(layer * 3 + seed * 17 + 1);
    const ry = pseudoRand(layer * 3 + seed * 17 + 2);
    const rr = pseudoRand(layer * 3 + seed * 17 + 3);

    let xPct;
    let yPct;
    if (isFiniteNum(drop.xPct) && isFiniteNum(drop.yPct)) {
      xPct = clamp(Number(drop.xPct) + vx * 0.04, 14, 86);
      yPct = clamp(Number(drop.yPct) + vy * 0.04, 18, 82);
    } else {
      xPct = clamp(36 + rx * 28, 36, 64);
      yPct = clamp(36 + ry * 26, 36, 62);
    }

    let rotDeg;
    if (isFiniteNum(drop.rotDeg)) {
      rotDeg = clamp(Number(drop.rotDeg), -28, 28);
    } else {
      rotDeg = clamp(vx * 18 + (rr * 2 - 1) * 18, -22, 22);
    }

    let overlapCount = 0;
    for (let i = 0; i < items.length; i += 1) {
      const it = items[i];
      const ix = isFiniteNum(it?.xPct) ? Number(it.xPct) : 50;
      const iy = isFiniteNum(it?.yPct) ? Number(it.yPct) : 50;
      if (Math.hypot(ix - xPct, iy - yPct) < 26) {
        overlapCount += 1;
      }
    }

    const zPx = Math.round(Math.min(52, overlapCount * 3.2 + Math.min(layer, 18) * 0.7) * 10) / 10;

    return {
      xPct: round1(xPct),
      yPct: round1(yPct),
      rotDeg: round1(rotDeg),
      layer,
      zPx,
      overlapCount
    };
  }

  function renderCardInnerHtml(item) {
    if (item.faceDown) {
      return `<span class="cs3d-card-back-pattern"><span class="cs3d-card-back-seal">${item.icon ? escapeText(item.icon) : '❖'}</span></span>`;
    }
    const badgeHtml = item.badge
      ? `<span class="cs3d-card-badge">${escapeText(item.badge)}</span>`
      : '';
    const iconHtml = item.icon
      ? `<span class="cs3d-card-icon">${escapeText(item.icon)}</span>`
      : '';
    const subHtml = item.sublabel
      ? `<span class="cs3d-card-sublabel">${escapeText(item.sublabel)}</span>`
      : '';
    return `
      <span class="cs3d-card-head">${badgeHtml}</span>
      <span class="cs3d-card-body">
        ${iconHtml}
        <span class="cs3d-card-label">${escapeText(item.label)}</span>
        ${subHtml}
      </span>
    `;
  }

  function createPile({ maxVisible = 24, cardWidth = 52, cardHeight = 72 } = {}) {
    const safeMax = Math.max(1, Math.floor(Number(maxVisible) || 24));
    const safeW = Math.max(24, Number(cardWidth) || 52);
    const safeH = Math.max(32, Number(cardHeight) || 72);

    let items = [];
    let totalCount = 0;
    let uidCounter = 0;

    function push(cardSpec, rawDrop) {
      const placement = computeDropPlacement(items, rawDrop);
      const normSpec = normalizeSpec(cardSpec);
      uidCounter += 1;
      const entry = {
        ...normSpec,
        ...placement,
        uid: `cs_${uidCounter}`,
        justLanded: true
      };
      items.push(entry);
      totalCount += 1;
      if (items.length > safeMax) {
        items = items.slice(items.length - safeMax);
      }
      return { ...entry };
    }

    function clear() {
      items = [];
      totalCount = 0;
    }

    function getItems() {
      return items.map((it) => ({ ...it }));
    }

    function getHeight() {
      let maxZ = 0;
      for (let i = 0; i < items.length; i += 1) {
        const z = Number(items[i].zPx) || 0;
        if (z > maxZ) maxZ = z;
      }
      return maxZ;
    }

    function renderInto(surfaceEl) {
      if (typeof document === 'undefined' || !surfaceEl) return;

      const parts = [];
      if (totalCount > safeMax) {
        const buried = totalCount - safeMax;
        parts.push(
          `<div class="cs3d-pile-base" aria-hidden="true" data-buried="${buried}" style="width:${safeW + 6}px;height:${safeH + 6}px;"></div>`
        );
      }

      for (let i = 0; i < items.length; i += 1) {
        const item = items[i];
        const landCls = item.justLanded === true ? ' is-landing' : '';
        const faceCls = item.faceDown ? ' is-facedown' : '';
        item.justLanded = false;

        const style = [
          'position:absolute',
          `left:${item.xPct}%`,
          `top:${item.yPct}%`,
          `width:${safeW}px`,
          `height:${safeH}px`,
          `z-index:${10 + item.layer}`,
          `--cs-rot:${item.rotDeg}deg`,
          `--cs-z:${item.zPx}px`,
          `--cs-color:${item.color}`,
          `--cs-bg:${item.bg}`
        ].join(';');

        parts.push(
          `<div class="cs3d-card${faceCls}${landCls}" data-cs-uid="${escapeText(item.uid)}" style="${style}">${renderCardInnerHtml(item)}</div>`
        );
      }

      const existingHint = typeof surfaceEl.querySelector === 'function'
        ? surfaceEl.querySelector('[data-cs3d-hint]')
        : null;
      surfaceEl.innerHTML = parts.join('');
      if (existingHint && typeof surfaceEl.appendChild === 'function') {
        surfaceEl.appendChild(existingHint);
      }
    }

    return {
      get items() {
        return items.slice();
      },
      push,
      clear,
      getItems,
      getHeight,
      renderInto
    };
  }

  function isHotPoint(clientX, clientY, vy, rect) {
    if (!rect || (rect.width <= 0 && rect.height <= 0)) return false;
    const insideExpanded =
      clientX >= rect.left - 28 &&
      clientX <= rect.right + 28 &&
      clientY >= rect.top - 28 &&
      clientY <= rect.bottom + 28;
    const upwardFlick = vy < -0.35 && clientY < rect.bottom + 80;
    return insideExpanded || upwardFlick;
  }

  function attachDraggableCard(cardEl, opts = {}) {
    if (typeof document === 'undefined' || !cardEl) return () => {};

    const getDropZoneEl = typeof opts.getDropZoneEl === 'function' ? opts.getDropZoneEl : () => null;
    const onDragStart = typeof opts.onDragStart === 'function' ? opts.onDragStart : null;
    const onDrop = typeof opts.onDrop === 'function' ? opts.onDrop : null;
    const onReject = typeof opts.onReject === 'function' ? opts.onReject : null;

    let active = false;
    let dragging = false;
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let lastX = 0;
    let lastY = 0;
    let lastT = 0;
    let vx = 0;
    let vy = 0;
    let ghostEl = null;
    let activeZoneEl = null;
    let hintEl = null;
    let createdHint = false;
    let resetDraggedTimer = null;

    function checkCanDrag() {
      if (opts.canDrag === false) return false;
      if (typeof opts.canDrag === 'function') {
        return opts.canDrag() !== false;
      }
      return true;
    }

    function clearVisuals(delayResetFlag) {
      if (ghostEl && ghostEl.parentNode) {
        ghostEl.parentNode.removeChild(ghostEl);
      }
      ghostEl = null;
      if (activeZoneEl) {
        activeZoneEl.classList.remove('cs3d-drop-ready', 'cs3d-drop-hot');
      }
      if (createdHint && hintEl && hintEl.parentNode) {
        hintEl.parentNode.removeChild(hintEl);
      }
      hintEl = null;
      createdHint = false;
      activeZoneEl = null;
      cardEl.classList.remove('is-cs3d-dragging');

      if (resetDraggedTimer) {
        clearTimeout(resetDraggedTimer);
        resetDraggedTimer = null;
      }
      if (delayResetFlag) {
        resetDraggedTimer = setTimeout(() => {
          resetDraggedTimer = null;
          if (cardEl.dataset) delete cardEl.dataset.wasDragged;
        }, 80);
      } else if (cardEl.dataset && cardEl.dataset.wasDragged) {
        delete cardEl.dataset.wasDragged;
      }
    }

    function updateGhostTransform(clientX, clientY, isHot) {
      if (!ghostEl) return;
      const tilt = clamp(vx * 22, -24, 24);
      const scale = isHot ? 1.1 : 1.04;
      ghostEl.style.left = `${clientX}px`;
      ghostEl.style.top = `${clientY}px`;
      ghostEl.style.transform = `translate(-50%, -62%) rotate(${round1(tilt)}deg) scale(${scale})`;
      ghostEl.classList.toggle('is-hot', Boolean(isHot));
    }

    function spawnGhost(clientX, clientY) {
      const rawSpec = opts.cardSpec !== undefined
        ? (typeof opts.cardSpec === 'function' ? opts.cardSpec() : opts.cardSpec)
        : { label: (cardEl.textContent || '').trim().slice(0, 16) || 'Bài' };
      const spec = normalizeSpec(rawSpec);
      const el = document.createElement('div');
      el.className = `cs3d-drag-ghost${spec.faceDown ? ' is-facedown' : ''}`;
      el.style.position = 'fixed';
      el.style.zIndex = '950';
      el.style.pointerEvents = 'none';
      el.style.width = '64px';
      el.style.height = '88px';
      el.style.setProperty('--cs-color', spec.color);
      el.style.setProperty('--cs-bg', spec.bg);
      el.innerHTML = renderCardInnerHtml(spec);
      document.body.appendChild(el);
      ghostEl = el;
      updateGhostTransform(clientX, clientY, false);
    }

    function detachWindowListeners() {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
      window.removeEventListener('pointercancel', handleCancel);
    }

    function releaseCaptureSafe() {
      if (pointerId !== null && typeof cardEl.releasePointerCapture === 'function') {
        try {
          if (typeof cardEl.hasPointerCapture !== 'function' || cardEl.hasPointerCapture(pointerId)) {
            cardEl.releasePointerCapture(pointerId);
          }
        } catch {
          // Ignore browsers that already released capture
        }
      }
    }

    function handleMove(e) {
      if (!active || e.pointerId !== pointerId) return;
      const now = Date.now();
      const dt = now - lastT;
      const moveDist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      if (dt >= 4 && moveDist >= 0.5) {
        const instVx = (e.clientX - lastX) / dt;
        const instVy = (e.clientY - lastY) / dt;
        vx = vx * 0.35 + instVx * 0.65;
        vy = vy * 0.35 + instVy * 0.65;
        lastX = e.clientX;
        lastY = e.clientY;
        lastT = now;
      }

      if (!dragging) {
        if (Math.hypot(e.clientX - startX, e.clientY - startY) <= 10) return;
        if (!checkCanDrag()) {
          active = false;
          pointerId = null;
          detachWindowListeners();
          return;
        }
        dragging = true;
        if (cardEl.dataset) cardEl.dataset.wasDragged = '1';
        cardEl.classList.add('is-cs3d-dragging');
        if (typeof cardEl.setPointerCapture === 'function') {
          try { cardEl.setPointerCapture(pointerId); } catch { /* ignore */ }
        }
        activeZoneEl = getDropZoneEl() || null;
        if (activeZoneEl) {
          activeZoneEl.classList.add('cs3d-drop-ready');
          const existing = activeZoneEl.querySelector('[data-cs3d-hint]');
          if (existing) {
            hintEl = existing;
            createdHint = false;
          } else {
            const pill = document.createElement('div');
            pill.className = 'cs3d-drop-hint';
            pill.setAttribute('data-cs3d-hint', '1');
            pill.textContent = 'Thả để quăng lên bàn!';
            activeZoneEl.appendChild(pill);
            hintEl = pill;
            createdHint = true;
          }
        }
        spawnGhost(e.clientX, e.clientY);
        if (onDragStart) onDragStart();
      }

      if (dragging) {
        if (e.cancelable) e.preventDefault();
        const rect = activeZoneEl ? activeZoneEl.getBoundingClientRect() : null;
        const hot = activeZoneEl ? isHotPoint(e.clientX, e.clientY, vy, rect) : false;
        if (activeZoneEl) activeZoneEl.classList.toggle('cs3d-drop-hot', hot);
        updateGhostTransform(e.clientX, e.clientY, hot);
      }
    }

    function handleUp(e) {
      if (!active || e.pointerId !== pointerId) return;
      const now = Date.now();
      const dt = now - lastT;
      if (dt >= 4 && Math.hypot(e.clientX - lastX, e.clientY - lastY) > 1) {
        vx = (e.clientX - lastX) / dt;
        vy = (e.clientY - lastY) / dt;
      }

      const wasDragging = dragging;
      const zone = activeZoneEl || getDropZoneEl() || null;
      const rect = zone ? zone.getBoundingClientRect() : null;
      const finalHot = wasDragging && zone ? isHotPoint(e.clientX, e.clientY, vy, rect) : false;

      active = false;
      dragging = false;
      releaseCaptureSafe();
      pointerId = null;
      detachWindowListeners();

      if (!wasDragging) return;

      clearVisuals(true);
      if (finalHot && rect && rect.width > 0 && rect.height > 0) {
        const xPct = ((e.clientX - rect.left) / rect.width) * 100;
        const yPct = ((e.clientY - rect.top) / rect.height) * 100;
        const rotDeg = clamp(vx * 22, -28, 28);
        if (onDrop) {
          onDrop({
            xPct,
            yPct,
            vx,
            vy,
            rotDeg,
            clientX: e.clientX,
            clientY: e.clientY
          });
        }
      } else if (onReject) {
        onReject();
      }
    }

    function handleCancel(e) {
      if (!active || (pointerId !== null && e.pointerId !== pointerId)) return;
      const wasDragging = dragging;
      active = false;
      dragging = false;
      releaseCaptureSafe();
      pointerId = null;
      detachWindowListeners();
      if (wasDragging) {
        clearVisuals(true);
        if (onReject) onReject();
      }
    }

    function handleDown(e) {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      if (!checkCanDrag()) return;
      active = true;
      dragging = false;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      lastX = e.clientX;
      lastY = e.clientY;
      lastT = Date.now();
      vx = 0;
      vy = 0;
      window.addEventListener('pointermove', handleMove, { passive: false });
      window.addEventListener('pointerup', handleUp);
      window.addEventListener('pointercancel', handleCancel);
    }

    cardEl.addEventListener('pointerdown', handleDown);

    return function detach() {
      cardEl.removeEventListener('pointerdown', handleDown);
      detachWindowListeners();
      if (dragging) releaseCaptureSafe();
      active = false;
      dragging = false;
      pointerId = null;
      clearVisuals(false);
    };
  }

  return {
    computeDropPlacement,
    createPile,
    attachDraggableCard
  };
})();

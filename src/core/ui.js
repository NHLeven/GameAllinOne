export const ui = (() => {
  let activeOverlay = null;
  let activeOnDismiss = null;
  let toastTimer = null;
  let keydownBound = false;

  const CLOSE_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>';

  const EMBLEM_ICONS = {
    win: '<svg viewBox="0 0 24 24"><path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3"/></svg>',
    loss: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M9 10h.01M15 10h.01"/><path d="M9 16c1-1.2 2-1.8 3-1.8s2 .6 3 1.8"/></svg>',
    draw: '<svg viewBox="0 0 24 24"><path d="M12 3v18M5 7h14M6 7l-3 6h6L6 7Zm12 0-3 6h6l-3-6ZM8 21h8"/></svg>',
    pvp: '<svg viewBox="0 0 24 24"><path d="M5 12h14M12 5l7 7-7 7"/></svg>'
  };

  function getSheetRoot() {
    return document.getElementById('sheet-root');
  }

  function getToastRoot() {
    return document.getElementById('toast-root');
  }

  function escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function copyTextSafe(text) {
    return new Promise((resolve) => {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        navigator.clipboard.writeText(text).then(() => resolve(true)).catch(() => {
          resolve(legacyCopy(text));
        });
      } else {
        resolve(legacyCopy(text));
      }
    });
  }

  function legacyCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.left = '-9999px';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch {
      return false;
    }
  }

  function ensureKeyListener() {
    if (keydownBound) return;
    keydownBound = true;
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && activeOverlay) {
        e.preventDefault();
        closeSheet({ fromDismiss: true });
      }
    });
  }

  function closeSheet(opts = {}) {
    const overlay = activeOverlay;
    const onDismiss = activeOnDismiss;
    activeOverlay = null;
    activeOnDismiss = null;
    document.body.classList.remove('is-sheet-open');

    if (overlay) {
      overlay.classList.remove('is-open');
      const root = getSheetRoot();
      if (root) root.setAttribute('aria-hidden', 'true');
      window.setTimeout(() => {
        if (overlay.parentNode) overlay.parentNode.removeChild(overlay);
      }, 280);
    }

    if (opts.fromDismiss && typeof onDismiss === 'function') {
      onDismiss();
    }
  }

  function attachDragToDismiss(handleArea, panel) {
    let startY = 0;
    let currentY = 0;
    let dragging = false;

    const onPointerDown = (e) => {
      if (e.button && e.button !== 0) return;
      dragging = true;
      startY = e.clientY;
      currentY = 0;
      panel.classList.add('is-dragging');
      try {
        handleArea.setPointerCapture(e.pointerId);
      } catch {
        // ignore
      }
    };

    const onPointerMove = (e) => {
      if (!dragging) return;
      const dy = Math.max(0, e.clientY - startY);
      currentY = dy;
      panel.style.transform = `translateY(${dy}px)`;
    };

    const onPointerEnd = () => {
      if (!dragging) return;
      dragging = false;
      panel.classList.remove('is-dragging');
      if (currentY > 82) {
        panel.style.transform = '';
        closeSheet({ fromDismiss: true });
      } else {
        panel.style.transform = '';
      }
    };

    handleArea.addEventListener('pointerdown', onPointerDown);
    handleArea.addEventListener('pointermove', onPointerMove);
    handleArea.addEventListener('pointerup', onPointerEnd);
    handleArea.addEventListener('pointercancel', onPointerEnd);
  }

  function openSheet({ title, subtitle = '', iconHtml = '', bodyEl, footerEl, onDismiss = null, showClose = true }) {
    ensureKeyListener();
    if (activeOverlay) {
      closeSheet({ fromDismiss: true });
    }

    const root = getSheetRoot();
    if (!root) return null;

    const overlay = document.createElement('div');
    overlay.className = 'sheet-overlay';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-label', title || 'Hộp thoại');

    const panel = document.createElement('div');
    panel.className = 'sheet-panel';

    const handleArea = document.createElement('div');
    handleArea.className = 'sheet-handle-area';
    handleArea.innerHTML = '<div class="sheet-handle"></div>';
    panel.appendChild(handleArea);

    let titleEl = null;
    let subtitleEl = null;
    let iconWrapEl = null;

    if (title !== undefined && title !== '') {
      const header = document.createElement('div');
      header.className = 'sheet-header';
      if (iconHtml) {
        iconWrapEl = document.createElement('div');
        iconWrapEl.className = 'sheet-header-icon';
        iconWrapEl.innerHTML = iconHtml;
        header.appendChild(iconWrapEl);
      }
      const textWrap = document.createElement('div');
      textWrap.className = 'sheet-header-text';
      titleEl = document.createElement('h3');
      titleEl.className = 'sheet-title';
      titleEl.textContent = title;
      textWrap.appendChild(titleEl);
      if (subtitle) {
        subtitleEl = document.createElement('p');
        subtitleEl.className = 'sheet-subtitle';
        subtitleEl.textContent = subtitle;
        textWrap.appendChild(subtitleEl);
      }
      header.appendChild(textWrap);

      if (showClose) {
        const closeBtn = document.createElement('button');
        closeBtn.type = 'button';
        closeBtn.className = 'sheet-close-btn';
        closeBtn.setAttribute('aria-label', 'Đóng');
        closeBtn.innerHTML = CLOSE_ICON;
        closeBtn.addEventListener('click', () => closeSheet({ fromDismiss: true }));
        header.appendChild(closeBtn);
      }
      panel.appendChild(header);
    }

    const body = document.createElement('div');
    body.className = 'sheet-body';
    if (bodyEl) body.appendChild(bodyEl);
    panel.appendChild(body);

    let footer = null;
    if (footerEl) {
      footer = document.createElement('div');
      footer.className = 'sheet-footer';
      footer.appendChild(footerEl);
      panel.appendChild(footer);
    }

    overlay.appendChild(panel);
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeSheet({ fromDismiss: true });
      }
    });

    attachDragToDismiss(handleArea, panel);

    root.innerHTML = '';
    root.appendChild(overlay);
    root.setAttribute('aria-hidden', 'false');
    document.body.classList.add('is-sheet-open');

    activeOverlay = overlay;
    activeOnDismiss = onDismiss;

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (activeOverlay === overlay) {
          overlay.classList.add('is-open');
        }
      });
    });

    return { overlay, panel, body, footer, titleEl, subtitleEl, iconWrapEl };
  }

  function showToast(message, duration = 2300) {
    const root = getToastRoot();
    if (!root || !message) return;

    if (toastTimer) {
      clearTimeout(toastTimer);
      toastTimer = null;
    }

    root.innerHTML = '';
    const pill = document.createElement('div');
    pill.className = 'toast-pill';
    pill.textContent = message;
    root.appendChild(pill);

    requestAnimationFrame(() => {
      pill.classList.add('is-visible');
    });

    toastTimer = window.setTimeout(() => {
      pill.classList.remove('is-visible');
      window.setTimeout(() => {
        if (pill.parentNode) pill.parentNode.removeChild(pill);
      }, 240);
    }, duration);
  }

  function formatRelativeTime(ts) {
    if (!ts) return '';
    const diffSec = Math.max(0, Math.floor((Date.now() - ts) / 1000));
    if (diffSec < 60) return 'Vừa xong';
    const diffMin = Math.floor(diffSec / 60);
    if (diffMin < 60) return `${diffMin} phút trước`;
    const diffHour = Math.floor(diffMin / 60);
    if (diffHour < 24) return `${diffHour} giờ trước`;
    const diffDay = Math.floor(diffHour / 24);
    return `${diffDay} ngày trước`;
  }

  function openSetupSheet({
    game,
    savedMatch = null,
    currentConfig = null,
    onStart,
    onResume,
    onOpenRoom = null,
    startLabel = 'Bắt đầu ván mới'
  }) {
    const options = Array.isArray(game.setupOptions) ? game.setupOptions : [];
    const config = {};
    for (const opt of options) {
      if (currentConfig && currentConfig[opt.key] !== undefined) {
        config[opt.key] = currentConfig[opt.key];
      } else {
        config[opt.key] = opt.defaultValue;
      }
    }

    const bodyEl = document.createElement('div');
    bodyEl.style.display = 'flex';
    bodyEl.style.flexDirection = 'column';
    bodyEl.style.gap = '14px';

    if (savedMatch && typeof onResume === 'function') {
      const resumeBtn = document.createElement('button');
      resumeBtn.type = 'button';
      resumeBtn.className = 'resume-inline-btn';
      const rel = formatRelativeTime(savedMatch.updatedAt);
      resumeBtn.innerHTML = `<span>Tiếp tục ván đang dở</span><span class="resume-inline-meta">${escapeHtml(rel || 'Đã lưu')}</span>`;
      resumeBtn.addEventListener('click', () => {
        closeSheet();
        onResume(savedMatch);
      });
      bodyEl.appendChild(resumeBtn);
    }

    const groupRefs = [];

    function matchesShowWhen(opt) {
      if (!opt.showWhen) return true;
      const { key, value } = opt.showWhen;
      if (Array.isArray(value)) return value.includes(config[key]);
      return config[key] === value;
    }

    function updateVisibility() {
      for (const ref of groupRefs) {
        ref.el.hidden = !matchesShowWhen(ref.opt);
      }
    }

    for (const opt of options) {
      const group = document.createElement('div');
      group.className = 'option-group';

      if (opt.type === 'toggle') {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'toggle-row';
        row.setAttribute('role', 'switch');
        row.setAttribute('aria-checked', String(Boolean(config[opt.key])));
        row.innerHTML = `<span class="toggle-row-label">${escapeHtml(opt.label)}</span><span class="toggle-switch" aria-hidden="true"></span>`;
        row.addEventListener('click', () => {
          config[opt.key] = !config[opt.key];
          row.setAttribute('aria-checked', String(Boolean(config[opt.key])));
          updateVisibility();
        });
        group.appendChild(row);
      } else {
        const label = document.createElement('div');
        label.className = 'option-label';
        label.textContent = opt.label;
        group.appendChild(label);

        const seg = document.createElement('div');
        seg.className = 'segmented-control';
        seg.setAttribute('role', 'radiogroup');
        seg.setAttribute('aria-label', opt.label);

        const buttons = [];
        for (const choice of opt.options || []) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'segmented-btn';
          btn.setAttribute('role', 'radio');
          const isActive = config[opt.key] === choice.value;
          btn.setAttribute('aria-checked', String(isActive));
          if (isActive) btn.classList.add('is-active');
          btn.textContent = choice.label;
          btn.addEventListener('click', () => {
            config[opt.key] = choice.value;
            for (const b of buttons) {
              const active = b.dataset.val === String(choice.value);
              b.classList.toggle('is-active', active);
              b.setAttribute('aria-checked', String(active));
            }
            updateVisibility();
          });
          btn.dataset.val = String(choice.value);
          buttons.push(btn);
          seg.appendChild(btn);
        }
        group.appendChild(seg);
      }

      groupRefs.push({ opt, el: group });
      bodyEl.appendChild(group);
    }

    updateVisibility();

    const footerEl = document.createElement('div');
    footerEl.style.display = 'flex';
    footerEl.style.flexDirection = 'column';
    footerEl.style.gap = '8px';

    if (game.supportsRoom && typeof onOpenRoom === 'function') {
      const roomBtn = document.createElement('button');
      roomBtn.type = 'button';
      roomBtn.className = 'btn-jade';
      roomBtn.textContent = 'Tạo / Vào phòng nhiều máy';
      roomBtn.addEventListener('click', () => {
        closeSheet();
        onOpenRoom(game);
      });
      footerEl.appendChild(roomBtn);
    }

    const startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = 'btn-primary';
    startBtn.textContent = startLabel;
    startBtn.addEventListener('click', () => {
      closeSheet();
      if (typeof onStart === 'function') {
        onStart({ ...config });
      }
    });
    footerEl.appendChild(startBtn);

    openSheet({
      title: game.name,
      subtitle: `${game.playersLabel} · ${game.durationLabel}`,
      iconHtml: game.iconSvg || '',
      bodyEl,
      footerEl
    });
  }

  function openRulesSheet({ game }) {
    const bodyEl = document.createElement('div');
    bodyEl.className = 'rules-content';
    bodyEl.innerHTML = game.rulesHtml || '<p>Chưa có hướng dẫn cho trò chơi này.</p>';

    const footerEl = document.createElement('button');
    footerEl.type = 'button';
    footerEl.className = 'btn-secondary';
    footerEl.textContent = 'Đã hiểu';
    footerEl.addEventListener('click', () => closeSheet());

    openSheet({
      title: `Luật chơi ${game.name}`,
      subtitle: game.subtitle || '',
      iconHtml: game.iconSvg || '',
      bodyEl,
      footerEl
    });
  }

  function openGameOverSheet({ game, result = 'pvp', title, subtitle = '', summary = '', onRematch, onChangeSetup, onLobby }) {
    const bodyEl = document.createElement('div');
    bodyEl.className = 'gameover-hero';

    const emblemKey = EMBLEM_ICONS[result] ? result : 'pvp';
    const emblem = document.createElement('div');
    emblem.className = `gameover-emblem is-${emblemKey}`;
    emblem.innerHTML = EMBLEM_ICONS[emblemKey];
    bodyEl.appendChild(emblem);

    const h = document.createElement('h3');
    h.className = 'gameover-title';
    h.textContent = title || 'Kết thúc ván cờ';
    bodyEl.appendChild(h);

    if (subtitle) {
      const sub = document.createElement('p');
      sub.className = 'gameover-subtitle';
      sub.textContent = subtitle;
      bodyEl.appendChild(sub);
    }

    if (summary) {
      const sum = document.createElement('div');
      sum.className = 'gameover-summary';
      sum.textContent = summary;
      bodyEl.appendChild(sum);
    }

    const footerEl = document.createElement('div');
    footerEl.style.display = 'flex';
    footerEl.style.flexDirection = 'column';
    footerEl.style.gap = '8px';

    const rematchBtn = document.createElement('button');
    rematchBtn.type = 'button';
    rematchBtn.className = 'btn-primary';
    rematchBtn.textContent = 'Chơi lại';
    rematchBtn.addEventListener('click', () => {
      closeSheet();
      if (typeof onRematch === 'function') onRematch();
    });
    footerEl.appendChild(rematchBtn);

    const row = document.createElement('div');
    row.className = 'sheet-footer-row';

    const setupBtn = document.createElement('button');
    setupBtn.type = 'button';
    setupBtn.className = 'btn-secondary';
    setupBtn.textContent = 'Đổi cài đặt';
    setupBtn.addEventListener('click', () => {
      closeSheet();
      if (typeof onChangeSetup === 'function') onChangeSetup();
    });

    const lobbyBtn = document.createElement('button');
    lobbyBtn.type = 'button';
    lobbyBtn.className = 'btn-secondary';
    lobbyBtn.textContent = 'Về sảnh';
    lobbyBtn.addEventListener('click', () => {
      closeSheet();
      if (typeof onLobby === 'function') onLobby();
    });

    row.appendChild(setupBtn);
    row.appendChild(lobbyBtn);
    footerEl.appendChild(row);

    openSheet({
      title: '',
      bodyEl,
      footerEl,
      showClose: false,
      onDismiss: () => {}
    });
  }

  function openChoiceModal({ title = 'Chọn một tùy chọn', choices = [] }) {
    return new Promise((resolve) => {
      let settled = false;
      const fallbackVal = choices.length > 0 ? choices[0].value : '';
      const finish = (val) => {
        if (settled) return;
        settled = true;
        resolve(val);
      };

      const bodyEl = document.createElement('div');
      bodyEl.className = 'choice-grid';

      for (const ch of choices) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'choice-btn';
        if (ch.iconHtml) {
          const ic = document.createElement('div');
          ic.className = 'choice-btn-icon';
          ic.innerHTML = ch.iconHtml;
          btn.appendChild(ic);
        }
        const lbl = document.createElement('span');
        lbl.textContent = ch.label;
        btn.appendChild(lbl);
        btn.addEventListener('click', () => {
          closeSheet();
          finish(ch.value);
        });
        bodyEl.appendChild(btn);
      }

      openSheet({
        title,
        bodyEl,
        showClose: false,
        onDismiss: () => finish(fallbackVal)
      });
    });
  }

  function openConfirm({ title = 'Xác nhận', message = '', confirmLabel = 'Đồng ý', cancelLabel = 'Hủy', danger = false }) {
    return new Promise((resolve) => {
      let settled = false;
      const finish = (val) => {
        if (settled) return;
        settled = true;
        resolve(val);
      };

      const bodyEl = document.createElement('p');
      bodyEl.className = 'confirm-message';
      bodyEl.textContent = message;

      const footerEl = document.createElement('div');
      footerEl.className = 'sheet-footer-row';

      const cancelBtn = document.createElement('button');
      cancelBtn.type = 'button';
      cancelBtn.className = 'btn-secondary';
      cancelBtn.textContent = cancelLabel;
      cancelBtn.addEventListener('click', () => {
        closeSheet();
        finish(false);
      });

      const okBtn = document.createElement('button');
      okBtn.type = 'button';
      okBtn.className = danger ? 'btn-danger' : 'btn-primary';
      okBtn.textContent = confirmLabel;
      okBtn.addEventListener('click', () => {
        closeSheet();
        finish(true);
      });

      footerEl.appendChild(cancelBtn);
      footerEl.appendChild(okBtn);

      openSheet({
        title,
        bodyEl,
        footerEl,
        onDismiss: () => finish(false)
      });
    });
  }

  function openAccountSheet({ accountApi, storageApi, audioApi, table3dApi = null, gameList = [], onChanged = null }) {
    let activeTab = 'profile';
    let authView = null; // null | 'login' | 'register'
    const wrapper = document.createElement('div');
    wrapper.className = 'account-sheet-wrap';

    const tabsEl = document.createElement('div');
    tabsEl.className = 'sheet-tabs';
    tabsEl.setAttribute('role', 'tablist');

    const contentEl = document.createElement('div');
    contentEl.className = 'account-sheet-content';

    wrapper.appendChild(tabsEl);
    wrapper.appendChild(contentEl);

    const sheetRef = openSheet({
      title: 'Tài khoản',
      subtitle: 'Lưu thành tích, thời gian chơi & cài đặt',
      bodyEl: wrapper
    });

    function notifyChange(newlyUnlocked = []) {
      if (typeof onChanged === 'function') onChanged(newlyUnlocked);
    }

    function updateSheetHeader() {
      const user = accountApi.getActiveUser();
      if (sheetRef?.titleEl) {
        sheetRef.titleEl.textContent = `${user.avatar} ${user.displayName}`;
      }
      if (sheetRef?.subtitleEl) {
        sheetRef.subtitleEl.textContent = user.isGuest
          ? 'Chế độ khách · Lưu trên thiết bị này'
          : `@${user.username} · Đã ghi danh Hội Quán`;
      }
    }

    function renderTabs() {
      tabsEl.innerHTML = '';
      const defs = [
        { id: 'profile', label: 'Hồ sơ' },
        { id: 'achievements', label: 'Thành tựu' },
        { id: 'history', label: 'Lịch sử' }
      ];
      for (const t of defs) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `sheet-tab-btn${activeTab === t.id ? ' is-active' : ''}`;
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(activeTab === t.id));
        btn.textContent = t.label;
        btn.addEventListener('click', () => {
          activeTab = t.id;
          authView = null;
          render();
        });
        tabsEl.appendChild(btn);
      }
    }

    function computeTotals() {
      const allStats = storageApi.getAllStats();
      let played = 0;
      let wins = 0;
      for (const s of Object.values(allStats || {})) {
        played += Number(s?.played) || 0;
        wins += Number(s?.wins) || 0;
      }
      return { played, wins };
    }

    function renderAvatarPicker(selectedAvatar, onPick) {
      const grid = document.createElement('div');
      grid.className = 'avatar-picker';
      for (const av of accountApi.AVATARS) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = `avatar-opt${av === selectedAvatar ? ' is-active' : ''}`;
        btn.textContent = av;
        btn.setAttribute('aria-label', `Chọn biểu tượng ${av}`);
        btn.addEventListener('click', () => {
          for (const b of grid.querySelectorAll('.avatar-opt')) b.classList.remove('is-active');
          btn.classList.add('is-active');
          onPick(av);
        });
        grid.appendChild(btn);
      }
      return grid;
    }

    function renderAuthForm(mode) {
      contentEl.innerHTML = '';
      const backBtn = document.createElement('button');
      backBtn.type = 'button';
      backBtn.className = 'inline-back-btn';
      backBtn.textContent = '← Quay lại hồ sơ';
      backBtn.addEventListener('click', () => {
        authView = null;
        renderProfileTab();
      });
      contentEl.appendChild(backBtn);

      const form = document.createElement('form');
      form.className = 'account-form';

      const heading = document.createElement('h4');
      heading.className = 'section-heading';
      heading.textContent = mode === 'register' ? 'Ghi danh tài khoản mới' : 'Đăng nhập tài khoản';
      form.appendChild(heading);

      let chosenAvatar = accountApi.getActiveUser().avatar || '🪷';

      if (mode === 'register') {
        const avLabel = document.createElement('div');
        avLabel.className = 'option-label';
        avLabel.textContent = 'Chọn biểu tượng';
        form.appendChild(avLabel);
        form.appendChild(renderAvatarPicker(chosenAvatar, (av) => { chosenAvatar = av; }));
      }

      const userLabel = document.createElement('label');
      userLabel.className = 'field-group';
      userLabel.innerHTML = `<span class="field-label">Tên đăng nhập (không dấu cách)</span><input type="text" class="text-input" name="username" maxlength="24" placeholder="vd: minh_co" required autocomplete="username">`;
      form.appendChild(userLabel);

      let displayInput = null;
      if (mode === 'register') {
        const dispLabel = document.createElement('label');
        dispLabel.className = 'field-group';
        dispLabel.innerHTML = `<span class="field-label">Tên hiển thị</span><input type="text" class="text-input" name="displayName" maxlength="32" placeholder="vd: Minh Quân">`;
        displayInput = dispLabel.querySelector('input');
        form.appendChild(dispLabel);
      }

      const pinLabel = document.createElement('label');
      pinLabel.className = 'field-group';
      pinLabel.innerHTML = `<span class="field-label">${mode === 'register' ? 'Mã PIN bảo vệ (tùy chọn, 4–8 ký tự)' : 'Mã PIN (nếu đã đặt)'}</span><input type="password" class="text-input" name="pin" maxlength="8" placeholder="••••" autocomplete="current-password">`;
      form.appendChild(pinLabel);

      let migrateChecked = true;
      if (mode === 'register' && accountApi.getActiveUser().isGuest) {
        const migBtn = document.createElement('button');
        migBtn.type = 'button';
        migBtn.className = 'toggle-row';
        migBtn.setAttribute('role', 'switch');
        migBtn.setAttribute('aria-checked', 'true');
        migBtn.innerHTML = '<span class="toggle-row-label">Giữ lại thành tích &amp; giờ chơi của Khách</span><span class="toggle-switch" aria-hidden="true"></span>';
        migBtn.addEventListener('click', () => {
          migrateChecked = !migrateChecked;
          migBtn.setAttribute('aria-checked', String(migrateChecked));
        });
        form.appendChild(migBtn);
      }

      const errEl = document.createElement('p');
      errEl.className = 'form-error';
      errEl.hidden = true;
      form.appendChild(errEl);

      const submitBtn = document.createElement('button');
      submitBtn.type = 'submit';
      submitBtn.className = mode === 'register' ? 'btn-jade' : 'btn-primary';
      submitBtn.textContent = mode === 'register' ? 'Tạo tài khoản' : 'Đăng nhập';
      form.appendChild(submitBtn);

      const switchRow = document.createElement('button');
      switchRow.type = 'button';
      switchRow.className = 'btn-secondary';
      switchRow.textContent = mode === 'register' ? 'Đã có tài khoản? Đăng nhập' : 'Chưa có tài khoản? Đăng ký mới';
      switchRow.addEventListener('click', () => {
        authView = mode === 'register' ? 'login' : 'register';
        renderAuthForm(authView);
      });
      form.appendChild(switchRow);

      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = form.querySelector('input[name="username"]').value;
        const pin = form.querySelector('input[name="pin"]').value;
        if (mode === 'register') {
          const displayName = displayInput ? displayInput.value : '';
          const res = accountApi.register({
            username,
            displayName,
            pin,
            avatar: chosenAvatar,
            migrateGuest: migrateChecked
          });
          if (!res.ok) {
            errEl.textContent = res.error;
            errEl.hidden = false;
            return;
          }
          showToast(`Chào mừng ${res.user.displayName}!`);
          authView = null;
          notifyChange(res.newlyUnlocked || []);
          render();
        } else {
          const res = accountApi.login({ username, pin });
          if (!res.ok) {
            errEl.textContent = res.error;
            errEl.hidden = false;
            return;
          }
          showToast(`Đã đăng nhập: ${res.user.displayName}`);
          authView = null;
          notifyChange([]);
          render();
        }
      });

      contentEl.appendChild(form);

      // Existing local accounts quick list on login
      const accounts = accountApi.listAccounts();
      if (mode === 'login' && accounts.length > 0) {
        const listBox = document.createElement('div');
        listBox.className = 'account-switcher-list';
        const lbl = document.createElement('div');
        lbl.className = 'option-label';
        lbl.textContent = 'Tài khoản có sẵn trên máy';
        listBox.appendChild(lbl);
        for (const acc of accounts) {
          const row = document.createElement('button');
          row.type = 'button';
          row.className = 'account-mini-row';
          row.innerHTML = `<span class="account-mini-avatar">${escapeHtml(acc.avatar)}</span><span class="account-mini-info"><strong>${escapeHtml(acc.displayName)}</strong><small>@${escapeHtml(acc.username)} · ${accountApi.formatDuration(acc.totalPlaySec)}${acc.hasPin ? ' · Có PIN' : ''}</small></span>`;
          row.addEventListener('click', () => {
            form.querySelector('input[name="username"]').value = acc.username;
            if (!acc.hasPin) {
              const res = accountApi.login({ username: acc.username, pin: '' });
              if (res.ok) {
                showToast(`Đã chuyển sang ${res.user.displayName}`);
                authView = null;
                notifyChange([]);
                render();
              }
            } else {
              form.querySelector('input[name="pin"]').focus();
            }
          });
          listBox.appendChild(row);
        }
        contentEl.appendChild(listBox);
      }
    }

    function renderProfileTab() {
      if (authView) {
        renderAuthForm(authView);
        return;
      }

      contentEl.innerHTML = '';
      const user = accountApi.getActiveUser();
      const totals = computeTotals();
      const achProg = accountApi.getAchievementProgress();

      // Quick stats grid
      const statsGrid = document.createElement('div');
      statsGrid.className = 'stat-grid';
      statsGrid.innerHTML = `
        <div class="stat-tile">
          <div class="stat-tile-val">${escapeHtml(accountApi.formatDuration(user.totalPlaySec))}</div>
          <div class="stat-tile-label">Thời gian chơi</div>
        </div>
        <div class="stat-tile">
          <div class="stat-tile-val">${totals.played}</div>
          <div class="stat-tile-label">Tổng số trận</div>
        </div>
        <div class="stat-tile">
          <div class="stat-tile-val">${totals.wins}</div>
          <div class="stat-tile-label">Trận thắng</div>
        </div>
        <div class="stat-tile">
          <div class="stat-tile-val">${user.bestStreak}</div>
          <div class="stat-tile-label">Chuỗi thắng cao nhất</div>
        </div>
      `;
      contentEl.appendChild(statsGrid);

      // Profile edit card
      const editBox = document.createElement('div');
      editBox.className = 'account-section';
      let draftAvatar = user.avatar;
      const lblAv = document.createElement('div');
      lblAv.className = 'option-label';
      lblAv.textContent = 'Biểu tượng đại diện';
      editBox.appendChild(lblAv);
      editBox.appendChild(renderAvatarPicker(draftAvatar, (av) => { draftAvatar = av; }));

      const nameRow = document.createElement('div');
      nameRow.className = 'profile-name-row';
      nameRow.innerHTML = `<input type="text" class="text-input" maxlength="32" value="${escapeHtml(user.displayName)}" aria-label="Tên hiển thị" placeholder="Tên hiển thị"><button type="button" class="btn-primary profile-save-btn">Lưu</button>`;
      const nameInput = nameRow.querySelector('input');
      nameRow.querySelector('button').addEventListener('click', () => {
        accountApi.updateProfile({ displayName: nameInput.value, avatar: draftAvatar });
        showToast('Đã cập nhật hồ sơ');
        updateSheetHeader();
        notifyChange([]);
      });
      editBox.appendChild(nameRow);
      contentEl.appendChild(editBox);

      // 3D Tabletop Character Persona Picker
      if (table3dApi && Array.isArray(table3dApi.CHARACTERS)) {
        const charBox = document.createElement('div');
        charBox.className = 'account-section';
        const charLabel = document.createElement('div');
        charLabel.className = 'option-label';
        charLabel.textContent = 'Nhân vật người que ngồi bàn POV';
        charBox.appendChild(charLabel);

        const charGrid = document.createElement('div');
        charGrid.className = 'character-picker-grid';
        const currentCharId = user.characterId || 'scholar';

        for (const c of table3dApi.CHARACTERS) {
          const card = document.createElement('button');
          card.type = 'button';
          const isSelected = c.id === currentCharId;
          card.className = `character-card${isSelected ? ' is-selected' : ''}`;
          card.setAttribute('aria-pressed', String(isSelected));
          card.innerHTML = `
            <span class="character-card-art" aria-hidden="true">${table3dApi.renderCharacterSvg(c.id, 'idle')}</span>
            <span class="character-card-name">${escapeHtml(c.name)}</span>
            <span class="character-card-title">${escapeHtml(c.title)}</span>
          `;
          card.addEventListener('click', () => {
            accountApi.updateProfile({ characterId: c.id });
            for (const btn of charGrid.querySelectorAll('.character-card')) {
              btn.classList.remove('is-selected');
              btn.setAttribute('aria-pressed', 'false');
            }
            card.classList.add('is-selected');
            card.setAttribute('aria-pressed', 'true');
            showToast(`Đã chọn nhân vật: ${c.name}`, 1600);
            notifyChange([]);
          });
          charGrid.appendChild(card);
        }

        charBox.appendChild(charGrid);
        contentEl.appendChild(charBox);
      }

      // Haptics toggle inside Account/Settings sheet
      if (audioApi) {
        const hapBtn = document.createElement('button');
        hapBtn.type = 'button';
        hapBtn.className = 'toggle-row';
        hapBtn.setAttribute('role', 'switch');
        hapBtn.setAttribute('aria-checked', String(audioApi.isHapticsEnabled()));
        hapBtn.innerHTML = '<span class="toggle-row-label">Rung phản hồi khi chạm bàn cờ</span><span class="toggle-switch" aria-hidden="true"></span>';
        hapBtn.addEventListener('click', () => {
          const next = audioApi.setHapticsEnabled(!audioApi.isHapticsEnabled());
          hapBtn.setAttribute('aria-checked', String(next));
          showToast(next ? 'Đã bật rung phản hồi' : 'Đã tắt rung phản hồi', 1500);
        });
        contentEl.appendChild(hapBtn);
      }

      // Account auth callout / controls
      const authBox = document.createElement('div');
      authBox.className = 'account-callout';
      if (user.isGuest) {
        authBox.innerHTML = `<div class="callout-title">Ghi danh Hội Quán (${achProg.unlocked}/${achProg.total} thành tựu)</div><p class="callout-desc">Tạo tài khoản cá nhân ngay trên thiết bị để mở khóa huy hiệu và tách riêng lịch sử chơi.</p>`;
        const row = document.createElement('div');
        row.className = 'sheet-footer-row';
        const regBtn = document.createElement('button');
        regBtn.type = 'button';
        regBtn.className = 'btn-jade';
        regBtn.textContent = 'Đăng ký';
        regBtn.addEventListener('click', () => {
          authView = 'register';
          renderAuthForm('register');
        });
        const logBtn = document.createElement('button');
        logBtn.type = 'button';
        logBtn.className = 'btn-secondary';
        logBtn.textContent = 'Đăng nhập';
        logBtn.addEventListener('click', () => {
          authView = 'login';
          renderAuthForm('login');
        });
        row.appendChild(regBtn);
        row.appendChild(logBtn);
        authBox.appendChild(row);
      } else {
        authBox.innerHTML = `<div class="callout-title">Tài khoản @${escapeHtml(user.username)}</div><p class="callout-desc">Bạn đã mở khóa ${achProg.unlocked}/${achProg.total} thành tựu. Có thể chuyển tài khoản hoặc đăng xuất về chế độ Khách.</p>`;
        const row = document.createElement('div');
        row.className = 'sheet-footer-row';
        const switchBtn = document.createElement('button');
        switchBtn.type = 'button';
        switchBtn.className = 'btn-secondary';
        switchBtn.textContent = 'Đổi tài khoản';
        switchBtn.addEventListener('click', () => {
          authView = 'login';
          renderAuthForm('login');
        });
        const outBtn = document.createElement('button');
        outBtn.type = 'button';
        outBtn.className = 'btn-danger';
        outBtn.textContent = 'Đăng xuất';
        outBtn.addEventListener('click', () => {
          accountApi.logout();
          showToast('Đã chuyển về chế độ Khách');
          notifyChange([]);
          render();
        });
        row.appendChild(switchBtn);
        row.appendChild(outBtn);
        authBox.appendChild(row);
      }
      contentEl.appendChild(authBox);

      // Backup & Restore Box
      const backupBox = document.createElement('div');
      backupBox.className = 'backup-box';
      backupBox.innerHTML = `
        <div class="option-label">Sao lưu &amp; khôi phục mã hồ sơ</div>
        <p class="backup-hint">Sao chép mã Base64 để mang thành tích sang máy khác hoặc cất giữ an toàn.</p>
        <textarea class="text-area" rows="2" placeholder="Nhấn 'Tạo mã sao lưu' hoặc dán mã cần khôi phục vào đây..."></textarea>
        <p class="form-error" hidden></p>
        <div class="sheet-footer-row">
          <button type="button" class="btn-secondary btn-export">Tạo &amp; chép mã</button>
          <button type="button" class="btn-secondary btn-import">Khôi phục mã</button>
        </div>
      `;
      const ta = backupBox.querySelector('textarea');
      const err = backupBox.querySelector('.form-error');
      backupBox.querySelector('.btn-export').addEventListener('click', async () => {
        err.hidden = true;
        const code = accountApi.exportProfileCode();
        ta.value = code;
        const copied = await copyTextSafe(code);
        showToast(copied ? 'Đã tạo & sao chép mã sao lưu!' : 'Đã tạo mã sao lưu trong ô bên dưới.');
      });
      backupBox.querySelector('.btn-import').addEventListener('click', () => {
        const res = accountApi.importProfileCode(ta.value);
        if (!res.ok) {
          err.textContent = res.error;
          err.hidden = false;
          return;
        }
        err.hidden = true;
        showToast(`Đã khôi phục hồ sơ: ${res.user.displayName}`);
        notifyChange([]);
        render();
      });
      contentEl.appendChild(backupBox);
    }

    function renderAchievementsTab() {
      contentEl.innerHTML = '';
      const prog = accountApi.getAchievementProgress();
      const pct = prog.total > 0 ? Math.round((prog.unlocked / prog.total) * 100) : 0;

      const summary = document.createElement('div');
      summary.className = 'ach-summary';
      summary.innerHTML = `
        <div class="ach-summary-row">
          <strong>${prog.unlocked}/${prog.total} thành tựu đã mở</strong>
          <span>${pct}%</span>
        </div>
        <div class="ach-progress-bar"><div class="ach-progress-fill" style="width:${pct}%"></div></div>
      `;
      contentEl.appendChild(summary);

      const list = document.createElement('div');
      list.className = 'achievement-list';
      for (const item of prog.items) {
        const card = document.createElement('div');
        card.className = `achievement-item${item.unlocked ? ' is-unlocked' : ' is-locked'}`;
        const progressText = item.id === 'time_10m' || item.id === 'time_60m'
          ? `${accountApi.formatDuration(item.current)} / ${accountApi.formatDuration(item.target)}`
          : `${item.current}/${item.target}`;
        card.innerHTML = `
          <div class="ach-icon" aria-hidden="true">${escapeHtml(item.icon)}</div>
          <div class="ach-body">
            <div class="ach-title-row">
              <strong class="ach-title">${escapeHtml(item.title)}</strong>
              <span class="ach-badge">${item.unlocked ? 'Đã mở' : escapeHtml(progressText)}</span>
            </div>
            <p class="ach-desc">${escapeHtml(item.desc)}</p>
          </div>
        `;
        list.appendChild(card);
      }
      contentEl.appendChild(list);
    }

    function renderHistoryTab() {
      contentEl.innerHTML = '';
      const user = accountApi.getActiveUser();
      const history = Array.isArray(user.history) ? user.history : [];
      if (history.length === 0) {
        const empty = document.createElement('div');
        empty.className = 'empty-state';
        empty.innerHTML = '<div class="empty-icon">🍵</div><p>Chưa có ván đấu nào được ghi nhận. Hãy chọn một bàn cờ để khai cuộc!</p>';
        contentEl.appendChild(empty);
        return;
      }

      const resultMeta = {
        win: { label: 'Thắng', cls: 'is-win' },
        loss: { label: 'Thua', cls: 'is-loss' },
        draw: { label: 'Hòa', cls: 'is-draw' },
        pvp: { label: 'Tụ họp', cls: 'is-pvp' }
      };

      const list = document.createElement('div');
      list.className = 'history-list';
      for (const h of history) {
        const r = resultMeta[h.result] || resultMeta.pvp;
        const gObj = gameList.find((g) => g.id === h.gameId);
        const title = h.gameName || gObj?.name || h.gameId || 'Trò chơi';
        const dur = h.durationSec > 0 ? accountApi.formatDuration(h.durationSec) : '';
        const rel = formatRelativeTime(h.playedAt);
        const meta = [h.modeLabel, dur, rel].filter(Boolean).join(' · ');

        const item = document.createElement('div');
        item.className = 'history-item';
        item.innerHTML = `
          <div class="history-info">
            <div class="history-title">${escapeHtml(title)}</div>
            <div class="history-meta">${escapeHtml(meta)}</div>
          </div>
          <span class="history-badge ${r.cls}">${r.label}</span>
        `;
        list.appendChild(item);
      }
      contentEl.appendChild(list);
    }

    function render() {
      updateSheetHeader();
      renderTabs();
      if (activeTab === 'profile') renderProfileTab();
      else if (activeTab === 'achievements') renderAchievementsTab();
      else renderHistoryTab();
    }

    render();
  }

  function openRoomSheet({
    roomApi,
    games = [],
    defaultGameId = 'werewolf',
    currentUser = null,
    onLaunchRoomGame,
    onRoomCreated = null,
    initialJoinCode = ''
  }) {
    const roomGames = games.filter((g) => g && g.supportsRoom);
    const selectableGames = roomGames.length > 0 ? roomGames : games;
    let selectedGameId = selectableGames.some((g) => g.id === defaultGameId)
      ? defaultGameId
      : (selectableGames[0]?.id || 'werewolf');
    let tab = initialJoinCode ? 'join' : 'create';
    let unsubs = [];

    function clearSubs() {
      for (const u of unsubs) {
        try { u(); } catch { /* ignore */ }
      }
      unsubs = [];
    }

    const bodyEl = document.createElement('div');
    bodyEl.className = 'room-sheet-wrap';

    const sheetRef = openSheet({
      title: 'Phòng nhiều máy',
      subtitle: 'Chơi cùng bạn bè qua mã phòng P2P hoặc nhiều tab',
      bodyEl,
      onDismiss: () => {
        clearSubs();
        const active = roomApi.getSession();
        if (active) {
          showToast(`Vẫn đang giữ phòng ${active.roomCode}`, 2000);
        }
      }
    });

    function transportLabel(t) {
      if (t === 'p2p') return { text: 'Trực tuyến P2P', cls: 'is-p2p' };
      if (t === 'hybrid') return { text: 'P2P + Nội bộ', cls: 'is-hybrid' };
      return { text: 'Nội bộ trình duyệt', cls: 'is-local' };
    }

    function renderWaitingRoom(session) {
      clearSubs();
      bodyEl.innerHTML = '';

      if (sheetRef?.titleEl) sheetRef.titleEl.textContent = `Phòng ${session.roomCode}`;
      if (sheetRef?.subtitleEl) {
        sheetRef.subtitleEl.textContent = session.isHost
          ? 'Bạn là chủ phòng · Chia sẻ mã để mời bạn bè'
          : 'Đang kết nối với phòng chờ';
      }

      // Room Code Card
      const codeCard = document.createElement('div');
      codeCard.className = 'room-code-card';
      const tp = transportLabel(session.transport);
      codeCard.innerHTML = `
        <div class="room-code-top">
          <span class="option-label">Mã phòng</span>
          <span class="transport-pill ${tp.cls}" id="room-transport-pill">${tp.text}</span>
        </div>
        <button type="button" class="room-code-display" title="Chạm để sao chép mã phòng">${escapeHtml(session.roomCode)}</button>
        <button type="button" class="btn-secondary room-copy-link-btn">Sao chép link mời</button>
      `;

      codeCard.querySelector('.room-code-display').addEventListener('click', async () => {
        const ok = await copyTextSafe(session.roomCode);
        showToast(ok ? `Đã sao chép mã phòng ${session.roomCode}` : session.roomCode);
      });
      codeCard.querySelector('.room-copy-link-btn').addEventListener('click', async () => {
        const url = session.getInviteUrl();
        const ok = await copyTextSafe(url);
        showToast(ok ? 'Đã sao chép link mời!' : url);
      });
      bodyEl.appendChild(codeCard);

      // Roster
      const rosterBox = document.createElement('div');
      rosterBox.className = 'room-roster-box';
      const rosterTitle = document.createElement('div');
      rosterTitle.className = 'option-label';
      const rosterList = document.createElement('div');
      rosterList.className = 'room-roster';
      rosterBox.appendChild(rosterTitle);
      rosterBox.appendChild(rosterList);
      bodyEl.appendChild(rosterBox);

      function paintRoster(list) {
        rosterTitle.textContent = `Người chơi trong phòng (${list.length})`;
        rosterList.innerHTML = '';
        for (const p of list) {
          const row = document.createElement('div');
          row.className = 'room-player-row';
          const isMe = p.id === session.myId;
          row.innerHTML = `
            <span class="room-player-avatar" aria-hidden="true">${escapeHtml(p.avatar || '🪷')}</span>
            <span class="room-player-name">${escapeHtml(p.name)}${isMe ? ' (Bạn)' : ''}</span>
            ${p.isHost ? '<span class="room-host-badge">Chủ phòng</span>' : ''}
            <span class="room-conn-dot ${p.connected === false ? 'is-off' : 'is-on'}" aria-hidden="true"></span>
          `;
          rosterList.appendChild(row);
        }
      }

      paintRoster(session.players || []);

      unsubs.push(session.onPlayersChange((list) => {
        paintRoster(list);
      }));

      if (typeof session.onTransportChange === 'function') {
        unsubs.push(session.onTransportChange((t) => {
          const pill = codeCard.querySelector('#room-transport-pill');
          if (pill) {
            const info = transportLabel(t);
            pill.className = `transport-pill ${info.cls}`;
            pill.textContent = info.text;
          }
        }));
      }

      if (session.isHost) {
        const pickerGroup = document.createElement('div');
        pickerGroup.className = 'option-group';
        const pickerLabel = document.createElement('label');
        pickerLabel.className = 'option-label';
        pickerLabel.textContent = 'Chọn trò chơi bắt đầu';
        const select = document.createElement('select');
        select.className = 'text-input';
        for (const g of selectableGames) {
          const opt = document.createElement('option');
          opt.value = g.id;
          opt.textContent = `${g.name} (${g.playersLabel})`;
          if (g.id === (session.getGameId?.() || selectedGameId)) {
            opt.selected = true;
            selectedGameId = g.id;
          }
          select.appendChild(opt);
        }
        select.addEventListener('change', () => {
          selectedGameId = select.value;
          session.setSelectedGame?.(selectedGameId);
        });
        pickerGroup.appendChild(pickerLabel);
        pickerGroup.appendChild(select);
        bodyEl.appendChild(pickerGroup);

        const startBtn = document.createElement('button');
        startBtn.type = 'button';
        startBtn.className = 'btn-jade';
        startBtn.textContent = 'Bắt đầu ván đấu';
        startBtn.addEventListener('click', () => {
          const g = selectableGames.find((x) => x.id === selectedGameId) || selectableGames[0];
          if (!g) return;
          const defaultCfg = {};
          for (const opt of g.setupOptions || []) {
            defaultCfg[opt.key] = opt.defaultValue;
          }
          session.startGame(g.id, defaultCfg);
          clearSubs();
          closeSheet();
          if (typeof onLaunchRoomGame === 'function') {
            onLaunchRoomGame(g, session, defaultCfg);
          }
        });
        bodyEl.appendChild(startBtn);
      } else {
        const waitBanner = document.createElement('div');
        waitBanner.className = 'room-waiting-banner';
        waitBanner.innerHTML = '<span class="thinking-dots" aria-hidden="true"><span></span><span></span><span></span></span><span>Đang chờ chủ phòng bắt đầu...</span>';
        bodyEl.appendChild(waitBanner);

        unsubs.push(session.onGameStart(({ gameId, config }) => {
          const g = games.find((x) => x.id === gameId);
          if (!g) return;
          clearSubs();
          closeSheet();
          if (typeof onLaunchRoomGame === 'function') {
            onLaunchRoomGame(g, session, config || {});
          }
        }));
      }

      const leaveBtn = document.createElement('button');
      leaveBtn.type = 'button';
      leaveBtn.className = 'btn-danger';
      leaveBtn.textContent = 'Rời phòng';
      leaveBtn.addEventListener('click', () => {
        clearSubs();
        session.leave();
        tab = 'create';
        renderEntryView();
      });
      bodyEl.appendChild(leaveBtn);
    }

    function renderEntryView() {
      clearSubs();
      bodyEl.innerHTML = '';

      if (sheetRef?.titleEl) sheetRef.titleEl.textContent = 'Phòng nhiều máy';
      if (sheetRef?.subtitleEl) sheetRef.subtitleEl.textContent = 'Mỗi người một điện thoại hoặc thử nhanh trên 2 tab';

      const tabsEl = document.createElement('div');
      tabsEl.className = 'sheet-tabs';
      tabsEl.setAttribute('role', 'tablist');
      for (const t of [
        { id: 'create', label: 'Tạo phòng' },
        { id: 'join', label: 'Vào phòng' }
      ]) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = `sheet-tab-btn${tab === t.id ? ' is-active' : ''}`;
        b.setAttribute('role', 'tab');
        b.setAttribute('aria-selected', String(tab === t.id));
        b.textContent = t.label;
        b.addEventListener('click', () => {
          tab = t.id;
          renderEntryView();
        });
        tabsEl.appendChild(b);
      }
      bodyEl.appendChild(tabsEl);

      if (tab === 'create') {
        const box = document.createElement('div');
        box.className = 'account-form';

        const desc = document.createElement('p');
        desc.className = 'confirm-message';
        desc.textContent = 'Tạo phòng mới để lấy mã 5 ký tự. Hỗ trợ kết nối WebRTC P2P qua Internet và đồng bộ tức thì giữa các tab cùng trình duyệt.';
        box.appendChild(desc);

        const gGroup = document.createElement('div');
        gGroup.className = 'option-group';
        const gLabel = document.createElement('label');
        gLabel.className = 'option-label';
        gLabel.textContent = 'Trò chơi dự kiến';
        const select = document.createElement('select');
        select.className = 'text-input';
        for (const g of selectableGames) {
          const opt = document.createElement('option');
          opt.value = g.id;
          opt.textContent = `${g.name} (${g.playersLabel})`;
          if (g.id === selectedGameId) opt.selected = true;
          select.appendChild(opt);
        }
        select.addEventListener('change', () => { selectedGameId = select.value; });
        gGroup.appendChild(gLabel);
        gGroup.appendChild(select);
        box.appendChild(gGroup);

        const createBtn = document.createElement('button');
        createBtn.type = 'button';
        createBtn.className = 'btn-jade';
        createBtn.textContent = 'Tạo phòng mới';
        createBtn.addEventListener('click', () => {
          const g = selectableGames.find((x) => x.id === selectedGameId);
          const session = roomApi.createRoom({
            gameId: selectedGameId,
            hostUser: currentUser,
            maxPlayers: g?.maxRoomPlayers || 12
          });
          if (typeof onRoomCreated === 'function') onRoomCreated(session);
          renderWaitingRoom(session);
        });
        box.appendChild(createBtn);
        bodyEl.appendChild(box);
      } else {
        const form = document.createElement('form');
        form.className = 'account-form';

        const codeLabel = document.createElement('label');
        codeLabel.className = 'field-group';
        codeLabel.innerHTML = `<span class="field-label">Nhập mã phòng (5 ký tự)</span><input type="text" class="text-input room-code-input" name="roomCode" maxlength="8" placeholder="VD: K7M9P" value="${escapeHtml(roomApi.normalizeCode(initialJoinCode))}" required autocomplete="off">`;
        form.appendChild(codeLabel);

        const errEl = document.createElement('p');
        errEl.className = 'form-error';
        errEl.hidden = true;
        form.appendChild(errEl);

        const joinBtn = document.createElement('button');
        joinBtn.type = 'submit';
        joinBtn.className = 'btn-jade';
        joinBtn.textContent = 'Vào phòng';
        form.appendChild(joinBtn);

        form.addEventListener('submit', (e) => {
          e.preventDefault();
          const raw = form.querySelector('input[name="roomCode"]').value;
          const clean = roomApi.normalizeCode(raw);
          if (clean.length < 4) {
            errEl.textContent = 'Mã phòng cần ít nhất 4 ký tự chữ hoặc số.';
            errEl.hidden = false;
            return;
          }
          const session = roomApi.joinRoom({ roomCode: clean, user: currentUser });
          if (!session) {
            errEl.textContent = 'Không thể vào phòng. Vui lòng kiểm tra lại mã.';
            errEl.hidden = false;
            return;
          }
          renderWaitingRoom(session);
        });
        bodyEl.appendChild(form);
      }
    }

    const existing = roomApi.getSession();
    if (existing) {
      renderWaitingRoom(existing);
    } else {
      renderEntryView();
    }
  }

  return {
    openSheet,
    closeSheet,
    showToast,
    openSetupSheet,
    openRulesSheet,
    openGameOverSheet,
    openChoiceModal,
    openConfirm,
    openAccountSheet,
    openRoomSheet,
    formatRelativeTime,
    escapeHtml
  };
})();

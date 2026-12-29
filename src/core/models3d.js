export const models3d = (() => {
  const INK = '#1E1510';

  function round1(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return 0;
    const r = Math.round(num * 10) / 10;
    return r === 0 ? 0 : r;
  }

  function escapeText(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function safeColor(val, fallback) {
    if (typeof val !== 'string') return fallback;
    const trimmed = val.trim();
    if (!trimmed) return fallback;
    if (/[;"'<>\\{}]/.test(trimmed) || /url\s*\(/i.test(trimmed) || /https?:/i.test(trimmed)) {
      return fallback;
    }
    return trimmed;
  }

  function shadeHex(hex, factor) {
    const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(hex);
    if (!m) return hex;
    let raw = m[1];
    if (raw.length === 3) {
      raw = raw[0] + raw[0] + raw[1] + raw[1] + raw[2] + raw[2];
    }
    const r = parseInt(raw.slice(0, 2), 16);
    const g = parseInt(raw.slice(2, 4), 16);
    const b = parseInt(raw.slice(4, 6), 16);
    const adj = (c) => Math.max(0, Math.min(255, Math.round(factor < 0 ? c * (1 + factor) : c + (255 - c) * factor)));
    const toHex = (c) => c.toString(16).padStart(2, '0');
    return `#${toHex(adj(r))}${toHex(adj(g))}${toHex(adj(b))}`;
  }

  function renderMonopolyHouse3D(color = '#1F9D55') {
    const base = safeColor(color, '#1F9D55');
    const roofLight = shadeHex(base, 0.16);
    const roofDark = shadeHex(base, -0.22);
    const wallLeft = '#FFF7E6';
    const wallRight = '#E6D4B3';

    return `<svg viewBox="0 0 24 24" aria-hidden="true">`
      + `<ellipse cx="12.6" cy="20.4" rx="8.8" ry="2.6" fill="rgba(30,21,16,0.28)"/>`
      + `<rect x="15.2" y="4.2" width="2.8" height="4.4" rx="0.5" fill="${roofDark}" stroke="${INK}" stroke-width="1.2"/>`
      + `<polygon points="5,12 12,15.6 12,20.8 5,17.2" fill="${wallLeft}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`
      + `<polygon points="12,15.6 19,12 19,17.2 12,20.8" fill="${wallRight}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`
      + `<polygon points="12,4.4 3.2,11.6 12,15.8" fill="${roofLight}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`
      + `<polygon points="12,4.4 20.8,11.6 12,15.8" fill="${roofDark}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`
      + `<polygon points="7.5,14.8 9.7,15.9 9.7,19.4 7.5,18.3" fill="${INK}"/>`
      + `<polygon points="14.2,15.6 16.8,14.3 16.8,16.5 14.2,17.8" fill="#BAE6FD" stroke="${INK}" stroke-width="0.9"/>`
      + `</svg>`;
  }

  function renderMonopolyHotel3D(color = '#DF2A22') {
    const base = safeColor(color, '#DF2A22');
    const faceLight = shadeHex(base, 0.14);
    const faceDark = shadeHex(base, -0.24);
    const topCap = '#F4B41A';

    return `<svg viewBox="0 0 28 28" aria-hidden="true">`
      + `<ellipse cx="14.6" cy="24.4" rx="10.8" ry="2.8" fill="rgba(30,21,16,0.3)"/>`
      + `<polygon points="4.2,14.4 14,19.2 14,24.8 4.2,20" fill="${faceLight}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`
      + `<polygon points="14,19.2 23.8,14.4 23.8,20 14,24.8" fill="${faceDark}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`
      + `<polygon points="4.2,14.4 14,9.8 23.8,14.4 14,19.2" fill="${topCap}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`
      + `<polygon points="7.2,6.8 14,10.2 14,17.4 7.2,14" fill="${faceLight}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`
      + `<polygon points="14,10.2 20.8,6.8 20.8,14 14,17.4" fill="${faceDark}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`
      + `<polygon points="7.2,6.8 14,3.6 20.8,6.8 14,10.2" fill="${topCap}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`
      + `<rect x="11.4" y="1.8" width="5.2" height="3.2" rx="0.8" fill="${topCap}" stroke="${INK}" stroke-width="1.1"/>`
      + `<polygon points="8.7,9.8 10.6,10.7 10.6,12.5 8.7,11.6" fill="#FFF7E6"/>`
      + `<polygon points="11.3,11 13.1,11.9 13.1,13.7 11.3,12.8" fill="#FFF7E6"/>`
      + `<polygon points="15.1,11.8 16.9,10.9 16.9,12.7 15.1,13.6" fill="#FDE68A"/>`
      + `<polygon points="17.6,10.6 19.3,9.7 19.3,11.5 17.6,12.4" fill="#FDE68A"/>`
      + `<polygon points="6.2,16.8 11.8,19.5 11.1,21.1 5.5,18.4" fill="#FFF7E6" stroke="${INK}" stroke-width="1"/>`
      + `<polygon points="7.4,20.2 10.2,21.6 10.2,22.9 7.4,21.5" fill="${INK}"/>`
      + `<polygon points="16.2,19.8 18.8,18.5 18.8,20.4 16.2,21.7" fill="#BAE6FD" stroke="${INK}" stroke-width="0.9"/>`
      + `<polygon points="19.8,18 22.1,16.9 22.1,18.8 19.8,19.9" fill="#BAE6FD" stroke="${INK}" stroke-width="0.9"/>`
      + `</svg>`;
  }

  function renderPawn3D(color, label = '', active = false) {
    const base = safeColor(color, '#1D6FE0');
    const light = shadeHex(base, 0.24);
    const dark = shadeHex(base, -0.26);
    const ringSvg = active
      ? `<ellipse cx="14" cy="27.2" rx="12.2" ry="4.9" fill="none" stroke="${INK}" stroke-width="3"/><ellipse cx="14" cy="27.2" rx="12.2" ry="4.9" fill="none" stroke="#F4B41A" stroke-width="1.9"/>`
      : '';
    const txt = String(label ?? '').trim().slice(0, 3);
    const labelSvg = txt
      ? `<text x="14" y="23.2" text-anchor="middle" fill="#FFF9EC" stroke="${INK}" stroke-width="0.6" paint-order="stroke" font-family="sans-serif" font-size="6.4" font-weight="900">${escapeText(txt)}</text>`
      : '';

    return `<svg viewBox="0 0 28 34" aria-hidden="true">`
      + `<ellipse cx="14.8" cy="29.4" rx="9.8" ry="3.2" fill="rgba(30,21,16,0.32)"/>`
      + ringSvg
      + `<path d="M5.4 25.4V27.6A8.6 3.4 0 0 0 22.6 27.6V25.4Z" fill="${dark}" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`
      + `<ellipse cx="14" cy="25.4" rx="8.6" ry="3.4" fill="${base}" stroke="${INK}" stroke-width="1.4"/>`
      + `<path d="M9.6 24.4C10 19.6 11.2 15.6 11.6 13.4H16.4C16.8 15.6 18 19.6 18.4 24.4A4.6 1.8 0 0 1 9.6 24.4Z" fill="${base}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"/>`
      + `<path d="M11.6 14.4C11.3 17.5 10.8 20.5 10.5 23.2" stroke="${light}" stroke-width="1.8" stroke-linecap="round" opacity="0.72"/>`
      + `<ellipse cx="14" cy="13.5" rx="4.4" ry="1.6" fill="${dark}" stroke="${INK}" stroke-width="1.2"/>`
      + `<circle cx="14" cy="8.4" r="5.6" fill="${base}" stroke="${INK}" stroke-width="1.6"/>`
      + `<circle cx="12.2" cy="6.6" r="1.7" fill="#FFF9EC" opacity="0.78"/>`
      + labelSvg
      + `</svg>`;
  }

  function renderCashStack3D(amount = 1500) {
    const num = Number(amount);
    const val = Number.isFinite(num) ? num : 0;
    let layers = 4;
    if (val <= 300) layers = 2;
    else if (val <= 900) layers = 3;
    else if (val > 1800) layers = 5;

    let bills = '';
    const baseY = 23.6;
    for (let i = 0; i < layers; i += 1) {
      const y = round1(baseY - i * 2.5);
      const isTop = i === layers - 1;
      const sideFill = i % 2 === 0 ? '#146C3B' : '#1F9D55';
      if (!isTop) {
        bills += `<polygon points="3.5,${round1(y - 6)} 26,${round1(y - 11.4)} 38.5,${round1(y - 5.2)} 16,${round1(y + 0.2)}" fill="${sideFill}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
      } else {
        bills += `<polygon points="3.5,${round1(y - 6)} 26,${round1(y - 11.4)} 38.5,${round1(y - 5.2)} 16,${round1(y + 0.2)}" fill="#41C473" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`;
        bills += `<polygon points="8.2,${round1(y - 5.8)} 25.4,${round1(y - 9.9)} 33.8,${round1(y - 5.4)} 16.6,${round1(y - 1.3)}" fill="#DCFCE7" stroke="#146C3B" stroke-width="0.9" stroke-linejoin="round"/>`;
        bills += `<polygon points="15.8,${round1(y - 8.2)} 20.6,${round1(y - 9.4)} 27.6,${round1(y - 5.5)} 22.8,${round1(y - 4.3)}" fill="#F4B41A" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`;
        bills += `<text x="21.4" y="${round1(y - 4.4)}" text-anchor="middle" fill="${INK}" font-family="sans-serif" font-size="6.4" font-weight="900">$</text>`;
      }
    }

    const topY = round1(baseY - (layers - 1) * 2.5);
    const frontBand = `<polygon points="12.2,${round1(baseY - 0.6)} 15.6,${round1(baseY + 0.2)} 15.6,${round1(topY + 0.2)} 12.2,${round1(topY - 0.6)}" fill="#F4B41A" stroke="${INK}" stroke-width="0.9"/>`;
    const sideBand = `<polygon points="22.8,${round1(topY - 4.3)} 27.6,${round1(topY - 5.5)} 27.6,${round1(baseY - 5.5)} 22.8,${round1(baseY - 4.3)}" fill="#D99B10" stroke="${INK}" stroke-width="0.9"/>`;

    return `<svg viewBox="0 0 42 30" aria-hidden="true">`
      + `<polygon points="4.5,24.8 16.4,27.8 39.4,21.8 27.5,18.8" fill="rgba(30,21,16,0.28)"/>`
      + bills
      + frontBand
      + sideBand
      + `</svg>`;
  }

  function renderCatanTerrain3D(res, cx, cy) {
    const x = round1(cx);
    const y = round1(cy);
    const kind = String(res || 'desert').toLowerCase();
    let art = '';

    if (kind === 'wood') {
      art = `<ellipse cx="0" cy="8.2" rx="13.5" ry="3.8" fill="rgba(30,21,16,0.22)"/>`
        + `<rect x="-8.4" y="3.2" width="2.8" height="4.8" fill="#6E4423" stroke="${INK}" stroke-width="1"/>`
        + `<polygon points="-7,-11.5 -13.2,-1 -0.8,-1" fill="#177A43" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`
        + `<polygon points="-7,-14 -12,-5.2 -2,-5.2" fill="#23A85C" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`
        + `<rect x="5.4" y="3.2" width="2.8" height="4.8" fill="#6E4423" stroke="${INK}" stroke-width="1"/>`
        + `<polygon points="6.8,-10.5 0.8,-0.6 12.8,-0.6" fill="#136939" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`
        + `<polygon points="6.8,-13.2 1.8,-4.6 11.8,-4.6" fill="#1F9D55" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`
        + `<rect x="-1.6" y="4" width="3.2" height="5.2" fill="#5A361A" stroke="${INK}" stroke-width="1.1"/>`
        + `<polygon points="0,-7 -7.4,4.2 7.4,4.2" fill="#1D8E4E" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`
        + `<polygon points="0,-10.8 -6,-1 6,-1" fill="#32BD6E" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`;
    } else if (kind === 'brick') {
      art = `<ellipse cx="0.6" cy="8.4" rx="13.5" ry="3.8" fill="rgba(30,21,16,0.22)"/>`
        + `<polygon points="-12,4 -4,0 4,4 -4,8" fill="#D95338" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`
        + `<polygon points="-12,4 -4,8 -4,11 -12,7" fill="#A93822" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`
        + `<polygon points="-4,8 4,4 4,7 -4,11" fill="#7D2615" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`
        + `<polygon points="0,3.8 8,-0.2 14,2.8 6,6.8" fill="#E36549" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`
        + `<polygon points="0,3.8 6,6.8 6,9.8 0,6.8" fill="#B5422B" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`
        + `<polygon points="6,6.8 14,2.8 14,5.8 6,9.8" fill="#8A2B18" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`
        + `<polygon points="-7,-1.4 1,-5.4 9,-1.4 1,2.6" fill="#EB7357" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`
        + `<polygon points="-7,-1.4 1,2.6 1,5.6 -7,1.6" fill="#C4482F" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`
        + `<polygon points="1,2.6 9,-1.4 9,1.6 1,5.6" fill="#8A2B18" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`;
    } else if (kind === 'sheep') {
      art = `<ellipse cx="0" cy="8.2" rx="13.5" ry="3.8" fill="rgba(30,21,16,0.2)"/>`
        + `<line x1="-11" y1="-2" x2="-11" y2="6.5" stroke="#8C5B32" stroke-width="2" stroke-linecap="round"/>`
        + `<line x1="11" y1="-2" x2="11" y2="6.5" stroke="#8C5B32" stroke-width="2" stroke-linecap="round"/>`
        + `<line x1="-12.5" y1="1.2" x2="12.5" y2="1.2" stroke="#B7834B" stroke-width="1.8" stroke-linecap="round"/>`
        + `<line x1="-4.5" y1="3.5" x2="-4.5" y2="8.2" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>`
        + `<line x1="2.8" y1="3.5" x2="2.8" y2="8.2" stroke="${INK}" stroke-width="2.1" stroke-linecap="round"/>`
        + `<circle cx="-5.2" cy="0.2" r="4.6" fill="#FFFDF8" stroke="${INK}" stroke-width="1.2"/>`
        + `<circle cx="0" cy="-2.2" r="5.2" fill="#FFF7E6" stroke="${INK}" stroke-width="1.2"/>`
        + `<circle cx="4.8" cy="0.2" r="4.4" fill="#FFFDF8" stroke="${INK}" stroke-width="1.2"/>`
        + `<circle cx="-0.4" cy="1.8" r="4.6" fill="#F3E6CE" stroke="${INK}" stroke-width="0.9"/>`
        + `<ellipse cx="7.6" cy="-0.4" rx="3.4" ry="2.8" fill="#3D3129" stroke="${INK}" stroke-width="1.2"/>`
        + `<circle cx="8.6" cy="-0.9" r="0.7" fill="#FFFDF8"/>`;
    } else if (kind === 'wheat') {
      art = `<ellipse cx="0" cy="8.2" rx="12.5" ry="3.4" fill="rgba(30,21,16,0.2)"/>`
        + `<path d="M-8 7.5C-10 0 -11.5 -5.5 -8.5 -9.5" fill="none" stroke="#C88D0A" stroke-width="2.2" stroke-linecap="round"/>`
        + `<path d="M8 7.5C10 0 11.5 -5.5 8.5 -9.5" fill="none" stroke="#C88D0A" stroke-width="2.2" stroke-linecap="round"/>`
        + `<path d="M-4 8L0 -11.5L4 8Z" fill="#F5BA22" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`
        + `<ellipse cx="-7.5" cy="-6.2" rx="2.6" ry="4.5" transform="rotate(-24 -7.5 -6.2)" fill="#FAD65E" stroke="${INK}" stroke-width="1.1"/>`
        + `<ellipse cx="7.5" cy="-6.2" rx="2.6" ry="4.5" transform="rotate(24 7.5 -6.2)" fill="#E5A613" stroke="${INK}" stroke-width="1.1"/>`
        + `<ellipse cx="0" cy="-7.6" rx="3.1" ry="5.1" fill="#F5BA22" stroke="${INK}" stroke-width="1.2"/>`
        + `<rect x="-6.6" y="1.4" width="13.2" height="3.1" rx="1.4" fill="#D9362B" stroke="${INK}" stroke-width="1.1"/>`;
    } else if (kind === 'ore') {
      art = `<ellipse cx="0" cy="8.4" rx="14.5" ry="3.8" fill="rgba(30,21,16,0.24)"/>`
        + `<polygon points="-13.5,8 -5,-9.5 3.5,8" fill="#64748B" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`
        + `<polygon points="-5,-9.5 3.5,8 -1.8,8" fill="#475569" stroke="${INK}" stroke-width="0.9" stroke-linejoin="round"/>`
        + `<polygon points="-5,-9.5 -8,-3.2 -5.2,-2.2 -3.4,-3.8 -1.8,-2.4" fill="#FFF7E6" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`
        + `<polygon points="-3.8,8 5.2,-12.5 14,8" fill="#7B8A9E" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`
        + `<polygon points="5.2,-12.5 14,8 7.6,8" fill="#4B596B" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`
        + `<polygon points="5.2,-12.5 1.8,-4.8 4.8,-3.6 6.8,-5.2 8.7,-3.9" fill="#FFFDF8" stroke="${INK}" stroke-width="1" stroke-linejoin="round"/>`
        + `<polygon points="1,2 3.2,0.4 4.2,2.8 2,4.4" fill="#BAE6FD" stroke="${INK}" stroke-width="0.8"/>`;
    } else {
      // desert / default
      art = `<ellipse cx="0" cy="8" rx="14" ry="3.6" fill="rgba(30,21,16,0.16)"/>`
        + `<path d="M-14 6.5Q-6 -1 2 5.5Q8 1 14 6.5Z" fill="#E8C27A" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`
        + `<path d="M-1.8 6.5V-7A1.9 1.9 0 0 1 2 -7V6.5Z" fill="#1F9D55" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`
        + `<path d="M-1.8 0.5H-5.2V-3.2A1.3 1.3 0 0 0 -7.6 -3.2V1.8Q-7.6 3 -6.2 3H-1.8Z" fill="#23A85C" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`
        + `<path d="M2 -1.2H4.8V-4.6A1.3 1.3 0 0 1 7.2 -4.6V0Q7.2 1.2 5.8 1.2H2Z" fill="#178345" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`
        + `<circle cx="9.2" cy="5.8" r="1.4" fill="#C49A52" stroke="${INK}" stroke-width="0.8"/>`;
    }

    return `<g transform="translate(${x},${y})">${art}</g>`;
  }

  function renderCatanSettlement3D(x, y, color) {
    const rx = round1(x);
    const ry = round1(y);
    const base = safeColor(color, '#D9362B');
    const roofLight = shadeHex(base, 0.16);
    const roofDark = shadeHex(base, -0.24);

    return `<g transform="translate(${rx},${ry})">`
      + `<ellipse cx="0.6" cy="5.8" rx="8.2" ry="2.6" fill="rgba(30,21,16,0.34)"/>`
      + `<polygon points="-6.4,-1.2 0,2.2 0,6.8 -6.4,3.4" fill="#FFF7E6" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`
      + `<polygon points="0,2.2 6.4,-1.2 6.4,3.4 0,6.8" fill="#E2CFA9" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`
      + `<polygon points="0,-7.8 -7.8,-1.4 0,2.6" fill="${roofLight}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`
      + `<polygon points="0,-7.8 7.8,-1.4 0,2.6" fill="${roofDark}" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`
      + `<polygon points="-4,1.2 -2,2.2 -2,5.6 -4,4.6" fill="${INK}"/>`
      + `</g>`;
  }

  function renderCatanCity3D(x, y, color) {
    const rx = round1(x);
    const ry = round1(y);
    const base = safeColor(color, '#D9362B');
    const light = shadeHex(base, 0.16);
    const dark = shadeHex(base, -0.26);

    return `<g transform="translate(${rx},${ry})">`
      + `<ellipse cx="0.8" cy="7.4" rx="10.8" ry="3.2" fill="rgba(30,21,16,0.36)"/>`
      + `<polygon points="-9.2,-1.2 0,3.2 0,8.2 -9.2,3.8" fill="${light}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`
      + `<polygon points="0,3.2 9.2,-1.2 9.2,3.8 0,8.2" fill="${dark}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`
      + `<polygon points="-9.2,-1.2 0,-5.4 9.2,-1.2 0,3.2" fill="#F4B41A" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round"/>`
      + `<polygon points="-5.6,-9.8 0.4,-6.8 0.4,0.8 -5.6,-2.2" fill="${light}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`
      + `<polygon points="0.4,-6.8 6.4,-9.8 6.4,-2.2 0.4,0.8" fill="${dark}" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round"/>`
      + `<polygon points="-5.6,-9.8 0.4,-14.6 6.4,-9.8 0.4,-6.8" fill="#F4B41A" stroke="${INK}" stroke-width="1.3" stroke-linejoin="round"/>`
      + `<polygon points="3.2,2.4 5.8,1.1 5.8,4.6 3.2,5.9" fill="${INK}"/>`
      + `<polygon points="-3.6,-6.6 -1.6,-5.6 -1.6,-3.8 -3.6,-4.8" fill="#FFF7E6"/>`
      + `</g>`;
  }

  function renderCatanRobber3D(x, y) {
    const rx = round1(x);
    const ry = round1(y);

    return `<g transform="translate(${rx},${ry})">`
      + `<ellipse cx="0.6" cy="8.2" rx="7.6" ry="2.8" fill="rgba(30,21,16,0.42)"/>`
      + `<path d="M-6.4 7.4C-5.8 0.8 -3.8 -4.4 -3.2 -6.2H3.2C3.8 -4.4 5.8 0.8 6.4 7.4A6.4 2.2 0 0 1 -6.4 7.4Z" fill="#2A2129" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`
      + `<path d="M-3.4 -4.8C-4.4 -8.8 -2.8 -13.2 0 -14.2C2.8 -13.2 4.4 -8.8 3.4 -4.8Z" fill="#3B2F39" stroke="${INK}" stroke-width="1.4" stroke-linejoin="round"/>`
      + `<ellipse cx="0" cy="-7.6" rx="2.7" ry="1.8" fill="#120E14"/>`
      + `<circle cx="-1" cy="-7.6" r="0.7" fill="#FDE68A"/>`
      + `<circle cx="1" cy="-7.6" r="0.7" fill="#FDE68A"/>`
      + `<path d="M-3.6 5.2C-3.4 2 -2.6 -0.8 -2 -3.2" stroke="#6B5A68" stroke-width="1.2" stroke-linecap="round" opacity="0.7"/>`
      + `</g>`;
  }

  function getDeckLayerCount(count, maxLayers = 10) {
    const c = Math.floor(Number(count) || 0);
    const max = Math.max(1, Math.floor(Number(maxLayers) || 10));
    if (c <= 0) return 0;
    return Math.max(1, Math.min(max, Math.ceil(c / 5)));
  }

  return {
    renderMonopolyHouse3D,
    renderMonopolyHotel3D,
    renderPawn3D,
    renderCashStack3D,
    renderCatanTerrain3D,
    renderCatanSettlement3D,
    renderCatanCity3D,
    renderCatanRobber3D,
    getDeckLayerCount
  };
})();

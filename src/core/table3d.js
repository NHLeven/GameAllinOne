export const table3d = (() => {
  const CHARACTERS = [
    {
      id: 'scholar',
      name: 'Thư Sinh',
      title: 'Áo dài ngọc bích · Quạt giấy',
      cloakColor: '#1D6FE0',
      accentColor: '#F4B41A',
      hairStyle: 'khannong',
      accessory: 'fan'
    },
    {
      id: 'heroine',
      name: 'Nữ Hiệp',
      title: 'Áo đỏ san hô · Trâm vàng',
      cloakColor: '#D9362B',
      accentColor: '#FFF3D6',
      hairStyle: 'bun',
      accessory: 'hairpin'
    },
    {
      id: 'detective',
      name: 'Thám Tử',
      title: 'Áo xanh trời · Mũ phớt & kính lúp',
      cloakColor: '#F4B41A',
      accentColor: '#1E1510',
      hairStyle: 'fedora',
      accessory: 'magnifier'
    },
    {
      id: 'master',
      name: 'Kỳ Thủ',
      title: 'Áo cam rực rỡ · Râu bạc',
      cloakColor: '#169E85',
      accentColor: '#FFB81C',
      hairStyle: 'elder',
      accessory: 'beard'
    },
    {
      id: 'traveler',
      name: 'Lữ Khách',
      title: 'Khăn rằn · Nón lá cách điệu',
      cloakColor: '#F27A21',
      accentColor: '#1D6FE0',
      hairStyle: 'nonla',
      accessory: 'scarf'
    },
    {
      id: 'tea_master',
      name: 'Trà Sư',
      title: 'Áo hồng đào · Tách trà sen',
      cloakColor: '#1F9D55',
      accentColor: '#F4B41A',
      hairStyle: 'topknot',
      accessory: 'teacup'
    }
  ];

  const EMOTES = [
    '👏 Hay quá!',
    '🤔 Để xem nào...',
    '😅 Hú hồn!',
    '🔥 Tới luôn!',
    '🍵 Uống trà đi!'
  ];

  const OPPONENT_BY_GAME = {
    detective: 'detective',
    explodingkittens: 'heroine',
    monopoly: 'traveler',
    catan: 'traveler',
    truthordare: 'heroine',
    ludo: 'scholar',
    werewolf: 'heroine',
    spyfall: 'detective',
    codenames: 'scholar',
    uno: 'traveler',
    oanquan: 'tea_master',
    coganh: 'tea_master',
    cohum: 'heroine',
    baucua: 'traveler',
    chess: 'master',
    xiangqi: 'master',
    caro: 'scholar',
    reversi: 'master',
    checkers: 'tea_master'
  };

  const TILT_PROFILES = {
    // Classic tactile boards (angled looking-down tabletop POV)
    chess: { tiltDeg: 24, scale: 0.96, depthPx: 18, feltTint: 'rgba(244, 180, 26, 0.11)' },
    xiangqi: { tiltDeg: 24, scale: 0.96, depthPx: 18, feltTint: 'rgba(242, 122, 33, 0.11)' },
    checkers: { tiltDeg: 24, scale: 0.96, depthPx: 18, feltTint: 'rgba(223, 42, 34, 0.09)' },
    reversi: { tiltDeg: 24, scale: 0.96, depthPx: 18, feltTint: 'rgba(244, 180, 26, 0.10)' },
    ludo: { tiltDeg: 24, scale: 0.96, depthPx: 18, feltTint: 'rgba(250, 214, 94, 0.14)' },
    oanquan: { tiltDeg: 24, scale: 0.96, depthPx: 18, feltTint: 'rgba(244, 180, 26, 0.12)' },
    coganh: { tiltDeg: 24, scale: 0.96, depthPx: 18, feltTint: 'rgba(229, 166, 19, 0.11)' },
    cohum: { tiltDeg: 24, scale: 0.96, depthPx: 18, feltTint: 'rgba(242, 122, 33, 0.12)' },
    baucua: { tiltDeg: 24, scale: 0.96, depthPx: 18, feltTint: 'rgba(223, 42, 34, 0.10)' },
    monopoly: { tiltDeg: 24, scale: 0.96, depthPx: 18, feltTint: 'rgba(244, 180, 26, 0.14)' },
    catan: { tiltDeg: 24, scale: 0.96, depthPx: 18, feltTint: 'rgba(245, 186, 34, 0.12)' },
    // Dense reading / card boards (moderate looking-down tilt inside crisp 3D slab)
    caro: { tiltDeg: 15, scale: 0.985, depthPx: 14, feltTint: 'rgba(244, 180, 26, 0.09)' },
    uno: { tiltDeg: 15, scale: 0.985, depthPx: 14, feltTint: 'rgba(245, 186, 34, 0.08)' },
    explodingkittens: { tiltDeg: 15, scale: 0.985, depthPx: 14, feltTint: 'rgba(242, 122, 33, 0.10)' },
    codenames: { tiltDeg: 15, scale: 0.985, depthPx: 14, feltTint: 'rgba(244, 180, 26, 0.09)' },
    werewolf: { tiltDeg: 15, scale: 0.985, depthPx: 14, feltTint: 'rgba(229, 166, 19, 0.09)' },
    spyfall: { tiltDeg: 15, scale: 0.985, depthPx: 14, feltTint: 'rgba(244, 180, 26, 0.10)' },
    truthordare: { tiltDeg: 15, scale: 0.985, depthPx: 14, feltTint: 'rgba(242, 122, 33, 0.09)' },
    detective: { tiltDeg: 15, scale: 0.985, depthPx: 14, feltTint: 'rgba(245, 186, 34, 0.12)' }
  };

  const POLYGON_NAMES = {
    2: 'Bàn 2 cạnh · Đối diện',
    3: 'Tam giác đều',
    4: 'Tứ giác đều',
    5: 'Ngũ giác đều',
    6: 'Lục giác đều',
    7: 'Thất giác đều',
    8: 'Bát giác đều',
    9: 'Cửu giác đều',
    10: 'Thập giác đều',
    11: 'Thập nhất giác',
    12: 'Thập nhị giác'
  };

  function round1(val) {
    return Math.round(val * 10) / 10;
  }

  function round2(val) {
    return Math.round(val * 100) / 100;
  }

  function getCharacterById(id) {
    return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
  }

  function getOpponentPersona(gameId) {
    return OPPONENT_BY_GAME[gameId] || 'master';
  }

  function getGameTilt(gameId) {
    const profile = TILT_PROFILES[gameId];
    if (profile) return { ...profile };
    return { tiltDeg: 24, scale: 0.96, depthPx: 18, feltTint: 'rgba(56, 189, 248, 0.09)' };
  }

  function getTablePolygon(playerCount) {
    const N = Math.max(2, Math.min(12, Math.floor(Number(playerCount) || 2)));
    const shapeName = POLYGON_NAMES[N] || `Đa giác ${N} cạnh`;

    if (N === 2) {
      const vertices = [
        { x: 18, y: 38 },
        { x: 182, y: 38 },
        { x: 182, y: 162 },
        { x: 18, y: 162 }
      ];
      const innerVertices = [
        { x: 28, y: 48 },
        { x: 172, y: 48 },
        { x: 172, y: 152 },
        { x: 28, y: 152 }
      ];
      const svgPoints = vertices.map((v) => `${round1(v.x)},${round1(v.y)}`).join(' ');
      const innerPoints = innerVertices.map((v) => `${round1(v.x)},${round1(v.y)}`).join(' ');
      const clipPath = `polygon(${vertices.map((v) => `${round1(v.x / 2)}% ${round1(v.y / 2)}%`).join(', ')})`;
      const seats = [
        { index: 0, edgeMidX: 100, edgeMidY: 162, angleDeg: 90, yawToLookDeg: 0, isMe: true },
        { index: 1, edgeMidX: 100, edgeMidY: 38, angleDeg: -90, yawToLookDeg: 0, isMe: false }
      ];
      return { sides: 2, shapeName, svgPoints, innerPoints, clipPath, vertices, seats };
    }

    const cx = 100;
    const cy = 100;
    const outerR = 90;
    const innerR = 79;
    const vertices = [];
    const innerVertices = [];

    // Rotate polygon so vertices N-1 (bottom-right) and 0 (bottom-left) share the exact bottom horizontal edge
    for (let k = 0; k < N; k++) {
      const angle = Math.PI / 2 + ((2 * Math.PI) / N) * (k + 0.5);
      vertices.push({
        x: round1(cx + outerR * Math.cos(angle)),
        y: round1(cy + outerR * Math.sin(angle))
      });
      innerVertices.push({
        x: round1(cx + innerR * Math.cos(angle)),
        y: round1(cy + innerR * Math.sin(angle))
      });
    }

    const svgPoints = vertices.map((v) => `${v.x},${v.y}`).join(' ');
    const innerPoints = innerVertices.map((v) => `${v.x},${v.y}`).join(' ');
    const clipPath = `polygon(${vertices.map((v) => `${round1(v.x / 2)}% ${round1(v.y / 2)}%`).join(', ')})`;

    const seats = [];
    const maxYaw = N === 3 ? 46 : 70;
    for (let i = 0; i < N; i++) {
      // Edge i joins vertex (i + N - 1) % N and vertex i -> Edge 0 is bottom horizontal!
      const vA = vertices[(i + N - 1) % N];
      const vB = vertices[i];
      const edgeMidX = round1((vA.x + vB.x) / 2);
      const edgeMidY = round1((vA.y + vB.y) / 2);
      const angleDeg = Math.round((Math.atan2(edgeMidY - cy, edgeMidX - cx) * 180) / Math.PI);
      let yawToLookDeg = 0;
      if (i > 0) {
        const oppCount = N - 1;
        if (oppCount === 1) {
          yawToLookDeg = 0;
        } else {
          const norm = ((i - 1) / (oppCount - 1)) * 2 - 1;
          const rawYaw = norm * maxYaw;
          yawToLookDeg = rawYaw === 0 ? 0 : Math.sign(rawYaw) * Math.round(Math.abs(rawYaw));
        }
      }
      seats.push({
        index: i,
        edgeMidX,
        edgeMidY,
        angleDeg,
        yawToLookDeg,
        isMe: i === 0
      });
    }

    return { sides: N, shapeName, svgPoints, innerPoints, clipPath, vertices, seats };
  }

  function getPovCameraTransform(yawDeg, pitchDeg = 0) {
    const rawYaw = Number(yawDeg);
    const rawPitch = Number(pitchDeg);
    const yaw = Math.max(-75, Math.min(75, Number.isFinite(rawYaw) ? rawYaw : 0));
    const pitch = Math.max(-12, Math.min(24, Number.isFinite(rawPitch) ? rawPitch : 0));
    return {
      yaw,
      pitch,
      bgShiftPx: round2(-yaw * 1.4),
      seatsShiftPx: round2(-yaw * 1.65),
      tableShiftPx: round2(-yaw * 0.45),
      isTurned: Math.abs(yaw) > 14
    };
  }

  function renderPolygonTableSvg(playerCount, accentColor = '#B7832B') {
    const poly = getTablePolygon(playerCount);
    const accent = typeof accentColor === 'string' && accentColor.trim() ? accentColor.trim() : '#B7832B';
    const studs = poly.vertices.map(
      (v) => `<circle cx="${v.x}" cy="${v.y}" r="2.7" fill="#FFF7E6" stroke="#1E1510" stroke-width="1.2"/>`
    ).join('');
    const notches = poly.seats.map((seat) => {
      const dx = 100 - seat.edgeMidX;
      const dy = 100 - seat.edgeMidY;
      const len = Math.hypot(dx, dy) || 1;
      const nx = dx / len;
      const ny = dy / len;
      const x1 = round1(seat.edgeMidX + nx * 1.5);
      const y1 = round1(seat.edgeMidY + ny * 1.5);
      const x2 = round1(seat.edgeMidX + nx * 8.5);
      const y2 = round1(seat.edgeMidY + ny * 8.5);
      const stroke = seat.isMe ? '#DF2A22' : accent;
      const width = seat.isMe ? '2.6' : '1.8';
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" opacity="${seat.isMe ? '0.98' : '0.84'}"/>`;
    }).join('');

    return `<svg viewBox="0 0 200 200" aria-hidden="true" data-sides="${poly.sides}">
      <polygon points="${poly.svgPoints}" transform="translate(0, 7)" fill="#1E1510" opacity="0.28"/>
      <polygon points="${poly.svgPoints}" transform="translate(0, 3.5)" fill="#B5720A" stroke="#1E1510" stroke-width="1.2"/>
      <polygon points="${poly.svgPoints}" fill="#F5BA22" stroke="#1E1510" stroke-width="2.1"/>
      <polygon points="${poly.innerPoints}" fill="#FAD65E" stroke="${accent}" stroke-width="1.8" stroke-linejoin="round" opacity="0.96"/>
      <polygon points="${poly.innerPoints}" fill="none" stroke="#B5720A" stroke-width="0.9" stroke-dasharray="3 4" opacity="0.58"/>
      ${notches}
      ${studs}
    </svg>`;
  }

  function renderStickFace(mood, isElder, alive) {
    const stroke = alive ? (isElder ? '#59483B' : '#1E1510') : '#5B6778';
    const eyeY = 29;

    if (!alive) {
      return `
        <path d="M33.2 ${eyeY - 2}l3.4 3.4M36.6 ${eyeY - 2}l-3.4 3.4" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M43.4 ${eyeY - 2}l3.4 3.4M46.8 ${eyeY - 2}l-3.4 3.4" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round"/>
        <path d="M36 35.4q2-1.4 4 0t4 0" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" fill="none"/>
      `;
    }

    if (mood === 'sleeping') {
      return `
        <path d="M32.8 ${eyeY + 0.4}q2.1 1.8 4.2 0" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        <path d="M43 ${eyeY + 0.4}q2.1 1.8 4.2 0" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        <path d="M38 35.1h4" stroke="#7A4434" stroke-width="1.6" stroke-linecap="round"/>
      `;
    }

    if (mood === 'speaking') {
      return `
        <circle cx="35.1" cy="${eyeY - 0.2}" r="1.95" fill="#1E1510"/>
        <circle cx="44.9" cy="${eyeY - 0.2}" r="1.95" fill="#1E1510"/>
        <circle cx="35.7" cy="${eyeY - 0.9}" r="0.68" fill="#FFFDF8"/>
        <circle cx="45.5" cy="${eyeY - 0.9}" r="0.68" fill="#FFFDF8"/>
        <ellipse cx="40" cy="35.2" rx="3.1" ry="2.6" fill="#C41E17" stroke="#1E1510" stroke-width="1.25"/>
        <path d="M38.2 34.4h3.6" stroke="#FFF7E6" stroke-width="0.95" stroke-linecap="round"/>
      `;
    }

    if (mood === 'win') {
      return `
        <path d="M32.6 ${eyeY + 0.7}c1.4-2.6 3.9-2.6 5.2 0" stroke="#1E1510" stroke-width="1.9" stroke-linecap="round" fill="none"/>
        <path d="M42.2 ${eyeY + 0.7}c1.4-2.6 3.9-2.6 5.2 0" stroke="#1E1510" stroke-width="1.9" stroke-linecap="round" fill="none"/>
        <path d="M35.5 34.2c2.2 3 6.8 3 9 0" stroke="#C41E17" stroke-width="2" stroke-linecap="round" fill="none"/>
      `;
    }

    if (mood === 'thinking') {
      return `
        <path d="M32.4 25.6c1.6-.8 3.6-.7 5 .1" stroke="${stroke}" stroke-width="1.5" stroke-linecap="round" fill="none"/>
        <path d="M42.8 24.5c1.6-1.2 3.6-1.1 5-.1" stroke="${stroke}" stroke-width="1.5" stroke-linecap="round" fill="none"/>
        <circle cx="35.6" cy="${eyeY - 0.7}" r="1.8" fill="#1E1510"/>
        <circle cx="45.6" cy="${eyeY - 0.7}" r="1.8" fill="#1E1510"/>
        <path d="M37.4 35.6c1.9-.6 3.8-.4 5.4.3" stroke="#7A3E30" stroke-width="1.6" stroke-linecap="round" fill="none"/>
      `;
    }

    if (mood === 'alert') {
      return `
        <path d="M32.4 24.6c1.6-.9 3.6-.4 4.8.8" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" fill="none"/>
        <path d="M42.8 25.4c1.2-1.2 3.2-1.7 4.8-.8" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" fill="none"/>
        <circle cx="35" cy="${eyeY}" r="2.2" fill="#1E1510"/>
        <circle cx="45" cy="${eyeY}" r="2.2" fill="#1E1510"/>
        <circle cx="35.6" cy="${eyeY - 0.7}" r="0.72" fill="#FFFDF8"/>
        <circle cx="45.6" cy="${eyeY - 0.7}" r="0.72" fill="#FFFDF8"/>
        <ellipse cx="40" cy="35.5" rx="2.4" ry="2.2" fill="#C41E17" stroke="#1E1510" stroke-width="1.1"/>
      `;
    }

    if (mood === 'active') {
      return `
        <circle cx="35" cy="${eyeY}" r="2.05" fill="#1E1510"/>
        <circle cx="45" cy="${eyeY}" r="2.05" fill="#1E1510"/>
        <circle cx="35.6" cy="${eyeY - 0.7}" r="0.72" fill="#FFFDF8"/>
        <circle cx="45.6" cy="${eyeY - 0.7}" r="0.72" fill="#FFFDF8"/>
        <path d="M36.2 34.4c1.8 2.1 5.8 2.1 7.6 0" stroke="#9B2D20" stroke-width="1.9" stroke-linecap="round" fill="none"/>
      `;
    }

    // idle
    return `
      <circle cx="35" cy="${eyeY}" r="1.8" fill="#1E1510"/>
      <circle cx="45" cy="${eyeY}" r="1.8" fill="#1E1510"/>
      <circle cx="35.5" cy="${eyeY - 0.65}" r="0.6" fill="#FFFDF8"/>
      <circle cx="45.5" cy="${eyeY - 0.65}" r="0.6" fill="#FFFDF8"/>
      <path d="M36.8 34.8c1.6 1.3 4.8 1.3 6.4 0" stroke="#7A4434" stroke-width="1.6" stroke-linecap="round" fill="none"/>
    `;
  }

  function renderStickHeadgear(char) {
    if (char.hairStyle === 'khannong') {
      return `
        <path d="M27.6 25c0-8.6 5.2-13.2 12.4-13.2S52.4 16.4 52.4 25c-3.4-2.6-7.6-3.7-12.4-3.7S31 22.4 27.6 25Z" fill="${char.cloakColor}" stroke="#1E1510" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M28.8 21.8c3.6-1.9 7.3-2.6 11.2-2.6s7.6.7 11.2 2.6" stroke="${char.accentColor}" stroke-width="1.4" fill="none" opacity="0.96"/>
      `;
    }
    if (char.hairStyle === 'bun') {
      return `
        <circle cx="40" cy="12.2" r="5.6" fill="#1E1510"/>
        <path d="M27.8 25.5c1.5-5.6 6.2-8.2 12.2-8.2s10.7 2.6 12.2 8.2c-3-2-6.8-3-12.2-3s-9.2 1-12.2 3Z" fill="#1E1510"/>
        <line x1="30.5" y1="13.2" x2="52" y2="9.8" stroke="${char.accentColor}" stroke-width="2" stroke-linecap="round"/>
        <circle cx="52.4" cy="9.6" r="2.3" fill="#DF2A22" stroke="#1E1510" stroke-width="1.1"/>
      `;
    }
    if (char.hairStyle === 'fedora') {
      return `
        <path d="M28.5 21.8c1-7 5-10.6 11.5-10.6s10.5 3.6 11.5 10.6Z" fill="#4A2E1D" stroke="#1E1510" stroke-width="1.5"/>
        <rect x="28.8" y="17.8" width="22.4" height="3.2" rx="1.2" fill="${char.cloakColor}" stroke="#1E1510" stroke-width="0.9"/>
        <ellipse cx="40" cy="21.9" rx="16.8" ry="3.4" fill="#3D2516" stroke="#1E1510" stroke-width="1.4"/>
      `;
    }
    if (char.hairStyle === 'elder') {
      return `
        <path d="M27.8 24c1-7.8 5.2-11.5 12.2-11.5s11.2 3.7 12.2 11.5c-3.1-2.5-7.2-3.6-12.2-3.6s-9.1 1.1-12.2 3.6Z" fill="#EFE7D8" stroke="#1E1510" stroke-width="1.3"/>
        <rect x="29.4" y="16.4" width="21.2" height="3.2" rx="1.5" fill="${char.accentColor}" stroke="#1E1510" stroke-width="0.9"/>
        <circle cx="40" cy="18" r="1.9" fill="#DF2A22" stroke="#1E1510" stroke-width="0.8"/>
      `;
    }
    if (char.hairStyle === 'nonla') {
      return `
        <path d="M15 23.2Q40 1.2 65 23.2Q40 27.1 15 23.2Z" fill="#F4D38B" stroke="#1E1510" stroke-width="1.7" stroke-linejoin="round"/>
        <path d="M21 20.5Q40 8 59 20.5" stroke="#B5720A" stroke-width="0.95" fill="none" opacity="0.72"/>
        <path d="M26.5 17.5Q40 11.5 53.5 17.5" stroke="#B5720A" stroke-width="0.85" fill="none" opacity="0.68"/>
      `;
    }
    // topknot (tea_master)
    return `
      <circle cx="40" cy="13.8" r="4.6" fill="#2E221B" stroke="#1E1510" stroke-width="1.1"/>
      <rect x="36" y="15.8" width="8" height="2.4" rx="1.1" fill="${char.accentColor}" stroke="#1E1510" stroke-width="0.8"/>
      <path d="M28.2 25.4c1.2-5.6 5.4-8.8 11.8-8.8s10.6 3.2 11.8 8.8c-3.3-2.3-7.1-3.3-11.8-3.3s-8.5 1-11.8 3.3Z" fill="#2E221B" stroke="#1E1510" stroke-width="1.1"/>
    `;
  }

  function renderStickAccessory(char) {
    if (char.accessory === 'fan') {
      return `
        <g transform="translate(61 52) rotate(12)">
          <path d="M0 9L-8.5 -2A11 11 0 0 1 8.5 -2Z" fill="#FFF7E6" stroke="#1E1510" stroke-width="1.4" stroke-linejoin="round"/>
          <line x1="0" y1="9" x2="0" y2="-3.5" stroke="${char.accentColor}" stroke-width="1" opacity="0.9"/>
          <circle cx="0" cy="9" r="1.5" fill="#1E1510"/>
        </g>
      `;
    }
    if (char.accessory === 'hairpin') {
      return `
        <path d="M56 46c2.6 1 3.8 3 3.4 6.2" stroke="${char.accentColor}" stroke-width="2" stroke-linecap="round" fill="none"/>
        <circle cx="56" cy="46" r="2" fill="#F4B41A" stroke="#1E1510" stroke-width="1"/>
      `;
    }
    if (char.accessory === 'magnifier') {
      return `
        <g transform="translate(62 50)">
          <line x1="3" y1="3" x2="7.5" y2="9" stroke="#1E1510" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="5" fill="rgba(220, 240, 255, 0.85)" stroke="#1E1510" stroke-width="1.9"/>
          <path d="M-2.2 -1.6a2.5 2.5 0 0 1 2.2 -1.5" stroke="#FFFFFF" stroke-width="1.1" stroke-linecap="round" fill="none"/>
        </g>
      `;
    }
    if (char.accessory === 'beard') {
      return `
        <path d="M34.5 36.8c2 5.4 3.8 9.2 5.5 11.2 1.7-2 3.5-5.8 5.5-11.2-2 .9-3.7 1.3-5.5 1.3s-3.5-.4-5.5-1.3Z" fill="#FFF7E6" stroke="#1E1510" stroke-width="1.1"/>
      `;
    }
    if (char.accessory === 'scarf') {
      return `
        <path d="M31.5 41.8c3 2.4 5.8 3.2 8.5 3.2s5.5-.8 8.5-3.2l-1.5 4.2c-2.3 1.4-4.7 2-7 2s-4.7-.6-7-2Z" fill="#1E1510"/>
        <path d="M34 43.2l1.2 3M38 44.3l.6 3.2M42 44.3l-.6 3.2M46 43.2l-1.2 3" stroke="#FFF7E6" stroke-width="1.2" stroke-linecap="round"/>
      `;
    }
    // teacup
    return `
      <g transform="translate(62 55)">
        <path d="M-5.5 0h11l-1.4 5.4a2.4 2.4 0 0 1-2.3 1.8H-1.8a2.4 2.4 0 0 1-2.3-1.8Z" fill="#FFF7E6" stroke="#1E1510" stroke-width="1.3"/>
        <ellipse cx="0" cy="0" rx="5.5" ry="1.5" fill="#1F9D55" stroke="#1E1510" stroke-width="1"/>
        <path d="M-1.5 -3c-.8-1.5.8-2.4.1-3.8" stroke="#FFF7E6" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.88"/>
      </g>
    `;
  }

  function renderStickFigureSvg(personaId, mood = 'idle', opts = {}) {
    const char = getCharacterById(personaId);
    const alive = opts.alive !== false;
    const isSpeaking = mood === 'speaking' || Boolean(opts.speaking);
    const isSleeping = mood === 'sleeping' && alive;
    const holdingCards = Boolean(opts.holdingCards) && alive;
    const isElder = char.id === 'master';
    const cloak = alive ? char.cloakColor : '#6B7280';
    const accent = alive ? (opts.color || char.accentColor) : '#94A3B8';
    const skin = alive ? '#FADCB9' : '#DCE2EC';
    const limbStroke = alive ? '#1E1510' : '#64748B';
    const opacityAttr = alive ? '' : ' opacity="0.52"';
    const headRing = opts.color && alive
      ? `<circle cx="40" cy="29.5" r="14.4" fill="none" stroke="${opts.color}" stroke-width="1.6" opacity="0.68"/>`
      : '';

    const soundWaves = isSpeaking && alive ? `
      <g class="stick-voice-waves" fill="none" stroke="#1F9D55" stroke-width="2" stroke-linecap="round">
        <path d="M22.5 23.5c-2.6 3.5-2.6 8.5 0 12" opacity="0.95"/>
        <path d="M18.2 20c-4.2 5.4-4.2 13.6 0 19" opacity="0.62"/>
        <path d="M57.5 23.5c2.6 3.5 2.6 8.5 0 12" opacity="0.95"/>
        <path d="M61.8 20c4.2 5.4 4.2 13.6 0 19" opacity="0.62"/>
      </g>
    ` : '';

    const sleepGlyphs = isSleeping ? `
      <g class="stick-sleep-zzz" fill="#93C5FD" font-family="sans-serif" font-weight="800">
        <text x="53" y="21" font-size="8.5" opacity="0.95">z</text>
        <text x="58" y="15.5" font-size="10.5" opacity="0.82">Z</text>
        <text x="64.5" y="10.5" font-size="8" opacity="0.62">z</text>
      </g>
    ` : '';

    const thinkDots = mood === 'thinking' && alive ? `
      <g fill="#F4B41A" stroke="#1E1510" stroke-width="0.9">
        <circle cx="57" cy="18" r="1.7"/>
        <circle cx="62" cy="14" r="2.3"/>
        <circle cx="67.5" cy="10" r="1.7"/>
      </g>
    ` : '';

    const alertTick = mood === 'alert' && alive ? `
      <g stroke="#DF2A22" stroke-width="2.2" stroke-linecap="round">
        <line x1="60" y1="10" x2="60" y2="17"/>
        <circle cx="60" cy="21" r="1.3" fill="#DF2A22" stroke="none"/>
      </g>
    ` : '';

    const heldCardsSvg = holdingCards ? `
      <g transform="translate(21 57)">
        <rect x="-6.5" y="-8.5" width="9" height="12.5" rx="1.6" fill="#DF2A22" stroke="#1E1510" stroke-width="1.2" transform="rotate(-18)"/>
        <rect x="-3.2" y="-9.5" width="9" height="12.5" rx="1.6" fill="#1D6FE0" stroke="#1E1510" stroke-width="1.2" transform="rotate(-2)"/>
        <rect x="0.4" y="-8.2" width="9" height="12.5" rx="1.6" fill="#F4B41A" stroke="#1E1510" stroke-width="1.2" transform="rotate(14)"/>
      </g>
    ` : '';

    return `<svg viewBox="0 0 80 72" aria-hidden="true"${opacityAttr}>
      <ellipse cx="40" cy="67.2" rx="26" ry="3.4" fill="rgba(30, 21, 16, 0.22)"/>
      <g class="stick-body">
        <!-- Crisp stick torso & cloak accent -->
        <line x1="40" y1="41" x2="40" y2="63.5" stroke="${limbStroke}" stroke-width="4.6" stroke-linecap="round"/>
        <path d="M31.5 46.5Q40 43.2 48.5 46.5L51.5 64.5H28.5Z" fill="${cloak}" stroke="${limbStroke}" stroke-width="1.9" stroke-linejoin="round"/>
        <path d="M34 45.2L40 53.5l6-8.3" fill="none" stroke="${accent}" stroke-width="2.1" stroke-linejoin="round"/>
        <!-- Angled stick arms resting on table edge -->
        <path d="M33 48L20 55.5L22 63.2" fill="none" stroke="${limbStroke}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M47 48L60 55.5L58 63.2" fill="none" stroke="${limbStroke}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Rounded stick hands on foreground rim -->
        <circle cx="22.4" cy="63.5" r="3.5" fill="${skin}" stroke="${limbStroke}" stroke-width="1.6"/>
        <circle cx="57.6" cy="63.5" r="3.5" fill="${skin}" stroke="${limbStroke}" stroke-width="1.6"/>
        <!-- Neck line -->
        <line x1="40" y1="40" x2="40" y2="45.2" stroke="${limbStroke}" stroke-width="3.4" stroke-linecap="round"/>
      </g>
      ${headRing}
      <!-- Expressive round stick-figure head -->
      <circle cx="40" cy="29.5" r="12.2" fill="${skin}" stroke="${limbStroke}" stroke-width="2.1"/>
      ${alive && !isSleeping ? '<ellipse cx="31.8" cy="32.8" rx="2.1" ry="1.1" fill="rgba(223, 42, 34, 0.28)"/><ellipse cx="48.2" cy="32.8" rx="2.1" ry="1.1" fill="rgba(223, 42, 34, 0.28)"/>' : ''}
      ${renderStickHeadgear(char)}
      ${renderStickFace(mood, isElder, alive)}
      ${alive ? renderStickAccessory(char) : ''}
      ${heldCardsSvg}
      ${soundWaves}
      ${sleepGlyphs}
      ${thinkDots}
      ${alertTick}
    </svg>`;
  }

  function renderCharacterSvg(personaId, mood = 'idle') {
    return renderStickFigureSvg(personaId, mood);
  }

  return {
    CHARACTERS,
    EMOTES,
    getCharacterById,
    getOpponentPersona,
    getGameTilt,
    getTablePolygon,
    getPovCameraTransform,
    renderPolygonTableSvg,
    renderStickFigureSvg,
    renderCharacterSvg
  };
})();

export const table3d = (() => {
  const CHARACTERS = [
    {
      id: 'scholar',
      name: 'Thư Sinh',
      title: 'Áo dài ngọc bích · Quạt giấy',
      cloakColor: '#16B368',
      accentColor: '#FFC229',
      hairStyle: 'khannong',
      accessory: 'fan'
    },
    {
      id: 'heroine',
      name: 'Nữ Hiệp',
      title: 'Áo đỏ san hô · Trâm vàng',
      cloakColor: '#FF5A5F',
      accentColor: '#FFD166',
      hairStyle: 'bun',
      accessory: 'hairpin'
    },
    {
      id: 'detective',
      name: 'Thám Tử',
      title: 'Áo xanh trời · Mũ phớt & kính lúp',
      cloakColor: '#2394F7',
      accentColor: '#FFC229',
      hairStyle: 'fedora',
      accessory: 'magnifier'
    },
    {
      id: 'master',
      name: 'Kỳ Thủ',
      title: 'Áo cam rực rỡ · Râu bạc',
      cloakColor: '#FF8A2B',
      accentColor: '#FF5A5F',
      hairStyle: 'elder',
      accessory: 'beard'
    },
    {
      id: 'traveler',
      name: 'Lữ Khách',
      title: 'Khăn rằn · Nón lá cách điệu',
      cloakColor: '#14B8A6',
      accentColor: '#FFE08A',
      hairStyle: 'nonla',
      accessory: 'scarf'
    },
    {
      id: 'tea_master',
      name: 'Trà Sư',
      title: 'Áo hồng đào · Tách trà sen',
      cloakColor: '#F24E8C',
      accentColor: '#A7F3D0',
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
    // Classic tactile boards (gentle bottom-hinged tilt)
    chess: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(59, 130, 246, 0.08)' },
    xiangqi: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(255, 138, 43, 0.09)' },
    checkers: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(242, 78, 140, 0.08)' },
    reversi: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(22, 179, 104, 0.11)' },
    ludo: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(35, 148, 247, 0.10)' },
    oanquan: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(245, 158, 11, 0.09)' },
    coganh: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(20, 184, 166, 0.09)' },
    cohum: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(255, 107, 74, 0.09)' },
    baucua: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(255, 90, 95, 0.10)' },
    monopoly: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(56, 189, 248, 0.11)' },
    catan: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(14, 165, 233, 0.12)' },
    // Dense reading / card boards (flat plane inside crisp 3D slab for 100% accurate native taps)
    caro: { tiltDeg: 0, scale: 0.99, depthPx: 8, feltTint: 'rgba(56, 189, 248, 0.07)' },
    uno: { tiltDeg: 0, scale: 0.99, depthPx: 8, feltTint: 'rgba(255, 107, 74, 0.07)' },
    explodingkittens: { tiltDeg: 0, scale: 0.99, depthPx: 8, feltTint: 'rgba(255, 138, 43, 0.08)' },
    codenames: { tiltDeg: 0, scale: 0.99, depthPx: 8, feltTint: 'rgba(35, 148, 247, 0.08)' },
    werewolf: { tiltDeg: 0, scale: 0.99, depthPx: 8, feltTint: 'rgba(242, 78, 140, 0.07)' },
    spyfall: { tiltDeg: 0, scale: 0.99, depthPx: 8, feltTint: 'rgba(20, 184, 166, 0.08)' },
    truthordare: { tiltDeg: 0, scale: 0.99, depthPx: 8, feltTint: 'rgba(255, 90, 95, 0.07)' },
    detective: { tiltDeg: 0, scale: 0.99, depthPx: 8, feltTint: 'rgba(245, 158, 11, 0.08)' }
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
    return { tiltDeg: 14, scale: 0.96, depthPx: 12, feltTint: 'rgba(56, 189, 248, 0.09)' };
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
      (v) => `<circle cx="${v.x}" cy="${v.y}" r="2.7" fill="#FFC229" stroke="#FFFFFF" stroke-width="1"/>`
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
      const stroke = seat.isMe ? '#FF8A2B' : accent;
      const width = seat.isMe ? '2.5' : '1.7';
      return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${stroke}" stroke-width="${width}" stroke-linecap="round" opacity="${seat.isMe ? '0.96' : '0.78'}"/>`;
    }).join('');

    return `<svg viewBox="0 0 200 200" aria-hidden="true" data-sides="${poly.sides}">
      <polygon points="${poly.svgPoints}" transform="translate(0, 7)" fill="#7AAAD4" opacity="0.34"/>
      <polygon points="${poly.svgPoints}" transform="translate(0, 3.5)" fill="#9BC4E6"/>
      <polygon points="${poly.svgPoints}" fill="#FFFFFF" stroke="#B7DAFA" stroke-width="1.6"/>
      <polygon points="${poly.innerPoints}" fill="#EFF7FF" stroke="${accent}" stroke-width="1.6" stroke-linejoin="round" opacity="0.95"/>
      <polygon points="${poly.innerPoints}" fill="none" stroke="${accent}" stroke-width="0.65" stroke-dasharray="3 4" opacity="0.42"/>
      ${notches}
      ${studs}
    </svg>`;
  }

  function renderStickFace(mood, isElder, alive) {
    const stroke = alive ? (isElder ? '#E6DED0' : '#2A1F18') : '#5B6778';
    const eyeY = 29;

    if (!alive) {
      return `
        <path d="M33.2 ${eyeY - 2}l3.4 3.4M36.6 ${eyeY - 2}l-3.4 3.4" stroke="${stroke}" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M43.4 ${eyeY - 2}l3.4 3.4M46.8 ${eyeY - 2}l-3.4 3.4" stroke="${stroke}" stroke-width="1.7" stroke-linecap="round"/>
        <path d="M36 35.4q2-1.4 4 0t4 0" stroke="${stroke}" stroke-width="1.5" stroke-linecap="round" fill="none"/>
      `;
    }

    if (mood === 'sleeping') {
      return `
        <path d="M32.8 ${eyeY + 0.4}q2.1 1.8 4.2 0" stroke="${stroke}" stroke-width="1.7" stroke-linecap="round" fill="none"/>
        <path d="M43 ${eyeY + 0.4}q2.1 1.8 4.2 0" stroke="${stroke}" stroke-width="1.7" stroke-linecap="round" fill="none"/>
        <path d="M38 35.1h4" stroke="#8C5343" stroke-width="1.5" stroke-linecap="round"/>
      `;
    }

    if (mood === 'speaking') {
      return `
        <circle cx="35.1" cy="${eyeY - 0.2}" r="1.9" fill="#2A1F18"/>
        <circle cx="44.9" cy="${eyeY - 0.2}" r="1.9" fill="#2A1F18"/>
        <circle cx="35.7" cy="${eyeY - 0.9}" r="0.65" fill="#FFFDF8"/>
        <circle cx="45.5" cy="${eyeY - 0.9}" r="0.65" fill="#FFFDF8"/>
        <ellipse cx="40" cy="35.2" rx="3.1" ry="2.6" fill="#9A3626" stroke="#2A1F18" stroke-width="1.1"/>
        <path d="M38.2 34.4h3.6" stroke="#FDF4E7" stroke-width="0.9" stroke-linecap="round"/>
      `;
    }

    if (mood === 'win') {
      return `
        <path d="M32.6 ${eyeY + 0.7}c1.4-2.6 3.9-2.6 5.2 0" stroke="#2A1F18" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        <path d="M42.2 ${eyeY + 0.7}c1.4-2.6 3.9-2.6 5.2 0" stroke="#2A1F18" stroke-width="1.8" stroke-linecap="round" fill="none"/>
        <path d="M35.5 34.2c2.2 3 6.8 3 9 0" stroke="#A63626" stroke-width="1.9" stroke-linecap="round" fill="none"/>
      `;
    }

    if (mood === 'thinking') {
      return `
        <path d="M32.4 25.6c1.6-.8 3.6-.7 5 .1" stroke="${stroke}" stroke-width="1.4" stroke-linecap="round" fill="none"/>
        <path d="M42.8 24.5c1.6-1.2 3.6-1.1 5-.1" stroke="${stroke}" stroke-width="1.4" stroke-linecap="round" fill="none"/>
        <circle cx="35.6" cy="${eyeY - 0.7}" r="1.75" fill="#2A1F18"/>
        <circle cx="45.6" cy="${eyeY - 0.7}" r="1.75" fill="#2A1F18"/>
        <path d="M37.4 35.6c1.9-.6 3.8-.4 5.4.3" stroke="#8C4A3A" stroke-width="1.5" stroke-linecap="round" fill="none"/>
      `;
    }

    if (mood === 'alert') {
      return `
        <path d="M32.4 24.6c1.6-.9 3.6-.4 4.8.8" stroke="${stroke}" stroke-width="1.5" stroke-linecap="round" fill="none"/>
        <path d="M42.8 25.4c1.2-1.2 3.2-1.7 4.8-.8" stroke="${stroke}" stroke-width="1.5" stroke-linecap="round" fill="none"/>
        <circle cx="35" cy="${eyeY}" r="2.15" fill="#2A1F18"/>
        <circle cx="45" cy="${eyeY}" r="2.15" fill="#2A1F18"/>
        <circle cx="35.6" cy="${eyeY - 0.7}" r="0.7" fill="#FFFDF8"/>
        <circle cx="45.6" cy="${eyeY - 0.7}" r="0.7" fill="#FFFDF8"/>
        <ellipse cx="40" cy="35.5" rx="2.4" ry="2.2" fill="#9A3626"/>
      `;
    }

    if (mood === 'active') {
      return `
        <circle cx="35" cy="${eyeY}" r="2" fill="#2A1F18"/>
        <circle cx="45" cy="${eyeY}" r="2" fill="#2A1F18"/>
        <circle cx="35.6" cy="${eyeY - 0.7}" r="0.7" fill="#FFFDF8"/>
        <circle cx="45.6" cy="${eyeY - 0.7}" r="0.7" fill="#FFFDF8"/>
        <path d="M36.2 34.4c1.8 2.1 5.8 2.1 7.6 0" stroke="#9B4030" stroke-width="1.8" stroke-linecap="round" fill="none"/>
      `;
    }

    // idle
    return `
      <circle cx="35" cy="${eyeY}" r="1.75" fill="#2A1F18"/>
      <circle cx="45" cy="${eyeY}" r="1.75" fill="#2A1F18"/>
      <circle cx="35.5" cy="${eyeY - 0.65}" r="0.58" fill="#FFFDF8"/>
      <circle cx="45.5" cy="${eyeY - 0.65}" r="0.58" fill="#FFFDF8"/>
      <path d="M36.8 34.8c1.6 1.3 4.8 1.3 6.4 0" stroke="#98503F" stroke-width="1.5" stroke-linecap="round" fill="none"/>
    `;
  }

  function renderStickHeadgear(char) {
    if (char.hairStyle === 'khannong') {
      return `
        <path d="M27.6 25c0-8.6 5.2-13.2 12.4-13.2S52.4 16.4 52.4 25c-3.4-2.6-7.6-3.7-12.4-3.7S31 22.4 27.6 25Z" fill="${char.cloakColor}" stroke="${char.accentColor}" stroke-width="1.2"/>
        <path d="M28.8 21.8c3.6-1.9 7.3-2.6 11.2-2.6s7.6.7 11.2 2.6" stroke="${char.accentColor}" stroke-width="1" fill="none" opacity="0.9"/>
      `;
    }
    if (char.hairStyle === 'bun') {
      return `
        <circle cx="40" cy="12.2" r="5.6" fill="#2A1F1B"/>
        <path d="M27.8 25.5c1.5-5.6 6.2-8.2 12.2-8.2s10.7 2.6 12.2 8.2c-3-2-6.8-3-12.2-3s-9.2 1-12.2 3Z" fill="#2A1F1B"/>
        <line x1="30.5" y1="13.2" x2="52" y2="9.8" stroke="${char.accentColor}" stroke-width="1.9" stroke-linecap="round"/>
        <circle cx="52.4" cy="9.6" r="2.2" fill="#C94B38" stroke="${char.accentColor}" stroke-width="1"/>
      `;
    }
    if (char.hairStyle === 'fedora') {
      return `
        <path d="M28.5 21.8c1-7 5-10.6 11.5-10.6s10.5 3.6 11.5 10.6Z" fill="#4A2E1D" stroke="#26160C" stroke-width="1.1"/>
        <rect x="28.8" y="17.8" width="22.4" height="3.2" rx="1.2" fill="${char.accentColor}"/>
        <ellipse cx="40" cy="21.9" rx="16.8" ry="3.4" fill="#3D2516" stroke="#26160C" stroke-width="1"/>
      `;
    }
    if (char.hairStyle === 'elder') {
      return `
        <path d="M27.8 24c1-7.8 5.2-11.5 12.2-11.5s11.2 3.7 12.2 11.5c-3.1-2.5-7.2-3.6-12.2-3.6s-9.1 1.1-12.2 3.6Z" fill="#EAE3D7" stroke="#C5B9A6" stroke-width="0.9"/>
        <rect x="29.4" y="16.4" width="21.2" height="3.2" rx="1.5" fill="${char.accentColor}" opacity="0.9"/>
        <circle cx="40" cy="18" r="1.9" fill="#DFB054"/>
      `;
    }
    if (char.hairStyle === 'nonla') {
      return `
        <path d="M15 23.2Q40 1.2 65 23.2Q40 27.1 15 23.2Z" fill="#ECD9B2" stroke="#B79253" stroke-width="1.4"/>
        <path d="M21 20.5Q40 8 59 20.5" stroke="#C7A467" stroke-width="0.85" fill="none" opacity="0.75"/>
        <path d="M26.5 17.5Q40 11.5 53.5 17.5" stroke="#C7A467" stroke-width="0.8" fill="none" opacity="0.7"/>
      `;
    }
    // topknot (tea_master)
    return `
      <circle cx="40" cy="13.8" r="4.6" fill="#3B312B"/>
      <rect x="36" y="15.8" width="8" height="2.2" rx="1.1" fill="${char.accentColor}"/>
      <path d="M28.2 25.4c1.2-5.6 5.4-8.8 11.8-8.8s10.6 3.2 11.8 8.8c-3.3-2.3-7.1-3.3-11.8-3.3s-8.5 1-11.8 3.3Z" fill="#3B312B"/>
    `;
  }

  function renderStickAccessory(char) {
    if (char.accessory === 'fan') {
      return `
        <g transform="translate(61 52) rotate(12)">
          <path d="M0 9L-8.5 -2A11 11 0 0 1 8.5 -2Z" fill="#F8F1E1" stroke="${char.accentColor}" stroke-width="1.3"/>
          <line x1="0" y1="9" x2="0" y2="-3.5" stroke="${char.accentColor}" stroke-width="0.8" opacity="0.75"/>
          <circle cx="0" cy="9" r="1.4" fill="#6D442B"/>
        </g>
      `;
    }
    if (char.accessory === 'hairpin') {
      return `
        <path d="M56 46c2.6 1 3.8 3 3.4 6.2" stroke="${char.accentColor}" stroke-width="1.9" stroke-linecap="round" fill="none"/>
        <circle cx="56" cy="46" r="1.8" fill="${char.accentColor}"/>
      `;
    }
    if (char.accessory === 'magnifier') {
      return `
        <g transform="translate(62 50)">
          <line x1="3" y1="3" x2="7.5" y2="9" stroke="#3D2516" stroke-width="2.4" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="5" fill="rgba(218, 238, 245, 0.8)" stroke="${char.accentColor}" stroke-width="1.8"/>
          <path d="M-2.2 -1.6a2.5 2.5 0 0 1 2.2 -1.5" stroke="#FFFFFF" stroke-width="1.1" stroke-linecap="round" fill="none"/>
        </g>
      `;
    }
    if (char.accessory === 'beard') {
      return `
        <path d="M34.5 36.8c2 5.4 3.8 9.2 5.5 11.2 1.7-2 3.5-5.8 5.5-11.2-2 .9-3.7 1.3-5.5 1.3s-3.5-.4-5.5-1.3Z" fill="#F2ECE0" stroke="#CFC3B0" stroke-width="0.8"/>
      `;
    }
    if (char.accessory === 'scarf') {
      return `
        <path d="M31.5 41.8c3 2.4 5.8 3.2 8.5 3.2s5.5-.8 8.5-3.2l-1.5 4.2c-2.3 1.4-4.7 2-7 2s-4.7-.6-7-2Z" fill="#2A2624"/>
        <path d="M34 43.2l1.2 3M38 44.3l.6 3.2M42 44.3l-.6 3.2M46 43.2l-1.2 3" stroke="#EAE2D2" stroke-width="1.2" stroke-linecap="round"/>
      `;
    }
    // teacup
    return `
      <g transform="translate(62 55)">
        <path d="M-5.5 0h11l-1.4 5.4a2.4 2.4 0 0 1-2.3 1.8H-1.8a2.4 2.4 0 0 1-2.3-1.8Z" fill="#D9EAE0" stroke="#4D7E69" stroke-width="1.2"/>
        <ellipse cx="0" cy="0" rx="5.5" ry="1.5" fill="#9AC2AD" stroke="#4D7E69" stroke-width="0.9"/>
        <path d="M-1.5 -3c-.8-1.5.8-2.4.1-3.8" stroke="#F4EFE6" stroke-width="1.1" stroke-linecap="round" fill="none" opacity="0.85"/>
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
    const skin = alive ? '#F6DCC1' : '#DCE2EC';
    const limbStroke = alive ? '#2A1F18' : '#64748B';
    const opacityAttr = alive ? '' : ' opacity="0.52"';
    const headRing = opts.color && alive
      ? `<circle cx="40" cy="29.5" r="14.2" fill="none" stroke="${opts.color}" stroke-width="1.4" opacity="0.6"/>`
      : '';

    const soundWaves = isSpeaking && alive ? `
      <g class="stick-voice-waves" fill="none" stroke="#2FA37A" stroke-width="1.8" stroke-linecap="round">
        <path d="M22.5 23.5c-2.6 3.5-2.6 8.5 0 12" opacity="0.92"/>
        <path d="M18.2 20c-4.2 5.4-4.2 13.6 0 19" opacity="0.58"/>
        <path d="M57.5 23.5c2.6 3.5 2.6 8.5 0 12" opacity="0.92"/>
        <path d="M61.8 20c4.2 5.4 4.2 13.6 0 19" opacity="0.58"/>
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
      <g fill="#DFB054">
        <circle cx="57" cy="18" r="1.6"/>
        <circle cx="62" cy="14" r="2.2"/>
        <circle cx="67.5" cy="10" r="1.6"/>
      </g>
    ` : '';

    const alertTick = mood === 'alert' && alive ? `
      <g stroke="#B5422E" stroke-width="2" stroke-linecap="round">
        <line x1="60" y1="10" x2="60" y2="17"/>
        <circle cx="60" cy="21" r="1.1" fill="#B5422E" stroke="none"/>
      </g>
    ` : '';

    const heldCardsSvg = holdingCards ? `
      <g transform="translate(21 57)">
        <rect x="-6.5" y="-8.5" width="9" height="12.5" rx="1.6" fill="#B5422E" stroke="#FCF9F3" stroke-width="1" transform="rotate(-18)"/>
        <rect x="-3.2" y="-9.5" width="9" height="12.5" rx="1.6" fill="#1E6B58" stroke="#FCF9F3" stroke-width="1" transform="rotate(-2)"/>
        <rect x="0.4" y="-8.2" width="9" height="12.5" rx="1.6" fill="#DFB054" stroke="#FCF9F3" stroke-width="1" transform="rotate(14)"/>
      </g>
    ` : '';

    return `<svg viewBox="0 0 80 72" aria-hidden="true"${opacityAttr}>
      <ellipse cx="40" cy="67.2" rx="26" ry="3.4" fill="rgba(20, 62, 108, 0.14)"/>
      <g class="stick-body">
        <!-- Crisp stick torso & cloak accent -->
        <line x1="40" y1="41" x2="40" y2="63.5" stroke="${limbStroke}" stroke-width="4.4" stroke-linecap="round"/>
        <path d="M31.5 46.5Q40 43.2 48.5 46.5L51.5 64.5H28.5Z" fill="${cloak}" stroke="${limbStroke}" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M34 45.2L40 53.5l6-8.3" fill="none" stroke="${accent}" stroke-width="2" stroke-linejoin="round"/>
        <!-- Angled stick arms resting on table edge -->
        <path d="M33 48L20 55.5L22 63.2" fill="none" stroke="${limbStroke}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M47 48L60 55.5L58 63.2" fill="none" stroke="${limbStroke}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
        <!-- Rounded stick hands on foreground rim -->
        <circle cx="22.4" cy="63.5" r="3.4" fill="${skin}" stroke="${limbStroke}" stroke-width="1.4"/>
        <circle cx="57.6" cy="63.5" r="3.4" fill="${skin}" stroke="${limbStroke}" stroke-width="1.4"/>
        <!-- Neck line -->
        <line x1="40" y1="40" x2="40" y2="45.2" stroke="${limbStroke}" stroke-width="3.2" stroke-linecap="round"/>
      </g>
      ${headRing}
      <!-- Expressive round stick-figure head -->
      <circle cx="40" cy="29.5" r="12.2" fill="${skin}" stroke="${limbStroke}" stroke-width="1.9"/>
      ${alive && !isSleeping ? '<ellipse cx="31.8" cy="32.8" rx="2.1" ry="1.1" fill="rgba(210, 96, 78, 0.32)"/><ellipse cx="48.2" cy="32.8" rx="2.1" ry="1.1" fill="rgba(210, 96, 78, 0.32)"/>' : ''}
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

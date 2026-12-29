export const table3d = (() => {
  const CHARACTERS = [
    {
      id: 'scholar',
      name: 'Thư Sinh',
      title: 'Áo dài men ngọc · Quạt giấy',
      cloakColor: '#1E6B58',
      accentColor: '#DFB054',
      hairStyle: 'khannong',
      accessory: 'fan'
    },
    {
      id: 'heroine',
      name: 'Nữ Hiệp',
      title: 'Áo đỏ son mài · Trâm đồng cổ',
      cloakColor: '#B5422E',
      accentColor: '#E5BE67',
      hairStyle: 'bun',
      accessory: 'hairpin'
    },
    {
      id: 'detective',
      name: 'Thám Tử',
      title: 'Áo khoác nâu · Mũ phớt & kính lúp',
      cloakColor: '#6D442B',
      accentColor: '#D7A84E',
      hairStyle: 'fedora',
      accessory: 'magnifier'
    },
    {
      id: 'master',
      name: 'Kỳ Thủ',
      title: 'Áo gấm vàng đồng · Râu bạc',
      cloakColor: '#B7832B',
      accentColor: '#7A2E20',
      hairStyle: 'elder',
      accessory: 'beard'
    },
    {
      id: 'traveler',
      name: 'Lữ Khách',
      title: 'Khăn rằn · Nón lá cách điệu',
      cloakColor: '#2E5E6E',
      accentColor: '#E8CFA0',
      hairStyle: 'nonla',
      accessory: 'scarf'
    },
    {
      id: 'tea_master',
      name: 'Trà Sư',
      title: 'Áo nâu thiền · Tách trà sen',
      cloakColor: '#5B4636',
      accentColor: '#78A88D',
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
    chess: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(138, 92, 50, 0.11)' },
    xiangqi: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(165, 112, 56, 0.12)' },
    checkers: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(122, 74, 42, 0.11)' },
    reversi: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(30, 107, 88, 0.14)' },
    ludo: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(183, 131, 43, 0.11)' },
    oanquan: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(104, 76, 48, 0.12)' },
    coganh: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(148, 96, 52, 0.11)' },
    cohum: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(128, 66, 42, 0.12)' },
    baucua: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(181, 66, 46, 0.11)' },
    monopoly: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(46, 125, 91, 0.13)' },
    catan: { tiltDeg: 11, scale: 0.965, depthPx: 12, feltTint: 'rgba(43, 118, 128, 0.13)' },
    // Dense reading / card boards (flat plane inside carved 3D slab for 100% accurate native taps)
    caro: { tiltDeg: 0, scale: 0.99, depthPx: 8, feltTint: 'rgba(168, 130, 74, 0.08)' },
    uno: { tiltDeg: 0, scale: 0.99, depthPx: 8, feltTint: 'rgba(181, 66, 46, 0.08)' },
    explodingkittens: { tiltDeg: 0, scale: 0.99, depthPx: 8, feltTint: 'rgba(186, 76, 40, 0.09)' },
    codenames: { tiltDeg: 0, scale: 0.99, depthPx: 8, feltTint: 'rgba(46, 94, 110, 0.09)' },
    werewolf: { tiltDeg: 0, scale: 0.99, depthPx: 8, feltTint: 'rgba(122, 46, 58, 0.10)' },
    spyfall: { tiltDeg: 0, scale: 0.99, depthPx: 8, feltTint: 'rgba(43, 91, 108, 0.09)' },
    truthordare: { tiltDeg: 0, scale: 0.99, depthPx: 8, feltTint: 'rgba(169, 70, 58, 0.08)' },
    detective: { tiltDeg: 0, scale: 0.99, depthPx: 8, feltTint: 'rgba(109, 68, 43, 0.10)' }
  };

  function getCharacterById(id) {
    return CHARACTERS.find((c) => c.id === id) || CHARACTERS[0];
  }

  function getOpponentPersona(gameId) {
    return OPPONENT_BY_GAME[gameId] || 'master';
  }

  function getGameTilt(gameId) {
    const profile = TILT_PROFILES[gameId];
    if (profile) return { ...profile };
    return { tiltDeg: 14, scale: 0.96, depthPx: 12, feltTint: 'rgba(138, 92, 50, 0.10)' };
  }

  function renderFaceFeatures(mood, isElder) {
    const browColor = isElder ? '#E6DED0' : '#2C211A';
    const eyeY = 35;

    if (mood === 'win') {
      return `
        <path d="M31.5 ${eyeY + 0.5}c1.4-2.4 4.2-2.4 5.6 0" stroke="#2C211A" stroke-width="1.9" stroke-linecap="round" fill="none"/>
        <path d="M42.9 ${eyeY + 0.5}c1.4-2.4 4.2-2.4 5.6 0" stroke="#2C211A" stroke-width="1.9" stroke-linecap="round" fill="none"/>
        <path d="M35.5 41.2c2.5 3.1 6.5 3.1 9 0" stroke="#9B3A2A" stroke-width="2" stroke-linecap="round" fill="none"/>
        <path d="M30 31.2c2-1.4 4.5-1.5 6.4-.5" stroke="${browColor}" stroke-width="1.5" stroke-linecap="round" fill="none"/>
        <path d="M43.6 30.7c1.9-1 4.4-.9 6.4.5" stroke="${browColor}" stroke-width="1.5" stroke-linecap="round" fill="none"/>
      `;
    }

    if (mood === 'thinking') {
      return `
        <path d="M30.5 31.5c2-1 4.5-.8 6 .2" stroke="${browColor}" stroke-width="1.6" stroke-linecap="round" fill="none"/>
        <path d="M43.5 30.2c2-1.6 4.5-1.4 6.2-.2" stroke="${browColor}" stroke-width="1.6" stroke-linecap="round" fill="none"/>
        <circle cx="34.5" cy="${eyeY - 0.6}" r="1.9" fill="#2C211A"/>
        <circle cx="46" cy="${eyeY - 0.6}" r="1.9" fill="#2C211A"/>
        <circle cx="35.1" cy="${eyeY - 1.3}" r="0.65" fill="#FFFDF8"/>
        <circle cx="46.6" cy="${eyeY - 1.3}" r="0.65" fill="#FFFDF8"/>
        <path d="M37 42.4c2.1-.6 4.3-.4 6 .3" stroke="#8C4A3A" stroke-width="1.7" stroke-linecap="round" fill="none"/>
      `;
    }

    if (mood === 'alert') {
      return `
        <path d="M30.5 29.8c2-.9 4.5-.4 6 1" stroke="${browColor}" stroke-width="1.65" stroke-linecap="round" fill="none"/>
        <path d="M43.5 30.8c1.5-1.4 4-1.9 6-1" stroke="${browColor}" stroke-width="1.65" stroke-linecap="round" fill="none"/>
        <circle cx="34.2" cy="${eyeY}" r="2.35" fill="#2C211A"/>
        <circle cx="45.8" cy="${eyeY}" r="2.35" fill="#2C211A"/>
        <circle cx="34.9" cy="${eyeY - 0.8}" r="0.8" fill="#FFFDF8"/>
        <circle cx="46.5" cy="${eyeY - 0.8}" r="0.8" fill="#FFFDF8"/>
        <ellipse cx="40" cy="42.6" rx="2.7" ry="2.2" fill="#8E3829"/>
      `;
    }

    if (mood === 'active') {
      return `
        <path d="M30.8 31.2c1.8-1 4-.9 5.7.1" stroke="${browColor}" stroke-width="1.5" stroke-linecap="round" fill="none"/>
        <path d="M43.5 31.3c1.7-1 3.9-1.1 5.7-.1" stroke="${browColor}" stroke-width="1.5" stroke-linecap="round" fill="none"/>
        <circle cx="34.2" cy="${eyeY}" r="2.1" fill="#2C211A"/>
        <circle cx="45.8" cy="${eyeY}" r="2.1" fill="#2C211A"/>
        <circle cx="34.9" cy="${eyeY - 0.8}" r="0.75" fill="#FFFDF8"/>
        <circle cx="46.5" cy="${eyeY - 0.8}" r="0.75" fill="#FFFDF8"/>
        <path d="M36.3 41.5c1.8 1.9 5.6 1.9 7.4 0" stroke="#9B4030" stroke-width="1.8" stroke-linecap="round" fill="none"/>
      `;
    }

    // idle
    return `
      <path d="M31 31.6c1.8-.8 3.8-.7 5.2.1" stroke="${browColor}" stroke-width="1.4" stroke-linecap="round" fill="none"/>
      <path d="M43.8 31.7c1.4-.8 3.4-.9 5.2-.1" stroke="${browColor}" stroke-width="1.4" stroke-linecap="round" fill="none"/>
      <circle cx="34.2" cy="${eyeY}" r="1.85" fill="#2C211A"/>
      <circle cx="45.8" cy="${eyeY}" r="1.85" fill="#2C211A"/>
      <circle cx="34.8" cy="${eyeY - 0.7}" r="0.6" fill="#FFFDF8"/>
      <circle cx="46.4" cy="${eyeY - 0.7}" r="0.6" fill="#FFFDF8"/>
      <path d="M36.8 41.8c1.7 1.3 4.7 1.3 6.4 0" stroke="#98503F" stroke-width="1.6" stroke-linecap="round" fill="none"/>
    `;
  }

  function renderBackHair(char) {
    if (char.hairStyle === 'bun') {
      return `
        <circle cx="40" cy="14.5" r="7.2" fill="#2A1F1B"/>
        <path d="M25.5 34c-.5-11 5.5-18.5 14.5-18.5S55 23 54.5 34c-1.5-2-3.2-3.5-4.8-4.5H30.3c-1.6 1-3.3 2.5-4.8 4.5Z" fill="#2A1F1B"/>
      `;
    }
    if (char.hairStyle === 'topknot') {
      return `
        <circle cx="40" cy="15.5" r="5.5" fill="#3B312B"/>
        <rect x="35.5" y="18.2" width="9" height="2.6" rx="1.3" fill="${char.accentColor}"/>
      `;
    }
    if (char.hairStyle === 'nonla') {
      return `<path d="M12 27.5Q40 1.5 68 27.5Z" fill="#EAD7AE" stroke="#B79253" stroke-width="1.6"/>`;
    }
    if (char.hairStyle === 'elder') {
      return `<path d="M26.5 31.5c0-10 6-16 13.5-16s13.5 6 13.5 16c-1.8-2.5-4.2-4-7-4.5H33.5c-2.8.5-5.2 2-7 4.5Z" fill="#E6DED0"/>`;
    }
    return '';
  }

  function renderHeadgear(char) {
    if (char.hairStyle === 'khannong') {
      return `
        <path d="M26.5 30c0-10.5 5.5-16.5 13.5-16.5S53.5 19.5 53.5 30c-3.5-3.2-8.2-4.6-13.5-4.6S30 26.8 26.5 30Z" fill="#24201E"/>
        <path d="M25.2 28.2c4.5-3.6 9.8-5.1 14.8-5.1s10.3 1.5 14.8 5.1c-1.2 1.8-2.2 2.4-3.8 2-3.5-1.1-7.2-1.8-11-1.8s-7.5.7-11 1.8c-1.6.4-2.6-.2-3.8-2Z" fill="${char.cloakColor}" stroke="${char.accentColor}" stroke-width="1.2"/>
        <path d="M27.6 25.5c4-2.2 8.2-3.2 12.4-3.2s8.4 1 12.4 3.2" stroke="${char.accentColor}" stroke-width="1.1" fill="none" opacity="0.85"/>
      `;
    }
    if (char.hairStyle === 'bun') {
      return `
        <path d="M26.5 31c1.2-6.2 6.8-9.2 13.5-9.2S52.3 24.8 53.5 31c-2.8-2.5-6.5-3.5-11.2-3.2-5 .3-9.2 1.6-15.8 3.2Z" fill="#2A1F1B"/>
        <line x1="29" y1="15.5" x2="53" y2="11.5" stroke="${char.accentColor}" stroke-width="2.1" stroke-linecap="round"/>
        <circle cx="53.6" cy="11.3" r="2.6" fill="#C94B38" stroke="${char.accentColor}" stroke-width="1.2"/>
      `;
    }
    if (char.hairStyle === 'fedora') {
      return `
        <path d="M26 27c1-9 5.5-13.5 14-13.5S53 18 54 27Z" fill="#4A2E1D" stroke="#2D1A0F" stroke-width="1.1"/>
        <rect x="26.5" y="21.5" width="27" height="4.2" rx="1.6" fill="${char.accentColor}"/>
        <ellipse cx="40" cy="26.8" rx="19.5" ry="4.1" fill="#3D2516" stroke="#26160C" stroke-width="1.1"/>
      `;
    }
    if (char.hairStyle === 'elder') {
      return `
        <path d="M26.5 28.5c1-9.2 6-14 13.5-14s12.5 4.8 13.5 14c-3.2-3-7.8-4.4-13.5-4.4s-10.3 1.4-13.5 4.4Z" fill="#E6DED0" stroke="#C5B9A6" stroke-width="0.8"/>
        <rect x="28" y="20.2" width="24" height="4" rx="2" fill="${char.accentColor}" opacity="0.9"/>
        <circle cx="40" cy="22.2" r="2.2" fill="#DFB054"/>
      `;
    }
    if (char.hairStyle === 'nonla') {
      return `
        <path d="M12 27.5Q40 1.5 68 27.5Q40 31.8 12 27.5Z" fill="#ECD9B2" stroke="#B79253" stroke-width="1.5"/>
        <path d="M18.5 24.4Q40 9.5 61.5 24.4" stroke="#C7A467" stroke-width="0.9" fill="none" opacity="0.75"/>
        <path d="M24 20.5Q40 13.5 56 20.5" stroke="#C7A467" stroke-width="0.9" fill="none" opacity="0.7"/>
        <path d="M28.5 28.5c1.5 5 5.5 11 11.5 15.5" stroke="#B5422E" stroke-width="1.1" fill="none" opacity="0.45"/>
        <path d="M51.5 28.5c-1.5 5-5.5 11-11.5 15.5" stroke="#B5422E" stroke-width="1.1" fill="none" opacity="0.45"/>
      `;
    }
    // topknot (tea_master)
    return `
      <path d="M26.8 30.2c1-7 6-11.5 13.2-11.5s12.2 4.5 13.2 11.5c-3.5-2.8-8-4-13.2-4s-9.7 1.2-13.2 4Z" fill="#3B312B"/>
    `;
  }

  function renderAccessory(char) {
    if (char.accessory === 'fan') {
      return `
        <g transform="translate(50 47) rotate(-14)">
          <path d="M0 14L-11 0A14.5 14.5 0 0 1 11 0Z" fill="#F8F1E1" stroke="${char.accentColor}" stroke-width="1.5"/>
          <line x1="0" y1="14" x2="-5" y2="-1.5" stroke="${char.accentColor}" stroke-width="0.9" opacity="0.7"/>
          <line x1="0" y1="14" x2="0" y2="-3" stroke="${char.accentColor}" stroke-width="0.9" opacity="0.7"/>
          <line x1="0" y1="14" x2="5" y2="-1.5" stroke="${char.accentColor}" stroke-width="0.9" opacity="0.7"/>
          <circle cx="0" cy="14" r="1.8" fill="#6D442B"/>
        </g>
      `;
    }
    if (char.accessory === 'hairpin') {
      return `
        <path d="M56 49c3.2 1.2 4.8 4 4.2 7.8" stroke="${char.accentColor}" stroke-width="2.1" stroke-linecap="round" fill="none"/>
        <circle cx="56" cy="49" r="2.2" fill="${char.accentColor}"/>
      `;
    }
    if (char.accessory === 'magnifier') {
      return `
        <g transform="translate(56 50)">
          <line x1="4" y1="4" x2="9.5" y2="11" stroke="#3D2516" stroke-width="3" stroke-linecap="round"/>
          <circle cx="0" cy="0" r="6.4" fill="rgba(218, 238, 245, 0.72)" stroke="${char.accentColor}" stroke-width="2.1"/>
          <path d="M-3 -2a3.2 3.2 0 0 1 3-2" stroke="#FFFFFF" stroke-width="1.3" stroke-linecap="round" fill="none" opacity="0.9"/>
        </g>
      `;
    }
    if (char.accessory === 'beard') {
      return `
        <path d="M33.5 41.2c1.8 1.4 3.8 1.8 6.5 1.8s4.7-.4 6.5-1.8c-1.8-.4-4.2-.1-6.5.3-2.3-.4-4.7-.7-6.5-.3Z" fill="#ECE5D8"/>
        <path d="M33 44.5c2 6.8 4.4 13.5 7 15.8 2.6-2.3 5-9 7-15.8-2.4 1.2-4.7 1.8-7 1.8s-4.6-.6-7-1.8Z" fill="#F2ECE0" stroke="#D1C6B3" stroke-width="0.9"/>
      `;
    }
    if (char.accessory === 'scarf') {
      return `
        <path d="M24.5 49.5c4.5 3.6 9.8 5.2 15.5 5.2s11-1.6 15.5-5.2l-2.5 5.8c-4 2.4-8.4 3.5-13 3.5s-9-1.1-13-3.5Z" fill="#2A2624"/>
        <path d="M28 51.8l2 4.2M34 53.5l1.5 4.4M40 54.1v4.4M46 53.5l-1.5 4.4M52 51.8l-2 4.2" stroke="#EAE2D2" stroke-width="1.5" stroke-linecap="round" opacity="0.88"/>
      `;
    }
    // teacup (tea_master)
    return `
      <g transform="translate(56 54)">
        <path d="M-7 0h14l-1.8 6.8a3.2 3.2 0 0 1-3.1 2.4H-2.1a3.2 3.2 0 0 1-3.1-2.4Z" fill="#D9EAE0" stroke="#4D7E69" stroke-width="1.5"/>
        <ellipse cx="0" cy="0" rx="7" ry="1.9" fill="#9AC2AD" stroke="#4D7E69" stroke-width="1.1"/>
        <path d="M-2.2 -4.2c-1.2-2.1 1-3.4.2-5.4" stroke="#F4EFE6" stroke-width="1.4" stroke-linecap="round" fill="none" opacity="0.85"/>
        <path d="M2.2 -3.8c1-1.9-1-3.1-.1-4.9" stroke="#F4EFE6" stroke-width="1.2" stroke-linecap="round" fill="none" opacity="0.7"/>
      </g>
    `;
  }

  function renderCharacterSvg(personaId, mood = 'idle') {
    const char = getCharacterById(personaId);
    const isElder = char.id === 'master';
    const backHair = renderBackHair(char);
    const headgear = renderHeadgear(char);
    const face = renderFaceFeatures(mood, isElder);
    const accessory = renderAccessory(char);

    return `<svg viewBox="0 0 80 72" aria-hidden="true">
      <ellipse cx="40" cy="67.5" rx="28" ry="3.8" fill="rgba(28, 18, 10, 0.22)"/>
      <path d="M13 69c1.2-12.5 8.5-20.5 21.5-22.2h11c13 1.7 20.3 9.7 21.5 22.2Z" fill="${char.cloakColor}" stroke="rgba(26,18,12,0.28)" stroke-width="1.4"/>
      <path d="M31.5 47.4L40 59.5l8.5-12.1" fill="none" stroke="${char.accentColor}" stroke-width="2.4" stroke-linejoin="round"/>
      <path d="M34 46.8h12l-6 9Z" fill="#F5EDE0"/>
      <rect x="35.6" y="42.5" width="8.8" height="6.8" rx="3.4" fill="#E6BC94"/>
      ${backHair}
      <circle cx="26.2" cy="35.2" r="3" fill="#E8BE96"/>
      <circle cx="53.8" cy="35.2" r="3" fill="#E8BE96"/>
      <ellipse cx="40" cy="34.2" rx="13.8" ry="13.2" fill="#F1CAA4" stroke="rgba(90, 56, 34, 0.22)" stroke-width="1"/>
      <ellipse cx="30.6" cy="39.2" rx="2.7" ry="1.4" fill="rgba(206, 98, 82, 0.34)"/>
      <ellipse cx="49.4" cy="39.2" rx="2.7" ry="1.4" fill="rgba(206, 98, 82, 0.34)"/>
      ${headgear}
      ${face}
      ${accessory}
    </svg>`;
  }

  return {
    CHARACTERS,
    EMOTES,
    getCharacterById,
    getOpponentPersona,
    getGameTilt,
    renderCharacterSvg
  };
})();

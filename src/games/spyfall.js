export const SpyfallEngine = (() => {
  const LOCATIONS = [
    {
      id: 'cho-ben-thanh',
      name: 'Chợ Bến Thành',
      icon: '🏮',
      roles: ['Tiểu thương vải', 'Khách du lịch', 'Chủ sạp ăn vặt', 'Bảo vệ chợ', 'Người mặc cả', 'Thợ sửa đồng hồ']
    },
    {
      id: 'pho-co-hoi-an',
      name: 'Phố Cổ Hội An',
      icon: '🪔',
      roles: ['Thợ may áo dài', 'Người chèo ghe', 'Bán đèn lồng', 'Nhiếp ảnh gia', 'Hướng dẫn viên', 'Khách uống trà']
    },
    {
      id: 'ho-guom',
      name: 'Hồ Gươm',
      icon: '🐢',
      roles: ['Người chạy bộ', 'Chú bán kem Tràng Tiền', 'Họa sĩ vẽ ký họa', 'Cặp đôi đi dạo', 'Hướng dẫn viên', 'Nghệ sĩ đường phố']
    },
    {
      id: 'san-bay-tsn',
      name: 'Sân Bay Tân Sơn Nhất',
      icon: '✈️',
      roles: ['Phi công', 'Tiếp viên hàng không', 'Nhân viên hải quan', 'Khách trễ chuyến', 'Tài xế xe ôm công nghệ', 'Nhân viên soi chiếu']
    },
    {
      id: 'quan-pho',
      name: 'Quán Phở Gia Truyền',
      icon: '🍜',
      roles: ['Đầu bếp chan nước dùng', 'Khách ăn sáng', 'Người bưng bê', 'Chủ quán thu tiền', 'Nhân viên giữ xe', 'Thực khách kén ăn']
    },
    {
      id: 'tau-hoa-bac-nam',
      name: 'Tàu Hỏa Bắc Nam',
      icon: '🚆',
      roles: ['Trưởng tàu', 'Người bán cơm hộp', 'Hành khách giường nằm', 'Nhân viên soát vé', 'Lái tàu', 'Khách ngắm cảnh']
    },
    {
      id: 'bien-nha-trang',
      name: 'Bãi Biển Nha Trang',
      icon: '🏖️',
      roles: ['Cứu hộ bãi biển', 'Người bán dừa lạnh', 'Khách tắm nắng', 'Huấn luyện viên lặn', 'Người cho thuê phao', 'Trẻ em xây lâu đài cát']
    },
    {
      id: 'ca-phe-bet',
      name: 'Cà Phê Bệt',
      icon: '☕',
      roles: ['Người bán cà phê đá', 'Sinh viên tán gẫu', 'Người chơi guitar', 'Cô bán bánh tráng trộn', 'Freelancer mang laptop', 'Cảnh sát đi tuần']
    },
    {
      id: 'benh-vien',
      name: 'Bệnh Viện',
      icon: '🏥',
      roles: ['Bác sĩ phẫu thuật', 'Y tá trực đêm', 'Bệnh nhân chờ khám', 'Dược sĩ phát thuốc', 'Người nhà bệnh nhân', 'Bảo vệ sảnh']
    },
    {
      id: 'truong-dai-hoc',
      name: 'Trường Đại Học',
      icon: '🎓',
      roles: ['Giảng viên', 'Sinh viên ngủ gật', 'Lớp trưởng', 'Thủ thư', 'Sinh viên năm nhất', 'Chú bảo vệ cổng']
    },
    {
      id: 'rap-chieu-phim',
      name: 'Rạp Chiếu Phim',
      icon: '🎬',
      roles: ['Nhân viên bán bắp nước', 'Người soát vé', 'Khán giả hay spoil phim', 'Kỹ thuật viên phòng chiếu', 'Cặp đôi ngồi hàng cuối', 'Nhà phê bình phim']
    },
    {
      id: 'sieu-thi',
      name: 'Siêu Thị',
      icon: '🛒',
      roles: ['Thu ngân', 'Người thử đồ ăn miễn phí', 'Nhân viên xếp hàng', 'Bảo vệ soi hóa đơn', 'Mẹ bỉm đi chợ tuần', 'Người giao hàng online']
    },
    {
      id: 'ngan-hang',
      name: 'Ngân Hàng',
      icon: '🏦',
      roles: ['Giao dịch viên', 'Giám đốc chi nhánh', 'Bảo vệ giữ cửa', 'Khách vay mua nhà', 'Chuyên viên tư vấn', 'Nhân viên vận chuyển tiền']
    },
    {
      id: 'dam-cuoi',
      name: 'Đám Cưới',
      icon: '💍',
      roles: ['Cô dâu', 'Chú rể', 'MC dẫn tiệc', 'Phù rể', 'Khách ăn cỗ xa lạ', 'Nhiếp ảnh gia cưới']
    },
    {
      id: 'chua-huong',
      name: 'Lễ Hội Chùa Hương',
      icon: '⛰️',
      roles: ['Người chèo đò suối Yến', 'Du khách hành hương', 'Người bán lễ vật', 'Sư thầy trụ trì', 'Hướng dẫn đoàn', 'Người bán nước mía']
    },
    {
      id: 'tram-khong-gian',
      name: 'Trạm Không Gian',
      icon: '🚀',
      roles: ['Chỉ huy trạm', 'Kỹ sư sửa tàu', 'Nhà sinh học vũ trụ', 'Phi hành gia tập sự', 'Bác sĩ không gian', 'Khách du lịch tỷ phú']
    },
    {
      id: 'tau-ngam',
      name: 'Tàu Ngầm',
      icon: '⚓',
      roles: ['Thuyền trưởng', 'Kỹ thuật viên sonar', 'Đầu bếp trên tàu', 'Sĩ quan hoa tiêu', 'Kỹ sư máy', 'Thủy thủ tân binh']
    },
    {
      id: 'hang-phim',
      name: 'Hãng Phim',
      icon: '🎥',
      roles: ['Đạo diễn', 'Diễn viên chính', 'Diễn viên đóng thế', 'Chuyên viên trang điểm', 'Người cầm boom mic', 'Biên kịch']
    },
    {
      id: 'khach-san-5-sao',
      name: 'Khách Sạn 5 Sao',
      icon: '🏨',
      roles: ['Lễ tân', 'Nhân viên xách hành lý', 'Bếp trưởng buffet', 'Khách VIP', 'Nhân viên dọn phòng', 'Bảo vệ hồ bơi']
    },
    {
      id: 'san-van-dong',
      name: 'Sân Vận Động',
      icon: '⚽',
      roles: ['Trọng tài', 'Cầu thủ tiền đạo', 'Bình luận viên', 'Cổ động viên cuồng nhiệt', 'Huấn luyện viên', 'Bác sĩ đội bóng']
    },
    {
      id: 'rung-cuc-phuong',
      name: 'Rừng Cúc Phương',
      icon: '🌿',
      roles: ['Kiểm lâm', 'Nhà nghiên cứu thực vật', 'Phượt thủ lạc đường', 'Hướng dẫn viên trekking', 'Người chụp ảnh chim', 'Tình nguyện viên']
    },
    {
      id: 'gom-bat-trang',
      name: 'Xưởng Gốm Bát Tràng',
      icon: '🏺',
      roles: ['Nghệ nhân chuốt gốm', 'Người nung lò', 'Họa sĩ vẽ men lam', 'Khách tập làm gốm', 'Chủ cửa hàng trưng bày', 'Người đóng gói xuất khẩu']
    },
    {
      id: 'cho-noi-cai-rang',
      name: 'Chợ Nổi Cái Răng',
      icon: '🛶',
      roles: ['Chủ ghe bún riêu', 'Người bán trái cây', 'Khách du lịch Tây', 'Người lái đò máy', 'Thương lái thu mua', 'Phóng viên ẩm thực']
    },
    {
      id: 'nha-hat-lon',
      name: 'Nhà Hát Lớn',
      icon: '🎭',
      roles: ['Nhạc trưởng', 'Ca sĩ opera', 'Nghệ sĩ violin', 'Nhân viên soát vé', 'Khán giả hàng đầu', 'Đạo diễn sân khấu']
    }
  ];

  const SAMPLE_QUESTIONS = [
    'Bạn thường có mặt ở đây vào ban ngày hay ban đêm?',
    'Trang phục nào sẽ khiến bạn trông lạc lõng nhất ở nơi này?',
    'Mùi hương hoặc âm thanh đặc trưng nhất ở đây là gì?',
    'Hôm nay bạn đến đây một mình hay đi cùng người khác?',
    'Nếu ở đây mất điện 10 phút, mọi người sẽ làm gì?',
    'Bạn có thường mang tiền mặt khi đến chỗ này không?',
    'Điều gì khiến bạn khó chịu nhất khi ở nơi này?',
    'Ở đây có chỗ ngồi thoải mái không?',
    'Trẻ em có thích được dẫn tới nơi này chơi không?',
    'Bạn ở lại đây trung bình khoảng bao lâu mỗi lần?',
    'Nếu phải chụp một tấm ảnh kỷ niệm tại đây, bạn chọn góc nào?',
    'Bạn có cần đặt lịch hoặc mua vé trước khi tới đây không?',
    'Mùa nào trong năm nơi này đông đúc nhất?',
    'Món đồ nào bạn luôn phải mang theo khi tới đây?',
    'Nếu trời đổ mưa lớn ngay lúc này, ở đây có bị ảnh hưởng không?'
  ];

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

  function makeAvatar(name, fallbackIdx) {
    const trimmed = String(name || '').trim();
    if (!trimmed) return String(fallbackIdx + 1);
    const parts = trimmed.split(/\s+/);
    const last = parts[parts.length - 1];
    return Array.from(last)[0].toUpperCase();
  }

  function cloneState(state) {
    if (!state) return null;
    return {
      location: state.location
        ? {
            id: state.location.id,
            name: state.location.name,
            icon: state.location.icon,
            roles: Array.isArray(state.location.roles) ? state.location.roles.slice() : []
          }
        : null,
      players: Array.isArray(state.players)
        ? state.players.map((p) => ({
            id: p.id,
            name: p.name,
            avatar: p.avatar,
            role: p.role,
            isSpy: Boolean(p.isSpy)
          }))
        : [],
      phase: state.phase || 'reveal',
      timerMinutes: Number(state.timerMinutes) || 5,
      twoSpies: Boolean(state.twoSpies),
      starterId: state.starterId || null,
      revealIndex: Number(state.revealIndex) || 0,
      voteIndex: Number(state.voteIndex) || 0,
      votes: state.votes && typeof state.votes === 'object' ? { ...state.votes } : {},
      accusedId: state.accusedId || null,
      caughtSpyId: state.caughtSpyId || null,
      guessingSpyId: state.guessingSpyId || null,
      spyGuessLocationId: state.spyGuessLocationId || null,
      questionIndex: Number(state.questionIndex) || 0,
      tied: Boolean(state.tied),
      lastVoteResult: state.lastVoteResult
        ? {
            ...state.lastVoteResult,
            tally: state.lastVoteResult.tally ? { ...state.lastVoteResult.tally } : {}
          }
        : null,
      winner: state.winner || null,
      endReason: state.endReason || null
    };
  }

  function createInitialState(options = {}) {
    const {
      playerNames,
      players: inputPlayers,
      playerCount,
      timerMinutes = 5,
      twoSpies = false,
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
      const count = Math.max(3, Math.min(10, Math.floor(Number(playerCount) || 4)));
      for (let i = 0; i < count; i += 1) {
        rawList.push({ id: `p${i + 1}`, name: `Người ${i + 1}`, avatar: String(i + 1) });
      }
    }

    const rLoc = typeof rng === 'function' ? rng() : Math.random();
    const locIdx = Math.floor(Math.max(0, Math.min(0.999999, rLoc)) * LOCATIONS.length);
    const chosenLoc = LOCATIONS[locIdx];

    const spyCount = twoSpies && rawList.length >= 6 ? 2 : 1;
    const indices = rawList.map((_, i) => i);
    const shuffledIndices = shuffle(indices, rng);
    const spySet = new Set(shuffledIndices.slice(0, spyCount));

    const shuffledRoles = shuffle(chosenLoc.roles, rng);
    let roleCursor = 0;

    const players = rawList.map((p, i) => {
      const isSpy = spySet.has(i);
      const role = isSpy ? 'Gián Điệp' : shuffledRoles[roleCursor % shuffledRoles.length];
      if (!isSpy) roleCursor += 1;
      return {
        id: p.id,
        name: p.name,
        avatar: p.avatar || makeAvatar(p.name, i),
        role,
        isSpy
      };
    });

    const rStart = typeof rng === 'function' ? rng() : Math.random();
    const starterIdx = Math.floor(Math.max(0, Math.min(0.999999, rStart)) * players.length);
    const rQ = typeof rng === 'function' ? rng() : Math.random();
    const questionIndex = Math.floor(Math.max(0, Math.min(0.999999, rQ)) * SAMPLE_QUESTIONS.length);

    return {
      location: {
        id: chosenLoc.id,
        name: chosenLoc.name,
        icon: chosenLoc.icon,
        roles: chosenLoc.roles.slice()
      },
      players,
      phase: startInSetupNames ? 'setup_names' : 'reveal',
      timerMinutes: Math.max(1, Number(timerMinutes) || 5),
      twoSpies: spyCount === 2,
      starterId: players[starterIdx].id,
      revealIndex: 0,
      voteIndex: 0,
      votes: {},
      accusedId: null,
      caughtSpyId: null,
      guessingSpyId: null,
      spyGuessLocationId: null,
      questionIndex,
      tied: false,
      lastVoteResult: null,
      winner: null,
      endReason: null
    };
  }

  function findPlayer(state, playerId) {
    if (!state || !Array.isArray(state.players)) return null;
    return state.players.find((p) => p.id === playerId) || null;
  }

  function revealNext(state) {
    if (!state || state.phase !== 'reveal') return null;
    const next = cloneState(state);
    next.revealIndex += 1;
    if (next.revealIndex >= next.players.length) {
      next.phase = 'discuss';
    }
    return next;
  }

  function startDiscussion(state) {
    if (!state || state.phase === 'ended') return null;
    const next = cloneState(state);
    next.phase = 'discuss';
    next.votes = {};
    next.voteIndex = 0;
    next.tied = false;
    return next;
  }

  function startVote(state) {
    if (!state || state.phase !== 'discuss') return null;
    const next = cloneState(state);
    next.phase = 'vote';
    next.votes = {};
    next.voteIndex = 0;
    next.tied = false;
    return next;
  }

  function submitVote(state, voterId, targetId) {
    if (!state || state.phase !== 'vote') return null;
    const voter = findPlayer(state, voterId);
    if (!voter) return null;

    if (targetId === 'skip') {
      const next = cloneState(state);
      next.votes[voterId] = 'skip';
      return next;
    }

    const target = findPlayer(state, targetId);
    if (!target || target.id === voterId) return null;

    const next = cloneState(state);
    next.votes[voterId] = targetId;
    return next;
  }

  function resolveVotes(state) {
    if (!state || state.phase !== 'vote') return null;
    const next = cloneState(state);
    const tally = {};

    for (const [voterId, targetId] of Object.entries(next.votes || {})) {
      if (!findPlayer(next, voterId)) continue;
      if (targetId !== 'skip' && !findPlayer(next, targetId)) continue;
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

    if (isNone || isTie || isSkip) {
      next.phase = 'discuss';
      next.votes = {};
      next.voteIndex = 0;
      next.tied = isTie;
      next.lastVoteResult = {
        tied: isTie,
        skipped: isNone || isSkip,
        accusedId: null,
        tally
      };
      return next;
    }

    const accusedId = leaders[0];
    const accused = findPlayer(next, accusedId);
    next.accusedId = accusedId;
    next.votes = {};
    next.voteIndex = 0;
    next.tied = false;
    next.lastVoteResult = {
      tied: false,
      skipped: false,
      accusedId,
      accusedName: accused ? accused.name : '',
      tally
    };

    if (accused && accused.isSpy) {
      next.caughtSpyId = accusedId;
      next.phase = 'spy_guess';
    } else {
      next.winner = 'spy';
      next.endReason = 'wrong_accusation';
      next.phase = 'ended';
    }

    return next;
  }

  function submitSpyGuess(state, spyId, locationId) {
    if (!state || state.phase === 'ended' || state.phase === 'reveal' || state.phase === 'setup_names') {
      return null;
    }
    const spy = findPlayer(state, spyId);
    if (!spy || !spy.isSpy) return null;
    if (state.phase === 'spy_guess' && state.caughtSpyId && spyId !== state.caughtSpyId) return null;

    const guessedLoc = LOCATIONS.find((l) => l.id === locationId);
    if (!guessedLoc) return null;

    const next = cloneState(state);
    next.guessingSpyId = spyId;
    next.spyGuessLocationId = locationId;
    next.phase = 'ended';

    if (locationId === next.location.id) {
      next.winner = 'spy';
      next.endReason = 'spy_guessed_correctly';
    } else {
      next.winner = 'citizens';
      next.endReason = 'spy_guessed_wrong';
    }
    return next;
  }

  function getPlayerView(state, playerId) {
    if (!state) return null;
    const viewer = findPlayer(state, playerId);
    const isViewerSpy = Boolean(viewer && viewer.isSpy);
    const revealAll = state.phase === 'ended';

    const players = state.players.map((p) => {
      const canSeeSpyFlag = revealAll || (viewer && p.id === viewer.id) || (isViewerSpy && p.isSpy);
      const canSeeRole = revealAll || (viewer && p.id === viewer.id);
      return {
        id: p.id,
        name: p.name,
        avatar: p.avatar,
        isSpy: canSeeSpyFlag ? Boolean(p.isSpy) : null,
        role: canSeeRole ? p.role : null
      };
    });

    const spyTeammates =
      isViewerSpy
        ? state.players.filter((p) => p.isSpy && p.id !== playerId).map((p) => ({ id: p.id, name: p.name }))
        : [];

    const starter = state.players.find((p) => p.id === state.starterId) || null;

    return {
      phase: state.phase,
      myId: viewer ? viewer.id : null,
      isSpy: viewer ? Boolean(viewer.isSpy) : false,
      myRole: viewer ? (viewer.isSpy ? 'Gián Điệp' : viewer.role) : null,
      location:
        !isViewerSpy || revealAll
          ? {
              id: state.location.id,
              name: state.location.name,
              icon: state.location.icon
            }
          : null,
      trueLocation: revealAll
        ? {
            id: state.location.id,
            name: state.location.name,
            icon: state.location.icon
          }
        : null,
      spyTeammates,
      players,
      starterId: state.starterId,
      starterName: starter ? starter.name : '',
      revealIndex: state.revealIndex,
      timerMinutes: state.timerMinutes,
      twoSpies: state.twoSpies,
      votedCount: Object.keys(state.votes || {}).length,
      totalPlayers: state.players.length,
      myVote: viewer && state.votes[playerId] ? state.votes[playerId] : null,
      accusedId: state.accusedId,
      caughtSpyId: state.caughtSpyId,
      guessingSpyId: state.guessingSpyId,
      spyGuessLocationId: state.spyGuessLocationId,
      questionIndex: state.questionIndex,
      tied: Boolean(state.tied),
      lastVoteResult: state.lastVoteResult ? { ...state.lastVoteResult } : null,
      winner: state.winner || null,
      endReason: state.endReason || null
    };
  }

  return {
    LOCATIONS,
    SAMPLE_QUESTIONS,
    createInitialState,
    cloneState,
    revealNext,
    startDiscussion,
    startVote,
    submitVote,
    resolveVotes,
    submitSpyGuess,
    getPlayerView
  };
})();

export const spyfallGame = (() => {
  const SAMPLE_NAMES = ['An', 'Bình', 'Chi', 'Dũng', 'Hà', 'Khoa', 'Linh', 'Minh', 'Nam', 'Thảo'];

  const iconSvg = `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="4" y="4" width="56" height="56" rx="16" fill="#234856"/>
    <path d="M16 30h32c0-2-3-3.5-8-3.8L37.5 17h-11L24 26.2c-5 .3-8 1.8-8 3.8Z" fill="#EFE4CC"/>
    <path d="M24 26.2h16" stroke="#A63A2B" stroke-width="3.2"/>
    <circle cx="30" cy="40" r="8.5" fill="#18323C" stroke="#DFB054" stroke-width="3"/>
    <circle cx="28" cy="38" r="2.2" fill="#EFE4CC" opacity="0.5"/>
    <path d="M36.5 46.5 44 54" stroke="#DFB054" stroke-width="4" stroke-linecap="round"/>
    <circle cx="19" cy="18" r="2" fill="#A63A2B"/>
  </svg>`;

  const SEAL_ICON = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="11" cy="11" r="7" stroke="currentColor" stroke-width="2.2"/><path d="m16.2 16.2 4.5 4.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`;
  const SWAP_ICON = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 9h14l-3.5-3.5M20 15H6l3.5 3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const LOCK_ICON = `<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><rect x="4" y="10" width="16" height="10" rx="2" stroke="currentColor" stroke-width="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`;

  const rulesHtml = `
    <div class="rules-section">
      <h4>Mục tiêu</h4>
      <p>Tất cả người chơi được đưa tới cùng một <b>địa điểm bí mật</b> — trừ <b>Gián Điệp</b> không biết nơi đó là đâu.</p>
      <ul>
        <li><b>Dân thường:</b> Đặt câu hỏi khéo léo để phát hiện kẻ nói lạc quẻ nhưng không lộ địa điểm.</li>
        <li><b>Gián Điệp:</b> Lắng nghe suy luận để đoán đúng địa điểm hoặc đánh lạc hướng mọi người bắt nhầm.</li>
      </ul>
    </div>
    <div class="rules-section">
      <h4>Kết thúc ván chơi</h4>
      <ul>
        <li>Nếu bỏ phiếu bắt nhầm người vô tội: <b>Gián Điệp thắng ngay</b>.</li>
        <li>Nếu bắt trúng Gián Điệp: Gián Điệp vẫn có <b>1 cơ hội cuối đoán địa điểm</b>. Đoán đúng thì Gián Điệp lật kèo thắng!</li>
        <li>Trong lúc thảo luận, Gián Điệp có thể chủ động bấm <i>Đoán địa điểm</i> bất cứ lúc nào.</li>
      </ul>
    </div>
  `;

  const setupOptions = [
    {
      key: 'playerCount',
      label: 'Số người chơi (1 máy)',
      type: 'segmented',
      defaultValue: '4',
      options: [
        { value: '3', label: '3 người' },
        { value: '4', label: '4 người' },
        { value: '5', label: '5 người' },
        { value: '6', label: '6 người' },
        { value: '8', label: '8 người' }
      ]
    },
    {
      key: 'timerMinutes',
      label: 'Thời gian thảo luận',
      type: 'segmented',
      defaultValue: '5',
      options: [
        { value: '3', label: '3 phút' },
        { value: '5', label: '5 phút' },
        { value: '7', label: '7 phút' }
      ]
    },
    {
      key: 'twoSpies',
      label: '2 Gián Điệp (khi từ 6 người)',
      type: 'toggle',
      defaultValue: false
    }
  ];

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

  function mount(container, config, api, savedState) {
    const room = api && api.room && api.room.isRoom ? api.room : null;
    const isRoom = Boolean(room);
    const isHost = !isRoom || Boolean(room.isHost);
    const myId = isRoom ? room.myId : null;

    const timerMinutesCfg = Math.max(1, Number(config?.timerMinutes) || 5);
    const twoSpiesCfg = Boolean(config?.twoSpies);
    const playerCountCfg = Math.max(3, Math.min(10, Math.floor(Number(config?.playerCount) || 4)));

    let destroyed = false;
    let gameOverAnnounced = false;
    let gameOverTimer = null;
    let timerInterval = null;
    let unsubs = [];

    let state = null;
    let roomView = null;

    // UI transient state
    let draftNames = [];
    let curtainOpen = false;
    let dossierMasked = true;
    let crossedOut = new Set();
    let questionIdx = 0;
    let remainingSec = timerMinutesCfg * 60;
    let timerPaused = false;
    let quickVoteMode = false;
    let selectedTarget = null;
    let passSpyPickMode = false;
    let activeSpyGuessId = null;

    function initLocalState() {
      if (savedState && savedState.location && Array.isArray(savedState.players) && savedState.players.length >= 3) {
        state = SpyfallEngine.cloneState(savedState);
        draftNames = state.players.map((p) => p.name);
        questionIdx = state.questionIndex || 0;
        remainingSec = (state.timerMinutes || timerMinutesCfg) * 60;
        return;
      }
      draftNames = Array.from({ length: playerCountCfg }, (_, i) => `Người ${i + 1}`);
      state = SpyfallEngine.createInitialState({
        playerNames: draftNames,
        timerMinutes: timerMinutesCfg,
        twoSpies: twoSpiesCfg,
        startInSetupNames: true
      });
      questionIdx = state.questionIndex || 0;
      remainingSec = timerMinutesCfg * 60;
    }

    function initRoomHostState() {
      const players = (room.players || []).map((p, idx) => ({
        id: p.id,
        name: p.name || `Người ${idx + 1}`,
        avatar: p.avatar || ''
      }));
      if (players.length < 3) {
        roomView = null;
        return;
      }
      state = SpyfallEngine.createInitialState({
        players,
        timerMinutes: timerMinutesCfg,
        twoSpies: twoSpiesCfg,
        startInSetupNames: false
      });
      questionIdx = state.questionIndex || 0;
      remainingSec = timerMinutesCfg * 60;
      broadcast();
    }

    function broadcast() {
      if (!isRoom || !isHost || !state) return;
      roomView = SpyfallEngine.getPlayerView(state, myId);
      if (typeof room.broadcastView === 'function') {
        room.broadcastView((peer) => {
          const pid = typeof peer === 'string' ? peer : peer && peer.id;
          return SpyfallEngine.getPlayerView(state, pid);
        });
      }
    }

    function persist() {
      if (isRoom || !state || state.phase === 'ended') {
        if (!isRoom && state && state.phase === 'ended') api.saveState(null);
        return;
      }
      api.saveState(SpyfallEngine.cloneState(state));
    }

    function getActiveView() {
      return isRoom ? roomView : state;
    }

    function stopTimer() {
      if (timerInterval) {
        clearInterval(timerInterval);
        timerInterval = null;
      }
    }

    function startTimer() {
      stopTimer();
      const view = getActiveView();
      if (!view || view.phase !== 'discuss') return;
      if (remainingSec <= 0) remainingSec = (view.timerMinutes || timerMinutesCfg) * 60;
      timerPaused = false;
      timerInterval = setInterval(() => {
        if (destroyed || timerPaused) return;
        const cur = getActiveView();
        if (!cur || cur.phase !== 'discuss') {
          stopTimer();
          return;
        }
        remainingSec -= 1;
        if (remainingSec <= 0) {
          remainingSec = 0;
          stopTimer();
          api.playSound('check');
          api.vibrate([25, 40, 25]);
          api.showToast('Hết giờ thảo luận! Đến lúc bỏ phiếu bắt Gián Điệp!');
        }
        const digitEl = root.querySelector('.sf-timer-digits');
        const boxEl = root.querySelector('.sf-timer-box');
        if (digitEl) digitEl.textContent = formatTime(remainingSec);
        if (boxEl) boxEl.classList.toggle('is-urgent', remainingSec <= 30);
      }, 1000);
    }

    function syncHud() {
      const view = getActiveView();
      if (!view) {
        api.updateHud({
          topPlayer: { name: 'Ai Là Gián Điệp', avatar: '?', score: isRoom ? `${(room.players || []).length}` : '0' },
          bottomPlayer: { name: api.currentUser?.displayName || 'Bạn', avatar: api.currentUser?.avatar || 'B' },
          statusText: isRoom ? 'Đang chờ đủ 3 người chơi…' : 'Đang khởi tạo',
          canUndo: false,
          canHint: false,
          canFlip: false
        });
        return;
      }

      const phaseNames = {
        setup_names: 'Đặt tên người chơi',
        reveal: 'Phát hồ sơ mật',
        discuss: 'Đang thẩm vấn',
        vote: 'Bỏ phiếu nghi phạm',
        spy_guess: 'Gián Điệp đoán địa điểm',
        ended: 'Kết thúc ván chơi'
      };
      const status =
        isRoom && view.phase === 'vote'
          ? `Đã bỏ phiếu ${view.votedCount}/${view.totalPlayers}`
          : phaseNames[view.phase] || 'Ai Là Gián Điệp';

      const starter = view.players.find((p) => p.id === view.starterId);
      const topName = view.phase === 'discuss' && starter ? `Hỏi trước: ${starter.name}` : phaseNames[view.phase] || 'Hồ sơ mật';

      let bottomPlayer;
      if (isRoom) {
        bottomPlayer = {
          name: room.myName || api.currentUser?.displayName || 'Bạn',
          avatar: room.myAvatar || api.currentUser?.avatar || 'B',
          color: view.isSpy ? '#A63A2B' : '#2B5B6C',
          score: view.phase === 'setup_names' ? '' : view.isSpy ? 'Mật' : 'Dân',
          active: view.phase === 'discuss' || view.phase === 'vote'
        };
      } else {
        const curPlayer = view.phase === 'reveal' ? view.players[view.revealIndex] : view.phase === 'vote' && !quickVoteMode ? view.players[view.voteIndex] : null;
        bottomPlayer = {
          name: curPlayer ? curPlayer.name : `${view.players.length} người · ${view.twoSpies ? '2' : '1'} Gián Điệp`,
          avatar: curPlayer ? curPlayer.avatar : 'Đ',
          color: '#2B5B6C',
          score: formatTime(remainingSec),
          active: Boolean(curPlayer)
        };
      }

      api.updateHud({
        topPlayer: {
          name: topName,
          avatar: 'G',
          color: view.phase === 'spy_guess' ? '#A63A2B' : '#2B5B6C',
          score: view.phase === 'discuss' ? formatTime(remainingSec) : `${view.players.length}P`,
          active: view.phase === 'discuss'
        },
        bottomPlayer,
        statusText: status,
        canUndo: false,
        canHint: false,
        canFlip: false
      });
    }

    function maybeAnnounceGameOver() {
      const view = getActiveView();
      if (!view || view.phase !== 'ended' || gameOverAnnounced) return;
      gameOverAnnounced = true;
      stopTimer();
      api.playSound('win');
      api.vibrate([25, 45, 25]);
      if (!isRoom) api.saveState(null);

      const spyWon = view.winner === 'spy';
      const title = spyWon ? 'Gián Điệp chiến thắng!' : 'Phe Dân thường chiến thắng!';
      const result = isRoom ? ((spyWon ? view.isSpy : !view.isSpy) ? 'win' : 'loss') : 'pvp';
      const trueLoc = isRoom ? view.trueLocation : view.location;
      const spiesNames = view.players.filter((p) => p.isSpy).map((p) => p.name).join(', ');
      const subtitle = `Địa điểm: ${trueLoc ? trueLoc.name : ''} · Gián Điệp: ${spiesNames}`;
      let summary = '';
      if (view.endReason === 'wrong_accusation') summary = 'Cả nhóm đã bắt nhầm người vô tội!';
      else if (view.endReason === 'spy_guessed_correctly') summary = 'Gián Điệp đã đoán trúng địa điểm bí mật!';
      else if (view.endReason === 'spy_guessed_wrong') summary = 'Gián Điệp đoán sai địa điểm!';

      gameOverTimer = setTimeout(() => {
        if (destroyed) return;
        api.onGameOver({ result, title, subtitle, summary });
      }, 1500);
    }

    function applyHostState(next) {
      if (!next) {
        api.playSound('invalid');
        api.vibrate(14);
        return false;
      }
      state = next;
      if (isRoom) {
        broadcast();
      } else {
        persist();
      }
      if (state.phase === 'discuss') {
        startTimer();
      } else {
        stopTimer();
      }
      render();
      if (state.phase === 'ended') maybeAnnounceGameOver();
      return true;
    }

    function handleRoomAction(msg, senderId) {
      if (!isRoom || !isHost || !state) return;
      const actorId = (msg && msg.playerId) || senderId;
      const action = (msg && msg.action) || msg;
      if (!action || !actorId) return;

      if (action.type === 'start_discuss' && actorId === myId) {
        applyHostState(SpyfallEngine.startDiscussion(state));
      } else if (action.type === 'start_vote' && actorId === myId) {
        applyHostState(SpyfallEngine.startVote(state));
      } else if (action.type === 'vote') {
        const res = SpyfallEngine.submitVote(state, actorId, action.targetId);
        if (res) {
          state = res;
          broadcast();
          if (Object.keys(state.votes).length >= state.players.length) {
            const resolved = SpyfallEngine.resolveVotes(state);
            if (resolved && resolved.tied) {
              api.showToast('Phiếu bầu hòa — tiếp tục thảo luận!');
            }
            applyHostState(resolved);
          } else {
            render();
          }
        }
      } else if (action.type === 'force_resolve_vote' && actorId === myId) {
        const resolved = SpyfallEngine.resolveVotes(state);
        if (resolved && resolved.tied) {
          api.showToast('Phiếu bầu hòa — hãy bỏ phiếu lại!');
        }
        applyHostState(resolved);
      } else if (action.type === 'spy_guess') {
        applyHostState(SpyfallEngine.submitSpyGuess(state, actorId, action.locationId));
      }
    }

    function sendRoomOrHost(action) {
      if (!isRoom) return;
      if (isHost) {
        handleRoomAction({ action, playerId: myId }, myId);
      } else if (typeof room.sendAction === 'function') {
        room.sendAction(action);
      }
    }

    const root = document.createElement('div');
    root.className = 'sf-root';
    container.innerHTML = '';
    container.appendChild(root);

    function renderSetupNames() {
      root.innerHTML = `
        <div class="sf-card">
          <div class="sf-header-row">
            <div>
              <h3 class="sf-title">Hồ sơ người chơi</h3>
              <p class="sf-sub">Nhập tên ${playerCountCfg} người trước khi phát mật lệnh.</p>
            </div>
            <button type="button" class="sf-chip-btn" data-action="fill-sample">Tên mẫu</button>
          </div>
          <div class="sf-scroll sf-names-list">
            ${draftNames
              .map(
                (nm, i) => `
                <label class="sf-name-row">
                  <span class="sf-name-idx">${i + 1}</span>
                  <input class="sf-name-input" type="text" maxlength="20" data-name-idx="${i}" value="${esc(nm)}" placeholder="Người ${i + 1}" />
                </label>`
              )
              .join('')}
          </div>
          <div class="sf-meta-line">
            ${timerMinutesCfg} phút thảo luận · ${twoSpiesCfg && playerCountCfg >= 6 ? '2 Gián Điệp' : '1 Gián Điệp'} · 24 địa điểm
          </div>
          <button type="button" class="sf-btn sf-btn-primary" data-action="start-game">Phát hồ sơ mật</button>
        </div>
      `;
    }

    function renderDossierBody(isSpy, location, role, spyTeammates) {
      if (isSpy) {
        return `
          <div class="sf-dossier is-spy">
            <div class="sf-stamp">TUYỆT MẬT</div>
            <div class="sf-dossier-eyebrow">Thân phận của bạn</div>
            <h2 class="sf-dossier-title">GIÁN ĐIỆP</h2>
            <p class="sf-dossier-desc">Bạn <b>KHÔNG</b> biết địa điểm. Hãy nghe kỹ câu hỏi và câu trả lời để đoán ra địa điểm bí mật!</p>
            ${
              spyTeammates && spyTeammates.length
                ? `<div class="sf-mate-note">Đồng đội Gián Điệp: <b>${spyTeammates.map((m) => esc(m.name)).join(', ')}</b></div>`
                : ''
            }
          </div>
        `;
      }
      return `
        <div class="sf-dossier is-citizen">
          <div class="sf-stamp is-jade">MẬT LỆNH</div>
          <div class="sf-dossier-eyebrow">Địa điểm hiện tại</div>
          <div class="sf-loc-hero">${location ? `${esc(location.icon)} ${esc(location.name)}` : ''}</div>
          <div class="sf-role-pill">Vai diễn: <b>${esc(role)}</b></div>
          <p class="sf-dossier-desc">Đặt câu hỏi tinh tế để tìm ra kẻ không biết địa điểm, đừng nói quá lộ liễu!</p>
        </div>
      `;
    }

    function renderRoomReveal(view) {
      const progress = `<div class="sf-top-pill">Phòng ${esc(room.roomCode || '')} · ${view.players.length} người</div>`;
      root.innerHTML = `
        ${progress}
        <div class="sf-card">
          <div class="sf-scroll sf-center-scroll">
            <div class="sf-owner-tag">Hồ sơ mật của <b>${esc(room.myName || api.currentUser?.displayName || 'Bạn')}</b></div>
            ${renderDossierBody(view.isSpy, view.location, view.myRole, view.spyTeammates)}
          </div>
          ${
            isHost
              ? '<button type="button" class="sf-btn sf-btn-primary" data-action="host-start-discuss">Bắt đầu thảo luận</button>'
              : '<div class="sf-wait-box">Ghi nhớ hồ sơ — chờ chủ phòng bắt đầu thảo luận…</div>'
          }
        </div>
      `;
    }

    function renderPassReveal() {
      const p = state.players[state.revealIndex];
      if (!p) return;
      const isLast = state.revealIndex >= state.players.length - 1;
      const progress = `<div class="sf-top-pill">Phát hồ sơ: ${state.revealIndex + 1}/${state.players.length}</div>`;

      if (!curtainOpen) {
        root.innerHTML = `
          ${progress}
          <div class="sf-card sf-curtain-card">
            <div class="sf-seal-badge">${LOCK_ICON}</div>
            <div class="sf-curtain-eyebrow">Chuyền máy cho</div>
            <div class="sf-curtain-avatar">${esc(p.avatar)}</div>
            <h2 class="sf-curtain-name">${esc(p.name)}</h2>
            <p class="sf-curtain-sub">Đảm bảo không ai nhìn vào màn hình khi bạn mở hồ sơ mật.</p>
            <button type="button" class="sf-btn sf-btn-primary" data-action="open-curtain">Mở hồ sơ mật</button>
          </div>
        `;
        return;
      }

      const mates = p.isSpy ? state.players.filter((o) => o.isSpy && o.id !== p.id) : [];
      root.innerHTML = `
        ${progress}
        <div class="sf-card">
          <div class="sf-scroll sf-center-scroll">
            <div class="sf-owner-tag">Hồ sơ của <b>${esc(p.name)}</b></div>
            ${renderDossierBody(p.isSpy, state.location, p.role, mates)}
          </div>
          <button type="button" class="sf-btn sf-btn-primary" data-action="next-reveal">
            ${isLast ? 'Đã nhớ — Bắt đầu thảo luận!' : 'Đã nhớ — Ẩn ngay'}
          </button>
        </div>
      `;
    }

    function renderLocationChecklist(mode = 'crossout') {
      return `
        <div class="sf-loc-grid">
          ${SpyfallEngine.LOCATIONS.map((loc) => {
            const isCrossed = mode === 'crossout' && crossedOut.has(loc.id);
            const attr = mode === 'guess' ? `data-guess-loc="${esc(loc.id)}"` : `data-toggle-loc="${esc(loc.id)}"`;
            return `
              <button type="button" class="sf-loc-item ${isCrossed ? 'is-crossed' : ''} ${mode === 'guess' ? 'is-guess' : ''}" ${attr}>
                <span class="sf-loc-ic">${esc(loc.icon)}</span>
                <span class="sf-loc-nm">${esc(loc.name)}</span>
              </button>`;
          }).join('')}
        </div>
      `;
    }

    function renderDiscuss(view) {
      const q = SpyfallEngine.SAMPLE_QUESTIONS[questionIdx % SpyfallEngine.SAMPLE_QUESTIONS.length];
      const starter = view.players.find((p) => p.id === view.starterId);

      root.innerHTML = `
        <div class="sf-discuss-head">
          <div class="sf-timer-box ${remainingSec <= 30 ? 'is-urgent' : ''}">
            <span class="sf-timer-digits">${formatTime(remainingSec)}</span>
            ${
              isHost
                ? `<button type="button" class="sf-mini-btn" data-action="toggle-timer">${timerPaused ? 'Chạy' : 'Dừng'}</button>`
                : ''
            }
          </div>
          <div class="sf-starter-chip">
            <span>Hỏi trước:</span>
            <b>${esc(starter ? starter.name : 'Tự chọn')}</b>
          </div>
        </div>

        ${
          view.tied
            ? '<div class="sf-alert-strip">Phiếu bầu vừa rồi hòa nhau! Hãy hỏi thêm rồi bỏ phiếu lại.</div>'
            : ''
        }

        ${
          isRoom
            ? `<button type="button" class="sf-room-dossier-toggle" data-action="toggle-mask">
                ${
                  dossierMasked
                    ? '🔒 Chạm để xem lại hồ sơ mật của bạn'
                    : view.isSpy
                      ? '🕵️ Bạn là GIÁN ĐIỆP (chạm để ẩn)'
                      : `${esc(view.location ? `${view.location.icon} ${view.location.name}` : '')} · ${esc(view.myRole)} (chạm để ẩn)`
                }
              </button>`
            : ''
        }

        <button type="button" class="sf-question-chip" data-action="next-question">
          <span class="sf-q-label">Gợi ý câu hỏi ${SWAP_ICON}</span>
          <span class="sf-q-text">“${esc(q)}”</span>
        </button>

        <div class="sf-card sf-checklist-card">
          <div class="sf-checklist-head">
            <span>24 Địa điểm (chạm để gạch bỏ)</span>
            ${crossedOut.size ? '<button type="button" class="sf-text-btn" data-action="reset-cross">Bỏ gạch</button>' : ''}
          </div>
          <div class="sf-scroll">
            ${renderLocationChecklist('crossout')}
          </div>
        </div>

        <div class="sf-action-row">
          ${
            isHost || !isRoom
              ? '<button type="button" class="sf-btn sf-btn-primary" data-action="enter-vote">Bỏ phiếu bắt Gián Điệp</button>'
              : '<div class="sf-wait-box">Chờ chủ phòng mở bỏ phiếu</div>'
          }
          ${
            !isRoom || view.isSpy
              ? '<button type="button" class="sf-btn sf-btn-amber" data-action="enter-spy-guess">Gián Điệp đoán địa điểm</button>'
              : ''
          }
        </div>
      `;
    }

    function renderPassSpyPicker() {
      root.innerHTML = `
        <div class="sf-top-pill">Xác nhận Gián Điệp đoán địa điểm</div>
        <div class="sf-card">
          <h3 class="sf-title">Ai là Gián Điệp ra mặt?</h3>
          <p class="sf-sub">Chọn tên của bạn để xác minh trước khi đoán địa điểm bí mật.</p>
          <div class="sf-scroll">
            <div class="sf-target-grid">
              ${state.players
                .map(
                  (p) => `
                  <button type="button" class="sf-target-btn" data-claim-spy="${esc(p.id)}">
                    <span class="sf-mini-avatar">${esc(p.avatar)}</span>
                    <span class="sf-target-name">${esc(p.name)}</span>
                  </button>`
                )
                .join('')}
            </div>
          </div>
          <button type="button" class="sf-btn sf-btn-secondary" data-action="cancel-spy-pick">Quay lại thảo luận</button>
        </div>
      `;
    }

    function renderSpyGuessGrid(view) {
      const spyId = isRoom ? (view.caughtSpyId || myId) : (view.caughtSpyId || activeSpyGuessId);
      const spyObj = view.players.find((p) => p.id === spyId);
      const canGuess = !isRoom || (view.isSpy && (!view.caughtSpyId || view.caughtSpyId === myId));

      root.innerHTML = `
        <div class="sf-top-pill is-alert">${view.caughtSpyId ? 'Gián Điệp đã bị lộ!' : 'Gián Điệp ra tay!'}</div>
        <div class="sf-card sf-checklist-card">
          <div class="sf-header-row">
            <div>
              <h3 class="sf-title">${esc(spyObj ? spyObj.name : 'Gián Điệp')} đoán địa điểm</h3>
              <p class="sf-sub">${view.caughtSpyId ? 'Cơ hội cuối! Đoán đúng địa điểm để lật kèo chiến thắng.' : 'Chọn địa điểm mà bạn tin cả nhóm đang có mặt.'}</p>
            </div>
          </div>
          <div class="sf-scroll">
            ${
              canGuess
                ? renderLocationChecklist('guess')
                : '<div class="sf-wait-box" style="margin-top:18px">Đang chờ Gián Điệp chọn địa điểm đoán cuối cùng…</div>'
            }
          </div>
          ${
            view.phase !== 'spy_guess'
              ? '<button type="button" class="sf-btn sf-btn-secondary" data-action="cancel-spy-pick">Hủy — Quay lại thảo luận</button>'
              : ''
          }
        </div>
      `;
    }

    function renderVote(view) {
      if (isRoom) {
        const alreadyVoted = Boolean(view.myVote);
        const candidates = view.players.filter((p) => p.id !== myId);
        root.innerHTML = `
          <div class="sf-top-pill">Bỏ phiếu: ${view.votedCount}/${view.totalPlayers}</div>
          <div class="sf-card">
            <h3 class="sf-title">Ai là Gián Điệp?</h3>
            <div class="sf-scroll">
              ${
                alreadyVoted
                  ? `<div class="sf-dossier is-citizen" style="margin-top:10px"><div class="sf-dossier-eyebrow">Đã ghi nhận</div><p class="sf-dossier-desc">Chờ mọi người hoàn tất phiếu bầu (${view.votedCount}/${view.totalPlayers}).</p></div>`
                  : `<div class="sf-target-grid">
                      ${candidates
                        .map(
                          (p) => `
                          <button type="button" class="sf-target-btn ${selectedTarget === p.id ? 'is-selected' : ''}" data-pick-target="${esc(p.id)}">
                            <span class="sf-mini-avatar">${esc(p.avatar)}</span>
                            <span class="sf-target-name">${esc(p.name)}</span>
                          </button>`
                        )
                        .join('')}
                      <button type="button" class="sf-target-btn ${selectedTarget === 'skip' ? 'is-selected' : ''}" data-pick-target="skip">
                        <span class="sf-mini-avatar">—</span>
                        <span class="sf-target-name">Chưa chắc (Bỏ qua)</span>
                      </button>
                    </div>`
              }
            </div>
            ${
              !alreadyVoted
                ? `<button type="button" class="sf-btn sf-btn-primary" data-action="submit-room-vote" ${!selectedTarget ? 'disabled' : ''}>Gửi phiếu bầu</button>`
                : ''
            }
            ${
              isHost
                ? `<button type="button" class="sf-btn sf-btn-secondary" data-action="host-resolve-vote">Chốt phiếu ngay (${view.votedCount}/${view.totalPlayers})</button>`
                : ''
            }
          </div>
        `;
        return;
      }

      // Pass-and-Play vote
      if (quickVoteMode) {
        root.innerHTML = `
          <div class="sf-top-pill">Chỉ điểm nhanh cả nhóm</div>
          <div class="sf-card">
            <div class="sf-header-row">
              <div>
                <h3 class="sf-title">Cả nhóm buộc tội ai?</h3>
                <p class="sf-sub">Bắt nhầm người vô tội là Gián Điệp thắng ngay!</p>
              </div>
              <button type="button" class="sf-chip-btn" data-action="toggle-quick-vote">Bầu kín</button>
            </div>
            <div class="sf-scroll">
              <div class="sf-target-grid">
                ${state.players
                  .map(
                    (p) => `
                    <button type="button" class="sf-target-btn ${selectedTarget === p.id ? 'is-selected' : ''}" data-pick-target="${esc(p.id)}">
                      <span class="sf-mini-avatar">${esc(p.avatar)}</span>
                      <span class="sf-target-name">${esc(p.name)}</span>
                    </button>`
                  )
                  .join('')}
              </div>
            </div>
            <div class="sf-action-row">
              <button type="button" class="sf-btn sf-btn-primary" data-action="submit-quick-vote" ${!selectedTarget ? 'disabled' : ''}>Buộc tội ngay</button>
              <button type="button" class="sf-btn sf-btn-secondary" data-action="back-discuss">Quay lại thảo luận</button>
            </div>
          </div>
        `;
        return;
      }

      const voter = state.players[state.voteIndex];
      if (!voter) {
        const resolved = SpyfallEngine.resolveVotes(state);
        if (resolved && resolved.tied) {
          api.showToast('Phiếu bầu hòa — tiếp tục thảo luận!');
        }
        applyHostState(resolved);
        return;
      }

      const progress = `<div class="sf-top-pill">Bỏ phiếu: ${state.voteIndex + 1}/${state.players.length}</div>`;
      if (!curtainOpen) {
        root.innerHTML = `
          ${progress}
          <div class="sf-card sf-curtain-card">
            <div class="sf-seal-badge">${SEAL_ICON}</div>
            <div class="sf-curtain-eyebrow">Lượt bỏ phiếu của</div>
            <div class="sf-curtain-avatar">${esc(voter.avatar)}</div>
            <h2 class="sf-curtain-name">${esc(voter.name)}</h2>
            <p class="sf-curtain-sub">Chọn người bạn nghi là Gián Điệp nhất.</p>
            <button type="button" class="sf-btn sf-btn-primary" data-action="open-curtain">Mở phiếu bầu</button>
            <button type="button" class="sf-btn sf-btn-secondary" data-action="toggle-quick-vote">Chỉ điểm nhanh cả nhóm</button>
          </div>
        `;
        return;
      }

      const candidates = state.players.filter((p) => p.id !== voter.id);
      root.innerHTML = `
        ${progress}
        <div class="sf-card">
          <div class="sf-header-row">
            <div>
              <h3 class="sf-title">Phiếu của ${esc(voter.name)}</h3>
              <p class="sf-sub">Ai có biểu hiện đáng ngờ nhất?</p>
            </div>
            <button type="button" class="sf-chip-btn" data-action="toggle-quick-vote">Nhanh</button>
          </div>
          <div class="sf-scroll">
            <div class="sf-target-grid">
              ${candidates
                .map(
                  (p) => `
                  <button type="button" class="sf-target-btn ${selectedTarget === p.id ? 'is-selected' : ''}" data-pick-target="${esc(p.id)}">
                    <span class="sf-mini-avatar">${esc(p.avatar)}</span>
                    <span class="sf-target-name">${esc(p.name)}</span>
                  </button>`
                )
                .join('')}
              <button type="button" class="sf-target-btn ${selectedTarget === 'skip' ? 'is-selected' : ''}" data-pick-target="skip">
                <span class="sf-mini-avatar">—</span>
                <span class="sf-target-name">Bỏ qua lượt này</span>
              </button>
            </div>
          </div>
          <button type="button" class="sf-btn sf-btn-primary" data-action="submit-pass-vote" ${!selectedTarget ? 'disabled' : ''}>
            ${state.voteIndex >= state.players.length - 1 ? 'Chốt phiếu & Xem kết quả' : 'Gửi phiếu & Chuyền máy'}
          </button>
        </div>
      `;
    }

    function renderEnded(view) {
      const spyWon = view.winner === 'spy';
      const trueLoc = isRoom ? view.trueLocation : view.location;
      const guessedLoc = view.spyGuessLocationId
        ? SpyfallEngine.LOCATIONS.find((l) => l.id === view.spyGuessLocationId)
        : null;

      root.innerHTML = `
        <div class="sf-top-pill ${spyWon ? 'is-alert' : 'is-jade'}">${spyWon ? 'Gián Điệp chiến thắng!' : 'Phe Dân thường chiến thắng!'}</div>
        <div class="sf-card">
          <div class="sf-scroll">
            <div class="sf-dossier is-citizen">
              <div class="sf-dossier-eyebrow">Địa điểm bí mật là</div>
              <div class="sf-loc-hero">${trueLoc ? `${esc(trueLoc.icon)} ${esc(trueLoc.name)}` : ''}</div>
              ${
                guessedLoc
                  ? `<div class="sf-role-pill">Gián Điệp đoán: <b>${esc(guessedLoc.icon)} ${esc(guessedLoc.name)}</b></div>`
                  : ''
              }
            </div>
            <div class="sf-reveal-list">
              ${view.players
                .map(
                  (p) => `
                  <div class="sf-reveal-row ${p.isSpy ? 'is-spy' : ''}">
                    <span class="sf-mini-avatar">${esc(p.avatar)}</span>
                    <span class="sf-reveal-name">${esc(p.name)}</span>
                    <span class="sf-reveal-role">${esc(p.isSpy ? '🕵️ Gián Điệp' : p.role)}</span>
                  </div>`
                )
                .join('')}
            </div>
          </div>
          <button type="button" class="sf-btn sf-btn-primary" data-action="open-summary">Xem bảng tổng kết</button>
        </div>
      `;
    }

    function render() {
      if (destroyed) return;
      const view = getActiveView();
      if (!view) {
        const cnt = isRoom ? (room.players || []).length : 0;
        root.innerHTML = `
          <div class="sf-card sf-curtain-card">
            <div class="sf-seal-badge">${SEAL_ICON}</div>
            <h2 class="sf-curtain-name">Ai Là Gián Điệp</h2>
            <p class="sf-curtain-sub">Cần tối thiểu 3 người chơi để bắt đầu (hiện có ${cnt} người).</p>
            ${isHost ? '<button type="button" class="sf-btn sf-btn-primary" data-action="room-retry-start">Bắt đầu lại</button>' : ''}
          </div>
        `;
        syncHud();
        return;
      }

      if (view.phase === 'setup_names') renderSetupNames();
      else if (view.phase === 'reveal') {
        if (isRoom) renderRoomReveal(view);
        else renderPassReveal();
      } else if (view.phase === 'discuss') {
        if (!isRoom && passSpyPickMode) renderPassSpyPicker();
        else if (activeSpyGuessId && (!isRoom || view.isSpy)) renderSpyGuessGrid(view);
        else renderDiscuss(view);
      } else if (view.phase === 'vote') renderVote(view);
      else if (view.phase === 'spy_guess') renderSpyGuessGrid(view);
      else if (view.phase === 'ended') renderEnded(view);

      syncHud();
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

      const crossBtn = e.target.closest('button[data-toggle-loc]');
      if (crossBtn) {
        const lid = crossBtn.dataset.toggleLoc;
        if (crossedOut.has(lid)) crossedOut.delete(lid);
        else crossedOut.add(lid);
        api.playSound('woodTap');
        crossBtn.classList.toggle('is-crossed', crossedOut.has(lid));
        return;
      }

      const guessBtn = e.target.closest('button[data-guess-loc]');
      if (guessBtn) {
        const lid = guessBtn.dataset.guessLoc;
        api.playSound('check');
        api.vibrate([18, 28, 18]);
        if (isRoom) {
          activeSpyGuessId = null;
          sendRoomOrHost({ type: 'spy_guess', locationId: lid });
        } else {
          const spyId = state.caughtSpyId || activeSpyGuessId;
          activeSpyGuessId = null;
          applyHostState(SpyfallEngine.submitSpyGuess(state, spyId, lid));
        }
        return;
      }

      const claimBtn = e.target.closest('button[data-claim-spy]');
      if (claimBtn) {
        const pid = claimBtn.dataset.claimSpy;
        const p = state.players.find((x) => x.id === pid);
        if (!p || !p.isSpy) {
          api.playSound('invalid');
          api.vibrate(14);
          api.showToast('Hồ sơ mật của bạn không phải là Gián Điệp!');
          return;
        }
        passSpyPickMode = false;
        activeSpyGuessId = pid;
        api.playSound('flip');
        render();
        return;
      }

      const pickBtn = e.target.closest('button[data-pick-target]');
      if (pickBtn) {
        selectedTarget = pickBtn.dataset.pickTarget;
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
        state = SpyfallEngine.createInitialState({
          playerNames: cleaned,
          timerMinutes: timerMinutesCfg,
          twoSpies: twoSpiesCfg,
          startInSetupNames: false
        });
        questionIdx = state.questionIndex || 0;
        remainingSec = timerMinutesCfg * 60;
        crossedOut.clear();
        curtainOpen = false;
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

      if (act === 'next-reveal') {
        curtainOpen = false;
        api.playSound('woodTap');
        applyHostState(SpyfallEngine.revealNext(state));
        return;
      }

      if (act === 'toggle-timer') {
        timerPaused = !timerPaused;
        api.playSound('woodTap');
        render();
        return;
      }

      if (act === 'toggle-mask') {
        dossierMasked = !dossierMasked;
        api.playSound('flip');
        render();
        return;
      }

      if (act === 'next-question') {
        questionIdx = (questionIdx + 1) % SpyfallEngine.SAMPLE_QUESTIONS.length;
        api.playSound('woodTap');
        render();
        return;
      }

      if (act === 'reset-cross') {
        crossedOut.clear();
        api.playSound('woodTap');
        render();
        return;
      }

      if (act === 'enter-vote') {
        stopTimer();
        quickVoteMode = false;
        curtainOpen = false;
        selectedTarget = null;
        api.playSound('flip');
        if (isRoom) {
          sendRoomOrHost({ type: 'start_vote' });
        } else {
          applyHostState(SpyfallEngine.startVote(state));
        }
        return;
      }

      if (act === 'host-start-discuss') {
        api.playSound('flip');
        sendRoomOrHost({ type: 'start_discuss' });
        return;
      }

      if (act === 'enter-spy-guess') {
        api.playSound('flip');
        if (isRoom) {
          activeSpyGuessId = myId;
          render();
        } else {
          passSpyPickMode = true;
          render();
        }
        return;
      }

      if (act === 'cancel-spy-pick') {
        passSpyPickMode = false;
        activeSpyGuessId = null;
        api.playSound('woodTap');
        render();
        return;
      }

      if (act === 'toggle-quick-vote') {
        quickVoteMode = !quickVoteMode;
        curtainOpen = false;
        selectedTarget = null;
        api.playSound('woodTap');
        render();
        return;
      }

      if (act === 'back-discuss') {
        quickVoteMode = false;
        selectedTarget = null;
        applyHostState(SpyfallEngine.startDiscussion(state));
        return;
      }

      if (act === 'submit-pass-vote') {
        const voter = state.players[state.voteIndex];
        if (!voter || !selectedTarget) return;
        const next = SpyfallEngine.submitVote(state, voter.id, selectedTarget);
        if (!next) {
          api.playSound('invalid');
          return;
        }
        state = next;
        curtainOpen = false;
        selectedTarget = null;
        api.playSound('woodTap');
        if (state.voteIndex >= state.players.length - 1) {
          const resolved = SpyfallEngine.resolveVotes(state);
          if (resolved && resolved.tied) {
            api.showToast('Phiếu bầu hòa — tiếp tục thảo luận!');
          }
          applyHostState(resolved);
        } else {
          state.voteIndex += 1;
          persist();
          render();
        }
        return;
      }

      if (act === 'submit-quick-vote') {
        if (!selectedTarget) return;
        const next = SpyfallEngine.cloneState(state);
        next.votes = {};
        for (const v of next.players) {
          if (v.id !== selectedTarget) next.votes[v.id] = selectedTarget;
        }
        quickVoteMode = false;
        selectedTarget = null;
        api.playSound('check');
        applyHostState(SpyfallEngine.resolveVotes(next));
        return;
      }

      if (act === 'submit-room-vote') {
        if (!selectedTarget) return;
        const tid = selectedTarget;
        selectedTarget = null;
        api.playSound('woodTap');
        sendRoomOrHost({ type: 'vote', targetId: tid });
        return;
      }

      if (act === 'host-resolve-vote') {
        api.playSound('check');
        sendRoomOrHost({ type: 'force_resolve_vote' });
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
            selectedTarget = null;
            if (v.phase === 'discuss') {
              if (prevPhase === 'reveal' || !prevPhase) {
                remainingSec = (v.timerMinutes || timerMinutesCfg) * 60;
              }
              questionIdx = v.questionIndex || questionIdx;
              startTimer();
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
          if (isHost && !state) initRoomHostState();
          render();
        });
        if (typeof u === 'function') unsubs.push(u);
      }

      if (isHost) {
        initRoomHostState();
        if (state && state.phase === 'reveal') {
          // Allow host to immediately jump all phones into discuss once everyone glances at their dossier
        }
      }
    } else {
      initLocalState();
      if (state.phase === 'discuss') startTimer();
    }

    render();
    if (!isRoom && state && state.phase === 'ended') maybeAnnounceGameOver();

    // Room reveal phase helper button wired via delegation? Let's ensure room 'reveal' view renders!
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
      crossedOut.clear();
      curtainOpen = false;
      dossierMasked = true;
      quickVoteMode = false;
      passSpyPickMode = false;
      activeSpyGuessId = null;
      selectedTarget = null;
      remainingSec = timerMinutesCfg * 60;

      if (isRoom) {
        initRoomHostState();
      } else {
        api.saveState(null);
        const names =
          draftNames && draftNames.length === playerCountCfg
            ? draftNames.map((n, i) => String(n || '').trim() || `Người ${i + 1}`)
            : Array.from({ length: playerCountCfg }, (_, i) => `Người ${i + 1}`);
        draftNames = names.slice();
        state = SpyfallEngine.createInitialState({
          playerNames: names,
          timerMinutes: timerMinutesCfg,
          twoSpies: twoSpiesCfg,
          startInSetupNames: false
        });
        questionIdx = state.questionIndex || 0;
        persist();
      }
      render();
    }

    function destroy() {
      destroyed = true;
      stopTimer();
      if (gameOverTimer) {
        clearTimeout(gameOverTimer);
        gameOverTimer = null;
      }
      for (const u of unsubs) {
        try {
          u();
        } catch {
          // ignore cleanup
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
    id: 'spyfall',
    name: 'Ai Là Gián Điệp',
    subtitle: 'Hỏi xoáy đáp xoay tìm kẻ nằm vùng',
    category: 'party',
    categories: ['party', 'family'],
    playersLabel: '3–10 người',
    durationLabel: '5–15 phút',
    accentColor: '#2B5B6C',
    supportsRoom: true,
    minRoomPlayers: 3,
    maxRoomPlayers: 10,
    iconSvg,
    rulesHtml,
    setupOptions,
    mount
  };
})();

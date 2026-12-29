/**
 * Cờ Vua (International Chess)
 * - ChessEngine: pure logic + alpha-beta AI (zero DOM references)
 * - chessGame: mobile-first UI descriptor + Staunton SVG pieces
 */

export const ChessEngine = (() => {
  const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  const PIECE_VALUES = {
    p: 100,
    n: 320,
    b: 330,
    r: 500,
    q: 900,
    k: 20000
  };

  // Piece-square tables from White's perspective (row 0 = rank 8, row 7 = rank 1)
  const PST = {
    p: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [50, 50, 50, 50, 50, 50, 50, 50],
      [10, 10, 20, 30, 30, 20, 10, 10],
      [5, 5, 10, 27, 27, 10, 5, 5],
      [0, 0, 0, 24, 24, 0, 0, 0],
      [5, -5, -10, 0, 0, -10, -5, 5],
      [5, 10, 10, -20, -20, 10, 10, 5],
      [0, 0, 0, 0, 0, 0, 0, 0]
    ],
    n: [
      [-50, -40, -30, -30, -30, -30, -40, -50],
      [-40, -20, 0, 0, 0, 0, -20, -40],
      [-30, 0, 10, 15, 15, 10, 0, -30],
      [-30, 5, 15, 20, 20, 15, 5, -30],
      [-30, 0, 15, 20, 20, 15, 0, -30],
      [-30, 5, 10, 15, 15, 10, 5, -30],
      [-40, -20, 0, 5, 5, 0, -20, -40],
      [-50, -40, -30, -30, -30, -30, -40, -50]
    ],
    b: [
      [-20, -10, -10, -10, -10, -10, -10, -20],
      [-10, 0, 0, 0, 0, 0, 0, -10],
      [-10, 0, 5, 10, 10, 5, 0, -10],
      [-10, 5, 5, 10, 10, 5, 5, -10],
      [-10, 0, 10, 10, 10, 10, 0, -10],
      [-10, 10, 10, 10, 10, 10, 10, -10],
      [-10, 5, 0, 0, 0, 0, 5, -10],
      [-20, -10, -10, -10, -10, -10, -10, -20]
    ],
    r: [
      [0, 0, 0, 0, 0, 0, 0, 0],
      [5, 10, 10, 10, 10, 10, 10, 5],
      [-5, 0, 0, 0, 0, 0, 0, -5],
      [-5, 0, 0, 0, 0, 0, 0, -5],
      [-5, 0, 0, 0, 0, 0, 0, -5],
      [-5, 0, 0, 0, 0, 0, 0, -5],
      [-5, 0, 0, 0, 0, 0, 0, -5],
      [0, 0, 0, 5, 5, 0, 0, 0]
    ],
    q: [
      [-20, -10, -10, -5, -5, -10, -10, -20],
      [-10, 0, 0, 0, 0, 0, 0, -10],
      [-10, 0, 5, 5, 5, 5, 0, -10],
      [-5, 0, 5, 5, 5, 5, 0, -5],
      [0, 0, 5, 5, 5, 5, 0, -5],
      [-10, 5, 5, 5, 5, 5, 0, -10],
      [-10, 0, 5, 0, 0, 0, 0, -10],
      [-20, -10, -10, -5, -5, -10, -10, -20]
    ],
    k: [
      [-30, -40, -40, -50, -50, -40, -40, -30],
      [-30, -40, -40, -50, -50, -40, -40, -30],
      [-30, -40, -40, -50, -50, -40, -40, -30],
      [-30, -40, -40, -50, -50, -40, -40, -30],
      [-20, -30, -30, -40, -40, -30, -30, -20],
      [-10, -20, -20, -20, -20, -20, -20, -10],
      [20, 20, 0, 0, 0, 0, 20, 20],
      [20, 30, 10, 0, 0, 10, 30, 20]
    ],
    kEnd: [
      [-50, -40, -30, -20, -20, -30, -40, -50],
      [-30, -20, -10, 0, 0, -10, -20, -30],
      [-30, -10, 20, 30, 30, 20, -10, -30],
      [-30, -10, 30, 40, 40, 30, -10, -30],
      [-30, -10, 30, 40, 40, 30, -10, -30],
      [-30, -10, 20, 30, 30, 20, -10, -30],
      [-30, -30, 0, 0, 0, 0, -30, -30],
      [-50, -30, -30, -30, -30, -30, -30, -50]
    ]
  };

  const KNIGHT_DIRS = [
    [-2, -1], [-2, 1], [-1, -2], [-1, 2],
    [1, -2], [1, 2], [2, -1], [2, 1]
  ];
  const BISHOP_DIRS = [[-1, -1], [-1, 1], [1, -1], [1, 1]];
  const ROOK_DIRS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
  const KING_DIRS = [
    [-1, -1], [-1, 0], [-1, 1],
    [0, -1], [0, 1],
    [1, -1], [1, 0], [1, 1]
  ];

  const PROMO_TYPES = ['q', 'r', 'b', 'n'];

  function pieceColor(p) {
    if (!p) return null;
    return p === p.toUpperCase() ? 'w' : 'b';
  }

  function oppColor(c) {
    return c === 'w' ? 'b' : 'w';
  }

  function inBounds(r, c) {
    return r >= 0 && r < 8 && c >= 0 && c < 8;
  }

  function toCoord(r, c) {
    return FILES[c] + String(8 - r);
  }

  function fromCoord(alg) {
    if (!alg || alg.length !== 2) return null;
    const c = FILES.indexOf(alg[0].toLowerCase());
    const r = 8 - parseInt(alg[1], 10);
    if (!inBounds(r, c)) return null;
    return { r, c };
  }

  function cloneBoard(board) {
    return board.map((row) => row.slice());
  }

  function castlingToStr(castling) {
    let s = '';
    if (castling.wK) s += 'K';
    if (castling.wQ) s += 'Q';
    if (castling.bK) s += 'k';
    if (castling.bQ) s += 'q';
    return s || '-';
  }

  function boardPlacement(board) {
    const parts = [];
    for (let r = 0; r < 8; r++) {
      let empty = 0;
      let row = '';
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p) {
          empty++;
        } else {
          if (empty > 0) {
            row += empty;
            empty = 0;
          }
          row += p;
        }
      }
      if (empty > 0) row += empty;
      parts.push(row);
    }
    return parts.join('/');
  }

  function positionKey(state) {
    const ep = state.enPassant ? toCoord(state.enPassant.r, state.enPassant.c) : '-';
    return `${boardPlacement(state.board)} ${state.turn} ${castlingToStr(state.castling)} ${ep}`;
  }

  function toFen(state) {
    return `${positionKey(state)} ${state.halfmoveClock || 0} ${state.fullmoveNumber || 1}`;
  }

  function fromFen(fen) {
    const parts = fen.trim().split(/\s+/);
    if (parts.length < 2) {
      throw new Error('FEN không hợp lệ');
    }
    const rows = parts[0].split('/');
    if (rows.length !== 8) {
      throw new Error('FEN thiếu hàng bàn cờ');
    }
    const board = [];
    for (let r = 0; r < 8; r++) {
      const row = [];
      for (let i = 0; i < rows[r].length; i++) {
        const ch = rows[r][i];
        if (ch >= '1' && ch <= '8') {
          const count = parseInt(ch, 10);
          for (let k = 0; k < count; k++) row.push(null);
        } else if ('pnbrqkPNBRQK'.includes(ch)) {
          row.push(ch);
        } else {
          throw new Error(`Ký tự FEN không hợp lệ: ${ch}`);
        }
      }
      if (row.length !== 8) {
        throw new Error(`Số ô hàng ${r} không đúng`);
      }
      board.push(row);
    }
    const turn = parts[1] === 'b' ? 'b' : 'w';
    const castleStr = parts[2] || '-';
    const castling = {
      wK: castleStr.includes('K'),
      wQ: castleStr.includes('Q'),
      bK: castleStr.includes('k'),
      bQ: castleStr.includes('q')
    };
    const epStr = parts[3] && parts[3] !== '-' ? parts[3] : null;
    const enPassant = epStr ? fromCoord(epStr) : null;
    const halfmoveClock = parts[4] ? parseInt(parts[4], 10) || 0 : 0;
    const fullmoveNumber = parts[5] ? parseInt(parts[5], 10) || 1 : 1;

    const state = {
      board,
      turn,
      castling,
      enPassant,
      halfmoveClock,
      fullmoveNumber,
      positionCounts: {},
      lastMove: null,
      captured: { w: [], b: [] }
    };
    state.positionCounts[positionKey(state)] = 1;
    return state;
  }

  function createInitialState() {
    return fromFen('rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  }

  function cloneState(state) {
    return {
      board: cloneBoard(state.board),
      turn: state.turn,
      castling: {
        wK: state.castling.wK,
        wQ: state.castling.wQ,
        bK: state.castling.bK,
        bQ: state.castling.bQ
      },
      enPassant: state.enPassant ? { r: state.enPassant.r, c: state.enPassant.c } : null,
      halfmoveClock: state.halfmoveClock || 0,
      fullmoveNumber: state.fullmoveNumber || 1,
      positionCounts: Object.assign({}, state.positionCounts || {}),
      lastMove: state.lastMove
        ? {
            from: { r: state.lastMove.from.r, c: state.lastMove.from.c },
            to: { r: state.lastMove.to.r, c: state.lastMove.to.c },
            piece: state.lastMove.piece,
            captured: state.lastMove.captured || null,
            promotion: state.lastMove.promotion || null,
            isCastle: state.lastMove.isCastle || null,
            isEnPassant: !!state.lastMove.isEnPassant
          }
        : null,
      captured: {
        w: state.captured ? state.captured.w.slice() : [],
        b: state.captured ? state.captured.b.slice() : []
      }
    };
  }

  function findKing(board, color) {
    const target = color === 'w' ? 'K' : 'k';
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        if (board[r][c] === target) return { r, c };
      }
    }
    return null;
  }

  function isSquareAttacked(board, r, c, byColor) {
    const isW = byColor === 'w';

    // Pawns
    const pawnDir = isW ? 1 : -1; // where attacking pawn would sit
    const pawnChar = isW ? 'P' : 'p';
    const pr = r + pawnDir;
    if (pr >= 0 && pr < 8) {
      if (c - 1 >= 0 && board[pr][c - 1] === pawnChar) return true;
      if (c + 1 < 8 && board[pr][c + 1] === pawnChar) return true;
    }

    // Knights
    const knightChar = isW ? 'N' : 'n';
    for (let i = 0; i < 8; i++) {
      const nr = r + KNIGHT_DIRS[i][0];
      const nc = c + KNIGHT_DIRS[i][1];
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr][nc] === knightChar) {
        return true;
      }
    }

    // Bishops / Queens (diagonals)
    const bishopChar = isW ? 'B' : 'b';
    const queenChar = isW ? 'Q' : 'q';
    for (let d = 0; d < 4; d++) {
      const dr = BISHOP_DIRS[d][0];
      const dc = BISHOP_DIRS[d][1];
      let nr = r + dr;
      let nc = c + dc;
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board[nr][nc];
        if (p) {
          if (p === bishopChar || p === queenChar) return true;
          break;
        }
        nr += dr;
        nc += dc;
      }
    }

    // Rooks / Queens (orthogonals)
    const rookChar = isW ? 'R' : 'r';
    for (let d = 0; d < 4; d++) {
      const dr = ROOK_DIRS[d][0];
      const dc = ROOK_DIRS[d][1];
      let nr = r + dr;
      let nc = c + dc;
      while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
        const p = board[nr][nc];
        if (p) {
          if (p === rookChar || p === queenChar) return true;
          break;
        }
        nr += dr;
        nc += dc;
      }
    }

    // King
    const kingChar = isW ? 'K' : 'k';
    for (let i = 0; i < 8; i++) {
      const nr = r + KING_DIRS[i][0];
      const nc = c + KING_DIRS[i][1];
      if (nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && board[nr][nc] === kingChar) {
        return true;
      }
    }

    return false;
  }

  function isInCheck(state, color = state.turn) {
    const board = state.board;
    const king = findKing(board, color);
    if (!king) return false;
    return isSquareAttacked(board, king.r, king.c, oppColor(color));
  }

  function generatePseudoMoves(state, color) {
    const board = state.board;
    const moves = [];
    const isW = color === 'w';
    const opp = oppColor(color);
    const pawnDir = isW ? -1 : 1;
    const startRow = isW ? 6 : 1;
    const promoRow = isW ? 0 : 7;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p || pieceColor(p) !== color) continue;
        const type = p.toLowerCase();

        if (type === 'p') {
          const r1 = r + pawnDir;
          if (inBounds(r1, c) && !board[r1][c]) {
            if (r1 === promoRow) {
              for (let i = 0; i < 4; i++) {
                moves.push({
                  from: { r, c },
                  to: { r: r1, c },
                  piece: p,
                  captured: null,
                  promotion: PROMO_TYPES[i],
                  isCastle: null,
                  isEnPassant: false
                });
              }
            } else {
              moves.push({
                from: { r, c },
                to: { r: r1, c },
                piece: p,
                captured: null,
                promotion: null,
                isCastle: null,
                isEnPassant: false
              });
              const r2 = r + pawnDir * 2;
              if (r === startRow && !board[r2][c]) {
                moves.push({
                  from: { r, c },
                  to: { r: r2, c },
                  piece: p,
                  captured: null,
                  promotion: null,
                  isCastle: null,
                  isEnPassant: false
                });
              }
            }
          }

          // Pawn captures & en passant
          for (let dc = -1; dc <= 1; dc += 2) {
            const nc = c + dc;
            if (!inBounds(r1, nc)) continue;
            const target = board[r1][nc];
            if (target && pieceColor(target) === opp) {
              if (r1 === promoRow) {
                for (let i = 0; i < 4; i++) {
                  moves.push({
                    from: { r, c },
                    to: { r: r1, c: nc },
                    piece: p,
                    captured: target,
                    promotion: PROMO_TYPES[i],
                    isCastle: null,
                    isEnPassant: false
                  });
                }
              } else {
                moves.push({
                  from: { r, c },
                  to: { r: r1, c: nc },
                  piece: p,
                  captured: target,
                  promotion: null,
                  isCastle: null,
                  isEnPassant: false
                });
              }
            } else if (
              state.enPassant &&
              state.enPassant.r === r1 &&
              state.enPassant.c === nc &&
              !target
            ) {
              const victim = board[r][nc];
              if (victim && pieceColor(victim) === opp && victim.toLowerCase() === 'p') {
                moves.push({
                  from: { r, c },
                  to: { r: r1, c: nc },
                  piece: p,
                  captured: victim,
                  promotion: null,
                  isCastle: null,
                  isEnPassant: true
                });
              }
            }
          }
        } else if (type === 'n') {
          for (let i = 0; i < 8; i++) {
            const nr = r + KNIGHT_DIRS[i][0];
            const nc = c + KNIGHT_DIRS[i][1];
            if (!inBounds(nr, nc)) continue;
            const target = board[nr][nc];
            if (!target || pieceColor(target) === opp) {
              moves.push({
                from: { r, c },
                to: { r: nr, c: nc },
                piece: p,
                captured: target || null,
                promotion: null,
                isCastle: null,
                isEnPassant: false
              });
            }
          }
        } else if (type === 'b' || type === 'r' || type === 'q') {
          const dirs =
            type === 'b'
              ? BISHOP_DIRS
              : type === 'r'
              ? ROOK_DIRS
              : KING_DIRS;
          for (let d = 0; d < dirs.length; d++) {
            const dr = dirs[d][0];
            const dc = dirs[d][1];
            let nr = r + dr;
            let nc = c + dc;
            while (inBounds(nr, nc)) {
              const target = board[nr][nc];
              if (!target) {
                moves.push({
                  from: { r, c },
                  to: { r: nr, c: nc },
                  piece: p,
                  captured: null,
                  promotion: null,
                  isCastle: null,
                  isEnPassant: false
                });
              } else {
                if (pieceColor(target) === opp) {
                  moves.push({
                    from: { r, c },
                    to: { r: nr, c: nc },
                    piece: p,
                    captured: target,
                    promotion: null,
                    isCastle: null,
                    isEnPassant: false
                  });
                }
                break;
              }
              nr += dr;
              nc += dc;
            }
          }
        } else if (type === 'k') {
          for (let i = 0; i < 8; i++) {
            const nr = r + KING_DIRS[i][0];
            const nc = c + KING_DIRS[i][1];
            if (!inBounds(nr, nc)) continue;
            const target = board[nr][nc];
            if (!target || pieceColor(target) === opp) {
              moves.push({
                from: { r, c },
                to: { r: nr, c: nc },
                piece: p,
                captured: target || null,
                promotion: null,
                isCastle: null,
                isEnPassant: false
              });
            }
          }

          // Castling
          const homeRow = isW ? 7 : 0;
          if (r === homeRow && c === 4 && !isSquareAttacked(board, r, c, opp)) {
            const canK = isW ? state.castling.wK : state.castling.bK;
            const canQ = isW ? state.castling.wQ : state.castling.bQ;
            const rookChar = isW ? 'R' : 'r';

            if (
              canK &&
              board[homeRow][7] === rookChar &&
              !board[homeRow][5] &&
              !board[homeRow][6] &&
              !isSquareAttacked(board, homeRow, 5, opp) &&
              !isSquareAttacked(board, homeRow, 6, opp)
            ) {
              moves.push({
                from: { r: homeRow, c: 4 },
                to: { r: homeRow, c: 6 },
                piece: p,
                captured: null,
                promotion: null,
                isCastle: isW ? 'K' : 'k',
                isEnPassant: false
              });
            }

            if (
              canQ &&
              board[homeRow][0] === rookChar &&
              !board[homeRow][1] &&
              !board[homeRow][2] &&
              !board[homeRow][3] &&
              !isSquareAttacked(board, homeRow, 3, opp) &&
              !isSquareAttacked(board, homeRow, 2, opp)
            ) {
              moves.push({
                from: { r: homeRow, c: 4 },
                to: { r: homeRow, c: 2 },
                piece: p,
                captured: null,
                promotion: null,
                isCastle: isW ? 'Q' : 'q',
                isEnPassant: false
              });
            }
          }
        }
      }
    }

    return moves;
  }

  // Fast in-place make/unmake on board + state for search & legality check
  function makeMoveMut(state, move) {
    const board = state.board;
    const prev = {
      capturedBoard: board[move.to.r][move.to.c],
      epCaptured: null,
      epPos: null,
      castling: {
        wK: state.castling.wK,
        wQ: state.castling.wQ,
        bK: state.castling.bK,
        bQ: state.castling.bQ
      },
      enPassant: state.enPassant,
      turn: state.turn,
      halfmoveClock: state.halfmoveClock,
      fullmoveNumber: state.fullmoveNumber
    };

    const moving = board[move.from.r][move.from.c];
    const isW = moving === moving.toUpperCase();
    board[move.from.r][move.from.c] = null;

    if (move.isEnPassant) {
      const er = move.from.r;
      const ec = move.to.c;
      prev.epCaptured = board[er][ec];
      prev.epPos = { r: er, c: ec };
      board[er][ec] = null;
    }

    const placed = move.promotion
      ? isW
        ? move.promotion.toUpperCase()
        : move.promotion.toLowerCase()
      : moving;
    board[move.to.r][move.to.c] = placed;

    if (move.isCastle) {
      const hr = move.from.r;
      if (move.to.c === 6) {
        board[hr][5] = board[hr][7];
        board[hr][7] = null;
      } else if (move.to.c === 2) {
        board[hr][3] = board[hr][0];
        board[hr][0] = null;
      }
    }

    // Update castling rights
    if (moving === 'K') {
      state.castling.wK = false;
      state.castling.wQ = false;
    } else if (moving === 'k') {
      state.castling.bK = false;
      state.castling.bQ = false;
    }
    if (move.from.r === 7 && move.from.c === 0) state.castling.wQ = false;
    if (move.from.r === 7 && move.from.c === 7) state.castling.wK = false;
    if (move.from.r === 0 && move.from.c === 0) state.castling.bQ = false;
    if (move.from.r === 0 && move.from.c === 7) state.castling.bK = false;
    if (move.to.r === 7 && move.to.c === 0) state.castling.wQ = false;
    if (move.to.r === 7 && move.to.c === 7) state.castling.wK = false;
    if (move.to.r === 0 && move.to.c === 0) state.castling.bQ = false;
    if (move.to.r === 0 && move.to.c === 7) state.castling.bK = false;

    // En passant target
    if (moving.toLowerCase() === 'p' && Math.abs(move.to.r - move.from.r) === 2) {
      state.enPassant = { r: (move.from.r + move.to.r) >> 1, c: move.from.c };
    } else {
      state.enPassant = null;
    }

    if (moving.toLowerCase() === 'p' || move.captured || prev.capturedBoard || move.isEnPassant) {
      state.halfmoveClock = 0;
    } else {
      state.halfmoveClock = (state.halfmoveClock || 0) + 1;
    }

    if (state.turn === 'b') {
      state.fullmoveNumber = (state.fullmoveNumber || 1) + 1;
    }
    state.turn = oppColor(state.turn);
    return prev;
  }

  function unmakeMoveMut(state, move, prev) {
    const board = state.board;
    state.turn = prev.turn;
    state.castling = prev.castling;
    state.enPassant = prev.enPassant;
    state.halfmoveClock = prev.halfmoveClock;
    state.fullmoveNumber = prev.fullmoveNumber;

    const placed = board[move.to.r][move.to.c];
    const moving = move.promotion
      ? state.turn === 'w'
        ? 'P'
        : 'p'
      : placed;

    board[move.from.r][move.from.c] = moving;
    board[move.to.r][move.to.c] = prev.capturedBoard;

    if (move.isEnPassant && prev.epPos) {
      board[prev.epPos.r][prev.epPos.c] = prev.epCaptured;
    }

    if (move.isCastle) {
      const hr = move.from.r;
      if (move.to.c === 6) {
        board[hr][7] = board[hr][5];
        board[hr][5] = null;
      } else if (move.to.c === 2) {
        board[hr][0] = board[hr][3];
        board[hr][3] = null;
      }
    }
  }

  function getLegalMoves(state, color = state.turn) {
    const pseudo = generatePseudoMoves(state, color);
    const legal = [];
    const savedTurn = state.turn;
    const temp = {
      board: cloneBoard(state.board),
      turn: color,
      castling: Object.assign({}, state.castling),
      enPassant: state.enPassant ? { r: state.enPassant.r, c: state.enPassant.c } : null,
      halfmoveClock: state.halfmoveClock || 0,
      fullmoveNumber: state.fullmoveNumber || 1
    };

    for (let i = 0; i < pseudo.length; i++) {
      const m = pseudo[i];
      const prev = makeMoveMut(temp, m);
      if (!isInCheck(temp, color)) {
        legal.push(m);
      }
      unmakeMoveMut(temp, m, prev);
    }
    temp.turn = savedTurn;
    return legal;
  }

  function applyMove(state, moveInput) {
    const legal = getLegalMoves(state, state.turn);
    let move = null;

    if (moveInput && moveInput.from && moveInput.to) {
      const wantPromo = moveInput.promotion ? moveInput.promotion.toLowerCase() : null;
      for (let i = 0; i < legal.length; i++) {
        const m = legal[i];
        if (
          m.from.r === moveInput.from.r &&
          m.from.c === moveInput.from.c &&
          m.to.r === moveInput.to.r &&
          m.to.c === moveInput.to.c
        ) {
          if (!m.promotion) {
            move = m;
            break;
          }
          if (wantPromo && m.promotion === wantPromo) {
            move = m;
            break;
          }
          if (!wantPromo && m.promotion === 'q') {
            move = m;
          }
        }
      }
    }

    if (!move) {
      throw new Error('Nước đi không hợp lệ');
    }

    const next = cloneState(state);
    const moverColor = next.turn;
    makeMoveMut(next, move);

    if (move.captured) {
      next.captured[moverColor].push(move.captured);
    }
    next.lastMove = {
      from: { r: move.from.r, c: move.from.c },
      to: { r: move.to.r, c: move.to.c },
      piece: move.piece,
      captured: move.captured || null,
      promotion: move.promotion || null,
      isCastle: move.isCastle || null,
      isEnPassant: !!move.isEnPassant
    };

    const key = positionKey(next);
    next.positionCounts[key] = (next.positionCounts[key] || 0) + 1;
    return next;
  }

  function isInsufficientMaterial(state) {
    const board = state.board;
    const pieces = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p) continue;
        const type = p.toLowerCase();
        if (type === 'k') continue;
        if (type === 'p' || type === 'r' || type === 'q') return false;
        pieces.push({ type, color: pieceColor(p), sqColor: (r + c) & 1 });
      }
    }
    if (pieces.length === 0) return true; // K vs K
    if (pieces.length === 1) return true; // K+B vs K or K+N vs K
    if (
      pieces.length === 2 &&
      pieces[0].type === 'b' &&
      pieces[1].type === 'b' &&
      pieces[0].sqColor === pieces[1].sqColor
    ) {
      return true; // K+B vs K+B on same square color
    }
    return false;
  }

  function getStatus(state) {
    const color = state.turn;
    const inCheck = isInCheck(state, color);
    const legal = getLegalMoves(state, color);

    if (legal.length === 0) {
      if (inCheck) {
        return {
          status: 'checkmate',
          over: true,
          inCheck: true,
          winner: oppColor(color),
          reason: 'checkmate',
          turn: color
        };
      }
      return {
        status: 'stalemate',
        over: true,
        inCheck: false,
        winner: null,
        reason: 'stalemate',
        turn: color
      };
    }

    if ((state.halfmoveClock || 0) >= 100) {
      return {
        status: 'draw',
        over: true,
        inCheck,
        winner: null,
        reason: 'fifty-move',
        turn: color
      };
    }

    const counts = state.positionCounts || {};
    const key = positionKey(state);
    if ((counts[key] || 0) >= 3) {
      return {
        status: 'draw',
        over: true,
        inCheck,
        winner: null,
        reason: 'repetition',
        turn: color
      };
    }

    if (isInsufficientMaterial(state)) {
      return {
        status: 'draw',
        over: true,
        inCheck,
        winner: null,
        reason: 'insufficient',
        turn: color
      };
    }

    return {
      status: inCheck ? 'check' : 'playing',
      over: false,
      inCheck,
      winner: null,
      reason: null,
      turn: color
    };
  }

  function evaluate(board, sideToMove) {
    let score = 0;
    let wBishops = 0;
    let bBishops = 0;
    let wQueens = 0;
    let bQueens = 0;
    let nonPawnMat = 0;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p) continue;
        const t = p.toLowerCase();
        if (t === 'b') {
          if (p === 'B') wBishops++;
          else bBishops++;
          nonPawnMat += 330;
        } else if (t === 'q') {
          if (p === 'Q') wQueens++;
          else bQueens++;
          nonPawnMat += 900;
        } else if (t === 'r') {
          nonPawnMat += 500;
        } else if (t === 'n') {
          nonPawnMat += 320;
        }
      }
    }
    const isEndgame = nonPawnMat <= 2600 || (wQueens === 0 && bQueens === 0);

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p) continue;
        const isW = p === p.toUpperCase();
        const t = p.toLowerCase();
        const tableKey = t === 'k' && isEndgame ? 'kEnd' : t;
        const pstRow = isW ? r : 7 - r;
        const val = PIECE_VALUES[t] + PST[tableKey][pstRow][c];
        score += isW ? val : -val;
      }
    }

    if (wBishops >= 2) score += 30;
    if (bBishops >= 2) score -= 30;

    return sideToMove === 'w' ? score : -score;
  }

  function scoreMoveOrder(m) {
    let s = 0;
    if (m.captured) {
      s += 10000 + PIECE_VALUES[m.captured.toLowerCase()] * 10 - PIECE_VALUES[m.piece.toLowerCase()];
    }
    if (m.promotion) {
      s += 8000 + PIECE_VALUES[m.promotion];
    }
    if (m.isCastle) {
      s += 600;
    }
    // Slight preference for center squares
    const centerDist = Math.abs(3.5 - m.to.r) + Math.abs(3.5 - m.to.c);
    s += Math.round((7 - centerDist) * 8);
    return s;
  }

  function getLegalMovesFast(temp, color) {
    const pseudo = generatePseudoMoves(temp, color);
    const legal = [];
    for (let i = 0; i < pseudo.length; i++) {
      const m = pseudo[i];
      const prev = makeMoveMut(temp, m);
      if (!isInCheck(temp, color)) {
        legal.push(m);
      }
      unmakeMoveMut(temp, m, prev);
    }
    return legal;
  }

  function getBestMove(state, difficulty = 'medium') {
    const rootColor = state.turn;
    const temp = {
      board: cloneBoard(state.board),
      turn: rootColor,
      castling: Object.assign({}, state.castling),
      enPassant: state.enPassant ? { r: state.enPassant.r, c: state.enPassant.c } : null,
      halfmoveClock: state.halfmoveClock || 0,
      fullmoveNumber: state.fullmoveNumber || 1
    };

    const rootMoves = getLegalMovesFast(temp, rootColor);
    if (rootMoves.length === 0) return null;
    if (rootMoves.length === 1) return rootMoves[0];

    rootMoves.sort((a, b) => scoreMoveOrder(b) - scoreMoveOrder(a));

    const depth = difficulty === 'easy' ? 1 : difficulty === 'hard' ? 3 : 2;
    const useQ = difficulty === 'hard';
    const maxNodes = difficulty === 'hard' ? 220000 : difficulty === 'medium' ? 80000 : 10000;
    let nodes = 0;
    let aborted = false;

    const MATE = 100000;

    function quiescence(alpha, beta, qDepth) {
      nodes++;
      if (nodes > maxNodes) {
        aborted = true;
        return evaluate(temp.board, temp.turn);
      }

      const standPat = evaluate(temp.board, temp.turn);
      if (qDepth <= 0) return standPat;
      if (standPat >= beta) return beta;
      if (standPat > alpha) alpha = standPat;

      const color = temp.turn;
      const pseudo = generatePseudoMoves(temp, color);
      const tactical = [];
      for (let i = 0; i < pseudo.length; i++) {
        const m = pseudo[i];
        if (m.captured || m.promotion) tactical.push(m);
      }
      tactical.sort((a, b) => scoreMoveOrder(b) - scoreMoveOrder(a));

      for (let i = 0; i < tactical.length; i++) {
        const m = tactical[i];
        const prev = makeMoveMut(temp, m);
        if (isInCheck(temp, color)) {
          unmakeMoveMut(temp, m, prev);
          continue;
        }
        const score = -quiescence(-beta, -alpha, qDepth - 1);
        unmakeMoveMut(temp, m, prev);
        if (aborted) return alpha;
        if (score >= beta) return beta;
        if (score > alpha) alpha = score;
      }
      return alpha;
    }

    function negamax(d, alpha, beta, ply) {
      nodes++;
      if (nodes > maxNodes) {
        aborted = true;
        return evaluate(temp.board, temp.turn);
      }

      const color = temp.turn;
      if (d <= 0) {
        return useQ ? quiescence(alpha, beta, 3) : evaluate(temp.board, color);
      }

      const moves = getLegalMovesFast(temp, color);
      if (moves.length === 0) {
        if (isInCheck(temp, color)) return -MATE + ply;
        return 0; // stalemate
      }

      moves.sort((a, b) => scoreMoveOrder(b) - scoreMoveOrder(a));

      let best = -Infinity;
      for (let i = 0; i < moves.length; i++) {
        const m = moves[i];
        const prev = makeMoveMut(temp, m);
        const val = -negamax(d - 1, -beta, -alpha, ply + 1);
        unmakeMoveMut(temp, m, prev);
        if (aborted) return best > -Infinity ? best : alpha;
        if (val > best) best = val;
        if (val > alpha) alpha = val;
        if (alpha >= beta) break;
      }
      return best;
    }

    let bestMove = rootMoves[0];
    let bestScore = -Infinity;
    const scored = [];

    for (let i = 0; i < rootMoves.length; i++) {
      const m = rootMoves[i];
      const prev = makeMoveMut(temp, m);
      let score;
      if (depth === 1) {
        // Avoid immediate blunder on easy: check if opponent gets mate-in-0 or just evaluate
        const oppLegal = getLegalMovesFast(temp, temp.turn);
        if (oppLegal.length === 0) {
          score = isInCheck(temp, temp.turn) ? MATE - 1 : 0;
        } else {
          score = -evaluate(temp.board, temp.turn);
          // Slight randomness on easy mode so games stay varied
          if (difficulty === 'easy') {
            score += (Math.random() - 0.5) * 38;
          }
        }
      } else {
        score = -negamax(depth - 1, -Infinity, -bestScore + 1, 1);
        // Ensure exact score for top candidate comparison without full-window cutoff bug
        if (score >= bestScore && i > 0) {
          score = -negamax(depth - 1, -Infinity, Infinity, 1);
        }
      }
      unmakeMoveMut(temp, m, prev);
      scored.push({ move: m, score });
      if (score > bestScore) {
        bestScore = score;
        bestMove = m;
      }
      if (aborted) break;
    }

    // Never allow accidental mate loss if easy noise pushed a losing move ahead
    if (difficulty === 'easy' && scored.length > 1) {
      scored.sort((a, b) => b.score - a.score);
      bestMove = scored[0].move;
    }

    return bestMove;
  }

  function getMaterialInfo(state) {
    const order = { q: 1, r: 2, b: 3, n: 4, p: 5 };
    let wMat = 0;
    let bMat = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = state.board[r][c];
        if (!p) continue;
        const t = p.toLowerCase();
        if (t === 'k') continue;
        const val = PIECE_VALUES[t] / 100;
        if (p === p.toUpperCase()) wMat += val;
        else bMat += val;
      }
    }
    const sortFn = (a, b) => (order[a.toLowerCase()] || 9) - (order[b.toLowerCase()] || 9);
    return {
      capturedByW: (state.captured ? state.captured.w : []).slice().sort(sortFn),
      capturedByB: (state.captured ? state.captured.b : []).slice().sort(sortFn),
      wDelta: Math.round(wMat - bMat),
      bDelta: Math.round(bMat - wMat)
    };
  }

  return {
    createInitialState,
    cloneState,
    getLegalMoves,
    applyMove,
    isInCheck,
    isSquareAttacked,
    isInsufficientMaterial,
    getStatus,
    getBestMove,
    getMaterialInfo,
    toFen,
    fromFen,
    toCoord,
    fromCoord
  };
})();

export const chessGame = (() => {
  const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'];

  // Crisp inline Staunton-inspired SVG pieces (viewBox 0 0 45 45)
  function getPieceSvg(piece, extraClass = '') {
    if (!piece) return '';
    const isW = piece === piece.toUpperCase();
    const type = piece.toLowerCase();
    const fill = isW ? '#FFFDF5' : '#2C231D';
    const shade = isW ? '#E6D6BC' : '#17110E';
    const stroke = isW ? '#2E2219' : '#120D0A';
    const detail = isW ? '#2E2219' : '#E2CCA8';
    const cls = `chess-piece-svg ${isW ? 'is-white' : 'is-black'} ${extraClass}`.trim();

    let paths = '';
    if (type === 'p') {
      paths = `
        <path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="${fill}" stroke="${stroke}" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/>
        <path d="M12.2 38.2h20.6" stroke="${detail}" stroke-width="1.2" stroke-linecap="round" opacity="0.45"/>
        <ellipse cx="21.2" cy="12.2" rx="1.6" ry="1.2" fill="${shade}" opacity="0.45"/>`;
    } else if (type === 'r') {
      paths = `
        <g fill="${fill}" stroke="${stroke}" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 39h27v-3H9v3zM12 36v-4h21v4H12zM11 14V9h4v2h5V9h5v2h5V9h4v5"/>
          <path d="M34 14l-3 3H14l-3-3"/>
          <path d="M31 17v12.5H14V17" stroke-linejoin="miter"/>
          <path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/>
        </g>
        <path d="M11 14h23M14 17h17M14 29.5h17" fill="none" stroke="${detail}" stroke-width="1.2" opacity="0.85"/>`;
    } else if (type === 'n') {
      paths = `
        <g fill="${fill}" stroke="${stroke}" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/>
          <path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.042-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4.003 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.994-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.992 2.5-3c1 0 1 3 1 3"/>
        </g>
        <circle cx="9.5" cy="25.5" r="0.9" fill="${detail}"/>
        <path d="M15 15.5c-.5 1.3-1.4 2.4-2.1 2.7" fill="none" stroke="${detail}" stroke-width="1.3" stroke-linecap="round"/>
        <path d="M24.5 10.4c8.9 1.6 12.2 8.2 12.2 27.2" fill="none" stroke="${detail}" stroke-width="1.15" opacity="0.7"/>`;
    } else if (type === 'b') {
      paths = `
        <g fill="${fill}" stroke="${stroke}" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">
          <path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.354.49-2.323.47-3-.5 1.354-1.94 3-2 3-2z"/>
          <path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/>
          <circle cx="22.5" cy="8" r="2.5"/>
        </g>
        <path d="M17.5 26h10M15 30h15M22.5 15.5v5M20 18h5" fill="none" stroke="${detail}" stroke-width="1.4" stroke-linecap="round"/>`;
    } else if (type === 'q') {
      paths = `
        <g fill="${fill}" stroke="${stroke}" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="6" cy="12" r="2"/>
          <circle cx="14" cy="9" r="2"/>
          <circle cx="22.5" cy="8" r="2"/>
          <circle cx="31" cy="9" r="2"/>
          <circle cx="39" cy="12" r="2"/>
          <path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/>
          <path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/>
        </g>
        <path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0M11 36.5c7-1 16-1 23 0" fill="none" stroke="${detail}" stroke-width="1.2" stroke-linecap="round"/>`;
    } else if (type === 'k') {
      paths = `
        <path d="M22.5 11.63V6M20 8h5" fill="none" stroke="${stroke}" stroke-width="1.8" stroke-linecap="round"/>
        <g fill="${fill}" stroke="${stroke}" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round">
          <path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/>
          <path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/>
        </g>
        <path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" fill="none" stroke="${detail}" stroke-width="1.25" stroke-linecap="round"/>`;
    }

    return `<svg class="${cls}" viewBox="0 0 45 45" aria-hidden="true">${paths}</svg>`;
  }

  const iconSvg = `<svg viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect x="6" y="6" width="52" height="52" rx="12" fill="#8C5B38"/>
    <rect x="10" y="10" width="44" height="44" rx="8" fill="#F0D9B5"/>
    <rect x="32" y="10" width="22" height="22" rx="0" fill="#B58863"/>
    <rect x="10" y="32" width="22" height="22" fill="#B58863"/>
    <path d="M32 18c-3.2 0-5.4 2.1-5.4 4.8 0 1.3.5 2.4 1.3 3.2-2.6 1.2-5.6 5.4-5.9 11.4H42c-.3-6-3.3-10.2-5.9-11.4.8-.8 1.3-1.9 1.3-3.2 0-2.7-2.2-4.8-5.4-4.8z" fill="#FFFDF5" stroke="#2E2219" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M23 43.5h18l-1.5-4h-15l-1.5 4z" fill="#FFFDF5" stroke="#2E2219" stroke-width="2.2" stroke-linejoin="round"/>
    <path d="M21 47h22" stroke="#2E2219" stroke-width="3" stroke-linecap="round"/>
    <path d="M32 12v6M29 14.8h6" stroke="#2E2219" stroke-width="2.2" stroke-linecap="round"/>
  </svg>`;

  const rulesHtml = `
    <h4>Mục tiêu</h4>
    <p>Chiếu hết Vua đối phương — đưa Vua vào thế bị chiếu mà không thể chạy, che hay bắt quân chiếu.</p>
    <h4>Luật cơ bản</h4>
    <ul>
      <li>Quân Trắng đi trước. Tốt đi thẳng 1 ô (nước đầu có thể đi 2 ô), ăn chéo.</li>
      <li>Hỗ trợ đầy đủ <strong>Nhập thành</strong> (ngắn &amp; dài), <strong>Bắt tốt qua đường</strong> và <strong>Phong cấp</strong> (Hậu, Xe, Tượng, Mã).</li>
      <li>Không được đi nước khiến Vua của mình bị chiếu.</li>
    </ul>
    <h4>Kết thúc &amp; Hòa cờ</h4>
    <ul>
      <li><strong>Chiếu hết:</strong> Bên bị chiếu hết thua.</li>
      <li><strong>Hòa cờ:</strong> Hết nước đi nhưng không bị chiếu (pat), không đủ lực lượng chiếu hết, luật 50 nước, hoặc lặp lại vị trí 3 lần.</li>
    </ul>
  `;

  function buildCapturedHtml(pieces, delta) {
    const icons = pieces.map((p) => getPieceSvg(p, 'chess-mini-piece')).join('');
    const badge = delta > 0 ? `<span class="chess-mat-badge">+${delta}</span>` : '';
    return `<span class="chess-captured-strip">${icons}${badge}</span>`;
  }

  return {
    id: 'chess',
    name: 'Cờ Vua',
    subtitle: 'Trí tuệ 64 ô gỗ cổ điển',
    category: 'strategy',
    playersLabel: '1–2 người',
    durationLabel: '10–25 phút',
    accentColor: '#8C5B38',
    iconSvg,
    rulesHtml,
    setupOptions: [
      {
        key: 'mode',
        label: 'Chế độ chơi',
        type: 'segmented',
        defaultValue: 'ai',
        options: [
          { value: 'ai', label: 'Đấu với máy' },
          { value: 'pvp', label: '2 người chơi' }
        ]
      },
      {
        key: 'difficulty',
        label: 'Độ khó',
        type: 'segmented',
        defaultValue: 'medium',
        showWhen: { key: 'mode', value: 'ai' },
        options: [
          { value: 'easy', label: 'Dễ' },
          { value: 'medium', label: 'Trung bình' },
          { value: 'hard', label: 'Khó' }
        ]
      },
      {
        key: 'playerColor',
        label: 'Bạn cầm quân',
        type: 'segmented',
        defaultValue: 'w',
        showWhen: { key: 'mode', value: 'ai' },
        options: [
          { value: 'w', label: 'Quân Trắng' },
          { value: 'b', label: 'Quân Đen' }
        ]
      }
    ],

    mount(container, config, api, savedState) {
      const mode = config.mode || 'ai';
      const difficulty = config.difficulty || 'medium';
      const playerColor = config.playerColor === 'b' ? 'b' : 'w';
      const isAi = mode === 'ai';
      const aiColor = playerColor === 'w' ? 'b' : 'w';

      let state = savedState && savedState.state ? ChessEngine.cloneState(savedState.state) : ChessEngine.createInitialState();
      let history = savedState && Array.isArray(savedState.history) ? savedState.history.map((s) => ChessEngine.cloneState(s)) : [];
      let flipped = savedState && typeof savedState.flipped === 'boolean' ? savedState.flipped : isAi && playerColor === 'b';

      let selected = null;
      let legalForSelected = [];
      let hintMove = null;
      let aiThinking = false;
      let aiTimer = null;
      let aiToken = 0;
      let destroyed = false;
      let gameOverFired = false;
      let choosingPromotion = false;
      let lastAnimatedTo = null;

      container.innerHTML = `
        <div class="game-chess">
          <div class="chess-board-frame">
            <div class="chess-board" role="grid" aria-label="Bàn Cờ Vua"></div>
          </div>
        </div>
      `;

      const rootEl = container.querySelector('.game-chess');
      const boardEl = container.querySelector('.chess-board');

      const squareEls = [];
      for (let idx = 0; idx < 64; idx++) {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'chess-sq';
        btn.setAttribute('role', 'gridcell');
        boardEl.appendChild(btn);
        squareEls.push(btn);
      }

      function cancelAi() {
        aiToken++;
        if (aiTimer !== null) {
          clearTimeout(aiTimer);
          aiTimer = null;
        }
        aiThinking = false;
      }

      function persist() {
        const status = ChessEngine.getStatus(state);
        if (status.over) {
          api.saveState(null);
        } else {
          api.saveState({ state, history, flipped });
        }
      }

      function findKingSquare(color) {
        const k = color === 'w' ? 'K' : 'k';
        for (let r = 0; r < 8; r++) {
          for (let c = 0; c < 8; c++) {
            if (state.board[r][c] === k) return { r, c };
          }
        }
        return null;
      }

      function buildStatusText(status) {
        if (status.over) {
          if (status.reason === 'checkmate') {
            const winLabel = status.winner === 'w' ? 'Trắng' : 'Đen';
            return `Chiếu hết! Quân ${winLabel} thắng`;
          }
          if (status.reason === 'stalemate') return 'Hòa cờ (hết nước đi)';
          if (status.reason === 'insufficient') return 'Hòa cờ (không đủ quân)';
          if (status.reason === 'fifty-move') return 'Hòa cờ (luật 50 nước)';
          if (status.reason === 'repetition') return 'Hòa cờ (lặp 3 lần)';
          return 'Hòa cờ';
        }
        if (aiThinking) return 'Máy đang suy nghĩ...';
        const turnName = state.turn === 'w' ? 'Trắng' : 'Đen';
        if (status.inCheck) {
          return `Chiếu tướng! Lượt ${turnName}`;
        }
        if (isAi) {
          return state.turn === playerColor ? `Lượt bạn (${turnName})` : `Lượt máy (${turnName})`;
        }
        return `Lượt quân ${turnName}`;
      }

      function updateHud(status) {
        const mat = ChessEngine.getMaterialInfo(state);
        const topColor = flipped ? 'w' : 'b';
        const bottomColor = flipped ? 'b' : 'w';

        const makePlayer = (color) => {
          const isW = color === 'w';
          const isBot = isAi && color === aiColor;
          const label = isAi
            ? isBot
              ? `Máy (${difficulty === 'easy' ? 'Dễ' : difficulty === 'hard' ? 'Khó' : 'TB'})`
              : 'Bạn'
            : isW
            ? 'Người chơi 1'
            : 'Người chơi 2';
          const cap = isW ? mat.capturedByW : mat.capturedByB;
          const delta = isW ? mat.wDelta : mat.bDelta;
          return {
            name: label,
            avatar: isW ? '♔' : '♚',
            color: isW ? '#FFFDF5' : '#2C231D',
            score: delta > 0 ? `+${delta}` : '',
            active: !status.over && state.turn === color,
            capturedHtml: buildCapturedHtml(cap, delta),
            thinking: isBot && aiThinking
          };
        };

        const canUndo =
          !choosingPromotion &&
          (isAi ? history.length >= 1 && (state.turn === playerColor || status.over || aiThinking) : history.length >= 1);

        api.updateHud({
          topPlayer: makePlayer(topColor),
          bottomPlayer: makePlayer(bottomColor),
          statusText: buildStatusText(status),
          canUndo,
          canHint: !status.over && !aiThinking && !choosingPromotion && (!isAi || state.turn === playerColor),
          canFlip: true
        });
      }

      function render() {
        const status = ChessEngine.getStatus(state);
        const checkedKing = status.inCheck ? findKingSquare(state.turn) : null;
        const last = state.lastMove;

        for (let vr = 0; vr < 8; vr++) {
          for (let vc = 0; vc < 8; vc++) {
            const r = flipped ? 7 - vr : vr;
            const c = flipped ? 7 - vc : vc;
            const el = squareEls[vr * 8 + vc];
            const piece = state.board[r][c];
            const isLight = (r + c) % 2 === 0;

            el.dataset.r = String(r);
            el.dataset.c = String(c);

            const classes = ['chess-sq', isLight ? 'is-light' : 'is-dark'];
            if (selected && selected.r === r && selected.c === c) classes.push('is-selected');
            if (last && ((last.from.r === r && last.from.c === c) || (last.to.r === r && last.to.c === c))) {
              classes.push('is-last');
            }
            if (checkedKing && checkedKing.r === r && checkedKing.c === c) {
              classes.push('is-check');
            }
            if (
              hintMove &&
              ((hintMove.from.r === r && hintMove.from.c === c) || (hintMove.to.r === r && hintMove.to.c === c))
            ) {
              classes.push('is-hint');
            }

            let targetMove = null;
            for (let i = 0; i < legalForSelected.length; i++) {
              if (legalForSelected[i].to.r === r && legalForSelected[i].to.c === c) {
                targetMove = legalForSelected[i];
                break;
              }
            }
            if (targetMove) {
              classes.push(targetMove.captured ? 'is-capture' : 'is-legal');
            }

            el.className = classes.join(' ');
            const coordLabel = `${FILES[c]}${8 - r}`;
            el.setAttribute('aria-label', piece ? `${coordLabel} ${piece}` : coordLabel);

            let html = '';
            if (vc === 0) {
              html += `<span class="chess-coord chess-rank">${8 - r}</span>`;
            }
            if (vr === 7) {
              html += `<span class="chess-coord chess-file">${FILES[c]}</span>`;
            }
            if (piece) {
              const animCls = lastAnimatedTo && lastAnimatedTo.r === r && lastAnimatedTo.c === c ? 'is-pop' : '';
              html += getPieceSvg(piece, animCls);
            }
            if (targetMove) {
              html += targetMove.captured
                ? '<span class="chess-ring"></span>'
                : '<span class="chess-dot"></span>';
            }

            el.innerHTML = html;
          }
        }

        lastAnimatedTo = null;
        updateHud(status);
      }

      function handleGameOver(status) {
        if (gameOverFired || !status.over) return;
        gameOverFired = true;
        cancelAi();
        persist();

        let result = 'draw';
        let title = 'Hòa cờ!';
        let subtitle = '';

        if (status.reason === 'checkmate') {
          api.playSound('win');
          api.vibrate([30, 50, 30]);
          const winColorName = status.winner === 'w' ? 'Quân Trắng' : 'Quân Đen';
          if (isAi) {
            if (status.winner === playerColor) {
              result = 'win';
              title = 'Chiến thắng!';
              subtitle = `Bạn đã chiếu hết đối thủ bằng ${winColorName}.`;
            } else {
              result = 'loss';
              title = 'Thất bại!';
              subtitle = `Máy đã chiếu hết bằng ${winColorName}.`;
            }
          } else {
            result = 'pvp';
            title = `${winColorName} thắng!`;
            subtitle = 'Ván đấu kết thúc bằng chiếu hết.';
          }
        } else {
          if (status.reason === 'stalemate') subtitle = 'Bên tới lượt hết nước đi nhưng không bị chiếu (pat).';
          else if (status.reason === 'insufficient') subtitle = 'Không đủ lực lượng để chiếu hết.';
          else if (status.reason === 'fifty-move') subtitle = 'Đạt 50 nước liên tiếp không ăn quân hay tiến tốt.';
          else if (status.reason === 'repetition') subtitle = 'Lặp lại cùng một vị trí 3 lần.';
        }

        const mat = ChessEngine.getMaterialInfo(state);
        api.onGameOver({
          result,
          title,
          subtitle,
          summary: `Số nước: ${state.fullmoveNumber} · Chênh lệch lực lượng: ${
            mat.wDelta === 0 ? 'Cân bằng' : mat.wDelta > 0 ? `Trắng +${mat.wDelta}` : `Đen +${mat.bDelta}`
          }`
        });
      }

      function executeMove(move) {
        history.push(ChessEngine.cloneState(state));
        state = ChessEngine.applyMove(state, move);
        selected = null;
        legalForSelected = [];
        hintMove = null;
        lastAnimatedTo = { r: move.to.r, c: move.to.c };

        const status = ChessEngine.getStatus(state);
        if (status.inCheck) {
          api.playSound('check');
          api.vibrate([18, 35, 18]);
          if (!status.over) api.showToast('Chiếu tướng!');
        } else if (move.captured) {
          api.playSound('capture');
          api.vibrate(14);
        } else {
          api.playSound('woodTap');
          api.vibrate(8);
        }

        persist();
        render();

        if (status.over) {
          handleGameOver(status);
        } else if (isAi && state.turn === aiColor) {
          scheduleAi();
        }
      }

      function scheduleAi() {
        cancelAi();
        const myToken = ++aiToken;
        aiThinking = true;
        render();

        const delay = difficulty === 'hard' ? 320 : 280;
        aiTimer = setTimeout(() => {
          aiTimer = null;
          if (destroyed || myToken !== aiToken) return;
          const move = ChessEngine.getBestMove(state, difficulty);
          aiThinking = false;
          if (destroyed || myToken !== aiToken) return;
          if (move) {
            executeMove(move);
          } else {
            render();
          }
        }, delay);
      }

      async function handleSquareClick(e) {
        const btn = e.target.closest('.chess-sq');
        if (!btn || destroyed || aiThinking || choosingPromotion) return;
        const status = ChessEngine.getStatus(state);
        if (status.over) return;
        if (isAi && state.turn !== playerColor) return;

        const r = parseInt(btn.dataset.r, 10);
        const c = parseInt(btn.dataset.c, 10);
        if (Number.isNaN(r) || Number.isNaN(c)) return;

        // Check if clicking a destination square for currently selected piece
        if (selected) {
          const matches = legalForSelected.filter((m) => m.to.r === r && m.to.c === c);
          if (matches.length > 0) {
            if (matches.length > 1 && matches[0].promotion) {
              // Pawn promotion prompt
              choosingPromotion = true;
              updateHud(status);
              const isW = state.turn === 'w';
              const promoChoices = [
                { value: 'q', label: 'Hậu', iconHtml: getPieceSvg(isW ? 'Q' : 'q') },
                { value: 'r', label: 'Xe', iconHtml: getPieceSvg(isW ? 'R' : 'r') },
                { value: 'b', label: 'Tượng', iconHtml: getPieceSvg(isW ? 'B' : 'b') },
                { value: 'n', label: 'Mã', iconHtml: getPieceSvg(isW ? 'N' : 'n') }
              ];
              let picked = 'q';
              try {
                picked = await api.openChoiceModal({
                  title: 'Phong cấp quân Tốt',
                  choices: promoChoices
                });
              } catch {
                picked = 'q';
              }
              choosingPromotion = false;
              if (destroyed) return;
              const chosenMove = matches.find((m) => m.promotion === picked) || matches[0];
              executeMove(chosenMove);
              return;
            }
            executeMove(matches[0]);
            return;
          }
        }

        const clickedPiece = state.board[r][c];
        const isOwn =
          clickedPiece &&
          ((state.turn === 'w' && clickedPiece === clickedPiece.toUpperCase()) ||
            (state.turn === 'b' && clickedPiece === clickedPiece.toLowerCase()));

        if (isOwn) {
          if (selected && selected.r === r && selected.c === c) {
            selected = null;
            legalForSelected = [];
          } else {
            selected = { r, c };
            const allLegal = ChessEngine.getLegalMoves(state, state.turn);
            legalForSelected = allLegal.filter((m) => m.from.r === r && m.from.c === c);
            api.vibrate(6);
          }
          render();
        } else {
          if (selected) {
            selected = null;
            legalForSelected = [];
            render();
          }
        }
      }

      boardEl.addEventListener('click', handleSquareClick);

      // Start initial render & trigger AI if player plays Black
      render();
      const initialStatus = ChessEngine.getStatus(state);
      if (initialStatus.over) {
        handleGameOver(initialStatus);
      } else if (isAi && state.turn === aiColor) {
        scheduleAi();
      }

      return {
        undo() {
          if (destroyed || choosingPromotion) return;
          if (history.length === 0) return;

          const wasThinking = aiThinking;
          cancelAi();
          gameOverFired = false;
          selected = null;
          legalForSelected = [];
          hintMove = null;

          if (isAi) {
            if (wasThinking || state.turn === aiColor) {
              // Undo 1 ply (player's just-made move before AI responded)
              state = history.pop();
            } else {
              // Undo 2 plies back to player's turn
              state = history.pop();
              if (history.length > 0 && state.turn !== playerColor) {
                state = history.pop();
              }
            }
          } else {
            state = history.pop();
          }

          api.playSound('woodTap');
          api.vibrate(8);
          persist();
          render();

          // If somehow it's AI's turn (e.g. player plays black and undid to start)
          if (isAi && state.turn === aiColor && !ChessEngine.getStatus(state).over) {
            scheduleAi();
          }
        },

        hint() {
          if (destroyed || aiThinking || choosingPromotion) return;
          const status = ChessEngine.getStatus(state);
          if (status.over) return;
          if (isAi && state.turn !== playerColor) return;

          const move = ChessEngine.getBestMove(state, 'medium');
          if (move) {
            hintMove = move;
            selected = { r: move.from.r, c: move.from.c };
            const allLegal = ChessEngine.getLegalMoves(state, state.turn);
            legalForSelected = allLegal.filter((m) => m.from.r === move.from.r && m.from.c === move.from.c);
            api.playSound('woodTap');
            api.showToast(`Gợi ý: ${ChessEngine.toCoord(move.from.r, move.from.c)} → ${ChessEngine.toCoord(move.to.r, move.to.c)}`);
            render();
          }
        },

        flip() {
          if (destroyed) return;
          flipped = !flipped;
          api.playSound('flip');
          api.vibrate(8);
          persist();
          render();
        },

        restart() {
          if (destroyed) return;
          cancelAi();
          state = ChessEngine.createInitialState();
          history = [];
          selected = null;
          legalForSelected = [];
          hintMove = null;
          gameOverFired = false;
          choosingPromotion = false;
          lastAnimatedTo = null;
          api.saveState(null);
          render();
          if (isAi && state.turn === aiColor) {
            scheduleAi();
          }
        },

        destroy() {
          destroyed = true;
          cancelAi();
          boardEl.removeEventListener('click', handleSquareClick);
          if (rootEl && rootEl.parentNode === container) {
            container.innerHTML = '';
          }
        }
      };
    }
  };
})();

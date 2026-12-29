import { describe, it, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import { ChessEngine } from '../src/games/chess.js';
import { XiangqiEngine } from '../src/games/xiangqi.js';
import { CaroEngine } from '../src/games/caro.js';
import { ReversiEngine } from '../src/games/reversi.js';
import { CheckersEngine } from '../src/games/checkers.js';
import { LudoEngine } from '../src/games/ludo.js';
import { OAnQuanEngine } from '../src/games/oanquan.js';
import { CoGanhEngine } from '../src/games/coganh.js';
import { CoHumEngine } from '../src/games/cohum.js';
import { BauCuaEngine } from '../src/games/baucua.js';
import { WerewolfEngine } from '../src/games/werewolf.js';
import { SpyfallEngine } from '../src/games/spyfall.js';
import { CodenamesEngine } from '../src/games/codenames.js';
import { UnoEngine } from '../src/games/uno.js';
import { MonopolyEngine } from '../src/games/monopoly.js';
import { CatanEngine } from '../src/games/catan.js';
import { ExplodingKittensEngine } from '../src/games/explodingkittens.js';
import { TruthOrDareEngine } from '../src/games/truthordare.js';
import { DetectiveEngine } from '../src/games/detective.js';
import { table3d } from '../src/core/table3d.js';
import { fx3d } from '../src/core/fx3d.js';
import { cardStack3d } from '../src/core/cardstack3d.js';
import { models3d } from '../src/core/models3d.js';
import { voice } from '../src/core/voice.js';
import { account } from '../src/core/account.js';
import { storage } from '../src/core/storage.js';

function emptyBoard(rows, cols) {
  return Array.from({ length: rows }, () => Array(cols).fill(null));
}

function findMove(moves, fromR, fromC, toR, toC, promotion = undefined) {
  return moves.find(
    (m) =>
      m.from.r === fromR &&
      m.from.c === fromC &&
      m.to.r === toR &&
      m.to.c === toC &&
      (promotion === undefined || m.promotion === promotion)
  );
}

function playChessSanSimple(state, seq) {
  let s = state;
  for (const [fromAlg, toAlg, promo] of seq) {
    const from = ChessEngine.fromCoord(fromAlg);
    const to = ChessEngine.fromCoord(toAlg);
    const moves = ChessEngine.getLegalMoves(s);
    const mv = findMove(moves, from.r, from.c, to.r, to.c, promo);
    assert.ok(mv, `Expected legal chess move ${fromAlg}->${toAlg}${promo || ''}`);
    s = ChessEngine.applyMove(s, mv);
  }
  return s;
}

describe('ChessEngine', () => {
  it('has exactly 20 initial legal moves', () => {
    const s = ChessEngine.createInitialState();
    const moves = ChessEngine.getLegalMoves(s);
    assert.equal(moves.length, 20);
    assert.equal(ChessEngine.getStatus(s).status, 'playing');
    assert.equal(ChessEngine.toFen(s), 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1');
  });

  it('supports kingside and queenside castling and rejects blocked or in-check castling', () => {
    // Both castling options open for White
    const open = ChessEngine.fromFen('r3k2r/8/8/8/8/8/8/R3K2R w KQkq - 0 1');
    const openMoves = ChessEngine.getLegalMoves(open);
    const kCastle = findMove(openMoves, 7, 4, 7, 6);
    const qCastle = findMove(openMoves, 7, 4, 7, 2);
    assert.ok(kCastle && kCastle.isCastle === 'K');
    assert.ok(qCastle && qCastle.isCastle === 'Q');

    const afterK = ChessEngine.applyMove(open, kCastle);
    assert.equal(afterK.board[7][6], 'K');
    assert.equal(afterK.board[7][5], 'R');
    assert.equal(afterK.board[7][4], null);
    assert.equal(afterK.board[7][7], null);

    const afterQ = ChessEngine.applyMove(open, qCastle);
    assert.equal(afterQ.board[7][2], 'K');
    assert.equal(afterQ.board[7][3], 'R');
    assert.equal(afterQ.board[7][4], null);
    assert.equal(afterQ.board[7][0], null);

    // Blocked kingside (bishop on f1) and queenside (knight on b1)
    const blocked = ChessEngine.fromFen('r3k2r/8/8/8/8/8/8/RN2KB1R w KQkq - 0 1');
    const blockedMoves = ChessEngine.getLegalMoves(blocked);
    assert.equal(findMove(blockedMoves, 7, 4, 7, 6), undefined);
    assert.equal(findMove(blockedMoves, 7, 4, 7, 2), undefined);

    // King in check cannot castle
    const inCheck = ChessEngine.fromFen('4r2k/8/8/8/8/8/8/R3K2R w KQ - 0 1');
    const checkMoves = ChessEngine.getLegalMoves(inCheck);
    assert.equal(findMove(checkMoves, 7, 4, 7, 6), undefined);
    assert.equal(findMove(checkMoves, 7, 4, 7, 2), undefined);

    // Passing through attacked square (f1 attacked by rook on f8)
    const passThrough = ChessEngine.fromFen('5r1k/8/8/8/8/8/8/R3K2R w KQ - 0 1');
    const passMoves = ChessEngine.getLegalMoves(passThrough);
    assert.equal(findMove(passMoves, 7, 4, 7, 6), undefined);
    assert.ok(findMove(passMoves, 7, 4, 7, 2));
  });

  it('handles en passant capture and rejects horizontally pinned en passant', () => {
    let s = ChessEngine.createInitialState();
    s = playChessSanSimple(s, [
      ['e2', 'e4'],
      ['a7', 'a6'],
      ['e4', 'e5'],
      ['d7', 'd5'],
    ]);
    const epMoves = ChessEngine.getLegalMoves(s);
    const ep = findMove(epMoves, 3, 4, 2, 3); // e5xd6
    assert.ok(ep && ep.isEnPassant);
    const afterEp = ChessEngine.applyMove(s, ep);
    assert.equal(afterEp.board[2][3], 'P');
    assert.equal(afterEp.board[3][3], null);
    assert.equal(afterEp.board[3][4], null);

    // Horizontal pin: White King on a5, White Pawn on e5, Black Pawn on d5 (just moved d7-d5), Black Rook on h5
    const pinnedEp = ChessEngine.fromFen('7k/8/8/K2pP2r/8/8/8/8 w - d6 0 1');
    const pinnedMoves = ChessEngine.getLegalMoves(pinnedEp);
    assert.equal(findMove(pinnedMoves, 3, 4, 2, 3), undefined);
  });

  it('handles 4-way pawn promotion', () => {
    const s = ChessEngine.fromFen('4k3/P7/8/8/8/8/8/4K3 w - - 0 1');
    const moves = ChessEngine.getLegalMoves(s);
    for (const promo of ['q', 'r', 'b', 'n']) {
      const mv = findMove(moves, 1, 0, 0, 0, promo);
      assert.ok(mv, `Missing promotion move to ${promo}`);
      const next = ChessEngine.applyMove(s, mv);
      assert.equal(next.board[0][0], promo.toUpperCase());
    }
  });

  it('detects checkmate in Fools Mate and Scholars Mate', () => {
    const fools = playChessSanSimple(ChessEngine.createInitialState(), [
      ['f2', 'f3'],
      ['e7', 'e5'],
      ['g2', 'g4'],
      ['d8', 'h4'],
    ]);
    const foolsStatus = ChessEngine.getStatus(fools);
    assert.equal(foolsStatus.over, true);
    assert.equal(foolsStatus.status, 'checkmate');
    assert.equal(foolsStatus.winner, 'b');

    const scholars = playChessSanSimple(ChessEngine.createInitialState(), [
      ['e2', 'e4'],
      ['e7', 'e5'],
      ['f1', 'c4'],
      ['b8', 'c6'],
      ['d1', 'h5'],
      ['g8', 'f6'],
      ['h5', 'f7'],
    ]);
    const scholarsStatus = ChessEngine.getStatus(scholars);
    assert.equal(scholarsStatus.over, true);
    assert.equal(scholarsStatus.status, 'checkmate');
    assert.equal(scholarsStatus.winner, 'w');
  });

  it('detects stalemate and insufficient material draws', () => {
    const stalemate = ChessEngine.fromFen('7k/5Q2/6K1/8/8/8/8/8 b - - 0 1');
    const st = ChessEngine.getStatus(stalemate);
    assert.equal(st.over, true);
    assert.equal(st.status, 'stalemate');
    assert.equal(st.winner, null);

    const kvk = ChessEngine.fromFen('4k3/8/8/8/8/8/8/4K3 w - - 0 1');
    assert.equal(ChessEngine.isInsufficientMaterial(kvk), true);
    assert.equal(ChessEngine.getStatus(kvk).status, 'draw');

    const kbn = ChessEngine.fromFen('4k3/8/8/8/8/8/2B5/4K3 w - - 0 1');
    assert.equal(ChessEngine.isInsufficientMaterial(kbn), true);

    const kOppositeBishops = ChessEngine.fromFen('4k3/8/3b4/8/8/8/2B5/4K3 w - - 0 1');
    // d6 (dark) and c2 (light) => opposite-color bishops, checkmate is technically possible
    assert.equal(ChessEngine.isInsufficientMaterial(kOppositeBishops), false);

    const kSameColorBishops = ChessEngine.fromFen('4k3/8/3b4/8/8/8/3B4/4K3 w - - 0 1');
    // d6 (dark) and d2 (dark) => same-color bishops, insufficient material
    assert.equal(ChessEngine.isInsufficientMaterial(kSameColorBishops), true);
  });

  it('returns a legal move from AI across difficulties', () => {
    const s = ChessEngine.createInitialState();
    const legal = ChessEngine.getLegalMoves(s);
    for (const diff of ['easy', 'medium', 'hard']) {
      const mv = ChessEngine.getBestMove(s, diff);
      assert.ok(mv, `AI (${diff}) should return a move`);
      assert.ok(
        findMove(legal, mv.from.r, mv.from.c, mv.to.r, mv.to.c, mv.promotion ?? undefined),
        `AI (${diff}) move must be legal`
      );
    }

    // Mate-in-1 sanity
    const m1 = ChessEngine.fromFen('6k1/5ppp/8/8/8/8/5PPP/4R1K1 w - - 0 1');
    const best = ChessEngine.getBestMove(m1, 'hard');
    const after = ChessEngine.applyMove(m1, best);
    assert.equal(ChessEngine.getStatus(after).status, 'checkmate');
  });
});

describe('XiangqiEngine', () => {
  it('has exactly 44 initial legal moves', () => {
    const s = XiangqiEngine.createInitialState();
    const moves = XiangqiEngine.getLegalMoves(s);
    assert.equal(moves.length, 44);
    assert.equal(XiangqiEngine.getStatus(s).status, 'playing');
    assert.equal(XiangqiEngine.isFlyingGeneral(s.board), false);
  });

  it('enforces cannon exact-1-screen capture and non-capture moves', () => {
    const s = XiangqiEngine.createInitialState();
    s.board = emptyBoard(10, 9);
    s.board[9][4] = 'K';
    s.board[0][3] = 'k';
    s.board[7][1] = 'C'; // Red cannon
    s.board[5][1] = 'S'; // 1 screen
    s.board[3][1] = 'r'; // Valid target behind 1 screen
    s.board[2][1] = 's'; // Behind 2 screens — illegal
    s.board[1][1] = 'h'; // Behind 3 screens — illegal

    const moves = XiangqiEngine.getLegalMoves(s, 'r').filter((m) => m.from.r === 7 && m.from.c === 1);
    assert.ok(findMove(moves, 7, 1, 3, 1), 'Cannon should capture across exactly 1 screen');
    assert.equal(findMove(moves, 7, 1, 5, 1), undefined, 'Cannon cannot capture the screen directly');
    assert.equal(findMove(moves, 7, 1, 2, 1), undefined, 'Cannon cannot capture across 2 screens');
    assert.equal(findMove(moves, 7, 1, 1, 1), undefined, 'Cannon cannot jump 2 screens to capture');
    assert.equal(findMove(moves, 7, 1, 4, 1), undefined, 'Cannon cannot move non-capture over screen');
    assert.ok(findMove(moves, 7, 1, 6, 1), 'Cannon can slide without jumping');
  });

  it('enforces horse leg-blocking', () => {
    const s = XiangqiEngine.createInitialState();
    s.board = emptyBoard(10, 9);
    s.board[9][4] = 'K';
    s.board[0][3] = 'k';
    s.board[5][4] = 'H';
    s.board[4][4] = 'S'; // blocks upward leg

    const moves = XiangqiEngine.getLegalMoves(s, 'r').filter((m) => m.from.r === 5 && m.from.c === 4);
    assert.equal(findMove(moves, 5, 4, 3, 3), undefined);
    assert.equal(findMove(moves, 5, 4, 3, 5), undefined);
    // Unblocked left/right/down moves still exist (6 total)
    assert.equal(moves.length, 6);
  });

  it('enforces elephant river boundary and eye-blocking', () => {
    const s = XiangqiEngine.createInitialState();
    s.board = emptyBoard(10, 9);
    s.board[9][4] = 'K';
    s.board[0][3] = 'k';
    s.board[5][4] = 'E'; // Right on river bank for Red (cannot cross to rows 0..4)
    s.board[6][3] = 'S'; // Blocks bottom-left eye

    const moves = XiangqiEngine.getLegalMoves(s, 'r').filter((m) => m.from.r === 5 && m.from.c === 4);
    assert.equal(findMove(moves, 5, 4, 3, 2), undefined, 'Elephant cannot cross river');
    assert.equal(findMove(moves, 5, 4, 3, 6), undefined, 'Elephant cannot cross river');
    assert.equal(findMove(moves, 5, 4, 7, 2), undefined, 'Elephant blocked by eye');
    assert.ok(findMove(moves, 5, 4, 7, 6), 'Unblocked backward elephant move allowed');
    assert.equal(moves.length, 1);
  });

  it('prevents flying-general exposure', () => {
    const s = XiangqiEngine.createInitialState();
    s.board = emptyBoard(10, 9);
    s.board[9][4] = 'K';
    s.board[0][4] = 'k';
    s.board[5][4] = 'R'; // Only piece separating the two generals

    const rookMoves = XiangqiEngine.getLegalMoves(s, 'r').filter((m) => m.from.r === 5 && m.from.c === 4);
    // Rook may only move vertically along file 4, never off file 4
    assert.ok(rookMoves.length > 0);
    assert.ok(rookMoves.every((m) => m.to.c === 4));

    const kingMoves = XiangqiEngine.getLegalMoves(s, 'r').filter((m) => m.from.r === 9 && m.from.c === 4);
    assert.ok(findMove(kingMoves, 9, 4, 9, 3));

    const exposed = XiangqiEngine.cloneState(s);
    exposed.board[5][4] = null;
    assert.equal(XiangqiEngine.isFlyingGeneral(exposed.board), true);
  });

  it('enforces stalemate-loses and checkmate rules in Xiangqi', () => {
    // Stalemate loses: Red to move, king on (9,4), no legal moves, NOT in check
    const stale = XiangqiEngine.createInitialState();
    stale.board = emptyBoard(10, 9);
    stale.turn = 'r';
    stale.board[9][4] = 'K';
    stale.board[0][3] = 'k';
    // Black rooks guard file 3, file 5, and rank 8
    stale.board[8][0] = 'r'; // Wait - this checks rank 8, not rank 9
    stale.board[1][3] = 'r';
    stale.board[1][5] = 'r';
    // Verify king on (9,4) can move to (8,4) unless rank 8 is covered
    // Place rook at (8,0) -> covers (8,4) without checking (9,4)!
    assert.equal(XiangqiEngine.isInCheck(stale, 'r'), false);
    assert.equal(XiangqiEngine.getLegalMoves(stale, 'r').length, 0);
    const staleStatus = XiangqiEngine.getStatus(stale);
    assert.equal(staleStatus.over, true);
    assert.equal(staleStatus.winner, 'b');

    // Checkmate: Black rook checks (9,4) on file 4 as well
    const mate = XiangqiEngine.cloneState(stale);
    mate.board[2][4] = 'r';
    assert.equal(XiangqiEngine.isInCheck(mate, 'r'), true);
    const mateStatus = XiangqiEngine.getStatus(mate);
    assert.equal(mateStatus.over, true);
    assert.equal(mateStatus.status, 'checkmate');
    assert.equal(mateStatus.winner, 'b');
  });

  it('returns a legal move from AI', () => {
    const s = XiangqiEngine.createInitialState();
    const legal = XiangqiEngine.getLegalMoves(s);
    for (const diff of ['easy', 'medium', 'hard']) {
      const mv = XiangqiEngine.getBestMove(s, diff);
      assert.ok(mv, `Xiangqi AI (${diff}) should return a move`);
      assert.ok(findMove(legal, mv.from.r, mv.from.c, mv.to.r, mv.to.c), `Xiangqi AI (${diff}) move must be legal`);
    }
  });
});

describe('CaroEngine', () => {
  it('detects 5-in-a-row win horizontally, vertically, diagonally, and anti-diagonally', () => {
    // Horizontal
    let b = emptyBoard(15, 15);
    for (let i = 0; i < 5; i++) b[7][4 + i] = 'X';
    let res = CaroEngine.checkWinner(b, 7, 8, true);
    assert.equal(res.winner, 'X');
    assert.equal(res.winLine.length, 5);

    // Vertical
    b = emptyBoard(15, 15);
    for (let i = 0; i < 5; i++) b[3 + i][7] = 'O';
    res = CaroEngine.checkWinner(b, 5, 7, true);
    assert.equal(res.winner, 'O');
    assert.equal(res.winLine.length, 5);

    // Diagonal down-right
    b = emptyBoard(15, 15);
    for (let i = 0; i < 5; i++) b[2 + i][2 + i] = 'X';
    res = CaroEngine.checkWinner(b, 4, 4, true);
    assert.equal(res.winner, 'X');

    // Anti-diagonal down-left
    b = emptyBoard(15, 15);
    for (let i = 0; i < 5; i++) b[2 + i][10 - i] = 'O';
    res = CaroEngine.checkWinner(b, 6, 6, true);
    assert.equal(res.winner, 'O');
  });

  it('enforces 2-end-block rule and allows win when open on one end or board edge', () => {
    // Blocked on both ends -> NOT a win when blockTwoEnds=true
    const blocked = emptyBoard(15, 15);
    blocked[7][3] = 'O';
    for (let i = 0; i < 5; i++) blocked[7][4 + i] = 'X';
    blocked[7][9] = 'O';
    assert.equal(CaroEngine.checkWinner(blocked, 7, 6, true), null);
    // Same line IS a win when blockTwoEnds=false
    assert.equal(CaroEngine.checkWinner(blocked, 7, 6, false).winner, 'X');

    // Blocked on one end only -> WIN
    const oneOpen = emptyBoard(15, 15);
    oneOpen[7][3] = 'O';
    for (let i = 0; i < 5; i++) oneOpen[7][4 + i] = 'X';
    assert.equal(CaroEngine.checkWinner(oneOpen, 7, 6, true).winner, 'X');

    // Edge-adjacent line blocked only on inside -> WIN (board edge counts as open)
    const edge = emptyBoard(15, 15);
    for (let i = 0; i < 5; i++) edge[7][i] = 'X';
    edge[7][5] = 'O';
    assert.equal(CaroEngine.checkWinner(edge, 7, 2, true).winner, 'X');
  });

  it('detects draw on a full 15x15 board without 5-in-a-row', () => {
    let s = CaroEngine.createInitialState({ blockTwoEnds: false });
    // Construct a draw pattern (alternate pairs across rows shifted to avoid 5 in any direction)
    const board = emptyBoard(15, 15);
    for (let r = 0; r < 15; r++) {
      for (let c = 0; c < 15; c++) {
        // Checker-pair bands: no 5 consecutive horizontally, vertically, or diagonally
        const shift = (r % 4 < 2) ? 0 : 1;
        board[r][c] = ((Math.floor((c + shift) / 2) + r) % 2 === 0) ? 'X' : 'O';
      }
    }
    // Verify full board has no 5-in-a-row winner (checkWinner returns 'draw' when full & no winner)
    const checkAll = CaroEngine.checkWinner(board, undefined, undefined, false);
    assert.equal(checkAll.winner, 'draw', 'Draw fixture should have no 5-in-a-row winner');
    const lastVal = board[14][14];
    board[14][14] = null;
    s = {
      ...s,
      board,
      turn: lastVal,
      moveCount: 224,
      moves: [],
      winner: null,
      winLine: null,
    };
    const finalState = CaroEngine.applyMove(s, 14, 14);
    assert.equal(finalState.moveCount, 225);
    assert.equal(finalState.winner, 'draw');
  });

  it('AI immediately wins and immediately blocks opponent open-4', () => {
    // Immediate winning move for X
    let s = CaroEngine.createInitialState({ blockTwoEnds: true });
    s.turn = 'X';
    for (let i = 0; i < 4; i++) s.board[7][5 + i] = 'X';
    s.moveCount = 4;
    const winMove = CaroEngine.getBestMove(s, 'hard');
    assert.ok(winMove);
    const afterWin = CaroEngine.applyMove(s, winMove.r, winMove.c);
    assert.equal(afterWin.winner, 'X');

    // Immediate block against opponent's open-4
    let sb = CaroEngine.createInitialState({ blockTwoEnds: true });
    sb.turn = 'O';
    for (let i = 0; i < 4; i++) sb.board[7][5 + i] = 'X';
    sb.board[6][5] = 'O';
    sb.board[6][6] = 'O';
    sb.board[6][7] = 'O';
    sb.moveCount = 7;
    const blockMove = CaroEngine.getBestMove(sb, 'hard');
    assert.ok(blockMove);
    assert.ok(
      blockMove.r === 7 && (blockMove.c === 4 || blockMove.c === 9),
      `Expected O to block open-4 at (7,4) or (7,9), got (${blockMove.r},${blockMove.c})`
    );
  });
});

describe('ReversiEngine', () => {
  it('starts with 4 legal moves and standard center pieces', () => {
    const s = ReversiEngine.createInitialState();
    assert.equal(s.turn, 'B');
    const legal = ReversiEngine.getLegalMoves(s.board, 'B');
    assert.equal(legal.length, 4);
    const coords = legal.map((m) => `${m.r},${m.c}`).sort();
    assert.deepEqual(coords, ['2,3', '3,2', '4,5', '5,4']);
    assert.deepEqual(ReversiEngine.getScores(s.board), { B: 2, W: 2, empty: 60 });
  });

  it('computes exact multi-direction flip counts', () => {
    const board = emptyBoard(8, 8);
    // Placing B at (3,3) should flip W in 3 directions:
    // right: (3,4) W, (3,5) B
    // down: (4,3) W, (5,3) B
    // diag down-right: (4,4) W, (5,5) W, (6,6) B
    board[3][4] = 'W';
    board[3][5] = 'B';
    board[4][3] = 'W';
    board[5][3] = 'B';
    board[4][4] = 'W';
    board[5][5] = 'W';
    board[6][6] = 'B';
    const flips = ReversiEngine.getFlips(board, 3, 3, 'B');
    assert.equal(flips.length, 4);
    const flipSet = new Set(flips.map((f) => `${f.r},${f.c}`));
    for (const c of ['3,4', '4,3', '4,4', '5,5']) {
      assert.ok(flipSet.has(c), `Expected flip at ${c}`);
    }
  });

  it('detects forced pass and endgame winner calculation', () => {
    // Black plays (0,2), flipping (0,1) W -> B, leaving W with 0 moves while B still has (0,4)?
    // Craft minimal forced-pass board:
    const board = emptyBoard(8, 8);
    board[0][0] = 'B';
    board[0][1] = 'W';
    board[0][2] = 'W';
    board[1][0] = 'W';
    board[2][0] = 'B';
    // B moves to (0,3) flipping (0,1),(0,2). W still has (1,0) adjacent to (2,0)B and (0,0)B; no legal move for W.
    // B still has? Add (1,2)W and (2,2)B so B can flip (1,2) from (0,2)? No, put (3,0)W (4,0)B so B doesn't have move unless...
    board[2][1] = 'W';
    board[2][2] = 'B';
    // Actually easiest: full row except (0,7) and (0,6) where B plays (0,3) flipping W, leaving B with move and W with none
    const fp = emptyBoard(8, 8);
    fp[0][0] = 'B';
    fp[0][1] = 'W';
    fp[0][2] = null; // B plays here -> row 0 becomes B,B,B
    fp[1][1] = 'B';
    fp[2][1] = 'W';
    fp[3][1] = 'B';
    // After B plays (0,2): W has (2,1) surrounded vertically by B(1,1) and B(3,1) -> no legal move for W.
    // Place (0,3) = 'W' ... wait W needs 0 legal moves while B has >=1 legal move!
    // Use board:
    const p = emptyBoard(8, 8);
    p[0][0] = 'W';
    p[0][1] = 'B';
    p[0][2] = 'B';
    p[0][3] = null; // W has move at (0,3)? No, we want B to move leaving W no move and B has move.
    // Fill rows 0-6 with B, put 1 W at (0,0), (1,0)W? No:
    // After B plays (0,2):
    //   row 0: . B B . . . . .
    //   row 1: . . . . . . . .
    //   If row 0 has: (0,0)B (0,1)W (0,2)empty (0,3)W (0,4)empty -> B plays (0,2) flipping (0,1); row0 is B,B,B,W,.
    //   Then W has (0,4)? No! W has no B to bracket... oh W would bracket (0,3)W? No W can bracket B if W on (0,0), not B.
    //   Row 0: (0,0)B (0,1)B (0,2)B (0,3)W (0,4)empty => B CAN play (0,4) flipping (0,3)W!
    //   Can W play anywhere? Only (0,3)W exists for W, adjacent to (0,2)B,(0,1)B,(0,0)B — no empty square past B!
    const passState = {
      ...ReversiEngine.createInitialState(),
      board: emptyBoard(8, 8),
      turn: 'B',
    };
    passState.board[0][0] = 'B';
    passState.board[0][1] = 'W';
    passState.board[0][3] = 'W';
    // Verify B plays (0,2) flipping (0,1)
    assert.equal(ReversiEngine.getFlips(passState.board, 0, 2, 'B').length, 1);
    const afterPassMove = ReversiEngine.applyMove(passState, 0, 2);
    assert.equal(afterPassMove.passed, true);
    assert.equal(afterPassMove.passedColor, 'W');
    assert.equal(afterPassMove.turn, 'B');
    assert.equal(afterPassMove.winner, null);

    // Next move by B at (0,4) wipes out last W -> immediate game over, B wins
    const afterEnd = ReversiEngine.applyMove(afterPassMove, 0, 4);
    assert.equal(afterEnd.winner, 'B');
    assert.equal(afterEnd.scores.W, 0);
    assert.equal(afterEnd.scores.B, 5);
  });

  it('returns a legal move from AI across difficulties', () => {
    const s = ReversiEngine.createInitialState();
    const legal = ReversiEngine.getLegalMoves(s.board, s.turn);
    for (const diff of ['easy', 'medium', 'hard']) {
      const mv = ReversiEngine.getBestMove(s, diff);
      assert.ok(mv, `Reversi AI (${diff}) should return a move`);
      assert.ok(legal.some((m) => m.r === mv.r && m.c === mv.c), `Reversi AI (${diff}) move must be legal`);
    }
  });
});

describe('CheckersEngine', () => {
  it('supports diagonal movement and enforces mandatory jump', () => {
    const s = CheckersEngine.createInitialState();
    const initMoves = CheckersEngine.getLegalMoves(s);
    assert.equal(initMoves.length, 7);
    assert.ok(initMoves.every((m) => m.capture === null && m.to.r === m.from.r - 1));

    // Mandatory jump: Red at (4,3) can jump White at (3,4) -> (2,5); other Red piece at (5,0) cannot move
    const jumpState = CheckersEngine.createInitialState();
    jumpState.board = emptyBoard(8, 8);
    jumpState.turn = 'r';
    jumpState.board[4][3] = 'r';
    jumpState.board[3][4] = 'w';
    jumpState.board[5][0] = 'r';
    const jMoves = CheckersEngine.getLegalMoves(jumpState);
    assert.equal(jMoves.length, 1);
    assert.equal(jMoves[0].from.r, 4);
    assert.equal(jMoves[0].from.c, 3);
    assert.equal(jMoves[0].to.r, 2);
    assert.equal(jMoves[0].to.c, 5);
    assert.ok(jMoves[0].capture);
  });

  it('locks multi-jump chain via forcedPiece', () => {
    const s = CheckersEngine.createInitialState();
    s.board = emptyBoard(8, 8);
    s.turn = 'r';
    s.board[6][1] = 'r';
    s.board[5][2] = 'w';
    s.board[3][4] = 'w';
    s.board[6][5] = 'r'; // bystander piece

    const first = CheckersEngine.getLegalMoves(s);
    assert.equal(first.length, 1);
    const after1 = CheckersEngine.applyMove(s, first[0]);
    assert.equal(after1.turn, 'r', 'Turn must stay with Red during multi-jump');
    assert.deepEqual(after1.forcedPiece, { r: 4, c: 3 });

    const second = CheckersEngine.getLegalMoves(after1);
    assert.equal(second.length, 1);
    assert.equal(second[0].to.r, 2);
    assert.equal(second[0].to.c, 5);

    const after2 = CheckersEngine.applyMove(after1, second[0]);
    assert.equal(after2.forcedPiece, null);
    assert.equal(after2.turn, 'w');
    assert.equal(CheckersEngine.countPieces(after2).w, 0);
    assert.equal(CheckersEngine.getStatus(after2).winner, 'r');
  });

  it('stops multi-jump chain immediately upon king promotion (English Draughts)', () => {
    const s = CheckersEngine.createInitialState();
    s.board = emptyBoard(8, 8);
    s.turn = 'r';
    s.board[2][1] = 'r';
    s.board[1][2] = 'w';
    s.board[1][4] = 'w'; // Would be capturable backward by a king, MUST NOT continue chain

    const moves = CheckersEngine.getLegalMoves(s);
    assert.equal(moves.length, 1);
    const afterPromo = CheckersEngine.applyMove(s, moves[0]);
    assert.equal(afterPromo.board[0][3], 'R');
    assert.equal(afterPromo.forcedPiece, null);
    assert.equal(afterPromo.turn, 'w', 'Promotion must end turn immediately');
  });

  it('detects quiet-move draw and returns legal AI moves', () => {
    const drawState = CheckersEngine.createInitialState();
    drawState.board = emptyBoard(8, 8);
    drawState.board[0][1] = 'R';
    drawState.board[7][6] = 'W';
    drawState.halfMoveClock = CheckersEngine.QUIET_HALF_MOVE_LIMIT;
    const ds = CheckersEngine.getStatus(drawState);
    assert.equal(ds.status, 'draw');
    assert.equal(ds.winner, null);

    const s = CheckersEngine.createInitialState();
    const legal = CheckersEngine.getLegalMoves(s);
    for (const diff of ['easy', 'medium', 'hard']) {
      const mv = CheckersEngine.getBestMove(s, diff);
      assert.ok(mv, `Checkers AI (${diff}) should return a move`);
      assert.ok(findMove(legal, mv.from.r, mv.from.c, mv.to.r, mv.to.c));
    }
  });
});

describe('LudoEngine', () => {
  it('maps 2/3/4 player seats and clamps humanCount <= playerCount', () => {
    const s2 = LudoEngine.createInitialState({ playerCount: 2, humanCount: 4, easyDeploy: false });
    assert.deepEqual(s2.activeSeats, [0, 2]);
    assert.equal(s2.config.humanCount, 2);
    assert.deepEqual(s2.humanSeats, [0, 2]);

    const s3 = LudoEngine.createInitialState({ playerCount: 3, humanCount: 2, easyDeploy: true });
    assert.deepEqual(s3.activeSeats, [0, 1, 2]);
    assert.equal(s3.config.humanCount, 2);
    assert.deepEqual(s3.humanSeats, [0, 1]);

    const s4 = LudoEngine.createInitialState({ playerCount: 4, humanCount: 1, easyDeploy: false });
    assert.deepEqual(s4.activeSeats, [0, 1, 2, 3]);
    assert.deepEqual(s4.humanSeats, [0]);
  });

  it('has 52 unique track coordinates and respects deploy rules (6 only vs 1/6 easyDeploy)', () => {
    assert.equal(LudoEngine.TRACK_LEN, 52);
    assert.equal(LudoEngine.TRACK_COORDS.length, 52);
    const uniq = new Set(LudoEngine.TRACK_COORDS.map(({ r, c }) => `${r},${c}`));
    assert.equal(uniq.size, 52);

    const strict = LudoEngine.createInitialState({ playerCount: 4, humanCount: 1, easyDeploy: false });
    assert.equal(LudoEngine.getLegalMoves(strict, 1).length, 0);
    assert.equal(LudoEngine.getLegalMoves(strict, 5).length, 0);
    assert.equal(LudoEngine.getLegalMoves(strict, 6).length, 4);

    const easy = LudoEngine.createInitialState({ playerCount: 4, humanCount: 1, easyDeploy: true });
    assert.equal(LudoEngine.getLegalMoves(easy, 1).length, 4);
    assert.equal(LudoEngine.getLegalMoves(easy, 6).length, 4);
    assert.equal(LudoEngine.getLegalMoves(easy, 2).length, 0);
  });

  it('moves along track and kicks opponent horse back to stable', () => {
    let s = LudoEngine.createInitialState({ playerCount: 4, humanCount: 1, easyDeploy: false });
    // Deploy seat 0 horse 0 to track index 0
    const dep = LudoEngine.getLegalMoves(s, 6)[0];
    s = LudoEngine.applyMove(s, dep, 6);
    assert.equal(s.horses[0].state, 'track');
    assert.equal(s.horses[0].progress, 0);

    // Put seat 1 horse 4 on track index 4 (seat 1 start is 13, so progress 43 -> (13+43)%52 = 4)
    s.horses[4].state = 'track';
    s.horses[4].progress = 43;
    assert.equal(LudoEngine.getTrackIndex(1, 43), 4);

    const moves = LudoEngine.getLegalMoves(s, 4);
    const kick = moves.find((m) => m.horseId === 0);
    assert.ok(kick && kick.captureId === 4 && kick.captureSeat === 1);

    const afterKick = LudoEngine.applyMove(s, kick, 4);
    assert.equal(afterKick.horses[0].progress, 4);
    assert.equal(afterKick.horses[4].state, 'stable');
    assert.equal(afterKick.horses[4].progress, -1);
  });

  it('enforces finish staircase blocking, exact entry, and win condition', () => {
    let s = LudoEngine.createInitialState({ playerCount: 2, humanCount: 1, easyDeploy: false });
    // Seat 0 horses 0,1,2 already on top stairs 57,56,55; horse 3 at track progress 50
    s.horses[0].state = 'stair'; s.horses[0].progress = 57;
    s.horses[1].state = 'stair'; s.horses[1].progress = 56;
    s.horses[2].state = 'stair'; s.horses[2].progress = 55;
    s.horses[3].state = 'track'; s.horses[3].progress = 50;

    // Roll 6 would target 56 (occupied by own horse 1) -> blocked
    assert.equal(LudoEngine.getLegalMoves(s, 6).length, 0);
    // Roll 5 would target 55 (occupied by own horse 2) -> blocked
    assert.equal(LudoEngine.getLegalMoves(s, 5).length, 0);
    // Roll 4 targets 54 (empty stair!) -> legal and finishes 4th horse!
    const winMoves = LudoEngine.getLegalMoves(s, 4);
    assert.equal(winMoves.length, 1);
    const afterWin = LudoEngine.applyMove(s, winMoves[0], 4);
    assert.equal(afterWin.horses[3].progress, 54);
    assert.equal(LudoEngine.getSeatFinishedCount(afterWin, 0), 4);
    assert.equal(afterWin.winner, 0);
    assert.equal(afterWin.phase, 'over');

    // Exact stair move & overshoot check
    const s2 = LudoEngine.createInitialState({ playerCount: 2, humanCount: 1, easyDeploy: false });
    s2.horses[0].state = 'stair'; s2.horses[0].progress = 54;
    s2.horses[1].state = 'stair'; s2.horses[1].progress = 56;
    // Cannot jump own horse at 56 to reach 57
    assert.equal(LudoEngine.getLegalMoves(s2, 3).length, 0);
    // Cannot overshoot 57
    assert.equal(LudoEngine.getLegalMoves(s2, 4).length, 0);
    // Exact roll 1 moves 56 -> 57
    const exactMoves = LudoEngine.getLegalMoves(s2, 1);
    assert.ok(exactMoves.some((m) => m.horseId === 1 && m.to === 57));
  });

  it('caps consecutive bonus turns at MAX_BONUS_TURNS (3) and AI picks a legal move', () => {
    let s = LudoEngine.createInitialState({ playerCount: 4, humanCount: 1, easyDeploy: false });
    assert.equal(s.turnSeat, 0);
    assert.equal(LudoEngine.MAX_BONUS_TURNS, 3);

    // 1st bonus (6) -> stays seat 0, consecutiveBonus = 1
    s = LudoEngine.advanceTurn(s, 6, true);
    assert.equal(s.turnSeat, 0);
    assert.equal(s.consecutiveBonus, 1);

    // 2nd bonus -> stays seat 0, consecutiveBonus = 2
    s = LudoEngine.advanceTurn(s, 6, true);
    assert.equal(s.turnSeat, 0);
    assert.equal(s.consecutiveBonus, 2);

    // 3rd bonus -> stays seat 0, consecutiveBonus = 3
    s = LudoEngine.advanceTurn(s, 6, true);
    assert.equal(s.turnSeat, 0);
    assert.equal(s.consecutiveBonus, 3);

    // 4th bonus roll capped -> passes to seat 1, resets consecutiveBonus = 0
    s = LudoEngine.advanceTurn(s, 6, true);
    assert.equal(s.turnSeat, 1);
    assert.equal(s.consecutiveBonus, 0);

    // AI chooses a legal move
    const legal = LudoEngine.getLegalMoves(s, 6);
    const best = LudoEngine.getBestMove(s, 6);
    assert.ok(best);
    assert.ok(legal.some((m) => m.horseId === best.horseId && m.to === best.to));
  });
});

function countOAnQuanStones(state) {
  let dan = state.captured[0].dan + state.captured[1].dan;
  let quan = state.captured[0].quan + state.captured[1].quan;
  for (const p of state.pits) {
    dan += p.dan;
    quan += p.quan;
  }
  return { dan, quan };
}

function emptyOAnQuanPits() {
  return Array.from({ length: OAnQuanEngine.PIT_COUNT }, () => ({ dan: 0, quan: 0 }));
}

describe('OAnQuanEngine', () => {
  it('initializes with 50 dân, 2 quan, 10 legal moves, and respects quanValue option', () => {
    const s = OAnQuanEngine.createInitialState();
    assert.equal(s.pits.length, 12);
    assert.deepEqual(s.pits[0], { dan: 0, quan: 1 });
    assert.deepEqual(s.pits[6], { dan: 0, quan: 1 });
    for (const i of [...OAnQuanEngine.BOTTOM_PITS, ...OAnQuanEngine.TOP_PITS]) {
      assert.deepEqual(s.pits[i], { dan: 5, quan: 0 });
    }
    assert.deepEqual(countOAnQuanStones(s), { dan: 50, quan: 2 });
    assert.equal(s.turn, 0);
    assert.deepEqual(s.debt, [0, 0]);
    assert.equal(s.quanValue, 10);
    assert.equal(s.winner, null);
    assert.equal(OAnQuanEngine.getLegalMoves(s).length, 10);

    const s5 = OAnQuanEngine.createInitialState({ quanValue: 5 });
    assert.equal(s5.quanValue, 5);
  });

  it('sows stones with continuation pickup and captures after empty pit', () => {
    const s = OAnQuanEngine.createInitialState();
    // Pit 1 dir +1: drops into 2,3,4,5,6 -> continues from 7(5) -> drops into 8,9,10,11,0 -> pit 1 empty -> eats pit 2(6)
    const sim = OAnQuanEngine.simulateMove(s, 1, 1);
    assert.equal(sim.capturedDan, 6);
    assert.equal(sim.capturedQuan, 0);
    assert.ok(sim.steps.some((st) => st.type === 'pickup' && st.pit === 1));
    assert.ok(sim.steps.some((st) => st.type === 'continue' && st.pit === 7));
    assert.ok(sim.steps.some((st) => st.type === 'eat' && st.emptyPit === 1 && st.pit === 2));

    assert.equal(sim.nextState.pits[1].dan, 0);
    assert.equal(sim.nextState.pits[2].dan, 0);
    assert.equal(sim.nextState.pits[7].dan, 0);
    assert.equal(sim.nextState.pits[6].dan, 1);
    assert.equal(sim.nextState.pits[0].dan, 1);
    assert.equal(sim.nextState.captured[0].dan, 6);
    assert.equal(sim.nextState.turn, 1);
    assert.deepEqual(countOAnQuanStones(sim.nextState), { dan: 50, quan: 2 });
  });

  it('performs combo capture across consecutive empty-then-occupied pits including Quan', () => {
    const s = OAnQuanEngine.createInitialState();
    s.pits = emptyOAnQuanPits();
    s.pits[1] = { dan: 1, quan: 0 }; // drops into pit 2
    s.pits[3] = { dan: 0, quan: 0 }; // empty -> eat pit 4
    s.pits[4] = { dan: 3, quan: 0 };
    s.pits[5] = { dan: 0, quan: 0 }; // empty -> combo eat pit 6 (Quan!)
    s.pits[6] = { dan: 2, quan: 1 };
    s.pits[0] = { dan: 0, quan: 1 }; // keep other Quan intact so game stays active
    s.pits[9] = { dan: 4, quan: 0 }; // give player 1 stones (pit 8 stays empty so combo stops after Quan 6)

    const sim = OAnQuanEngine.simulateMove(s, 1, 1);
    assert.equal(sim.capturedDan, 5);
    assert.equal(sim.capturedQuan, 1);
    assert.equal(sim.nextState.pits[4].dan, 0);
    assert.equal(sim.nextState.pits[6].dan, 0);
    assert.equal(sim.nextState.pits[6].quan, 0);
    assert.equal(sim.nextState.captured[0].dan, 5);
    assert.equal(sim.nextState.captured[0].quan, 1);
    assert.equal(sim.nextState.winner, null);
    assert.equal(sim.steps.filter((st) => st.type === 'eat').length, 2);
  });

  it('stops sowing before Ô Quan and on double-empty without capturing', () => {
    // Stop before Quan (pit 6)
    const sQuan = OAnQuanEngine.createInitialState();
    sQuan.pits = emptyOAnQuanPits();
    sQuan.pits[0] = { dan: 0, quan: 1 };
    sQuan.pits[6] = { dan: 2, quan: 1 };
    sQuan.pits[4] = { dan: 1, quan: 0 }; // lands at pit 5, next is Quan pit 6 -> STOP
    sQuan.pits[7] = { dan: 3, quan: 0 };

    const simQ = OAnQuanEngine.simulateMove(sQuan, 4, 1);
    assert.equal(simQ.capturedDan, 0);
    assert.equal(simQ.capturedQuan, 0);
    assert.equal(simQ.nextState.pits[5].dan, 1);
    assert.deepEqual(simQ.nextState.pits[6], { dan: 2, quan: 1 });
    assert.ok(simQ.steps.some((st) => st.type === 'stop' && st.reason === 'quan' && st.pit === 6));

    // Stop on double empty (pits 3 and 4 empty)
    const sEmpty = OAnQuanEngine.createInitialState();
    sEmpty.pits = emptyOAnQuanPits();
    sEmpty.pits[0] = { dan: 0, quan: 1 };
    sEmpty.pits[6] = { dan: 0, quan: 1 };
    sEmpty.pits[1] = { dan: 1, quan: 0 }; // lands at 2, next 3 empty, 4 empty -> STOP
    sEmpty.pits[5] = { dan: 4, quan: 0 };
    sEmpty.pits[9] = { dan: 3, quan: 0 };

    const simE = OAnQuanEngine.simulateMove(sEmpty, 1, 1);
    assert.equal(simE.capturedDan, 0);
    assert.ok(simE.steps.some((st) => st.type === 'stop' && st.reason === 'double-empty'));
  });

  it('refills empty opponent side from own captured dân first, then borrows with debt', () => {
    // Case 1: opponent has enough own captured dân -> no debt
    const sOwn = OAnQuanEngine.createInitialState();
    sOwn.pits = emptyOAnQuanPits();
    sOwn.pits[0] = { dan: 0, quan: 1 };
    sOwn.pits[6] = { dan: 0, quan: 1 };
    sOwn.pits[1] = { dan: 1, quan: 0 };
    sOwn.captured[1] = { dan: 7, quan: 0 };
    const simOwn = OAnQuanEngine.simulateMove(sOwn, 1, 1);
    assert.ok(simOwn.refilled);
    assert.equal(simOwn.refilled.player, 1);
    assert.equal(simOwn.refilled.fromOwn, 5);
    assert.equal(simOwn.refilled.borrowed, 0);
    assert.equal(simOwn.nextState.captured[1].dan, 2);
    assert.equal(simOwn.nextState.debt[1], 0);
    for (const p of OAnQuanEngine.TOP_PITS) {
      assert.equal(simOwn.nextState.pits[p].dan, 1);
    }

    // Case 2: opponent has only 2 own dân -> borrows 3 from player 0 and records debt[1] = 3
    const sBorrow = OAnQuanEngine.createInitialState();
    sBorrow.pits = emptyOAnQuanPits();
    sBorrow.pits[0] = { dan: 0, quan: 1 };
    sBorrow.pits[6] = { dan: 0, quan: 1 };
    sBorrow.pits[1] = { dan: 1, quan: 0 };
    sBorrow.captured[0] = { dan: 6, quan: 0 };
    sBorrow.captured[1] = { dan: 2, quan: 0 };
    const simB = OAnQuanEngine.simulateMove(sBorrow, 1, 1);
    assert.ok(simB.refilled);
    assert.equal(simB.refilled.fromOwn, 2);
    assert.equal(simB.refilled.borrowed, 3);
    assert.equal(simB.nextState.captured[1].dan, 0);
    assert.equal(simB.nextState.captured[0].dan, 3);
    assert.equal(simB.nextState.debt[1], 3);
    assert.equal(simB.nextState.debt[0], 0);
  });

  it('ends when both Ô Quan are empty, sweeps remaining dân, and settles debt', () => {
    const s = OAnQuanEngine.createInitialState({ quanValue: 10 });
    s.pits = emptyOAnQuanPits();
    s.pits[0] = { dan: 0, quan: 0 }; // already empty
    s.pits[6] = { dan: 1, quan: 1 }; // last Quan, captured by player 0
    s.pits[3] = { dan: 1, quan: 0 }; // drops into 4, skips empty 5, eats Quan 6
    s.pits[2] = { dan: 4, quan: 0 }; // remaining bottom dân -> swept to player 0
    s.pits[9] = { dan: 7, quan: 0 }; // remaining top dân -> swept to player 1
    s.captured[0] = { dan: 5, quan: 1 };
    s.captured[1] = { dan: 8, quan: 0 };
    s.debt = [0, 3]; // player 1 owes player 0 three dân

    const after = OAnQuanEngine.applyMove(s, 3, 1);
    assert.ok(after.winner !== null);
    for (const p of after.pits) {
      assert.equal(p.dan, 0);
      assert.equal(p.quan, 0);
    }
    // Player 0: capDan = 5 + 1(from Quan 6) + 4(pit 2 sweep) + 1(pit 4 dropped stone sweep) = 11, capQuan = 2 (20 pts), debt = [0,3] => 11 + 20 + 3 = 34
    // Player 1: capDan = 8 + 7(sweep) = 15, capQuan = 0, debt = [0,3] => 15 - 3 = 12
    assert.deepEqual(OAnQuanEngine.getScores(after), [34, 12]);
    assert.equal(after.winner, 0);
  });

  it('returns a legal move from AI across difficulties', () => {
    const s = OAnQuanEngine.createInitialState();
    const legal = OAnQuanEngine.getLegalMoves(s);
    for (const diff of ['easy', 'medium', 'hard']) {
      const mv = OAnQuanEngine.getBestMove(s, diff);
      assert.ok(mv, `OAnQuan AI (${diff}) should return a move`);
      assert.ok(
        legal.some((m) => m.pit === mv.pit && m.dir === mv.dir),
        `OAnQuan AI (${diff}) move must be legal`
      );
    }
  });
});

describe('CoGanhEngine', () => {
  it('initializes with 8v8 setup and exact orthogonal/diagonal neighbor symmetry', () => {
    const s = CoGanhEngine.createInitialState();
    assert.equal(CoGanhEngine.SIZE, 5);
    assert.equal(s.turn, 'r');
    assert.equal(s.openRule, true);
    assert.equal(s.winner, null);
    assert.deepEqual(CoGanhEngine.countPieces(s.board), { r: 8, b: 8 });

    // Even-parity hub (2,2) has 8 neighbors; corner (0,0) has 3; odd-parity interior (1,2) has 4 orthogonal only
    const hub = CoGanhEngine.getNeighbors(2, 2);
    assert.equal(hub.length, 8);
    assert.equal(CoGanhEngine.getNeighbors(0, 0).length, 3);
    const odd = CoGanhEngine.getNeighbors(1, 2);
    assert.equal(odd.length, 4);
    assert.ok(odd.every((n) => Math.abs(n.r - 1) + Math.abs(n.c - 2) === 1));

    // Graph symmetry across all 25 intersections
    for (let r = 0; r < 5; r++) {
      for (let c = 0; c < 5; c++) {
        for (const n of CoGanhEngine.getNeighbors(r, c)) {
          const back = CoGanhEngine.getNeighbors(n.r, n.c);
          assert.ok(
            back.some((p) => p.r === r && p.c === c),
            `Neighbor edge (${r},${c}) <-> (${n.r},${n.c}) must be symmetric`
          );
        }
      }
    }
  });

  it('triggers Gánh flanking flips orthogonally and diagonally on hubs, but not diagonally on odd nodes', () => {
    // Orthogonal Gánh at (2,2)
    const sOrth = CoGanhEngine.createInitialState();
    sOrth.board = emptyBoard(5, 5);
    sOrth.board[3][2] = 'r';
    sOrth.board[2][1] = 'b';
    sOrth.board[2][3] = 'b';
    sOrth.board[0][0] = 'b'; // keep opponent alive after flip
    const afterOrth = CoGanhEngine.applyMove(sOrth, { fromR: 3, fromC: 2, toR: 2, toC: 2 });
    assert.equal(afterOrth.board[2][1], 'r');
    assert.equal(afterOrth.board[2][3], 'r');
    assert.equal(afterOrth.lastFlips.ganh.length, 2);

    // Diagonal Gánh at even-parity hub (2,2)
    const sDiag = CoGanhEngine.createInitialState();
    sDiag.board = emptyBoard(5, 5);
    sDiag.board[2][3] = 'r';
    sDiag.board[1][1] = 'b';
    sDiag.board[3][3] = 'b';
    sDiag.board[0][0] = 'b';
    const afterDiag = CoGanhEngine.applyMove(sDiag, { fromR: 2, fromC: 3, toR: 2, toC: 2 });
    assert.equal(afterDiag.board[1][1], 'r');
    assert.equal(afterDiag.board[3][3], 'r');
    assert.equal(afterDiag.lastFlips.ganh.length, 2);

    // Odd-parity node (1,2): diagonal neighbors are NOT connected -> MUST NOT Gánh diagonally
    const sOdd = CoGanhEngine.createInitialState();
    sOdd.board = emptyBoard(5, 5);
    sOdd.board[2][2] = 'r';
    sOdd.board[0][1] = 'b';
    sOdd.board[2][3] = 'b';
    const afterOdd = CoGanhEngine.applyMove(sOdd, { fromR: 2, fromC: 2, toR: 1, toC: 2 });
    assert.equal(afterOdd.board[0][1], 'b');
    assert.equal(afterOdd.board[2][3], 'b');
    assert.equal(afterOdd.lastFlips.ganh.length, 0);
  });

  it('triggers Vây (Chẹt) BFS surround flip for a connected opponent group', () => {
    // Connected pair of 'b' at (0,0) and (0,1):
    // N(0,0) = (0,1)b, (1,0)r, (1,1)r
    // N(0,1) = (0,0)b, (0,2)empty (last liberty!), (1,1)r
    const s = CoGanhEngine.createInitialState();
    s.board = emptyBoard(5, 5);
    s.board[0][0] = 'b';
    s.board[0][1] = 'b';
    s.board[1][0] = 'r';
    s.board[1][1] = 'r';
    s.board[0][3] = 'r'; // slides left to (0,2), plugging the last liberty
    s.board[4][4] = 'b'; // keep opponent alive

    const after = CoGanhEngine.applyMove(s, { fromR: 0, fromC: 3, toR: 0, toC: 2 });
    assert.equal(after.board[0][0], 'r');
    assert.equal(after.board[0][1], 'r');
    assert.equal(after.lastFlips.vay.length, 2);
  });

  it('enforces Luật Mở (forcedTarget) and respects openRule: false', () => {
    const s = CoGanhEngine.createInitialState({ openRule: true });
    s.board = emptyBoard(5, 5);
    s.board[2][1] = 'r';
    s.board[2][2] = 'r'; // slides down to (3,2), opening trap at (2,2) between (2,1)r and (2,3)r
    s.board[2][3] = 'r';
    s.board[1][2] = 'b'; // adjacent to opened square (2,2) -> MUST move into (2,2)
    s.board[4][4] = 'b'; // bystander piece that must NOT be allowed to move

    const after = CoGanhEngine.applyMove(s, { fromR: 2, fromC: 2, toR: 3, toC: 2 });
    assert.deepEqual(after.forcedTarget, { r: 2, c: 2 });
    const forcedMoves = CoGanhEngine.getLegalMoves(after);
    assert.ok(forcedMoves.length >= 1);
    assert.ok(forcedMoves.every((m) => m.toR === 2 && m.toC === 2));

    // When openRule is false, forcedTarget is never set
    const sNoOpen = CoGanhEngine.cloneState(s);
    sNoOpen.openRule = false;
    const afterNoOpen = CoGanhEngine.applyMove(sNoOpen, { fromR: 2, fromC: 2, toR: 3, toC: 2 });
    assert.equal(afterNoOpen.forcedTarget, null);
    assert.ok(CoGanhEngine.getLegalMoves(afterNoOpen).some((m) => m.fromR === 4 && m.fromC === 4));
  });

  it('detects win when opponent has 0 pieces, 80-move draw, and legal AI moves', () => {
    // Capture last 2 opponent pieces by Gánh -> immediate win
    const sWin = CoGanhEngine.createInitialState();
    sWin.board = emptyBoard(5, 5);
    sWin.board[3][2] = 'r';
    sWin.board[2][1] = 'b';
    sWin.board[2][3] = 'b';
    const afterWin = CoGanhEngine.applyMove(sWin, { fromR: 3, fromC: 2, toR: 2, toC: 2 });
    assert.equal(afterWin.winner, 'r');
    assert.equal(CoGanhEngine.getStatus(afterWin).over, true);
    assert.deepEqual(CoGanhEngine.countPieces(afterWin.board), { r: 3, b: 0 });

    // 80-move draw
    const sDraw = CoGanhEngine.createInitialState();
    sDraw.halfMoveClock = 80;
    const st = CoGanhEngine.getStatus(sDraw);
    assert.equal(st.over, true);
    assert.equal(st.winner, 'draw');
    assert.equal(st.drawReason, '80move');

    // AI legal move check across difficulties
    const init = CoGanhEngine.createInitialState();
    const legal = CoGanhEngine.getLegalMoves(init);
    for (const diff of ['easy', 'medium', 'hard']) {
      const mv = CoGanhEngine.getBestMove(init, diff);
      assert.ok(mv, `CoGanh AI (${diff}) should return a move`);
      assert.ok(
        legal.some(
          (m) => m.fromR === mv.fromR && m.fromC === mv.fromC && m.toR === mv.toR && m.toC === mv.toC
        ),
        `CoGanh AI (${diff}) move must be legal`
      );
    }
  });
});

function emptyCoHumBoard() {
  const board = {};
  for (const n of CoHumEngine.NODES) board[n.key] = null;
  return board;
}

describe('CoHumEngine', () => {
  it('has a symmetric 29-node graph with exact Hang Hùm connections and initial 1v15 setup', () => {
    assert.equal(CoHumEngine.NODES.length, 29);
    assert.equal(CoHumEngine.EDGES.length, 64);

    // Symmetry & no self-loops
    for (const n of CoHumEngine.NODES) {
      for (const nbKey of CoHumEngine.ADJ[n.key]) {
        assert.notEqual(nbKey, n.key);
        assert.ok(CoHumEngine.ADJ[nbKey].includes(n.key), `Edge ${n.key} <-> ${nbKey} must be symmetric`);
      }
    }

    // Hang Hùm connects into entrance (2,2)
    assert.equal(CoHumEngine.hasEdge('1,1', '2,2'), true);
    assert.equal(CoHumEngine.hasEdge('1,2', '2,2'), true);
    assert.equal(CoHumEngine.hasEdge('1,3', '2,2'), true);
    assert.equal(CoHumEngine.hasEdge('0,2', '1,2'), true);

    // Odd-parity main node (2,3) has no diagonal edges
    assert.equal(CoHumEngine.hasEdge('2,3', '3,4'), false);
    assert.equal(CoHumEngine.hasEdge('2,2', '3,3'), true);

    // Initial state: 1 Hùm at (1,2) + 15 Trâu on rows 4–6
    const s = CoHumEngine.createInitialState();
    assert.equal(s.turn, 'T');
    assert.equal(s.board['1,2'], 'T');
    const status = CoHumEngine.getStatus(s);
    assert.equal(status.buffaloes, 15);
    assert.equal(status.captured, 0);
    assert.equal(status.winner, null);
  });

  it('supports Hùm step, Trâu step, and collinear jump capture (including out of Hang Hùm)', () => {
    const s0 = CoHumEngine.createInitialState();
    // Hùm steps from (1,2) to (2,2)
    const s1 = CoHumEngine.applyMove(s0, { from: { r: 1, c: 2 }, to: { r: 2, c: 2 } });
    assert.ok(s1);
    assert.equal(s1.board['1,2'], null);
    assert.equal(s1.board['2,2'], 'T');
    assert.equal(s1.turn, 'B');
    assert.equal(s1.halfMoveClock, 1);

    // Trâu steps from (4,2) to (3,2)
    const s2 = CoHumEngine.applyMove(s1, { from: { r: 4, c: 2 }, to: { r: 3, c: 2 } });
    assert.ok(s2);
    assert.equal(s2.board['4,2'], null);
    assert.equal(s2.board['3,2'], 'B');
    assert.equal(s2.turn, 'T');
    assert.equal(s2.halfMoveClock, 2);

    // Cross-cave jump: Hùm at (1,2) jumps over Trâu at (2,2) into (3,2)
    const sc = CoHumEngine.createInitialState();
    sc.board = emptyCoHumBoard();
    sc.board['1,2'] = 'T';
    sc.board['2,2'] = 'B';
    // Add 6 more buffaloes far away so game doesn't end immediately
    for (const [r, c] of [[6, 0], [6, 1], [6, 2], [6, 3], [6, 4], [5, 0]]) {
      sc.board[CoHumEngine.nodeKey(r, c)] = 'B';
    }
    sc.halfMoveClock = 12;
    const afterJump = CoHumEngine.applyMove(sc, { from: { r: 1, c: 2 }, to: { r: 3, c: 2 } });
    assert.ok(afterJump);
    assert.equal(afterJump.board['2,2'], null);
    assert.equal(afterJump.board['3,2'], 'T');
    assert.equal(afterJump.capturedCount, 1);
    assert.equal(afterJump.halfMoveClock, 0);
  });

  it('supports multi-jump chain (chainNode) and early stop via finishChain', () => {
    const s = CoHumEngine.createInitialState();
    s.board = emptyCoHumBoard();
    s.board['2,2'] = 'T';
    s.board['3,2'] = 'B'; // 1st jump: (2,2) -> (4,2)
    s.board['4,3'] = 'B'; // 2nd jump: (4,2) -> (4,4)
    // Add 6 more buffaloes so neither jump ends game at <=5
    for (const [r, c] of [[6, 0], [6, 1], [6, 2], [6, 3], [6, 4], [5, 0]]) {
      s.board[CoHumEngine.nodeKey(r, c)] = 'B';
    }

    const after1 = CoHumEngine.applyMove(s, { from: { r: 2, c: 2 }, to: { r: 4, c: 2 } });
    assert.ok(after1);
    assert.equal(after1.turn, 'T');
    assert.deepEqual(after1.chainNode, { r: 4, c: 2 });
    const chainMoves = CoHumEngine.getLegalMoves(after1);
    assert.ok(chainMoves.length >= 1);
    assert.ok(chainMoves.every((m) => m.capture !== null));

    // Continue chain
    const after2 = CoHumEngine.applyMove(after1, { from: { r: 4, c: 2 }, to: { r: 4, c: 4 } });
    assert.ok(after2);
    assert.equal(after2.board['4,3'], null);
    assert.equal(after2.chainNode, null);
    assert.equal(after2.turn, 'B');
    assert.equal(after2.capturedCount, 2);

    // Early stop via finishChain
    const stopped = CoHumEngine.finishChain(after1);
    assert.ok(stopped);
    assert.equal(stopped.chainNode, null);
    assert.equal(stopped.turn, 'B');
    assert.equal(stopped.board['4,3'], 'B');
    assert.equal(CoHumEngine.finishChain(stopped), null);
  });

  it('detects Trâu win (trapped), Hùm win (<=5 Trâu), and 80 half-move draw', () => {
    // Trâu win when Hùm trapped at cave tip (0,2) with all neighbors and jump landings blocked
    const sTrap = CoHumEngine.createInitialState();
    sTrap.board = emptyCoHumBoard();
    sTrap.board['0,2'] = 'T';
    sTrap.board['1,1'] = 'B';
    sTrap.board['1,2'] = 'B';
    sTrap.board['1,3'] = 'B';
    sTrap.board['2,2'] = 'B'; // blocks (0,2) -> (2,2) jump
    sTrap.board['3,1'] = 'B';
    sTrap.board['3,2'] = 'B';
    sTrap.board['3,3'] = 'B';
    sTrap.board['4,4'] = 'B';
    sTrap.turn = 'B';
    // Move (4,4) -> (4,3) triggers computeWinner -> trapped!
    const afterTrap = CoHumEngine.applyMove(sTrap, { from: { r: 4, c: 4 }, to: { r: 4, c: 3 } });
    assert.ok(afterTrap);
    assert.equal(afterTrap.winner, 'B');
    assert.equal(afterTrap.winReason, 'trapped');

    // Hùm win when capturing drops Trâu to <= 5
    const sCap = CoHumEngine.createInitialState();
    sCap.board = emptyCoHumBoard();
    sCap.board['2,2'] = 'T';
    sCap.board['3,2'] = 'B'; // capture drops 6 -> 5!
    for (const [r, c] of [[6, 0], [6, 1], [6, 2], [6, 3], [6, 4]]) {
      sCap.board[CoHumEngine.nodeKey(r, c)] = 'B';
    }
    const afterCap = CoHumEngine.applyMove(sCap, { from: { r: 2, c: 2 }, to: { r: 4, c: 2 } });
    assert.ok(afterCap);
    assert.equal(afterCap.winner, 'T');
    assert.equal(afterCap.winReason, 'captured');

    // Draw at 80 half-moves without capture
    const sDraw = CoHumEngine.createInitialState();
    sDraw.halfMoveClock = CoHumEngine.DRAW_HALF_MOVES - 1;
    const afterDraw = CoHumEngine.applyMove(sDraw, { from: { r: 1, c: 2 }, to: { r: 2, c: 2 } });
    assert.ok(afterDraw);
    assert.equal(afterDraw.halfMoveClock, 80);
    assert.equal(afterDraw.winner, 'draw');
    assert.equal(afterDraw.winReason, 'draw');
  });

  it('returns legal AI moves for both Hùm (T) and Trâu (B)', () => {
    const sT = CoHumEngine.createInitialState();
    const legalT = CoHumEngine.getLegalMoves(sT);
    const sB = CoHumEngine.applyMove(sT, legalT[0]);
    const legalB = CoHumEngine.getLegalMoves(sB);

    for (const diff of ['easy', 'medium', 'hard']) {
      const mvT = CoHumEngine.getBestMove(sT, diff);
      assert.ok(mvT, `CoHum AI T (${diff}) should return a move`);
      assert.ok(
        legalT.some(
          (m) => m.from.r === mvT.from.r && m.from.c === mvT.from.c && m.to.r === mvT.to.r && m.to.c === mvT.to.c
        ),
        `CoHum AI T (${diff}) move must be legal`
      );

      const mvB = CoHumEngine.getBestMove(sB, diff);
      assert.ok(mvB, `CoHum AI B (${diff}) should return a move`);
      assert.ok(
        legalB.some(
          (m) => m.from.r === mvB.from.r && m.from.c === mvB.from.c && m.to.r === mvB.to.r && m.to.c === mvB.to.c
        ),
        `CoHum AI B (${diff}) move must be legal`
      );
    }
  });
});

describe('BauCuaEngine', () => {
  it('initializes with 1000 starting points in Solo and Party (2–4 players)', () => {
    const solo = BauCuaEngine.createInitialState({ mode: 'solo', rounds: '10' });
    assert.equal(solo.mode, 'solo');
    assert.equal(solo.playerCount, 1);
    assert.equal(solo.maxRounds, 10);
    assert.equal(solo.players[0].balance, 1000);

    const p2 = BauCuaEngine.createInitialState({ mode: 'party', playerCount: 1, rounds: '20' });
    assert.equal(p2.playerCount, 2); // clamped >= 2
    assert.equal(p2.maxRounds, 20);
    assert.ok(p2.players.every((p) => p.balance === 1000));

    const p4 = BauCuaEngine.createInitialState({ mode: 'party', playerCount: 8, rounds: 'free' });
    assert.equal(p4.playerCount, 4); // clamped <= 4
    assert.equal(p4.maxRounds, null);
    assert.ok(p4.players.every((p) => p.balance === 1000));
  });

  it('validates placeBet, refunds accurately on undoBet and clearBets', () => {
    let s = BauCuaEngine.createInitialState({ mode: 'party', playerCount: 2, rounds: '10' });
    // Invalid bets rejected
    assert.equal(BauCuaEngine.placeBet(s, 0, 'invalid', 10), null);
    assert.equal(BauCuaEngine.placeBet(s, 0, 'bau', 0), null);
    assert.equal(BauCuaEngine.placeBet(s, 0, 'bau', -50), null);
    assert.equal(BauCuaEngine.placeBet(s, 5, 'bau', 10), null);
    assert.equal(BauCuaEngine.placeBet(s, 0, 'bau', 1001), null);

    // Place valid bets for both players
    s = BauCuaEngine.placeBet(s, 0, 'bau', 100);
    s = BauCuaEngine.placeBet(s, 0, 'cua', 50);
    s = BauCuaEngine.placeBet(s, 1, 'tom', 200);
    assert.equal(s.players[0].balance, 850);
    assert.equal(BauCuaEngine.getTotalBet(s, 0), 150);
    assert.equal(s.players[1].balance, 800);
    assert.equal(BauCuaEngine.getTotalBet(s, 1), 200);

    // Undo player 0's last bet (50 on cua) without affecting player 1
    s = BauCuaEngine.undoBet(s, 0);
    assert.equal(s.players[0].balance, 900);
    assert.equal(s.bets[0].cua, 0);
    assert.equal(s.bets[0].bau, 100);
    assert.equal(s.players[1].balance, 800);

    // Clear player 1's bets
    s = BauCuaEngine.clearBets(s, 1);
    assert.equal(s.players[1].balance, 1000);
    assert.equal(BauCuaEngine.getTotalBet(s, 1), 0);
    assert.equal(BauCuaEngine.clearBets(s, 1), null);
  });

  it('computes exact payouts for 0, 1, 2, and 3 matching dice and supports deterministic rollDice', () => {
    const cases = [
      { dice: ['nai', 'ga', 'ca'], matches: 0, winnings: 0, net: -100, bal: 900 },
      { dice: ['bau', 'ga', 'ca'], matches: 1, winnings: 200, net: 100, bal: 1100 },
      { dice: ['bau', 'bau', 'ca'], matches: 2, winnings: 300, net: 200, bal: 1200 },
      { dice: ['bau', 'bau', 'bau'], matches: 3, winnings: 400, net: 300, bal: 1300 }
    ];
    for (const tc of cases) {
      let s = BauCuaEngine.createInitialState({ mode: 'solo', rounds: '10' });
      s = BauCuaEngine.placeBet(s, 0, 'bau', 100);
      const next = BauCuaEngine.resolveRound(s, tc.dice);
      assert.equal(next.lastRoundResult.counts.bau, tc.matches);
      assert.equal(next.lastRoundResult.perPlayer[0].winnings, tc.winnings);
      assert.equal(next.lastRoundResult.perPlayer[0].net, tc.net);
      assert.equal(next.players[0].balance, tc.bal);
      assert.equal(BauCuaEngine.getTotalBet(next, 0), 0);
    }

    // Deterministic rollDice check
    const seq = [0, 0.2, 0.99];
    let idx = 0;
    const rolled = BauCuaEngine.rollDice(() => seq[idx++]);
    assert.deepEqual(rolled, ['nai', 'bau', 'tom']);
  });

  it('progresses rounds, finishes at maxRounds, and allows topUpFree only in free mode', () => {
    // Finite solo 2-round completion
    let s = BauCuaEngine.createInitialState({ mode: 'solo', rounds: '2' });
    assert.equal(BauCuaEngine.topUpFree(s, 0), null); // disallowed in finite mode
    s = BauCuaEngine.placeBet(s, 0, 'nai', 100);
    s = BauCuaEngine.resolveRound(s, ['nai', 'ga', 'ca']);
    assert.equal(s.round, 1);
    assert.equal(s.gameOver, false);

    s = BauCuaEngine.placeBet(s, 0, 'cua', 50);
    s = BauCuaEngine.resolveRound(s, ['cua', 'cua', 'tom']);
    assert.equal(s.round, 2);
    assert.equal(s.gameOver, true);
    assert.equal(s.winner, 'win');
    assert.equal(s.players[0].balance, 1200);
    assert.equal(BauCuaEngine.placeBet(s, 0, 'bau', 10), null);

    // Party tie detection
    let p = BauCuaEngine.createInitialState({ mode: 'party', playerCount: 2, rounds: '1' });
    p = BauCuaEngine.resolveRound(p, ['nai', 'bau', 'ga']);
    assert.equal(p.gameOver, true);
    assert.equal(p.winner, 'draw');
    assert.deepEqual(p.winnerPlayers, [0, 1]);

    // Free mode topUpFree
    let f = BauCuaEngine.createInitialState({ mode: 'solo', rounds: 'free' });
    f = BauCuaEngine.placeBet(f, 0, 'nai', 1000);
    f = BauCuaEngine.resolveRound(f, ['bau', 'ga', 'ca']);
    assert.equal(f.gameOver, false);
    assert.equal(f.players[0].balance, 0);
    f = BauCuaEngine.topUpFree(f, 0);
    assert.equal(f.players[0].balance, BauCuaEngine.FREE_TOPUP_AMOUNT);
    f = BauCuaEngine.topUpFree(f, 0, 250);
    assert.equal(f.players[0].balance, 750);
  });
});

function makeSeededRng(seed = 123456789) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function resetAccountStorage() {
  const db = storage.readJson('accounts_db', {});
  if (db && typeof db === 'object') {
    for (const id of Object.keys(db)) {
      storage.removeRaw(`stats_${id}`);
      storage.removeRaw(`matches_${id}`);
    }
  }
  storage.removeRaw('accounts_db');
  storage.removeRaw('active_account_id');
  storage.removeRaw('guest_profile');
  storage.removeRaw('stats');
  storage.removeRaw('matches');
  storage.setScope('guest');
}

describe('account', () => {
  beforeEach(() => {
    resetAccountStorage();
  });

  it('registers a new account, rejects duplicate usernames case-insensitively, and isolates storage scope', () => {
    const guest = account.init();
    assert.equal(guest.isGuest, true);
    assert.equal(guest.displayName, 'Khách');
    assert.equal(storage.getScope(), 'guest');

    // Guest stat before registering with migrateGuest: false
    storage.recordResult('caro', 'win');
    assert.equal(storage.getStats('caro').wins, 1);

    // Invalid inputs rejected
    assert.equal(account.register({ username: 'a' }).ok, false);
    assert.equal(account.register({ username: 'guest' }).ok, false);
    assert.equal(account.register({ username: 'bad name!' }).ok, false);
    assert.equal(account.register({ username: 'ValidUser', pin: '12' }).ok, false);

    // Valid registration
    const reg = account.register({
      username: 'LanAnh',
      displayName: 'Lan Anh',
      pin: '1234',
      avatar: '🐉',
      migrateGuest: false
    });
    assert.equal(reg.ok, true);
    assert.equal(reg.user.isGuest, false);
    assert.equal(reg.user.username, 'LanAnh');
    assert.equal(reg.user.displayName, 'Lan Anh');
    assert.equal(reg.user.hasPin, true);
    assert.equal(storage.getScope(), reg.user.id);
    assert.ok(reg.newlyUnlocked.some((a) => a.id === 'account_keeper'));
    assert.equal(storage.getStats('caro').wins, 0);

    // Case-insensitive duplicate rejection
    assert.equal(account.register({ username: 'lananh', pin: '5678' }).ok, false);
    assert.equal(account.register({ username: 'LANANH', pin: '5678' }).ok, false);

    // Guest data remains intact when logging out
    const backToGuest = account.logout();
    assert.equal(backToGuest.isGuest, true);
    assert.equal(storage.getScope(), 'guest');
    assert.equal(storage.getStats('caro').wins, 1);

    // migrateGuest: true copies guest stats into the new account
    const migrated = account.register({ username: 'MinhQuan', migrateGuest: true });
    assert.equal(migrated.ok, true);
    assert.equal(storage.getStats('caro').wins, 1);
  });

  it('handles login success, wrong PIN rejection, unknown user rejection, and logout back to guest', () => {
    const reg = account.register({ username: 'KyThu01', pin: '2468', migrateGuest: false });
    assert.equal(reg.ok, true);
    const out = account.logout();
    assert.equal(out.isGuest, true);

    assert.equal(account.login({ username: 'KyThu01', pin: '9999' }).ok, false);
    assert.equal(account.login({ username: 'KyThu01', pin: '' }).ok, false);
    assert.equal(account.login({ username: 'NonExistent', pin: '2468' }).ok, false);

    const okLogin = account.login({ username: 'kythu01', pin: '2468' });
    assert.equal(okLogin.ok, true);
    assert.equal(okLogin.user.id, reg.user.id);
    assert.equal(storage.getScope(), reg.user.id);

    const outAgain = account.logout();
    assert.equal(outAgain.isGuest, true);
    assert.equal(storage.getScope(), 'guest');
    assert.equal(account.listAccounts().length, 1);
  });

  it('accumulates playtime and unlocks time_10m and time_60m achievements', () => {
    account.init();
    assert.deepEqual(account.addPlaytime('oanquan', 0), []);
    assert.deepEqual(account.addPlaytime('oanquan', -50), []);

    const before10 = account.addPlaytime('oanquan', 599);
    assert.equal(before10.some((a) => a.id === 'time_10m'), false);
    assert.equal(account.getActiveUser().totalPlaySec, 599);

    const at10 = account.addPlaytime('oanquan', 1);
    assert.equal(at10.some((a) => a.id === 'time_10m'), true);
    assert.equal(at10.some((a) => a.id === 'time_60m'), false);
    assert.equal(account.getActiveUser().totalPlaySec, 600);

    const at60 = account.addPlaytime('chess', 3000);
    assert.equal(at60.some((a) => a.id === 'time_60m'), true);
    const user = account.getActiveUser();
    assert.equal(user.totalPlaySec, 3600);
    assert.equal(user.perGamePlaySec.oanquan, 600);
    assert.equal(user.perGamePlaySec.chess, 3000);

    const progress = account.getAchievementProgress();
    assert.equal(progress.total, 14);
    assert.equal(progress.items.find((i) => i.id === 'time_10m').unlocked, true);
    assert.equal(progress.items.find((i) => i.id === 'time_60m').unlocked, true);
    assert.ok(progress.items.find((i) => i.id === 'detective_ace'));
    assert.ok(progress.items.find((i) => i.id === 'board_tycoon'));
  });

  it('records matches, tracks win streaks, skips double-counting playtime, and unlocks category achievements', () => {
    account.init();

    // Win 1 (folk) -> unlocks first_game & first_win
    storage.recordResult('oanquan', 'win');
    const m1 = account.recordMatch({
      gameId: 'oanquan',
      gameName: 'Ô Ăn Quan',
      category: 'folk',
      result: 'win',
      durationSec: 120,
      recordPlaytime: false
    });
    assert.ok(m1.newlyUnlocked.some((a) => a.id === 'first_game'));
    assert.ok(m1.newlyUnlocked.some((a) => a.id === 'first_win'));
    assert.equal(m1.user.totalPlaySec, 0, 'recordPlaytime: false must not add durationSec');
    assert.equal(m1.user.winStreak, 1);
    assert.equal(m1.user.bestStreak, 1);

    // Win 2 (folk)
    storage.recordResult('coganh', 'win');
    const m2 = account.recordMatch({
      gameId: 'coganh',
      gameName: 'Cờ Gánh',
      categories: ['folk', 'strategy'],
      result: 'win',
      durationSec: 90,
      recordPlaytime: true
    });
    assert.equal(m2.user.totalPlaySec, 90);
    assert.equal(m2.user.winStreak, 2);

    // Win 3 (folk) -> unlocks win_streak_3 and folk_master
    storage.recordResult('cohum', 'win');
    const m3 = account.recordMatch({
      gameId: 'cohum',
      gameName: 'Cờ Hùm',
      category: 'folk',
      result: 'win',
      durationSec: 60
    });
    assert.ok(m3.newlyUnlocked.some((a) => a.id === 'win_streak_3'));
    assert.ok(m3.newlyUnlocked.some((a) => a.id === 'folk_master'));
    assert.equal(m3.user.winStreak, 3);
    assert.equal(m3.user.bestStreak, 3);

    // PvP match does not reset winStreak; party category unlocks party_host
    const mPvp = account.recordMatch({
      gameId: 'werewolf',
      gameName: 'Ma Sói',
      category: 'party',
      result: 'pvp',
      durationSec: 180
    });
    assert.ok(mPvp.newlyUnlocked.some((a) => a.id === 'party_host'));
    assert.equal(mPvp.user.winStreak, 3);

    // Loss resets winStreak while preserving bestStreak
    storage.recordResult('chess', 'loss');
    const mLoss = account.recordMatch({
      gameId: 'chess',
      gameName: 'Cờ Vua',
      category: 'strategy',
      result: 'loss',
      durationSec: 45
    });
    assert.equal(mLoss.user.winStreak, 0);
    assert.equal(mLoss.user.bestStreak, 3);
    assert.equal(mLoss.user.history[0].gameId, 'chess');

    // Fresh account unlocks party_host via recordRoomHosted(), plus detective_ace & board_tycoon
    account.register({ username: 'RoomHost', characterId: 'detective', migrateGuest: false });
    assert.equal(account.getActiveUser().characterId, 'detective');
    assert.equal(account.updateProfile({ characterId: 'tea_master' }).characterId, 'tea_master');
    assert.equal(account.updateProfile({ characterId: 'invalid_persona' }).characterId, 'tea_master');

    const hosted = account.recordRoomHosted();
    assert.ok(hosted.some((a) => a.id === 'party_host'));

    const detWin = account.recordMatch({
      gameId: 'detective',
      gameName: 'Hồ Sơ Trinh Thám',
      category: 'mystery',
      result: 'win',
      durationSec: 120
    });
    assert.ok(detWin.newlyUnlocked.some((a) => a.id === 'detective_ace'));

    const tycoonWin = account.recordMatch({
      gameId: 'monopoly',
      gameName: 'Cờ Tỷ Phú',
      category: 'family',
      result: 'win',
      durationSec: 150
    });
    assert.ok(tycoonWin.newlyUnlocked.some((a) => a.id === 'board_tycoon'));
  });

  it('roundtrips UTF-8 profile codes and formats durations accurately', () => {
    const reg = account.register({
      username: 'HoàngLong',
      displayName: 'Nguyễn Hoàng Thảo',
      pin: '4321',
      avatar: '🪷',
      characterId: 'heroine',
      migrateGuest: false
    });
    assert.equal(reg.ok, true);
    assert.equal(reg.user.characterId, 'heroine');
    storage.recordResult('baucua', 'win');
    account.recordMatch({
      gameId: 'baucua',
      gameName: 'Bầu Cua',
      category: 'folk',
      result: 'win',
      durationSec: 125
    });

    const code = account.exportProfileCode();
    assert.equal(typeof code, 'string');
    assert.ok(code.length > 20);

    // Reset local DB completely and restore from code
    resetAccountStorage();
    assert.equal(account.listAccounts().length, 0);

    const restored = account.importProfileCode(code);
    assert.equal(restored.ok, true);
    assert.equal(restored.user.username, 'HoàngLong');
    assert.equal(restored.user.displayName, 'Nguyễn Hoàng Thảo');
    assert.equal(restored.user.avatar, '🪷');
    assert.equal(restored.user.characterId, 'heroine');
    assert.equal(restored.user.totalPlaySec, 125);
    assert.equal(restored.user.bestStreak, 1);
    assert.equal(storage.getStats('baucua').wins, 1);
    assert.ok(restored.user.unlockedAchievements.first_win);

    // Invalid backup codes rejected
    assert.equal(account.importProfileCode('').ok, false);
    assert.equal(account.importProfileCode('not-valid-base64!!!').ok, false);
    const foreign = Buffer.from(JSON.stringify({ app: 'other', account: {} }), 'utf8').toString('base64');
    assert.equal(account.importProfileCode(foreign).ok, false);

    // Duration formatting
    assert.equal(account.formatDuration(-5), '0 giây');
    assert.equal(account.formatDuration(0), '0 giây');
    assert.equal(account.formatDuration(45), '45 giây');
    assert.equal(account.formatDuration(60), '1 phút');
    assert.equal(account.formatDuration(599), '9 phút');
    assert.equal(account.formatDuration(3600), '1 giờ');
    assert.equal(account.formatDuration(3661), '1 giờ 1 phút');
  });
});

function makeWerewolfState(rolesMap, phase = 'night') {
  const players = Object.entries(rolesMap).map(([id, role], idx) => ({
    id,
    name: `P${idx + 1}`,
    avatar: String(idx + 1),
    role,
    alive: true
  }));
  return {
    ...WerewolfEngine.createInitialState({ players }),
    players,
    phase,
    round: 1,
    nightActions: {},
    votes: {},
    winner: null
  };
}

describe('WerewolfEngine', () => {
  it('assigns balanced roles across 4 to 12 players and honors optional role toggles', () => {
    const rng = makeSeededRng(42);
    for (let n = 4; n <= 12; n += 1) {
      const roles = WerewolfEngine.assignRoles(n, { hasWitch: true, hasHunter: true }, rng);
      assert.equal(roles.length, n);
      assert.ok(roles.every((r) => Boolean(WerewolfEngine.ROLES[r])));
      const count = (role) => roles.filter((r) => r === role).length;
      const expectedWolves = n <= 5 ? 1 : n <= 8 ? 2 : 3;
      assert.equal(count('wolf'), expectedWolves, `Unexpected wolf count for ${n} players`);
      assert.ok(count('wolf') < n - count('wolf'), `Wolves must be minority at start for ${n}`);
      assert.equal(count('seer'), 1);
      assert.equal(count('guard'), 1);
      assert.equal(count('witch'), 1);
      assert.equal(count('hunter'), n >= 5 ? 1 : 0);
    }

    const noExtras = WerewolfEngine.assignRoles(6, { hasWitch: false, hasHunter: false }, rng);
    assert.equal(noExtras.filter((r) => r === 'witch').length, 0);
    assert.equal(noExtras.filter((r) => r === 'hunter').length, 0);
    assert.equal(noExtras.filter((r) => r === 'villager').length, 2);
  });

  it('resolves wolf majority bite, guard block + repeat rejection, witch heal/poison ignoring guard, and seer inspection', () => {
    // 1. Wolf majority bite (2 wolves vote v1, 1 votes s1) + wolf-on-wolf rejected
    let s = makeWerewolfState({
      w1: 'wolf', w2: 'wolf', w3: 'wolf',
      s1: 'seer', g1: 'guard', wi1: 'witch',
      v1: 'villager', v2: 'villager', v3: 'villager'
    }, 'night');
    assert.equal(WerewolfEngine.submitNightAction(s, 'w1', { targetId: 'w2' }), null);
    s = WerewolfEngine.submitNightAction(s, 'w1', { targetId: 'v1' });
    s = WerewolfEngine.submitNightAction(s, 'w2', { targetId: 's1' });
    s = WerewolfEngine.submitNightAction(s, 'w3', { targetId: 'v1' });
    // Seer inspects wolf and cannot inspect self
    assert.equal(WerewolfEngine.submitNightAction(s, 's1', { targetId: 's1' }), null);
    s = WerewolfEngine.submitNightAction(s, 's1', { targetId: 'w1' });
    assert.deepEqual(s.seerResult, { targetId: 'w1', isWolf: true });
    const afterMaj = WerewolfEngine.resolveNight(s);
    assert.equal(afterMaj.phase, 'dawn');
    assert.equal(afterMaj.players.find((p) => p.id === 'v1').alive, false);
    assert.equal(afterMaj.players.find((p) => p.id === 's1').alive, true);
    assert.equal(afterMaj.seerResults.s1.length, 1);
    assert.equal(afterMaj.seerResults.s1[0].isWolf, true);

    // 2. Guard block + repeat target rejection on consecutive night
    let sg = makeWerewolfState({
      w1: 'wolf', s1: 'seer', g1: 'guard', wi1: 'witch', v1: 'villager'
    }, 'night');
    sg = WerewolfEngine.submitNightAction(sg, 'w1', { targetId: 'v1' });
    sg = WerewolfEngine.submitNightAction(sg, 'g1', { targetId: 'v1' });
    const afterGuard = WerewolfEngine.resolveNight(sg);
    assert.equal(afterGuard.players.find((p) => p.id === 'v1').alive, true);
    assert.equal(afterGuard.lastNightReport.savedByGuardOrWitch, true);
    assert.equal(afterGuard.lastGuardTarget, 'v1');
    // Move to night 2 and verify guard cannot repeat 'v1'
    const night2 = { ...afterGuard, phase: 'night', round: 2, nightActions: {} };
    assert.equal(WerewolfEngine.submitNightAction(night2, 'g1', { targetId: 'v1' }), null);
    assert.ok(WerewolfEngine.submitNightAction(night2, 'g1', { targetId: 's1' }));

    // 3. Witch one-time heal saves wolf target; spent heal rejected next night
    let sw = makeWerewolfState({
      w1: 'wolf', s1: 'seer', g1: 'guard', wi1: 'witch', v1: 'villager'
    }, 'night');
    sw = WerewolfEngine.submitNightAction(sw, 'w1', { targetId: 'v1' });
    sw = WerewolfEngine.submitNightAction(sw, 'wi1', { heal: true });
    const afterHeal = WerewolfEngine.resolveNight(sw);
    assert.equal(afterHeal.players.find((p) => p.id === 'v1').alive, true);
    assert.equal(afterHeal.witchHealUsed, true);
    const sw2 = { ...afterHeal, phase: 'night', round: 2, nightActions: {} };
    assert.equal(WerewolfEngine.submitNightAction(sw2, 'wi1', { heal: true }), null);

    // 4. Witch poison kills even if guarded; self-poison & reuse rejected
    let sp = makeWerewolfState({
      w1: 'wolf', s1: 'seer', g1: 'guard', wi1: 'witch', v1: 'villager'
    }, 'night');
    assert.equal(WerewolfEngine.submitNightAction(sp, 'wi1', { poisonTargetId: 'wi1' }), null);
    sp = WerewolfEngine.submitNightAction(sp, 'g1', { targetId: 'v1' });
    sp = WerewolfEngine.submitNightAction(sp, 'wi1', { poisonTargetId: 'v1' });
    const afterPoison = WerewolfEngine.resolveNight(sp);
    assert.equal(afterPoison.players.find((p) => p.id === 'v1').alive, false);
    assert.equal(afterPoison.witchPoisonUsed, true);
    const sp2 = { ...afterPoison, phase: 'night', round: 2, nightActions: {} };
    assert.equal(WerewolfEngine.submitNightAction(sp2, 'wi1', { poisonTargetId: 'w1' }), null);
  });

  it('handles day vote lynch, tie, skip, and rejects invalid votes', () => {
    const base = makeWerewolfState({
      w1: 'wolf', s1: 'seer', g1: 'guard', v1: 'villager', v2: 'villager'
    }, 'day_vote');
    assert.equal(WerewolfEngine.submitVote(base, 'v1', 'v1'), null);

    // Tie: no one lynched
    let tied = WerewolfEngine.submitVote(base, 'v1', 'w1');
    tied = WerewolfEngine.submitVote(tied, 'v2', 's1');
    const resTie = WerewolfEngine.resolveDayVote(tied);
    assert.equal(resTie.lastDayReport.tied, true);
    assert.equal(resTie.lastDayReport.lynchedId, null);
    assert.equal(resTie.phase, 'night');
    assert.equal(resTie.round, 2);
    assert.ok(resTie.players.every((p) => p.alive));

    // Skip: no one lynched
    let skip = WerewolfEngine.submitVote(base, 'v1', 'skip');
    skip = WerewolfEngine.submitVote(skip, 'v2', 'skip');
    skip = WerewolfEngine.submitVote(skip, 's1', 'w1');
    const resSkip = WerewolfEngine.resolveDayVote(skip);
    assert.equal(resSkip.lastDayReport.skipped, true);
    assert.equal(resSkip.lastDayReport.lynchedId, null);
    assert.equal(resSkip.phase, 'night');

    // Lynch last wolf -> villagers win immediately
    let lynch = WerewolfEngine.submitVote(base, 'v1', 'w1');
    lynch = WerewolfEngine.submitVote(lynch, 'v2', 'w1');
    lynch = WerewolfEngine.submitVote(lynch, 's1', 'v1');
    const resLynch = WerewolfEngine.resolveDayVote(lynch);
    assert.equal(resLynch.players.find((p) => p.id === 'w1').alive, false);
    assert.equal(resLynch.phase, 'ended');
    assert.equal(resLynch.winner, 'villagers');
  });

  it('triggers hunter revenge shot on both night death and day lynch', () => {
    // Night death -> hunter_shot -> day_discuss (or ended if wolf killed)
    let sn = makeWerewolfState({
      w1: 'wolf', h1: 'hunter', v1: 'villager', v2: 'villager', v3: 'villager'
    }, 'night');
    sn = WerewolfEngine.submitNightAction(sn, 'w1', { targetId: 'h1' });
    const waitNightShot = WerewolfEngine.resolveNight(sn);
    assert.equal(waitNightShot.phase, 'hunter_shot');
    assert.equal(waitNightShot.pendingHunterId, 'h1');
    assert.equal(waitNightShot.hunterNextPhase, 'day_discuss');
    assert.equal(WerewolfEngine.submitHunterShot(waitNightShot, 'v1', 'w1'), null);
    assert.equal(WerewolfEngine.submitHunterShot(waitNightShot, 'h1', 'h1'), null);

    const shotVillager = WerewolfEngine.submitHunterShot(waitNightShot, 'h1', 'v1');
    assert.equal(shotVillager.players.find((p) => p.id === 'v1').alive, false);
    assert.equal(shotVillager.phase, 'day_discuss');
    assert.equal(shotVillager.lastNightReport.hunterShot.targetId, 'v1');

    // Day lynch -> hunter_shot -> night (skip) or ended (shoot last wolf)
    let sd = makeWerewolfState({
      w1: 'wolf', h1: 'hunter', v1: 'villager', v2: 'villager'
    }, 'day_vote');
    sd = WerewolfEngine.submitVote(sd, 'w1', 'h1');
    sd = WerewolfEngine.submitVote(sd, 'v1', 'h1');
    const waitDayShot = WerewolfEngine.resolveDayVote(sd);
    assert.equal(waitDayShot.phase, 'hunter_shot');
    assert.equal(waitDayShot.hunterNextPhase, 'night');

    const skippedShot = WerewolfEngine.submitHunterShot(waitDayShot, 'h1', 'skip');
    assert.equal(skippedShot.phase, 'night');
    assert.equal(skippedShot.round, 2);

    const shotWolf = WerewolfEngine.submitHunterShot(waitDayShot, 'h1', 'w1');
    assert.equal(shotWolf.phase, 'ended');
    assert.equal(shotWolf.winner, 'villagers');
  });

  it('checks win conditions and isolates secret roles in getPlayerView', () => {
    // Wolves win when wolves >= others
    const parity = makeWerewolfState({ w1: 'wolf', v1: 'villager', v2: 'villager' }, 'night');
    parity.players.find((p) => p.id === 'v2').alive = false;
    assert.equal(WerewolfEngine.checkWinner(parity), 'wolves');

    // Secret role isolation at night
    let s = makeWerewolfState({
      w1: 'wolf', w2: 'wolf', s1: 'seer', g1: 'guard', wi1: 'witch', v1: 'villager'
    }, 'night');
    s.lastGuardTarget = 'v1';
    s = WerewolfEngine.submitNightAction(s, 'w1', { targetId: 'v1' });
    s = WerewolfEngine.submitNightAction(s, 'w2', { targetId: 'v1' });
    s = WerewolfEngine.submitNightAction(s, 's1', { targetId: 'w1' });

    const wolfView = WerewolfEngine.getPlayerView(s, 'w1');
    assert.equal(wolfView.players.find((p) => p.id === 'w2').role, 'wolf');
    assert.equal(wolfView.players.find((p) => p.id === 's1').role, null);
    assert.equal(wolfView.players.find((p) => p.id === 'v1').role, null);
    assert.equal(wolfView.wolfTarget, 'v1');
    assert.equal(wolfView.seerResult, null);
    assert.equal(wolfView.lastGuardTarget, null);
    assert.equal(wolfView.witchHealUsed, null);

    const seerView = WerewolfEngine.getPlayerView(s, 's1');
    assert.ok(seerView.players.filter((p) => p.id !== 's1').every((p) => p.role === null));
    assert.deepEqual(seerView.seerResult, { targetId: 'w1', isWolf: true });
    assert.equal(seerView.wolfTarget, null);

    const guardView = WerewolfEngine.getPlayerView(s, 'g1');
    assert.ok(guardView.players.filter((p) => p.id !== 'g1').every((p) => p.role === null));
    assert.equal(guardView.lastGuardTarget, 'v1');
    assert.equal(guardView.seerResult, null);
    assert.equal(guardView.wolfTarget, null);

    const witchView = WerewolfEngine.getPlayerView(s, 'wi1');
    assert.ok(witchView.players.filter((p) => p.id !== 'wi1').every((p) => p.role === null));
    assert.equal(witchView.wolfTarget, 'v1'); // wolves done & heal unused
    assert.equal(witchView.seerResult, null);

    const villagerView = WerewolfEngine.getPlayerView(s, 'v1');
    assert.ok(villagerView.players.filter((p) => p.id !== 'v1').every((p) => p.role === null));
    assert.equal(villagerView.wolfTarget, null);
    assert.equal(villagerView.seerResult, null);
    assert.equal(villagerView.lastGuardTarget, null);
    assert.equal(villagerView.witchHealUsed, null);

    // Reveal all after ended
    const ended = { ...s, phase: 'ended', winner: 'villagers' };
    const endView = WerewolfEngine.getPlayerView(ended, 'v1');
    assert.ok(endView.players.every((p) => p.role !== null));
  });
});

describe('SpyfallEngine', () => {
  it('defines 24 unique locations with 6 distinct roles each and 15+ sample questions', () => {
    assert.equal(SpyfallEngine.LOCATIONS.length, 24);
    assert.ok(SpyfallEngine.SAMPLE_QUESTIONS.length >= 15);
    const ids = new Set();
    const names = new Set();
    for (const loc of SpyfallEngine.LOCATIONS) {
      assert.ok(loc.id && !ids.has(loc.id), `Duplicate or missing location id: ${loc.id}`);
      assert.ok(loc.name && !names.has(loc.name), `Duplicate or missing location name: ${loc.name}`);
      ids.add(loc.id);
      names.add(loc.name);
      assert.equal(loc.roles.length, 6, `${loc.id} must have 6 roles`);
      assert.equal(new Set(loc.roles).size, 6, `${loc.id} roles must be distinct`);
    }
  });

  it('assigns 1 spy below 6 players and 2 spies when enabled with >= 6 players', () => {
    const rng = makeSeededRng(7);
    const s5 = SpyfallEngine.createInitialState({ playerCount: 5, twoSpies: true, rng });
    assert.equal(s5.twoSpies, false);
    assert.equal(s5.players.filter((p) => p.isSpy).length, 1);

    const s6 = SpyfallEngine.createInitialState({ playerCount: 6, twoSpies: true, rng });
    assert.equal(s6.twoSpies, true);
    assert.equal(s6.players.filter((p) => p.isSpy).length, 2);

    const s10 = SpyfallEngine.createInitialState({ playerCount: 10, twoSpies: false, rng });
    assert.equal(s10.twoSpies, false);
    assert.equal(s10.players.filter((p) => p.isSpy).length, 1);

    for (const p of s6.players.filter((pl) => !pl.isSpy)) {
      assert.ok(s6.location.roles.includes(p.role));
    }
  });

  it('advances revealNext through all players into discuss phase', () => {
    let s = SpyfallEngine.createInitialState({ playerCount: 4, rng: makeSeededRng(99) });
    assert.equal(s.phase, 'reveal');
    assert.equal(s.revealIndex, 0);
    s = SpyfallEngine.revealNext(s);
    s = SpyfallEngine.revealNext(s);
    s = SpyfallEngine.revealNext(s);
    assert.equal(s.phase, 'reveal');
    assert.equal(s.revealIndex, 3);
    s = SpyfallEngine.revealNext(s);
    assert.equal(s.phase, 'discuss');
    assert.equal(SpyfallEngine.revealNext(s), null);
  });

  it('hides location and other roles from spy and hides spy identity from innocents until ended', () => {
    const s = SpyfallEngine.createInitialState({ playerCount: 6, twoSpies: true, rng: makeSeededRng(101) });
    const spies = s.players.filter((p) => p.isSpy);
    const innocents = s.players.filter((p) => !p.isSpy);
    assert.equal(spies.length, 2);

    const spyView = SpyfallEngine.getPlayerView(s, spies[0].id);
    assert.equal(spyView.isSpy, true);
    assert.equal(spyView.location, null);
    assert.equal(spyView.trueLocation, null);
    assert.deepEqual(spyView.spyTeammates.map((t) => t.id), [spies[1].id]);
    for (const p of spyView.players) {
      if (p.id !== spies[0].id) assert.equal(p.role, null);
      if (!spies.some((sp) => sp.id === p.id)) assert.equal(p.isSpy, null);
    }

    const citizenView = SpyfallEngine.getPlayerView(s, innocents[0].id);
    assert.equal(citizenView.isSpy, false);
    assert.equal(citizenView.location.id, s.location.id);
    assert.equal(citizenView.trueLocation, null);
    assert.deepEqual(citizenView.spyTeammates, []);
    for (const p of citizenView.players) {
      if (p.id !== innocents[0].id) {
        assert.equal(p.isSpy, null);
        assert.equal(p.role, null);
      }
    }

    const ended = { ...s, phase: 'ended', winner: 'citizens' };
    const endView = SpyfallEngine.getPlayerView(ended, innocents[0].id);
    assert.equal(endView.trueLocation.id, s.location.id);
    assert.ok(endView.players.every((p) => typeof p.isSpy === 'boolean' && p.role !== null));
  });

  it('resolves vote ties, innocent accusations, caught spy, and exact/wrong final spy guesses', () => {
    let s = SpyfallEngine.createInitialState({ playerCount: 4, rng: makeSeededRng(202) });
    const spy = s.players.find((p) => p.isSpy);
    const innocents = s.players.filter((p) => !p.isSpy);
    s = SpyfallEngine.startDiscussion(s);
    s = SpyfallEngine.startVote(s);

    // Self-vote rejected
    assert.equal(SpyfallEngine.submitVote(s, innocents[0].id, innocents[0].id), null);

    // Tie returns to discuss with tied: true
    let tied = SpyfallEngine.submitVote(s, innocents[0].id, spy.id);
    tied = SpyfallEngine.submitVote(tied, innocents[1].id, innocents[2].id);
    const afterTie = SpyfallEngine.resolveVotes(tied);
    assert.equal(afterTie.phase, 'discuss');
    assert.equal(afterTie.tied, true);

    // Accusing innocent ends game with spy winning
    let vInn = SpyfallEngine.startVote(afterTie);
    vInn = SpyfallEngine.submitVote(vInn, innocents[0].id, innocents[1].id);
    vInn = SpyfallEngine.submitVote(vInn, innocents[2].id, innocents[1].id);
    const afterInn = SpyfallEngine.resolveVotes(vInn);
    assert.equal(afterInn.phase, 'ended');
    assert.equal(afterInn.winner, 'spy');
    assert.equal(afterInn.endReason, 'wrong_accusation');

    // Catching spy moves to spy_guess phase
    let vSpy = SpyfallEngine.startVote(afterTie);
    vSpy = SpyfallEngine.submitVote(vSpy, innocents[0].id, spy.id);
    vSpy = SpyfallEngine.submitVote(vSpy, innocents[1].id, spy.id);
    const caught = SpyfallEngine.resolveVotes(vSpy);
    assert.equal(caught.phase, 'spy_guess');
    assert.equal(caught.caughtSpyId, spy.id);

    // Non-spy and invalid location rejected
    assert.equal(SpyfallEngine.submitSpyGuess(caught, innocents[0].id, s.location.id), null);
    assert.equal(SpyfallEngine.submitSpyGuess(caught, spy.id, 'no-such-place'), null);

    // Exact match -> spy wins
    const exactWin = SpyfallEngine.submitSpyGuess(caught, spy.id, s.location.id);
    assert.equal(exactWin.phase, 'ended');
    assert.equal(exactWin.winner, 'spy');
    assert.equal(exactWin.endReason, 'spy_guessed_correctly');

    // Wrong guess -> citizens win
    const wrongLoc = SpyfallEngine.LOCATIONS.find((l) => l.id !== s.location.id);
    const citizensWin = SpyfallEngine.submitSpyGuess(caught, spy.id, wrongLoc.id);
    assert.equal(citizensWin.phase, 'ended');
    assert.equal(citizensWin.winner, 'citizens');
    assert.equal(citizensWin.endReason, 'spy_guessed_wrong');
  });
});

describe('CodenamesEngine', () => {
  it('contains at least 180 unique Vietnamese words across packs', () => {
    const allWords = CodenamesEngine.WORD_PACKS.vietnam.concat(CodenamesEngine.WORD_PACKS.classic);
    assert.ok(allWords.length >= 180, `Expected >= 180 words, got ${allWords.length}`);
    const normalized = new Set(allWords.map((w) => w.trim().replace(/\s+/g, ' ').toLowerCase()));
    assert.equal(normalized.size, allWords.length, 'Word packs must not contain duplicates');
    assert.ok(allWords.every((w) => w.trim().length > 0));
  });

  it('distributes 25 cards as 9 starting / 8 second / 7 neutral / 1 assassin', () => {
    for (const startingTeam of ['red', 'blue']) {
      const other = startingTeam === 'red' ? 'blue' : 'red';
      const s = CodenamesEngine.createInitialState({ startingTeam, rng: makeSeededRng(303) });
      assert.equal(s.words.length, 25);
      assert.equal(new Set(s.words).size, 25);
      assert.equal(s.types.length, 25);
      assert.equal(s.types.filter((t) => t === startingTeam).length, 9);
      assert.equal(s.types.filter((t) => t === other).length, 8);
      assert.equal(s.types.filter((t) => t === 'neutral').length, 7);
      assert.equal(s.types.filter((t) => t === 'assassin').length, 1);
      assert.equal(s.remaining[startingTeam], 9);
      assert.equal(s.remaining[other], 8);
      assert.equal(s.turn, startingTeam);
      assert.equal(s.phase, 'clue');
    }
  });

  it('validates clues and enforces count+1 guess limit and count=0 unlimited (25)', () => {
    let s = CodenamesEngine.createInitialState({ startingTeam: 'red', rng: makeSeededRng(404) });
    assert.equal(CodenamesEngine.giveClue(s, '', 2).ok, false);
    assert.equal(CodenamesEngine.giveClue(s, '   ', 2).ok, false);
    assert.equal(CodenamesEngine.giveClue(s, 'a'.repeat(29), 2).ok, false);
    assert.equal(CodenamesEngine.giveClue(s, 'Gợi', -1).ok, false);
    assert.equal(CodenamesEngine.giveClue(s, 'Gợi', 10).ok, false);
    assert.equal(CodenamesEngine.giveClue(s, 'Gợi', 1.5).ok, false);
    // Exact match to unrevealed board word rejected (case-insensitive)
    assert.equal(CodenamesEngine.giveClue(s, s.words[0].toLowerCase(), 1).ok, false);

    // count = 2 -> guessesLeft = 3
    const c2 = CodenamesEngine.giveClue(s, 'Mật', 2);
    assert.equal(c2.ok, true);
    assert.equal(c2.state.phase, 'guess');
    assert.equal(c2.state.guessesLeft, 3);

    // End turn and verify count = 0 -> guessesLeft = 25
    const turned = CodenamesEngine.endTurn(c2.state);
    assert.equal(turned.ok, true);
    assert.equal(turned.state.turn, 'blue');
    const c0 = CodenamesEngine.giveClue(turned.state, 'Vô Hạn', 0);
    assert.equal(c0.ok, true);
    assert.equal(c0.state.guessesLeft, 25);

    // Exhausting count+1 own guesses ends turn automatically
    const ownIdxs = c2.state.types.map((t, i) => (t === 'red' ? i : -1)).filter((i) => i >= 0);
    let g = c2.state;
    g = CodenamesEngine.guessCard(g, ownIdxs[0]).state;
    g = CodenamesEngine.guessCard(g, ownIdxs[1]).state;
    const lastG = CodenamesEngine.guessCard(g, ownIdxs[2]);
    assert.equal(lastG.outcome, 'correct_end');
    assert.equal(lastG.state.turn, 'blue');
    assert.equal(lastG.state.phase, 'clue');
  });

  it('handles neutral, opponent, opponent_win, own win, and assassin outcomes', () => {
    const base = CodenamesEngine.createInitialState({ startingTeam: 'red', rng: makeSeededRng(505) });
    const clueRes = CodenamesEngine.giveClue(base, 'Thử', 9);
    const s = clueRes.state;
    const neutralIdx = s.types.indexOf('neutral');
    const blueIdxs = s.types.map((t, i) => (t === 'blue' ? i : -1)).filter((i) => i >= 0);
    const redIdxs = s.types.map((t, i) => (t === 'red' ? i : -1)).filter((i) => i >= 0);
    const assassinIdx = s.types.indexOf('assassin');

    // Neutral ends turn
    const nRes = CodenamesEngine.guessCard(s, neutralIdx);
    assert.equal(nRes.outcome, 'neutral');
    assert.equal(nRes.state.turn, 'blue');
    assert.equal(CodenamesEngine.guessCard(s, -1).ok, false);
    assert.equal(CodenamesEngine.guessCard(nRes.state, neutralIdx).ok, false);

    // Opponent card ends turn and decrements opponent remaining
    const oRes = CodenamesEngine.guessCard(s, blueIdxs[0]);
    assert.equal(oRes.outcome, 'opponent');
    assert.equal(oRes.state.turn, 'blue');
    assert.equal(oRes.state.remaining.blue, 7);

    // Assassin immediately lets opponent win
    const aRes = CodenamesEngine.guessCard(s, assassinIdx);
    assert.equal(aRes.outcome, 'assassin');
    assert.equal(aRes.state.phase, 'ended');
    assert.equal(aRes.state.winner, 'blue');
    assert.equal(aRes.state.reason, 'assassin');

    // Own win by uncovering all 9 red cards
    let winState = s;
    let lastRed;
    for (const idx of redIdxs) {
      lastRed = CodenamesEngine.guessCard(winState, idx);
      winState = lastRed.state;
    }
    assert.equal(lastRed.outcome, 'win');
    assert.equal(winState.winner, 'red');
    assert.equal(winState.reason, 'found_all');

    // Opponent win when current team reveals opponent's final card
    let oppEnd = CodenamesEngine.cloneState(s);
    for (let i = 0; i < blueIdxs.length - 1; i += 1) {
      oppEnd.revealed[blueIdxs[i]] = true;
    }
    oppEnd.remaining.blue = 1;
    const owRes = CodenamesEngine.guessCard(oppEnd, blueIdxs[blueIdxs.length - 1]);
    assert.equal(owRes.outcome, 'opponent_win');
    assert.equal(owRes.state.winner, 'blue');
    assert.equal(owRes.state.reason, 'opponent_found_all');
  });

  it('strips unrevealed types from operatives while keeping them for spymasters and game-over', () => {
    const s = CodenamesEngine.createInitialState({
      startingTeam: 'red',
      roles: {
        u_spy: { team: 'red', role: 'spymaster' },
        u_op: { team: 'red', role: 'operative' }
      },
      rng: makeSeededRng(606)
    });
    const afterClue = CodenamesEngine.giveClue(s, 'Bí Mật', 2).state;
    const revealedIdx = afterClue.types.indexOf('red');
    const mid = CodenamesEngine.guessCard(afterClue, revealedIdx).state;

    // Operative views strip unrevealed types
    for (const arg of [false, { isSpymaster: false }, 'u_op', { playerId: 'u_op' }]) {
      const view = CodenamesEngine.getPlayerView(mid, arg);
      assert.equal(view.isSpymaster, false);
      assert.equal(view.types[revealedIdx], 'red');
      for (let i = 0; i < 25; i += 1) {
        if (i !== revealedIdx) assert.equal(view.types[i], null);
      }
    }

    // Spymaster views retain all 25 types
    for (const arg of [true, { isSpymaster: true }, 'u_spy', { playerId: 'u_spy' }]) {
      const view = CodenamesEngine.getPlayerView(mid, arg);
      assert.equal(view.isSpymaster, true);
      assert.deepEqual(view.types, mid.types);
    }

    // Ended game exposes all types to everyone
    const ended = CodenamesEngine.guessCard(mid, mid.types.indexOf('assassin')).state;
    const endOpView = CodenamesEngine.getPlayerView(ended, 'u_op');
    assert.deepEqual(endOpView.types, ended.types);
  });
});

function makeUnoCard(id, color, value) {
  const type = color === 'wild' ? 'wild' : ['skip', 'reverse', 'draw2'].includes(value) ? 'action' : 'number';
  return { id, color, value, type };
}

describe('UnoEngine', () => {
  it('builds an exact 108-card standard deck with unique IDs', () => {
    const deck = UnoEngine.createDeck();
    assert.equal(deck.length, 108);
    assert.equal(new Set(deck.map((c) => c.id)).size, 108);

    for (const color of UnoEngine.COLORS) {
      const ofColor = deck.filter((c) => c.color === color);
      assert.equal(ofColor.length, 25);
      assert.equal(ofColor.filter((c) => c.value === '0').length, 1);
      for (let n = 1; n <= 9; n += 1) {
        assert.equal(ofColor.filter((c) => c.value === String(n)).length, 2);
      }
      assert.equal(ofColor.filter((c) => c.value === 'skip').length, 2);
      assert.equal(ofColor.filter((c) => c.value === 'reverse').length, 2);
      assert.equal(ofColor.filter((c) => c.value === 'draw2').length, 2);
    }
    assert.equal(deck.filter((c) => c.color === 'wild' && c.value === 'wild').length, 4);
    assert.equal(deck.filter((c) => c.color === 'wild' && c.value === 'wild4').length, 4);

    const init = UnoEngine.createInitialState({ playerCount: 4, rng: makeSeededRng(707) });
    assert.ok(init.hands.every((h) => h.length === 7));
    assert.equal(init.discardPile[0].type, 'number');
    assert.equal(init.discardPile[0].color, init.activeColor);
  });

  it('validates canPlayCard for color, value, wild, and pendingDraw stacking rules', () => {
    const base = {
      ...UnoEngine.createInitialState({ playerCount: 2, stackDraw: true, rng: makeSeededRng(708) }),
      discardPile: [makeUnoCard('top', 'red', '5')],
      activeColor: 'red',
      pendingDraw: 0
    };
    assert.equal(UnoEngine.canPlayCard(makeUnoCard('a', 'red', '9'), base), true);
    assert.equal(UnoEngine.canPlayCard(makeUnoCard('b', 'blue', '5'), base), true);
    assert.equal(UnoEngine.canPlayCard(makeUnoCard('c', 'wild', 'wild'), base), true);
    assert.equal(UnoEngine.canPlayCard(makeUnoCard('d', 'wild', 'wild4'), base), true);
    assert.equal(UnoEngine.canPlayCard(makeUnoCard('e', 'blue', '9'), base), false);

    // pendingDraw > 0 with stackDraw: true -> only draw2 allowed
    const stackState = { ...base, pendingDraw: 2, stackDraw: true };
    assert.equal(UnoEngine.canPlayCard(makeUnoCard('f', 'blue', 'draw2'), stackState), true);
    assert.equal(UnoEngine.canPlayCard(makeUnoCard('g', 'red', '9'), stackState), false);
    assert.equal(UnoEngine.canPlayCard(makeUnoCard('h', 'wild', 'wild4'), stackState), false);

    // pendingDraw > 0 with stackDraw: false -> nothing allowed
    const noStackState = { ...base, pendingDraw: 2, stackDraw: false };
    assert.equal(UnoEngine.canPlayCard(makeUnoCard('i', 'red', 'draw2'), noStackState), false);
  });

  it('treats 2-player reverse as skip, handles +2 stacking on/off, and wild4 immediate +4 & skip', () => {
    // 2-player reverse acts as skip
    let s2 = UnoEngine.createInitialState({ playerCount: 2, rng: makeSeededRng(709) });
    s2.discardPile = [makeUnoCard('top', 'red', '3')];
    s2.activeColor = 'red';
    s2.turn = 0;
    s2.hands = [
      [makeUnoCard('r1', 'red', 'reverse'), makeUnoCard('r2', 'blue', '1')],
      [makeUnoCard('b1', 'gold', '4'), makeUnoCard('b2', 'jade', '2')]
    ];
    const revRes = UnoEngine.playCard(s2, 0, 'r1');
    assert.equal(revRes.ok, true);
    assert.equal(revRes.state.direction, -1);
    assert.equal(revRes.state.turn, 0, 'In 2-player UNO, reverse must act as skip');

    // +2 stacking ON
    let sStack = UnoEngine.createInitialState({ playerCount: 4, stackDraw: true, rng: makeSeededRng(710) });
    sStack.discardPile = [makeUnoCard('top', 'jade', '7')];
    sStack.activeColor = 'jade';
    sStack.turn = 0;
    sStack.hands = [
      [makeUnoCard('p0d2', 'jade', 'draw2'), makeUnoCard('p0x', 'red', '1')],
      [makeUnoCard('p1d2', 'gold', 'draw2'), makeUnoCard('p1x', 'blue', '2')],
      [makeUnoCard('p2x', 'red', '3'), makeUnoCard('p2y', 'blue', '4')],
      [makeUnoCard('p3x', 'gold', '5'), makeUnoCard('p3y', 'jade', '6')]
    ];
    sStack = UnoEngine.playCard(sStack, 0, 'p0d2').state;
    assert.equal(sStack.pendingDraw, 2);
    assert.equal(sStack.turn, 1);
    sStack = UnoEngine.playCard(sStack, 1, 'p1d2').state;
    assert.equal(sStack.pendingDraw, 4);
    assert.equal(sStack.turn, 2);
    const drawPen = UnoEngine.drawCard(sStack, 2, makeSeededRng(711));
    assert.equal(drawPen.penaltyCount, 4);
    assert.equal(drawPen.state.pendingDraw, 0);
    assert.equal(drawPen.state.hands[2].length, 6);
    assert.equal(drawPen.state.turn, 3);

    // +2 stacking OFF
    let sNoStack = UnoEngine.cloneState(sStack);
    sNoStack.stackDraw = false;
    sNoStack.pendingDraw = 0;
    sNoStack.discardPile = [makeUnoCard('top', 'jade', '7')];
    sNoStack.activeColor = 'jade';
    sNoStack.turn = 0;
    sNoStack.hands = [
      [makeUnoCard('p0d2', 'jade', 'draw2'), makeUnoCard('p0x', 'red', '1')],
      [makeUnoCard('p1x', 'gold', '2'), makeUnoCard('p1y', 'blue', '3')],
      [makeUnoCard('p2x', 'red', '4'), makeUnoCard('p2y', 'blue', '5')],
      [makeUnoCard('p3x', 'gold', '6'), makeUnoCard('p3y', 'jade', '8')]
    ];
    const nsRes = UnoEngine.playCard(sNoStack, 0, 'p0d2', null, makeSeededRng(712));
    assert.equal(nsRes.drewCount, 2);
    assert.equal(nsRes.state.pendingDraw, 0);
    assert.equal(nsRes.state.hands[1].length, 4);
    assert.equal(nsRes.state.turn, 2);

    // wild4 immediate +4 & skip
    let sW4 = UnoEngine.cloneState(sNoStack);
    sW4.hands[0] = [makeUnoCard('w4', 'wild', 'wild4'), makeUnoCard('p0x', 'red', '1')];
    const w4Res = UnoEngine.playCard(sW4, 0, 'w4', 'blue', makeSeededRng(713));
    assert.equal(w4Res.ok, true);
    assert.equal(w4Res.state.activeColor, 'blue');
    assert.equal(w4Res.drewCount, 4);
    assert.equal(w4Res.state.hands[1].length, 6);
    assert.equal(w4Res.state.turn, 2);
  });

  it('handles callUno, catchUno, empty drawPile reshuffle, drawnCardId + passTurn, and win at 0 cards', () => {
    let s = UnoEngine.createInitialState({ playerCount: 2, rng: makeSeededRng(714) });
    s.discardPile = [makeUnoCard('d0', 'blue', '1'), makeUnoCard('top', 'red', '5')];
    s.activeColor = 'red';
    s.turn = 0;
    s.hands = [
      [makeUnoCard('c1', 'red', '2'), makeUnoCard('c2', 'red', '9')],
      [makeUnoCard('o1', 'gold', '3'), makeUnoCard('o2', 'jade', '4'), makeUnoCard('o3', 'blue', '6')]
    ];
    s.drawPile = [makeUnoCard('drawRed', 'red', '8')];

    // callUno rejected with 3 cards, accepted with 2
    assert.equal(UnoEngine.callUno(s, 1).ok, false);
    const unsafeAfterPlay = UnoEngine.playCard(s, 0, 'c1').state;
    assert.equal(unsafeAfterPlay.hands[0].length, 1);
    const caught = UnoEngine.catchUno(unsafeAfterPlay, 0, makeSeededRng(715));
    assert.equal(caught.ok, true);
    assert.equal(caught.state.hands[0].length, 3);

    // Protected by callUno -> catchUno rejected
    const called = UnoEngine.callUno(s, 0).state;
    const safeAfterPlay = UnoEngine.playCard(called, 0, 'c1').state;
    assert.equal(UnoEngine.catchUno(safeAfterPlay, 0).ok, false);

    // Empty drawPile automatically reshuffles discardPile (keeping top card)
    let sResh = UnoEngine.cloneState(s);
    sResh.drawPile = [];
    sResh.discardPile = [
      makeUnoCard('old1', 'gold', '7'),
      makeUnoCard('old2', 'jade', '8'),
      makeUnoCard('top', 'red', '5')
    ];
    sResh.turn = 0;
    const drawnResh = UnoEngine.drawCard(sResh, 0, makeSeededRng(716));
    assert.equal(drawnResh.ok, true);
    assert.equal(drawnResh.drawn.length, 1);
    assert.equal(drawnResh.state.discardPile.length, 1);
    assert.equal(drawnResh.state.discardPile[0].id, 'top');
    assert.equal(drawnResh.state.drawPile.length, 1);

    // Playable drawn card sets drawnCardId, blocks other cards, allows passTurn
    assert.equal(UnoEngine.passTurn(s, 0).ok, false);
    const drawPlayable = UnoEngine.drawCard(s, 0, makeSeededRng(717));
    assert.equal(drawPlayable.canPlayDrawn, true);
    assert.equal(drawPlayable.state.drawnCardId, 'drawRed');
    assert.equal(UnoEngine.playCard(drawPlayable.state, 0, 'c1').ok, false);
    const passed = UnoEngine.passTurn(drawPlayable.state, 0);
    assert.equal(passed.ok, true);
    assert.equal(passed.state.drawnCardId, null);
    assert.equal(passed.state.turn, 1);

    // Win at 0 cards (advance back to player 0's turn first)
    const p0FinalTurn = { ...safeAfterPlay, turn: 0 };
    const winRes = UnoEngine.playCard(p0FinalTurn, 0, 'c2');
    assert.equal(winRes.ok, true);
    assert.equal(winRes.state.phase, 'ended');
    assert.equal(winRes.state.winner, 0);
  });

  it('returns valid actions from getBestAction and hides opponent hands in getPlayerView', () => {
    const rng = makeSeededRng(777);
    let s = UnoEngine.createInitialState({ playerCount: 4, rng });

    // Privacy check in getPlayerView
    const view = UnoEngine.getPlayerView(s, s.players[0].id);
    assert.equal(view.myIndex, 0);
    assert.equal(view.hand.length, 7);
    assert.deepEqual(view.hand.map((c) => c.id), s.hands[0].map((c) => c.id));
    for (let i = 1; i < 4; i += 1) {
      assert.equal(view.players[i].handCount, 7);
      assert.equal(view.players[i].hand, undefined);
    }

    // Drive a complete game with getBestAction
    let steps = 0;
    while (s.phase === 'playing' && steps < 400) {
      const idx = s.turn;
      const action = UnoEngine.getBestAction(s, idx);
      if (action.type === 'play') {
        if (action.callUno) {
          const uRes = UnoEngine.callUno(s, idx);
          assert.equal(uRes.ok, true);
          s = uRes.state;
        }
        const pRes = UnoEngine.playCard(s, idx, action.cardId, action.chosenColor, rng);
        assert.equal(pRes.ok, true, `getBestAction proposed invalid play: ${JSON.stringify(action)}`);
        s = pRes.state;
      } else if (action.type === 'draw') {
        const dRes = UnoEngine.drawCard(s, idx, rng);
        assert.equal(dRes.ok, true);
        s = dRes.state;
      } else if (action.type === 'pass') {
        const passRes = UnoEngine.passTurn(s, idx);
        assert.equal(passRes.ok, true);
        s = passRes.state;
      } else {
        assert.fail(`Unexpected action type: ${action.type}`);
      }
      steps += 1;
    }
    assert.equal(s.phase, 'ended', `UNO simulation should finish cleanly (steps=${steps})`);
    assert.ok(Number.isInteger(s.winner));
    assert.equal(s.hands[s.winner].length, 0);
  });
});

describe('table3d', () => {
  const ALL_19_GAME_IDS = [
    'detective', 'explodingkittens', 'monopoly', 'catan', 'truthordare',
    'ludo', 'werewolf', 'spyfall', 'codenames', 'uno',
    'oanquan', 'coganh', 'cohum', 'baucua',
    'chess', 'xiangqi', 'caro', 'reversi', 'checkers'
  ];
  const CLASSIC_24_DEG = [
    'chess', 'xiangqi', 'checkers', 'reversi', 'ludo',
    'oanquan', 'coganh', 'cohum', 'baucua', 'monopoly', 'catan'
  ];
  const DENSE_15_DEG = [
    'caro', 'uno', 'explodingkittens', 'codenames',
    'werewolf', 'spyfall', 'truthordare', 'detective'
  ];
  const MOODS = ['idle', 'active', 'thinking', 'win', 'alert'];

  it('defines 6 Vietnamese personas, 5 emotes, and safe lookup fallbacks', () => {
    assert.equal(table3d.CHARACTERS.length, 6);
    const ids = new Set(table3d.CHARACTERS.map((c) => c.id));
    assert.equal(ids.size, 6);
    assert.deepEqual(
      table3d.CHARACTERS.map((c) => c.id),
      ['scholar', 'heroine', 'detective', 'master', 'traveler', 'tea_master']
    );
    for (const c of table3d.CHARACTERS) {
      assert.ok(c.name && c.title && c.cloakColor && c.accentColor);
    }

    assert.equal(table3d.EMOTES.length, 5);
    assert.equal(new Set(table3d.EMOTES).size, 5);

    for (const c of table3d.CHARACTERS) {
      assert.equal(table3d.getCharacterById(c.id).id, c.id);
    }
    assert.equal(table3d.getCharacterById('nonexistent').id, 'scholar');
    assert.equal(table3d.getCharacterById(null).id, 'scholar');
  });

  it('maps deterministic opponents and exact 3D tilt profiles for all 19 games', () => {
    const validIds = new Set(table3d.CHARACTERS.map((c) => c.id));
    for (const id of ALL_19_GAME_IDS) {
      const opp = table3d.getOpponentPersona(id);
      assert.ok(validIds.has(opp), `Invalid opponent persona "${opp}" for ${id}`);
      assert.equal(table3d.getOpponentPersona(id), opp);
    }
    assert.ok(validIds.has(table3d.getOpponentPersona('unknown_game')));

    for (const id of CLASSIC_24_DEG) {
      const t = table3d.getGameTilt(id);
      assert.equal(t.tiltDeg, 24, `${id} should tilt 24°`);
      assert.equal(t.scale, 0.96);
      assert.equal(t.depthPx, 18);
      assert.ok(t.feltTint);
    }
    for (const id of DENSE_15_DEG) {
      const t = table3d.getGameTilt(id);
      assert.equal(t.tiltDeg, 15, `${id} should tilt 15°`);
      assert.equal(t.scale, 0.985);
      assert.equal(t.depthPx, 14);
      assert.ok(t.feltTint);
    }
    const fallbackTilt = table3d.getGameTilt('unknown_game');
    assert.equal(fallbackTilt.tiltDeg, 24);
    assert.equal(fallbackTilt.scale, 0.96);
    assert.equal(fallbackTilt.depthPx, 18);
  });

  it('renders valid inline SVGs across all 6 personas × 5 moods with zero external URLs', () => {
    for (const persona of table3d.CHARACTERS) {
      const renderedSet = new Set();
      for (const mood of MOODS) {
        const svg = table3d.renderCharacterSvg(persona.id, mood);
        assert.match(svg, /^<svg\b[^>]*viewBox="0 0 80 72"/);
        assert.match(svg, /<\/svg>\s*$/);
        assert.equal(/https?:\/\//i.test(svg), false, `${persona.id}/${mood} must not reference external URLs`);
        assert.equal(/url\s*\(/i.test(svg), false, `${persona.id}/${mood} must not use url()`);
        renderedSet.add(svg);
      }
      assert.equal(renderedSet.size, MOODS.length, `${persona.id} should render distinct SVGs per mood`);
    }
    const fallbackSvg = table3d.renderCharacterSvg('missing_id', 'idle');
    assert.match(fallbackSvg, /^<svg\b/);
  });
});

describe('MonopolyEngine', () => {
  it('defines 24 unique perimeter tiles and initial cash/state', () => {
    assert.equal(MonopolyEngine.TILES.length, 24);
    assert.equal(new Set(MonopolyEngine.TILES.map((t) => t.idx)).size, 24);
    assert.equal(new Set(MonopolyEngine.TILES.map((t) => `${t.r},${t.c}`)).size, 24);
    const purchasable = MonopolyEngine.TILES.filter((t) => t.type === 'property' || t.type === 'station');
    assert.equal(new Set(purchasable.map((t) => t.name)).size, purchasable.length);
    assert.equal(MonopolyEngine.TILES[0].type, 'go');
    assert.equal(MonopolyEngine.TILES[6].type, 'jail');
    assert.equal(MonopolyEngine.TILES[12].type, 'parking');
    assert.equal(MonopolyEngine.TILES[18].type, 'goto_jail');

    const s = MonopolyEngine.createInitialState({ playerCount: 4, mode: 'ai', rounds: 15 }, makeSeededRng(11));
    assert.equal(s.players.length, 4);
    for (const p of s.players) {
      assert.equal(p.cash, MonopolyEngine.STARTING_CASH);
      assert.equal(p.pos, 0);
      assert.equal(p.bankrupt, false);
    }
  });

  it('awards GO bonus +200, supports buy/decline, rent doubling for full set, and even house building to Hotel (4)', () => {
    let s = MonopolyEngine.createInitialState({ playerCount: 2, rounds: 15 }, makeSeededRng(17));
    const startCash = s.players[0].cash;

    // Land on property tile 1 and buy
    let res = MonopolyEngine.moveAndResolve(s, 0, { d1: 0, d2: 1 }, makeSeededRng(17));
    assert.equal(res.needsBuyDecision, true);
    s = MonopolyEngine.buyProperty(res.state, 0);
    assert.equal(s.tiles[1].owner, 0);
    assert.equal(s.players[0].cash, startCash - MonopolyEngine.TILES[1].price);

    // Base rent with partial group
    const baseRent = MonopolyEngine.calcRent(s, 1);
    assert.equal(baseRent, MonopolyEngine.TILES[1].rent[0]);

    // Decline buy on tile 3
    s = MonopolyEngine.endTurn(s); // p1
    res = MonopolyEngine.moveAndResolve(s, 1, { d1: 1, d2: 2 }, makeSeededRng(17));
    assert.equal(res.needsBuyDecision, true);
    s = MonopolyEngine.declineBuy(res.state, 1);
    assert.equal(s.tiles[3].owner, null);

    // Complete g1 color group for p0 -> rent doubles
    s.tiles[3].owner = 0;
    assert.equal(MonopolyEngine.ownsColorGroup(s, 0, 'g1'), true);
    assert.equal(MonopolyEngine.calcRent(s, 1), baseRent * 2);

    // Even house building up to Hotel (4)
    s.turnIdx = 0;
    s.phase = 'action';
    s.players[0].cash = 5000;
    assert.equal(MonopolyEngine.canBuildHouse(s, 0, 1), true);
    assert.equal(MonopolyEngine.canBuildHouse(s, 0, 3), true);
    s = MonopolyEngine.buildHouse(s, 0, 1);
    assert.equal(s.tiles[1].houses, 1);
    // Cannot build 2nd house on tile 1 before tile 3 has 1
    assert.equal(MonopolyEngine.canBuildHouse(s, 0, 1), false);
    assert.equal(MonopolyEngine.canBuildHouse(s, 0, 3), true);
    for (let level = 1; level <= MonopolyEngine.MAX_HOUSES; level += 1) {
      if (s.tiles[1].houses < level) s = MonopolyEngine.buildHouse(s, 0, 1);
      if (s.tiles[3].houses < level) s = MonopolyEngine.buildHouse(s, 0, 3);
    }
    assert.equal(s.tiles[1].houses, 4);
    assert.equal(s.tiles[3].houses, 4);
    assert.equal(MonopolyEngine.canBuildHouse(s, 0, 1), false);

    // Even selling rule & refund
    const cashBeforeSell = s.players[0].cash;
    s = MonopolyEngine.sellHouse(s, 0, 1);
    assert.equal(s.tiles[1].houses, 3);
    assert.equal(s.players[0].cash, cashBeforeSell + Math.floor(MonopolyEngine.TILES[1].houseCost / 2));
    assert.equal(MonopolyEngine.canSellHouse(s, 0, 1), false);
    assert.equal(MonopolyEngine.canSellHouse(s, 0, 3), true);

    // Passing GO grants +200
    s.players[0].pos = 22;
    const cashBeforeGo = s.players[0].cash;
    const goRes = MonopolyEngine.moveAndResolve(s, 0, { d1: 2, d2: 3 }, makeSeededRng(17));
    assert.equal(goRes.passedGo, true);
    assert.equal(goRes.state.players[0].pos, 3);
    assert.equal(goRes.state.players[0].cash, cashBeforeGo + MonopolyEngine.PASS_GO_BONUS);
  });

  it('handles 3 consecutive doubles -> Jail, bail, mortgage/unmortgage, bankruptcy, and round-limit win', () => {
    let s = MonopolyEngine.createInitialState({ playerCount: 2, rounds: 15 }, makeSeededRng(23));
    // 1st & 2nd doubles keep turnIdx=0 in roll phase
    s = MonopolyEngine.moveAndResolve(s, 0, { d1: 1, d2: 1 }, makeSeededRng(23)).state;
    s = MonopolyEngine.declineBuy(s, 0);
    // Avoid tile 1/3 auto-buy blocking; directly set pos to parking-adjacent non-property
    s.players[0].pos = 0;
    s.phase = 'roll';
    s.doublesCount = 2;
    s = MonopolyEngine.moveAndResolve(s, 0, { d1: 2, d2: 2 }, makeSeededRng(23)).state;
    assert.equal(s.players[0].inJail, true);
    assert.equal(s.players[0].pos, 6);

    // Pay bail on next turn
    s.phase = 'roll';
    s.turnIdx = 0;
    const cashBeforeBail = s.players[0].cash;
    const potBeforeBail = s.parkingPot;
    s = MonopolyEngine.payBail(s, 0);
    assert.equal(s.players[0].inJail, false);
    assert.equal(s.players[0].cash, cashBeforeBail - MonopolyEngine.BAIL_COST);
    assert.equal(s.parkingPot, potBeforeBail + MonopolyEngine.BAIL_COST);

    // Mortgage & unmortgage (rent = 0 while mortgaged)
    s.tiles[1].owner = 0;
    s.phase = 'action';
    const tile1Price = MonopolyEngine.TILES[1].price;
    const cashPreMort = s.players[0].cash;
    assert.equal(MonopolyEngine.canMortgage(s, 0, 1), true);
    s = MonopolyEngine.mortgageProperty(s, 0, 1);
    assert.equal(s.tiles[1].mortgaged, true);
    assert.equal(s.players[0].cash, cashPreMort + Math.floor(tile1Price / 2));
    assert.equal(MonopolyEngine.calcRent(s, 1), 0);
    assert.equal(MonopolyEngine.canUnmortgage(s, 0, 1), true);
    s = MonopolyEngine.unmortgageProperty(s, 0, 1);
    assert.equal(s.tiles[1].mortgaged, false);
    assert.equal(s.players[0].cash, cashPreMort + Math.floor(tile1Price / 2) - Math.ceil(tile1Price * 0.55));

    // Bankruptcy win when p1 cannot pay huge rent on tile 23
    s.tiles[22].owner = 0;
    s.tiles[23].owner = 0;
    s.tiles[22].houses = 4;
    s.tiles[23].houses = 4;
    s.turnIdx = 1;
    s.phase = 'roll';
    s.players[1].pos = 21;
    s.players[1].cash = 5;
    s = MonopolyEngine.moveAndResolve(s, 1, { d1: 1, d2: 1 }, makeSeededRng(23)).state;
    assert.equal(s.players[1].bankrupt, true);
    assert.equal(s.phase, 'over');
    assert.equal(s.gameOverReason, 'bankruptcy');
    assert.equal(s.winnerIdx, 0);

    // Round-limit net-worth victory
    let rs = MonopolyEngine.createInitialState({ playerCount: 2, rounds: 15 }, makeSeededRng(29));
    rs.round = 15;
    rs.turnIdx = 1;
    rs.phase = 'action';
    rs.players[0].cash = 900;
    rs.players[1].cash = 1800;
    rs = MonopolyEngine.endTurn(rs);
    assert.equal(rs.phase, 'over');
    assert.equal(rs.gameOverReason, 'rounds');
    assert.equal(rs.winnerIdx, 1);
  });

  it('runs a full 15-round AI simulation with valid actions only', () => {
    const rng = makeSeededRng(31);
    let s = MonopolyEngine.createInitialState({ playerCount: 3, rounds: 15 }, rng);
    let steps = 0;
    while (s.phase !== 'over' && steps < 600) {
      const p = s.turnIdx;
      const act = MonopolyEngine.getAiAction(s, p);
      if (act.type === 'payBail') {
        s = MonopolyEngine.payBail(s, p);
      } else if (act.type === 'roll') {
        s = MonopolyEngine.moveAndResolve(s, p, MonopolyEngine.rollDice(rng), rng).state;
      } else if (act.type === 'buy') {
        s = MonopolyEngine.buyProperty(s, p);
      } else if (act.type === 'decline') {
        s = MonopolyEngine.declineBuy(s, p);
      } else if (act.type === 'build') {
        assert.equal(MonopolyEngine.canBuildHouse(s, p, act.tileIdx), true);
        s = MonopolyEngine.buildHouse(s, p, act.tileIdx);
      } else if (act.type === 'end') {
        s = MonopolyEngine.endTurn(s);
      } else {
        assert.fail(`Unexpected Monopoly AI action: ${JSON.stringify(act)}`);
      }
      steps += 1;
    }
    assert.equal(s.phase, 'over');
    assert.ok(Number.isInteger(s.winnerIdx));
    assert.ok(s.winnerIdx >= 0 && s.winnerIdx < 3);
  });
});

describe('CatanEngine', () => {
  it('constructs exact 19 hexes, 54 vertices, 72 edges, 4 coastal 3:1 ports with symmetric adjacency', () => {
    const { hexes, vertices, edges, ports, vertexAdjVertices, vertexAdjEdges, vertexAdjHexes, edgeVertices } = CatanEngine.GEOM;
    assert.equal(hexes.length, 19);
    assert.equal(vertices.length, 54);
    assert.equal(edges.length, 72);
    assert.equal(ports.length, 4);

    for (const port of ports) {
      assert.equal(port.rate, 3);
      assert.equal(port.type, 'any');
      const e = edges[port.edgeId];
      assert.equal(e.adjHexes.length, 1, 'Port edge must be coastal');
      assert.deepEqual([e.v1, e.v2].sort((a, b) => a - b), [port.v1, port.v2].sort((a, b) => a - b));
    }

    for (let v = 0; v < 54; v += 1) {
      assert.ok(vertexAdjVertices[v].length >= 2 && vertexAdjVertices[v].length <= 3);
      assert.equal(vertexAdjVertices[v].length, vertexAdjEdges[v].length);
      for (const u of vertexAdjVertices[v]) {
        assert.ok(vertexAdjVertices[u].includes(v), `Non-symmetric vertex adj ${v}<->${u}`);
      }
      for (const eid of vertexAdjEdges[v]) {
        assert.ok(edgeVertices[eid].includes(v), `Edge ${eid} missing endpoint ${v}`);
      }
      assert.ok(vertexAdjHexes[v].length >= 1 && vertexAdjHexes[v].length <= 3);
    }
    for (let e = 0; e < 72; e += 1) {
      const [a, b] = edgeVertices[e];
      assert.ok(vertexAdjEdges[a].includes(e));
      assert.ok(vertexAdjEdges[b].includes(e));
    }
  });

  it('enforces snake setup, distance rule, 2nd settlement starting resources, build actions, and bank trades', () => {
    const rng = makeSeededRng(41);
    let s = CatanEngine.createInitialState({ playerCount: 3, targetVp: 8 }, rng);
    assert.deepEqual(s.setupOrder, [0, 1, 2, 2, 1, 0]);

    // Place first 5 setup settlements & roads via AI; inspect 6th manually for starting resources
    for (let step = 0; step < 5; step += 1) {
      const p = s.turnPlayer;
      const vAct = CatanEngine.getAiAction(s, p);
      assert.equal(vAct.type, 'setup_settlement');
      // Verify distance rule against already placed settlements
      for (const adj of CatanEngine.GEOM.vertexAdjVertices[vAct.vertexId]) {
        assert.equal(s.vertices[adj], null);
      }
      s = CatanEngine.placeSetupSettlement(s, p, vAct.vertexId);
      const rAct = CatanEngine.getAiAction(s, p);
      assert.equal(rAct.type, 'setup_road');
      s = CatanEngine.placeSetupRoad(s, p, rAct.edgeId);
    }

    // Distance rule check: vertex adjacent to an occupied vertex must not be valid
    const occupiedV = s.vertices.findIndex((v) => v !== null);
    const validSetup = CatanEngine.getSetupValidVertices(s);
    for (const adj of CatanEngine.GEOM.vertexAdjVertices[occupiedV]) {
      assert.equal(validSetup.includes(adj), false);
    }

    // 6th (2nd settlement for p0) grants starting resources from adjacent non-desert hexes
    const resBefore = CatanEngine.totalRes(s.players[0].res);
    const pickV = validSetup[0];
    const expectedGain = CatanEngine.GEOM.vertexAdjHexes[pickV].filter(
      (hIdx) => s.hexes[hIdx].resource !== 'desert'
    ).length;
    s = CatanEngine.placeSetupSettlement(s, 0, pickV);
    assert.equal(CatanEngine.totalRes(s.players[0].res) - resBefore, expectedGain);
    const r6 = CatanEngine.getSetupValidEdges(s, 0)[0];
    s = CatanEngine.placeSetupRoad(s, 0, r6);
    assert.equal(s.phase, 'roll');

    // Give p0 plenty of resources to test buildRoad, buildSettlement, upgradeCity, and bankTrade
    s.phase = 'action';
    s.turnPlayer = 0;
    s.players[0].res = { wood: 10, brick: 10, sheep: 10, wheat: 10, ore: 10 };

    const roadEdge = CatanEngine.getValidRoadEdges(s, 0)[0];
    const roadsBefore = s.players[0].roadsBuilt;
    s = CatanEngine.buildRoad(s, 0, roadEdge);
    assert.equal(s.players[0].roadsBuilt, roadsBefore + 1);
    assert.equal(s.edges[roadEdge], 0);

    // Build settlement if reachable, otherwise extend road once more
    let validSettle = CatanEngine.getValidSettlementVertices(s, 0);
    if (validSettle.length === 0) {
      const nextRoad = CatanEngine.getValidRoadEdges(s, 0)[0];
      s = CatanEngine.buildRoad(s, 0, nextRoad);
      validSettle = CatanEngine.getValidSettlementVertices(s, 0);
    }
    assert.ok(validSettle.length > 0);
    const settleV = validSettle[0];
    const vpBeforeSettle = CatanEngine.computeVP(s, 0);
    s = CatanEngine.buildSettlement(s, 0, settleV);
    assert.equal(s.vertices[settleV].type, 'settlement');
    assert.equal(CatanEngine.computeVP(s, 0), vpBeforeSettle + 1);

    // Upgrade city
    const cityV = CatanEngine.getValidCityVertices(s, 0)[0];
    s = CatanEngine.upgradeCity(s, 0, cityV);
    assert.equal(s.vertices[cityV].type, 'city');
    assert.equal(CatanEngine.computeVP(s, 0), vpBeforeSettle + 2);

    // Bank trade 4:1 vs 3:1 coastal port
    const hasPort = CatanEngine.GEOM.portVertexIds.some((vid) => s.vertices[vid]?.owner === 0);
    if (!hasPort) {
      assert.equal(CatanEngine.getTradeRate(s, 0), 4);
      const woodBefore = s.players[0].res.wood;
      const oreBefore = s.players[0].res.ore;
      s = CatanEngine.bankTrade(s, 0, 'wood', 'ore');
      assert.equal(s.players[0].res.wood, woodBefore - 4);
      assert.equal(s.players[0].res.ore, oreBefore + 1);

      s.vertices[CatanEngine.GEOM.portVertexIds[0]] = { owner: 0, type: 'settlement' };
    }
    assert.equal(CatanEngine.getTradeRate(s, 0), 3);
    const brickBefore = s.players[0].res.brick;
    const sheepBefore = s.players[0].res.sheep;
    s = CatanEngine.bankTrade(s, 0, 'brick', 'sheep');
    assert.equal(s.players[0].res.brick, brickBefore - 3);
    assert.equal(s.players[0].res.sheep, sheepBefore + 1);
  });

  it('handles roll-7 discard & robber steal, dev cards, Longest Road DFS blocking, and VP victory', () => {
    const rng = makeSeededRng(47);
    let s = CatanEngine.createInitialState({ playerCount: 2, targetVp: 8 }, rng);
    while (s.phase.startsWith('setup')) {
      const a = CatanEngine.getAiAction(s, s.turnPlayer);
      s = a.type === 'setup_settlement'
        ? CatanEngine.placeSetupSettlement(s, s.turnPlayer, a.vertexId)
        : CatanEngine.placeSetupRoad(s, s.turnPlayer, a.edgeId);
    }

    // Force roll 7 with p1 holding 8 cards
    s.players[0].res = { wood: 1, brick: 1, sheep: 0, wheat: 0, ore: 0 };
    s.players[1].res = { wood: 4, brick: 4, sheep: 0, wheat: 0, ore: 0 };
    const fixed7Rng = (() => {
      let i = 0;
      return () => (i++ % 2 === 0 ? 0.45 : 0.6); // 3 + 4 = 7
    })();
    s = CatanEngine.rollDice(s, fixed7Rng);
    assert.equal(s.lastDice.sum, 7);
    assert.equal(s.phase, 'discard');
    assert.equal(s.pendingDiscards[0].playerIdx, 1);
    assert.equal(s.pendingDiscards[0].count, 4);
    s = CatanEngine.discardResources(s, 1, { wood: 2, brick: 2, sheep: 0, wheat: 0, ore: 0 });
    assert.equal(s.phase, 'robber');

    // Move robber onto a hex touching p1 settlement and steal 1 card
    const p1Hex = s.hexes.findIndex(
      (h) => h.idx !== s.robberHex && CatanEngine.getRobberVictims(s, h.idx, 0).includes(1)
    );
    const targetHex = p1Hex >= 0 ? p1Hex : (s.robberHex + 1) % s.hexes.length;
    const p0Before = CatanEngine.totalRes(s.players[0].res);
    s = CatanEngine.moveRobber(s, targetHex, p1Hex >= 0 ? 1 : null, rng);
    assert.equal(s.robberHex, targetHex);
    assert.equal(s.phase, 'action');
    if (p1Hex >= 0) assert.equal(CatanEngine.totalRes(s.players[0].res), p0Before + 1);

    // Dev cards: year_of_plenty, monopoly, road_building, knight
    s.turnNumber = 10;
    s.devPlayedThisTurn = false;
    s.players[0].devCards = [
      { id: 'd_yop', type: 'year_of_plenty', boughtTurn: 1 },
      { id: 'd_mono', type: 'monopoly', boughtTurn: 1 },
      { id: 'd_rb', type: 'road_building', boughtTurn: 1 },
      { id: 'd_kn', type: 'knight', boughtTurn: 1 }
    ];
    const wheatPre = s.players[0].res.wheat;
    s = CatanEngine.playDevCard(s, 0, 'd_yop', { res1: 'wheat', res2: 'wheat' });
    assert.equal(s.players[0].res.wheat, wheatPre + 2);

    s.devPlayedThisTurn = false;
    s.players[1].res.brick = 3;
    const brickPre = s.players[0].res.brick;
    s = CatanEngine.playDevCard(s, 0, 'd_mono', { res: 'brick' });
    assert.equal(s.players[0].res.brick, brickPre + 3);
    assert.equal(s.players[1].res.brick, 0);

    s.devPlayedThisTurn = false;
    s = CatanEngine.playDevCard(s, 0, 'd_rb');
    assert.equal(s.roadBuildingLeft, 2);

    s.devPlayedThisTurn = false;
    s = CatanEngine.playDevCard(s, 0, 'd_kn');
    assert.equal(s.players[0].knightsPlayed, 1);
    assert.equal(s.phase, 'robber');
    s = CatanEngine.moveRobber(s, (s.robberHex + 1) % s.hexes.length, null, rng);

    // Longest Road DFS with opponent settlement breaking path
    const lrState = CatanEngine.createInitialState({ playerCount: 2, targetVp: 8 }, rng);
    // Walk a simple 4-edge path
    const startV = 0;
    const pathV = [startV];
    const pathE = [];
    for (let step = 0; step < 4; step += 1) {
      const cur = pathV[pathV.length - 1];
      const nextEdge = CatanEngine.GEOM.vertexAdjEdges[cur].find((eid) => {
        if (pathE.includes(eid)) return false;
        const [a, b] = CatanEngine.GEOM.edgeVertices[eid];
        const other = a === cur ? b : a;
        return !pathV.includes(other);
      });
      const [a, b] = CatanEngine.GEOM.edgeVertices[nextEdge];
      pathE.push(nextEdge);
      pathV.push(a === cur ? b : a);
    }
    for (const eid of pathE) lrState.edges[eid] = 0;
    assert.equal(CatanEngine.computeLongestRoad(lrState, 0), 4);
    lrState.vertices[pathV[2]] = { owner: 1, type: 'settlement' };
    assert.equal(CatanEngine.computeLongestRoad(lrState, 0), 2);
  });

  it('completes a randomized AI-vs-AI game reaching target VP with valid actions', () => {
    const rng = makeSeededRng(53);
    let s = CatanEngine.createInitialState({ playerCount: 3, targetVp: 8 }, rng);
    let steps = 0;
    while (s.phase !== 'over' && steps < 900) {
      const actor = s.phase === 'discard' ? s.pendingDiscards[0].playerIdx : s.turnPlayer;
      const act = CatanEngine.getAiAction(s, actor);
      switch (act.type) {
        case 'setup_settlement': s = CatanEngine.placeSetupSettlement(s, actor, act.vertexId); break;
        case 'setup_road': s = CatanEngine.placeSetupRoad(s, actor, act.edgeId); break;
        case 'roll': s = CatanEngine.rollDice(s, rng); break;
        case 'discard': s = CatanEngine.discardResources(s, actor, act.discardMap); break;
        case 'robber': s = CatanEngine.moveRobber(s, act.hexIdx, act.victimIdx, rng); break;
        case 'road': s = CatanEngine.buildRoad(s, actor, act.edgeId); break;
        case 'settlement': s = CatanEngine.buildSettlement(s, actor, act.vertexId); break;
        case 'city': s = CatanEngine.upgradeCity(s, actor, act.vertexId); break;
        case 'trade': s = CatanEngine.bankTrade(s, actor, act.giveRes, act.getRes); break;
        case 'buyDev': s = CatanEngine.buyDevCard(s, actor, rng); break;
        case 'playDev': s = CatanEngine.playDevCard(s, actor, act.cardId, act.params); break;
        case 'end': s = CatanEngine.endTurn(s); break;
        default: assert.fail(`Unexpected Catan AI action: ${JSON.stringify(act)}`);
      }
      steps += 1;
    }
    assert.equal(s.phase, 'over', `Catan simulation should finish (steps=${steps}, phase=${s.phase})`);
    assert.ok(CatanEngine.computeVP(s, s.winnerIdx) >= 8);
  });
});

describe('ExplodingKittensEngine', () => {
  it('defines 12 card types and deals 1 Defuse + 4 safe cards with playerCount - 1 bombs', () => {
    assert.equal(ExplodingKittensEngine.CARD_TYPES.length, 12);
    for (const t of ExplodingKittensEngine.CARD_TYPES) {
      assert.ok(ExplodingKittensEngine.CARD_INFO[t], `Missing CARD_INFO for ${t}`);
    }
    for (const count of [2, 3, 4]) {
      const s = ExplodingKittensEngine.createInitialState({ playerCount: count, rng: makeSeededRng(61 + count) });
      assert.equal(s.players.length, count);
      for (let i = 0; i < count; i += 1) {
        assert.equal(s.hands[i].length, 5);
        assert.equal(s.hands[i].filter((c) => c.type === 'defuse').length, 1);
        assert.equal(s.hands[i].filter((c) => c.type === 'explode').length, 0);
      }
      const bombs = s.drawPile.filter((c) => c.type === 'explode').length;
      assert.equal(bombs, count - 1);
      assert.equal(ExplodingKittensEngine.getDangerPercent(s), Math.round((bombs / s.drawPile.length) * 100));
    }
  });

  it('supports skip, attack stacking, future private peek, shuffle, favor, nope cancel, and cat pair steal', () => {
    let s = ExplodingKittensEngine.createInitialState({ playerCount: 3, rng: makeSeededRng(67) });
    s.hands[0] = [
      { id: 'c_skip', type: 'skip' },
      { id: 'c_atk', type: 'attack' },
      { id: 'c_fut', type: 'future' },
      { id: 'c_shuf', type: 'shuffle' },
      { id: 'c_fav', type: 'favor' },
      { id: 'c_cat1', type: 'cat_pho' },
      { id: 'c_cat2', type: 'cat_pho' }
    ];
    s.hands[1] = [
      { id: 'p1_atk', type: 'attack' },
      { id: 'p1_nope', type: 'nope' },
      { id: 'p1_def', type: 'defuse' }
    ];
    s.hands[2] = [
      { id: 'p2_nope', type: 'nope' },
      { id: 'p2_cat', type: 'cat_tra' }
    ];

    // Future peek private to p0 only
    const fut = ExplodingKittensEngine.playCard(s, 0, 'c_fut');
    assert.equal(fut.ok, true);
    const view0 = ExplodingKittensEngine.getPlayerView(fut.state, s.players[0].id);
    const view1 = ExplodingKittensEngine.getPlayerView(fut.state, s.players[1].id);
    assert.equal(view0.peekCards.length, 3);
    assert.equal(view1.peekCards, null);
    assert.equal(view0.hand.length, 6);
    assert.equal(view1.hand.length, 3);
    assert.equal(view0.players[1].handCount, 3);
    assert.equal('hands' in view0, false);

    // Shuffle cancels with out-of-turn Nope
    const preShuffleTop = fut.state.drawPile.map((c) => c.id);
    const shuf = ExplodingKittensEngine.playCard(fut.state, 0, 'c_shuf', null, { rng: makeSeededRng(71) });
    assert.equal(shuf.ok, true);
    const noped = ExplodingKittensEngine.playCard(shuf.state, 1, 'p1_nope');
    assert.equal(noped.ok, true);
    assert.deepEqual(noped.state.drawPile.map((c) => c.id), preShuffleTop);

    // Favor steals from p2
    const fav = ExplodingKittensEngine.playCard(noped.state, 0, 'c_fav', 2, { rng: makeSeededRng(73) });
    assert.equal(fav.ok, true);
    assert.equal(fav.state.hands[2].length, 1);

    // Cat pair steals from p2
    const cat = ExplodingKittensEngine.playCatPair(fav.state, 0, 'c_cat1', 'c_cat2', 2, { rng: makeSeededRng(79) });
    assert.equal(cat.ok, true);
    assert.equal(cat.state.hands[2].length, 0);

    // Skip advances turn to p1
    const sk = ExplodingKittensEngine.playCard(cat.state, 0, 'c_skip');
    assert.equal(sk.ok, true);
    assert.equal(sk.state.turn, 1);

    // Attack stacking: p1 attacks p2 (2 turns); give p2 attack -> p0 gets 4 turns
    const atk1 = ExplodingKittensEngine.playCard(sk.state, 1, 'p1_atk');
    assert.equal(atk1.ok, true);
    assert.equal(atk1.state.turn, 2);
    assert.equal(atk1.state.turnsRemaining, 2);
    atk1.state.hands[2].push({ id: 'p2_atk', type: 'attack' });
    const atk2 = ExplodingKittensEngine.playCard(atk1.state, 2, 'p2_atk');
    assert.equal(atk2.ok, true);
    assert.equal(atk2.state.turn, 0);
    assert.equal(atk2.state.turnsRemaining, 4);
  });

  it('handles bomb draw -> defuse_place -> insertExplodeCard, elimination, last-alive win, and AI sims', () => {
    let s = ExplodingKittensEngine.createInitialState({ playerCount: 2, rng: makeSeededRng(83) });
    s.drawPile.push({ id: 'bomb_top', type: 'explode' });
    s.hands[0] = [{ id: 'def0', type: 'defuse' }];
    const defRes = ExplodingKittensEngine.drawCard(s, 0);
    assert.equal(defRes.ok, true);
    assert.equal(defRes.state.phase, 'defuse_place');
    assert.equal(defRes.state.pendingDefuse.playerIdx, 0);

    // Re-insert bomb right at index 0 (top of drawPile)
    const ins = ExplodingKittensEngine.insertExplodeCard(defRes.state, 0, 0);
    assert.equal(ins.ok, true);
    assert.equal(ins.state.phase, 'playing');
    assert.equal(ins.state.drawPile[ins.state.drawPile.length - 1].type, 'explode');
    assert.equal(ins.state.turn, 1);

    // p1 without Defuse explodes -> p0 wins immediately
    ins.state.hands[1] = [];
    const boom = ExplodingKittensEngine.drawCard(ins.state, 1);
    assert.equal(boom.ok, true);
    assert.equal(boom.state.players[1].alive, false);
    assert.equal(boom.state.phase, 'ended');
    assert.equal(boom.state.winner, 0);

    // AI-vs-AI simulation (3 players)
    const rng = makeSeededRng(89);
    let sim = ExplodingKittensEngine.createInitialState({ playerCount: 3, difficulty: 'hard', rng });
    let steps = 0;
    while (sim.phase !== 'ended' && steps < 400) {
      const idx = sim.phase === 'defuse_place' ? sim.pendingDefuse.playerIdx : sim.turn;
      const act = ExplodingKittensEngine.getBestAction(sim, idx, { rng });
      let res;
      if (act.type === 'play') {
        res = ExplodingKittensEngine.playCard(sim, idx, act.cardId, act.targetIdx ?? null, { rng });
      } else if (act.type === 'cat_pair') {
        res = ExplodingKittensEngine.playCatPair(sim, idx, act.cardId1, act.cardId2, act.targetIdx ?? null, { rng });
      } else if (act.type === 'draw') {
        res = ExplodingKittensEngine.drawCard(sim, idx);
      } else if (act.type === 'insert') {
        res = ExplodingKittensEngine.insertExplodeCard(sim, idx, act.depthIndex, { rng });
      } else {
        assert.fail(`Unexpected EK action: ${JSON.stringify(act)}`);
      }
      assert.equal(res.ok, true, `EK AI action failed: ${JSON.stringify(act)} -> ${res.error}`);
      sim = res.state;
      steps += 1;
    }
    assert.equal(sim.phase, 'ended');
    assert.equal(sim.players.filter((p) => p.alive).length, 1);
  });
});

describe('TruthOrDareEngine', () => {
  it('ships 6 topics, >= 180 unique curated Vietnamese cards (>=30/topic, >=15T & >=15D), and 12 penalties', () => {
    assert.equal(TruthOrDareEngine.TOPICS.length, 6);
    assert.equal(TruthOrDareEngine.PENALTIES.length, 12);
    assert.ok(TruthOrDareEngine.CARDS.length >= 180);

    const cardIds = new Set();
    const cardTexts = new Set();
    for (const c of TruthOrDareEngine.CARDS) {
      assert.equal(cardIds.has(c.id), false, `Duplicate card id ${c.id}`);
      assert.equal(cardTexts.has(c.text), false, `Duplicate card text: ${c.text}`);
      cardIds.add(c.id);
      cardTexts.add(c.text);
    }

    for (const t of TruthOrDareEngine.TOPICS) {
      const topicCards = TruthOrDareEngine.CARDS.filter((c) => c.topic === t.id);
      const truths = topicCards.filter((c) => c.type === 'truth');
      const dares = topicCards.filter((c) => c.type === 'dare');
      assert.ok(topicCards.length >= 30, `Topic ${t.id} has ${topicCards.length} cards`);
      assert.ok(truths.length >= 15, `Topic ${t.id} has ${truths.length} truths`);
      assert.ok(dares.length >= 15, `Topic ${t.id} has ${dares.length} dares`);
    }
  });

  it('avoids immediate spin repeats, exhausts & reshuffles cards without repeats, scores +1, and handles penalties', () => {
    const rng = makeSeededRng(97);
    let s = TruthOrDareEngine.createInitialState({ playerCount: 3, players: ['An', 'Bình', 'Chi'] });
    let prev = null;
    for (let i = 0; i < 15; i += 1) {
      const spun = TruthOrDareEngine.spinPicker(s, rng);
      assert.equal(spun.ok, true);
      if (prev !== null) {
        assert.notEqual(spun.state.currentPlayerIdx, prev, 'spinPicker repeated previous player');
      }
      prev = spun.state.currentPlayerIdx;
      s = spun.state;
    }

    // Topic & intensity filtering
    s = TruthOrDareEngine.setTopic(s, 'friends').state;
    s = TruthOrDareEngine.setIntensity(s, 'chill').state;
    const stats = TruthOrDareEngine.getPoolStats(s);
    assert.ok(stats.truthTotal > 0 && stats.dareTotal > 0);
    assert.equal(stats.total, stats.truthTotal + stats.dareTotal);

    // Exhaust all truths in this filtered pool with zero repeats, then wrap/reshuffle
    const seen = new Set();
    for (let i = 0; i < stats.truthTotal; i += 1) {
      const d = TruthOrDareEngine.drawPrompt(s, 'truth', rng);
      assert.equal(d.ok, true);
      assert.equal(seen.has(d.state.currentCard.id), false, 'drawPrompt repeated before exhausting pool');
      seen.add(d.state.currentCard.id);
      s = d.state;
    }
    const wrapped = TruthOrDareEngine.drawPrompt(s, 'truth', rng);
    assert.equal(wrapped.ok, true);
    assert.ok(seen.has(wrapped.state.currentCard.id));
    s = wrapped.state;

    // Complete prompt adds +1 score
    const activeIdx = s.currentPlayerIdx;
    const scoreBefore = s.players[activeIdx].score;
    const done = TruthOrDareEngine.completePrompt(s);
    assert.equal(done.ok, true);
    assert.equal(done.state.players[activeIdx].score, scoreBefore + 1);
    assert.equal(done.state.players[activeIdx].truths, 1);

    // Skip with penalty avoids consecutive duplicate penalty
    let penRes = TruthOrDareEngine.skipWithPenalty(done.state, rng);
    assert.equal(penRes.ok, true);
    const firstPenId = penRes.state.currentPenalty.id;
    assert.equal(penRes.state.players[activeIdx].skipped, 1);
    penRes = TruthOrDareEngine.skipWithPenalty(penRes.state, rng);
    assert.equal(penRes.ok, true);
    assert.notEqual(penRes.state.currentPenalty.id, firstPenId);
  });
});

describe('DetectiveEngine', () => {
  it('validates all 5 mystery cases with consistent IDs, cross-exams, and solutions', () => {
    assert.equal(DetectiveEngine.CASES.length, 5);
    const caseIds = new Set();
    for (const c of DetectiveEngine.CASES) {
      assert.equal(caseIds.has(c.id), false, `Duplicate case id ${c.id}`);
      caseIds.add(c.id);
      assert.equal(c.suspects.length, 5);
      assert.equal(c.clues.length, 5);
      assert.equal(c.weapons.length, 4);
      assert.equal(c.scenes.length, 4);
      assert.equal(c.motives.length, 4);
      assert.equal(c.hints.length, 3);

      const clueIds = new Set(c.clues.map((x) => x.id));
      const suspectIds = new Set(c.suspects.map((x) => x.id));
      const weaponIds = new Set(c.weapons.map((x) => x.id));
      const sceneIds = new Set(c.scenes.map((x) => x.id));
      const motiveIds = new Set(c.motives.map((x) => x.id));

      assert.equal(clueIds.size, 5);
      assert.equal(suspectIds.size, 5);
      assert.equal(weaponIds.size, 4);
      assert.equal(sceneIds.size, 4);
      assert.equal(motiveIds.size, 4);

      for (const sus of c.suspects) {
        assert.ok(sus.crossExam && sus.crossExam.length > 0, `${c.id}/${sus.id} missing crossExam`);
        assert.ok(clueIds.has(sus.crossExamClueId), `${c.id}/${sus.id} invalid crossExamClueId`);
      }

      assert.ok(suspectIds.has(c.solution.suspectId));
      assert.ok(weaponIds.has(c.solution.weaponId));
      assert.ok(sceneIds.has(c.solution.sceneId));
      assert.ok(motiveIds.has(c.solution.motiveId));
      assert.ok(c.solution.explanation && c.solution.explanation.length > 20);
    }
  });

  it('strips solution & unexamined details in getPublicView, cycles note marks, and enforces hints cap', () => {
    const c = DetectiveEngine.getCaseById('c1');
    let s = DetectiveEngine.createInitialState({ caseId: 'c1', difficulty: 'standard' });
    let view = DetectiveEngine.getPublicView(s);
    assert.equal('solution' in view, false);
    assert.equal(view.clues.every((cl) => cl.detail === null && cl.keyPoint === null), true);
    assert.equal(view.suspects.every((su) => su.crossExam === null), true);

    // Inspect one clue & interrogate one suspect
    s = DetectiveEngine.inspectClue(s, c.clues[0].id);
    s = DetectiveEngine.interrogateSuspect(s, c.suspects[0].id);
    view = DetectiveEngine.getPublicView(s);
    assert.equal(view.clues[0].detail, c.clues[0].detail);
    assert.equal(view.clues[1].detail, null);
    assert.equal(view.suspects[0].crossExam, c.suspects[0].crossExam);
    assert.equal(view.suspects[1].crossExam, null);

    // Reveal hints capped at 3
    for (let i = 0; i < 5; i += 1) s = DetectiveEngine.revealHint(s).state;
    assert.equal(s.hintsShown, 3);
    assert.equal(DetectiveEngine.getPublicView(s).hints.length, 3);

    // Note mark cycling: '' -> 'suspect' -> 'cleared' -> ''
    s = DetectiveEngine.setNoteMark(s, c.suspects[0].id);
    assert.equal(s.marks[c.suspects[0].id], 'suspect');
    s = DetectiveEngine.setNoteMark(s, c.suspects[0].id);
    assert.equal(s.marks[c.suspects[0].id], 'cleared');
    s = DetectiveEngine.setNoteMark(s, c.suspects[0].id);
    assert.equal(s.marks[c.suspects[0].id], undefined);
  });

  it('scores partial matches (0..4), awards S/A/B ranks, and enforces 1-attempt loss in expert mode', () => {
    const c = DetectiveEngine.getCaseById('c2');
    const wrong = {
      suspectId: c.suspects.find((x) => x.id !== c.solution.suspectId).id,
      weaponId: c.weapons.find((x) => x.id !== c.solution.weaponId).id,
      sceneId: c.scenes.find((x) => x.id !== c.solution.sceneId).id,
      motiveId: c.motives.find((x) => x.id !== c.solution.motiveId).id
    };

    // Rank S: 1st try, 0 hints
    let sS = DetectiveEngine.createInitialState({ caseId: 'c2', difficulty: 'standard' });
    const winS = DetectiveEngine.submitDeduction(sS, c.solution);
    assert.equal(winS.solved, true);
    assert.equal(winS.correctCount, 4);
    assert.equal(winS.rank, 'S');
    assert.ok(DetectiveEngine.getPublicView(winS.state).solution);

    // Rank A: 1st try with hint
    let sA1 = DetectiveEngine.revealHint(DetectiveEngine.createInitialState({ caseId: 'c2', difficulty: 'standard' })).state;
    assert.equal(DetectiveEngine.submitDeduction(sA1, c.solution).rank, 'A');

    // Partial match (2/4) + Rank A on 2nd try
    let sA2 = DetectiveEngine.createInitialState({ caseId: 'c2', difficulty: 'standard' });
    const p2 = DetectiveEngine.submitDeduction(sA2, {
      ...wrong,
      suspectId: c.solution.suspectId,
      weaponId: c.solution.weaponId
    });
    assert.equal(p2.correctCount, 2);
    assert.deepEqual(p2.matches, { suspect: true, weapon: true, scene: false, motive: false });
    assert.equal(p2.solved, false);
    assert.equal(DetectiveEngine.submitDeduction(p2.state, c.solution).rank, 'A');

    // Rank B on 3rd try
    let sB = DetectiveEngine.createInitialState({ caseId: 'c2', difficulty: 'standard' });
    sB = DetectiveEngine.submitDeduction(sB, wrong).state;
    sB = DetectiveEngine.submitDeduction(sB, wrong).state;
    const winB = DetectiveEngine.submitDeduction(sB, c.solution);
    assert.equal(winB.solved, true);
    assert.equal(winB.rank, 'B');

    // Expert mode: 1 wrong attempt -> immediate loss & reveals solution
    let sExp = DetectiveEngine.createInitialState({ caseId: 'c3', difficulty: 'expert' });
    assert.equal(sExp.maxAttempts, 1);
    const c3 = DetectiveEngine.getCaseById('c3');
    const expWrong = {
      suspectId: c3.suspects.find((x) => x.id !== c3.solution.suspectId).id,
      weaponId: c3.weapons[0].id,
      sceneId: c3.scenes[0].id,
      motiveId: c3.motives[0].id
    };
    const expRes = DetectiveEngine.submitDeduction(sExp, expWrong);
    assert.equal(expRes.solved, false);
    assert.equal(expRes.lost, true);
    assert.equal(expRes.state.status, 'lost');
    assert.ok(DetectiveEngine.getPublicView(expRes.state).solution);
  });
});

describe('table3d POV & N-gon extensions', () => {
  const ALL_MOODS = ['idle', 'active', 'thinking', 'win', 'alert', 'speaking', 'sleeping'];

  it('builds regular N-gon tables for 2..12 players with clamping, bottom Seat 0, finite SVG points, and symmetric yaw', () => {
    for (let n = 2; n <= 12; n += 1) {
      const poly = table3d.getTablePolygon(n);
      assert.equal(poly.sides, n, `Expected sides=${n}`);
      assert.equal(poly.seats.length, n, `Expected ${n} seats`);
      assert.equal(poly.vertices.length, n === 2 ? 4 : n, `Expected ${n === 2 ? 4 : n} vertices for N=${n}`);
      assert.ok(typeof poly.shapeName === 'string' && poly.shapeName.length > 0);
      assert.match(poly.clipPath, /^polygon\(.+\)$/);

      // All vertex coordinates finite
      for (const v of poly.vertices) {
        assert.ok(Number.isFinite(v.x) && Number.isFinite(v.y), `Non-finite vertex for N=${n}`);
      }
      // svgPoints & innerPoints parse as finite x,y pairs matching vertex count
      for (const [label, pts] of [['svgPoints', poly.svgPoints], ['innerPoints', poly.innerPoints]]) {
        const pairs = pts.trim().split(/\s+/);
        assert.equal(pairs.length, poly.vertices.length, `${label} pair count mismatch for N=${n}`);
        for (const pair of pairs) {
          const [xs, ys] = pair.split(',');
          const x = Number(xs);
          const y = Number(ys);
          assert.ok(Number.isFinite(x) && Number.isFinite(y), `Non-finite ${label} coord "${pair}" for N=${n}`);
        }
      }

      // Bottom horizontal edge for Seat 0
      const seat0 = poly.seats[0];
      assert.equal(seat0.isMe, true);
      assert.ok(Math.abs(seat0.edgeMidX - 100) <= 0.2, `Seat 0 edgeMidX=${seat0.edgeMidX} not centered for N=${n}`);
      assert.ok(seat0.edgeMidY > 100, `Seat 0 edgeMidY=${seat0.edgeMidY} not at bottom for N=${n}`);
      assert.equal(seat0.yawToLookDeg, 0);
      if (n === 2) {
        assert.equal(poly.vertices[2].y, poly.vertices[3].y, '2P bottom edge should be horizontal');
      } else {
        assert.equal(poly.vertices[n - 1].y, poly.vertices[0].y, `N=${n} bottom edge should be horizontal`);
      }

      // All seat fields finite and only seat 0 is isMe
      for (let i = 0; i < n; i += 1) {
        const s = poly.seats[i];
        assert.equal(s.index, i);
        assert.equal(s.isMe, i === 0);
        assert.ok(Number.isFinite(s.edgeMidX) && Number.isFinite(s.edgeMidY));
        assert.ok(Number.isFinite(s.angleDeg) && Number.isFinite(s.yawToLookDeg));
        assert.ok(s.yawToLookDeg >= -75 && s.yawToLookDeg <= 75, `yaw out of range for N=${n} seat ${i}`);
      }

      // Symmetric yawToLookDeg across left/right seats with 0° directly opposite
      if (n === 2) {
        assert.equal(poly.seats[1].yawToLookDeg, 0);
      } else {
        for (let i = 1; i < n - i; i += 1) {
          assert.equal(
            poly.seats[i].yawToLookDeg,
            -poly.seats[n - i].yawToLookDeg,
            `Yaw symmetry broken for N=${n} seats ${i} & ${n - i}`
          );
        }
        if (n % 2 === 0) {
          assert.equal(poly.seats[n / 2].yawToLookDeg, 0, `Middle opposite seat should be 0° for even N=${n}`);
        }
      }
    }

    // Clamping < 2 -> 2 and > 12 -> 12 (plus invalid & fractional values)
    for (const low of [-10, 0, 1, 1.9, NaN, null, undefined]) {
      assert.equal(table3d.getTablePolygon(low).sides, 2, `Expected clamp(${String(low)}) === 2`);
    }
    for (const high of [13, 20, 999]) {
      assert.equal(table3d.getTablePolygon(high).sides, 12, `Expected clamp(${high}) === 12`);
    }
    assert.equal(table3d.getTablePolygon(5.8).sides, 5);
  });

  it('renders stick-figure SVGs for all 6 personas × 7 moods, sleeping zZz, speaking arcs, holdingCards, alive:false, and zero external URLs', () => {
    for (const persona of table3d.CHARACTERS) {
      const rendered = new Set();
      for (const mood of ALL_MOODS) {
        const svg = table3d.renderStickFigureSvg(persona.id, mood);
        assert.match(svg, /^<svg\b[^>]*viewBox="0 0 80 72"/);
        assert.match(svg, /<\/svg>\s*$/);
        assert.equal(/https?:\/\//i.test(svg), false, `${persona.id}/${mood} external URL`);
        assert.equal(/xlink:href/i.test(svg), false, `${persona.id}/${mood} xlink:href`);
        assert.equal(/url\s*\(/i.test(svg), false, `${persona.id}/${mood} url()`);
        rendered.add(svg);

        if (mood === 'sleeping') {
          assert.match(svg, /stick-sleep-zzz/, `${persona.id} sleeping missing zZz group`);
          assert.match(svg, />z<\/text>[\s\S]*>Z<\/text>[\s\S]*>z<\/text>/);
        } else {
          assert.equal(/stick-sleep-zzz/.test(svg), false, `${persona.id}/${mood} must not show zZz`);
        }

        if (mood === 'speaking') {
          assert.match(svg, /stick-voice-waves/, `${persona.id} speaking missing voice arcs`);
        } else {
          assert.equal(/stick-voice-waves/.test(svg), false, `${persona.id}/${mood} must not show voice arcs`);
        }
      }
      assert.equal(rendered.size, ALL_MOODS.length, `${persona.id} should produce distinct SVGs per mood`);

      // opts.speaking forces voice arcs even when mood is idle
      const forcedSpeak = table3d.renderStickFigureSvg(persona.id, 'idle', { speaking: true });
      assert.match(forcedSpeak, /stick-voice-waves/);

      // holdingCards: true draws mini fanned cards (3 rotated rects)
      const idlePlain = table3d.renderStickFigureSvg(persona.id, 'idle', { holdingCards: false });
      const withCards = table3d.renderStickFigureSvg(persona.id, 'idle', { holdingCards: true });
      assert.notEqual(withCards, idlePlain);
      assert.match(withCards, /rotate\(-18\)/);
      assert.match(withCards, /rotate\(14\)/);

      // alive: false renders faded ghost with X-eyes, no zZz, no voice arcs, no held cards
      const deadSvg = table3d.renderStickFigureSvg(persona.id, 'speaking', {
        alive: false,
        holdingCards: true,
        speaking: true,
        color: '#FF0000'
      });
      assert.match(deadSvg, /opacity="0\.52"/);
      assert.equal(/stick-voice-waves/.test(deadSvg), false);
      assert.equal(/stick-sleep-zzz/.test(deadSvg), false);
      assert.equal(/rotate\(-18\)/.test(deadSvg), false);
      assert.equal(/https?:\/\//i.test(deadSvg), false);

      // alive: false during sleeping mood also omits zZz
      const deadSleep = table3d.renderStickFigureSvg(persona.id, 'sleeping', { alive: false });
      assert.equal(/stick-sleep-zzz/.test(deadSleep), false);

      // Custom ring color when alive
      const ringed = table3d.renderStickFigureSvg(persona.id, 'active', { color: '#2FA37A' });
      assert.match(ringed, /stroke="#2FA37A"/);
    }

    // renderCharacterSvg delegates identically to renderStickFigureSvg
    assert.equal(
      table3d.renderCharacterSvg('heroine', 'win'),
      table3d.renderStickFigureSvg('heroine', 'win')
    );
    assert.equal(
      table3d.renderStickFigureSvg('unknown_persona', 'idle'),
      table3d.renderStickFigureSvg('scholar', 'idle')
    );
  });

  it('clamps POV camera yaw [-75, 75] & pitch [-12, 24] and computes isTurned & parallax shifts', () => {
    const center = table3d.getPovCameraTransform(0, 0);
    assert.deepEqual(center, {
      yaw: 0,
      pitch: 0,
      bgShiftPx: -0,
      seatsShiftPx: -0,
      tableShiftPx: -0,
      isTurned: false
    });

    const lowClamp = table3d.getPovCameraTransform(-140, -50);
    assert.equal(lowClamp.yaw, -75);
    assert.equal(lowClamp.pitch, -12);
    assert.equal(lowClamp.isTurned, true);
    assert.ok(lowClamp.bgShiftPx > 0 && lowClamp.seatsShiftPx > 0 && lowClamp.tableShiftPx > 0);

    const highClamp = table3d.getPovCameraTransform(180, 90);
    assert.equal(highClamp.yaw, 75);
    assert.equal(highClamp.pitch, 24);
    assert.equal(highClamp.isTurned, true);
    assert.ok(highClamp.bgShiftPx < 0 && highClamp.seatsShiftPx < 0 && highClamp.tableShiftPx < 0);

    // isTurned boundary at |yaw| === 14 vs 15
    assert.equal(table3d.getPovCameraTransform(14, 0).isTurned, false);
    assert.equal(table3d.getPovCameraTransform(-14, 0).isTurned, false);
    assert.equal(table3d.getPovCameraTransform(15, 0).isTurned, true);
    assert.equal(table3d.getPovCameraTransform(-15, 0).isTurned, true);

    // Non-finite inputs default safely to 0
    const bad = table3d.getPovCameraTransform(NaN, Infinity);
    assert.equal(bad.yaw, 0);
    assert.equal(bad.pitch, 0);
    assert.equal(bad.isTurned, false);
  });

  it('renders extruded 3D polygon table SVGs for 2..12 players with clamping and zero external URLs', () => {
    for (let n = 2; n <= 12; n += 1) {
      const svg = table3d.renderPolygonTableSvg(n, '#2E7D5B');
      assert.match(svg, new RegExp(`^<svg\\b[^>]*viewBox="0 0 200 200"[^>]*data-sides="${n}"`));
      assert.match(svg, /<\/svg>\s*$/);
      assert.match(svg, /stroke="#2E7D5B"/);
      assert.equal(/https?:\/\//i.test(svg), false);
      assert.equal(/url\s*\(/i.test(svg), false);

      const expectedVertices = n === 2 ? 4 : n;
      const circleCount = (svg.match(/<circle\b/g) || []).length;
      const lineCount = (svg.match(/<line\b/g) || []).length;
      const polygonCount = (svg.match(/<polygon\b/g) || []).length;
      assert.equal(circleCount, expectedVertices, `Expected ${expectedVertices} corner studs for N=${n}`);
      assert.equal(lineCount, n, `Expected ${n} seat notches for N=${n}`);
      assert.equal(polygonCount, 5, `Expected 5 layered polygons for N=${n}`);
    }

    assert.match(table3d.renderPolygonTableSvg(0), /data-sides="2"/);
    assert.match(table3d.renderPolygonTableSvg(25), /data-sides="12"/);
    assert.match(table3d.renderPolygonTableSvg(4, '   '), /stroke="#B7832B"/);
  });
});

describe('fx3d', () => {
  it('defines FACE_ROTATIONS for 1..6 and BAUCUA_FACES for all 6 mascots', () => {
    const faceKeys = Object.keys(fx3d.FACE_ROTATIONS).map(Number).sort((a, b) => a - b);
    assert.deepEqual(faceKeys, [1, 2, 3, 4, 5, 6]);
    const seenPairs = new Set();
    for (const k of faceKeys) {
      const rot = fx3d.FACE_ROTATIONS[k];
      assert.ok(Number.isFinite(rot.x) && Number.isFinite(rot.y), `Invalid rotation for face ${k}`);
      const sig = `${rot.x},${rot.y}`;
      assert.equal(seenPairs.has(sig), false, `Duplicate rotation angle ${sig}`);
      seenPairs.add(sig);
    }

    const expectedMascots = ['nai', 'bau', 'ga', 'ca', 'cua', 'tom'];
    assert.deepEqual(Object.keys(fx3d.BAUCUA_FACES).sort(), [...expectedMascots].sort());
    for (const m of expectedMascots) {
      const entry = fx3d.BAUCUA_FACES[m];
      assert.ok(entry.icon && entry.label && entry.bg, `Incomplete mascot entry for ${m}`);
    }
  });

  it('normalizes ivory, brass, and baucua dice specs with clamping and max-3 limit', () => {
    // Ivory default & brass theme
    const ivory = fx3d.normalizeDiceSpec([1, 6]);
    assert.equal(ivory.theme, 'ivory');
    assert.equal(ivory.fromSeatIndex, 0);
    assert.deepEqual(ivory.dice, [
      { kind: 'pip', value: 1 },
      { kind: 'pip', value: 6 }
    ]);

    const brass = fx3d.normalizeDiceSpec([2, 5], { theme: 'brass', fromSeatIndex: 3 });
    assert.equal(brass.theme, 'brass');
    assert.equal(brass.fromSeatIndex, 3);
    assert.deepEqual(brass.dice, [
      { kind: 'pip', value: 2 },
      { kind: 'pip', value: 5 }
    ]);

    // Clamping < 1 -> 1, > 6 -> 6, string numbers, max 3 dice
    const clamped = fx3d.normalizeDiceSpec([0, 99, '4', 3]);
    assert.equal(clamped.dice.length, 3);
    assert.deepEqual(clamped.dice, [
      { kind: 'pip', value: 1 },
      { kind: 'pip', value: 6 },
      { kind: 'pip', value: 4 }
    ]);

    // Empty / invalid input falls back to single 1
    assert.deepEqual(fx3d.normalizeDiceSpec([]).dice, [{ kind: 'pip', value: 1 }]);
    assert.equal(fx3d.normalizeDiceSpec(5, { theme: 'unknown' }).theme, 'ivory');
    assert.deepEqual(fx3d.normalizeDiceSpec('bad').dice, [{ kind: 'pip', value: 1 }]);

    // Bầu Cua mascot strings (with & without Vietnamese diacritics)
    const bc = fx3d.normalizeDiceSpec(['Bầu', 'CÁ', 'tôm']);
    assert.equal(bc.theme, 'baucua');
    assert.deepEqual(bc.dice.map((d) => d.key), ['bau', 'ca', 'tom']);
    assert.ok(bc.dice.every((d) => d.kind === 'baucua' && d.icon && d.label && d.bg));

    // Bầu Cua numeric mapping & unknown string fallback
    const bcNum = fx3d.normalizeDiceSpec([1, 6, 'unknown'], { theme: 'baucua' });
    assert.equal(bcNum.theme, 'baucua');
    assert.deepEqual(bcNum.dice.map((d) => d.key), ['nai', 'tom', 'nai']);
  });

  it('normalizes card specs with safe defaults, truncation, actions, and seat origins', () => {
    const fromStr = fx3d.normalizeCardSpec('Cơ hội');
    assert.deepEqual(fromStr, {
      label: 'Cơ hội',
      sublabel: '',
      color: '#B5422E',
      icon: '',
      faceDown: false,
      from: 'me',
      action: 'play'
    });

    const longObj = fx3d.normalizeCardSpec(
      {
        label: 'A'.repeat(40),
        sublabel: 'B'.repeat(40),
        color: '#1E6B58',
        icon: '🃏🃏🃏🃏🃏🃏',
        faceDown: 1
      },
      { action: 'FLIP', from: 'top' }
    );
    assert.equal(longObj.label.length, 28);
    assert.equal(longObj.sublabel.length, 28);
    assert.equal(longObj.color, '#1E6B58');
    assert.equal(longObj.icon.length, 8);
    assert.equal(longObj.faceDown, true);
    assert.equal(longObj.action, 'flip');
    assert.equal(longObj.from, 'top');

    // Numeric seat index & draw action
    const seatSpec = fx3d.normalizeCardSpec(null, { action: 'draw', from: 2 });
    assert.equal(seatSpec.label, 'Bài');
    assert.equal(seatSpec.action, 'draw');
    assert.equal(seatSpec.from, 2);

    // Invalid action/from fall back safely
    const fallback = fx3d.normalizeCardSpec({ color: '   ' }, { action: 'explode', from: 'corner' });
    assert.equal(fallback.color, '#B5422E');
    assert.equal(fallback.action, 'play');
    assert.equal(fallback.from, 'me');
  });

  it('treats rollDice3D, throwCard3D, and clearFx as safe no-ops in Node 22', () => {
    const mockLayer = { innerHTML: '<div>old</div>' };
    assert.doesNotThrow(() => fx3d.rollDice3D(null, [1, 2]));
    assert.doesNotThrow(() => fx3d.rollDice3D(mockLayer, [3, 6], { theme: 'brass' }));
    assert.doesNotThrow(() => fx3d.throwCard3D(undefined, { label: 'UNO' }));
    assert.doesNotThrow(() => fx3d.throwCard3D(mockLayer, 'Bầu Cua', { action: 'flip', from: 'left' }));
    assert.doesNotThrow(() => fx3d.clearFx(null));
    assert.doesNotThrow(() => fx3d.clearFx({}));
    assert.doesNotThrow(() => fx3d.clearFx(mockLayer));
    assert.equal(mockLayer.innerHTML, '');
  });
});

describe('cardStack3d', () => {
  it('preserves exact drop coordinates with flick momentum and clamps bounds', () => {
    const exact = cardStack3d.computeDropPlacement([], { xPct: 42, yPct: 55, rotDeg: 9.5, vx: 0, vy: 0 });
    assert.equal(exact.xPct, 42);
    assert.equal(exact.yPct, 55);
    assert.equal(exact.rotDeg, 9.5);
    assert.equal(exact.layer, 0);
    assert.equal(exact.overlapCount, 0);
    assert.equal(exact.zPx, 0);

    const flicked = cardStack3d.computeDropPlacement([], { xPct: 50, yPct: 50, vx: 25, vy: -50, rotDeg: -12 });
    assert.equal(flicked.xPct, 51);
    assert.equal(flicked.yPct, 48);
    assert.equal(flicked.rotDeg, -12);

    const clampedHigh = cardStack3d.computeDropPlacement([], { xPct: 140, yPct: 140, vx: 500, vy: 500, rotDeg: 90 });
    assert.equal(clampedHigh.xPct, 86);
    assert.equal(clampedHigh.yPct, 82);
    assert.equal(clampedHigh.rotDeg, 28);

    const clampedLow = cardStack3d.computeDropPlacement([], { xPct: -20, yPct: -10, vx: -500, vy: -500, rotDeg: -90 });
    assert.equal(clampedLow.xPct, 14);
    assert.equal(clampedLow.yPct, 18);
    assert.equal(clampedLow.rotDeg, -28);
  });

  it('auto-scatters deterministically within center bounds when drop coords are omitted', () => {
    const p1a = cardStack3d.computeDropPlacement([], { seed: 7 });
    const p1b = cardStack3d.computeDropPlacement([], { seed: 7 });
    assert.deepEqual(p1a, p1b);
    assert.ok(p1a.xPct >= 36 && p1a.xPct <= 64, `xPct out of range: ${p1a.xPct}`);
    assert.ok(p1a.yPct >= 36 && p1a.yPct <= 62, `yPct out of range: ${p1a.yPct}`);
    assert.ok(p1a.rotDeg >= -22 && p1a.rotDeg <= 22, `rotDeg out of range: ${p1a.rotDeg}`);

    const p2 = cardStack3d.computeDropPlacement([], { seed: 13 });
    assert.notDeepEqual(p1a, p2);
    assert.ok(p2.xPct >= 36 && p2.xPct <= 64);
    assert.ok(p2.yPct >= 36 && p2.yPct <= 62);
  });

  it('grows zPx when cards overlap near the same spot and caps height at 52', () => {
    const items = [];
    for (let i = 0; i < 6; i += 1) {
      const p = cardStack3d.computeDropPlacement(items, { xPct: 50, yPct: 50, rotDeg: 0 });
      if (i > 0) {
        assert.ok(p.zPx > items[i - 1].zPx, `zPx should grow on overlap at index ${i}`);
      }
      items.push(p);
    }

    const far = cardStack3d.computeDropPlacement(items, { xPct: 14, yPct: 18, rotDeg: 0 });
    assert.equal(far.overlapCount, 0);
    assert.ok(far.zPx < items[items.length - 1].zPx);

    const tallStack = Array.from({ length: 40 }, () => ({ xPct: 50, yPct: 50 }));
    const capped = cardStack3d.computeDropPlacement(tallStack, { xPct: 50, yPct: 50, rotDeg: 0 });
    assert.ok(capped.zPx <= 52, `zPx ${capped.zPx} must be capped at 52`);
    assert.equal(capped.zPx, 52);
  });

  it('manages createPile({ maxVisible: 4 }) with trimming, raised stack base, and clear()', () => {
    const pile = cardStack3d.createPile({ maxVisible: 4, cardWidth: 50, cardHeight: 70 });
    assert.equal(pile.items.length, 0);
    assert.equal(pile.getItems().length, 0);
    assert.equal(pile.getHeight(), 0);

    const e1 = pile.push({ label: 'Card 1' }, { xPct: 50, yPct: 50, rotDeg: 0 });
    pile.push({ label: 'Card 2' }, { xPct: 50, yPct: 50, rotDeg: 0 });
    pile.push({ label: 'Card 3' }, { xPct: 50, yPct: 50, rotDeg: 0 });
    const e4 = pile.push({ label: 'Card 4' }, { xPct: 50, yPct: 50, rotDeg: 0 });
    assert.equal(pile.items.length, 4);
    assert.equal(pile.getItems().length, 4);
    assert.equal(pile.getHeight(), e4.zPx);
    assert.ok(pile.getHeight() > 0);

    const hBeforeTrim = pile.getHeight();
    const e5 = pile.push({ label: 'Card 5' }, { xPct: 50, yPct: 50, rotDeg: 0 });
    assert.equal(pile.items.length, 4, 'Visible pile must stay capped at maxVisible=4');
    assert.equal(pile.getItems().length, 4);
    assert.equal(pile.items.some((it) => it.uid === e1.uid), false, 'Oldest card must be trimmed');
    assert.equal(pile.items[pile.items.length - 1].uid, e5.uid);
    assert.ok(e5.zPx > hBeforeTrim, 'Stack base height must rise as 5th card lands over full cap');
    assert.equal(pile.getHeight(), e5.zPx);

    // Mutating returned getItems() snapshot must not mutate pile internals
    const snap = pile.getItems();
    snap[0].label = 'TAMPERED';
    assert.notEqual(pile.items[0].label, 'TAMPERED');

    pile.clear();
    assert.equal(pile.items.length, 0);
    assert.equal(pile.getItems().length, 0);
    assert.equal(pile.getHeight(), 0);
  });

  it('treats renderInto(null) and attachDraggableCard(null) as safe Node 22 no-ops', () => {
    const pile = cardStack3d.createPile({ maxVisible: 4 });
    pile.push({ label: 'Safe' }, { xPct: 50, yPct: 50 });
    assert.doesNotThrow(() => pile.renderInto(null));
    assert.doesNotThrow(() => pile.renderInto(undefined));
    const detach = cardStack3d.attachDraggableCard(null);
    assert.equal(typeof detach, 'function');
    assert.doesNotThrow(() => detach());
  });
});

describe('models3d', () => {
  it('renders valid cel-shaded inline SVG markup across all 8 3D renderers with zero external URLs', () => {
    const svgOutputs = [
      ['house', models3d.renderMonopolyHouse3D()],
      ['house-custom', models3d.renderMonopolyHouse3D('#1D6FE0')],
      ['hotel', models3d.renderMonopolyHotel3D()],
      ['hotel-custom', models3d.renderMonopolyHotel3D('#7C3AED')],
      ['pawn-idle', models3d.renderPawn3D('#D9362B', 'P1', false)],
      ['pawn-active', models3d.renderPawn3D('#1F9D55', 'P2', true)],
      ['cash-low', models3d.renderCashStack3D(100)],
      ['cash-mid', models3d.renderCashStack3D(600)],
      ['cash-std', models3d.renderCashStack3D(1500)],
      ['cash-high', models3d.renderCashStack3D(2500)]
    ];
    for (const [name, svg] of svgOutputs) {
      assert.match(svg, /^<svg\b[^>]*aria-hidden="true"/, `${name} must start with <svg>`);
      assert.match(svg, /<\/svg>\s*$/, `${name} must close </svg>`);
      assert.equal(/https?:\/\//i.test(svg), false, `${name} must not contain http(s)://`);
      assert.equal(/url\s*\(/i.test(svg), false, `${name} must not contain url(`);
    }

    const terrains = ['wood', 'brick', 'sheep', 'wheat', 'ore', 'desert'];
    const terrainSet = new Set();
    const groupOutputs = [
      ['settlement', models3d.renderCatanSettlement3D(10, 20, '#D9362B')],
      ['city', models3d.renderCatanCity3D(30, 40, '#1D6FE0')],
      ['robber', models3d.renderCatanRobber3D(50, 60)],
      ['terrain-fallback', models3d.renderCatanTerrain3D('unknown', 0, 0)]
    ];
    for (const t of terrains) {
      const markup = models3d.renderCatanTerrain3D(t, 25, 35);
      terrainSet.add(markup);
      groupOutputs.push([`terrain-${t}`, markup]);
    }
    assert.equal(terrainSet.size, terrains.length, 'Each of the 6 Catan terrains should render distinct markup');

    for (const [name, g] of groupOutputs) {
      assert.match(g, /^<g\b[^>]*transform="translate\(/, `${name} must start with <g transform>`);
      assert.match(g, /<\/g>\s*$/, `${name} must close </g>`);
      assert.equal(/https?:\/\//i.test(g), false, `${name} must not contain http(s)://`);
      assert.equal(/url\s*\(/i.test(g), false, `${name} must not contain url(`);
    }

    // Unsafe color values must be sanitized out
    const sanitized = models3d.renderMonopolyHouse3D('url(https://evil.example/x)');
    assert.equal(/https?:\/\//i.test(sanitized), false);
    assert.equal(/url\s*\(/i.test(sanitized), false);
  });

  it('clamps getDeckLayerCount to 0 for non-positive counts and 1..maxLayers for positive counts', () => {
    assert.equal(models3d.getDeckLayerCount(0, 10), 0);
    assert.equal(models3d.getDeckLayerCount(-5, 10), 0);
    assert.equal(models3d.getDeckLayerCount(Number.NaN, 10), 0);
    assert.equal(models3d.getDeckLayerCount(1, 10), 1);
    assert.equal(models3d.getDeckLayerCount(5, 10), 1);
    assert.equal(models3d.getDeckLayerCount(6, 10), 2);
    assert.equal(models3d.getDeckLayerCount(25, 10), 5);
    assert.equal(models3d.getDeckLayerCount(200, 10), 10);
    assert.equal(models3d.getDeckLayerCount(200, 4), 4);
    for (const n of [1, 3, 12, 37, 999]) {
      const layers = models3d.getDeckLayerCount(n, 7);
      assert.ok(Number.isInteger(layers));
      assert.ok(layers >= 1 && layers <= 7);
    }
  });
});

describe('voice', () => {
  it('behaves safely in Node 22 with unsupported navigator, clean state shape, and non-throwing controls', async () => {
    assert.equal(voice.isSupported(), false);

    const initial = voice.getState();
    assert.deepEqual(Object.keys(initial).sort(), [
      'activePeers',
      'micOn',
      'remoteStates',
      'roomConnected',
      'speakerMuted',
      'speaking',
      'supported'
    ].sort());
    assert.equal(initial.supported, false);
    assert.equal(initial.micOn, false);
    assert.equal(initial.speaking, false);
    assert.equal(initial.speakerMuted, false);
    assert.equal(initial.roomConnected, false);
    assert.equal(initial.activePeers, 0);
    assert.deepEqual(initial.remoteStates, {});

    // toggleMic returns graceful unsupported result without throwing
    const micRes = await voice.toggleMic();
    assert.equal(micRes.ok, false);
    assert.equal(micRes.micOn, false);
    assert.ok(typeof micRes.message === 'string' && micRes.message.length > 0);
    assert.equal(voice.getState().micOn, false);

    // toggleSpeakerMute toggles cleanly and notifies listener
    const updates = [];
    const unsub = voice.onStateChange((st) => updates.push(st));
    assert.deepEqual(voice.toggleSpeakerMute(), { speakerMuted: true });
    assert.equal(voice.getState().speakerMuted, true);
    assert.deepEqual(voice.toggleSpeakerMute(), { speakerMuted: false });
    assert.equal(voice.getState().speakerMuted, false);
    assert.equal(updates.length, 2);
    unsub();
    voice.toggleSpeakerMute();
    voice.toggleSpeakerMute();
    assert.equal(updates.length, 2, 'Unsubscribed listener must not receive further updates');

    // attachRoom handles null/non-room and mock room lifecycle cleanly
    const detachNull = voice.attachRoom(null);
    assert.equal(typeof detachNull, 'function');
    assert.doesNotThrow(() => detachNull());
    assert.equal(voice.getState().roomConnected, false);

    let onVoiceCb = null;
    let unsubCalled = false;
    const detachMock = voice.attachRoom({
      isRoom: true,
      onIncomingCall: () => () => {},
      onVoiceState: (cb) => {
        onVoiceCb = cb;
        return () => { unsubCalled = true; };
      },
      onPlayersChange: () => () => {}
    });
    assert.equal(voice.getState().roomConnected, true);
    onVoiceCb('p2', { micOn: true, speaking: true });
    const snap = voice.getState();
    assert.deepEqual(snap.remoteStates, { p2: { micOn: true, speaking: true } });
    // Mutating returned snapshot must not corrupt internal state
    snap.remoteStates.p2.speaking = false;
    assert.equal(voice.getState().remoteStates.p2.speaking, true);

    detachMock();
    assert.equal(unsubCalled, true);
    assert.equal(voice.getState().roomConnected, false);
    assert.deepEqual(voice.getState().remoteStates, {});

    // stop() never throws and leaves voice state clean
    assert.doesNotThrow(() => voice.stop());
    assert.equal(voice.getState().micOn, false);
    assert.equal(voice.getState().speaking, false);
  });
});


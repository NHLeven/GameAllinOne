import { werewolfGame } from '../games/werewolf.js';
import { spyfallGame } from '../games/spyfall.js';
import { codenamesGame } from '../games/codenames.js';
import { unoGame } from '../games/uno.js';
import { oanquanGame } from '../games/oanquan.js';
import { coganhGame } from '../games/coganh.js';
import { cohumGame } from '../games/cohum.js';
import { baucuaGame } from '../games/baucua.js';
import { chessGame } from '../games/chess.js';
import { xiangqiGame } from '../games/xiangqi.js';
import { caroGame } from '../games/caro.js';
import { ludoGame } from '../games/ludo.js';
import { reversiGame } from '../games/reversi.js';
import { checkersGame } from '../games/checkers.js';

export const GAME_LIST = [
  werewolfGame,
  spyfallGame,
  codenamesGame,
  unoGame,
  oanquanGame,
  coganhGame,
  cohumGame,
  baucuaGame,
  chessGame,
  xiangqiGame,
  caroGame,
  ludoGame,
  reversiGame,
  checkersGame
];

export function getGameById(id) {
  return GAME_LIST.find((g) => g && g.id === id) || null;
}

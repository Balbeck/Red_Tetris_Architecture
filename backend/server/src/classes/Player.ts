import { IPlayer } from '../Interfaces_DTO/interfaces/IPlayer';
import { CellType } from '../Interfaces_DTO/interfaces/IPiece';

const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;

function createEmptyBoard(): CellType[][] {
  return Array.from({ length: BOARD_HEIGHT }, () =>
    Array(BOARD_WIDTH).fill(CellType.EMPTY)
  );
}

export class Player implements IPlayer {
  public socketId: string;
  public name: string;
  public board: CellType[][];
  public isAlive: boolean;
  public isHost: boolean;

  constructor(socketId: string, name: string, isHost: boolean = false) {
    this.socketId = socketId;
    this.name = name;
    this.board = createEmptyBoard();
    this.isAlive = true;
    this.isHost = isHost;
  }

  public toPublic() {
    return {
      name: this.name,
      isHost: this.isHost,
      isAlive: this.isAlive,
    };
  }

  /**
   * Calculate the height of each column (spectrum) from the board
   * Returns an array of heights for each column (0-10)
   */
  public getSpectrum(): number[] {
    const spectrum: number[] = new Array(BOARD_WIDTH).fill(0);

    for (let col = 0; col < BOARD_WIDTH; col++) {
      for (let row = BOARD_HEIGHT - 1; row >= 0; row--) {
        if (this.board[row][col] !== CellType.EMPTY) {
          spectrum[col] = BOARD_HEIGHT - row;
          break;
        }
      }
    }

    return spectrum;
  }
}

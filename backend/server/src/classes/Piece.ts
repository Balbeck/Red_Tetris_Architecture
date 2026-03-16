import { IPiece, TetrominoType, IPieceShape } from '../Interfaces_DTO/interfaces/IPiece';

const TETROMINOES: Record<TetrominoType, { shape: IPieceShape; color: string }> = {
  [TetrominoType.I]: {
    shape: [[1, 1, 1, 1]],
    color: '#00f0f0',
  },
  [TetrominoType.O]: {
    shape: [
      [1, 1],
      [1, 1],
    ],
    color: '#f0f000',
  },
  [TetrominoType.T]: {
    shape: [
      [0, 1, 0],
      [1, 1, 1],
    ],
    color: '#a000f0',
  },
  [TetrominoType.S]: {
    shape: [
      [0, 1, 1],
      [1, 1, 0],
    ],
    color: '#00f000',
  },
  [TetrominoType.Z]: {
    shape: [
      [1, 1, 0],
      [0, 1, 1],
    ],
    color: '#f00000',
  },
  [TetrominoType.J]: {
    shape: [
      [1, 0, 0],
      [1, 1, 1],
    ],
    color: '#0000f0',
  },
  [TetrominoType.L]: {
    shape: [
      [0, 0, 1],
      [1, 1, 1],
    ],
    color: '#f0a000',
  },
};

export class Piece implements IPiece {
  public type: TetrominoType;
  public shape: IPieceShape;
  public color: string;
  public position: { x: number; y: number };

  constructor(type: TetrominoType) {
    this.type = type;
    this.shape = TETROMINOES[type].shape;
    this.color = TETROMINOES[type].color;
    this.position = { x: 3, y: 0 };
  }

  public static random(): Piece {
    const types = Object.values(TetrominoType);
    const randomType = types[Math.floor(Math.random() * types.length)];
    return new Piece(randomType);
  }
}

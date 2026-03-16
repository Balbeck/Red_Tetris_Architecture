import type { IPieceData, TetriminoType, IPosition, PieceShape } from '../types';
import { TETRIMINO_SHAPES, TETRIMINO_COLORS, BOARD_WIDTH } from '../types/constants';

export const getShape = (type: TetriminoType, rotation: number): PieceShape => {
  const rotations = TETRIMINO_SHAPES[type];
  return rotations[rotation % rotations.length];
};

export const getSpawnPosition = (type: TetriminoType): IPosition => {
  const shape = getShape(type, 0);
  return { x: Math.floor((BOARD_WIDTH - shape[0].length) / 2), y: 0 };
};

export const rotatePiece = (piece: IPieceData): IPieceData => {
  const rotations = TETRIMINO_SHAPES[piece.type];
  const nextRotation = (piece.rotation + 1) % rotations.length;
  return {
    ...piece,
    rotation: nextRotation,
    shape: rotations[nextRotation],
  };
};

export const movePiece = (piece: IPieceData, dx: number, dy: number): IPieceData => ({
  ...piece,
  position: { x: piece.position.x + dx, y: piece.position.y + dy },
});

export const createPieceFromServer = (serverPiece: {
  type: TetriminoType;
  shape?: PieceShape;
  position?: IPosition;
  rotation?: number;
  color?: string;
}): IPieceData => {
  const rotation = serverPiece.rotation ?? 0;
  return {
    type: serverPiece.type,
    shape: serverPiece.shape ?? getShape(serverPiece.type, rotation),
    position: serverPiece.position ?? getSpawnPosition(serverPiece.type),
    rotation,
    color: serverPiece.color ?? TETRIMINO_COLORS[serverPiece.type],
  };
};

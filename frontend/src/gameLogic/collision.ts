import type { BoardGrid, IPieceData, IPosition } from '../types';
import { BOARD_WIDTH, BOARD_HEIGHT } from '../types/constants';

export const isValidPosition = (board: BoardGrid, piece: IPieceData, pos: IPosition): boolean => {
  for (let dy = 0; dy < piece.shape.length; dy++) {
    for (let dx = 0; dx < piece.shape[dy].length; dx++) {
      if (piece.shape[dy][dx] === 0) continue;
      const x = pos.x + dx;
      const y = pos.y + dy;
      if (x < 0 || x >= BOARD_WIDTH) return false;
      if (y >= BOARD_HEIGHT) return false;
      if (y < 0) continue;
      if (board[y][x] !== 0) return false;
    }
  }
  return true;
};

export const canMove = (board: BoardGrid, piece: IPieceData, dx: number, dy: number): boolean =>
  isValidPosition(board, piece, { x: piece.position.x + dx, y: piece.position.y + dy });

export const canRotate = (board: BoardGrid, rotatedPiece: IPieceData): boolean =>
  isValidPosition(board, rotatedPiece, rotatedPiece.position);

export const getGhostPosition = (board: BoardGrid, piece: IPieceData): IPosition => {
  let ghostY = piece.position.y;
  while (
    isValidPosition(board, piece, { x: piece.position.x, y: ghostY + 1 })
  ) {
    ghostY++;
  }
  return { x: piece.position.x, y: ghostY };
};

export const isGameOver = (board: BoardGrid, piece: IPieceData): boolean =>
  !isValidPosition(board, piece, piece.position);

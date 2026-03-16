import type { BoardGrid, CellValue, IPieceData } from '../types';
import { BOARD_WIDTH, BOARD_HEIGHT } from '../types/constants';

export const createBoard = (width = BOARD_WIDTH, height = BOARD_HEIGHT): BoardGrid =>
  Array.from({ length: height }, () => Array(width).fill(0) as CellValue[]);

export const mergePiece = (board: BoardGrid, piece: IPieceData): BoardGrid => {
  const newBoard = board.map(row => [...row]) as BoardGrid;
  piece.shape.forEach((row, dy) => {
    row.forEach((cell, dx) => {
      if (cell !== 0) {
        const y = piece.position.y + dy;
        const x = piece.position.x + dx;
        if (y >= 0 && y < newBoard.length && x >= 0 && x < newBoard[0].length) {
          newBoard[y][x] = piece.color;
        }
      }
    });
  });
  return newBoard;
};

export const clearLines = (board: BoardGrid): { board: BoardGrid; cleared: number } => {
  const newBoard = board.filter(row => row.some(cell => cell === 0 || cell === 'penalty'));
  const cleared = BOARD_HEIGHT - newBoard.length;
  const emptyRows = Array.from({ length: cleared }, () =>
    Array(BOARD_WIDTH).fill(0) as CellValue[]
  );
  return { board: [...emptyRows, ...newBoard], cleared };
};

export const addPenaltyRows = (board: BoardGrid, count: number): BoardGrid => {
  const penaltyRow: CellValue[] = Array.from({ length: BOARD_WIDTH }, (_, i) =>
    i % 2 === 0 ? 'penalty' : 0
  );
  const trimmed = board.slice(count);
  const rows = Array.from({ length: count }, () => [...penaltyRow] as CellValue[]);
  return [...trimmed, ...rows];
};

export const computeSpectrum = (board: BoardGrid): number[] => {
  return Array.from({ length: BOARD_WIDTH }, (_, x) => {
    for (let y = 0; y < BOARD_HEIGHT; y++) {
      if (board[y][x] !== 0) return BOARD_HEIGHT - y;
    }
    return 0;
  });
};

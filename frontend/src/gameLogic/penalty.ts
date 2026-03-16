import type { BoardGrid } from '../types';
import { addPenaltyRows } from './board';

export const applyPenaltyRows = (board: BoardGrid, count: number): BoardGrid =>
  count > 0 ? addPenaltyRows(board, count) : board;

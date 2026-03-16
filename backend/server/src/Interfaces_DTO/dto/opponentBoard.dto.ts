import { CellType } from '../interfaces/IPiece';

export interface ShadowBoard {
  playerName: string;
  board: CellType[][];
  isAlive: boolean;
}

export interface OpponentBoardsDTO {
  room: string;
  opponents: ShadowBoard[];
}

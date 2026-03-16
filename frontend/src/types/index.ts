// ── Tetrimino Types ───────────────────────────────────────────────────────────
export type TetriminoType = 'I' | 'O' | 'T' | 'S' | 'Z' | 'J' | 'L';

// ── Game Status ───────────────────────────────────────────────────────────────
export type GameStatus = 'waiting' | 'playing' | 'finished';

// ── Cell Values ───────────────────────────────────────────────────────────────
export type CellValue = 0 | string | 'penalty';
export type BoardGrid = CellValue[][];
export type PieceShape = number[][];

// ── Direction ─────────────────────────────────────────────────────────────────
export type Direction = 'left' | 'right' | 'down' | 'rotate' | 'drop';

// ── Auth ──────────────────────────────────────────────────────────────────────
export type UserType = 'guest' | 'registered';
export type AuthModalType = 'main' | 'guest' | 'login' | 'register';
export type PasswordStrength = 'weak' | 'medium' | 'strong';

// ── Interfaces ────────────────────────────────────────────────────────────────
export interface IPosition {
  x: number;
  y: number;
}

export interface IPieceData {
  type: TetriminoType;
  shape: PieceShape;
  position: IPosition;
  rotation: number;
  color: string;
}

export interface IUser {
  id: string;
  username: string;
  email?: string;
  type: UserType;
  avatar?: number;
}

export interface IOnlineUser {
  id: string;
  username: string;
  avatar?: number;
}

export interface IRoom {
  name: string;
  status: 'waiting' | 'ingame';
  playerCount: number;
}

export interface IPlayerInfo {
  name: string;
  isAlive: boolean;
  isHost: boolean;
  spectrum: number[];
  socketId?: string;
}

export interface ISpectrumData {
  playerName: string;
  heights: number[];
  isAlive: boolean;
}

export interface INotification {
  id: string;
  type: 'player_joined' | 'game_started' | 'room_created' | 'player_connected';
  message: string;
  timestamp: number;
  read: boolean;
}

export interface IGameOverResult {
  rank: number;
  username: string;
  lines: number;
  time: number;
}

export interface IOpponentBoard {
  playerName: string;
  board: BoardGrid;
  isAlive: boolean;
}

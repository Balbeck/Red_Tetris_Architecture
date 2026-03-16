import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { BoardGrid, IPieceData, GameStatus, IPlayerInfo, ISpectrumData, IOpponentBoard } from '../../types';
import { BOARD_WIDTH, BOARD_HEIGHT } from '../../types/constants';

const createEmptyBoard = (): BoardGrid =>
  Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(0) as BoardGrid[0]);

interface GameState {
  gameBoard: BoardGrid;
  currentPiece: IPieceData | null;
  nextPiece: IPieceData | null;
  ghostPosition: { x: number; y: number } | null;
  gameStatus: GameStatus;
  players: IPlayerInfo[];
  spectrums: ISpectrumData[];
  opponentBoards: IOpponentBoard[];
  linesClearedCount: number;
  elapsedTime: number;
  pieceQueue: IPieceData[];
  pieceIndex: number;
  isGameOver: boolean;
  winner: string | null;
  isPaused: boolean;
}

const initialState: GameState = {
  gameBoard: createEmptyBoard(),
  currentPiece: null,
  nextPiece: null,
  ghostPosition: null,
  gameStatus: 'waiting',
  players: [],
  spectrums: [],
  opponentBoards: [],
  linesClearedCount: 0,
  elapsedTime: 0,
  pieceQueue: [],
  pieceIndex: 0,
  isGameOver: false,
  winner: null,
  isPaused: false,
};

const gameSlice = createSlice({
  name: 'game',
  initialState,
  reducers: {
    setGameBoard(state, action: PayloadAction<BoardGrid>) {
      state.gameBoard = action.payload;
    },
    setCurrentPiece(state, action: PayloadAction<IPieceData | null>) {
      state.currentPiece = action.payload;
    },
    setNextPiece(state, action: PayloadAction<IPieceData | null>) {
      state.nextPiece = action.payload;
    },
    setGhostPosition(state, action: PayloadAction<{ x: number; y: number } | null>) {
      state.ghostPosition = action.payload;
    },
    setGameStatus(state, action: PayloadAction<GameStatus>) {
      state.gameStatus = action.payload;
    },
    setPlayers(state, action: PayloadAction<IPlayerInfo[]>) {
      state.players = action.payload;
    },
    updatePlayerSpectrum(state, action: PayloadAction<ISpectrumData>) {
      const idx = state.spectrums.findIndex(s => s.playerName === action.payload.playerName);
      if (idx >= 0) state.spectrums[idx] = action.payload;
      else state.spectrums.push(action.payload);
    },
    setSpectrums(state, action: PayloadAction<ISpectrumData[]>) {
      state.spectrums = action.payload;
    },
    setOpponentBoards(state, action: PayloadAction<IOpponentBoard[]>) {
      state.opponentBoards = action.payload;
    },
    incrementLinesCleared(state, action: PayloadAction<number>) {
      state.linesClearedCount += action.payload;
    },
    tickElapsedTime(state) {
      state.elapsedTime += 1;
    },
    setPieceQueue(state, action: PayloadAction<IPieceData[]>) {
      state.pieceQueue = action.payload;
      state.pieceIndex = 0;
    },
    appendPieceQueue(state, action: PayloadAction<IPieceData[]>) {
      state.pieceQueue = [...state.pieceQueue, ...action.payload];
    },
    incrementPieceIndex(state) {
      state.pieceIndex += 1;
    },
    setIsGameOver(state, action: PayloadAction<boolean>) {
      state.isGameOver = action.payload;
      if (action.payload) state.gameStatus = 'finished';
    },
    setWinner(state, action: PayloadAction<string | null>) {
      state.winner = action.payload;
    },
    setIsPaused(state, action: PayloadAction<boolean>) {
      state.isPaused = action.payload;
    },
    markPlayerDead(state, action: PayloadAction<string>) {
      const player = state.players.find(p => p.name === action.payload);
      if (player) player.isAlive = false;
      const spectrum = state.spectrums.find(s => s.playerName === action.payload);
      if (spectrum) spectrum.isAlive = false;
    },
    resetGame(state) {
      state.gameBoard = createEmptyBoard();
      state.currentPiece = null;
      state.nextPiece = null;
      state.ghostPosition = null;
      state.gameStatus = 'waiting';
      state.linesClearedCount = 0;
      state.elapsedTime = 0;
      state.pieceQueue = [];
      state.pieceIndex = 0;
      state.isGameOver = false;
      state.winner = null;
      state.isPaused = false;
      state.spectrums = [];
      state.opponentBoards = [];
    },
  },
});

export const {
  setGameBoard, setCurrentPiece, setNextPiece, setGhostPosition,
  setGameStatus, setPlayers, updatePlayerSpectrum, setSpectrums, setOpponentBoards,
  incrementLinesCleared, tickElapsedTime, setPieceQueue, appendPieceQueue,
  incrementPieceIndex, setIsGameOver, setWinner, setIsPaused,
  markPlayerDead, resetGame,
} = gameSlice.actions;
export default gameSlice.reducer;

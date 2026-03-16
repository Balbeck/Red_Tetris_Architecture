import { useEffect, useRef, useCallback } from 'react';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  setGameBoard, setCurrentPiece, setNextPiece, setGhostPosition,
  incrementLinesCleared, incrementPieceIndex, setIsGameOver, tickElapsedTime,
} from '../store/slices/gameSlice';
import { openGameOverModal } from '../store/slices/modalSlice';
import { canMove, getGhostPosition, isGameOver } from '../gameLogic/collision';
import { movePiece, rotatePiece } from '../gameLogic/piece';
import { mergePiece, clearLines } from '../gameLogic/board';
import { applyPenaltyRows } from '../gameLogic/penalty';
import type { Direction, IPieceData, BoardGrid } from '../types';
import { TICK_MS, SOFT_DROP_TICK_MS } from '../types/constants';
import { getSocket } from '../socket/socketClient';

export const useGameLoop = () => {
  const dispatch = useAppDispatch();
  const { gameBoard, currentPiece, pieceQueue, pieceIndex, gameStatus, isPaused, linesClearedCount } = useAppSelector(s => s.game);
  const { currentRoom } = useAppSelector(s => s.room);
  const { currentUser } = useAppSelector(s => s.auth);

  const boardRef = useRef<BoardGrid>(gameBoard);
  const currentPieceRef = useRef<IPieceData | null>(currentPiece);
  const isSoftDropRef = useRef(false);
  const gameOverRef = useRef(false);
  const pendingPenaltyRef = useRef(0);

  boardRef.current = gameBoard;
  currentPieceRef.current = currentPiece;

  const room = currentRoom?.name;
  const playerName = currentUser?.username;

  // Penalty listener
  useEffect(() => {
    const socket = getSocket();
    const handlePenalty = (data: { lines: number }) => {
      pendingPenaltyRef.current += data.lines;
    };
    socket.on('penalty', handlePenalty);
    return () => { socket.off('penalty', handlePenalty); };
  }, []);

  const lockPiece = useCallback(() => {
    const piece = currentPieceRef.current;
    const board = boardRef.current;
    if (!piece) return;

    let newBoard = mergePiece(board, piece);

    // Apply pending penalties
    if (pendingPenaltyRef.current > 0) {
      newBoard = applyPenaltyRows(newBoard, pendingPenaltyRef.current);
      pendingPenaltyRef.current = 0;
    }

    const { board: clearedBoard, cleared } = clearLines(newBoard);
    dispatch(setGameBoard(clearedBoard));

    if (cleared > 0) {
      dispatch(incrementLinesCleared(cleared));
      if (room) {
        getSocket().emit('penalty', { room, lines: cleared, fromPlayer: playerName });
      }
    }

    // Emit board update
    if (room) {
      getSocket().emit('boardUpdate', { room, grid: clearedBoard, playerName });
    }

    // Next piece
    const nextIdx = pieceIndex + 1;
    const nextP = pieceQueue[nextIdx];

    if (!nextP) {
      // Request more pieces
      if (room) getSocket().emit('requestPieces', { room });
      return;
    }

    dispatch(incrementPieceIndex());

    if (isGameOver(clearedBoard, nextP)) {
      gameOverRef.current = true;
      dispatch(setIsGameOver(true));
      if (room) getSocket().emit('playerGameOver', { room, playerName });
      dispatch(openGameOverModal({ results: [], myRank: 0, winner: '' }));
      return;
    }

    const nextNext = pieceQueue[nextIdx + 1] ?? null;
    dispatch(setCurrentPiece(nextP));
    dispatch(setNextPiece(nextNext));
    dispatch(setGhostPosition(getGhostPosition(clearedBoard, nextP)));
  }, [dispatch, pieceQueue, pieceIndex, room, playerName]);

  const handleMove = useCallback((direction: Direction) => {
    const piece = currentPieceRef.current;
    const board = boardRef.current;
    if (!piece || gameOverRef.current) return;

    if (direction === 'left' && canMove(board, piece, -1, 0)) {
      const moved = movePiece(piece, -1, 0);
      dispatch(setCurrentPiece(moved));
      dispatch(setGhostPosition(getGhostPosition(board, moved)));
    } else if (direction === 'right' && canMove(board, piece, 1, 0)) {
      const moved = movePiece(piece, 1, 0);
      dispatch(setCurrentPiece(moved));
      dispatch(setGhostPosition(getGhostPosition(board, moved)));
    } else if (direction === 'rotate') {
      const rotated = rotatePiece(piece);
      if (canMove(board, rotated, 0, 0)) {
        dispatch(setCurrentPiece(rotated));
        dispatch(setGhostPosition(getGhostPosition(board, rotated)));
      }
    } else if (direction === 'down') {
      isSoftDropRef.current = true;
      if (canMove(board, piece, 0, 1)) {
        dispatch(setCurrentPiece(movePiece(piece, 0, 1)));
      } else {
        lockPiece();
      }
    } else if (direction === 'drop') {
      const ghost = getGhostPosition(board, piece);
      const dropped = movePiece(piece, 0, ghost.y - piece.position.y);
      currentPieceRef.current = dropped; // update ref immediately so lockPiece reads the correct position
      dispatch(setCurrentPiece(dropped));
      lockPiece();
    }
  }, [dispatch, lockPiece]);

  // Game tick
  useEffect(() => {
    if (gameStatus !== 'playing' || isPaused || gameOverRef.current) return;
    if (!currentPiece) return;

    const tickInterval = isSoftDropRef.current ? SOFT_DROP_TICK_MS : TICK_MS;
    isSoftDropRef.current = false;

    const timer = setInterval(() => {
      const piece = currentPieceRef.current;
      const board = boardRef.current;
      if (!piece || gameOverRef.current || isPaused) return;

      if (canMove(board, piece, 0, 1)) {
        dispatch(setCurrentPiece(movePiece(piece, 0, 1)));
      } else {
        lockPiece();
      }
    }, tickInterval);

    return () => clearInterval(timer);
  }, [gameStatus, isPaused, currentPiece, dispatch, lockPiece]);

  // Timer
  useEffect(() => {
    if (gameStatus !== 'playing' || isPaused) return;
    const timer = setInterval(() => { dispatch(tickElapsedTime()); }, 1000);
    return () => clearInterval(timer);
  }, [gameStatus, isPaused, dispatch]);

  return { handleMove, linesClearedCount };
};

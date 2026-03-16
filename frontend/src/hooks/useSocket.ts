import { useEffect, useRef } from 'react';
import { getSocket, connectSocket } from '../socket/socketClient';
import { useAppDispatch } from '../store/hooks';
import { setOnlineUsers, addOnlineUser, removeOnlineUser, setStats, addNotification, setPendingInvitation } from '../store/slices/uiSlice';
import { setRooms, addRoom, updateRoomStatus } from '../store/slices/roomsSlice';
import { removePlayerFromRoom, setRoomHost, updatePlayerList, setRoomStatus } from '../store/slices/roomSlice';
import { setGameStatus, setPieceQueue, updatePlayerSpectrum, markPlayerDead, setWinner, setIsGameOver, setPlayers, setOpponentBoards } from '../store/slices/gameSlice';
import { openGameOverModal, openLobbyModal } from '../store/slices/modalSlice';
import { createPieceFromServer } from '../gameLogic/piece';
import type { INotification } from '../types';

export const useSocket = (username: string | null) => {
  const dispatch = useAppDispatch();
  const registeredRef = useRef(false);

  useEffect(() => {
    // Only connect when authenticated
    if (!username) return;

    const socket = getSocket();
    connectSocket();

    socket.on('connect', () => {
      if (!registeredRef.current) {
        socket.emit('register', { playerName: username });
        registeredRef.current = true;
      }
    });

    // If already connected when this effect runs, register immediately
    if (socket.connected && !registeredRef.current) {
      socket.emit('register', { playerName: username });
      registeredRef.current = true;
    }

    // ── Global user/room updates ────────────────────────────────────────────
    socket.on('users:online', (data: { socketId?: string; id?: string; name?: string; username?: string; avatar?: number }[]) => {
      const mapped = data.map(u => ({
        id: u.socketId ?? u.id ?? '',
        username: u.name ?? u.username ?? '',
        avatar: u.avatar,
      }));
      dispatch(setOnlineUsers(mapped));
    });
    socket.on('users:joined', (data: { id: string; username: string }) => {
      dispatch(addOnlineUser({ id: data.id, username: data.username }));
    });
    socket.on('users:left', (data: { id: string }) => {
      dispatch(removeOnlineUser(data.id));
    });
    socket.on('stats:update', (data: { playerCount: number; gameCount: number }) => {
      dispatch(setStats(data));
    });
    socket.on('rooms:update', (data: { name: string; status: 'waiting' | 'ingame'; playerCount: number }[]) => {
      dispatch(setRooms(data));
    });
    socket.on('room:created', (data: { name: string; status: 'waiting' | 'ingame'; playerCount: number }) => {
      dispatch(addRoom(data));
    });
    socket.on('room:statusChanged', (data: { name: string; status: 'waiting' | 'ingame'; playerCount: number }) => {
      dispatch(updateRoomStatus(data));
    });
    socket.on('notification:new', (data: Omit<INotification, 'read'>) => {
      dispatch(addNotification({ ...data, read: false }));
    });

    // ── Room / Lobby events ─────────────────────────────────────────────────
    socket.on('gameState', (data: {
      room: string;
      status: 'WAITING' | 'PLAYING' | 'FINISHED';
      players: { name: string; isHost: boolean; isAlive: boolean }[];
    }) => {
      const playerList = data.players.map(p => ({
        name: p.name,
        isAlive: p.isAlive,
        isHost: p.isHost,
        spectrum: [],
      }));
      dispatch(setPlayers(playerList));
      dispatch(updatePlayerList(playerList));

      const host = data.players.find(p => p.isHost);
      if (host) {
        dispatch(setRoomHost(host.name));
      }

      const statusMap: Record<string, 'waiting' | 'playing' | 'finished'> = {
        WAITING: 'waiting',
        PLAYING: 'playing',
        FINISHED: 'finished',
      };
      const mapped = statusMap[data.status] ?? 'waiting';
      dispatch(setRoomStatus(mapped));
      dispatch(setGameStatus(mapped));
    });

    socket.on('player:joined', (data: { playerName: string; players: { name: string; isHost: boolean }[] }) => {
      const playerList = data.players.map(p => ({
        name: p.name,
        isAlive: true,
        isHost: p.isHost,
        spectrum: [],
      }));
      dispatch(updatePlayerList(playerList));
    });

    socket.on('player:left', (data: { playerName: string }) => {
      dispatch(removePlayerFromRoom(data.playerName));
    });

    socket.on('newHost', (data: { socketId: string; name?: string }) => {
      if (data.name) dispatch(setRoomHost(data.name));
    });

    // ── Game events ─────────────────────────────────────────────────────────
    socket.on('pieces', (data: { room: string; pieces: { type: string; shape?: number[][]; position?: { x: number; y: number }; rotation?: number; color?: string }[] }) => {
      const parsed = data.pieces.map(p => createPieceFromServer(p as Parameters<typeof createPieceFromServer>[0]));
      dispatch(setPieceQueue(parsed));
      dispatch(setGameStatus('playing'));
    });

    socket.on('spectrum', (data: { playerName: string; heights: number[]; isAlive: boolean }) => {
      dispatch(updatePlayerSpectrum(data));
    });

    socket.on('opponentBoards', (data: { room: string; opponents: { playerName: string; board: any[][]; isAlive: boolean }[] }) => {
      dispatch(setOpponentBoards(data.opponents));
    });

    socket.on('penalty', () => {
      // handled in useGameLoop
    });

    socket.on('playerEliminated', (data: { playerName: string }) => {
      dispatch(markPlayerDead(data.playerName));
    });

    // ── Invitation events ──────────────────────────────────────────────────
    socket.on('invitation', (data: { fromSocketId: string; fromName: string }) => {
      dispatch(setPendingInvitation(data));
    });

    socket.on('invitation:roomReady', (data: { room: string }) => {
      dispatch(openLobbyModal(data.room));
    });

    socket.on('invitationDeclined', (data: { declinedBy: string }) => {
      dispatch(addNotification({
        id: Date.now().toString(),
        type: 'player_joined',
        message: `${data.declinedBy} a refusé votre invitation`,
        timestamp: Date.now(),
        read: false,
      }));
    });

    socket.on('gameOver', (data: { winner: string | null; rankings: { name: string; position: number; lines?: number; time?: number }[] }) => {
      dispatch(setWinner(data.winner));
      dispatch(setIsGameOver(true));
      dispatch(setGameStatus('finished'));
      const results = data.rankings.map(r => ({
        rank: r.position,
        username: r.name,
        lines: r.lines ?? 0,
        time: r.time ?? 0,
      }));
      dispatch(openGameOverModal({
        results,
        winner: data.winner,
        myRank: 1,
      }));
    });

    return () => {
      socket.off('connect');
      socket.off('users:online');
      socket.off('users:joined');
      socket.off('users:left');
      socket.off('stats:update');
      socket.off('rooms:update');
      socket.off('room:created');
      socket.off('room:statusChanged');
      socket.off('notification:new');
      socket.off('gameState');
      socket.off('player:joined');
      socket.off('player:left');
      socket.off('newHost');
      socket.off('pieces');
      socket.off('spectrum');
      socket.off('opponentBoards');
      socket.off('penalty');
      socket.off('playerEliminated');
      socket.off('gameOver');
      socket.off('invitation');
      socket.off('invitation:roomReady');
      socket.off('invitationDeclined');
    };
  }, [dispatch, username]);
};

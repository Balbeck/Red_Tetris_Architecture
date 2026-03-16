import { Socket, Server } from 'socket.io';
import { JoinRoomDTO, RoomCreateDTO, RoomJoinDTO } from '../Interfaces_DTO/dto/game.dto';
import { PlayerEliminatedDTO, LeaveRoomDTO } from '../Interfaces_DTO/dto/player.dto';
import { addPlayer, electNewHost, removePlayer } from '../services/playerService';
import { getGame, deleteGame, getAllGames } from '../services/gameService';
import { GameStatus } from '../Interfaces_DTO/interfaces/IGame';
import { broadcastRoomUpdate } from './gameController';

export function handleJoin(io: Server, socket: Socket, dto: JoinRoomDTO): void {
  // If the room exists but the game is finished, reset it so players can start a new round
  const existingGame = getGame(dto.room);
  if (existingGame && existingGame.status === GameStatus.FINISHED) {
    existingGame.resetForNewGame();
  }

  const player = addPlayer({
    socketId: socket.id,
    playerName: dto.playerName,
    room: dto.room,
  });

  if (!player) {
    socket.emit('error', { message: 'Could not join room' });
    return;
  }

  socket.join(dto.room);

  const game = getGame(dto.room);
  if (game) {
    io.to(dto.room).emit('gameState', game.toPublicState());
  }

  // Broadcast room update
  broadcastRoomUpdate(io);
}

export function handleRoomCreate(io: Server, socket: Socket, dto: RoomCreateDTO): void {
  // Add player which will create the room if it doesn't exist
  const player = addPlayer({
    socketId: socket.id,
    playerName: dto.playerName,
    room: dto.room,
  });

  if (!player) {
    socket.emit('error', { message: 'Could not create room' });
    return;
  }

  socket.join(dto.room);

  const game = getGame(dto.room);
  if (game) {
    io.emit('room:created', {
      name: dto.room,
      status: 'waiting',
      playerCount: game.players.length,
    });
  }

  broadcastRoomUpdate(io);
}

export function handleRoomJoin(io: Server, socket: Socket, dto: RoomJoinDTO): void {
  handleJoin(io, socket, { room: dto.room, playerName: dto.playerName });
}

export function handleLeaveRoom(io: Server, socket: Socket, dto: LeaveRoomDTO): void {
  const game = getGame(dto.room);
  if (!game) {
    socket.emit('error', { message: `Room ${dto.room} not found` });
    return;
  }

  // Remove player
  removePlayer({ socketId: socket.id, room: dto.room });
  socket.leave(dto.room);

  // If room is now empty, delete it
  if (game.players.length === 0) {
    deleteGame(dto.room);
    io.emit('room:deleted', { name: dto.room });
    broadcastRoomUpdate(io);
    return;
  }

  // If host left, elect new host
  if (game.hostSocketId === socket.id) {
    const newHostId = electNewHost({ socketId: socket.id, room: dto.room });
    if (newHostId) {
      const newHost = game.getPlayer(newHostId);
      io.to(dto.room).emit('newHost', {
        socketId: newHostId,
        name: newHost?.name,
      });
    }
  }

  io.to(dto.room).emit('gameState', game.toPublicState());
  broadcastRoomUpdate(io);
}

export function handleDisconnect(io: Server, socket: Socket): void {
  // Find which room this socket was in
  const games: Map<string, import('../classes/Game').Game> = getAllGames();

  for (const [room, game] of games.entries()) {
    if (game.players.includes(socket.id)) {
      const dto: LeaveRoomDTO = { room, playerName: '' };
      handleLeaveRoom(io, socket, dto);
      return;
    }
  }
}

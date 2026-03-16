import { Socket, Server } from 'socket.io';
import { StartGameDTO, PenaltyDTO, GameOverDTO, RoomInfo } from '../Interfaces_DTO/dto/game.dto';
import { GameStatus } from '../Interfaces_DTO/interfaces/IGame';
import { SpectrumUpdateDTO } from '../Interfaces_DTO/dto/spectrum.dto';
import { PlayerGameOverDTO, BoardUpdateDTO, RequestPiecesDTO } from '../Interfaces_DTO/dto/player.dto';
import { OpponentBoardsDTO } from '../Interfaces_DTO/dto/opponentBoard.dto';
import { startGame, getGame, getAllGames, endGame } from '../services/gameService';
import { generateSequence } from '../services/pieceService';
import { updateBoard } from '../services/playerService';

export function handleStart(io: Server, socket: Socket, dto: StartGameDTO): void {
  const game = getGame(dto.room);
  if (!game) {
    socket.emit('error', { message: `Room ${dto.room} not found` });
    return;
  }

  if (game.hostSocketId !== socket.id) {
    socket.emit('error', { message: 'Only the host can start the game' });
    return;
  }

  startGame(dto);
  const pieces = generateSequence(dto);

  io.to(dto.room).emit('gameState', game.toPublicState());
  io.to(dto.room).emit('pieces', { room: dto.room, pieces });

  // Broadcast room status update to all clients
  broadcastRoomUpdate(io);
}

export function handleSpectrum(io: Server, socket: Socket, dto: SpectrumUpdateDTO): void {
  // Broadcast spectrum to all other players in the room
  socket.to(dto.room).emit('spectrum', {
    playerName: dto.playerName,
    heights: dto.heights,
    isAlive: dto.isAlive !== undefined ? dto.isAlive : true,
  });
}

export function handlePenalty(io: Server, socket: Socket, dto: PenaltyDTO): void {
  // Broadcast penalty to all other players in the room
  socket.to(dto.room).emit('penalty', dto);
}

export function handlePlayerGameOver(
  io: Server,
  socket: Socket,
  dto: PlayerGameOverDTO
): void {
  const game = getGame(dto.room);
  if (!game) {
    socket.emit('error', { message: `Room ${dto.room} not found` });
    return;
  }

  // Mark player as dead
  const player = game.getAllPlayers().find((p) => p.name === dto.playerName);
  if (player) {
    player.isAlive = false;
  }

  // Broadcast player eliminated to the room
  io.to(dto.room).emit('playerEliminated', { playerName: dto.playerName });
  io.to(dto.room).emit('gameState', game.toPublicState());

  // Check if game is over: <= 1 alive player (covers solo and multiplayer)
  const alivePlayers = game.getAllPlayers().filter((p) => p.isAlive);
  if (alivePlayers.length <= 1) {
    const winner = alivePlayers.length === 1 ? alivePlayers[0].name : null;
    endGame(dto.room);

    // Rankings: winner first (position 1), then remaining players
    const allPlayers = game.getAllPlayers();
    const rankings = [...allPlayers]
      .sort((a, b) => (b.isAlive ? 1 : 0) - (a.isAlive ? 1 : 0))
      .map((p, idx) => ({ name: p.name, position: idx + 1 }));

    const gameOverData: GameOverDTO = {
      winner,
      rankings,
    };

    io.to(dto.room).emit('gameOver', gameOverData);
    broadcastRoomUpdate(io);
  }
}

export function handleBoardUpdate(
  io: Server,
  socket: Socket,
  dto: BoardUpdateDTO
): void {
  const game = getGame(dto.room);
  if (!game) {
    socket.emit('error', { message: `Room ${dto.room} not found` });
    return;
  }

  // Update player's board
  const player = game.getAllPlayers().find((p) => p.name === dto.playerName);
  if (player) {
    player.board = dto.grid;

    // Calculate and broadcast spectrum
    const spectrum = player.getSpectrum();
    io.to(dto.room).emit('spectrum', {
      playerName: dto.playerName,
      heights: spectrum,
      isAlive: player.isAlive,
    });

    // Broadcast opponent boards to all players in the room (shadow boards of opponents)
    const opponentBoards = game
      .getAllPlayers()
      .filter((p) => p.name !== dto.playerName && p.isAlive)
      .map((p) => ({
        playerName: p.name,
        board: p.board,
        isAlive: p.isAlive,
      }));

    io.to(dto.room).emit('opponentBoards', {
      room: dto.room,
      opponents: opponentBoards,
    } as OpponentBoardsDTO);
  }
}

export function handleRequestPieces(
  io: Server,
  socket: Socket,
  dto: RequestPiecesDTO
): void {
  const game = getGame(dto.room);
  if (!game) {
    socket.emit('error', { message: `Room ${dto.room} not found` });
    return;
  }

  const pieces = generateSequence(dto);
  socket.emit('pieces', { room: dto.room, pieces });
}

/**
 * Broadcast current rooms state to all connected clients
 */
export function broadcastRoomUpdate(io: Server): void {
  const games = getAllGames();
  const rooms: RoomInfo[] = Array.from(games.values()).map((game) => ({
    name: game.room,
    status: game.status === GameStatus.PLAYING ? 'ingame' : 'waiting',
    playerCount: game.players.length,
  }));

  io.emit('rooms:update', rooms);
}

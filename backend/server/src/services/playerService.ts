import {
  PlayerJoinDTO,
  PlayerEliminatedDTO,
  PlayerUpdateDTO,
} from '../Interfaces_DTO/dto/player.dto';
import { Player } from '../classes/Player';
import { getGame, createGame } from './gameService';

export function addPlayer(dto: PlayerJoinDTO): Player | null {
  // Ensure game exists
  createGame({ room: dto.room, playerName: dto.playerName });
  const game = getGame(dto.room);
  if (!game) return null;

  // If player is already in the game (e.g. room creator navigates to lobby), return existing player
  const existingPlayer = game.getPlayer(dto.socketId);
  if (existingPlayer) return existingPlayer;

  const isHost = game.players.length === 0;
  const player = new Player(dto.socketId, dto.playerName, isHost);

  if (isHost) {
    game.hostSocketId = dto.socketId;
  }

  game.addPlayer(player);
  return player;
}

export function removePlayer(dto: PlayerEliminatedDTO): void {
  const game = getGame(dto.room);
  if (!game) return;
  game.removePlayer(dto.socketId);
}

export function updateBoard(dto: PlayerUpdateDTO): void {
  // Find game containing this player
  const { getAllGames } = require('./gameService');
  const games: Map<string, import('../classes/Game').Game> = getAllGames();

  for (const game of games.values()) {
    const player = game.getPlayer(dto.socketId);
    if (player) {
      player.board = dto.board;
      break;
    }
  }
}

export function electNewHost(dto: PlayerEliminatedDTO): string | null {
  const game = getGame(dto.room);
  if (!game) return null;

  game.removePlayer(dto.socketId);

  if (game.players.length === 0) return null;

  const newHostId = game.players[0];
  const newHost = game.getPlayer(newHostId);
  if (newHost) {
    newHost.isHost = true;
    game.hostSocketId = newHostId;
  }
  return newHostId;
}

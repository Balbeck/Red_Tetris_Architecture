import { JoinRoomDTO, StartGameDTO, GameStateDTO } from '../Interfaces_DTO/dto/game.dto';
import { Game } from '../classes/Game';

// In-memory store (no DB needed per subject)
const games: Map<string, Game> = new Map();

export function createGame(dto: JoinRoomDTO): Game {
  if (!games.has(dto.room)) {
    // Will be set properly when first player joins via playerService
    const game = new Game(dto.room, '');
    games.set(dto.room, game);
  }
  return games.get(dto.room)!;
}

export function getGame(room: string): Game | undefined {
  return games.get(room);
}

export function startGame(dto: StartGameDTO): Game | null {
  const game = games.get(dto.room);
  if (!game) return null;
  game.start();
  return game;
}

export function endGame(roomOrDTO: string | GameStateDTO): void {
  const room = typeof roomOrDTO === 'string' ? roomOrDTO : roomOrDTO.room;
  const game = games.get(room);
  if (game) {
    game.end();
  }
}

export function deleteGame(room: string): void {
  games.delete(room);
}

export function getAllGames(): Map<string, Game> {
  return games;
}

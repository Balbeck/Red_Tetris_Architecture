import { StartGameDTO, RoomCreateDTO, RoomJoinDTO } from '../Interfaces_DTO/dto/game.dto';
import { RequestPiecesDTO } from '../Interfaces_DTO/dto/player.dto';
import { PieceDistributeDTO } from '../Interfaces_DTO/dto/piece.dto';
import { getGame } from './gameService';
import { IPiece } from '../Interfaces_DTO/interfaces/IPiece';

export function generateSequence(
  dto: StartGameDTO | RequestPiecesDTO | RoomCreateDTO | RoomJoinDTO
): IPiece[] {
  const room = 'room' in dto ? dto.room : undefined;
  if (!room) return [];

  const game = getGame(room);
  if (!game) return [];

  // Only generate if not already generated (for startGame)
  if (game.pieceSequence.length === 0) {
    game.generatePieceSequence(200);
  }

  return game.pieceSequence;
}

export function distributePieces(dto: PieceDistributeDTO): void {
  // The server sends the same piece sequence to all players in the room
  // This ensures synchronized piece ordering across clients
  // Actual distribution is handled by socketHandler via emit
}

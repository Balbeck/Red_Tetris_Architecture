import { Socket, Server } from 'socket.io';
import { PieceLockDTO } from '../Interfaces_DTO/dto/piece.dto';
import { getGame } from '../services/gameService';

export function handleLock(io: Server, socket: Socket, dto: PieceLockDTO): void {
  const game = getGame(dto.room);
  if (!game) {
    socket.emit('error', { message: `Room ${dto.room} not found` });
    return;
  }

  // Broadcast piece lock to all players in the room
  io.to(dto.room).emit('pieceLocked', dto);
}

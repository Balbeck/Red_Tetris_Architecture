import { Socket, Server } from 'socket.io';
import { StartGameDTO, PenaltyDTO } from '../Interfaces_DTO/dto/game.dto';
import { SpectrumUpdateDTO } from '../Interfaces_DTO/dto/spectrum.dto';
import { PlayerGameOverDTO, BoardUpdateDTO, RequestPiecesDTO } from '../Interfaces_DTO/dto/player.dto';
export declare function handleStart(io: Server, socket: Socket, dto: StartGameDTO): void;
export declare function handleSpectrum(io: Server, socket: Socket, dto: SpectrumUpdateDTO): void;
export declare function handlePenalty(io: Server, socket: Socket, dto: PenaltyDTO): void;
export declare function handlePlayerGameOver(io: Server, socket: Socket, dto: PlayerGameOverDTO): void;
export declare function handleBoardUpdate(io: Server, socket: Socket, dto: BoardUpdateDTO): void;
export declare function handleRequestPieces(io: Server, socket: Socket, dto: RequestPiecesDTO): void;
/**
 * Broadcast current rooms state to all connected clients
 */
export declare function broadcastRoomUpdate(io: Server): void;
//# sourceMappingURL=gameController.d.ts.map
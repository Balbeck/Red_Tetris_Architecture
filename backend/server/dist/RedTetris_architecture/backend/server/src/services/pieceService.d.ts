import { StartGameDTO, RoomCreateDTO, RoomJoinDTO } from '../Interfaces_DTO/dto/game.dto';
import { RequestPiecesDTO } from '../Interfaces_DTO/dto/player.dto';
import { PieceDistributeDTO } from '../Interfaces_DTO/dto/piece.dto';
import { IPiece } from '../Interfaces_DTO/interfaces/IPiece';
export declare function generateSequence(dto: StartGameDTO | RequestPiecesDTO | RoomCreateDTO | RoomJoinDTO): IPiece[];
export declare function distributePieces(dto: PieceDistributeDTO): void;
//# sourceMappingURL=pieceService.d.ts.map
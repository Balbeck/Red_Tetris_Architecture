import { IPiece } from '../interfaces/IPiece';
export interface PieceDistributeDTO {
    room: string;
    pieces: IPiece[];
}
export interface PieceLockDTO {
    socketId: string;
    room: string;
    pieceIndex: number;
}
//# sourceMappingURL=piece.dto.d.ts.map
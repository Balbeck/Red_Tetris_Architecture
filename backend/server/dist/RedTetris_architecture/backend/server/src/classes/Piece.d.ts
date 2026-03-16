import { IPiece, TetrominoType, IPieceShape } from '../Interfaces_DTO/interfaces/IPiece';
export declare class Piece implements IPiece {
    type: TetrominoType;
    shape: IPieceShape;
    color: string;
    position: {
        x: number;
        y: number;
    };
    constructor(type: TetrominoType);
    static random(): Piece;
}
//# sourceMappingURL=Piece.d.ts.map
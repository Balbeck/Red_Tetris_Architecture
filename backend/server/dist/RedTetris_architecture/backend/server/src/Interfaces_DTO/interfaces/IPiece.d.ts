export type IPieceShape = number[][];
export declare enum TetrominoType {
    I = "I",
    O = "O",
    T = "T",
    S = "S",
    Z = "Z",
    J = "J",
    L = "L"
}
export declare enum CellType {
    EMPTY = 0,
    FILLED = 1,
    GHOST = 2,
    INDESTRUCTIBLE = 3
}
export interface IPiece {
    type: TetrominoType;
    shape: IPieceShape;
    color: string;
    position: {
        x: number;
        y: number;
    };
}
//# sourceMappingURL=IPiece.d.ts.map
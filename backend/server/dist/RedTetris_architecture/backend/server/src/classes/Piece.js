"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Piece = void 0;
const IPiece_1 = require("../Interfaces_DTO/interfaces/IPiece");
const TETROMINOES = {
    [IPiece_1.TetrominoType.I]: {
        shape: [[1, 1, 1, 1]],
        color: '#00f0f0',
    },
    [IPiece_1.TetrominoType.O]: {
        shape: [
            [1, 1],
            [1, 1],
        ],
        color: '#f0f000',
    },
    [IPiece_1.TetrominoType.T]: {
        shape: [
            [0, 1, 0],
            [1, 1, 1],
        ],
        color: '#a000f0',
    },
    [IPiece_1.TetrominoType.S]: {
        shape: [
            [0, 1, 1],
            [1, 1, 0],
        ],
        color: '#00f000',
    },
    [IPiece_1.TetrominoType.Z]: {
        shape: [
            [1, 1, 0],
            [0, 1, 1],
        ],
        color: '#f00000',
    },
    [IPiece_1.TetrominoType.J]: {
        shape: [
            [1, 0, 0],
            [1, 1, 1],
        ],
        color: '#0000f0',
    },
    [IPiece_1.TetrominoType.L]: {
        shape: [
            [0, 0, 1],
            [1, 1, 1],
        ],
        color: '#f0a000',
    },
};
class Piece {
    constructor(type) {
        this.type = type;
        this.shape = TETROMINOES[type].shape;
        this.color = TETROMINOES[type].color;
        this.position = { x: 3, y: 0 };
    }
    static random() {
        const types = Object.values(IPiece_1.TetrominoType);
        const randomType = types[Math.floor(Math.random() * types.length)];
        return new Piece(randomType);
    }
}
exports.Piece = Piece;
//# sourceMappingURL=Piece.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.CellType = exports.TetrominoType = void 0;
var TetrominoType;
(function (TetrominoType) {
    TetrominoType["I"] = "I";
    TetrominoType["O"] = "O";
    TetrominoType["T"] = "T";
    TetrominoType["S"] = "S";
    TetrominoType["Z"] = "Z";
    TetrominoType["J"] = "J";
    TetrominoType["L"] = "L";
})(TetrominoType || (exports.TetrominoType = TetrominoType = {}));
var CellType;
(function (CellType) {
    CellType[CellType["EMPTY"] = 0] = "EMPTY";
    CellType[CellType["FILLED"] = 1] = "FILLED";
    CellType[CellType["GHOST"] = 2] = "GHOST";
    CellType[CellType["INDESTRUCTIBLE"] = 3] = "INDESTRUCTIBLE";
})(CellType || (exports.CellType = CellType = {}));
//# sourceMappingURL=IPiece.js.map
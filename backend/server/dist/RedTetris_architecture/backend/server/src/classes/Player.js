"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Player = void 0;
const IPiece_1 = require("../Interfaces_DTO/interfaces/IPiece");
const BOARD_WIDTH = 10;
const BOARD_HEIGHT = 20;
function createEmptyBoard() {
    return Array.from({ length: BOARD_HEIGHT }, () => Array(BOARD_WIDTH).fill(IPiece_1.CellType.EMPTY));
}
class Player {
    constructor(socketId, name, isHost = false) {
        this.socketId = socketId;
        this.name = name;
        this.board = createEmptyBoard();
        this.isAlive = true;
        this.isHost = isHost;
    }
    toPublic() {
        return {
            name: this.name,
            isHost: this.isHost,
            isAlive: this.isAlive,
        };
    }
    /**
     * Calculate the height of each column (spectrum) from the board
     * Returns an array of heights for each column (0-10)
     */
    getSpectrum() {
        const spectrum = new Array(BOARD_WIDTH).fill(0);
        for (let col = 0; col < BOARD_WIDTH; col++) {
            for (let row = BOARD_HEIGHT - 1; row >= 0; row--) {
                if (this.board[row][col] !== IPiece_1.CellType.EMPTY) {
                    spectrum[col] = BOARD_HEIGHT - row;
                    break;
                }
            }
        }
        return spectrum;
    }
}
exports.Player = Player;
//# sourceMappingURL=Player.js.map
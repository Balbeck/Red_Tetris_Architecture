"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Game = void 0;
const IGame_1 = require("../Interfaces_DTO/interfaces/IGame");
const Piece_1 = require("./Piece");
const IPiece_1 = require("../Interfaces_DTO/interfaces/IPiece");
class Game {
    constructor(room, hostSocketId) {
        this.room = room;
        this.players = [];
        this.pieceSequence = [];
        this.status = IGame_1.GameStatus.WAITING;
        this.hostSocketId = hostSocketId;
        this.playerMap = new Map();
    }
    addPlayer(player) {
        this.players.push(player.socketId);
        this.playerMap.set(player.socketId, player);
    }
    removePlayer(socketId) {
        this.players = this.players.filter((id) => id !== socketId);
        this.playerMap.delete(socketId);
    }
    getPlayer(socketId) {
        return this.playerMap.get(socketId);
    }
    getAllPlayers() {
        return Array.from(this.playerMap.values());
    }
    generatePieceSequence(count = 100) {
        const types = Object.values(IPiece_1.TetrominoType);
        this.pieceSequence = Array.from({ length: count }, () => new Piece_1.Piece(types[Math.floor(Math.random() * types.length)]));
    }
    start() {
        this.status = IGame_1.GameStatus.PLAYING;
        this.generatePieceSequence();
    }
    end() {
        this.status = IGame_1.GameStatus.FINISHED;
    }
    toPublicState() {
        return {
            room: this.room,
            players: this.getAllPlayers().map((p) => p.toPublic()),
            status: this.status,
        };
    }
    /**
     * Check if the game is over (only 1 or 0 players alive)
     * Returns the winner's name if game is over, null otherwise
     */
    checkGameOver() {
        const alivePlayers = this.getAllPlayers().filter((p) => p.isAlive);
        if (alivePlayers.length === 1) {
            return alivePlayers[0].name;
        }
        if (alivePlayers.length === 0) {
            return null; // No winner (all dead)
        }
        return null; // Game still ongoing
    }
}
exports.Game = Game;
//# sourceMappingURL=Game.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateSequence = generateSequence;
exports.distributePieces = distributePieces;
const gameService_1 = require("./gameService");
function generateSequence(dto) {
    const room = 'room' in dto ? dto.room : undefined;
    if (!room)
        return [];
    const game = (0, gameService_1.getGame)(room);
    if (!game)
        return [];
    // Only generate if not already generated (for startGame)
    if (game.pieceSequence.length === 0) {
        game.generatePieceSequence(200);
    }
    return game.pieceSequence;
}
function distributePieces(dto) {
    // The server sends the same piece sequence to all players in the room
    // This ensures synchronized piece ordering across clients
    // Actual distribution is handled by socketHandler via emit
}
//# sourceMappingURL=pieceService.js.map
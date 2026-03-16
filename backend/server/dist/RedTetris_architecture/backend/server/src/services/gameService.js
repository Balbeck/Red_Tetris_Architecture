"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createGame = createGame;
exports.getGame = getGame;
exports.startGame = startGame;
exports.endGame = endGame;
exports.applyPenalty = applyPenalty;
exports.deleteGame = deleteGame;
exports.getAllGames = getAllGames;
const Game_1 = require("../classes/Game");
// In-memory store (no DB needed per subject)
const games = new Map();
function createGame(dto) {
    if (!games.has(dto.room)) {
        // Will be set properly when first player joins via playerService
        const game = new Game_1.Game(dto.room, '');
        games.set(dto.room, game);
    }
    return games.get(dto.room);
}
function getGame(room) {
    return games.get(room);
}
function startGame(dto) {
    const game = games.get(dto.room);
    if (!game)
        return null;
    game.start();
    return game;
}
function endGame(roomOrDTO) {
    const room = typeof roomOrDTO === 'string' ? roomOrDTO : roomOrDTO.room;
    const game = games.get(room);
    if (game) {
        game.end();
    }
}
function applyPenalty(dto) {
    // Penalty logic will be implemented during gameplay phase
    const game = games.get(dto.room);
    if (!game)
        return;
    // TODO: apply penalty rows to all alive players except fromPlayer
}
function deleteGame(room) {
    games.delete(room);
}
function getAllGames() {
    return games;
}
//# sourceMappingURL=gameService.js.map
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.addPlayer = addPlayer;
exports.removePlayer = removePlayer;
exports.updateBoard = updateBoard;
exports.electNewHost = electNewHost;
const Player_1 = require("../classes/Player");
const gameService_1 = require("./gameService");
function addPlayer(dto) {
    // Ensure game exists
    (0, gameService_1.createGame)({ room: dto.room, playerName: dto.playerName });
    const game = (0, gameService_1.getGame)(dto.room);
    if (!game)
        return null;
    const isHost = game.players.length === 0;
    const player = new Player_1.Player(dto.socketId, dto.playerName, isHost);
    if (isHost) {
        game.hostSocketId = dto.socketId;
    }
    game.addPlayer(player);
    return player;
}
function removePlayer(dto) {
    const game = (0, gameService_1.getGame)(dto.room);
    if (!game)
        return;
    game.removePlayer(dto.socketId);
}
function updateBoard(dto) {
    // Find game containing this player
    const { getAllGames } = require('./gameService');
    const games = getAllGames();
    for (const game of games.values()) {
        const player = game.getPlayer(dto.socketId);
        if (player) {
            player.board = dto.board;
            break;
        }
    }
}
function electNewHost(dto) {
    const game = (0, gameService_1.getGame)(dto.room);
    if (!game)
        return null;
    game.removePlayer(dto.socketId);
    if (game.players.length === 0)
        return null;
    const newHostId = game.players[0];
    const newHost = game.getPlayer(newHostId);
    if (newHost) {
        newHost.isHost = true;
        game.hostSocketId = newHostId;
    }
    return newHostId;
}
//# sourceMappingURL=playerService.js.map
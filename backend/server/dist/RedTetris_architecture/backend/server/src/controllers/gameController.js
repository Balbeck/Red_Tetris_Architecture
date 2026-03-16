"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleStart = handleStart;
exports.handleSpectrum = handleSpectrum;
exports.handlePenalty = handlePenalty;
exports.handlePlayerGameOver = handlePlayerGameOver;
exports.handleBoardUpdate = handleBoardUpdate;
exports.handleRequestPieces = handleRequestPieces;
exports.broadcastRoomUpdate = broadcastRoomUpdate;
const IGame_1 = require("../Interfaces_DTO/interfaces/IGame");
const gameService_1 = require("../services/gameService");
const pieceService_1 = require("../services/pieceService");
function handleStart(io, socket, dto) {
    const game = (0, gameService_1.getGame)(dto.room);
    if (!game) {
        socket.emit('error', { message: `Room ${dto.room} not found` });
        return;
    }
    if (game.hostSocketId !== socket.id) {
        socket.emit('error', { message: 'Only the host can start the game' });
        return;
    }
    (0, gameService_1.startGame)(dto);
    const pieces = (0, pieceService_1.generateSequence)(dto);
    io.to(dto.room).emit('gameState', game.toPublicState());
    io.to(dto.room).emit('pieces', { room: dto.room, pieces });
    // Broadcast room status update to all clients
    broadcastRoomUpdate(io);
}
function handleSpectrum(io, socket, dto) {
    // Broadcast spectrum to all other players in the room
    socket.to(dto.room).emit('spectrum', {
        playerName: dto.playerName,
        heights: dto.heights,
        isAlive: dto.isAlive !== undefined ? dto.isAlive : true,
    });
}
function handlePenalty(io, socket, dto) {
    // Broadcast penalty to all other players in the room
    socket.to(dto.room).emit('penalty', dto);
}
function handlePlayerGameOver(io, socket, dto) {
    const game = (0, gameService_1.getGame)(dto.room);
    if (!game) {
        socket.emit('error', { message: `Room ${dto.room} not found` });
        return;
    }
    // Mark player as dead
    const player = game.getAllPlayers().find((p) => p.name === dto.playerName);
    if (player) {
        player.isAlive = false;
    }
    // Broadcast player eliminated to the room
    io.to(dto.room).emit('playerEliminated', { playerName: dto.playerName });
    io.to(dto.room).emit('gameState', game.toPublicState());
    // Check if game is over
    const winner = game.checkGameOver();
    if (winner) {
        (0, gameService_1.endGame)(dto.room);
        // Calculate rankings (placeholder)
        const rankings = game
            .getAllPlayers()
            .filter((p) => p.isAlive)
            .map((p, idx) => ({ name: p.name, position: idx + 1 }));
        const gameOverData = {
            winner,
            rankings,
        };
        io.to(dto.room).emit('gameOver', gameOverData);
        broadcastRoomUpdate(io);
    }
}
function handleBoardUpdate(io, socket, dto) {
    const game = (0, gameService_1.getGame)(dto.room);
    if (!game) {
        socket.emit('error', { message: `Room ${dto.room} not found` });
        return;
    }
    // Update player's board
    const player = game.getAllPlayers().find((p) => p.name === dto.playerName);
    if (player) {
        player.board = dto.grid;
        // Calculate and broadcast spectrum
        const spectrum = player.getSpectrum();
        io.to(dto.room).emit('spectrum', {
            playerName: dto.playerName,
            heights: spectrum,
            isAlive: player.isAlive,
        });
        // Broadcast opponent boards to all players in the room (shadow boards of opponents)
        const opponentBoards = game
            .getAllPlayers()
            .filter((p) => p.name !== dto.playerName && p.isAlive)
            .map((p) => ({
            playerName: p.name,
            board: p.board,
            isAlive: p.isAlive,
        }));
        io.to(dto.room).emit('opponentBoards', {
            room: dto.room,
            opponents: opponentBoards,
        });
    }
}
function handleRequestPieces(io, socket, dto) {
    const game = (0, gameService_1.getGame)(dto.room);
    if (!game) {
        socket.emit('error', { message: `Room ${dto.room} not found` });
        return;
    }
    const pieces = (0, pieceService_1.generateSequence)(dto);
    socket.emit('pieces', { room: dto.room, pieces });
}
/**
 * Broadcast current rooms state to all connected clients
 */
function broadcastRoomUpdate(io) {
    const games = (0, gameService_1.getAllGames)();
    const rooms = Array.from(games.values()).map((game) => ({
        name: game.room,
        status: game.status === IGame_1.GameStatus.PLAYING ? 'ingame' : 'waiting',
        playerCount: game.players.length,
    }));
    io.emit('rooms:update', rooms);
}
//# sourceMappingURL=gameController.js.map
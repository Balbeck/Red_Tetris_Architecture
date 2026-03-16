"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleJoin = handleJoin;
exports.handleRoomCreate = handleRoomCreate;
exports.handleRoomJoin = handleRoomJoin;
exports.handleLeaveRoom = handleLeaveRoom;
exports.handleDisconnect = handleDisconnect;
const playerService_1 = require("../services/playerService");
const gameService_1 = require("../services/gameService");
const gameController_1 = require("./gameController");
function handleJoin(io, socket, dto) {
    const player = (0, playerService_1.addPlayer)({
        socketId: socket.id,
        playerName: dto.playerName,
        room: dto.room,
    });
    if (!player) {
        socket.emit('error', { message: 'Could not join room' });
        return;
    }
    socket.join(dto.room);
    const game = (0, gameService_1.getGame)(dto.room);
    if (game) {
        io.to(dto.room).emit('gameState', game.toPublicState());
    }
    // Broadcast room update
    (0, gameController_1.broadcastRoomUpdate)(io);
}
function handleRoomCreate(io, socket, dto) {
    // Add player which will create the room if it doesn't exist
    const player = (0, playerService_1.addPlayer)({
        socketId: socket.id,
        playerName: dto.playerName,
        room: dto.room,
    });
    if (!player) {
        socket.emit('error', { message: 'Could not create room' });
        return;
    }
    socket.join(dto.room);
    const game = (0, gameService_1.getGame)(dto.room);
    if (game) {
        io.emit('room:created', {
            name: dto.room,
            status: 'waiting',
            playerCount: game.players.length,
        });
    }
    (0, gameController_1.broadcastRoomUpdate)(io);
}
function handleRoomJoin(io, socket, dto) {
    handleJoin(io, socket, { room: dto.room, playerName: dto.playerName });
}
function handleLeaveRoom(io, socket, dto) {
    const game = (0, gameService_1.getGame)(dto.room);
    if (!game) {
        socket.emit('error', { message: `Room ${dto.room} not found` });
        return;
    }
    // Remove player
    (0, playerService_1.removePlayer)({ socketId: socket.id, room: dto.room });
    socket.leave(dto.room);
    // If room is now empty, delete it
    if (game.players.length === 0) {
        (0, gameService_1.deleteGame)(dto.room);
        io.emit('room:deleted', { name: dto.room });
        (0, gameController_1.broadcastRoomUpdate)(io);
        return;
    }
    // If host left, elect new host
    if (game.hostSocketId === socket.id) {
        const newHostId = (0, playerService_1.electNewHost)({ socketId: socket.id, room: dto.room });
        if (newHostId) {
            const newHost = game.getPlayer(newHostId);
            io.to(dto.room).emit('newHost', {
                socketId: newHostId,
                name: newHost?.name,
            });
        }
    }
    io.to(dto.room).emit('gameState', game.toPublicState());
    (0, gameController_1.broadcastRoomUpdate)(io);
}
function handleDisconnect(io, socket) {
    // Find which room this socket was in
    const games = (0, gameService_1.getAllGames)();
    for (const [room, game] of games.entries()) {
        if (game.players.includes(socket.id)) {
            const dto = { room, playerName: '' };
            handleLeaveRoom(io, socket, dto);
            return;
        }
    }
}
//# sourceMappingURL=playerController.js.map
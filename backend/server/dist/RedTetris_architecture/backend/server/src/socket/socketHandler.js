"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getConnectedPlayers = getConnectedPlayers;
exports.registerSocketHandlers = registerSocketHandlers;
const playerController_1 = require("../controllers/playerController");
const gameController_1 = require("../controllers/gameController");
const pieceController_1 = require("../controllers/pieceController");
// ── Connected players registry (outside any room / lobby) ────────────────────
const connectedPlayers = new Map(); // socketId → playerName
function getConnectedPlayers() {
    return connectedPlayers;
}
function broadcastConnectedPlayers(io) {
    const list = Array.from(connectedPlayers.entries()).map(([socketId, name]) => ({
        socketId,
        name,
    }));
    io.emit('connectedPlayers', list);
    io.emit('users:online', list);
}
function registerSocketHandlers(io) {
    io.on('connection', (socket) => {
        console.log(`[Socket] Client connected: ${socket.id}`);
        // ── Register (lobby) ──────────────────────────────────────────────────────
        socket.on('register', (data) => {
            connectedPlayers.set(socket.id, data.playerName);
            console.log(`[Socket] register - ${data.playerName} (${socket.id})`);
            broadcastConnectedPlayers(io);
            io.emit('users:joined', { id: socket.id, username: data.playerName });
        });
        // ── Room / Game ───────────────────────────────────────────────────────────
        socket.on('joinRoom', (dto) => {
            console.log(`[Socket] joinRoom - player: ${dto.playerName}, room: ${dto.room}`);
            (0, playerController_1.handleJoin)(io, socket, dto);
        });
        socket.on('room:create', (dto) => {
            console.log(`[Socket] room:create - room: ${dto.room}, player: ${dto.playerName}`);
            (0, playerController_1.handleRoomCreate)(io, socket, dto);
        });
        socket.on('room:join', (dto) => {
            console.log(`[Socket] room:join - room: ${dto.room}, player: ${dto.playerName}`);
            (0, playerController_1.handleRoomJoin)(io, socket, dto);
        });
        socket.on('leaveRoom', (dto) => {
            console.log(`[Socket] leaveRoom - room: ${dto.room}, player: ${dto.playerName}`);
            (0, playerController_1.handleLeaveRoom)(io, socket, dto);
        });
        socket.on('startGame', (dto) => {
            console.log(`[Socket] startGame - room: ${dto.room}`);
            (0, gameController_1.handleStart)(io, socket, dto);
        });
        socket.on('lockPiece', (dto) => {
            (0, pieceController_1.handleLock)(io, socket, dto);
        });
        socket.on('updateSpectrum', (dto) => {
            (0, gameController_1.handleSpectrum)(io, socket, dto);
        });
        socket.on('penalty', (dto) => {
            (0, gameController_1.handlePenalty)(io, socket, dto);
        });
        socket.on('playerGameOver', (dto) => {
            console.log(`[Socket] playerGameOver - room: ${dto.room}, player: ${dto.playerName}`);
            (0, gameController_1.handlePlayerGameOver)(io, socket, dto);
        });
        socket.on('boardUpdate', (dto) => {
            console.log(`[Socket] boardUpdate - room: ${dto.room}, player: ${dto.playerName}`);
            (0, gameController_1.handleBoardUpdate)(io, socket, dto);
        });
        socket.on('requestPieces', (dto) => {
            console.log(`[Socket] requestPieces - room: ${dto.room}`);
            (0, gameController_1.handleRequestPieces)(io, socket, dto);
        });
        // ── Invitations ───────────────────────────────────────────────────────────
        socket.on('invitePlayer', (data) => {
            console.log(`[Socket] invite: ${data.fromName} → ${data.toSocketId}`);
            io.to(data.toSocketId).emit('invitation', {
                fromSocketId: socket.id,
                fromName: data.fromName,
            });
        });
        socket.on('acceptInvitation', (data) => {
            const roomName = `${data.fromName}_Room`;
            console.log(`[Socket] acceptInvitation - ${data.playerName} accepts ${data.fromName}, room: ${roomName}`);
            // Get sender socket
            const senderSocket = io.sockets.sockets.get(data.fromSocketId);
            if (!senderSocket) {
                socket.emit('error', { message: 'Invitation sender is no longer connected' });
                return;
            }
            // Create room with sender as host
            (0, playerController_1.handleRoomCreate)(io, senderSocket, {
                room: roomName,
                playerName: data.fromName,
            });
            // Add accepter to the room
            (0, playerController_1.handleJoin)(io, socket, {
                room: roomName,
                playerName: data.playerName,
            });
            // Notify both players to navigate to the lobby
            senderSocket.emit('invitation:roomReady', {
                room: roomName,
                playerName: data.fromName,
            });
            socket.emit('invitation:roomReady', {
                room: roomName,
                playerName: data.playerName,
            });
        });
        socket.on('declineInvitation', (data) => {
            console.log(`[Socket] declineInvitation - declined by ${data.declinedBy}`);
            io.to(data.toSocketId).emit('invitationDeclined', {
                declinedBy: data.declinedBy,
            });
        });
        // ── Disconnect ────────────────────────────────────────────────────────────
        socket.on('disconnect', () => {
            console.log(`[Socket] Client disconnected: ${socket.id}`);
            const playerName = connectedPlayers.get(socket.id);
            connectedPlayers.delete(socket.id);
            broadcastConnectedPlayers(io);
            if (playerName) {
                io.emit('users:left', { id: socket.id });
            }
            (0, playerController_1.handleDisconnect)(io, socket);
        });
    });
}
//# sourceMappingURL=socketHandler.js.map
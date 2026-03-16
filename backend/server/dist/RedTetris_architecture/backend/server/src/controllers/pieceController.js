"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.handleLock = handleLock;
const gameService_1 = require("../services/gameService");
function handleLock(io, socket, dto) {
    const game = (0, gameService_1.getGame)(dto.room);
    if (!game) {
        socket.emit('error', { message: `Room ${dto.room} not found` });
        return;
    }
    // Broadcast piece lock to all players in the room
    io.to(dto.room).emit('pieceLocked', dto);
}
//# sourceMappingURL=pieceController.js.map
import { Server, Socket } from 'socket.io';
import {
  JoinRoomDTO,
  StartGameDTO,
  PenaltyDTO,
  RoomCreateDTO,
  RoomJoinDTO,
} from '../Interfaces_DTO/dto/game.dto';
import { PieceLockDTO } from '../Interfaces_DTO/dto/piece.dto';
import { SpectrumUpdateDTO } from '../Interfaces_DTO/dto/spectrum.dto';
import {
  PlayerGameOverDTO,
  BoardUpdateDTO,
  RequestPiecesDTO,
  LeaveRoomDTO,
} from '../Interfaces_DTO/dto/player.dto';
import {
  handleJoin,
  handleDisconnect,
  handleRoomCreate,
  handleRoomJoin,
  handleLeaveRoom,
} from '../controllers/playerController';
import {
  handleStart,
  handleSpectrum,
  handlePenalty,
  handlePlayerGameOver,
  handleBoardUpdate,
  handleRequestPieces,
  broadcastRoomUpdate,
} from '../controllers/gameController';
import { handleLock } from '../controllers/pieceController';

// ── Connected players registry (outside any room / lobby) ────────────────────
const connectedPlayers: Map<string, string> = new Map(); // socketId → playerName

export function getConnectedPlayers(): Map<string, string> {
  return connectedPlayers;
}

function broadcastConnectedPlayers(io: Server): void {
  const list = Array.from(connectedPlayers.entries()).map(([socketId, name]) => ({
    socketId,
    name,
  }));
  io.emit('connectedPlayers', list);
  io.emit('users:online', list);
}

export function registerSocketHandlers(io: Server): void {
  io.on('connection', (socket: Socket) => {
    console.log(`[Socket] Client connected: ${socket.id}`);

    // ── Register (lobby) ──────────────────────────────────────────────────────
    socket.on('register', (data: { playerName: string }) => {
      connectedPlayers.set(socket.id, data.playerName);
      console.log(`[Socket] register - ${data.playerName} (${socket.id})`);
      broadcastConnectedPlayers(io);
      io.emit('users:joined', { id: socket.id, username: data.playerName });
    });

    // ── Room / Game ───────────────────────────────────────────────────────────
    socket.on('joinRoom', (dto: JoinRoomDTO) => {
      console.log(`[Socket] joinRoom - player: ${dto.playerName}, room: ${dto.room}`);
      handleJoin(io, socket, dto);
    });

    socket.on('room:create', (dto: RoomCreateDTO) => {
      console.log(`[Socket] room:create - room: ${dto.room}, player: ${dto.playerName}`);
      handleRoomCreate(io, socket, dto);
    });

    socket.on('room:join', (dto: RoomJoinDTO) => {
      console.log(`[Socket] room:join - room: ${dto.room}, player: ${dto.playerName}`);
      handleRoomJoin(io, socket, dto);
    });

    socket.on('leaveRoom', (dto: LeaveRoomDTO) => {
      console.log(`[Socket] leaveRoom - room: ${dto.room}, player: ${dto.playerName}`);
      handleLeaveRoom(io, socket, dto);
    });

    socket.on('startGame', (dto: StartGameDTO) => {
      console.log(`[Socket] startGame - room: ${dto.room}`);
      handleStart(io, socket, dto);
    });

    socket.on('lockPiece', (dto: PieceLockDTO) => {
      handleLock(io, socket, dto);
    });

    socket.on('updateSpectrum', (dto: SpectrumUpdateDTO) => {
      handleSpectrum(io, socket, dto);
    });

    socket.on('penalty', (dto: PenaltyDTO) => {
      handlePenalty(io, socket, dto);
    });

    socket.on('playerGameOver', (dto: PlayerGameOverDTO) => {
      console.log(`[Socket] playerGameOver - room: ${dto.room}, player: ${dto.playerName}`);
      handlePlayerGameOver(io, socket, dto);
    });

    socket.on('boardUpdate', (dto: BoardUpdateDTO) => {
      handleBoardUpdate(io, socket, dto);
    });

    socket.on('requestPieces', (dto: RequestPiecesDTO) => {
      console.log(`[Socket] requestPieces - room: ${dto.room}`);
      handleRequestPieces(io, socket, dto);
    });

    // ── Invitations ───────────────────────────────────────────────────────────
    socket.on(
      'invitePlayer',
      (data: { toSocketId: string; fromName: string }) => {
        console.log(`[Socket] invite: ${data.fromName} → ${data.toSocketId}`);
        io.to(data.toSocketId).emit('invitation', {
          fromSocketId: socket.id,
          fromName: data.fromName,
        });
      }
    );

    socket.on(
      'acceptInvitation',
      (data: { fromSocketId: string; fromName: string; playerName: string }) => {
        const roomName = `${data.fromName}_Room`;
        console.log(`[Socket] acceptInvitation - ${data.playerName} accepts ${data.fromName}, room: ${roomName}`);

        // Get sender socket
        const senderSocket = io.sockets.sockets.get(data.fromSocketId);
        if (!senderSocket) {
          socket.emit('error', { message: 'Invitation sender is no longer connected' });
          return;
        }

        // Create room with sender as host
        handleRoomCreate(io, senderSocket, {
          room: roomName,
          playerName: data.fromName,
        });

        // Add accepter to the room
        handleJoin(io, socket, {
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
      }
    );

    socket.on(
      'declineInvitation',
      (data: { toSocketId: string; declinedBy: string }) => {
        console.log(`[Socket] declineInvitation - declined by ${data.declinedBy}`);
        io.to(data.toSocketId).emit('invitationDeclined', {
          declinedBy: data.declinedBy,
        });
      }
    );

    // ── Disconnect ────────────────────────────────────────────────────────────
    socket.on('disconnect', () => {
      console.log(`[Socket] Client disconnected: ${socket.id}`);
      const playerName = connectedPlayers.get(socket.id);
      connectedPlayers.delete(socket.id);
      broadcastConnectedPlayers(io);
      if (playerName) {
        io.emit('users:left', { id: socket.id });
      }
      handleDisconnect(io, socket);
    });
  });
}

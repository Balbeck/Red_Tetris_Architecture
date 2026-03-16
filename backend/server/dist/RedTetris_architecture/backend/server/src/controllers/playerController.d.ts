import { Socket, Server } from 'socket.io';
import { JoinRoomDTO, RoomCreateDTO, RoomJoinDTO } from '../Interfaces_DTO/dto/game.dto';
import { LeaveRoomDTO } from '../Interfaces_DTO/dto/player.dto';
export declare function handleJoin(io: Server, socket: Socket, dto: JoinRoomDTO): void;
export declare function handleRoomCreate(io: Server, socket: Socket, dto: RoomCreateDTO): void;
export declare function handleRoomJoin(io: Server, socket: Socket, dto: RoomJoinDTO): void;
export declare function handleLeaveRoom(io: Server, socket: Socket, dto: LeaveRoomDTO): void;
export declare function handleDisconnect(io: Server, socket: Socket): void;
//# sourceMappingURL=playerController.d.ts.map
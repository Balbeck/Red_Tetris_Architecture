import { CellType } from '../interfaces/IPiece';
export interface PlayerJoinDTO {
    socketId: string;
    playerName: string;
    room: string;
}
export interface PlayerUpdateDTO {
    socketId: string;
    board: CellType[][];
}
export interface PlayerEliminatedDTO {
    socketId: string;
    room: string;
}
export interface PlayerPublicDTO {
    name: string;
    isHost: boolean;
    isAlive: boolean;
}
export interface PlayerGameOverDTO {
    room: string;
    playerName: string;
}
export interface LeaveRoomDTO {
    room: string;
    playerName: string;
}
export interface BoardUpdateDTO {
    room: string;
    grid: CellType[][];
    playerName: string;
}
export interface RequestPiecesDTO {
    room: string;
}
//# sourceMappingURL=player.dto.d.ts.map
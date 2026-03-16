import { IPlayerPublic } from '../interfaces/IPlayer';
import { GameStatus } from '../interfaces/IGame';
export interface JoinRoomDTO {
    room: string;
    playerName: string;
}
export interface StartGameDTO {
    room: string;
    hostSocketId: string;
}
export interface GameStateDTO {
    room: string;
    players: IPlayerPublic[];
    status: GameStatus;
}
export interface PenaltyDTO {
    room: string;
    lines: number;
    fromPlayer: string;
}
export interface RoomCreateDTO {
    room: string;
    playerName: string;
}
export interface RoomJoinDTO {
    room: string;
    playerName: string;
}
export interface RoomInfo {
    name: string;
    status: 'waiting' | 'ingame';
    playerCount: number;
}
export interface GameOverDTO {
    winner: string | null;
    rankings: Array<{
        name: string;
        position: number;
    }>;
}
//# sourceMappingURL=game.dto.d.ts.map
import { CellType } from './IPiece';
export interface IPlayer {
    socketId: string;
    name: string;
    board: CellType[][];
    isAlive: boolean;
    isHost: boolean;
}
export interface IPlayerPublic {
    name: string;
    isHost: boolean;
    isAlive: boolean;
}
//# sourceMappingURL=IPlayer.d.ts.map
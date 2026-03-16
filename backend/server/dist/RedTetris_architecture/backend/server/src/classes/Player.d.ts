import { IPlayer } from '../Interfaces_DTO/interfaces/IPlayer';
import { CellType } from '../Interfaces_DTO/interfaces/IPiece';
export declare class Player implements IPlayer {
    socketId: string;
    name: string;
    board: CellType[][];
    isAlive: boolean;
    isHost: boolean;
    constructor(socketId: string, name: string, isHost?: boolean);
    toPublic(): {
        name: string;
        isHost: boolean;
        isAlive: boolean;
    };
    /**
     * Calculate the height of each column (spectrum) from the board
     * Returns an array of heights for each column (0-10)
     */
    getSpectrum(): number[];
}
//# sourceMappingURL=Player.d.ts.map
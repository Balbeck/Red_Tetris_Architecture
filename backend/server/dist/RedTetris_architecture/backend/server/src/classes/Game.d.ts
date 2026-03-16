import { IGame, GameStatus } from '../Interfaces_DTO/interfaces/IGame';
import { IPiece } from '../Interfaces_DTO/interfaces/IPiece';
import { Player } from './Player';
export declare class Game implements IGame {
    room: string;
    players: string[];
    pieceSequence: IPiece[];
    status: GameStatus;
    hostSocketId: string;
    private playerMap;
    constructor(room: string, hostSocketId: string);
    addPlayer(player: Player): void;
    removePlayer(socketId: string): void;
    getPlayer(socketId: string): Player | undefined;
    getAllPlayers(): Player[];
    generatePieceSequence(count?: number): void;
    start(): void;
    end(): void;
    toPublicState(): {
        room: string;
        players: {
            name: string;
            isHost: boolean;
            isAlive: boolean;
        }[];
        status: GameStatus;
    };
    /**
     * Check if the game is over (only 1 or 0 players alive)
     * Returns the winner's name if game is over, null otherwise
     */
    checkGameOver(): string | null;
}
//# sourceMappingURL=Game.d.ts.map
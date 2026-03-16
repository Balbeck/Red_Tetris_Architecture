export declare enum GameStatus {
    WAITING = "WAITING",
    PLAYING = "PLAYING",
    FINISHED = "FINISHED"
}
export interface IRoom {
    name: string;
    gameId: string;
}
export interface IGame {
    room: string;
    players: string[];
    pieceSequence: import('./IPiece').IPiece[];
    status: GameStatus;
    hostSocketId: string;
}
//# sourceMappingURL=IGame.d.ts.map
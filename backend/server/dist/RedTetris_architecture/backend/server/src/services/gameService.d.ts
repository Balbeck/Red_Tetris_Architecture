import { JoinRoomDTO, StartGameDTO, GameStateDTO, PenaltyDTO } from '../Interfaces_DTO/dto/game.dto';
import { Game } from '../classes/Game';
export declare function createGame(dto: JoinRoomDTO): Game;
export declare function getGame(room: string): Game | undefined;
export declare function startGame(dto: StartGameDTO): Game | null;
export declare function endGame(roomOrDTO: string | GameStateDTO): void;
export declare function applyPenalty(dto: PenaltyDTO): void;
export declare function deleteGame(room: string): void;
export declare function getAllGames(): Map<string, Game>;
//# sourceMappingURL=gameService.d.ts.map
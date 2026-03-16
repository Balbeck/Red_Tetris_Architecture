import { PlayerJoinDTO, PlayerEliminatedDTO, PlayerUpdateDTO } from '../Interfaces_DTO/dto/player.dto';
import { Player } from '../classes/Player';
export declare function addPlayer(dto: PlayerJoinDTO): Player | null;
export declare function removePlayer(dto: PlayerEliminatedDTO): void;
export declare function updateBoard(dto: PlayerUpdateDTO): void;
export declare function electNewHost(dto: PlayerEliminatedDTO): string | null;
//# sourceMappingURL=playerService.d.ts.map
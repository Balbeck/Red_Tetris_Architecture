import { IGame, GameStatus } from '../Interfaces_DTO/interfaces/IGame';
import { IPiece } from '../Interfaces_DTO/interfaces/IPiece';
import { Player } from './Player';
import { Piece } from './Piece';
import { TetrominoType } from '../Interfaces_DTO/interfaces/IPiece';

export class Game implements IGame {
  public room: string;
  public players: string[];
  public pieceSequence: IPiece[];
  public status: GameStatus;
  public hostSocketId: string;

  private playerMap: Map<string, Player>;

  constructor(room: string, hostSocketId: string) {
    this.room = room;
    this.players = [];
    this.pieceSequence = [];
    this.status = GameStatus.WAITING;
    this.hostSocketId = hostSocketId;
    this.playerMap = new Map();
  }

  public addPlayer(player: Player): void {
    this.players.push(player.socketId);
    this.playerMap.set(player.socketId, player);
  }

  public removePlayer(socketId: string): void {
    this.players = this.players.filter((id) => id !== socketId);
    this.playerMap.delete(socketId);
  }

  public getPlayer(socketId: string): Player | undefined {
    return this.playerMap.get(socketId);
  }

  public getAllPlayers(): Player[] {
    return Array.from(this.playerMap.values());
  }

  public generatePieceSequence(count: number = 100): void {
    const types = Object.values(TetrominoType);
    this.pieceSequence = Array.from(
      { length: count },
      () => new Piece(types[Math.floor(Math.random() * types.length)])
    );
  }

  public start(): void {
    this.status = GameStatus.PLAYING;
    this.generatePieceSequence();
  }

  public end(): void {
    this.status = GameStatus.FINISHED;
  }

  /** Reset the game to WAITING so players can start a new round in the same room. */
  public resetForNewGame(): void {
    this.getAllPlayers().forEach(p => { p.isAlive = true; });
    this.pieceSequence = [];
    this.status = GameStatus.WAITING;
  }

  public toPublicState() {
    return {
      room: this.room,
      players: this.getAllPlayers().map((p) => p.toPublic()),
      status: this.status,
    };
  }

  /**
   * Check if the game is over (only 1 or 0 players alive)
   * Returns the winner's name if game is over, null otherwise
   */
  public checkGameOver(): string | null {
    const alivePlayers = this.getAllPlayers().filter((p) => p.isAlive);

    if (alivePlayers.length === 1) {
      return alivePlayers[0].name;
    }

    if (alivePlayers.length === 0) {
      return null; // No winner (all dead)
    }

    return null; // Game still ongoing
  }
}

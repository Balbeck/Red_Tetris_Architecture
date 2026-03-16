import { createGame, getGame, startGame, deleteGame } from '../src/services/gameService';
import { GameStatus } from '../src/Interfaces_DTO/interfaces/IGame';

describe('gameService', () => {
  const room = 'test-room';

  afterEach(() => {
    deleteGame(room);
  });

  it('should create a new game', () => {
    const game = createGame({ room, playerName: 'Alice' });
    expect(game).toBeDefined();
    expect(game.room).toBe(room);
    expect(game.status).toBe(GameStatus.WAITING);
  });

  it('should return existing game if room already exists', () => {
    const g1 = createGame({ room, playerName: 'Alice' });
    const g2 = createGame({ room, playerName: 'Bob' });
    expect(g1).toBe(g2);
  });

  it('should start a game', () => {
    createGame({ room, playerName: 'Alice' });
    const game = startGame({ room, hostSocketId: 'socket-1' });
    expect(game?.status).toBe(GameStatus.PLAYING);
    expect(game?.pieceSequence.length).toBeGreaterThan(0);
  });

  it('should return undefined for non-existent room', () => {
    expect(getGame('unknown-room')).toBeUndefined();
  });
});

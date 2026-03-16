import { addPlayer, removePlayer } from '../src/services/playerService';
import { deleteGame, getGame } from '../src/services/gameService';

describe('playerService', () => {
  const room = 'player-test-room';

  afterEach(() => {
    deleteGame(room);
  });

  it('should add a player and make them host', () => {
    const player = addPlayer({ socketId: 'socket-1', playerName: 'Alice', room });
    expect(player).toBeDefined();
    expect(player?.isHost).toBe(true);
    expect(player?.name).toBe('Alice');
  });

  it('should not make second player host', () => {
    addPlayer({ socketId: 'socket-1', playerName: 'Alice', room });
    const player2 = addPlayer({ socketId: 'socket-2', playerName: 'Bob', room });
    expect(player2?.isHost).toBe(false);
  });

  it('should not overwrite host when same socket joins again (room:create then joinRoom)', () => {
    const player = addPlayer({ socketId: 'socket-1', playerName: 'Alice', room });
    expect(player?.isHost).toBe(true);

    // Simulates LobbyPage emitting joinRoom after room:create
    const playerAgain = addPlayer({ socketId: 'socket-1', playerName: 'Alice', room });
    expect(playerAgain?.isHost).toBe(true);

    const game = getGame(room);
    // Should not have duplicate entries
    expect(game?.players.filter(id => id === 'socket-1').length).toBe(1);
    expect(game?.players.length).toBe(1);
  });

  it('should remove a player from the game', () => {
    addPlayer({ socketId: 'socket-1', playerName: 'Alice', room });
    removePlayer({ socketId: 'socket-1', room });
    const game = getGame(room);
    expect(game?.players).not.toContain('socket-1');
  });
});

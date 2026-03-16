import { generateSequence } from '../src/services/pieceService';
import { createGame, deleteGame } from '../src/services/gameService';
import { addPlayer } from '../src/services/playerService';

describe('pieceService', () => {
  const room = 'piece-test-room';

  beforeEach(() => {
    createGame({ room, playerName: 'Alice' });
    addPlayer({ socketId: 'socket-1', playerName: 'Alice', room });
  });

  afterEach(() => {
    deleteGame(room);
  });

  it('should generate a piece sequence for a room', () => {
    const pieces = generateSequence({ room, hostSocketId: 'socket-1' });
    expect(pieces.length).toBeGreaterThan(0);
    expect(pieces[0]).toHaveProperty('type');
    expect(pieces[0]).toHaveProperty('shape');
    expect(pieces[0]).toHaveProperty('color');
  });
});

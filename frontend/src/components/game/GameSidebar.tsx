import { useAppSelector } from '../../store/hooks';
import NextPiecePreview from './NextPiecePreview';

const formatTime = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

const GameSidebar = () => {
  const { linesClearedCount, elapsedTime, players } = useAppSelector(s => s.game);
  const { currentUser } = useAppSelector(s => s.auth);
  const aliveCount = players.filter(p => p.isAlive).length;

  return (
    <div className="game-sidebar">
      <p className="game-sidebar__username">👤 {currentUser?.username}</p>
      <NextPiecePreview />
      <div className="game-sidebar__stats">
        <div className="game-sidebar__stat">
          <span className="game-sidebar__stat-label">Lines</span>
          <span className="game-sidebar__stat-value">{linesClearedCount}</span>
        </div>
        <div className="game-sidebar__stat">
          <span className="game-sidebar__stat-label">Time</span>
          <span className="game-sidebar__stat-value">{formatTime(elapsedTime)}</span>
        </div>
        {players.length > 1 && (
          <div className="game-sidebar__stat">
            <span className="game-sidebar__stat-label">Players alive</span>
            <span className="game-sidebar__stat-value">{aliveCount}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default GameSidebar;

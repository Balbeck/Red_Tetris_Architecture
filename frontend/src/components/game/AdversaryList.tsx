import { useAppSelector } from '../../store/hooks';
import ShadowBoard from './ShadowBoard';

const MAX_SHOWN = 3;

const AdversaryList = () => {
  const { opponentBoards } = useAppSelector(s => s.game);

  if (opponentBoards.length === 0) return null;

  // Alive first, dead at the end (will animate out)
  const sorted = [...opponentBoards].sort((a, b) => {
    if (a.isAlive === b.isAlive) return 0;
    return a.isAlive ? -1 : 1;
  });

  const visible = sorted.slice(0, MAX_SHOWN);
  const hiddenAliveCount = Math.max(
    0,
    opponentBoards.filter(b => b.isAlive).length - MAX_SHOWN,
  );

  return (
    <div className="adversary-list">
      <div className="adversary-list__header">
        <span className="adversary-list__title">Adversaires</span>
        <span className="adversary-list__count">
          {opponentBoards.filter(b => b.isAlive).length} en vie
        </span>
      </div>
      <div className="adversary-list__items">
        {visible.map(board => (
          <ShadowBoard key={board.playerName} opponent={board} />
        ))}
      </div>
      {hiddenAliveCount > 0 && (
        <div className="adversary-list__extra">
          +{hiddenAliveCount} autre{hiddenAliveCount > 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
};

export default AdversaryList;

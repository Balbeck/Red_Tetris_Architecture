import { useAppSelector } from '../../store/hooks';

const OnlineStats = () => {
  const { onlinePlayerCount } = useAppSelector(s => s.ui);
  return (
    <div className="online-stats">
      <div className="online-stats__item">
        <span className="online-stats__icon">👥</span>
        <span className="online-stats__value">{onlinePlayerCount}</span>
        <span className="online-stats__label">joueurs en ligne</span>
      </div>
    </div>
  );
};

export default OnlineStats;

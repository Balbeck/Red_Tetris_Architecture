import type { IPlayerInfo } from '../../types';
import OnlineUserAvatar from '../home/OnlineUserAvatar';

interface PlayerCardProps {
  player: IPlayerInfo;
}

const PlayerCard = ({ player }: PlayerCardProps) => (
  <div className={`player-card ${player.isHost ? 'player-card--host' : ''}`}>
    <OnlineUserAvatar username={player.name} />
    <div className="player-card__info">
      <span className="player-card__name">{player.name}</span>
      {player.isHost && <span className="player-card__badge">HOST</span>}
    </div>
    <span className={`player-card__status ${player.isAlive ? 'player-card__status--connected' : 'player-card__status--afk'}`}>
      {player.isAlive ? '✅' : '⏳'}
    </span>
  </div>
);

export default PlayerCard;

import { useAppSelector } from '../../store/hooks';
import PlayerCard from './PlayerCard';

const PlayerList = () => {
  const { currentRoom } = useAppSelector(s => s.room);
  const players = currentRoom?.playerList ?? [];
  const sorted = [...players].sort((a, b) => (b.isHost ? 1 : 0) - (a.isHost ? 1 : 0));

  return (
    <div className="player-list">
      <h3 className="player-list__title">Joueurs ({players.length})</h3>
      <div className="player-list__items">
        {sorted.map(p => <PlayerCard key={p.name} player={p} />)}
      </div>
    </div>
  );
};

export default PlayerList;

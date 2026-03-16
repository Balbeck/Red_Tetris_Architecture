import { useAppSelector } from '../../store/hooks';
import RoomCard from './RoomCard';
import PlayButton from './PlayButton';

const RoomList = () => {
  const { roomList } = useAppSelector(s => s.rooms);
  return (
    <section className="room-list-section">
      <div className="room-list-section__header">
        <h3>Rooms disponibles</h3>
        <PlayButton />
      </div>
      <div className="room-list">
        {roomList.length === 0
          ? <p className="room-list__empty">Aucune room active. Créez-en une !</p>
          : roomList.map(r => <RoomCard key={r.name} room={r} />)
        }
      </div>
    </section>
  );
};

export default RoomList;

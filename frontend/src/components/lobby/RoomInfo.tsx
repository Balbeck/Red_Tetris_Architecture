import { useAppSelector } from '../../store/hooks';

const RoomInfo = () => {
  const { currentRoom, playerCount } = useAppSelector(s => s.room);
  if (!currentRoom) return null;

  const statusText = playerCount >= 2 ? 'Ready to start!' : 'Waiting for players...';

  return (
    <div className="room-info">
      <h2 className="room-info__name">{currentRoom.name}</h2>
      <p className="room-info__host">Host : <strong>{currentRoom.host}</strong></p>
      <p className="room-info__status">{statusText}</p>
      <p className="room-info__count">{playerCount} joueur{playerCount > 1 ? 's' : ''} present{playerCount > 1 ? 's' : ''}</p>
    </div>
  );
};

export default RoomInfo;

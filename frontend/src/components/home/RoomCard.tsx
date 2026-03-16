import type { IRoom } from '../../types';
import RoomStatusBadge from './RoomStatusBadge';
import JoinRoomButton from './JoinRoomButton';

interface RoomCardProps {
  room: IRoom;
}

const RoomCard = ({ room }: RoomCardProps) => (
  <div className={`room-card room-card--${room.status}`}>
    <h4 className="room-card__name">{room.name}</h4>
    <RoomStatusBadge status={room.status} />
    <p className="room-card__players">👤 {room.playerCount} joueur{room.playerCount > 1 ? 's' : ''}</p>
    {room.status === 'waiting' && <JoinRoomButton roomName={room.name} />}
  </div>
);

export default RoomCard;

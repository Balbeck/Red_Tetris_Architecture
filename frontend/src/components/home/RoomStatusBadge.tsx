interface RoomStatusBadgeProps {
  status: 'waiting' | 'ingame';
}

const RoomStatusBadge = ({ status }: RoomStatusBadgeProps) => (
  <span className={`room-status-badge room-status-badge--${status}`}>
    {status === 'waiting' ? '🟢 En attente' : '🔴 En cours'}
  </span>
);

export default RoomStatusBadge;

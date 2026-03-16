import type { INotification } from '../../types';

interface NotificationItemProps {
  notification: INotification;
}

const typeIcon: Record<INotification['type'], string> = {
  player_joined: '👤',
  game_started: '🎮',
  room_created: '🏠',
  player_connected: '🟢',
};

const formatTime = (ts: number) => {
  const diff = Math.floor((Date.now() - ts) / 1000);
  if (diff < 60) return `il y a ${diff}s`;
  if (diff < 3600) return `il y a ${Math.floor(diff / 60)}min`;
  return `il y a ${Math.floor(diff / 3600)}h`;
};

const NotificationItem = ({ notification }: NotificationItemProps) => (
  <div className={`notification-item ${!notification.read ? 'notification-item--unread' : ''}`}>
    <span className="notification-item__icon">{typeIcon[notification.type]}</span>
    <div className="notification-item__content">
      <p className="notification-item__message">{notification.message}</p>
      <span className="notification-item__time">{formatTime(notification.timestamp)}</span>
    </div>
    {!notification.read && <span className="notification-item__dot" />}
  </div>
);

export default NotificationItem;

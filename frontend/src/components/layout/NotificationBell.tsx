import { useState, useRef, useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { markAllNotificationsRead } from '../../store/slices/uiSlice';
import NotificationItem from './NotificationItem';

const NotificationBell = () => {
  const dispatch = useAppDispatch();
  const { notifications, unreadCount } = useAppSelector(s => s.ui);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, []);

  return (
    <div className="notification-bell" ref={ref}>
      <button className="notification-bell__btn" onClick={() => setOpen(o => !o)}>
        🔔
        {unreadCount > 0 && <span className="notification-bell__badge">{unreadCount}</span>}
      </button>
      {open && (
        <div className="notification-dropdown">
          <div className="notification-dropdown__header">
            <span>Notifications</span>
            <button onClick={() => dispatch(markAllNotificationsRead())}>Tout lire</button>
          </div>
          <div className="notification-dropdown__list">
            {notifications.length === 0
              ? <p className="notification-dropdown__empty">Aucune notification</p>
              : notifications.map(n => <NotificationItem key={n.id} notification={n} />)
            }
          </div>
        </div>
      )}
    </div>
  );
};

export default NotificationBell;

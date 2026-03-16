import { useAppSelector } from '../../store/hooks';
import OnlineUserPill from './OnlineUserPill';

const OnlineUsersList = () => {
  const { onlineUsers } = useAppSelector(s => s.ui);
  return (
    <div className="online-users-list">
      <h3 className="online-users-list__title">Joueurs en ligne ({onlineUsers.length})</h3>
      <div className="online-users-list__pills">
        {onlineUsers.map(u => <OnlineUserPill key={u.id} user={u} />)}
        {onlineUsers.length === 0 && <p className="online-users-list__empty">Aucun joueur connecté</p>}
      </div>
    </div>
  );
};

export default OnlineUsersList;

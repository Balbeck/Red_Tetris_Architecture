import { useAppSelector } from '../../store/hooks';

const UserGreeting = () => {
  const { currentUser } = useAppSelector(s => s.auth);
  if (!currentUser) return null;
  return (
    <span className="user-greeting">
      Connecté en tant que <strong>{currentUser.username}</strong>
      {currentUser.type === 'guest' && <span className="user-greeting__badge">Guest</span>}
    </span>
  );
};

export default UserGreeting;

import type { IOnlineUser } from '../../types';
import OnlineUserAvatar from './OnlineUserAvatar';
import { useAppSelector } from '../../store/hooks';
import { getSocket } from '../../socket/socketClient';
import Button from '../ui/Button';

interface OnlineUserPillProps {
  user: IOnlineUser;
}

const OnlineUserPill = ({ user }: OnlineUserPillProps) => {
  const { currentUser } = useAppSelector(s => s.auth);
  const isMe = currentUser?.username === user.username;

  const handleInvite = () => {
    if (!currentUser) return;
    getSocket().emit('invitePlayer', {
      toSocketId: user.id,
      fromName: currentUser.username,
    });
  };

  return (
    <div className="online-user-pill">
      <OnlineUserAvatar username={user.username} avatar={user.avatar} />
      <span className="online-user-pill__name">{user.username}</span>
      {isMe && <span className="online-user-pill__me">(vous)</span>}
      {!isMe && (
        <Button variant="primary" className="online-user-pill__invite" onClick={handleInvite}>
          Inviter
        </Button>
      )}
    </div>
  );
};

export default OnlineUserPill;

import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { leaveRoom } from '../../store/slices/roomSlice';
import { closeLobbyModal } from '../../store/slices/modalSlice';
import { getSocket } from '../../socket/socketClient';
import StartGameButton from './StartGameButton';
import Button from '../ui/Button';

const LobbyActions = () => {
  const dispatch = useAppDispatch();
  const { currentRoom } = useAppSelector(s => s.room);
  const { currentUser } = useAppSelector(s => s.auth);

  const handleLeave = () => {
    if (!confirm('Quitter la room ?')) return;
    if (currentRoom && currentUser) {
      getSocket().emit('leaveRoom', { room: currentRoom.name, playerName: currentUser.username });
    }
    dispatch(leaveRoom());
    dispatch(closeLobbyModal());
  };

  return (
    <div className="lobby-actions">
      <StartGameButton />
      <Button variant="secondary" onClick={handleLeave}>🚪 Leave Room</Button>
    </div>
  );
};

export default LobbyActions;

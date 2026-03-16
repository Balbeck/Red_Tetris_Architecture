import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { openLobbyModal } from '../../store/slices/modalSlice';
import { getSocket } from '../../socket/socketClient';
import Button from '../ui/Button';

interface JoinRoomButtonProps {
  roomName: string;
}

const JoinRoomButton = ({ roomName }: JoinRoomButtonProps) => {
  const dispatch = useAppDispatch();
  const { currentUser } = useAppSelector(s => s.auth);

  const handleJoin = () => {
    if (!currentUser) return;
    getSocket().emit('room:join', { room: roomName, playerName: currentUser.username });
    dispatch(openLobbyModal(roomName));
  };

  return <Button variant="success" onClick={handleJoin}>Rejoindre</Button>;
};

export default JoinRoomButton;

import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { setIsGameStarting } from '../../store/slices/roomSlice';
import { getSocket } from '../../socket/socketClient';
import Button from '../ui/Button';

const StartGameButton = () => {
  const dispatch = useAppDispatch();
  const { currentRoom, isGameStarting } = useAppSelector(s => s.room);
  const { currentUser } = useAppSelector(s => s.auth);

  const playerCount = currentRoom?.playerList.length ?? 0;
  const isHost = !!currentRoom?.playerList.find(p => p.name === currentUser?.username)?.isHost;

  if (!currentRoom) return null;

  if (!isHost) {
    return (
      <div className="waiting-host">
        <div className="waiting-host__spinner" />
        <p>En attente du host pour lancer la partie...</p>
      </div>
    );
  }

  const handleStart = () => {
    dispatch(setIsGameStarting(true));
    getSocket().emit('startGame', { room: currentRoom.name, hostSocketId: getSocket().id });
  };

  const isSolo = playerCount <= 1;

  return (
    <div className="lobby-actions__buttons">
      {isSolo ? (
        <Button variant="success" isLoading={isGameStarting} onClick={handleStart}>
          Lancer la partie Solo
        </Button>
      ) : (
        <Button variant="primary" isLoading={isGameStarting} onClick={handleStart}>
          Lancer la partie Multijoueur ({playerCount} joueurs)
        </Button>
      )}
    </div>
  );
};

export default StartGameButton;

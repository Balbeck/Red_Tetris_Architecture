import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { closeGameOverModal, openLobbyModal } from '../../store/slices/modalSlice';
import { resetGame } from '../../store/slices/gameSlice';
import { leaveRoom } from '../../store/slices/roomSlice';
import { getSocket } from '../../socket/socketClient';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

const GameOverModal = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isGameOverModalOpen, gameOverResults, myRank, winner } = useAppSelector(s => s.modal);
  const { currentUser } = useAppSelector(s => s.auth);
  const { currentRoom } = useAppSelector(s => s.room);

  if (!isGameOverModalOpen) return null;

  const isWinner = winner === currentUser?.username;

  const handleQuit = () => {
    if (currentRoom && currentUser) {
      getSocket().emit('leaveRoom', { room: currentRoom.name, playerName: currentUser.username });
    }
    dispatch(closeGameOverModal());
    dispatch(resetGame());
    dispatch(leaveRoom());
    navigate('/');
  };

  const handlePlayAgain = () => {
    const roomName = currentRoom?.name;
    dispatch(closeGameOverModal());
    dispatch(resetGame());
    if (roomName) {
      dispatch(openLobbyModal(roomName));
    }
    navigate('/');
  };

  return (
    <Modal title={isWinner ? '🏆 You Won!' : '😢 Game Over'}>
      {myRank && <p className="game-over__rank">You finished {myRank === 1 ? '1st 🥇' : myRank === 2 ? '2nd 🥈' : myRank === 3 ? '3rd 🥉' : `${myRank}th`}</p>}
      {gameOverResults.length > 0 && (
        <div className="game-over__results">
          <h4>Classement</h4>
          {gameOverResults.map(r => (
            <div key={r.username} className={`game-over__result-row ${r.username === currentUser?.username ? 'game-over__result-row--me' : ''}`}>
              <span className="game-over__result-rank">#{r.rank}</span>
              <span className="game-over__result-name">{r.username}</span>
              <span className="game-over__result-lines">{r.lines} lines</span>
            </div>
          ))}
        </div>
      )}
      <div className="game-over__actions">
        <Button variant="secondary" onClick={handleQuit}>🚪 Quit</Button>
        <Button variant="primary" onClick={handlePlayAgain}>🔄 Play Again</Button>
      </div>
    </Modal>
  );
};

export default GameOverModal;

import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setCurrentPiece, setNextPiece, setGhostPosition, setIsPaused } from '../store/slices/gameSlice';
import { useGameLoop } from '../hooks/useGameLoop';
import { useKeyboard } from '../hooks/useKeyboard';
import { useSocket } from '../hooks/useSocket';
import { getGhostPosition } from '../gameLogic/collision';
import MainBoard from '../components/game/MainBoard';
import GameSidebar from '../components/game/GameSidebar';
import AdversaryList from '../components/game/AdversaryList';
import GameOverModal from '../components/modals/GameOverModal';

const GamePage = () => {
  const { playerName } = useParams<{ room: string; playerName: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { isAuthenticated, currentUser } = useAppSelector(s => s.auth);
  const { pieceQueue, pieceIndex, gameBoard, gameStatus, isPaused } = useAppSelector(s => s.game);

  useSocket(currentUser?.username ?? playerName ?? null);
  const { handleMove } = useGameLoop();

  useKeyboard({
    isPlaying: gameStatus === 'playing',
    isPaused,
    onMove: handleMove,
    onPause: () => dispatch(setIsPaused(!isPaused)),
  });

  // Initialize first pieces when queue arrives
  useEffect(() => {
    if (pieceQueue.length > 1 && pieceIndex === 0) {
      const first = pieceQueue[0];
      const second = pieceQueue[1];
      dispatch(setCurrentPiece(first));
      dispatch(setNextPiece(second));
      dispatch(setGhostPosition(getGhostPosition(gameBoard, first)));
    }
  }, [pieceQueue, pieceIndex, gameBoard, dispatch]);

  useEffect(() => {
    if (!isAuthenticated) navigate('/');
  }, [isAuthenticated, navigate]);

  return (
    <div className="game-page">
      <GameOverModal />
      {isPaused && (
        <div className="game-pause-overlay">
          <h2>⏸ Paused</h2>
          <button onClick={() => dispatch(setIsPaused(false))}>▶ Resume</button>
          <button onClick={() => navigate('/')}>🚪 Quit Game</button>
        </div>
      )}
      <div className="game-page__layout">
        <GameSidebar />
        <MainBoard />
        <AdversaryList />
      </div>
    </div>
  );
};

export default GamePage;

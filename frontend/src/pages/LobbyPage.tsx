import { useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setCurrentRoom, setIsHost } from '../store/slices/roomSlice';
import { useSocket } from '../hooks/useSocket';
import { getSocket } from '../socket/socketClient';
import Header from '../components/layout/Header';
import Footer from '../components/layout/Footer';
import RoomInfo from '../components/lobby/RoomInfo';
import PlayerList from '../components/lobby/PlayerList';
import LobbyActions from '../components/lobby/LobbyActions';
import GameOverModal from '../components/modals/GameOverModal';

const LobbyPage = () => {
  const { room, playerName } = useParams<{ room: string; playerName: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, currentUser } = useAppSelector(s => s.auth);
  const { gameStatus } = useAppSelector(s => s.game);
  const { currentRoom } = useAppSelector(s => s.room);
  const joinedRef = useRef(false);

  useSocket(currentUser?.username ?? playerName ?? null);

  useEffect(() => {
    if (!isAuthenticated) { navigate('/'); return; }
    if (!room || !playerName) { navigate('/'); return; }

    // Only join the room once
    if (joinedRef.current) return;
    joinedRef.current = true;

    const socket = getSocket();
    socket.emit('joinRoom', { room, playerName });

    dispatch(setCurrentRoom({
      name: room,
      host: playerName,
      playerList: [{ name: playerName, isAlive: true, isHost: true, spectrum: [] }],
      status: 'waiting',
    }));
  }, [room, playerName, isAuthenticated, dispatch, navigate]);

  // Sync isHost from currentRoom
  useEffect(() => {
    if (currentRoom && currentUser) {
      const me = currentRoom.playerList.find(p => p.name === currentUser.username);
      if (me) dispatch(setIsHost(me.isHost));
    }
  }, [currentRoom, currentUser, dispatch]);

  // Redirect to game when started
  useEffect(() => {
    if (gameStatus === 'playing' && room && playerName) {
      navigate(`/${room}/${playerName}/game`);
    }
  }, [gameStatus, room, playerName, navigate]);

  return (
    <div className="lobby-page">
      <GameOverModal />
      <Header />
      <main className="lobby-page__main">
        <RoomInfo />
        <PlayerList />
        <LobbyActions />
      </main>
      <Footer />
    </div>
  );
};

export default LobbyPage;

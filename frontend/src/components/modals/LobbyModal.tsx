import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { closeLobbyModal } from '../../store/slices/modalSlice';
import { setCurrentRoom, setIsHost } from '../../store/slices/roomSlice';
import { getSocket } from '../../socket/socketClient';
import Modal from '../ui/Modal';
import RoomInfo from '../lobby/RoomInfo';
import PlayerList from '../lobby/PlayerList';
import LobbyActions from '../lobby/LobbyActions';
import GameOverModal from './GameOverModal';

const LobbyModal = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { isLobbyModalOpen, lobbyRoom } = useAppSelector(s => s.modal);
  const { currentUser } = useAppSelector(s => s.auth);
  const { gameStatus } = useAppSelector(s => s.game);
  const { currentRoom } = useAppSelector(s => s.room);
  const joinedRef = useRef(false);

  // Emit joinRoom and set initial room state when modal opens
  useEffect(() => {
    if (!isLobbyModalOpen || !lobbyRoom || !currentUser) return;

    joinedRef.current = false;

    dispatch(setCurrentRoom({
      name: lobbyRoom,
      host: currentUser.username,
      playerList: [{ name: currentUser.username, isAlive: true, isHost: true, spectrum: [] }],
      status: 'waiting',
    }));

    if (!joinedRef.current) {
      joinedRef.current = true;
      getSocket().emit('joinRoom', { room: lobbyRoom, playerName: currentUser.username });
    }
  }, [isLobbyModalOpen, lobbyRoom, currentUser, dispatch]);

  // Sync isHost from currentRoom (server's gameState corrects the initial state)
  useEffect(() => {
    if (currentRoom && currentUser) {
      const me = currentRoom.playerList.find(p => p.name === currentUser.username);
      if (me) dispatch(setIsHost(me.isHost));
    }
  }, [currentRoom, currentUser, dispatch]);

  // Navigate to game when it starts
  useEffect(() => {
    if (gameStatus === 'playing' && lobbyRoom && currentUser) {
      dispatch(closeLobbyModal());
      navigate(`/${lobbyRoom}/${currentUser.username}/game`);
    }
  }, [gameStatus, lobbyRoom, currentUser, dispatch, navigate]);

  if (!isLobbyModalOpen) return null;

  return (
    <>
      <GameOverModal />
      <Modal title={lobbyRoom ?? 'Lobby'} closable={false}>
        <div className="lobby-page__main">
          <RoomInfo />
          <PlayerList />
          <LobbyActions />
        </div>
      </Modal>
    </>
  );
};

export default LobbyModal;

import { useState } from 'react';
import { useAppSelector, useAppDispatch } from '../../store/hooks';
import { openLobbyModal } from '../../store/slices/modalSlice';
import { getSocket } from '../../socket/socketClient';
import Button from '../ui/Button';

const roomNameRegex = /^[a-zA-Z0-9_]+$/;

const PlayButton = () => {
  const dispatch = useAppDispatch();
  const { currentUser } = useAppSelector(s => s.auth);
  const [showInput, setShowInput] = useState(false);
  const [roomName, setRoomName] = useState('');
  const [error, setError] = useState('');

  const validate = (name: string) => {
    if (!name) return 'Room name required';
    if (name.length > 20) return 'Max 20 characters';
    if (!roomNameRegex.test(name)) return 'Alphanumeric + _ only';
    return '';
  };

  const handleConfirm = () => {
    const err = validate(roomName);
    if (err) { setError(err); return; }
    if (!currentUser) return;
    getSocket().emit('room:create', { room: roomName, playerName: currentUser.username });
    dispatch(openLobbyModal(roomName));
  };

  if (!showInput) {
    return <Button variant="primary" onClick={() => setShowInput(true)}>▶ Jouer</Button>;
  }

  return (
    <div className="play-button__create">
      <input
        className="play-button__input"
        placeholder="Nom de la room (max 20)"
        value={roomName}
        onChange={e => { setRoomName(e.target.value); setError(validate(e.target.value)); }}
        maxLength={20}
        autoFocus
        onKeyDown={e => { if (e.key === 'Enter') handleConfirm(); if (e.key === 'Escape') setShowInput(false); }}
      />
      {error && <span className="play-button__error">{error}</span>}
      <Button variant="primary" disabled={!!error || !roomName} onClick={handleConfirm}>Confirmer</Button>
      <Button variant="ghost" onClick={() => setShowInput(false)}>Annuler</Button>
    </div>
  );
};

export default PlayButton;

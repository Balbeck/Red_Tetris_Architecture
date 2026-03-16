import { useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setGuestUsername, loginAsGuest } from '../../store/slices/authSlice';
import { setAuthModalType, closeAuthModal } from '../../store/slices/modalSlice';
import { checkUsername } from '../../store/slices/authSlice';
import Modal from '../ui/Modal';
import InputField from '../ui/InputField';
import Button from '../ui/Button';

const usernameRegex = /^[a-zA-Z0-9_]+$/;

const GuestModal = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { guestUsername, guestUsernameAvailable, guestUsernameLoading, guestError } = useAppSelector(s => s.auth);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleChange = useCallback((value: string) => {
    dispatch(setGuestUsername(value));
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.length >= 2 && usernameRegex.test(value)) {
      debounceRef.current = setTimeout(() => {
        dispatch(checkUsername(value));
      }, 400);
    }
  }, [dispatch]);

  const getError = () => {
    if (!guestUsername) return null;
    if (guestUsername.length < 2) return 'Username too short';
    if (guestUsername.length > 20) return 'Username too long';
    if (!usernameRegex.test(guestUsername)) return 'Invalid characters (alphanumeric + _ only)';
    if (guestUsernameAvailable === false) return 'Username already taken';
    return guestError;
  };

  const isValid = guestUsername.length >= 2 && guestUsername.length <= 20
    && usernameRegex.test(guestUsername) && guestUsernameAvailable === true;

  const handlePlay = () => {
    if (!isValid) return;
    dispatch(loginAsGuest({ username: guestUsername }));
    dispatch(closeAuthModal());
    navigate(`/${guestUsername}_room/${guestUsername}`);
  };

  return (
    <Modal title="🎮 Play as Guest">
      <InputField
        label="Username"
        placeholder="Choose a username"
        value={guestUsername}
        onChange={e => handleChange(e.target.value)}
        error={getError()}
        isValid={isValid ? true : (guestUsername.length > 0 ? false : null)}
        isLoading={guestUsernameLoading}
        maxLength={20}
      />
      <div className="modal__actions">
        <Button variant="ghost" onClick={() => dispatch(setAuthModalType('main'))}>← Back</Button>
        <Button variant="success" disabled={!isValid} onClick={handlePlay}>▶ Play</Button>
      </div>
    </Modal>
  );
};

export default GuestModal;

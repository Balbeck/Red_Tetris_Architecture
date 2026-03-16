import { useAppDispatch } from '../../store/hooks';
import { setAuthModalType } from '../../store/slices/modalSlice';
import Modal from '../ui/Modal';
import Button from '../ui/Button';

const MainAuthModal = () => {
  const dispatch = useAppDispatch();

  const title = (
    <span className="logo__wordmark auth-modal__logo">
      <span className="logo__icon">🎮</span>{' '}
      <span className="logo__red">RED</span>
      <span className="logo__tetris"> TETRIS</span>
    </span>
  );

  return (
    <Modal title={title}>
      <p className="auth-modal__desc">
        Rejoins la bataille des blocs ! Affronte d'autres joueurs en temps réel dans ce Tetris multijoueur.
      </p>
      <div className="auth-modal__actions">
        <Button variant="success" onClick={() => dispatch(setAuthModalType('guest'))}>
          🎮 Play as Guest
        </Button>
        <Button variant="primary" onClick={() => dispatch(setAuthModalType('login'))}>
          🔑 Login
        </Button>
        <Button variant="secondary" onClick={() => dispatch(setAuthModalType('register'))}>
          📝 Create Account
        </Button>
      </div>
    </Modal>
  );
};

export default MainAuthModal;

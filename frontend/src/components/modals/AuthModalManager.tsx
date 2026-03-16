import { useAppSelector } from '../../store/hooks';
import MainAuthModal from './MainAuthModal';
import GuestModal from './GuestModal';
import LoginModal from './LoginModal';
import RegisterModal from './RegisterModal';

const AuthModalManager = () => {
  const { showAuthModal, currentAuthModalType } = useAppSelector(s => s.modal);
  if (!showAuthModal || !currentAuthModalType) return null;

  const modalMap = {
    main: <MainAuthModal />,
    guest: <GuestModal />,
    login: <LoginModal />,
    register: <RegisterModal />,
  };

  return modalMap[currentAuthModalType] ?? null;
};

export default AuthModalManager;

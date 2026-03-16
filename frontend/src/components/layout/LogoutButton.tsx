import { useNavigate } from 'react-router-dom';
import { useAppDispatch } from '../../store/hooks';
import { logout } from '../../store/slices/authSlice';
import { openAuthModal } from '../../store/slices/modalSlice';
import { disconnectSocket } from '../../socket/socketClient';
import Button from '../ui/Button';

const LogoutButton = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();

  const handleLogout = () => {
    disconnectSocket();
    dispatch(logout());
    dispatch(openAuthModal('main'));
    navigate('/');
  };

  return <Button variant="ghost" onClick={handleLogout}>Logout</Button>;
};

export default LogoutButton;

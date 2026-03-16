import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import { setLoginEmail, setLoginPassword, setRememberMe, loginUser } from '../../store/slices/authSlice';
import { setAuthModalType, closeAuthModal } from '../../store/slices/modalSlice';
import Modal from '../ui/Modal';
import InputField from '../ui/InputField';
import Button from '../ui/Button';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const LoginModal = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loginEmail, loginPassword, isLoginLoading, loginError, rememberMe } = useAppSelector(s => s.auth);

  const emailValid = emailRegex.test(loginEmail) ? true : loginEmail.length > 0 ? false : null;
  const isFormValid = emailRegex.test(loginEmail) && loginPassword.length > 0;

  const handleLogin = async () => {
    if (!isFormValid) return;
    const result = await dispatch(loginUser({ email: loginEmail, password: loginPassword }));
    if (loginUser.fulfilled.match(result)) {
      dispatch(closeAuthModal());
      navigate('/');
    }
  };

  const title = (
    <span className="logo__wordmark auth-modal__logo">
      <span className="logo__icon">🎮</span>{' '}
      <span className="logo__red">RED</span>
      <span className="logo__tetris"> TETRIS</span>
    </span>
  );

  return (
    <Modal title={title}>
      <InputField
        label="Email"
        type="email"
        placeholder="your@email.com"
        value={loginEmail}
        onChange={e => dispatch(setLoginEmail(e.target.value))}
        isValid={emailValid}
        error={emailValid === false ? 'Invalid email format' : null}
      />
      <InputField
        label="Password"
        type="password"
        placeholder="Your password"
        value={loginPassword}
        onChange={e => dispatch(setLoginPassword(e.target.value))}
        showToggle
      />
      <label className="checkbox-label">
        <input type="checkbox" checked={rememberMe} onChange={e => dispatch(setRememberMe(e.target.checked))} />
        Remember me
      </label>
      {loginError && <p className="form-error">{loginError}</p>}
      <div className="modal__actions">
        <Button variant="ghost" onClick={() => dispatch(setAuthModalType('main'))}>← Back</Button>
        <Button variant="primary" disabled={!isFormValid} isLoading={isLoginLoading} onClick={handleLogin}>
          Login
        </Button>
      </div>
    </Modal>
  );
};

export default LoginModal;

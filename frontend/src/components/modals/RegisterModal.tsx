import { useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store/hooks';
import {
  setRegisterEmail, setRegisterUsername, setRegisterPassword, setRegisterConfirmPassword,
  registerUser, checkUsername, checkEmail,
} from '../../store/slices/authSlice';
import { setAuthModalType, closeAuthModal } from '../../store/slices/modalSlice';
import Modal from '../ui/Modal';
import InputField from '../ui/InputField';
import Button from '../ui/Button';
import PasswordStrengthIndicator from '../ui/PasswordStrengthIndicator';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernameRegex = /^[a-zA-Z0-9_]+$/;

const RegisterModal = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const {
    registerEmail, registerUsername, registerPassword, registerConfirmPassword,
    registerEmailAvailable, registerUsernameAvailable, registerPasswordStrength,
    isRegisterLoading, registerError,
  } = useAppSelector(s => s.auth);

  const emailDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userDebounce = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleEmail = useCallback((v: string) => {
    dispatch(setRegisterEmail(v));
    if (emailDebounce.current) clearTimeout(emailDebounce.current);
    if (emailRegex.test(v)) {
      emailDebounce.current = setTimeout(() => dispatch(checkEmail(v)), 400);
    }
  }, [dispatch]);

  const handleUsername = useCallback((v: string) => {
    dispatch(setRegisterUsername(v));
    if (userDebounce.current) clearTimeout(userDebounce.current);
    if (v.length >= 2 && usernameRegex.test(v)) {
      userDebounce.current = setTimeout(() => dispatch(checkUsername(v)), 400);
    }
  }, [dispatch]);

  const emailValid = emailRegex.test(registerEmail) && registerEmailAvailable === true ? true
    : registerEmail.length > 0 ? false : null;
  const usernameValid = registerUsername.length >= 2 && usernameRegex.test(registerUsername) && registerUsernameAvailable === true ? true
    : registerUsername.length > 0 ? false : null;
  const passwordValid = registerPassword.length >= 8 && registerPasswordStrength !== 'weak' ? true
    : registerPassword.length > 0 ? false : null;
  const confirmValid = registerConfirmPassword === registerPassword && registerPassword.length > 0 ? true
    : registerConfirmPassword.length > 0 ? false : null;

  const isFormValid = emailValid === true && usernameValid === true && passwordValid === true && confirmValid === true;

  const handleRegister = async () => {
    if (!isFormValid) return;
    const result = await dispatch(registerUser({
      email: registerEmail, username: registerUsername, password: registerPassword,
    }));
    if (registerUser.fulfilled.match(result)) {
      dispatch(closeAuthModal());
      navigate('/');
    }
  };

  return (
    <Modal title="📝 Create Account">
      <InputField label="Email" type="email" placeholder="your@email.com"
        value={registerEmail} onChange={e => handleEmail(e.target.value)}
        isValid={emailValid}
        error={emailValid === false ? (registerEmailAvailable === false ? 'Email already registered' : 'Invalid email format') : null}
      />
      <InputField label="Username" placeholder="Choose a username"
        value={registerUsername} onChange={e => handleUsername(e.target.value)}
        isValid={usernameValid}
        error={usernameValid === false ? (registerUsernameAvailable === false ? 'Username already taken' : 'Min 2 chars, alphanumeric + _') : null}
        maxLength={20}
      />
      <InputField label="Password" type="password" placeholder="Min 8 characters"
        value={registerPassword} onChange={e => dispatch(setRegisterPassword(e.target.value))}
        isValid={passwordValid} showToggle
        error={passwordValid === false ? 'Min 8 chars with upper, lower and number' : null}
      />
      <PasswordStrengthIndicator strength={registerPasswordStrength} password={registerPassword} />
      <InputField label="Confirm Password" type="password" placeholder="Repeat password"
        value={registerConfirmPassword} onChange={e => dispatch(setRegisterConfirmPassword(e.target.value))}
        isValid={confirmValid} showToggle
        error={confirmValid === false ? 'Passwords do not match' : null}
      />
      {registerError && <p className="form-error">{registerError}</p>}
      <div className="modal__actions">
        <Button variant="ghost" onClick={() => dispatch(setAuthModalType('main'))}>← Back</Button>
        <Button variant="primary" disabled={!isFormValid} isLoading={isRegisterLoading} onClick={handleRegister}>
          Create Account
        </Button>
      </div>
    </Modal>
  );
};

export default RegisterModal;

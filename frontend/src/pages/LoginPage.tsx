import { useCallback, useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import {
  setGuestUsername, loginAsGuest, checkUsername,
  setLoginEmail, setLoginPassword, setRememberMe, loginUser,
  setRegisterEmail, setRegisterUsername, setRegisterPassword, setRegisterConfirmPassword,
  registerUser, checkEmail,
} from '../store/slices/authSlice';
import InputField from '../components/ui/InputField';
import Button from '../components/ui/Button';
import PasswordStrengthIndicator from '../components/ui/PasswordStrengthIndicator';

type AuthView = 'main' | 'guest' | 'login' | 'register';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const usernameRegex = /^[a-zA-Z0-9_]+$/;

// ── Main view ──────────────────────────────────────────────────────────────
const MainView = ({ onSelect }: { onSelect: (v: AuthView) => void }) => (
  <>
    <h1 className="login-page__title">
      <span className="logo__wordmark auth-modal__logo">
        <span className="logo__icon">🎮</span>{' '}
        <span className="logo__red">RED</span>
        <span className="logo__tetris"> TETRIS</span>
      </span>
    </h1>
    <p className="login-page__subtitle">
      Rejoins la bataille des blocs ! Affronte d'autres joueurs en temps réel.
    </p>
    <div className="login-page__actions">
      <Button variant="success" onClick={() => onSelect('guest')}>🎮 Play as Guest</Button>
      <Button variant="primary" onClick={() => onSelect('login')}>🔑 Login</Button>
      <Button variant="secondary" onClick={() => onSelect('register')}>📝 Create Account</Button>
    </div>
  </>
);

// ── Guest view ─────────────────────────────────────────────────────────────
const GuestView = ({ onBack }: { onBack: () => void }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { guestUsername, guestUsernameAvailable, guestUsernameLoading, guestError } =
    useAppSelector(s => s.auth);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleChange = useCallback((value: string) => {
    dispatch(setGuestUsername(value));
    if (debounceRef.current) clearTimeout(debounceRef.current);
    if (value.length >= 2 && usernameRegex.test(value)) {
      debounceRef.current = setTimeout(() => dispatch(checkUsername(value)), 400);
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

  const isValid =
    guestUsername.length >= 2 &&
    guestUsername.length <= 20 &&
    usernameRegex.test(guestUsername) &&
    guestUsernameAvailable === true;

  const handlePlay = () => {
    if (!isValid) return;
    dispatch(loginAsGuest({ username: guestUsername }));
    navigate(`/${guestUsername}_room/${guestUsername}`);
  };

  return (
    <>
      <h2 className="login-page__title">🎮 Play as Guest</h2>
      <InputField
        label="Username"
        placeholder="Choose a username"
        value={guestUsername}
        onChange={e => handleChange(e.target.value)}
        error={getError()}
        isValid={isValid ? true : guestUsername.length > 0 ? false : null}
        isLoading={guestUsernameLoading}
        maxLength={20}
      />
      <div className="login-page__form-actions">
        <Button variant="ghost" onClick={onBack}>← Back</Button>
        <Button variant="success" disabled={!isValid} onClick={handlePlay}>▶ Play</Button>
      </div>
    </>
  );
};

// ── Login view ─────────────────────────────────────────────────────────────
const LoginView = ({ onBack, from }: { onBack: () => void; from: string }) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loginEmail, loginPassword, isLoginLoading, loginError, rememberMe } =
    useAppSelector(s => s.auth);

  const emailValid = emailRegex.test(loginEmail) ? true : loginEmail.length > 0 ? false : null;
  const isFormValid = emailRegex.test(loginEmail) && loginPassword.length > 0;

  const handleLogin = async () => {
    if (!isFormValid) return;
    const result = await dispatch(loginUser({ email: loginEmail, password: loginPassword }));
    if (loginUser.fulfilled.match(result)) {
      navigate(from, { replace: true });
    }
  };

  return (
    <>
      <h2 className="login-page__title">🔑 Login</h2>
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
        <input
          type="checkbox"
          checked={rememberMe}
          onChange={e => dispatch(setRememberMe(e.target.checked))}
        />
        Remember me
      </label>
      {loginError && <p className="form-error">{loginError}</p>}
      <div className="login-page__form-actions">
        <Button variant="ghost" onClick={onBack}>← Back</Button>
        <Button variant="primary" disabled={!isFormValid} isLoading={isLoginLoading} onClick={handleLogin}>
          Login
        </Button>
      </div>
    </>
  );
};

// ── Register view ──────────────────────────────────────────────────────────
const RegisterView = ({ onBack, from }: { onBack: () => void; from: string }) => {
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

  const emailValid =
    emailRegex.test(registerEmail) && registerEmailAvailable === true ? true
    : registerEmail.length > 0 ? false : null;
  const usernameValid =
    registerUsername.length >= 2 && usernameRegex.test(registerUsername) && registerUsernameAvailable === true ? true
    : registerUsername.length > 0 ? false : null;
  const passwordValid =
    registerPassword.length >= 8 && registerPasswordStrength !== 'weak' ? true
    : registerPassword.length > 0 ? false : null;
  const confirmValid =
    registerConfirmPassword === registerPassword && registerPassword.length > 0 ? true
    : registerConfirmPassword.length > 0 ? false : null;

  const isFormValid =
    emailValid === true && usernameValid === true && passwordValid === true && confirmValid === true;

  const handleRegister = async () => {
    if (!isFormValid) return;
    const result = await dispatch(registerUser({
      email: registerEmail, username: registerUsername, password: registerPassword,
    }));
    if (registerUser.fulfilled.match(result)) {
      navigate(from, { replace: true });
    }
  };

  return (
    <>
      <h2 className="login-page__title">📝 Create Account</h2>
      <InputField
        label="Email" type="email" placeholder="your@email.com"
        value={registerEmail} onChange={e => handleEmail(e.target.value)}
        isValid={emailValid}
        error={emailValid === false
          ? (registerEmailAvailable === false ? 'Email already registered' : 'Invalid email format')
          : null}
      />
      <InputField
        label="Username" placeholder="Choose a username"
        value={registerUsername} onChange={e => handleUsername(e.target.value)}
        isValid={usernameValid}
        error={usernameValid === false
          ? (registerUsernameAvailable === false ? 'Username already taken' : 'Min 2 chars, alphanumeric + _')
          : null}
        maxLength={20}
      />
      <InputField
        label="Password" type="password" placeholder="Min 8 characters"
        value={registerPassword} onChange={e => dispatch(setRegisterPassword(e.target.value))}
        isValid={passwordValid} showToggle
        error={passwordValid === false ? 'Min 8 chars with upper, lower and number' : null}
      />
      <PasswordStrengthIndicator strength={registerPasswordStrength} password={registerPassword} />
      <InputField
        label="Confirm Password" type="password" placeholder="Repeat password"
        value={registerConfirmPassword} onChange={e => dispatch(setRegisterConfirmPassword(e.target.value))}
        isValid={confirmValid} showToggle
        error={confirmValid === false ? 'Passwords do not match' : null}
      />
      {registerError && <p className="form-error">{registerError}</p>}
      <div className="login-page__form-actions">
        <Button variant="ghost" onClick={onBack}>← Back</Button>
        <Button variant="primary" disabled={!isFormValid} isLoading={isRegisterLoading} onClick={handleRegister}>
          Create Account
        </Button>
      </div>
    </>
  );
};

// ── Page component ─────────────────────────────────────────────────────────
const LoginPage = () => {
  const location = useLocation();
  const { isAuthenticated } = useAppSelector(s => s.auth);
  const from = (location.state as { from?: string })?.from ?? '/';
  const [view, setView] = useState<AuthView>('main');

  if (isAuthenticated) {
    return <Navigate to={from} replace />;
  }

  return (
    <div className="login-page">
      <div className="login-page__card">
        {view === 'main' && <MainView onSelect={setView} />}
        {view === 'guest' && <GuestView onBack={() => setView('main')} />}
        {view === 'login' && <LoginView onBack={() => setView('main')} from={from} />}
        {view === 'register' && <RegisterView onBack={() => setView('main')} from={from} />}
      </div>
    </div>
  );
};

export default LoginPage;

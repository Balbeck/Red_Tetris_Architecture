import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { IUser, PasswordStrength } from '../../types';
import axios from 'axios';
import { API_URL } from '../../types/constants';

// ── Async Thunks ──────────────────────────────────────────────────────────────
export const loginUser = createAsyncThunk(
  'auth/login',
  async (data: { email: string; password: string }, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${API_URL}/auth/login`, data);
      return res.data as { token: string; user: IUser };
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(error.response?.data?.message ?? 'Login failed');
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (data: { email: string; username: string; password: string }, { rejectWithValue }) => {
    try {
      const res = await axios.post(`${API_URL}/auth/register`, data);
      return res.data as { token: string; user: IUser };
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      return rejectWithValue(error.response?.data?.message ?? 'Registration failed');
    }
  }
);

export const checkUsername = createAsyncThunk(
  'auth/checkUsername',
  async (username: string, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${API_URL}/auth/check-username?username=${username}`);
      return res.data.available as boolean;
    } catch {
      return rejectWithValue('Check failed');
    }
  }
);

export const checkEmail = createAsyncThunk(
  'auth/checkEmail',
  async (email: string, { rejectWithValue }) => {
    try {
      const res = await axios.get(`${API_URL}/auth/check-email?email=${email}`);
      return res.data.available as boolean;
    } catch {
      return rejectWithValue('Check failed');
    }
  }
);

// ── State ─────────────────────────────────────────────────────────────────────
interface AuthState {
  isAuthenticated: boolean;
  currentUser: IUser | null;
  token: string | null;
  isAuthLoading: boolean;
  authError: string | null;
  // Guest
  guestUsername: string;
  guestUsernameAvailable: boolean | null;
  guestUsernameLoading: boolean;
  guestError: string | null;
  // Login
  loginEmail: string;
  loginPassword: string;
  isLoginLoading: boolean;
  loginError: string | null;
  rememberMe: boolean;
  // Register
  registerEmail: string;
  registerUsername: string;
  registerPassword: string;
  registerConfirmPassword: string;
  registerEmailAvailable: boolean | null;
  registerUsernameAvailable: boolean | null;
  registerPasswordStrength: PasswordStrength;
  isRegisterLoading: boolean;
  registerError: string | null;
}

const storedToken = localStorage.getItem('token');
const storedUser = localStorage.getItem('user');

const initialState: AuthState = {
  isAuthenticated: !!storedToken,
  currentUser: storedUser ? (JSON.parse(storedUser) as IUser) : null,
  token: storedToken,
  isAuthLoading: false,
  authError: null,
  guestUsername: '',
  guestUsernameAvailable: null,
  guestUsernameLoading: false,
  guestError: null,
  loginEmail: '',
  loginPassword: '',
  isLoginLoading: false,
  loginError: null,
  rememberMe: false,
  registerEmail: '',
  registerUsername: '',
  registerPassword: '',
  registerConfirmPassword: '',
  registerEmailAvailable: null,
  registerUsernameAvailable: null,
  registerPasswordStrength: 'weak',
  isRegisterLoading: false,
  registerError: null,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    setGuestUsername(state, action: PayloadAction<string>) {
      state.guestUsername = action.payload;
      state.guestError = null;
    },
    setGuestUsernameAvailable(state, action: PayloadAction<boolean | null>) {
      state.guestUsernameAvailable = action.payload;
    },
    loginAsGuest(state, action: PayloadAction<{ username: string }>) {
      const user: IUser = { id: `guest_${Date.now()}`, username: action.payload.username, type: 'guest' };
      state.isAuthenticated = true;
      state.currentUser = user;
      state.token = null;
      localStorage.setItem('user', JSON.stringify(user));
    },
    logout(state) {
      state.isAuthenticated = false;
      state.currentUser = null;
      state.token = null;
      state.authError = null;
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    },
    setLoginEmail(state, action: PayloadAction<string>) { state.loginEmail = action.payload; },
    setLoginPassword(state, action: PayloadAction<string>) { state.loginPassword = action.payload; },
    setRememberMe(state, action: PayloadAction<boolean>) { state.rememberMe = action.payload; },
    clearLoginError(state) { state.loginError = null; },
    setRegisterEmail(state, action: PayloadAction<string>) { state.registerEmail = action.payload; },
    setRegisterUsername(state, action: PayloadAction<string>) { state.registerUsername = action.payload; },
    setRegisterPassword(state, action: PayloadAction<string>) {
      state.registerPassword = action.payload;
      const p = action.payload;
      const hasUpper = /[A-Z]/.test(p);
      const hasLower = /[a-z]/.test(p);
      const hasDigit = /[0-9]/.test(p);
      const long = p.length >= 12;
      if (p.length < 8) state.registerPasswordStrength = 'weak';
      else if (hasUpper && hasLower && hasDigit && long) state.registerPasswordStrength = 'strong';
      else if (hasUpper && hasLower && hasDigit) state.registerPasswordStrength = 'medium';
      else state.registerPasswordStrength = 'weak';
    },
    setRegisterConfirmPassword(state, action: PayloadAction<string>) { state.registerConfirmPassword = action.payload; },
    clearRegisterError(state) { state.registerError = null; },
    setRegisterEmailAvailable(state, action: PayloadAction<boolean | null>) { state.registerEmailAvailable = action.payload; },
    setRegisterUsernameAvailable(state, action: PayloadAction<boolean | null>) { state.registerUsernameAvailable = action.payload; },
  },
  extraReducers: (builder) => {
    // Login
    builder
      .addCase(loginUser.pending, (state) => { state.isLoginLoading = true; state.loginError = null; })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.isLoginLoading = false;
        state.isAuthenticated = true;
        state.currentUser = action.payload.user;
        state.token = action.payload.token;
        localStorage.setItem('token', action.payload.token);
        localStorage.setItem('user', JSON.stringify(action.payload.user));
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.isLoginLoading = false;
        state.loginError = action.payload as string;
      })
    // Register
      .addCase(registerUser.pending, (state) => { state.isRegisterLoading = true; state.registerError = null; })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.isRegisterLoading = false;
        state.isAuthenticated = true;
        state.currentUser = action.payload.user;
        state.token = action.payload.token;
        localStorage.setItem('token', action.payload.token);
        localStorage.setItem('user', JSON.stringify(action.payload.user));
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.isRegisterLoading = false;
        state.registerError = action.payload as string;
      })
    // CheckUsername (guest flow)
      .addCase(checkUsername.pending, (state) => { state.guestUsernameLoading = true; })
      .addCase(checkUsername.fulfilled, (state, action) => {
        state.guestUsernameLoading = false;
        state.guestUsernameAvailable = action.payload;
        state.registerUsernameAvailable = action.payload;
      })
      .addCase(checkUsername.rejected, (state) => { state.guestUsernameLoading = false; })
    // CheckEmail
      .addCase(checkEmail.fulfilled, (state, action) => {
        state.registerEmailAvailable = action.payload;
      });
  },
});

export const {
  setGuestUsername, setGuestUsernameAvailable, loginAsGuest, logout,
  setLoginEmail, setLoginPassword, setRememberMe, clearLoginError,
  setRegisterEmail, setRegisterUsername, setRegisterPassword, setRegisterConfirmPassword,
  clearRegisterError, setRegisterEmailAvailable, setRegisterUsernameAvailable,
} = authSlice.actions;
export default authSlice.reducer;

import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { INotification, IOnlineUser } from '../../types';

interface PendingInvitation {
  fromSocketId: string;
  fromName: string;
}

interface UiState {
  onlinePlayerCount: number;
  onlineGameCount: number;
  isLoading: boolean;
  errorMessage: string | null;
  onlineUsers: IOnlineUser[];
  notifications: INotification[];
  unreadCount: number;
  pendingInvitation: PendingInvitation | null;
}

const initialState: UiState = {
  onlinePlayerCount: 0,
  onlineGameCount: 0,
  isLoading: false,
  errorMessage: null,
  onlineUsers: [],
  notifications: [],
  unreadCount: 0,
  pendingInvitation: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    setStats(state, action: PayloadAction<{ playerCount: number; gameCount: number }>) {
      state.onlinePlayerCount = action.payload.playerCount;
      state.onlineGameCount = action.payload.gameCount;
    },
    setOnlineUsers(state, action: PayloadAction<IOnlineUser[]>) {
      state.onlineUsers = action.payload;
      state.onlinePlayerCount = action.payload.length;
    },
    addOnlineUser(state, action: PayloadAction<IOnlineUser>) {
      const exists = state.onlineUsers.find(u => u.id === action.payload.id);
      if (!exists) {
        state.onlineUsers.push(action.payload);
        state.onlinePlayerCount += 1;
      }
    },
    removeOnlineUser(state, action: PayloadAction<string>) {
      state.onlineUsers = state.onlineUsers.filter(u => u.id !== action.payload);
      state.onlinePlayerCount = state.onlineUsers.length;
    },
    addNotification(state, action: PayloadAction<INotification>) {
      state.notifications.unshift(action.payload);
      state.unreadCount += 1;
    },
    markAllNotificationsRead(state) {
      state.notifications = state.notifications.map(n => ({ ...n, read: true }));
      state.unreadCount = 0;
    },
    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
    setErrorMessage(state, action: PayloadAction<string | null>) {
      state.errorMessage = action.payload;
    },
    setPendingInvitation(state, action: PayloadAction<PendingInvitation | null>) {
      state.pendingInvitation = action.payload;
    },
  },
});

export const {
  setStats, setOnlineUsers, addOnlineUser, removeOnlineUser,
  addNotification, markAllNotificationsRead,
  setLoading, setErrorMessage, setPendingInvitation,
} = uiSlice.actions;
export default uiSlice.reducer;

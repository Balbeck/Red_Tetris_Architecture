import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import modalReducer from './slices/modalSlice';
import roomReducer from './slices/roomSlice';
import gameReducer from './slices/gameSlice';
import uiReducer from './slices/uiSlice';
import roomsReducer from './slices/roomsSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    modal: modalReducer,
    room: roomReducer,
    game: gameReducer,
    ui: uiReducer,
    rooms: roomsReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

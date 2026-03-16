import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { IRoom } from '../../types';

interface RoomsState {
  roomList: IRoom[];
}

const initialState: RoomsState = {
  roomList: [],
};

const roomsSlice = createSlice({
  name: 'rooms',
  initialState,
  reducers: {
    setRooms(state, action: PayloadAction<IRoom[]>) {
      state.roomList = action.payload;
    },
    addRoom(state, action: PayloadAction<IRoom>) {
      const exists = state.roomList.find(r => r.name === action.payload.name);
      if (!exists) state.roomList.push(action.payload);
    },
    updateRoomStatus(state, action: PayloadAction<{ name: string; status: 'waiting' | 'ingame'; playerCount?: number }>) {
      const room = state.roomList.find(r => r.name === action.payload.name);
      if (room) {
        room.status = action.payload.status;
        if (action.payload.playerCount !== undefined) room.playerCount = action.payload.playerCount;
      }
    },
    removeRoom(state, action: PayloadAction<string>) {
      state.roomList = state.roomList.filter(r => r.name !== action.payload);
    },
  },
});

export const { setRooms, addRoom, updateRoomStatus, removeRoom } = roomsSlice.actions;
export default roomsSlice.reducer;

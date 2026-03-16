import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { IRoom, IPlayerInfo } from '../../types';

interface RoomState {
  currentRoom: {
    name: string;
    host: string;
    playerList: IPlayerInfo[];
    status: 'waiting' | 'playing' | 'finished';
  } | null;
  allRooms: IRoom[];
  isHost: boolean;
  playerCount: number;
  isGameStarting: boolean;
  errorMessage: string | null;
  isLoading: boolean;
}

const initialState: RoomState = {
  currentRoom: null,
  allRooms: [],
  isHost: false,
  playerCount: 0,
  isGameStarting: false,
  errorMessage: null,
  isLoading: false,
};

const roomSlice = createSlice({
  name: 'room',
  initialState,
  reducers: {
    setCurrentRoom(state, action: PayloadAction<{
      name: string;
      host: string;
      playerList: IPlayerInfo[];
      status: 'waiting' | 'playing' | 'finished';
    }>) {
      state.currentRoom = action.payload;
      state.playerCount = action.payload.playerList.length;
    },
    updatePlayerList(state, action: PayloadAction<IPlayerInfo[]>) {
      if (state.currentRoom) {
        state.currentRoom.playerList = action.payload;
        state.playerCount = action.payload.length;
      }
    },
    addPlayerToRoom(state, action: PayloadAction<IPlayerInfo>) {
      if (state.currentRoom) {
        const exists = state.currentRoom.playerList.find(p => p.name === action.payload.name);
        if (!exists) {
          state.currentRoom.playerList.push(action.payload);
          state.playerCount = state.currentRoom.playerList.length;
        }
      }
    },
    removePlayerFromRoom(state, action: PayloadAction<string>) {
      if (state.currentRoom) {
        state.currentRoom.playerList = state.currentRoom.playerList.filter(
          p => p.name !== action.payload
        );
        state.playerCount = state.currentRoom.playerList.length;
      }
    },
    setRoomHost(state, action: PayloadAction<string>) {
      if (state.currentRoom) {
        state.currentRoom.host = action.payload;
        state.currentRoom.playerList = state.currentRoom.playerList.map(p => ({
          ...p,
          isHost: p.name === action.payload,
        }));
      }
    },
    setIsHost(state, action: PayloadAction<boolean>) {
      state.isHost = action.payload;
    },
    setRoomStatus(state, action: PayloadAction<'waiting' | 'playing' | 'finished'>) {
      if (state.currentRoom) {
        state.currentRoom.status = action.payload;
      }
    },
    setAllRooms(state, action: PayloadAction<IRoom[]>) {
      state.allRooms = action.payload;
    },
    addRoom(state, action: PayloadAction<IRoom>) {
      const exists = state.allRooms.find(r => r.name === action.payload.name);
      if (!exists) state.allRooms.push(action.payload);
    },
    updateRoomStatus(state, action: PayloadAction<{ name: string; status: 'waiting' | 'ingame'; playerCount?: number }>) {
      const room = state.allRooms.find(r => r.name === action.payload.name);
      if (room) {
        room.status = action.payload.status;
        if (action.payload.playerCount !== undefined) room.playerCount = action.payload.playerCount;
      }
    },
    setIsGameStarting(state, action: PayloadAction<boolean>) {
      state.isGameStarting = action.payload;
    },
    leaveRoom(state) {
      state.currentRoom = null;
      state.isHost = false;
      state.playerCount = 0;
      state.isGameStarting = false;
    },
    setRoomError(state, action: PayloadAction<string | null>) {
      state.errorMessage = action.payload;
    },
    setRoomLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },
  },
});

export const {
  setCurrentRoom, updatePlayerList, addPlayerToRoom, removePlayerFromRoom,
  setRoomHost, setIsHost, setRoomStatus, setAllRooms, addRoom, updateRoomStatus,
  setIsGameStarting, leaveRoom, setRoomError, setRoomLoading,
} = roomSlice.actions;
export default roomSlice.reducer;

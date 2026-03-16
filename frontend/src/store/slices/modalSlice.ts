import { createSlice } from '@reduxjs/toolkit';
import type { PayloadAction } from '@reduxjs/toolkit';
import type { AuthModalType, IGameOverResult } from '../../types';

interface ModalState {
  showAuthModal: boolean;
  currentAuthModalType: AuthModalType | null;
  isGameOverModalOpen: boolean;
  gameOverResults: IGameOverResult[];
  myRank: number | null;
  winner: string | null;
  isLobbyModalOpen: boolean;
  lobbyRoom: string | null;
}

const initialState: ModalState = {
  showAuthModal: false,
  currentAuthModalType: null,
  isGameOverModalOpen: false,
  gameOverResults: [],
  myRank: null,
  winner: null,
  isLobbyModalOpen: false,
  lobbyRoom: null,
};

const modalSlice = createSlice({
  name: 'modal',
  initialState,
  reducers: {
    openAuthModal(state, action: PayloadAction<AuthModalType>) {
      state.showAuthModal = true;
      state.currentAuthModalType = action.payload;
    },
    closeAuthModal(state) {
      state.showAuthModal = false;
      state.currentAuthModalType = null;
    },
    setAuthModalType(state, action: PayloadAction<AuthModalType>) {
      state.currentAuthModalType = action.payload;
    },
    openGameOverModal(state, action: PayloadAction<{
      results: IGameOverResult[];
      myRank: number;
      winner: string | null;
    }>) {
      state.isGameOverModalOpen = true;
      state.gameOverResults = action.payload.results;
      state.myRank = action.payload.myRank;
      state.winner = action.payload.winner;
    },
    closeGameOverModal(state) {
      state.isGameOverModalOpen = false;
      state.gameOverResults = [];
      state.myRank = null;
      state.winner = null;
    },
    openLobbyModal(state, action: PayloadAction<string>) {
      state.isLobbyModalOpen = true;
      state.lobbyRoom = action.payload;
    },
    closeLobbyModal(state) {
      state.isLobbyModalOpen = false;
      state.lobbyRoom = null;
    },
  },
});

export const {
  openAuthModal, closeAuthModal, setAuthModalType,
  openGameOverModal, closeGameOverModal,
  openLobbyModal, closeLobbyModal,
} = modalSlice.actions;
export default modalSlice.reducer;

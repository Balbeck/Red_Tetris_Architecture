# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with the frontend package.

## Commands

```bash
npm run dev              # Vite dev server on port 3000 (hot reload)
npm run build            # TypeScript check + Vite production bundle
npm run lint             # ESLint
npm run preview          # Preview production build locally
```

## Architecture

React 19 + Redux Toolkit + Vite 8 + TypeScript + Socket.io-client.

### Routing (React Router DOM)

| Route | Page | Purpose |
|-------|------|---------|
| `/login` | LoginPage | Auth entry point — guest / login / register (standalone page, no header) |
| `/` | HomePage | Online users, room list, invitation modal, lobby modal |
| `/:room/:playerName` | LobbyPage | Room lobby — player list, start game button |
| `/:room/:playerName/game` | GamePage | Active Tetris gameplay |

### Pages

**LoginPage** (`src/pages/LoginPage.tsx`) — self-contained auth page with 4 internal views (`main`, `guest`, `login`, `register`) managed by local state. No Redux modal involved. Redirects to `/` on successful auth.

**HomePage** — renders `InvitationModal` and `LobbyModal` on top of online users + room list. `LobbyModal` is the shared lobby UI used for both invitations and "Play Again".

**LobbyPage** — navigated to from `LobbyModal` when game starts, or directly via room URL. Emits `joinRoom` on mount (protected by `joinedRef` to prevent double-emit).

**GamePage** — full game screen. Initializes pieces from queue on mount. Contains `GameOverModal`.

### State Management (Redux Toolkit)

6 slices in `src/store/slices/`:
- **authSlice** — currentUser, JWT token (localStorage), login/register/guest async thunks
- **gameSlice** — board, currentPiece, nextPiece, ghostPosition, pieceQueue, pieceIndex, gameStatus, spectrums, opponentBoards, scores, isPaused
- **roomSlice** — currentRoom (`{ name, host, playerList, status }`), isHost, playerCount, isGameStarting
- **roomsSlice** — global list of all available rooms (from `rooms:update`)
- **modalSlice** — auth modal, game-over modal, lobby modal (`isLobbyModalOpen`, `lobbyRoom`)
- **uiSlice** — onlineUsers, onlinePlayerCount, notifications, pendingInvitation

Typed hooks: `useAppDispatch`, `useAppSelector` in `src/store/hooks.ts`.

### Game Logic (`src/gameLogic/`)

Pure functions with no React dependencies — safe to call anywhere:
- `board.ts` — `createBoard`, `mergePiece`, `clearLines`, `addPenaltyRows`, `computeSpectrum`
- `collision.ts` — `isValidPosition`, `canMove`, `getGhostPosition`, `isGameOver`
- `piece.ts` — `getShape`, `getSpawnPosition`, `rotatePiece`, `movePiece`, `createPieceFromServer`
- `penalty.ts` — `applyPenaltyRows`

### Hooks (`src/hooks/`)

**useSocket(username)** — connects socket, registers username, listens to all server events and dispatches Redux actions. Key behaviors:
- `opponentBoards` event: stores all alive opponents (no limit here; `AdversaryList` limits display to 3)
- `gameState` event: updates playerList, host, room status, game status
- `invitation:roomReady` event: opens `LobbyModal` via `openLobbyModal(room)`
- `gameOver` event: dispatches winner, opens `GameOverModal`

**useGameLoop()** — core game engine:
- 500ms tick (normal), 50ms tick (soft drop)
- `lockPiece()` — merges piece, applies penalties, clears lines, emits `boardUpdate`, loads next piece, checks game over
- **Hard drop (Space)**: `currentPieceRef.current = dropped` is set directly before `lockPiece()` — critical because `dispatch` is async and the ref must reflect the dropped position synchronously
- `handleMove(direction)` — processes left/right/rotate/down/drop

**useKeyboard({ isPlaying, isPaused, onMove, onPause })** — registers global `keydown` listener:
- `ArrowLeft/Right` → move
- `ArrowUp` → rotate
- `ArrowDown` → soft drop
- `Space` → hard drop
- `P` / `Escape` → pause

### Socket Communication (`src/socket/socketClient.ts`)

Singleton Socket.io instance. Connect with `connectSocket()`, access with `getSocket()`.

Key events emitted by frontend:
- `register` — on socket connect, registers username
- `joinRoom` / `room:create` / `leaveRoom` — room lifecycle
- `startGame` — host starts (`{ room, hostSocketId }`)
- `boardUpdate` — sent after each piece lock (`{ room, grid, playerName }`)
- `penalty` — sends cleared line count to opponents
- `playerGameOver` — notifies server of elimination
- `requestPieces` — requests more pieces when queue runs low
- `invitePlayer` / `acceptInvitation` / `declineInvitation` — invitation flow

### Components Organization

```
src/components/
  home/    — OnlineStats (players online only), OnlineUsersList, OnlineUserPill,
             RoomList, RoomCard, PlayButton, JoinRoomButton
  lobby/   — RoomInfo, PlayerList, PlayerCard, LobbyActions, StartGameButton
  game/    — MainBoard, Cell, GameSidebar, NextPiecePreview,
             AdversaryList, ShadowBoard (+ShadowBoard.css), SpectrumView
  modals/  — MainAuthModal, InvitationModal, GameOverModal,
             GuestModal, LoginModal, RegisterModal, LobbyModal
  layout/  — Header, Footer, Logo, UserGreeting, NotificationBell, LogoutButton
  ui/      — Modal, Button, InputField, PasswordStrengthIndicator, ValidationBadge
```

### Key Component Details

**Logo** (`layout/Logo.tsx`) — `🎮 RED TETRIS` branding. `RED` in red with glow (`logo__red`), `TETRIS` in white (`logo__tetris`). Classes: `logo__icon`, `logo__wordmark`, `logo__red`, `logo__tetris` in `global.css`. Used in `Header` and replicated in auth modals/pages.

**Modal** (`ui/Modal.tsx`) — `title` prop is `ReactNode` (not just string) to allow JSX branding in modal headers.

**MainAuthModal** + **LoginModal** + **LoginPage** `MainView` — all use the same `🎮 RED TETRIS` logo markup with classes `logo__wordmark auth-modal__logo`, `logo__red`, `logo__tetris`.

**ShadowBoard** (`game/ShadowBoard.tsx` + `ShadowBoard.css`) — miniature 8px-cell board of an opponent:
- **Nameplate**: player username (uppercase bold, truncated), pulsing green dot (alive) or red dot + 💀 (dead)
- **Grid**: 10×20 cells with real tetromino colors (inline `style` from `CellValue`), penalty rows in gray
- **Death animation**: `sb-die` keyframes (flash → grayscale + fade to 40% opacity)
- **Colored top border**: blue (alive) → red (dead), transition animated

**AdversaryList** (`game/AdversaryList.tsx`) — renders up to 3 `ShadowBoard` components:
- Sorts alive players first
- Shows `+N autres` pill if > 3 alive opponents
- Shows "N en vie" count in header

**StartGameButton** (`lobby/StartGameButton.tsx`) — reads `isHost` directly from `currentRoom.playerList` (not from `roomSlice.isHost`). Only host sees start button; others see a waiting spinner.

**OnlineStats** (`home/OnlineStats.tsx`) — shows only online player count (game count removed).

**GameOverModal** (`modals/GameOverModal.tsx`):
- **Quit**: emits `leaveRoom`, resets game+room state, navigates to `/`
- **Play Again**: `dispatch(openLobbyModal(roomName))` + `navigate('/')` — opens `LobbyModal` on HomePage without leaving the room

**LobbyModal** (`modals/LobbyModal.tsx`) — full lobby UI in a modal. Used for invitations AND "Play Again". Emits `joinRoom` on open; auto-navigates to game when `gameStatus === 'playing'`.

### Invitation Flow

1. Click "Inviter" → `invitePlayer` event with target socketId
2. Target sees `InvitationModal` (Oui/Non)
3. **Oui** → `acceptInvitation` → backend creates `<senderName>_Room`, emits `invitation:roomReady` → `openLobbyModal(room)` on both clients
4. **Non** → `declineInvitation` → sender gets notification toast

### Play Again Flow

1. `GameOverModal` → "Play Again" button
2. Capture `roomName` before dispatches (closure safety)
3. `dispatch(openLobbyModal(roomName))` — queues lobby modal to open
4. `navigate('/')` — return to HomePage
5. `LobbyModal` renders, emits `joinRoom`
6. Backend: game is FINISHED → `resetForNewGame()` → WAITING, `isAlive = true` for all players
7. Host can start a new round; non-host sees waiting spinner

### Lobby / Host Behavior

- `StartGameButton` derives `isHost` from `currentRoom.playerList.find(p => p.name === currentUser.username)?.isHost`
- When backend emits `newHost` event → `setRoomHost(name)` updates all `isHost` flags in playerList
- When `gameState` arrives → `updatePlayerList` syncs the full player list with correct `isHost` flags

## Environment

```
VITE_SOCKET_URL=http://localhost:3001
VITE_API_URL=http://localhost:3001/api
```

## Conventions

- All styles in `src/styles/global.css` using BEM naming (`.block__element--modifier`)
- Component-specific CSS only for `ShadowBoard` (`ShadowBoard.css` co-located)
- Types in `src/types/index.ts` (interfaces + union types) and `src/types/constants.ts` (BOARD_WIDTH, BOARD_HEIGHT, TICK_MS, etc.)
- Vite proxies `/api` and `/socket.io` to backend port 3001 in dev
- TSConfig: strict mode, ES2023 target, `noUnusedLocals` + `noUnusedParameters` enabled

# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

See also: `frontend/CLAUDE.md` and `backend/CLAUDE.md` for package-specific details.

## Project Overview

Red Tetris is a real-time multiplayer Tetris game. Players authenticate (guest/login/register), see online users, invite each other, join rooms, and play synchronized Tetris. Clearing lines sends penalty rows to opponents. Last player standing wins.

## Commands

### Backend (`cd backend/server`)
```bash
npm run dev              # Dev server with nodemon (auto-reload on .ts changes)
npm run build            # Compile TypeScript → dist/
npm start                # Run compiled JS from dist/
npm test                 # Run Jest tests
npm run test:coverage    # Tests with coverage report
```

### Frontend (`cd frontend`)
```bash
npm run dev              # Vite dev server on port 3000
npm run build            # TypeScript check + Vite bundle
npm run lint             # ESLint
npm run preview          # Preview production build
```

### Run a single backend test
```bash
cd backend/server && npx jest tests/playerService.test.ts
```

## Architecture

**Monorepo** — two independent packages, each with its own `node_modules`:
- `backend/server/` — Express 5 + Socket.io 4 (TypeScript, CommonJS)
- `frontend/` — React 19 + Redux Toolkit + Vite 8 (TypeScript, ESM)

All gameplay is via **Socket.io WebSocket events**. Auth uses a small REST API.

### Backend Layering

```
socketHandler.ts  (event dispatcher + connectedPlayers registry)
  → controllers/  (handle socket events, emit responses)
    → services/   (business logic, in-memory state)
      → classes/  (Game, Player, Piece domain models)
```

- **In-memory only** — no database. Games in `Map<room, Game>`, players in `Map<socketId, name>`.
- **Auth** — simple in-memory user store in `authRoutes.ts`, not persistent.
- **Piece sync** — server generates a shared 200-piece sequence per game so all players get identical pieces.

### Frontend Layering

```
Pages (LoginPage, HomePage, LobbyPage, GamePage)
  → Components (home/, lobby/, game/, modals/, layout/, ui/)
  → Hooks (useSocket, useGameLoop, useKeyboard)
  → Redux Store (authSlice, gameSlice, roomSlice, roomsSlice, modalSlice, uiSlice)
  → gameLogic/ (pure functions: board, piece, collision, penalty)
  → socket/socketClient.ts (singleton Socket.io connection)
```

- **Game loop** in `useGameLoop`: 500ms tick, 50ms during soft drop. Space = hard drop.
- **Keyboard** in `useKeyboard`: arrows = move/rotate, Space = hard drop, P/Esc = pause.
- **Opponent boards**: up to 3 live miniatures (`AdversaryList` → `ShadowBoard`).
- **Vite proxy**: dev server proxies `/api` and `/socket.io` to backend port 3001.

### Key Socket Events

| Event | Direction | Purpose |
|-------|-----------|---------|
| `register` | client→server | Register username in lobby |
| `invitePlayer` | client→server | Send game invitation |
| `acceptInvitation` | client→server | Accept → creates `<senderName>_Room`, joins both |
| `declineInvitation` | client→server | Decline → sender notified |
| `invitation` | server→client | Forward invitation to target |
| `invitation:roomReady` | server→client | Both players open LobbyModal |
| `invitationDeclined` | server→client | Sender notified of refusal |
| `joinRoom` / `room:create` | client→server | Room management |
| `leaveRoom` | client→server | Leave room (triggers host transfer or room deletion) |
| `startGame` | client→server | Host starts game |
| `pieces` | server→client | Shared piece sequence |
| `boardUpdate` | client→server | Player sends updated board after each lock |
| `opponentBoards` | server→client | All alive opponents' full boards |
| `spectrum` | server→client | Opponent column heights |
| `penalty` | bidirectional | Line clears → penalty rows to others |
| `playerGameOver` | client→server | Player eliminated |
| `playerEliminated` | server→client | Notify room of elimination |
| `gameOver` | server→client | Game ends with rankings |
| `newHost` | server→client | Host transferred to next player |
| `gameState` | server→client | Full room state (players, status, isHost flags) |

### User Flow

1. **Auth** (LoginPage) — guest / login / register
2. **Home** — see online users (invite buttons), available rooms
3. **Invite or join** — `InvitationModal` for invites, room list for direct join
4. **Lobby** (`LobbyModal` on Home, or `LobbyPage`) — host starts Solo or Multiplayer
5. **Game** — synchronized Tetris, board updates, penalties, spectrums
6. **Game Over** — rankings modal → Quit (home) or Play Again (LobbyModal reopens)

### Invitation Flow

1. Click "Inviter" → emits `invitePlayer` with target socketId
2. Target sees `InvitationModal` (Oui/Non)
3. **Oui** → server creates `<senderName>_Room`, adds both, emits `invitation:roomReady` → `LobbyModal` opens on both clients
4. **Non** → `invitationDeclined` sent back to inviter

### Lobby Behavior

- Host name shown in room info
- Host sees start button: "Solo" (alone) or "Multijoueur (N joueurs)"
- Non-host sees waiting spinner
- **Host leaves** → `electNewHost` on backend → `newHost` event → first remaining player becomes host
- **Room empties** → `deleteGame` in `handleLeaveRoom` → `room:deleted` broadcast

### Play Again Flow

1. `GameOverModal` → click "Play Again"
2. `dispatch(openLobbyModal(roomName))` + `navigate('/')` — player goes back to HomePage
3. `LobbyModal` opens, emits `joinRoom`
4. Backend detects FINISHED game → `Game.resetForNewGame()` (WAITING, isAlive reset, pieceSequence cleared)
5. Host can start a new round from the lobby

### Known Implementation Details

- **Room creator host bug fix**: `addPlayer` returns the existing player if the socketId is already in the game — prevents double-add when `LobbyPage` re-emits `joinRoom` after `room:create` was already handled.
- **Hard drop fix**: `useGameLoop` updates `currentPieceRef.current` directly before calling `lockPiece()` on spacebar — necessary because `dispatch` is async so the ref must be set synchronously.

## Environment

Root `.env`:
```
PORT=3001
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

Frontend `.env`:
```
VITE_SOCKET_URL=http://localhost:3001
VITE_API_URL=http://localhost:3001/api
```

## Types

- Backend: `backend/server/src/Interfaces_DTO/interfaces/` (IGame, IPlayer, IPiece, ISpectrum) and `dto/`
- Frontend: `frontend/src/types/index.ts` and `frontend/src/types/constants.ts`

## Testing

Backend only. Jest + ts-jest. Run with `cd backend/server && npm test`.

Tests in `server/tests/`:
- `gameService.test.ts` — game creation, starting, status transitions
- `playerService.test.ts` — add/remove players, host assignment, duplicate-add protection
- `pieceService.test.ts` — piece sequence generation

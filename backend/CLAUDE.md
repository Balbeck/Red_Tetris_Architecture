# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with the backend package.

## Commands

```bash
cd server
npm run dev              # Dev server with nodemon (auto-reload on .ts changes)
npm run build            # Compile TypeScript → dist/
npm start                # Run compiled JS from dist/
npm test                 # Run Jest tests
npm run test:coverage    # Tests with coverage report
```

### Run a single test
```bash
cd server && npx jest tests/playerService.test.ts
```

## Architecture

Node.js + Express 5 + Socket.io 4 + TypeScript (CommonJS).

### Layering

```
src/index.ts               (Express app + HTTP server + Socket.io setup)
  ├─ routes/               (Express REST endpoints)
  ├─ socket/socketHandler.ts  (event dispatcher + connectedPlayers registry)
  │   └─ controllers/      (handle socket events, emit responses)
  │       └─ services/     (business logic, in-memory state)
  │           └─ classes/  (Game, Player, Piece domain models)
  ├─ middlewares/          (error handling)
  └─ Interfaces_DTO/       (type definitions)
```

### In-Memory State

No database. All state lives in memory and is lost on server restart:
- **Games** — `Map<room, Game>` in `gameService.ts`
- **Connected Players** — `Map<socketId, playerName>` in `socketHandler.ts` (exported via `getConnectedPlayers()`)
- **Auth Users** — `Map<userId, User>` in `authRoutes.ts`

### Domain Classes (`src/classes/`)

**Game** — Room name, players (array of socketIds), piece sequence, status (WAITING/PLAYING/FINISHED), hostSocketId, playerMap (Map<socketId, Player>).

Methods:
- `addPlayer(player)` — pushes socketId to array, sets in playerMap
- `removePlayer(socketId)` — filters array, deletes from map
- `start()` — sets status PLAYING, generates piece sequence
- `end()` — sets status FINISHED
- `resetForNewGame()` — sets status WAITING, clears pieceSequence, resets all players' `isAlive = true`. Called by `handleJoin` when a player re-joins a FINISHED room.
- `checkGameOver()` — returns winner name if ≤1 alive player, else null
- `toPublicState()` — returns `{ room, status, players: player.toPublic()[] }`

**Player** — socketId, name, board (20×10 CellType grid), isAlive, isHost.

Methods:
- `toPublic()` — returns `{ name, isHost, isAlive }`
- `getSpectrum()` — returns array[10] of column heights from bottom

**Piece** — TetrominoType, shape (4×4 grid), color, position. Static: `Piece.random()`.

### Services (`src/services/`)

**gameService** — CRUD for the games map:
- `createGame(dto)` — creates game only if room doesn't exist yet
- `getGame(room)` — lookup by room name
- `startGame(dto)` — calls `game.start()`
- `endGame(room)` — calls `game.end()`
- `deleteGame(room)` — removes from map
- `getAllGames()` — returns the full map

**playerService** — player lifecycle:
- `addPlayer(dto)` — creates game if needed, **returns existing player if socketId already in game** (prevents double-add when `LobbyPage` re-emits `joinRoom` after `room:create`). First player in empty room becomes host.
- `removePlayer(dto)` — delegates to `game.removePlayer()`
- `updateBoard(dto)` — finds player across all games, updates board
- `electNewHost(dto)` — removes old host, promotes `game.players[0]` as new host, returns new hostSocketId

**pieceService** — `generateSequence(dto)` — generates 200 random pieces for the room and returns them as an array.

### Controllers (`src/controllers/`)

**playerController**:
- `handleJoin(io, socket, dto)` — if game is FINISHED, calls `resetForNewGame()` first; then `addPlayer`; emits `gameState` to room; broadcasts room update.
- `handleRoomCreate(io, socket, dto)` — creates room + adds player as host; emits `room:created`; does NOT emit `gameState` (LobbyPage will emit `joinRoom` next).
- `handleRoomJoin` — alias for `handleJoin`.
- `handleLeaveRoom(io, socket, dto)` — removes player; if room empty → `deleteGame` + `room:deleted`; if host left → `electNewHost` + `newHost` event; emits `gameState` to remaining players.
- `handleDisconnect` — finds player's room and calls `handleLeaveRoom`.

**gameController**:
- `handleStart(io, socket, dto)` — validates host, calls `startGame`, emits `gameState` + `pieces` to room.
- `handleBoardUpdate(io, socket, dto)` — updates player board, broadcasts `spectrum` + `opponentBoards` (all alive opponents, no server-side limit) to room.
- `handlePlayerGameOver(io, socket, dto)` — marks player dead, emits `playerEliminated` + `gameState`; if ≤1 alive → `endGame` + `gameOver` with rankings.
- `handlePenalty(io, socket, dto)` — relays penalty to other players in room.
- `handleSpectrum(io, socket, dto)` — relays spectrum update to other players.
- `handleRequestPieces(io, socket, dto)` — generates and sends more pieces to requesting socket.
- `broadcastRoomUpdate(io)` — emits `rooms:update` with all rooms' status to all clients.

**pieceController**:
- `handleLock(io, socket, dto)` — broadcasts `pieceLocked` to room (used for client-side sync).

### Socket Events (registered in `socketHandler.ts`)

**Client → Server:**
| Event | Payload | Handler |
|-------|---------|---------|
| `register` | `{ playerName }` | adds to connectedPlayers, broadcasts `users:online` |
| `joinRoom` | `{ room, playerName }` | `handleJoin` |
| `room:create` | `{ room, playerName }` | `handleRoomCreate` |
| `room:join` | `{ room, playerName }` | `handleRoomJoin` |
| `leaveRoom` | `{ room, playerName }` | `handleLeaveRoom` |
| `startGame` | `{ room, hostSocketId }` | `handleStart` |
| `boardUpdate` | `{ room, grid, playerName }` | `handleBoardUpdate` |
| `playerGameOver` | `{ room, playerName }` | `handlePlayerGameOver` |
| `penalty` | `{ room, lines, fromPlayer }` | `handlePenalty` |
| `updateSpectrum` | `{ room, playerName, heights }` | `handleSpectrum` |
| `requestPieces` | `{ room }` | `handleRequestPieces` |
| `lockPiece` | `{ room, ... }` | `handleLock` |
| `invitePlayer` | `{ toSocketId, fromName }` | inline — emits `invitation` |
| `acceptInvitation` | `{ fromSocketId, fromName, playerName }` | inline — creates room, joins both, emits `invitation:roomReady` |
| `declineInvitation` | `{ toSocketId, declinedBy }` | inline — emits `invitationDeclined` |

**Server → Client:**
| Event | Purpose |
|-------|---------|
| `users:online` | Full list of connected players |
| `users:joined` / `users:left` | Incremental user list updates |
| `rooms:update` | Full list of all rooms with status |
| `room:created` | New room announced |
| `gameState` | Full room state `{ room, status, players[] }` |
| `pieces` | Piece sequence `{ room, pieces[] }` |
| `opponentBoards` | All alive opponents' boards `{ room, opponents[] }` |
| `spectrum` | One player's column heights |
| `penalty` | Penalty row count for a player |
| `playerEliminated` | `{ playerName }` — one player died |
| `gameOver` | `{ winner, rankings[] }` — game ended |
| `newHost` | `{ socketId, name }` — host transferred |
| `invitation` | Forward invite to target player |
| `invitation:roomReady` | Both players ready to join lobby |
| `invitationDeclined` | Invitation was refused |

### REST API (`src/routes/`)

- `GET /` — Hello World
- `GET /health` — `{ status: 'OK' }`
- `POST /api/auth/register` — create account, return JWT token
- `POST /api/auth/login` — authenticate, return JWT token
- `GET /api/auth/check-username?username=` — availability check
- `GET /api/auth/check-email?email=` — availability check

### Types (`src/Interfaces_DTO/`)

- `interfaces/IGame.ts` — `IGame`, `GameStatus` enum (WAITING/PLAYING/FINISHED)
- `interfaces/IPlayer.ts` — `IPlayer`
- `interfaces/IPiece.ts` — `IPiece`, `TetrominoType` enum, `CellType`
- `interfaces/ISpectrum.ts` — `ISpectrum`
- `dto/game.dto.ts` — `JoinRoomDTO`, `StartGameDTO`, `GameStateDTO`, `PenaltyDTO`, `GameOverDTO`, `RoomInfo`
- `dto/player.dto.ts` — `BoardUpdateDTO`, `LeaveRoomDTO`, `PlayerGameOverDTO`, `RequestPiecesDTO`, etc.
- `dto/piece.dto.ts` — `PieceLockDTO`
- `dto/spectrum.dto.ts` — `SpectrumUpdateDTO`
- `dto/opponentBoard.dto.ts` — `OpponentBoardsDTO`

## Testing

Jest + ts-jest. Tests in `server/tests/`:
- `gameService.test.ts` — game creation, starting, state transitions
- `playerService.test.ts` — add/remove players, host assignment, duplicate-add idempotency
- `pieceService.test.ts` — piece sequence generation

Run all: `npm test`
Run one: `npx jest tests/playerService.test.ts`

## Environment

Root `.env` (shared with frontend dev):
```
PORT=3001
CLIENT_URL=http://localhost:3000
NODE_ENV=development
```

# PitchUp

A student board for pickup sports. Browse games other students post, ask for a spot, get approved by the host, and talk to the squad in a live group chat.

![The games board with filters and open spots](docs/games.jpg)

| Game page | Group chat |
|---|---|
| ![Game page with team sheet and host controls](docs/game.jpg) | ![Live group chat for a game](docs/chat.jpg) |

*Screenshots show the seeded demo data, with drawn covers in place of the stock photos.*

## Features

- **Host a game** with sport, date, venue, skill level, cost and number of spots
- **Join requests** that the host accepts or declines, with spot limits enforced on the server
- **Live group chat** for every game, open only to players on its team sheet
- **Search and filters** by sport, date, skill level and open spots
- **Roles**: players manage their own games and profile, admins manage everyone's
- **Cover image uploads** with type and size checks

## Tech stack

| Area | Tools |
|---|---|
| Frontend | React 18, React Router, Vite, Tailwind |
| Backend | Node.js, Express, Sequelize, MySQL |
| Realtime | Socket.IO, on the same server and port as the API |
| Auth | JWT, bcrypt |
| Logging | winston, morgan |

In production everything runs as one Node process on one port: the API, the uploads, the chat and the built React app.

## Run it locally

You need Node.js 20.19+ (or 22.12+) and a MySQL or MariaDB database.

```bash
npm install
cp .env.example .env    # database details, JWT_SECRET and DEMO_PASSWORD
node app.js             # builds the frontend, creates the tables, adds demo data
```

Then open <http://localhost:3000>. For development, run `npm run dev:server` and `npm run dev` in two terminals and use <http://localhost:5173>.

### Demo accounts

The first start creates the accounts below. They share one password: the `DEMO_PASSWORD` you set in `.env`, or a random one that is printed once on the console.

| Role | Email |
|---|---|
| Admin | alex@university.edu |
| User | sarah@university.edu |
| User | marcus@university.edu |

## Data model

```mermaid
erDiagram
    USERS ||--o{ GAMES : hosts
    USERS ||--o{ JOIN_REQUESTS : sends
    USERS ||--o{ PARTICIPANTS : "plays in"
    USERS ||--o{ MESSAGES : writes
    SPORTS ||--o{ GAMES : categorises
    GAMES ||--o{ JOIN_REQUESTS : receives
    GAMES ||--o{ PARTICIPANTS : "has team sheet"
    GAMES ||--|| CHAT_ROOMS : owns
    CHAT_ROOMS ||--o{ MESSAGES : contains

    USERS {
        int id PK
        string name
        string email UK
        string password "bcrypt hash"
        enum role "admin | user"
        string program
        enum skill_level
        text bio
        text avatar_url
        int games_played
        bool deleted "soft-delete flag"
        string joined
        datetime created_at
    }

    SPORTS {
        int id PK
        string name UK
        string icon
        text image_url
        datetime created_at
    }

    GAMES {
        int id PK
        int host_id FK
        int sport_id FK
        string title
        text description
        date date
        time start_time
        int duration_minutes
        string venue
        string address_details
        string map_link
        int total_spots
        string skill_level
        decimal cost_per_player
        string status "open | full | cancelled | finished"
        text cover_image
        datetime created_at
    }

    JOIN_REQUESTS {
        int id PK
        int game_id FK
        int player_id FK
        text message
        string status "pending | accepted | declined"
        datetime created_at
    }

    PARTICIPANTS {
        int id PK
        int game_id FK
        int player_id FK
        bool is_host
        datetime created_at
    }

    CHAT_ROOMS {
        int id PK
        int game_id FK
        string name
        datetime created_at
    }

    MESSAGES {
        int id PK
        int room_id FK
        int sender_id FK
        text body
        string type "text | system"
        datetime created_at
    }
```

## How it works

### Request flow

```
Request → routes → controller → model → MySQL → JSON response
```

- **`asyncHandler`** wraps every controller, so a rejected promise can never become an
  unhandled rejection. Sequelize validation and constraint failures are translated into
  `400`s; anything genuinely unexpected reaches the global handler, is logged with a
  stack, and comes back as a flat `500`.
- **Expected errors** (validation, 404, ownership) are sent straight from the controllers
  via `sendError` / `sendValidationFailed`.
- **Every error response has the same shape**, so the client only handles one:

  ```json
  { "message": "Name is required", "error": { "message": "Name is required" }, "details": ["Name is required"] }
  ```

- **Process-level guards** for `unhandledRejection` and `uncaughtException` log the
  problem and keep the server alive.

### Authentication

A JWT is returned in the login/register response body. The frontend stores it in
`localStorage` and sends it on every protected request as `Authorization: Bearer <token>`;
`authenticateJWT` verifies it and puts the payload on `req.user`. Logout simply discards
the token on the client, since a JWT is stateless.

### Authorisation

| Actor | May do |
|-------|--------|
| Guest | Landing page, sports list, featured games, register, log in |
| User  | Edit their own profile; create games; edit/delete games they host; request spots; chat in games they play in |
| Admin | Everything a user can, on **anybody's** records, plus user management and full profiles |

Deleting your own account is a **soft delete** (`deleted = true`): the row stays so the
games and messages it is referenced by remain intact, but it is hidden from listings and
refused at login.

### File uploads

Images are stored on disk under `crypto.randomUUID()` filenames with an extension derived
from the MIME type — never from the name the client sent, so a crafted filename cannot
escape the uploads directory or choose its own extension. When a game's cover is replaced the
previous file is deleted, and the resolved path is checked to still sit inside the uploads
directory before anything is unlinked.

### Realtime chat

Socket.IO is attached to the same HTTP server as the API, so everything lives on one
origin and one port. The handshake requires a valid JWT, and joining a room
re-checks the game's team sheet server-side, so the socket cannot be used to read a chat
the REST API would refuse. Switching conversations emits `leave-room` before `join-room`,
so a socket only ever holds the room currently on screen. Messages are persisted through
`POST /api/games/:id/messages` and then relayed, so history survives a refresh.

### Logging

Every request and error is written to `backend/logs/` by winston, with morgan feeding it
the HTTP lines. `combined.log` holds everything, `error.log` only failures. The
`Authorization` header and cookies are never written to disk — only whether one was
present.

<details>
<summary><strong>API reference</strong></summary>

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | `/api` | – | Health check |
| GET | `/api/featured-games` | – | Open games for the landing page |
| POST | `/api/auth/register` | – | Create an account → `{ token, user }` |
| POST | `/api/auth/login` | – | Log in → `{ token, user }` |
| POST | `/api/auth/logout` | – | Sign out (client discards its token) |
| GET | `/api/auth/me` | Token | Current user |
| DELETE | `/api/auth/me` | Token | Soft-delete own account |
| GET | `/api/users` | Token | List users (admins see full profiles) |
| POST | `/api/users` | Admin | Create a user |
| GET | `/api/users/:id` | Token | One user |
| PUT / PATCH | `/api/users/:id` | Owner/Admin | Update a profile |
| DELETE | `/api/users/:id` | Owner/Admin | Soft-delete self, hard-delete as admin |
| GET | `/api/sports` | – | Sport lookup table |
| GET | `/api/sports/:id` | Token | One sport |
| GET | `/api/games` | Token | Browse (`search`, `sportId`, `skillLevel`, `date`, `status`, `hostId`, `openOnly`) |
| GET | `/api/games/mine` | Token | Games I host |
| POST | `/api/games` | Token | Host a game |
| GET | `/api/games/:id` | Token | One game |
| PUT / PATCH | `/api/games/:id` | Host/Admin | Update a game |
| DELETE | `/api/games/:id` | Host/Admin | Delete a game |
| POST | `/api/games/:id/cover` | Host/Admin | Upload a cover image |
| GET | `/api/games/:id/participants` | Token | Team sheet |
| DELETE | `/api/games/:id/participants/:participantId` | Token | Leave / remove a player |
| POST | `/api/games/:id/requests` | Token | Request a spot |
| GET | `/api/games/:id/messages` | Member | Chat history |
| POST | `/api/games/:id/messages` | Member | Post a message |
| GET | `/api/participants` | Token | Every team sheet I am on |
| GET | `/api/participants/game/:id` | Token | A game's team sheet |
| GET | `/api/participants/:id` | Token | One membership row |
| GET | `/api/requests` | Token | Inbox — incoming and outgoing |
| GET | `/api/requests/:id` | Player/Host | One request |
| PUT / PATCH | `/api/requests/:id` | Player/Host | Update status or message |
| DELETE | `/api/requests/:id` | Player/Admin | Withdraw a request |
| POST | `/api/requests/:id/accept` | Host | Accept a request |
| POST | `/api/requests/:id/decline` | Host | Decline a request |
| GET | `/api/conversations` | Token | Chat rooms I belong to |
| GET | `/api/conversations/:roomId` | Member | One room |
| GET | `/api/conversations/:roomId/messages` | Member | Messages in a room |

### Status codes

| Code | Meaning |
|------|---------|
| 200 / 201 / 204 | Success / created / deleted with no body |
| 400 | Validation failed, malformed JSON, or an invalid `:id` |
| 401 | No token, or wrong email/password |
| 403 | Token invalid or expired, or the role is not allowed to do this |
| 404 | Record does not exist |
| 409 | Conflict — duplicate email, already playing, request already pending |
| 413 / 415 | Upload too large / unsupported file type |
| 500 | Unexpected server error (logged with a stack in `backend/logs/error.log`) |

</details>

<details>
<summary><strong>WebSocket protocol</strong></summary>

```
client → join-room     '<room>'                         join a game's room
client → leave-room    '<room>'                         leave it again
client → chat-message  { room, message }                send to the room
server → chat-message  { room, message, senderId, senderName, createdAt }
server → room-joined   { room }                         join confirmed
server → room-denied   { room }                         not a member
server → user-left     { room, userId, name }           somebody disconnected
```

Rooms are named `game-<id>`, so every game has its own group chat. The connection is
authenticated at handshake time with the same JWT the REST API uses, and Socket.IO shares
the Express HTTP server rather than opening a port of its own.

</details>

## Known limitations

- Tailwind loads from its CDN instead of being compiled, which prints a warning in the browser console.
- There are no automated tests yet.

## Background

I built PitchUp as a university project at FH St. Pölten.

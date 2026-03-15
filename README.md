# 🎵 Music Machine

A real-time collaborative music application where people can create music together from anywhere in the world. Multiple users connect to a shared room and toggle audio tracks, adjust playback speed — all synchronized instantly across every connected browser.

## Architecture

<p align="center">
  <img src="docs/architecture.svg" alt="Architecture Diagram" width="100%" />
</p>

> Diagram source: [`docs/architecture.mmd`](docs/architecture.mmd) — regenerate with `npx @mermaid-js/mermaid-cli -i docs/architecture.mmd -o docs/architecture.svg -b transparent`

## Tech Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | Next.js 14, React 18, TypeScript | UI with App Router |
| Real-time | Socket.IO | Bi-directional WebSocket communication |
| Audio | Maxim.js (Web Audio API) | Sample playback, looping, speed control |
| Database | MongoDB | Room state persistence with TTL indexes |
| Infra | Docker, Docker Compose | Local development and deployment |
| CI | GitHub Actions | Lint + build on every push |

## Key Engineering Decisions

- **Room-based multi-tenancy**: Each room gets its own MongoDB document and Socket.IO room. Users in different rooms are fully isolated. Rooms auto-expire after 24h via TTL index.
- **Server-side validation**: All Socket.IO payloads are validated before touching the database — only known fields with correct types/ranges are accepted.
- **Rate limiting**: Slider events are throttled server-side (50ms) to prevent flooding from rapid input.
- **Separation of concerns**: `RoomRepository` (data), `SocketHandler` (events), `useSocket` (connection), `useAudioEngine` (audio) — each has a single responsibility.
- **Graceful shutdown**: Server handles SIGTERM/SIGINT, closes Socket.IO connections, and disconnects MongoDB cleanly.
- **Error boundaries**: React ErrorBoundary catches rendering crashes. Socket reconnection is handled by Socket.IO's built-in retry.

## Getting Started

### Docker (recommended)

```bash
docker compose up --build
```

Open http://localhost:3000

### Local Development

Prerequisites: Node.js 18+, MongoDB running locally

```bash
npm install
npm run dev
```

### Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| `MONGODB_URI` | `mongodb://localhost:27017` | MongoDB connection string |
| `DB_NAME` | `music_machine` | Database name |
| `PORT` | `3000` | Server port |

## Project Structure

```
├── server.ts                    # Express + Socket.IO + Next.js server
├── src/
│   ├── server/
│   │   ├── room-repository.ts   # MongoDB data access layer
│   │   └── socket-handler.ts    # Socket.IO event handling + rate limiting
│   ├── lib/
│   │   ├── types.ts             # Shared TypeScript types (server + client)
│   │   └── validation.ts        # Payload validation
│   ├── hooks/
│   │   ├── useSocket.ts         # Socket.IO connection hook
│   │   └── useAudioEngine.ts    # Web Audio API hook (Maxim.js)
│   ├── components/
│   │   ├── MusicMachine.tsx     # Main orchestrator component
│   │   ├── TrackToggle.tsx      # Individual track toggle
│   │   ├── SpeedSlider.tsx      # Playback speed control
│   │   ├── ConnectionStatus.tsx # Real-time connection indicator
│   │   └── ErrorBoundary.tsx    # React error boundary
│   └── app/
│       ├── layout.tsx           # Root layout
│       ├── page.tsx             # Landing page (create/join room)
│       ├── globals.css          # Styles
│       └── room/[roomId]/
│           └── page.tsx         # Room page (dynamic route)
├── public/
│   ├── maxim.js                 # Web Audio API library
│   └── *.wav                    # Audio samples
├── Dockerfile                   # Multi-stage production build
├── docker-compose.yml           # App + MongoDB
└── .github/workflows/ci.yml    # Lint + build pipeline
```

## API

### Health Check

```
GET /api/health
→ { "status": "healthy", "mongodb": "connected", "uptime": 123.45 }
```

### Socket.IO Events

| Event | Direction | Payload | Description |
|-------|-----------|---------|-------------|
| `joinRoom` | Client → Server | `roomId: string` | Join/create a room |
| `update` | Client → Server | `StateUpdate` | Update room state |
| `state` | Server → Client | `RoomState` | Full room state broadcast |
| `roomUsers` | Server → Client | `number` | Connected user count |
| `error` | Server → Client | `string` | Error message |

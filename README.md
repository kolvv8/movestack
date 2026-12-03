# MOVE STACK

Stack moves to the beat and dance the whole song. A dance game for the Extriver Creator-to-CEO Hackathon, with partner creator Tushar Shetty.

- **Play the web demo**: https://play.movestackapp.xyz (English by default, Korean in Settings or with `?lang=ko`)
- **Hackathon write-up**: [docs/SUBMISSION.md](docs/SUBMISSION.md), covering the idea, what works, the Render architecture and Stable DevOps

## Repository

| Folder | What |
|---|---|
| `src/` | Expo (React Native) + TypeScript app. Runs on iOS, Android and the web |
| `shared/` | Scoring rules and charts, shared by the app and the server |
| `server/` | API (Fastify, REST + WebSocket), Render Workflows tasks, Cron entry |
| `web/` | Landing page, room-link fallback, terms and privacy |
| `design/` | Design spec (70 screens), moves and charts data |
| `render.yaml` | Render Blueprint for every service |

## Run locally

Node 26 (`.node-version`).

```sh
npm ci
npm test && npm run typecheck && npm run lint && npm run check:transitions
npx expo start --web
```

The server needs Docker for local Postgres and Valkey. See [docs/server.md](docs/server.md).

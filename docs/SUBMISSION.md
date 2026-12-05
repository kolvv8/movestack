# MOVE STACK: Hackathon Submission

Extriver Creator-to-CEO Hackathon, partner creator: Tushar Shetty

> Stack moves to the beat and dance the whole song.

| | |
|---|---|
| Web demo | https://play.movestackapp.xyz (open on a phone, or any browser) |
| Landing page | https://movestackapp.xyz |
| API health | https://api.movestackapp.xyz/healthz |
| Demo video | https://youtu.be/m562sUtQ9us |
| Repository | https://github.com/kolvv8/movestack |

## The idea

Dance challenges are watched far more than they are danced. A fan sees a creator's 30-second routine, tries it once, gets lost after the third move, and gives up.

MOVE STACK turns a song into a **move chart**: a row of short moves placed on the song's beat (BPM), split into Intro, Verse, Chorus and Outro. You learn it one move at a time, then dance the whole song while the game judges each move's end pose and scores you. Lv 1 is a few easy moves; higher levels stack more and harder moves on the same beat.

For a creator like Tushar, every routine becomes something fans can **play**, not just watch:
- a challenge page with a ranking of in-app scores (edited gallery videos can't climb it)
- reply clips from fans, which the creator reviews and picks
- battles: friends join a room by code or link and dance the same chart at the same moment
- move packs: the creator's signature moves, which fans collect by dancing them perfectly

## What works today

- **All 70 screens** of the design, in **English and Korean**. The app opens in English; Korean is one tap away in Settings
- **Play engine**: beat clock from BPM, move lane, guide avatar, judging (Perfect, Good, Off, Miss), combo, score and stars. Chorus counts double and harder moves score more. The sample song at Lv 2 scores 4,700 points and 4 stars, exactly as in the design prototype
- **First run**: the first song starts on the Lv 1 chart, with no sign-up needed
- **Server**: guest accounts, record upload with server-side verification, weekly ranking, rooms with 6-character codes, a live lobby over WebSocket, synchronized battle start, and shareable room links
- **Every screen size**: the whole layout is drawn at the 402 px design width and scaled to the phone, so it looks the same from a 320 px phone to a 440 px one

Honest limits: judging in this build is a **demo judge** (preset results). On-device pose detection with the front camera is the next stage. Video and pose data will never leave the phone. Creator tools (reading moves from an uploaded video, move packs, payouts) are designed and navigable, and marked "coming soon" where the backend isn't built yet.

## Built on Render

Everything runs on Render, defined in one Blueprint ([render.yaml](../render.yaml)), region Singapore.

```mermaid
flowchart LR
  phone[Phone or browser] --> play[movestack-play<br/>static site, Expo web build]
  phone --> web[movestack-web<br/>landing, room-link fallback, terms]
  phone -->|REST + WebSocket| api[movestack-api<br/>Web Service, Node + Fastify]
  api --> db[(movestack-db<br/>Postgres 17)]
  api --> kv[(movestack-kv<br/>Key Value)]
  api -->|start task| jobs[movestack-jobs<br/>Render Workflows]
  cron[movestack-cron<br/>every 10 min] -->|start maintenance| jobs
  jobs --> db
  jobs --> kv
```

| Service | Type | Job |
|---|---|---|
| movestack-api | Web Service | REST API, WebSocket lobby, `/healthz` |
| movestack-db | Postgres | Users, records, weekly best scores, rooms. The source of truth |
| movestack-kv | Key Value | Room codes, lobby presence, ranking sort, rate limits. Can be rebuilt from Postgres |
| movestack-jobs | **Workflows** | Background work that must not be lost: `verifyRecord`, `updateRanking`, `closeRooms`, `retryPendingRecords`, `maintenance` |
| movestack-cron | Cron Job | Starts the Workflows `maintenance` run every 10 minutes (Workflows has no schedule of its own) |
| movestack-play | Static Site | The web demo, `play.movestackapp.xyz` |
| movestack-web | Static Site | Landing page and room-link fallback, `movestackapp.xyz` |

**Why Workflows**: when a player finishes a song, the API stores the record as *pending* and starts a `verifyRecord` task. The task recomputes the score from the per-move judgments with the same scoring code the app uses, checks that the play time fits the song, and applies a per-hour limit. Only then does `updateRanking` update the weekly ranking. Each step retries up to 3 times with exponential backoff, and each run is recorded step by step in the Render dashboard. If a task can't even be started, the record stays pending and the 10-minute `maintenance` run picks it up. Tasks are idempotent, so retrying is always safe. Finished and abandoned rooms are closed by the same maintenance run.

## Stable DevOps

| | How |
|---|---|
| CI/CD | GitHub Actions runs on every push and PR: lint (including design-rule checks), type check, 819 app tests, 34 server tests (most of them against real Postgres and Valkey), the move-transition check, a Blueprint check and both web builds. Render deploys only commits whose checks pass (`autoDeployTrigger: checksPass`) |
| Zero-downtime deploys | New API instances must pass `/healthz` before traffic moves. Old instances get SIGTERM and finish in-flight requests |
| Safe migrations | Database migrations run in `preDeployCommand`. If one fails, the deploy stops and the previous version keeps serving. CI fails if the schema changes without a migration file |
| Monitoring | `/healthz` reports database, Key Value and the deployed commit. Workflows keeps a step-by-step record of every task run |
| Resilience | Background work retries with backoff, and a cron safety net re-drives anything stuck. If Key Value goes down, only rooms and the lobby pause, since records and rankings live in Postgres. Rate limiting (300 requests per minute) is backed by Key Value and fails open |
| Scaling | The API is stateless apart from Postgres and Key Value, so it can add instances. Slow work runs in Workflows, off the request path |
| Maintainability | Infrastructure as code in one Blueprint. Secrets live in a Render environment group, never in the repo. The app and server share one scoring module, so they can't disagree. There is a runbook in [docs/server.md](server.md) |

## Privacy by design

- Pose detection and judging run on the device. Play videos are never uploaded
- Practice videos stay on the device by default, with face blur on by default
- Guests can play everything without an account

## What's next

1. On-device camera judging: front camera, full-body framing check, end-pose comparison per move
2. Sign-in (Apple, Google, Kakao, email), challenges and clips on the server, notifications, reporting
3. Creator tools: upload a routine, read its moves, review them, publish a challenge, sell move packs
4. Live features: Tushar's Stage, live stack battles, move reactions

## Try it in two minutes

1. Open https://play.movestackapp.xyz on a phone
2. Tap **Start**, then **Look around without signing up**, then dance your first song (Lv 1)
3. On the results screen, check the score, the stars and the move to review
4. From **Home**, choose **Create room**, and open the room link on a second phone. Both players see the lobby, and the battle starts at the same moment for everyone

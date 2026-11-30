# Saltmarsh Gold

A fictional slot game made for certify.games demos. No real money.

- `engine/`: the maths (5 reels, 3 rows, 10 lines; RTP 96.13%, worked out exactly over every reel stop), with its own `certify.json` for simulations.
- `server/`: the game server. `POST /api/spin` plays one round through the engine.
- `client/`: the game page. `?jurisdiction=US-NJ|US-PA` picks the market's settings; `?api=` points it at the game server.
- `certify.json`: how certify.games builds, serves and tests the game in a cloud run.

```bash
npm ci && npm run build && npm start   # then serve client/dist and open ?jurisdiction=US-NJ&api=http://localhost:8318/api
```

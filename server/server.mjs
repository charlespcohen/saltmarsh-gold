// Saltmarsh Gold game server: one round per POST /api/spin, worked out by the engine with the server's RNG.
//   PORT (default 8318). GET /health answers "ok" once it's listening.
import http from "node:http";
import { createEngine } from "../engine/engine.mjs";
import { rng } from "../engine/rng.mjs";

const engine = createEngine({ rng });
const STAKES = new Set([10, 20, 50, 100, 200, 500]);
const port = Number(process.env.PORT || 8318);

http.createServer((req, res) => {
  res.setHeader("access-control-allow-origin", "*");
  res.setHeader("access-control-allow-headers", "content-type, x-game-ticket");
  if (req.method === "OPTIONS") return res.end();
  if (req.url === "/health") return res.end("ok");
  if (req.method === "POST" && req.url === "/api/spin") {
    let body = "";
    req.on("data", (c) => { body += c; if (body.length > 10_000) req.destroy(); });
    req.on("end", () => {
      let input = {};
      try { input = JSON.parse(body || "{}"); } catch { /* defaults */ }
      res.setHeader("content-type", "application/json");
      res.end(JSON.stringify(spinRound(input)));
    });
    return;
  }
  res.statusCode = 404;
  res.end();
}).listen(port, "127.0.0.1", () => console.log("saltmarsh-gold server listening on " + port));

/** One round: the stake (in the currency's minor unit) checked against the allowed stakes. */
export function spinRound({ stake, currency }) {
  const s = STAKES.has(Number(stake)) ? Number(stake) : 100;
  const out = engine.spin({ stake: s });
  return { round: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), currency: currency || "GBP", totalBet: s, totalWin: out.win, grid: out.grid, lines: out.lines };
}

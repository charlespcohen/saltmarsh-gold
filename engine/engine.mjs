// Saltmarsh Gold maths (certify.games/engine@1). Fictional demo game for certify.games.
// 5 reels, 3 rows, 10 fixed lines. The line bet is a tenth of the stake. Lines pay left to right for 3, 4 or 5 of a
// kind on adjacent reels; the Gold Bar is wild and substitutes for every symbol. Wins are whole credits (the stake is a
// multiple of 10 credits).
export const SYMBOLS = { W: "Gold bar (wild)", H: "Heron", B: "Boat", R: "Crab", A: "A", K: "K", Q: "Q", J: "J" };

// The same strips are in reels.json, which certify.json declares so simulations can check every screen against them.
export const REELS = [
  "HAKQJBARKQJWAKQJRABQ",
  "AKBQJRAKHQJAKWQJBAKR",
  "KQJABRKQJAHKQJWAKRBJ",
  "QJAKRBQJAKHQJAKBWQJR",
  "JAKQBRJAKQHJAKQRWJAB",
].map((s) => s.split(""));

export const LINES = [
  [1, 1, 1, 1, 1], [0, 0, 0, 0, 0], [2, 2, 2, 2, 2], [0, 1, 2, 1, 0], [2, 1, 0, 1, 2],
  [1, 0, 1, 2, 1], [1, 2, 1, 0, 1], [0, 0, 1, 0, 0], [2, 2, 1, 2, 2], [0, 1, 0, 1, 0],
];

/** Pays per line bet for 3, 4 and 5 of a kind. */
export const PAYS = {
  W: [60, 300, 1500], H: [40, 160, 800], B: [30, 90, 360], R: [25, 60, 240],
  A: [12, 30, 120], K: [10, 25, 90], Q: [6, 16, 60], J: [5, 15, 45],
};

/** The best pay on one line: the symbol it starts with (a run of wilds may pay as wilds or as the symbol after them). */
export function linePay(symbols) {
  let best = 0, bestSym = null, bestCount = 0;
  const first = symbols.find((s) => s !== "W") ?? "W";
  for (const sym of new Set(["W", first])) {
    let n = 0;
    while (n < 5 && (symbols[n] === sym || symbols[n] === "W")) n++;
    if (sym === "W") { n = 0; while (n < 5 && symbols[n] === "W") n++; }
    const pay = n >= 3 ? PAYS[sym][n - 3] : 0;
    if (pay > best) { best = pay; bestSym = sym; bestCount = n; }
  }
  return { pay: best, symbol: bestSym, count: bestCount };
}

/** One spin's outcome from the reel stops. */
export function evaluate(stops, stake) {
  const grid = REELS.map((reel, c) => [0, 1, 2].map((k) => reel[(stops[c] + k) % reel.length]));
  const lineBet = stake / 10;
  const lines = [];
  let win = 0;
  LINES.forEach((rows, i) => {
    const { pay, symbol, count } = linePay(rows.map((r, c) => grid[c][r]));
    if (pay) { lines.push({ line: i + 1, symbol, count, win: pay * lineBet, cells: rows.slice(0, count).map((r, c) => [c, r]) }); win += pay * lineBet; }
  });
  return { win, grid, lines };
}

export function createEngine({ rng }) {
  return {
    spin({ stake }) {
      const stops = REELS.map((reel) => rng.int(reel.length));
      const { win, grid, lines } = evaluate(stops, stake);
      return { win, features: { lines: win }, stops, grid, lines };
    },
  };
}

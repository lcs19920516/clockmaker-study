// Capture real gameplay screenshots with Playwright Chromium (dev-only tool).
// Plays the actual puzzle chain by clicking the room, like a player would.
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const outDir = join(root, "screenshots");
mkdirSync(outDir, { recursive: true });
const { chromium } = await import("playwright-core");
const exe = process.env.CHROME_EXE;
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
page.on("pageerror", (e) => console.error("pageerror:", e.message));
const shot = async (n) => { await page.screenshot({ path: join(outDir, n), type: "jpeg", quality: 82 }); console.log(n); };
const clickHot = async (name) => { await page.evaluate((n) => window.__game.examine(n), name); await page.waitForTimeout(450); };
await page.goto(pathToFileURL(join(root, "game/index.html")).href);
await page.waitForTimeout(900);
await page.click("#startBtn"); await page.waitForTimeout(700);
await clickHot("rug"); await clickHot("desk"); // brass key, drawer, note card open
await page.click("#closeCard"); await page.waitForTimeout(3600);
await shot("01-room.jpg"); // full room, inventory with key/screwdriver/note, objective
await clickHot("clock"); // clock dial card
for (let i = 0; i < 7; i++) await page.click("#hPlus");
for (let i = 0; i < 5; i++) await page.click("#mPlus");
await page.waitForTimeout(400); await shot("02-clock.jpg");
await page.click("#clockTry"); await page.waitForTimeout(500); await page.click("#closeCard");
await clickHot("books");
for (const c of ["red", "blue", "gold", "green"]) await page.click(`[data-book="${c}"]`);
await page.waitForTimeout(500); await page.click("#closeCard");
await clickHot("safe");
for (const k of ["7", "2", "5", "3", "⏎"]) await page.click(`[data-k="${k}"]`);
await page.waitForTimeout(500); await page.click("#closeCard");
await clickHot("plant"); // fuse seated, keypad powered
await clickHot("door"); await page.waitForTimeout(500);
await shot("03-door-locks.jpg"); // three-lock door card, inventory full
await page.click("#doorKeypad");
for (const k of ["7", "2", "5", "⏎"]) await page.click(`[data-k="${k}"]`);
await page.waitForTimeout(600);
await clickHot("door"); await page.click("#doorKey"); await page.waitForTimeout(600);
await clickHot("door"); await page.click("#doorDial");
for (const c of ["red", "blue", "gold", "green"]) await page.click(`[data-dial="${c}"]`);
await page.waitForTimeout(1200);
await shot("04-escaped.jpg");
console.log("state:", await page.evaluate(() => ({ won: window.__game.state.won, locks: window.__game.state.locks, inv: window.__game.state.inventory })));
await browser.close();

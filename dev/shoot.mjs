// Screenshot + browser playtest driver. Launches headless Chromium, serves
// game/ locally, captures the four ?shot= scenes as JPEGs into screenshots/,
// collects console errors, and plays a few real keyboard inputs on the title
// screen to prove the page runs. Kills only the PIDs it started.
import { spawn } from 'node:child_process';
import { writeFileSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const here = fileURLToPath(new URL('.', import.meta.url));
const repo = join(here, '..');
const workdir = join(repo, '..');
const CHROME = '/home/hatch/.cache/ms-playwright/chromium-1148/chrome-linux/chrome';
const PORT = 8931;
const DEBUG = 9223;

const SHOTS = [
  ['1-tide-fight-cover.jpg', 'cover'],
  ['2-zone-bait-odds.jpg', 'decision'],
  ['3-species-ledger.jpg', 'ledger'],
  ['4-day-grade.jpg', 'grade'],
];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(url, tries = 60) {
  for (let i = 0; i < tries; i += 1) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
    } catch { /* not up yet */ }
    await sleep(250);
  }
  throw new Error(`never came up: ${url}`);
}

const server = spawn('node', [join(here, 'serve.mjs'), String(PORT)], { stdio: 'ignore' });
const chrome = spawn(CHROME, [
  '--headless=new', '--no-sandbox', '--disable-gpu',
  `--remote-debugging-port=${DEBUG}`,
  '--window-size=1280,800',
  `--user-data-dir=${join(workdir, 'chrome-profile')}`,
  'about:blank',
], { stdio: 'ignore' });

const consoleErrors = [];
let ws;
let nextId = 1;
const pending = new Map();

function send(method, params = {}) {
  const id = nextId;
  nextId += 1;
  ws.send(JSON.stringify({ id, method, params }));
  return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
}

async function evaluate(expression) {
  const res = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true });
  if (res.exceptionDetails) throw new Error(JSON.stringify(res.exceptionDetails));
  return res.result.value;
}

try {
  await waitFor(`http://127.0.0.1:${PORT}/`);
  const list = await (await waitFor(`http://127.0.0.1:${DEBUG}/json/list`)).json();
  const page = list.find((t) => t.type === 'page');
  ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });
  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(JSON.stringify(msg.error)));
      else resolve(msg.result);
    } else if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error') {
      consoleErrors.push(msg.params.args.map((a) => a.value || a.description).join(' '));
    } else if (msg.method === 'Runtime.exceptionThrown') {
      consoleErrors.push(msg.params.exceptionDetails.text);
    } else if (msg.method === 'Log.entryAdded' && msg.params.entry.level === 'error') {
      consoleErrors.push(msg.params.entry.text);
    }
  };
  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1280, height: 800, deviceScaleFactor: 1, mobile: false,
  });

  mkdirSync(join(repo, 'screenshots'), { recursive: true });
  for (const [name, shot] of SHOTS) {
    await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/?shot=${shot}&seed=42` });
    for (let i = 0; i < 80; i += 1) {
      if (await evaluate('window.__shotReady === true')) break;
      await sleep(150);
    }
    const state = await evaluate(`JSON.stringify({
      phase: window.__gameState.phase, tide: window.__gameState.tideMinute,
      coins: window.__gameState.coins, catches: window.__gameState.catches,
      species: Object.values(window.__gameState.ledger).filter(e => e.count > 0).length,
    })`);
    const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 82 });
    writeFileSync(join(repo, 'screenshots', name), Buffer.from(data, 'base64'));
    console.log(`shot ${name} state ${state}`);
  }

  // Interactive check: title -> start -> charge -> cast -> wait, via real keys.
  await send('Page.navigate', { url: `http://127.0.0.1:${PORT}/?seed=42` });
  await sleep(600);
  const key = async (type, k, code) => send('Input.dispatchKeyEvent', {
    type, key: k, code, windowsVirtualKeyCode: code === 'Space' ? 32 : 0,
  });
  console.log('phase at title:', await evaluate('window.__gameState.phase'));
  await key('keyDown', ' ', 'Space');
  await sleep(120);
  await key('keyUp', ' ', 'Space');
  await sleep(200);
  console.log('phase after start:', await evaluate('window.__gameState.phase'));
  await key('keyDown', ' ', 'Space');
  await sleep(900);
  console.log('phase while charging:', await evaluate('window.__gameState.phase'),
    'charge', await evaluate('Math.round(window.__gameState.charge)'));
  await key('keyUp', ' ', 'Space');
  await sleep(1100);
  console.log('phase after cast:', await evaluate('window.__gameState.phase'),
    'zone', await evaluate('window.__gameState.zoneId'));
  await key('keyDown', 'b', 'KeyB');
  await key('keyUp', 'b', 'KeyB');
  await sleep(150);
  console.log('overlay after B:', await evaluate('window.__gameState.overlay'));
  await key('keyDown', 'b', 'KeyB');
  await key('keyUp', 'b', 'KeyB');
  await key('keyDown', 's', 'KeyS');
  await key('keyUp', 's', 'KeyS');
  await sleep(150);
  console.log('overlay after S:', await evaluate('window.__gameState.overlay'));

  console.log('console errors:', consoleErrors.length ? consoleErrors : 'none');
  if (consoleErrors.length) process.exitCode = 1;
} finally {
  try { ws?.close(); } catch { /* already closed */ }
  chrome.kill('SIGTERM');
  server.kill('SIGTERM');
}

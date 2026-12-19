// 헤드리스 Chrome 을 CDP 파이프(--remote-debugging-pipe)로 구동하는 최소 도우미.
// 포트를 열지 않고 Node 만으로 동작한다(의존성 없음). Chrome 경로는 CHROME 환경변수 또는 Playwright 캐시를 찾는다.
import {spawn} from 'node:child_process';
import {existsSync, mkdtempSync, readdirSync, rmSync, writeFileSync} from 'node:fs';
import {homedir, tmpdir} from 'node:os';
import {join} from 'node:path';

// Playwright 가 받아 둔 Chromium(헤드리스 셸)을 우선 쓰고, 없으면 설치된 Chrome 을 쓴다.
function latestPlaywright(kind, relative) {
  for (const root of [`${homedir()}/Library/Caches/ms-playwright`, `${homedir()}/.cache/ms-playwright`]) {
    try {
      const hit = readdirSync(root).filter(n => n.startsWith(kind)).sort().pop();
      if (hit && existsSync(join(root, hit, relative))) return join(root, hit, relative);
    } catch { /* 이 위치에는 없음 */ }
  }
  return null;
}
export function findChrome() {
  if (process.env.CHROME) return process.env.CHROME;
  const found = latestPlaywright('chromium_headless_shell-', 'chrome-headless-shell-mac-arm64/chrome-headless-shell')
    || latestPlaywright('chromium_headless_shell-', 'chrome-linux/headless_shell')
    || ['/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium'].find(existsSync);
  if (!found) throw new Error('Chrome 을 찾지 못했습니다. CHROME=/경로/chrome 으로 지정하세요.');
  return found;
}

export async function launch({width = 1440, height = 900, args = [], blockNetwork = true, allowHosts = []} = {}) {
  const chrome = findChrome();
  const profile = mkdtempSync(join(tmpdir(), 'vibe-chrome-'));
  const headlessShell = chrome.includes('headless');
  const child = spawn(chrome, [
    ...(headlessShell ? [] : ['--headless=new']),
    '--remote-debugging-pipe', '--no-sandbox', '--disable-gpu-sandbox', '--allow-file-access-from-files',
    '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--hide-scrollbars',
    ...(blockNetwork ? ['--host-resolver-rules=MAP * ~NOTFOUND' + allowHosts.map(host => ', EXCLUDE ' + host).join('')] : []),
    `--user-data-dir=${profile}`, `--window-size=${width},${height}`, 'about:blank', ...args,
  ], {stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe']});
  let stderr = '';
  child.stderr.on('data', d => { stderr += d; });
  const out = child.stdio[3], inp = child.stdio[4];            // 3: Chrome 이 읽음, 4: Chrome 이 씀
  let id = 0, buffer = '';
  const pending = new Map(), listeners = [];
  inp.on('data', chunk => {
    buffer += chunk.toString('utf8');
    let end;
    while ((end = buffer.indexOf('\0')) >= 0) {
      const raw = buffer.slice(0, end); buffer = buffer.slice(end + 1);
      if (!raw) continue;
      const msg = JSON.parse(raw);
      if (msg.id && pending.has(msg.id)) {
        const {resolve, reject} = pending.get(msg.id); pending.delete(msg.id);
        msg.error ? reject(new Error(msg.error.message)) : resolve(msg.result);
      } else listeners.forEach(fn => fn(msg));
    }
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const n = ++id; pending.set(n, {resolve, reject});
    out.write(JSON.stringify({id: n, method, params, ...(sessionId ? {sessionId} : {})}) + '\0');
  });
  const exited = new Promise(resolve => child.on('exit', resolve));
  // 정식 Chrome(새 headless)은 기존 창의 탭에 크기를 주면 거부한다("Target position can only be set for new windows", CI 실측) → 크기 없이 만들고 아래 Emulation 으로 맞춘다
  const {targetId} = await send('Target.createTarget', {url: 'about:blank', width, height}).catch(() => send('Target.createTarget', {url: 'about:blank'}));
  const {sessionId} = await send('Target.attachToTarget', {targetId, flatten: true});
  const cmd = (method, params) => send(method, params, sessionId);
  const logs = [];
  listeners.push(msg => {
    if (msg.sessionId !== sessionId) return;
    const p = msg.params;
    if (msg.method === 'Runtime.consoleAPICalled') logs.push(`[console.${p.type}] ${p.args.map(a => a.value ?? a.description ?? '').join(' ')}`);
    if (msg.method === 'Runtime.exceptionThrown') logs.push(`[exception] ${p.exceptionDetails.exception?.description || p.exceptionDetails.text}`);
    if (msg.method === 'Log.entryAdded') logs.push(`[log.${p.entry.level}] ${p.entry.text} ${p.entry.url || ''}`);
  });
  await Promise.all([cmd('Page.enable'), cmd('Runtime.enable'), cmd('Log.enable')]);
  await cmd('Emulation.setDeviceMetricsOverride', {width, height, deviceScaleFactor: 1, mobile: false});
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const page = {
    logs, sleep, send: cmd,
    async goto(url, wait = 1500) { await cmd('Page.navigate', {url}); await sleep(wait); },
    async eval(expression) {
      const r = await cmd('Runtime.evaluate', {expression, awaitPromise: true, returnByValue: true});
      if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
      return r.result.value;
    },
    async shot(file, clip) {
      const {data} = await cmd('Page.captureScreenshot', {format: 'png', ...(clip ? {clip: {...clip, scale: 1}} : {})});
      writeFileSync(file, Buffer.from(data, 'base64'));
    },
    async click(x, y) {
      for (const type of ['mouseMoved', 'mousePressed', 'mouseReleased']) await cmd('Input.dispatchMouseEvent', {type, x, y, button: 'left', buttons: type === 'mousePressed' ? 1 : 0, clickCount: 1});
    },
    async drag(x, y, dx, dy = 0, steps = 8) {
      await cmd('Input.dispatchMouseEvent', {type: 'mouseMoved', x, y});
      await cmd('Input.dispatchMouseEvent', {type: 'mousePressed', x, y, button: 'left', buttons: 1, clickCount: 1});
      for (let i = 1; i <= steps; i++) await cmd('Input.dispatchMouseEvent', {type: 'mouseMoved', x: x + dx * i / steps, y: y + dy * i / steps, button: 'left', buttons: 1});
      await cmd('Input.dispatchMouseEvent', {type: 'mouseReleased', x: x + dx, y: y + dy, button: 'left', buttons: 0, clickCount: 1});
    },
  };
  const close = async () => {
    try { await send('Browser.close'); } catch { /* 이미 종료 */ }
    child.kill(); await Promise.race([exited, sleep(2000)]);
    try { rmSync(profile, {recursive: true, force: true}); } catch { /* 임시 폴더 */ }
  };
  return {page, close, stderr: () => stderr};
}

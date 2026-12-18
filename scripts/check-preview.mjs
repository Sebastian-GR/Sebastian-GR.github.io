// Local browser review using the installed Edge browser; no npm dependencies.
// Serve the repository directly on 127.0.0.1:8765. No build is required.
import {spawn} from 'node:child_process';
import {mkdir, writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';

const out = resolve('tmp');
await mkdir(out, {recursive: true});
const edge = spawn('C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', [
  '--headless', '--disable-gpu', '--no-first-run', '--remote-debugging-port=0',
  '--run-all-compositor-stages-before-draw', '--disable-features=PaintHolding',
  `--user-data-dir=${resolve('tmp/edge-qa')}`, 'about:blank',
], {windowsHide: true});
try {
  const endpoint = await new Promise((resolve, reject) => {
    let log = '';
    const timer = setTimeout(() => reject(new Error('Edge did not start')), 20000);
    edge.stderr.on('data', chunk => {
      log += chunk;
      const match = log.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (match) {clearTimeout(timer); resolve(match[1]);}
    });
    edge.on('error', reject);
  });
  const ws = new WebSocket(endpoint);
  await new Promise((resolve, reject) => {ws.onopen = resolve; ws.onerror = reject;});
  let id = 0;
  const pending = new Map();
  ws.onmessage = event => {
    const message = JSON.parse(event.data);
    if (pending.has(message.id)) {
      const {resolve, reject} = pending.get(message.id);
      pending.delete(message.id);
      message.error ? reject(new Error(JSON.stringify(message.error))) : resolve(message.result);
    }
  };
  const call = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    pending.set(++id, {resolve, reject});
    ws.send(JSON.stringify({id, method, params, ...(sessionId ? {sessionId} : {})}));
  });
  const {targetId} = await call('Target.createTarget', {url: 'about:blank'});
  const {sessionId} = await call('Target.attachToTarget', {targetId, flatten: true});
  const command = (method, params) => call(method, params, sessionId);
  await command('Page.enable');
  const evaluate = async expression => {
    const result = await command('Runtime.evaluate', {expression, awaitPromise: true, returnByValue: true});
    if (result.exceptionDetails) throw new Error(JSON.stringify(result.exceptionDetails));
    return result.result.value;
  };
  const paint = () => evaluate('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))))');
  const navigate = async (url, expectedUrl = url) => {
    await evaluate('window.__qaPreviousDocument = true');
    await command('Page.navigate', {url});
    let loaded = false;
    for (let attempt = 0; attempt < 100; attempt++) {
      try {
        loaded = await evaluate(`location.href === ${JSON.stringify(expectedUrl)} && !window.__qaPreviousDocument && document.readyState === 'complete' && !!document.querySelector('main')`);
      } catch { /* A context being replaced during navigation is expected. */ }
      if (loaded) break;
      await delay(50);
    }
    if (!loaded) throw new Error(`Navigation failed: ${url}`);
    await evaluate("window.scrollTo({top:0,left:0,behavior:'instant'}); document.fonts.ready.then(() => true)");
    await paint();
  };
  const report = [];
  for (const width of [1440, 768, 390, 320]) {
    await command('Emulation.setDeviceMetricsOverride', {width, height: 1000, deviceScaleFactor: 1, mobile: false});
    await navigate('http://127.0.0.1:8765/');
    const checks = await evaluate(`(async () => {
      await document.fonts.ready;
      const image = document.querySelector('.portrait img'); await image.decode();
      const disclosureWorks = [...document.querySelectorAll('details')].every(details => {
        details.querySelector('summary').click();
        const works = details.open && document.documentElement.scrollWidth <= innerWidth;
        details.open = false; return works;
      });
      return {width: innerWidth, noOverflow: document.documentElement.scrollWidth <= innerWidth,
        portraitLoaded: image.naturalWidth > 0, disclosureWorks,
        oneH1: document.querySelectorAll('h1').length === 1,
        anchorsValid: [...document.querySelectorAll('nav a[href*="#"]')].every(a => document.querySelector(new URL(a.href).hash)),
        cvAvailable: (await fetch('/files/Sebastian_Gomez_Roca_CV.pdf')).ok,
        emailCorrect: document.querySelector('a[href="mailto:sebagr@bu.edu"]') !== null};
    })()`);
    report.push(checks);
    if (Object.values(checks).some(value => value === false)) throw new Error(JSON.stringify(checks));
    await paint();
    const viewport = await command('Page.captureScreenshot', {format: 'png'});
    await writeFile(resolve(out, `viewport-${width}.png`), Buffer.from(viewport.data, 'base64'));
    const shot = await command('Page.captureScreenshot', {format: 'png', captureBeyondViewport: true,
      clip: {x: 0, y: 0, width, height: await evaluate('document.documentElement.scrollHeight'), scale: 1}});
    await writeFile(resolve(out, `review-${width}.png`), Buffer.from(shot.data, 'base64'));
  }
  for (const [route, destination] of [['publications', '/#research'], ['teaching', '/#teaching'], ['cv', '/cv/'], ['about', '/'], ['resume', '/cv/'], ['talks', '/#presentations'], ['publication/AAEP_ALF', '/#research'], ['teaching/statistics-i', '/#teaching']]) {
    const response = await fetch(`http://127.0.0.1:8765/${route}/`);
    if (!response.ok) throw new Error(`${route}: ${response.status}`);
    await command('Emulation.setDeviceMetricsOverride', {width: 390, height: 1000, deviceScaleFactor: 1, mobile: false});
    await navigate(`http://127.0.0.1:8765/${route}/`, `http://127.0.0.1:8765${destination}`);
    const valid = await evaluate(`document.documentElement.scrollWidth <= innerWidth && document.title.includes('Sebastián Gómez Roca') && !document.body.innerText.includes('{{')`);
    if (!valid) throw new Error(`Layout failure: ${route}`);
    await paint();
    const shot = await command('Page.captureScreenshot', {format: 'png'});
    await writeFile(resolve(out, `route-${route.replaceAll('/', '-')}.png`), Buffer.from(shot.data, 'base64'));
  }
  await writeFile(resolve(out, 'browser-checks.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify(report, null, 2));
  await call('Browser.close');
  ws.close();
} finally {
  edge.kill();
}

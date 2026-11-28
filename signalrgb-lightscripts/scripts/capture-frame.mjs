import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, extname, join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

async function captureFrame([browserPath, htmlPath, pngPath, frameArg = '90', setupPath]) {
  const frames = Number(frameArg);
  if (!browserPath || !htmlPath || !pngPath || extname(htmlPath).toLowerCase() !== '.html' ||
      extname(pngPath).toLowerCase() !== '.png' || !Number.isInteger(frames) || frames < 1 || frames > 600) {
    throw new Error('Usage: node capture-frame.mjs <chrome-or-edge> <effect.html> <cover.png> [1-600 frames] [preview-setup.js]');
  }

  await readFile(htmlPath);
  const setup = setupPath ? await readFile(setupPath, 'utf8') : '';
  const tempDirectory = resolve(tmpdir());
  const profilePrefix = 'signalrgb-capture-';
  const profile = await mkdtemp(join(tempDirectory, profilePrefix));
  const browser = spawn(browserPath, [
    '--headless', '--disable-gpu', '--disable-background-networking', '--no-first-run',
    `--user-data-dir=${profile}`, '--remote-debugging-pipe', 'about:blank',
  ], { stdio: ['ignore', 'ignore', 'pipe', 'pipe', 'pipe'], windowsHide: true });
  const closed = new Promise((done) => browser.once('close', done));
  const requests = new Map();
  const exceptions = [];
  let nextId = 0;
  let buffer = '';
  let diagnostics = '';
  let sessionId;

  function failPending(error) {
    for (const request of requests.values()) request.reject(error);
    requests.clear();
  }

  browser.on('error', failPending);
  browser.stderr.setEncoding('utf8');
  browser.stderr.on('data', (chunk) => { diagnostics = (diagnostics + chunk).slice(-3000); });
  browser.on('close', () => failPending(new Error(
    `Browser disconnected before capture completed. ${diagnostics.trim()}`,
  )));
  browser.stdio[3].on('error', failPending);
  browser.stdio[4].on('error', failPending);
  browser.stdio[4].setEncoding('utf8');
  browser.stdio[4].on('data', (chunk) => {
    const messages = (buffer + chunk).split('\0');
    buffer = messages.pop();
    for (const raw of messages) {
      if (!raw) continue;
      const message = JSON.parse(raw);
      if (message.sessionId === sessionId && message.method === 'Runtime.exceptionThrown') {
        const detail = message.params.exceptionDetails;
        exceptions.push(detail.exception?.description ?? detail.text);
      }
      const request = requests.get(message.id);
      if (!request) continue;
      requests.delete(message.id);
      if (message.error) request.reject(new Error(message.error.message));
      else request.resolve(message.result);
    }
  });

  function send(method, params = {}, targetSession) {
    const id = ++nextId;
    return new Promise((resolve, reject) => {
      requests.set(id, { resolve, reject });
      browser.stdio[3].write(JSON.stringify({ id, method, params, sessionId: targetSession }) + '\0');
    });
  }

  const timeout = setTimeout(() => {
    failPending(new Error('Browser capture timed out.'));
    browser.kill();
  }, 30_000);

  try {
    await once(browser, 'spawn');
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    ({ sessionId } = await send('Target.attachToTarget', { targetId, flatten: true }));
    await send('Page.enable', {}, sessionId);
    await send('Runtime.enable', {}, sessionId);
    if (setup) await send('Page.addScriptToEvaluateOnNewDocument', { source: setup }, sessionId);
    const navigation = await send('Page.navigate', { url: pathToFileURL(resolve(htmlPath)).href }, sessionId);
    if (navigation.errorText) throw new Error(navigation.errorText);

    const { result, exceptionDetails } = await send('Runtime.evaluate', {
      awaitPromise: true,
      returnByValue: true,
      expression: `(async () => {
        if (document.readyState !== 'complete') {
          await new Promise(resolve => addEventListener('load', resolve, { once: true }));
        }
        for (let i = 0; i < ${frames}; i++) await new Promise(requestAnimationFrame);
        const canvas = document.querySelector('canvas#exCanvas') ?? document.querySelector('canvas');
        if (canvas?.width !== 320 || canvas?.height !== 200) throw new Error('Expected a 320×200 canvas.');
        return canvas.toDataURL('image/png');
      })()`,
    }, sessionId);
    if (exceptionDetails) exceptions.push(exceptionDetails.exception?.description ?? exceptionDetails.text);
    if (exceptions.length) throw new Error(exceptions.join('\n'));

    const prefix = 'data:image/png;base64,';
    if (!result.value?.startsWith(prefix)) throw new Error('Canvas did not yield a PNG.');
    await writeFile(pngPath, Buffer.from(result.value.slice(prefix.length), 'base64'));
    console.log(`Captured 320×200 canvas to ${resolve(pngPath)}`);
  } finally {
    clearTimeout(timeout);
    browser.kill();
    await closed;
    if (dirname(profile) === tempDirectory && basename(profile).startsWith(profilePrefix)) {
      await rm(profile, { recursive: true, force: true, maxRetries: 8, retryDelay: 200 });
    }
  }
}

captureFrame(process.argv.slice(2)).catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});

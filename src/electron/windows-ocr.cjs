'use strict';

const { spawn } = require('node:child_process');
const path = require('node:path');
const { createInterface } = require('node:readline');
const { cleanDetectedWord } = require('./ocr-utils.cjs');

function captionWords(lines, scaleX, scaleY) {
  const words = [];
  for (const [lineId, line] of lines.entries()) {
    for (const [tokenIndex, item] of line.entries()) {
      const text = cleanDetectedWord(item.text.replace(/([A-Za-z])[‐‑‒–—−](?=[A-Za-z])/g, '$1-'));
      if (!text || (text.length === 1 && text !== 'i' && text !== 'a')) continue;
      if (![item.x, item.y, item.width, item.height].every(Number.isFinite)
          || item.width <= 0 || item.height <= 0) continue;
      // Windows has no per-word confidence. Keep token gaps, including rejected
      // numbers, so the phrase matcher cannot join through a missing word.
      words.push({
        text, lineId: 'windows:' + lineId, tokenIndex, confidence: 0,
        x: item.x * scaleX, y: item.y * scaleY,
        width: item.width * scaleX, height: item.height * scaleY,
        breakAfter: /[.,;:!?][”"')\]]*$/.test(item.text),
      });
      if (words.length === 900) return words;
    }
  }
  return words;
}

class WindowsOcr {
  constructor({ packaged, resourcesPath, appPath }) {
    this.executablePath = path.join(packaged ? resourcesPath : appPath, 'native', 'CaptionOcr.exe');
    this.child = null;
    this.ready = null;
    this.pending = null;
  }

  readLine(timeout) {
    return new Promise(resolve => {
      const timer = setTimeout(() => this.stop(), timeout);
      this.pending = line => {
        clearTimeout(timer);
        this.pending = null;
        resolve(line);
      };
    });
  }

  prewarm() {
    if (this.ready) return this.ready;
    const child = spawn(this.executablePath, [], { windowsHide: true, stdio: ['pipe', 'pipe', 'ignore'] });
    this.child = child;
    const onFailure = () => {
      if (this.child === child) this.stop();
    };
    child.once('error', onFailure);
    child.once('exit', onFailure);
    child.stdin.on('error', onFailure);
    child.stdout.on('error', onFailure);
    const lines = createInterface({ input: child.stdout });
    lines.on('error', onFailure);
    lines.on('line', line => {
      if (this.child === child) this.pending?.(line);
    });
    this.ready = this.readLine(4500).then(line => line === 'READY');
    return this.ready;
  }

  async recognize(frame) {
    if (!await this.prewarm() || !this.child) return [];
    const { pixels, width, height } = frame.makePreview();
    const header = Buffer.allocUnsafe(8);
    header.writeInt32LE(width, 0);
    header.writeInt32LE(height, 4);
    const reply = this.readLine(2500);
    this.child.stdin.write(header);
    this.child.stdin.write(pixels);
    const line = await reply;
    if (!line) return [];
    return captionWords(JSON.parse(line), frame.width / width, frame.height / height);
  }

  stop() {
    const child = this.child;
    this.child = null;
    this.pending?.(null);
    if (child && child.exitCode === null) child.kill();
    // Avoid retrying a missing language pack on every keypress.
    this.ready = Promise.resolve(false);
  }

  close() {
    this.stop();
    this.ready = null;
  }
}

module.exports = { WindowsOcr, captionWords };

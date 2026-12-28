'use strict';

// A lookup target is an occurrence on this frame. A second "as" elsewhere
// is a separate target, while small changes in the same box are OCR jitter.
function sameWordRegion(a, b) {
  const width = Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x);
  const height = Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y);
  return width > 0 && height > 0 &&
    width * height >= 0.5 * Math.min(a.width * a.height, b.width * b.height);
}

// Called after phrase matching, so a new segmentation cannot revoke a button.
// Never mutate an earlier publication, including the one stored for a cache hit.
function appendWordBatch(shown, batch) {
  const next = shown.slice();
  const occurrences = new Map();
  function group(w) {
    const key = JSON.stringify([w.text, !!w.isPhrase, !!w.isSeparable, w.surfaceText || w.text]);
    if (!occurrences.has(key)) occurrences.set(key, []);
    return occurrences.get(key);
  }
  for (const word of shown) group(word).push(word);
  for (const word of batch) {
    const matches = group(word);
    if (matches.some(old => sameWordRegion(old, word))) continue;
    matches.push(word);
    // A different reading at the same location needs its own click target.
    // Keep the first box in place even after the user closes its definition.
    const alternate = !word.isPhrase && shown.some(old => !old.isPhrase && sameWordRegion(old, word));
    next.push(alternate ? { ...word, isAlternative: true } : word);
  }
  return next;
}

// The renderer can receive full snapshots or just additions. Existing nodes
// keep their position, focus and event handlers until the capture is cleared.
function appendWordButtons(layer, frame, batch, select) {
  const shown = Array.from(layer.children, button => button.ocrWord);
  const words = appendWordBatch(shown, batch);
  for (const word of words.slice(shown.length)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.ocrWord = word;
    button.className = 'word-box';
    button.dataset.word = word.text;
    button.title = word.surfaceText && word.surfaceText !== word.text
      ? word.surfaceText + ' → ' + word.text : word.text;
    button.setAttribute('aria-label', '查询 ' + button.title);
    if (word.isPhrase) {
      button.classList.add('phrase-box');
      button.textContent = '词组';
    } else if (word.isAlternative) {
      button.classList.add('alternative-box');
      button.textContent = word.text;
    }
    button.addEventListener('click', event => {
      event.stopPropagation();
      select(button, word);
    });
    layer.append(button);
  }
  if (words.length !== shown.length) positionWordButtons(layer, frame);
}

if (typeof module !== 'undefined') module.exports = { appendWordBatch };

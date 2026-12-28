'use strict';
function frameLayout(frameWidth, frameHeight, viewWidth, viewHeight) {
  // The capture covers one full monitor. Map its pixel axes back to the
  // monitor's DIP viewport; there is no displayed image to letterbox.
  return { scaleX: viewWidth / Math.max(1, frameWidth), scaleY: viewHeight / Math.max(1, frameHeight),
    left: 0, top: 0, width: viewWidth, height: viewHeight };
}

// Place new phrase and alternate-reading labels beside earlier labels. Only
// look backwards so adding a later batch never shifts an existing target.
function labelRect(x, y, width, bottom, placed, viewWidth, viewHeight) {
  const height = 20;
  const left = Math.max(0, Math.min(x, viewWidth - width));
  const above = y - height - 4;
  const below = bottom + 4;
  const slots = [];
  for (const top of [above, below, above - height - 4, below + height + 4]) {
    for (const l of [left, left + width + 4, left - width - 4]) slots.push([l, top]);
  }
  for (const [l, t] of slots) {
    if (l < 0 || t < 2 || l + width > viewWidth || t + height > viewHeight) continue;
    if (placed.some(r => r.label
      ? l < r.left + r.width && l + width > r.left && t < r.top + r.height && t + height > r.top
      : l <= r.left + r.width / 2 && l + width >= r.left + r.width / 2 &&
        t <= r.top + r.height / 2 && t + height >= r.top + r.height / 2)) continue;
    return { left: l, top: t, width, height, label: true };
  }
  return { left, top: Math.max(2, above), width, height, label: true };
}

function positionWordButtons(layer, frame) {
  const { scaleX, scaleY } = frameLayout(frame.captureWidth, frame.captureHeight, innerWidth, innerHeight);
  const placed = [];
  for (const button of layer.children) {
    const w = button.ocrWord;
    const x = w.x * scaleX, y = w.y * scaleY;
    const rect = w.isPhrase || w.isAlternative
      ? labelRect(x, y, w.isPhrase ? 42 : Math.min(148, Math.max(52, w.text.length * 8 + 14)),
        y + w.height * scaleY, placed, innerWidth, innerHeight)
      : { left: Math.max(0, x - 4), top: Math.max(2, y - 4),
        width: Math.max(16, w.width * scaleX + 8), height: Math.max(16, w.height * scaleY + 8) };
    placed.push(rect);
    for (const key of ['left', 'top', 'width', 'height']) button.style[key] = rect[key] + 'px';
  }
}

if (typeof module !== 'undefined') module.exports = { frameLayout, labelRect };

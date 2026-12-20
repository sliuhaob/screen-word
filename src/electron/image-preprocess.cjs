'use strict';

const GAME_CAPTION_THRESHOLD = 185;

// Tesseract reads binary Netpbm directly. Avoid compressing a full desktop
// to PNG on the UI thread, while preserving all three colour channels.
function originalPixels(image) {
  const { width, height } = image.getSize();
  const bitmap = image.toBitmap();
  if (bitmap.length !== width * height * 4) return image.toPNG();
  const header = 'P6\n' + width + ' ' + height + '\n255\n';
  const rgb = Buffer.allocUnsafe(header.length + width * height * 3);
  rgb.write(header, 'ascii');
  for (let i = 0, j = header.length; i < bitmap.length; i += 4, j += 3) {
    // NativeImage stores premultiplied BGRA. Keep PNG's alpha handling for
    // transparent image imports instead of treating them as opaque captures.
    if (bitmap[i + 3] !== 255) return image.toPNG();
    rgb[j] = bitmap[i + 2];
    rgb[j + 1] = bitmap[i + 1];
    rgb[j + 2] = bitmap[i];
  }
  return rgb;
}

function captionPixels(image, maxWidth, maxHeight, invert) {
  const original = image.getSize();
  const scale = Math.min(1, maxWidth / original.width, maxHeight / original.height);
  const width = Math.max(1, Math.round(original.width * scale));
  const height = Math.max(1, Math.round(original.height * scale));
  const small = scale < 1 ? image.resize({ width, height, quality: 'best' }) : image;
  const bitmap = small.toBitmap();
  if (bitmap.length !== width * height * 4) throw Error('屏幕图像尺寸不一致');
  const pixels = Buffer.allocUnsafe(width * height);
  for (let i = 0, j = 0; i < bitmap.length; i += 4, j++) {
    const luminance = (bitmap[i] * 29 + bitmap[i + 1] * 150 + bitmap[i + 2] * 77) >> 8;
    pixels[j] = (luminance > GAME_CAPTION_THRESHOLD) !== invert ? 255 : 0;
  }
  return { width, height, pixels };
}

function previewPixels(image) {
  return captionPixels(image, 1536, 960, true);
}

function supplementaryPixels(image) {
  const original = image.getSize();
  const { width, height, pixels } = captionPixels(image, 2200, 1400, false);
  const header = Buffer.from('P5\n' + width + ' ' + height + '\n255\n', 'ascii');
  return {
    buffer: Buffer.concat([header, pixels]), mode: 'bright-text',
    scaleX: original.width / width, scaleY: original.height / height,
  };
}

module.exports = { originalPixels, previewPixels, supplementaryPixels };

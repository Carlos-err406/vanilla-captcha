import assert from 'node:assert/strict';
import test from 'node:test';

process.env.DISABLE_SYSTEM_FONTS_LOAD = '1';
const { createCanvas, loadImage } = await import('@napi-rs/canvas');
const { generateImage } = await import('vanilla-captcha');

test('draws each character when the requested font is unavailable', async () => {
  const text = 'Az09';
  const cellWidth = 80;
  const image = await loadImage(await generateImage(text, {
    font: 'Unavailable Font For This Test',
    width: text.length * cellWidth,
    lineAmount: 0,
    backgroundColor: '#fff',
    fontColor: '#000'
  }));
  const ctx = createCanvas(image.width, image.height).getContext('2d');
  ctx.drawImage(image, 0, 0);
  for (let i = 0; i < text.length; i++) {
    const { data } = ctx.getImageData(i * cellWidth, 0, cellWidth, image.height);
    assert.ok(data.some((value, offset) => offset % 4 === 0 && value < 128),
      `Missing character at position ${i}`);
  }
});

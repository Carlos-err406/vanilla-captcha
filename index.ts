import { readFileSync } from 'node:fs';
import { createCanvas, GlobalFonts } from '@napi-rs/canvas';
import { type CaptchaOptions, type GeneratedCaptcha, generateCaptcha, getCharPosition, getImageGenerationOptions, getLinePosition } from './utils.js';

const fallbackFamily = 'Vanilla Captcha Fallback';
const fallbackFont = readFileSync(new URL('./fonts/open-sans-latin-wght-normal.woff2', import.meta.url));
if (!GlobalFonts.register(fallbackFont, fallbackFamily)) {
  throw new Error('Unable to register the bundled CAPTCHA font');
}

const generate = async (charAmount: number, captchaOptions?: Partial<CaptchaOptions>): Promise<GeneratedCaptcha> => {
  const answer = generateCaptcha(charAmount);
  const captcha = await generateImage(answer, captchaOptions)
  return { answer, captcha };
};

export const generateImage = async (captcha: string, options?: Partial<CaptchaOptions>): Promise<Buffer> => {
  const { width,
    height,
    fontSize,
    fontWeight,
    backgroundColor,
    fontColor,
    font,
    lineAmount,
    lineColor,
    lineWidth } = getImageGenerationOptions(options)

  const pixelWidth = Math.round(width);
  const pixelHeight = Math.round(height);
  // Preserve the previous renderer's 16,383² pixel limit before allocating a canvas.
  if (!(pixelWidth > 0 && pixelHeight > 0 && pixelWidth * pixelHeight <= 16_383 ** 2)) {
    throw new RangeError('Invalid CAPTCHA image dimensions');
  }
  const canvas = createCanvas(pixelWidth, pixelHeight);
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = backgroundColor === 'none' ? 'transparent' : backgroundColor;
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = fontColor === 'none' ? 'transparent' : fontColor;
  ctx.font = `${fontWeight} ${fontSize}px ${font}, "${fallbackFamily}"`;

  for (let index = 0; index < captcha.length; index++) {
    const character = captcha.charAt(index);
    const { x, y, angle } = getCharPosition({ height, width, index, captchaLenght: captcha.length })
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillText(character, 0, 0);
    ctx.restore();
  }

  ctx.strokeStyle = lineColor === 'none' ? 'transparent' : lineColor;
  ctx.lineWidth = lineWidth;
  for (let i = 0; i < lineAmount && lineWidth > 0; i++) {
    const { x1, y1, x2, y2 } = getLinePosition({ height, width });
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  return canvas.encode('png');
};


export default generate;

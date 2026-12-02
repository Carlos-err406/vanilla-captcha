![License](https://img.shields.io/github/license/carlos-err406/vanilla-captcha) ![Stars](https://img.shields.io/github/stars/carlos-err406/vanilla-captcha) ![Forks](https://img.shields.io/github/forks/carlos-err406/vanilla-captcha) ![Issues](https://img.shields.io/github/issues/carlos-err406/vanilla-captcha) ![Contributors](https://img.shields.io/github/contributors/carlos-err406/vanilla-captcha)

# Vanilla Captcha

Generate a CAPTCHA in Node.js or the browser. Both generators give you the challenge text (`answer`) and its image (`captcha`). [Try the demo](https://vanilla-captcha-demo.vercel.app/).

## Install

```sh
npm install vanilla-captcha
```

## Generate on the server

On Node.js 20.9 or newer, `generate(5)` creates a five-character challenge and returns its image as a PNG buffer. In your `GET /captcha` handler, save the answer in the visitor’s server-side session and send the image to the browser.

```js
import generate from "vanilla-captcha";

export async function getCaptcha(session) {
  const { answer, captcha } = await generate(5);
  session.captchaAnswer = answer;

  return new Response(captcha, {
    headers: { "Content-Type": "image/png", "Cache-Control": "no-store" }
  });
}
```

Point an image at that route to display the challenge.

```html
<img src="/captcha" alt="CAPTCHA challenge">
```

When the visitor submits their answer, compare it with the saved text. Set `caseSensitive` to `false` to accept either letter case.

```js
import { validate } from "vanilla-captcha/utils";

export function checkCaptcha(session, input) {
  const answer = session.captchaAnswer;
  delete session.captchaAnswer;
  return typeof answer === "string" && validate(input, answer, { caseSensitive: true });
}
```

### Use an encrypted cookie

You can also send the answer in an encrypted JWT (JWE). Signing a JWT alone leaves its contents readable.

1. On `GET /captcha`, encrypt the answer and a short expiry (`exp`) with a server-only key. Send the token in a `Secure`, `HttpOnly`, `SameSite=Lax` cookie on the PNG response.
2. On form submission, authenticate and decrypt the token, reject missing or expired challenges, and compare the submitted text with the decrypted answer using `validate`. Clear the cookie after the attempt.

A saved cookie can be reused until it expires. If each challenge must be single-use, include a unique challenge ID and atomically mark it as used on the server on the first attempt.

## Generate in the browser

For a client-side demo, `generateSync(5)` draws the challenge on an HTML canvas and returns a PNG data URL you can assign directly to an image.

```js
import { generateSync } from "vanilla-captcha/dom";

const { captcha } = generateSync(5);
const image = new Image();
image.alt = "CAPTCHA challenge";
image.src = captcha;
document.body.append(image);
```

## Customize the image

Both generators accept options as their second argument. If you already have the text, pass it to `generateImage` on the server or `generateImageSync` in the browser. They accept the same options as their respective generators and return just the image.

```js
import { generateImage } from "vanilla-captcha";

const png = await generateImage("K7m2Q", { width: 240, height: 80, lineAmount: 4 });
```

| Options | Defaults |
| --- | --- |
| `width`, `height` | 345 × 96 pixels |
| `backgroundColor`, `fontColor`, `lineColor` | `#FFFFFF`, `#777777`, `#777777` |
| `lineAmount`, `lineWidth` | 10 lines, 1 pixel wide |
| `font`, `fontSize`, `fontWeight` (server) | `"Arial"`, `30`, `600`. Bundled Open Sans provides a fallback. |
| `font` (browser) | `"Bold 30px Arial"` (CSS font shorthand) |

## Run the demo locally

Run these commands from the repository root with Node.js 22.

```sh
npm ci
npm run demo
```

[Demo workspace](./demo/) · [Original SvelteKit component](https://github.com/carlos-err406/captcha-sveltekit) · [MIT license](./LICENSE)

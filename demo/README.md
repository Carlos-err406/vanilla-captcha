# Vanilla Captcha demo

The browser and server examples use the library in the parent directory. From the repository root, run `npm ci` on Node.js 22, then `npm run demo`. To pick up library changes while the demo is running, rerun `npm run build` from the root.

Run `npm run check --workspace=demo` for Svelte diagnostics or `npm run build --workspace=demo` to generate the Vercel function. Both commands build the local library first.

For the [hosted demo](https://vanilla-captcha-demo.vercel.app/), connect the Vercel project to `Carlos-err406/vanilla-captcha` and use these project settings:

| Setting | Value |
| --- | --- |
| Root Directory | `demo` |
| Include source files outside the Root Directory | Enabled |
| Node.js Version | `22.x` |
| Install Command | `npm --prefix .. ci` |
| Build Command | `npm run build` |

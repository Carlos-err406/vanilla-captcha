import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { version } from '../package.json';

export default defineConfig({
	ssr: { external: ['vanilla-captcha'] },
	define: {
		__VANILLA_CAPTCHA_VERSION__: JSON.stringify(version)
	},
	plugins: [sveltekit()]
});

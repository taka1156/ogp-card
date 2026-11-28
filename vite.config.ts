import { cloudflare } from "@cloudflare/vite-plugin";
import { defineConfig } from "vite";

// Builds and serves the Worker (src/backend) via the Cloudflare Vite plugin.
// The ogp-card library is built separately by vite.config.lib.ts into public/lib,
// which this config serves as static assets.
export default defineConfig({
	plugins: [cloudflare()],
	build: {
		// Keep the pre-migration behavior: wrangler did not emit/upload Worker source maps.
		sourcemap: false,
	},
	server: {
		host: "0.0.0.0",
		port: 3000,
	},
});

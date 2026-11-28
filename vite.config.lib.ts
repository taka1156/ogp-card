import minifyHTML from "@lit-labs/rollup-plugin-minify-html-literals";
import { defineConfig } from "vite";

export default defineConfig({
	root: ".",
	// The output lives inside public/, so don't copy public/ into it.
	publicDir: false,
	build: {
		outDir: "./public/lib",
		emptyOutDir: true,
		minify: true,
		cssCodeSplit: false,
		lib: {
			entry: "src/components/OGPCard/index.ts",
			name: "OgpCard",
			fileName: (format) => `ogp-card.${format}.js`,
			formats: ["es", "umd"],
		},
		rolldownOptions: {
			output: {
				// Vite disables whitespace removal (codegen: false) for ES lib builds by default.
				// Re-enable it so the ES output is fully minified like the UMD output.
				minify: { compress: true, mangle: true, codegen: { removeWhitespace: true } },
			},
		},
	},
	plugins: [minifyHTML()],
});

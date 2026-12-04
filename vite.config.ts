import { defineConfig } from "vitest/config";
import solidPlugin from "@solidjs/vite-plugin";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
	base: "./",
	plugins: [
		solidPlugin(),
		VitePWA({
			registerType: "autoUpdate",
			includeAssets: ["favicon.svg"],
			manifest: {
				name: "RandPhyQuGeA",
				short_name: "RandPhyQuGeA",
				description: "An offline AP Physics 1 textbook, procedural question generator, examination environment, simulation suite, and experimental laboratory.",
				theme_color: "#263F59",
				background_color: "#F7F8FA",
				display: "standalone",
				start_url: "./",
				scope: "./",
				icons: [
					{ src: "icon-192.png", sizes: "192x192", type: "image/png" },
					{ src: "icon-512.png", sizes: "512x512", type: "image/png" },
					{ src: "icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" }
				]
			},
			workbox: {
				globPatterns: ["**/*.{js,css,html,svg,png,woff2,woff,ttf}"],
				maximumFileSizeToCacheInBytes: 8 * 1024 * 1024,
				navigateFallback: "index.html"
			},
			devOptions: { enabled: false }
		})
	],
	build: {
		target: "es2022",
		sourcemap: false
	},
	test: {
		environment: "jsdom",
		globals: true,
		setupFiles: ["tests/setup.ts"],
		exclude: ["tests/browser/**", "node_modules/**", "dist/**"]
	}
});

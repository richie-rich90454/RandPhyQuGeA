import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
	testDir: "./tests/browser",
	timeout: 60000,
	fullyParallel: false,
	workers: 1,
	reporter: [["list"]],
	use: {
		baseURL: "http://localhost:4173",
		trace: "retain-on-failure",
		screenshot: "only-on-failure"
	},
	projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
	webServer: {
		command: "pnpm preview --port 4173 --strictPort",
		url: "http://localhost:4173",
		reuseExistingServer: true,
		timeout: 120000
	}
});

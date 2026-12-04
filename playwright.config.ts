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
	projects: [
		{ name: "chromium", testIgnore: /mobile\.spec\.ts/, use: { ...devices["Desktop Chrome"] } },
		{ name: "firefox", testIgnore: /mobile|offline|performance/, use: { ...devices["Desktop Firefox"] } },
		{ name: "webkit", testIgnore: /mobile|offline|performance/, use: { ...devices["Desktop Safari"] } },
		{ name: "mobile-chrome", testMatch: /mobile\.spec\.ts/, use: { ...devices["Pixel 7"] } },
		{ name: "mobile-safari", testMatch: /mobile\.spec\.ts/, use: { ...devices["iPhone 13"] } }
	],
	webServer: {
		command: "pnpm preview --port 4173 --strictPort",
		url: "http://localhost:4173",
		reuseExistingServer: true,
		timeout: 120000
	}
});

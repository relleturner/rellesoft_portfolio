import { defineConfig, devices } from '@playwright/test';

// E2E_PORT lets parallel worktrees each run the suite against their own build: a shared port
// with reuseExistingServer would quietly test another checkout's server.
const PORT = Number(process.env.E2E_PORT ?? 4173);

export default defineConfig({
	testDir: 'e2e',
	testMatch: '**/*.e2e.ts',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 2 : 0,
	reporter: process.env.CI ? [['github'], ['html', { open: 'never' }]] : 'list',
	use: { baseURL: `http://localhost:${String(PORT)}`, trace: 'retain-on-failure' },
	projects: [
		{ name: 'chromium', use: { ...devices['Desktop Chrome'] } },
		{ name: 'mobile', use: { ...devices['Pixel 7'] } }
	],
	// Runs the real Workers runtime (workerd) against the production build.
	webServer: {
		command: `pnpm build && pnpm exec wrangler dev --port ${String(PORT)}`,
		port: PORT,
		reuseExistingServer: !process.env.CI,
		timeout: 180_000
	}
});

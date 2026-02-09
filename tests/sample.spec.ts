import { test, expect } from './hooks/testMetrics';

test.describe('Sample Quality Metrics Tests', () => {

    test('Passing Login Test', async ({ page }) => {
        // Simulate a successful login flow
        await page.goto('https://example.com');
        await expect(page).toHaveTitle(/Example Domain/);
        await page.waitForTimeout(500); // Simulate some action
    });

    test('Failing UI Test - Timeout', async ({ page }) => {
        // Simulate a UI timeout failure
        test.info().annotations.push({ type: 'category', description: 'UI Failure Simulation' });
        await page.goto('https://example.com');
        // Intentionally fail
        await expect(page.locator('#non-existent-button')).toBeVisible({ timeout: 1000 });
    });

    test('Failing API Test - 500 Error', async ({ }) => {
        // Simulate an API failure logic (manually throwing error to test classification)
        throw new Error('API Error: 500 Internal Server Error returned from /api/login');
    });

    test('Failing Assertion Test', async ({ }) => {
        expect(1 + 1).toBe(3);
    });

    // Simulated Flaky Test (Will pass on retry if configured, but here we just fail once for demo)
    test('Unstable Flaky Test', async ({ }) => {
        if (Math.random() > 0.5) {
            throw new Error('Random Environment Error: Connection reset');
        }
    });
});

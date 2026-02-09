import { test as base, expect } from '@playwright/test';
import { MetricsCollector } from '../../utils/MetricsCollector';
import * as fs from 'fs';
import * as path from 'path';

export const test = base.extend<{ saveMetrics: void }>({
    saveMetrics: [async ({ }, use, testInfo) => {
        // Before test
        const startTime = Date.now();

        await use();

        // After test
        const duration = Date.now() - startTime;
        const error = testInfo.error?.message;
        const status = testInfo.status;

        const metric = MetricsCollector.collect(
            testInfo.title,
            status as string,
            duration,
            error
        );

        // Write individual metric to a specific file (append mode)
        // This allows real-time metric gathering parallel to the main report
        const metricsDir = path.join(process.cwd(), 'reports');
        if (!fs.existsSync(metricsDir)) {
            fs.mkdirSync(metricsDir, { recursive: true });
        }

        const metricFile = path.join(metricsDir, 'test-metrics.jsonl');
        fs.appendFileSync(metricFile, JSON.stringify(metric) + '\n');

        // console.log(`[Metrics] ${testInfo.title}: ${status} (${duration}ms) - Cat: ${metric.failureCategory || 'N/A'}`);
    }, { auto: true }],
});

export { expect };

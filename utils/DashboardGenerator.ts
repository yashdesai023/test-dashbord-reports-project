
import * as fs from 'fs';
import * as path from 'path';

const TEMPLATE_PATH = path.join(__dirname, '../reports/dashboard-template.html');
const METRICS_PATH = path.join(__dirname, '../reports/test-metrics.jsonl');
const OUTPUT_PATH = path.join(__dirname, '../reports/dashboard.html');

interface TestMetric {
    test: string;
    status: string;
    duration: number;
    timestamp: string;
    failureCategory?: string | null;
    error?: string | null;
}

function generateDashboard() {
    console.log('Generating Dashboard...');

    if (!fs.existsSync(METRICS_PATH)) {
        console.error('No metrics file found at:', METRICS_PATH);
        return;
    }

    // Read and parse JSONL
    const fileContent = fs.readFileSync(METRICS_PATH, 'utf-8');
    const lines = fileContent.trim().split('\n');
    const metrics: TestMetric[] = lines.map(line => {
        try { return JSON.parse(line); } catch (e) { return null; }
    }).filter(m => m !== null);

    // Calculate Stats
    const totalTests = metrics.length;
    const passed = metrics.filter(m => m.status === 'passed').length;
    const failed = metrics.filter(m => m.status === 'failed' || m.status === 'timedOut').length; // Playwright uses 'timedOut' sometimes
    const skipped = metrics.filter(m => m.status === 'skipped').length;

    // Safety check for divide by zero
    const passRate = totalTests > 0 ? ((passed / totalTests) * 100).toFixed(1) : '0.0';
    const failureRate = totalTests > 0 ? ((failed / totalTests) * 100).toFixed(1) : '0.0';

    const totalDurationMs = metrics.reduce((sum, m) => sum + m.duration, 0);
    const totalDurationSec = (totalDurationMs / 1000).toFixed(2);
    const avgDuration = totalTests > 0 ? (totalDurationMs / totalTests).toFixed(0) : '0';

    // Failure Categorization
    const failureCategories: Record<string, number> = {};
    metrics.filter(m => m.status === 'failed' || m.status === 'timedOut').forEach(m => {
        const cat = m.failureCategory || 'Unknown';
        failureCategories[cat] = (failureCategories[cat] || 0) + 1;
    });

    // Slowest Tests
    const slowestTests = [...metrics].sort((a, b) => b.duration - a.duration).slice(0, 5);
    const slowestRows = slowestTests.map(t => `
        <tr>
            <td class="px-4 py-2 text-sm text-gray-700 truncate" title="${t.test}">${t.test}</td>
            <td class="px-4 py-2 text-right text-sm font-mono text-gray-700">${t.duration}ms</td>
        </tr>
    `).join('');

    // Detailed Table Rows
    const tableRows = metrics.map(t => {
        let statusClass = 'status-pass';
        if (t.status === 'failed' || t.status === 'timedOut') statusClass = 'status-fail';
        if (t.status === 'skipped') statusClass = 'status-skip';

        return `
        <tr>
            <td class="px-6 py-4 whitespace-nowrap"><span class="${statusClass}">${t.status}</span></td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${t.test}</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${t.duration}ms</td>
            <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-500">${t.failureCategory || '-'}</td>
            <td class="px-6 py-4 text-sm text-gray-500 truncate max-w-xs" title="${t.error || ''}">${t.error || '-'}</td>
        </tr>
        `;
    }).join('');

    // Failure Details
    const failureDetails = metrics
        .filter(m => m.status === 'failed' || m.status === 'timedOut')
        .map(m => `
            <div class="bg-red-50 p-3 rounded border border-red-100">
                <div class="font-medium text-red-800">${m.test}</div>
                <div class="text-sm text-red-600 mt-1">${m.error}</div>
                <div class="mt-2 inline-block px-2 py-0.5 bg-white border border-red-200 text-xs text-red-500 rounded">${m.failureCategory}</div>
            </div>
        `).join('');


    // Read Template
    let template = fs.readFileSync(TEMPLATE_PATH, 'utf-8');
    // Removed the manual cleanup of 'export const' since we fixed the file content.

    // Inject Data
    let html = template
        .replace('{{DATE}}', new Date().toLocaleString())
        .replace('{{BUILD_ID}}', '001') // Placeholder
        .replace('{{TOTAL_TESTS}}', totalTests.toString())
        .replace('{{PASS_RATE}}', passRate)
        .replace('{{PASSED_COUNT}}', passed.toString())
        .replace('{{FAILED_COUNT}}', failed.toString())
        .replace('{{FAILURE_RATE}}', failureRate)
        .replace('{{TOTAL_DURATION}}', totalDurationSec)
        .replace('{{AVG_DURATION}}', avgDuration)
        .replace('{{SLOWEST_TESTS_ROWS}}', slowestRows)
        .replace('{{TABLE_ROWS}}', tableRows)
        .replace('{{FAILURE_CHART_DATA}}', JSON.stringify(failureCategories))
        .replace('{{FAILURE_DETAILS}}', failureDetails);

    fs.writeFileSync(OUTPUT_PATH, html);
    console.log(`Dashboard generated successfully at: ${OUTPUT_PATH}`);
}

generateDashboard();

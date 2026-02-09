export type FailureCategory = 'UI' | 'API' | 'Environment' | 'Assertion' | 'Unknown';

export class MetricsCollector {
    static classifyError(errorMessage: string): FailureCategory {
        if (!errorMessage) return 'Unknown';
        const msg = errorMessage.toLowerCase();

        // UI Failures: Timeouts, visibility issues
        if (msg.includes('timeout') || msg.includes('visible') || msg.includes('attached') || msg.includes('selector')) {
            return 'UI';
        }

        // API Failures: Network errors, status codes
        if (msg.includes('500') || msg.includes('404') || msg.includes('400') || msg.includes('fetch') || msg.includes('network')) {
            return 'API';
        }

        // Environment Failures: Connection issues, DB
        if (msg.includes('connect') || msg.includes('database') || msg.includes('econnrefused') || msg.includes('enolock')) {
            return 'Environment';
        }

        // Assertion Failures: Expectation mismatches
        if (msg.includes('expect') || msg.includes('received') || msg.includes('diff')) {
            return 'Assertion';
        }

        return 'Unknown';
    }

    static collect(testTitle: string, status: string, duration: number, error?: string) {
        const data = {
            test: testTitle,
            status: status,
            duration: duration,
            timestamp: new Date().toISOString(),
            failureCategory: error ? this.classifyError(error) : null,
            error: error || null
        };

        // In a real scenario, this might push to a database or a time-series DB
        // For now, we return it to be logged or saved
        return data;
    }
}

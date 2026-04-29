"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const processor_1 = require("./processor");
(0, vitest_1.describe)('SieveEngine', () => {
    let engine;
    (0, vitest_1.beforeEach)(() => {
        engine = new processor_1.SieveEngine();
    });
    (0, vitest_1.it)('should start in IDLE state', () => {
        (0, vitest_1.expect)(engine.getState()).toBe('IDLE');
    });
    (0, vitest_1.it)('should transition to FAILURE_DETECTED when a failure occurs', () => {
        engine.ingest('Test failed: Auth race condition');
        (0, vitest_1.expect)(engine.getState()).toBe('FAILURE_DETECTED');
    });
    (0, vitest_1.it)('should transition to AWAITING_REFLECTION and return ARC_DETECTED when a pass follows a failure', () => {
        engine.ingest('Test failed');
        const signal = engine.ingest('Test passed');
        (0, vitest_1.expect)(signal).toBe('ARC_DETECTED');
        (0, vitest_1.expect)(engine.getState()).toBe('AWAITING_REFLECTION');
    });
    (0, vitest_1.it)('should not detect an arc if there was no failure', () => {
        engine.ingest('File modified: auth.ts');
        const signal = engine.ingest('Test passed');
        (0, vitest_1.expect)(signal).toBeNull();
        (0, vitest_1.expect)(engine.getState()).toBe('IDLE');
    });
    (0, vitest_1.it)('should reset to IDLE state', () => {
        engine.ingest('Test failed');
        engine.reset();
        (0, vitest_1.expect)(engine.getState()).toBe('IDLE');
    });
    (0, vitest_1.it)('should transition to FAILURE_DETECTED if a failure occurs while AWAITING_REFLECTION', () => {
        engine.ingest('Test failed');
        engine.ingest('Test passed');
        (0, vitest_1.expect)(engine.getState()).toBe('AWAITING_REFLECTION');
        engine.ingest('Another test failed');
        (0, vitest_1.expect)(engine.getState()).toBe('FAILURE_DETECTED');
    });
});

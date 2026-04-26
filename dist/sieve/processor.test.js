"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const processor_1 = require("./processor");
(0, vitest_1.describe)('SieveEngine', () => {
    (0, vitest_1.it)('should detect an arc when a failure is followed by a pass', () => {
        const engine = new processor_1.SieveEngine();
        engine.ingest('Test failed: Auth race condition');
        engine.ingest('File modified: auth.ts');
        const signal = engine.ingest('Test passed');
        (0, vitest_1.expect)(signal).toBe('ARC_DETECTED');
    });
    (0, vitest_1.it)('should not detect an arc if there was no failure', () => {
        const engine = new processor_1.SieveEngine();
        engine.ingest('File modified: auth.ts');
        const signal = engine.ingest('Test passed');
        (0, vitest_1.expect)(signal).toBeNull();
    });
});

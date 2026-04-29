"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SieveEngine = void 0;
class SieveEngine {
    state = 'IDLE';
    ingest(line) {
        const lowerLine = line.toLowerCase();
        if (lowerLine.includes('failed')) {
            this.state = 'FAILURE_DETECTED';
            return null;
        }
        if (this.state === 'FAILURE_DETECTED' && lowerLine.includes('passed')) {
            this.state = 'AWAITING_REFLECTION';
            return 'ARC_DETECTED';
        }
        return null;
    }
    getState() { return this.state; }
    reset() { this.state = 'IDLE'; }
}
exports.SieveEngine = SieveEngine;

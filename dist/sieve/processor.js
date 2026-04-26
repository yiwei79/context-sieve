"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.SieveEngine = void 0;
class SieveEngine {
    history = [];
    hasFailure = false;
    ingest(line) {
        this.history.push(line);
        const lowerLine = line.toLowerCase();
        if (lowerLine.includes('failed')) {
            this.hasFailure = true;
        }
        if (this.hasFailure && lowerLine.includes('passed')) {
            this.hasFailure = false;
            return 'ARC_DETECTED';
        }
        return null;
    }
}
exports.SieveEngine = SieveEngine;

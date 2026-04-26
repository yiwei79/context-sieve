"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const vitest_1 = require("vitest");
const ledger_1 = require("./ledger");
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
(0, vitest_1.describe)('Ledger', () => {
    const localPath = path_1.default.join(__dirname, '../../.sieve/memory.jsonl');
    (0, vitest_1.it)('should save a project-specific rule', () => {
        // Cleanup before test
        if (fs_1.default.existsSync(localPath))
            fs_1.default.unlinkSync(localPath);
        const ledger = new ledger_1.Ledger(localPath);
        const rule = { id: 'rule-1', content: 'Always use connectSafe', type: 'invariant' };
        ledger.saveLocal(rule);
        const content = fs_1.default.readFileSync(localPath, 'utf-8');
        (0, vitest_1.expect)(JSON.parse(content)).toEqual(rule);
    });
});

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
    (0, vitest_1.beforeEach)(() => {
        if (fs_1.default.existsSync(localPath))
            fs_1.default.unlinkSync(localPath);
    });
    (0, vitest_1.it)('should save a project-specific rule', () => {
        const ledger = new ledger_1.Ledger(localPath);
        const rule = { id: 'rule-1', content: 'Always use connectSafe', type: 'invariant' };
        ledger.saveLocal(rule);
        const content = fs_1.default.readFileSync(localPath, 'utf-8');
        (0, vitest_1.expect)(JSON.parse(content)).toEqual(rule);
    });
    (0, vitest_1.it)('should add an entry and return it', () => {
        const ledger = new ledger_1.Ledger(localPath);
        const entry = ledger.add({ rule: 'Test rule' });
        (0, vitest_1.expect)(entry.id).toBeDefined();
        (0, vitest_1.expect)(entry.rule).toBe('Test rule');
        (0, vitest_1.expect)(entry.status).toBe('pending');
        const all = ledger.getAll();
        (0, vitest_1.expect)(all.length).toBe(1);
        (0, vitest_1.expect)(all[0].id).toBe(entry.id);
    });
    (0, vitest_1.it)('should update an existing rule', () => {
        const ledger = new ledger_1.Ledger(localPath);
        const entry = ledger.add({ rule: 'Old rule' });
        ledger.updateRule(entry.id, 'New rule', 'approved');
        const all = ledger.getAll();
        (0, vitest_1.expect)(all[0].rule).toBe('New rule');
        (0, vitest_1.expect)(all[0].status).toBe('approved');
    });
});

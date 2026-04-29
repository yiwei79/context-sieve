"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Ledger = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
const os_1 = __importDefault(require("os"));
class Ledger {
    localPath;
    globalPath;
    constructor(localPath) {
        this.localPath = localPath;
        this.globalPath = path_1.default.join(os_1.default.homedir(), '.sieve', 'global.json');
        const localDir = path_1.default.dirname(path_1.default.resolve(process.cwd(), localPath));
        if (!fs_1.default.existsSync(localDir)) {
            fs_1.default.mkdirSync(localDir, { recursive: true });
        }
    }
    saveLocal(rule) {
        const absoluteLocalPath = path_1.default.resolve(process.cwd(), this.localPath);
        fs_1.default.appendFileSync(absoluteLocalPath, JSON.stringify(rule) + '\n');
    }
    add(partial) {
        const entry = {
            id: Math.random().toString(36).substring(2, 11),
            rule: partial.rule || '',
            status: partial.status || 'pending',
            created_at: new Date().toISOString(),
            metadata: partial.metadata || { source_arc: [], confidence: 1.0 },
        };
        this.saveLocal(entry);
        return entry;
    }
    updateRule(id, rule, status = 'approved') {
        const all = this.getAll();
        const updated = all.map((entry) => {
            if (entry.id === id) {
                return { ...entry, rule, status };
            }
            return entry;
        });
        const absoluteLocalPath = path_1.default.resolve(process.cwd(), this.localPath);
        fs_1.default.writeFileSync(absoluteLocalPath, updated.map((e) => JSON.stringify(e)).join('\n') + (updated.length > 0 ? '\n' : ''));
    }
    getAll() {
        const absoluteLocalPath = path_1.default.resolve(process.cwd(), this.localPath);
        if (!fs_1.default.existsSync(absoluteLocalPath)) {
            return [];
        }
        const content = fs_1.default.readFileSync(absoluteLocalPath, 'utf-8');
        return content
            .split('\n')
            .filter((line) => line.trim() !== '')
            .map((line) => {
            try {
                return JSON.parse(line);
            }
            catch (error) {
                return null;
            }
        })
            .filter((entry) => entry !== null);
    }
}
exports.Ledger = Ledger;

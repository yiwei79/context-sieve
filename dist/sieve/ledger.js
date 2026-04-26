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
}
exports.Ledger = Ledger;

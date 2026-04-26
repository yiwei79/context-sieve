"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Injector = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
class Injector {
    static inject(rules, targetFile = '.gemini_context') {
        const header = '### CONTEXT-SIEVE: ACTIVE PROJECT INVARIANTS\n';
        const content = header + rules.map(r => `- ${r}`).join('\n');
        const targetPath = path_1.default.resolve(process.cwd(), targetFile);
        fs_1.default.writeFileSync(targetPath, content);
    }
}
exports.Injector = Injector;

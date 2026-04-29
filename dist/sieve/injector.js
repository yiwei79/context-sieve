"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Injector = void 0;
const fs_1 = __importDefault(require("fs"));
const path_1 = __importDefault(require("path"));
class Injector {
    static reflectionPrompt = null;
    /**
     * @deprecated Use injectFromLedger instead
     */
    static inject(rules, targetFile = '.gemini_context') {
        const header = '### CONTEXT-SIEVE: ACTIVE PROJECT INVARIANTS\n';
        const content = header + rules.map(r => `- ${r}`).join('\n');
        const targetPath = path_1.default.resolve(process.cwd(), targetFile);
        fs_1.default.writeFileSync(targetPath, content);
    }
    static setReflectionPrompt(prompt) {
        this.reflectionPrompt = prompt;
    }
    static clearReflectionPrompt() {
        this.reflectionPrompt = null;
    }
    static injectFromLedger(entries, targetFile = '.gemini_context') {
        const approved = entries.filter((e) => e.status === 'approved');
        const pending = entries.filter((e) => e.status === 'pending');
        const sections = ['## 🧠 CONTEXT-SIEVE: PROJECT MEMORY'];
        if (approved.length > 0) {
            sections.push(`### 🛡️ Verified Invariants\n${approved.map((e) => `- ${e.rule}`).join('\n')}`);
        }
        if (pending.length > 0) {
            let pendingSection = `### 🧪 Proposed Lessons\n${pending.map((e) => `- ${e.rule}`).join('\n')}`;
            pendingSection += '\n\n> *Note: These are experimental insights. Verify them if used.*';
            sections.push(pendingSection);
        }
        if (this.reflectionPrompt) {
            sections.push(`### 💭 Reflection Prompt\n${this.reflectionPrompt}`);
        }
        const content = sections.join('\n\n') + '\n';
        const targetPath = path_1.default.resolve(process.cwd(), targetFile);
        fs_1.default.writeFileSync(targetPath, content);
    }
}
exports.Injector = Injector;

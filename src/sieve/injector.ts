import fs from 'fs';
import path from 'path';
import { LedgerEntry } from './ledger';

export class Injector {
  private static reflectionPrompt: string | null = null;

  /**
   * @deprecated Use injectFromLedger instead
   */
  static inject(rules: string[], targetFile = '.gemini_context') {
    const header = '### CONTEXT-SIEVE: ACTIVE PROJECT INVARIANTS\n';
    const content = header + rules.map(r => `- ${r}`).join('\n');
    
    const targetPath = path.resolve(process.cwd(), targetFile);
    fs.writeFileSync(targetPath, content);
  }

  static setReflectionPrompt(prompt: string) {
    this.reflectionPrompt = prompt;
  }

  static clearReflectionPrompt() {
    this.reflectionPrompt = null;
  }

  static injectFromLedger(entries: LedgerEntry[], targetFile = '.gemini_context') {
    const approved = entries.filter((e) => e.status === 'approved');
    const pending = entries.filter((e) => e.status === 'pending');

    const sections: string[] = ['## 🧠 CONTEXT-SIEVE: PROJECT MEMORY'];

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
    
    const targetPath = path.resolve(process.cwd(), targetFile);
    fs.writeFileSync(targetPath, content);
  }
}

import { LedgerEntry } from './ledger';
import { createDefaultConfig } from './config';
import {
  ContextTargetConfig,
  hydrateContextTargets,
} from './contextTarget';

type TargetArg = string | ContextTargetConfig | ContextTargetConfig[];

function normalizeTargets(target?: TargetArg): ContextTargetConfig[] {
  if (!target) {
    return createDefaultConfig().contextTargets;
  }

  if (typeof target === 'string') {
    return [
      {
        path: target,
        strategy: 'replace',
        legacy: target.includes('gemini'),
      },
    ];
  }

  return Array.isArray(target) ? target : [target];
}

export class Injector {
  private static reflectionPrompt: string | null = null;

  /**
   * @deprecated Use injectFromLedger instead
   */
  static inject(rules: string[], target?: TargetArg) {
    const header = '### CONTEXT-SIEVE: ACTIVE PROJECT INVARIANTS\n';
    const content = header + rules.map(r => `- ${r}`).join('\n');

    hydrateContextTargets(normalizeTargets(target), content);
  }

  static setReflectionPrompt(prompt: string) {
    this.reflectionPrompt = prompt;
  }

  static clearReflectionPrompt() {
    this.reflectionPrompt = null;
  }

  static injectFromLedger(entries: LedgerEntry[], target?: TargetArg) {
    hydrateContextTargets(normalizeTargets(target), this.renderFromLedger(entries));
  }

  static renderFromLedger(entries: LedgerEntry[]) {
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

    return sections.join('\n\n') + '\n';
  }
}

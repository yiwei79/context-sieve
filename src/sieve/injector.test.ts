import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import fs from 'fs';
import path from 'path';
import { Injector } from './injector';
import { LEDGER_SCHEMA_VERSION, LedgerEntry } from './ledger';

describe('Injector', () => {
  const testFile = '.test_gemini_context';

  beforeEach(() => {
    if (fs.existsSync(testFile)) {
      fs.unlinkSync(testFile);
    }
  });

  afterEach(() => {
    if (fs.existsSync(testFile)) {
      fs.unlinkSync(testFile);
    }
    Injector.clearReflectionPrompt();
  });

  it('should support ephemeral reflection prompts', () => {
    const entries: LedgerEntry[] = [
      {
        schema_version: LEDGER_SCHEMA_VERSION,
        id: '1',
        rule: 'Approved Rule',
        status: 'approved',
        created_at: new Date().toISOString(),
        metadata: { source_arc: [], confidence: 1.0 }
      }
    ];

    const prompt = 'What did we learn about the injector today?';
    Injector.setReflectionPrompt(prompt);
    Injector.injectFromLedger(entries, testFile);

    const content = fs.readFileSync(testFile, 'utf-8');
    expect(content).toContain('Approved Rule');
    expect(content).toContain('### 💭 Reflection Prompt');
    expect(content).toContain(prompt);
    
    // Reflection prompt should be at the bottom
    const lines = content.trim().split('\n');
    expect(lines[lines.length - 1]).toBe(prompt);
  });

  it('should clear reflection prompts', () => {
    const entries: LedgerEntry[] = [
      {
        schema_version: LEDGER_SCHEMA_VERSION,
        id: '1',
        rule: 'Approved Rule',
        status: 'approved',
        created_at: new Date().toISOString(),
        metadata: { source_arc: [], confidence: 1.0 }
      }
    ];

    Injector.setReflectionPrompt('Should be cleared');
    Injector.clearReflectionPrompt();
    Injector.injectFromLedger(entries, testFile);

    const content = fs.readFileSync(testFile, 'utf-8');
    expect(content).not.toContain('### 💭 Reflection Prompt');
    expect(content).not.toContain('Should be cleared');
  });
});

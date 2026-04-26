import { describe, it, expect } from 'vitest';
import { Ledger } from './ledger';
import fs from 'fs';
import path from 'path';

describe('Ledger', () => {
  const localPath = path.join(__dirname, '../../.sieve/memory.jsonl');
  
  it('should save a project-specific rule', () => {
    // Cleanup before test
    if (fs.existsSync(localPath)) fs.unlinkSync(localPath);
    
    const ledger = new Ledger(localPath);
    const rule = { id: 'rule-1', content: 'Always use connectSafe', type: 'invariant' };
    ledger.saveLocal(rule);
    
    const content = fs.readFileSync(localPath, 'utf-8');
    expect(JSON.parse(content)).toEqual(rule);
  });
});

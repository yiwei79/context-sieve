import { describe, it, expect, beforeEach } from 'vitest';
import { Ledger } from './ledger';
import fs from 'fs';
import path from 'path';

describe('Ledger', () => {
  const localPath = path.join(__dirname, '../../.sieve/memory.jsonl');
  
  beforeEach(() => {
    if (fs.existsSync(localPath)) fs.unlinkSync(localPath);
  });

  it('should save a project-specific rule', () => {
    const ledger = new Ledger(localPath);
    const rule = { id: 'rule-1', content: 'Always use connectSafe', type: 'invariant' };
    ledger.saveLocal(rule);
    
    const content = fs.readFileSync(localPath, 'utf-8');
    expect(JSON.parse(content)).toEqual(rule);
  });

  it('should add an entry and return it', () => {
    const ledger = new Ledger(localPath);
    const entry = ledger.add({ rule: 'Test rule' });
    expect(entry.id).toBeDefined();
    expect(entry.rule).toBe('Test rule');
    expect(entry.status).toBe('pending');
    
    const all = ledger.getAll();
    expect(all.length).toBe(1);
    expect(all[0].id).toBe(entry.id);
  });

  it('should update an existing rule', () => {
    const ledger = new Ledger(localPath);
    const entry = ledger.add({ rule: 'Old rule' });
    ledger.updateRule(entry.id, 'New rule', 'approved');
    
    const all = ledger.getAll();
    expect(all[0].rule).toBe('New rule');
    expect(all[0].status).toBe('approved');
  });
});

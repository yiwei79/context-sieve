import { afterEach, describe, expect, it } from 'vitest';
import { LEDGER_SCHEMA_VERSION, Ledger, LedgerEntry } from './ledger';
import fs from 'fs';
import os from 'os';
import path from 'path';

describe('Ledger', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  function createTempLedger() {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'context-sieve-ledger-'));
    tempDirs.push(cwd);
    const localPath = path.join(cwd, '.sieve/memory.jsonl');
    return { ledger: new Ledger(localPath), localPath };
  }

  function writeEntries(localPath: string, entries: unknown[]) {
    fs.mkdirSync(path.dirname(localPath), { recursive: true });
    fs.writeFileSync(localPath, entries.map((entry) => JSON.stringify(entry)).join('\n') + '\n');
  }

  function createEntry(id: string, overrides: Partial<LedgerEntry> = {}): LedgerEntry {
    return {
      schema_version: LEDGER_SCHEMA_VERSION,
      id,
      rule: 'Test rule',
      status: 'pending',
      created_at: '2026-05-01T00:00:00.000Z',
      metadata: { source_arc: [], confidence: 1.0 },
      ...overrides,
    };
  }

  it('should save a project-specific rule', () => {
    const { ledger, localPath } = createTempLedger();
    const rule = { id: 'rule-1', content: 'Always use connectSafe', type: 'invariant' };
    ledger.saveLocal(rule);
    
    const content = fs.readFileSync(localPath, 'utf-8');
    expect(JSON.parse(content)).toEqual(rule);
  });

  it('should add an entry and return it', () => {
    const { ledger } = createTempLedger();
    const entry = ledger.add({ rule: 'Test rule' });
    expect(entry.id).toBeDefined();
    expect(entry.schema_version).toBe(LEDGER_SCHEMA_VERSION);
    expect(entry.rule).toBe('Test rule');
    expect(entry.status).toBe('pending');
    
    const all = ledger.getAll();
    expect(all.length).toBe(1);
    expect(all[0].id).toBe(entry.id);
  });

  it('should update an existing rule', () => {
    const { ledger } = createTempLedger();
    const entry = ledger.add({ rule: 'Old rule' });
    ledger.updateRule(entry.id, 'New rule', 'approved');
    
    const all = ledger.getAll();
    expect(all[0].rule).toBe('New rule');
    expect(all[0].status).toBe('approved');
  });

  it('should tolerate legacy entries without schema_version', () => {
    const { ledger, localPath } = createTempLedger();
    const legacyEntry = createEntry('legacy-rule');
    delete (legacyEntry as Partial<LedgerEntry>).schema_version;
    writeEntries(localPath, [legacyEntry]);

    const all = ledger.getAll();

    expect(all).toHaveLength(1);
    expect(all[0].id).toBe('legacy-rule');
    expect(all[0].schema_version).toBe(LEDGER_SCHEMA_VERSION);
    expect(ledger.getDiagnostics()).toEqual([]);
  });

  it('should expose diagnostics for malformed ledger lines without throwing', () => {
    const { ledger, localPath } = createTempLedger();
    fs.mkdirSync(path.dirname(localPath), { recursive: true });
    fs.writeFileSync(localPath, [
      JSON.stringify(createEntry('valid-rule')),
      '{not-json',
      JSON.stringify({ id: 'missing-status', rule: 'Missing status', created_at: '2026-05-01T00:00:00.000Z' }),
      '',
    ].join('\n'));

    const all = ledger.getAll();
    const diagnostics = ledger.getDiagnostics();

    expect(all.map((entry) => entry.id)).toEqual(['valid-rule']);
    expect(diagnostics).toHaveLength(2);
    expect(diagnostics[0]).toMatchObject({ line: 2, message: 'Malformed JSON.' });
    expect(diagnostics[1]).toMatchObject({ line: 3, message: 'Ledger entry has an invalid status.' });
  });

  it('should preserve malformed lines when rewriting valid entries', () => {
    const { ledger, localPath } = createTempLedger();
    fs.mkdirSync(path.dirname(localPath), { recursive: true });
    fs.writeFileSync(localPath, [
      JSON.stringify(createEntry('valid-rule', { rule: 'Old rule' })),
      '{not-json',
      '',
    ].join('\n'));

    ledger.updateRule('valid-rule', 'New rule', 'approved');

    const content = fs.readFileSync(localPath, 'utf-8');
    const lines = content.trim().split('\n');
    expect(JSON.parse(lines[0])).toMatchObject({ id: 'valid-rule', rule: 'New rule', status: 'approved' });
    expect(lines[1]).toBe('{not-json');
    expect(ledger.getDiagnostics()).toHaveLength(1);
  });

  it('should throw when updating a missing id', () => {
    const { ledger } = createTempLedger();

    expect(() => ledger.updateRule('missing-id', 'New rule'))
      .toThrow('No ledger entry found for id "missing-id".');
  });

  it('should throw when updating a duplicated id', () => {
    const { ledger, localPath } = createTempLedger();
    writeEntries(localPath, [
      createEntry('duplicate-id', { rule: 'First' }),
      createEntry('duplicate-id', { rule: 'Second' }),
    ]);

    expect(() => ledger.updateRule('duplicate-id', 'New rule'))
      .toThrow('Ledger contains 2 entries for id "duplicate-id".');
    expect(ledger.getAll().map((entry) => entry.rule)).toEqual(['First', 'Second']);
  });
});

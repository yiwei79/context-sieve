import fs from 'fs';
import path from 'path';
import os from 'os';

export type LedgerStatus = 'pending' | 'approved' | 'rejected';

export interface LedgerEntry {
  id: string;
  rule: string;
  status: LedgerStatus;
  created_at: string;
  metadata: {
    source_arc: string[];
    confidence: number;
  };
}

export class Ledger {
  private globalPath: string;

  constructor(private localPath: string) {
    this.globalPath = path.join(os.homedir(), '.sieve', 'global.json');
    const localDir = path.dirname(path.resolve(process.cwd(), localPath));
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }
  }

  saveLocal(rule: any) {
    const absoluteLocalPath = path.resolve(process.cwd(), this.localPath);
    fs.appendFileSync(absoluteLocalPath, JSON.stringify(rule) + '\n');
  }

  private writeAll(entries: LedgerEntry[]) {
    const absoluteLocalPath = path.resolve(process.cwd(), this.localPath);
    fs.writeFileSync(
      absoluteLocalPath,
      entries.map((entry) => JSON.stringify(entry)).join('\n') + (entries.length > 0 ? '\n' : '')
    );
  }

  add(partial: Partial<LedgerEntry>): LedgerEntry {
    const entry: LedgerEntry = {
      id: Math.random().toString(36).substring(2, 11),
      rule: partial.rule || '',
      status: partial.status || 'pending',
      created_at: new Date().toISOString(),
      metadata: partial.metadata || { source_arc: [], confidence: 1.0 },
    };
    this.saveLocal(entry);
    return entry;
  }

  updateEntry(id: string, update: Partial<Pick<LedgerEntry, 'rule' | 'status'>>): LedgerEntry | undefined {
    const all = this.getAll();
    let updatedEntry: LedgerEntry | undefined;

    const updated = all.map((entry) => {
      if (entry.id === id) {
        updatedEntry = { ...entry, ...update };
        return updatedEntry;
      }

      return entry;
    });

    if (!updatedEntry) {
      return undefined;
    }

    this.writeAll(updated);
    return updatedEntry;
  }

  updateRule(id: string, rule: string, status: LedgerEntry['status'] = 'approved') {
    return this.updateEntry(id, { rule, status });
  }

  findById(id: string): LedgerEntry | undefined {
    return this.getAll().find((entry) => entry.id === id);
  }

  getByStatus(status: LedgerStatus): LedgerEntry[] {
    return this.getAll().filter((entry) => entry.status === status);
  }

  getAll(): LedgerEntry[] {
    const absoluteLocalPath = path.resolve(process.cwd(), this.localPath);
    if (!fs.existsSync(absoluteLocalPath)) {
      return [];
    }

    const content = fs.readFileSync(absoluteLocalPath, 'utf-8');
    return content
      .split('\n')
      .filter((line) => line.trim() !== '')
      .map((line) => {
        try {
          return JSON.parse(line) as LedgerEntry;
        } catch (error) {
          return null;
        }
      })
      .filter((entry): entry is LedgerEntry => entry !== null);
  }
}

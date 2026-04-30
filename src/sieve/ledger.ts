import fs from 'fs';
import path from 'path';
import os from 'os';

export const LEDGER_SCHEMA_VERSION = 1;
export type LedgerStatus = 'pending' | 'approved' | 'rejected';

export interface LedgerDiagnostic {
  line: number;
  message: string;
  content: string;
}

export interface LedgerEntry {
  schema_version: typeof LEDGER_SCHEMA_VERSION;
  id: string;
  rule: string;
  status: LedgerStatus;
  created_at: string;
  metadata: {
    source_arc: string[];
    confidence: number;
  };
}

interface LedgerRecord {
  raw: string;
  entry: LedgerEntry | null;
}

interface LedgerOptions {
  ensureDir?: boolean;
}

export class Ledger {
  private globalPath: string;
  private diagnostics: LedgerDiagnostic[] = [];

  constructor(private localPath: string, options: LedgerOptions = {}) {
    this.globalPath = path.join(os.homedir(), '.sieve', 'global.json');
    if (options.ensureDir ?? true) {
      this.ensureLocalDir();
    }
  }

  saveLocal(rule: any) {
    this.ensureLocalDir();
    const absoluteLocalPath = path.resolve(process.cwd(), this.localPath);
    fs.appendFileSync(absoluteLocalPath, JSON.stringify(rule) + '\n');
  }

  private writeLines(lines: string[]) {
    this.ensureLocalDir();
    const absoluteLocalPath = path.resolve(process.cwd(), this.localPath);
    const tempPath = path.join(
      path.dirname(absoluteLocalPath),
      `.${path.basename(absoluteLocalPath)}.${process.pid}.${Date.now()}.tmp`
    );
    const content = lines.join('\n') + (lines.length > 0 ? '\n' : '');

    try {
      fs.writeFileSync(tempPath, content);
      fs.renameSync(tempPath, absoluteLocalPath);
    } catch (error) {
      if (fs.existsSync(tempPath)) {
        fs.unlinkSync(tempPath);
      }
      throw error;
    }
  }

  add(partial: Partial<LedgerEntry>): LedgerEntry {
    const entry: LedgerEntry = {
      schema_version: LEDGER_SCHEMA_VERSION,
      id: Math.random().toString(36).substring(2, 11),
      rule: partial.rule || '',
      status: partial.status || 'pending',
      created_at: new Date().toISOString(),
      metadata: partial.metadata || { source_arc: [], confidence: 1.0 },
    };
    this.saveLocal(entry);
    return entry;
  }

  updateEntry(id: string, update: Partial<Pick<LedgerEntry, 'rule' | 'status'>>): LedgerEntry {
    const records = this.readRecords();
    let updatedEntry: LedgerEntry | undefined;
    let matchCount = 0;

    const updatedRecords = records.map((record) => {
      if (record.entry?.id === id) {
        matchCount += 1;
        updatedEntry = { ...record.entry, ...update };
        return { ...record, entry: updatedEntry };
      }

      return record;
    });

    if (matchCount === 0 || !updatedEntry) {
      throw new Error(`No ledger entry found for id "${id}".`);
    }

    if (matchCount > 1) {
      throw new Error(`Ledger contains ${matchCount} entries for id "${id}".`);
    }

    this.writeLines(updatedRecords.map((record) => record.entry ? JSON.stringify(record.entry) : record.raw));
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

  getDiagnostics(): LedgerDiagnostic[] {
    this.getAll();
    return [...this.diagnostics];
  }

  getAll(): LedgerEntry[] {
    return this.readRecords()
      .map((record) => record.entry)
      .filter((entry): entry is LedgerEntry => entry !== null);
  }

  private readRecords(): LedgerRecord[] {
    const absoluteLocalPath = path.resolve(process.cwd(), this.localPath);
    if (!fs.existsSync(absoluteLocalPath)) {
      this.diagnostics = [];
      return [];
    }

    this.diagnostics = [];
    const content = fs.readFileSync(absoluteLocalPath, 'utf-8');
    return content
      .split('\n')
      .map((line, index) => {
        if (line.trim() === '') {
          return null;
        }

        return {
          raw: line,
          entry: this.parseLine(line, index + 1),
        };
      })
      .filter((record): record is LedgerRecord => record !== null);
  }

  private parseLine(line: string, lineNumber: number): LedgerEntry | null {
    let raw: unknown;
    try {
      raw = JSON.parse(line);
    } catch {
      this.addDiagnostic(lineNumber, 'Malformed JSON.', line);
      return null;
    }

    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      this.addDiagnostic(lineNumber, 'Ledger line must be an object.', line);
      return null;
    }

    const entry = raw as Partial<LedgerEntry>;
    const schemaVersion = entry.schema_version ?? LEDGER_SCHEMA_VERSION;
    if (schemaVersion !== LEDGER_SCHEMA_VERSION) {
      this.addDiagnostic(lineNumber, `Unsupported schema version ${schemaVersion}.`, line);
      return null;
    }

    if (typeof entry.id !== 'string' || !entry.id) {
      this.addDiagnostic(lineNumber, 'Ledger entry is missing a string id.', line);
      return null;
    }

    if (typeof entry.rule !== 'string') {
      this.addDiagnostic(lineNumber, 'Ledger entry is missing a string rule.', line);
      return null;
    }

    if (!isLedgerStatus(entry.status)) {
      this.addDiagnostic(lineNumber, 'Ledger entry has an invalid status.', line);
      return null;
    }

    if (typeof entry.created_at !== 'string') {
      this.addDiagnostic(lineNumber, 'Ledger entry is missing a string created_at.', line);
      return null;
    }

    const metadata = entry.metadata && typeof entry.metadata === 'object'
      ? entry.metadata
      : { source_arc: [], confidence: 1.0 };

    return {
      schema_version: LEDGER_SCHEMA_VERSION,
      id: entry.id,
      rule: entry.rule,
      status: entry.status,
      created_at: entry.created_at,
      metadata: {
        source_arc: Array.isArray(metadata.source_arc) ? metadata.source_arc : [],
        confidence: typeof metadata.confidence === 'number' ? metadata.confidence : 1.0,
      },
    };
  }

  private addDiagnostic(line: number, message: string, content: string) {
    this.diagnostics.push({ line, message, content });
  }

  private ensureLocalDir() {
    const localDir = path.dirname(path.resolve(process.cwd(), this.localPath));
    if (!fs.existsSync(localDir)) {
      fs.mkdirSync(localDir, { recursive: true });
    }
  }
}

function isLedgerStatus(value: unknown): value is LedgerStatus {
  return value === 'pending' || value === 'approved' || value === 'rejected';
}

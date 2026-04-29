import fs from 'fs';
import path from 'path';
import os from 'os';

export interface LedgerEntry {
  id: string;
  rule: string;
  status: 'pending' | 'approved' | 'rejected';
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

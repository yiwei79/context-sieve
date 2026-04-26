import fs from 'fs';
import path from 'path';
import os from 'os';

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
}

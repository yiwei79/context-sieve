import fs from 'fs';
import path from 'path';

export class Injector {
  static inject(rules: string[], targetFile = '.gemini_context') {
    const header = '### CONTEXT-SIEVE: ACTIVE PROJECT INVARIANTS\n';
    const content = header + rules.map(r => `- ${r}`).join('\n');
    
    const targetPath = path.resolve(process.cwd(), targetFile);
    fs.writeFileSync(targetPath, content);
  }
}

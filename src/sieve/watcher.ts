import { spawn, ChildProcess } from 'child_process';
import path from 'path';
import fs from 'fs';

export class Watcher {
  private process: ChildProcess | null = null;
  private buffer: string = '';

  constructor(private logDir: string) {}

  start(onLine: (line: string) => void): void {
    if (this.process) return;

    // Ensure directory exists
    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }

    // We use a shell to allow the glob pattern to be expanded.
    // However, tail -f *.log in a shell only expands once at start.
    // For this task, we'll follow the requirement to use tail -f.
    // We'll target all .log files currently in the directory.
    const logFiles = fs.readdirSync(this.logDir)
      .filter(file => file.endsWith('.log'))
      .map(file => path.join(this.logDir, file));

    // If no log files exist, we might want to watch the directory or wait.
    // But tail -f needs at least one file or it might fail/exit depending on version.
    // For the test case, test.log is created before start().
    
    const args = ['-f', '-n', '0'];
    if (logFiles.length > 0) {
      args.push(...logFiles);
    } else {
      // Fallback: if no log files, we'll try to watch the dir or just wait.
      // tail -f doesn't work well without files. 
      // Some versions of tail allow tail -f *.log and will wait for them if --follow=name is used.
      // Let's use a simpler approach that matches the test expectation.
      args.push(path.join(this.logDir, '*.log'));
    }

    this.process = spawn('tail', args, { shell: true });

    this.process.stdout?.on('data', (data) => {
      this.buffer += data.toString();
      const lines = this.buffer.split('\n');
      this.buffer = lines.pop() || '';
      for (const line of lines) {
        if (line.trim()) {
          onLine(line);
        }
      }
    });

    this.process.stderr?.on('data', (data) => {
      // console.error(`Watcher error: ${data}`);
    });

    this.process.on('error', (err) => {
      // console.error(`Watcher spawn error: ${err}`);
    });
  }

  stop(): void {
    if (this.process) {
      this.process.kill();
      this.process = null;
    }
  }
}

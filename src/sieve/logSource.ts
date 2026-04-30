import { Watcher } from './watcher';

export interface LogSourceConfig {
  type: 'tail';
  path: string;
  legacy?: boolean;
}

export interface LogSource {
  description: string;
  start(onLine: (line: string) => void): void;
  stop(): void;
}

class TailLogSource implements LogSource {
  private watcher: Watcher;

  constructor(private config: LogSourceConfig) {
    this.watcher = new Watcher(config.path);
  }

  get description() {
    return this.config.path;
  }

  start(onLine: (line: string) => void) {
    this.watcher.start(onLine);
  }

  stop() {
    this.watcher.stop();
  }
}

export function createLogSource(config: LogSourceConfig): LogSource {
  return new TailLogSource(config);
}

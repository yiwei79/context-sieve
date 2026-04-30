import fs from 'fs';
import path from 'path';
import { StringDecoder } from 'string_decoder';
import chokidar, { FSWatcher } from 'chokidar';

interface WatchedFileState {
  offset: number;
  pendingText: string;
  decoder: StringDecoder;
}

export class Watcher {
  private watcher: FSWatcher | null = null;
  private files = new Map<string, WatchedFileState>();

  constructor(private logDir: string) {}

  start(onLine: (line: string) => void): void {
    if (this.watcher) return;

    if (!fs.existsSync(this.logDir)) {
      fs.mkdirSync(this.logDir, { recursive: true });
    }

    this.seedExistingFiles();

    this.watcher = chokidar.watch(path.join(this.logDir, '*.log'), {
      ignoreInitial: true,
    });

    this.watcher
      .on('add', (filePath) => this.trackFile(filePath, 0, onLine))
      .on('change', (filePath) => this.readNewContent(filePath, onLine))
      .on('unlink', (filePath) => this.files.delete(this.normalizePath(filePath)))
      .on('ready', () => this.syncCurrentFiles(onLine));
  }

  stop(): void {
    if (this.watcher) {
      void this.watcher.close();
      this.watcher = null;
    }

    this.files.clear();
  }

  private seedExistingFiles() {
    this.files.clear();

    for (const filePath of this.getLogFiles()) {
      const stats = this.statFile(filePath);
      if (stats) {
        this.files.set(filePath, this.createState(stats.size));
      }
    }
  }

  private syncCurrentFiles(onLine: (line: string) => void) {
    for (const filePath of this.getLogFiles()) {
      if (!this.files.has(filePath)) {
        this.trackFile(filePath, 0, onLine);
      } else {
        this.readNewContent(filePath, onLine);
      }
    }
  }

  private trackFile(filePath: string, offset: number, onLine: (line: string) => void) {
    const normalizedPath = this.normalizePath(filePath);
    if (!fs.existsSync(normalizedPath)) {
      return;
    }

    this.files.set(normalizedPath, this.createState(offset));
    this.readNewContent(normalizedPath, onLine);
  }

  private readNewContent(filePath: string, onLine: (line: string) => void) {
    const normalizedPath = this.normalizePath(filePath);
    if (!fs.existsSync(normalizedPath)) {
      this.files.delete(normalizedPath);
      return;
    }

    let state = this.files.get(normalizedPath);
    if (!state) {
      state = this.createState(0);
      this.files.set(normalizedPath, state);
    }

    const stats = this.statFile(normalizedPath);
    if (!stats) {
      return;
    }

    if (stats.size < state.offset) {
      state = this.createState(0);
      this.files.set(normalizedPath, state);
    }

    if (stats.size === state.offset) {
      return;
    }

    let chunk: Buffer;
    try {
      chunk = this.readChunk(normalizedPath, state.offset, stats.size);
    } catch {
      return;
    }

    state.offset = stats.size;
    this.emitCompleteLines(state, chunk, onLine);
  }

  private emitCompleteLines(state: WatchedFileState, chunk: Buffer, onLine: (line: string) => void) {
    const text = state.pendingText + state.decoder.write(chunk);
    const lines = text.split('\n');
    state.pendingText = lines.pop() ?? '';

    for (const line of lines) {
      onLine(line.endsWith('\r') ? line.slice(0, -1) : line);
    }
  }

  private readChunk(filePath: string, start: number, end: number) {
    const length = end - start;
    const chunk = Buffer.alloc(length);
    const fd = fs.openSync(filePath, 'r');

    try {
      fs.readSync(fd, chunk, 0, length, start);
      return chunk;
    } finally {
      fs.closeSync(fd);
    }
  }

  private getLogFiles() {
    if (!fs.existsSync(this.logDir)) {
      return [];
    }

    try {
      return fs.readdirSync(this.logDir)
        .filter((file) => file.endsWith('.log'))
        .map((file) => this.normalizePath(path.join(this.logDir, file)));
    } catch {
      return [];
    }
  }

  private statFile(filePath: string) {
    try {
      return fs.statSync(filePath);
    } catch {
      this.files.delete(filePath);
      return null;
    }
  }

  private createState(offset: number): WatchedFileState {
    return {
      offset,
      pendingText: '',
      decoder: new StringDecoder('utf8'),
    };
  }

  private normalizePath(filePath: string) {
    return path.resolve(filePath);
  }
}

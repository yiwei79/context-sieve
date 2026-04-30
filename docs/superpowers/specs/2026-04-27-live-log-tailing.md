# Design Specification: Context-Sieve Phase 1 - Live Log Tailing

**Date:** 2026-04-27
**Status:** Historical. The shell `tail -f` design has been superseded by the portable Node-native watcher added on 2026-05-01.
**Topic:** Implementing real-time log ingestion for the Context-Sieve daemon.

## 1. Goal
Transition the Context-Sieve from a mock simulation to a functional background daemon that ingests real-time logs from the `.gemini/logs/` directory using native macOS/Unix tools.

## 0. Reconciliation Note
The watcher exists and is tested. The `.gemini/logs/` path is now a legacy default and should be moved behind a provider-neutral log source adapter in Phase 4.

## 2. Architecture: The Watcher Component
A new `Watcher` class will be responsible for managing the log stream.

### 2.1 Technical Mechanism
- **Native Spawn:** The component will use `child_process.spawn` to execute the native `tail -f` command.
- **Path Selection:** It will target `.gemini/logs/*.log` files within the current working directory.
- **Stream Processing:** `stdout` from the `tail` process will be buffered and split into lines, which are then passed to a callback function.

### 2.2 Watcher Interface
```typescript
export class Watcher {
  /**
   * @param logDir The directory to watch for logs.
   */
  constructor(private logDir: string) {}

  /**
   * Starts the tail process.
   * @param onLine Callback executed for every new log line detected.
   */
  start(onLine: (line: string) => void): void;

  /**
   * Stops the tail process and cleans up resources.
   */
  stop(): void;
}
```

## 3. Integration & Main Loop
The `index.ts` entry point will be refactored to:
1.  Initialize the `SieveEngine` and `Ledger`.
2.  Instantiate and start the `Watcher` pointing to `./.gemini/logs`.
3.  Pipe each line from the `Watcher` into `SieveEngine.ingest()`.
4.  Trigger `Injector.inject()` whenever an `ARC_DETECTED` signal is received.

## 4. Resilience & Error Handling
- **Directory Discovery:** If the `.gemini/logs/` directory does not exist at startup, the Watcher will log a warning and wait/poll until it is created.
- **Process Cleanup:** The `Watcher` must ensure the spawned `tail` process is killed when the main Node process exits (using `process.on('exit', ...)`).

## 5. Success Criteria
- **Real-time Detection:** Manually appending a "Test failed" then "Test passed" line to a log file in `.gemini/logs/` results in an immediate `.gemini_context` update.
- **Low Overhead:** The daemon consumes minimal CPU/Memory while idling.
- **Automatic Multi-file Support:** The `tail -f *.log` command correctly picks up new log files added to the directory.

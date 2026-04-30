import chalk from 'chalk';
import { SieveEngine } from './processor';
import { Injector } from './injector';
import { Messenger } from './messenger';
import { Ledger } from './ledger';
import { createLogSource, LogSource, LogSourceConfig } from './logSource';
import { SieveConfig } from './config';

export interface DaemonHandle {
  stop(): void;
}

interface DaemonOptions {
  createLogSource?: (config: LogSourceConfig) => LogSource;
  now?: () => number;
  setInterval?: (callback: () => void, ms: number) => unknown;
  clearInterval?: (timer: unknown) => void;
}

const defaultSetInterval = (callback: () => void, ms: number) => setInterval(callback, ms);
const defaultClearInterval = (timer: unknown) => clearInterval(timer as ReturnType<typeof setInterval>);

export function startDaemon(config: SieveConfig, options: DaemonOptions = {}): DaemonHandle {
  console.log(chalk.blue('Context-Sieve Daemon Started...'));

  const engine = new SieveEngine();
  const ledger = new Ledger(config.ledgerPath);

  const refreshReflectionPrompt = (expiredIds: string[]) => {
    if (expiredIds.length === 0) {
      return;
    }

    const latestPendingId = messenger.getLatestPendingRequestId();
    if (latestPendingId) {
      Injector.setReflectionPrompt(messenger.getPrompt(latestPendingId));
    } else {
      Injector.clearReflectionPrompt();
      engine.reset();
    }

    Injector.injectFromLedger(ledger.getAll(), config.contextTargets);
    console.log(chalk.yellow(`✔ Expired ${expiredIds.length} stale reflection request(s).`));
  };

  const messenger = new Messenger((rule, id) => {
    console.log(chalk.green(`✔ RULE EXTRACTED [${id}]: ${rule}`));
    ledger.updateRule(id, rule, 'approved');
    Injector.clearReflectionPrompt();
    Injector.injectFromLedger(ledger.getAll(), config.contextTargets);
    engine.reset();
    console.log(chalk.yellow(`✔ Injected updated rules and cleared prompt.`));
  }, {
    now: options.now,
    reflectionTimeoutMs: config.reflectionTimeoutMs,
    onReflectionExpired: (id) => {
      ledger.updateRule(id, '[Reflection timed out]', 'rejected');
    },
  });

  const logSourceFactory = options.createLogSource ?? createLogSource;
  const logSources = config.logSources.map(logSourceFactory);

  for (const source of logSources) {
    console.log(chalk.gray(`Watching logs in: ${source.description}`));
  }

  const handleLine = (line: string) => {
    console.log(chalk.gray(`[LOG]: ${line}`));
    refreshReflectionPrompt(messenger.handleLine(line));

    const signal = engine.ingest(line);
    if (signal === 'ARC_DETECTED') {
      console.log(chalk.green('✔ SUCCESS-AFTER-FAILURE ARC DETECTED!'));
      const entry = ledger.add({ rule: '[Awaiting Reflection...]' });
      messenger.requestReflection(entry.id);
      Injector.setReflectionPrompt(messenger.getPrompt(entry.id));
      Injector.injectFromLedger(ledger.getAll(), config.contextTargets);
      console.log(chalk.yellow(`✔ Reflection requested [ID: ${entry.id}] and prompt injected.`));
    }
  };

  for (const source of logSources) {
    source.start(handleLine);
  }

  const scheduleInterval = options.setInterval ?? defaultSetInterval;
  const clearScheduledInterval = options.clearInterval ?? defaultClearInterval;
  const expiryTimer = scheduleInterval(() => {
    refreshReflectionPrompt(messenger.expireStaleRequests());
  }, Math.min(config.reflectionTimeoutMs, 30000));

  return {
    stop() {
      stopLogSources(logSources);
      clearScheduledInterval(expiryTimer);
    },
  };
}

export function stopLogSources(logSources: LogSource[]) {
  for (const source of logSources) {
    source.stop();
  }
}

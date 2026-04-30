import chalk from 'chalk';
import { SieveEngine } from './processor';
import { Injector } from './injector';
import { Messenger } from './messenger';
import { Ledger } from './ledger';
import { createLogSource, LogSource } from './logSource';
import { SieveConfig } from './config';

export interface DaemonHandle {
  stop(): void;
}

export function startDaemon(config: SieveConfig): DaemonHandle {
  console.log(chalk.blue('Context-Sieve Daemon Started...'));

  const engine = new SieveEngine();
  const ledger = new Ledger(config.ledgerPath);

  const messenger = new Messenger((rule, id) => {
    console.log(chalk.green(`✔ RULE EXTRACTED [${id}]: ${rule}`));
    ledger.updateRule(id, rule, 'approved');
    Injector.injectFromLedger(ledger.getAll(), config.contextTargets);
    Injector.clearReflectionPrompt();
    engine.reset();
    console.log(chalk.yellow(`✔ Injected updated rules and cleared prompt.`));
  });

  const logSources = config.logSources.map(createLogSource);

  for (const source of logSources) {
    console.log(chalk.gray(`Watching logs in: ${source.description}`));
  }

  const handleLine = (line: string) => {
    console.log(chalk.gray(`[LOG]: ${line}`));
    messenger.handleLine(line);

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

  return {
    stop() {
      stopLogSources(logSources);
    },
  };
}

export function stopLogSources(logSources: LogSource[]) {
  for (const source of logSources) {
    source.stop();
  }
}

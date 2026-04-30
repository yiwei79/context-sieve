#!/usr/bin/env node
import { SieveEngine } from './processor';
import { Injector } from './injector';
import { Messenger } from './messenger';
import { Ledger } from './ledger';
import { loadConfig } from './config';
import { createLogSource } from './logSource';
import chalk from 'chalk';

console.log(chalk.blue('Context-Sieve Daemon Started...'));

const config = loadConfig();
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
  
  // 1. Pass every line to messenger for rule extraction detection
  messenger.handleLine(line);

  // 2. Ingest line into engine for breakthrough detection
  const signal = engine.ingest(line);
  if (signal === 'ARC_DETECTED') {
    console.log(chalk.green('✔ SUCCESS-AFTER-FAILURE ARC DETECTED!'));
    
    // Add a pending entry to the ledger
    const entry = ledger.add({ rule: '[Awaiting Reflection...]' });
    
    // Request reflection via messenger
    messenger.requestReflection(entry.id);
    
    // Update ephemeral block with the prompt
    Injector.setReflectionPrompt(messenger.getPrompt(entry.id));
    Injector.injectFromLedger(ledger.getAll(), config.contextTargets);
    
    console.log(chalk.yellow(`✔ Reflection requested [ID: ${entry.id}] and prompt injected.`));
  }
};

for (const source of logSources) {
  source.start(handleLine);
}

// Ensure cleanup on exit
process.on('SIGINT', () => {
  console.log(chalk.blue('\nContext-Sieve Daemon Stopping...'));
  for (const source of logSources) {
    source.stop();
  }
  process.exit();
});

process.on('SIGTERM', () => {
  for (const source of logSources) {
    source.stop();
  }
  process.exit();
});

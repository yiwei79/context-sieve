#!/usr/bin/env node
import { SieveEngine } from './processor';
import { Injector } from './injector';
import { Watcher } from './watcher';
import { Messenger } from './messenger';
import { Ledger } from './ledger';
import chalk from 'chalk';
import path from 'path';

console.log(chalk.blue('Context-Sieve Daemon Started...'));

const engine = new SieveEngine();
const ledger = new Ledger('.sieve/memory.jsonl');

const messenger = new Messenger((rule, id) => {
  console.log(chalk.green(`✔ RULE EXTRACTED [${id}]: ${rule}`));
  ledger.updateRule(id, rule, 'approved');
  Injector.injectFromLedger(ledger.getAll());
  Injector.clearReflectionPrompt();
  engine.reset();
  console.log(chalk.yellow(`✔ Injected updated rules and cleared prompt.`));
});

// Use .gemini/logs in the current working directory
const logDir = path.resolve(process.cwd(), '.gemini/logs');
const watcher = new Watcher(logDir);

console.log(chalk.gray(`Watching logs in: ${logDir}`));

watcher.start((line) => {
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
    Injector.injectFromLedger(ledger.getAll());
    
    console.log(chalk.yellow(`✔ Reflection requested [ID: ${entry.id}] and prompt injected.`));
  }
});

// Ensure cleanup on exit
process.on('SIGINT', () => {
  console.log(chalk.blue('\nContext-Sieve Daemon Stopping...'));
  watcher.stop();
  process.exit();
});

process.on('SIGTERM', () => {
  watcher.stop();
  process.exit();
});

#!/usr/bin/env node
import { SieveEngine } from './processor';
import { Injector } from './injector';
import { Watcher } from './watcher';
import chalk from 'chalk';
import path from 'path';

console.log(chalk.blue('Context-Sieve Daemon Started...'));

const engine = new SieveEngine();
// Use .gemini/logs in the current working directory
const logDir = path.resolve(process.cwd(), '.gemini/logs');
const watcher = new Watcher(logDir);

console.log(chalk.gray(`Watching logs in: ${logDir}`));

watcher.start((line) => {
  console.log(chalk.gray(`[LOG]: ${line}`));
  const signal = engine.ingest(line);
  if (signal === 'ARC_DETECTED') {
    console.log(chalk.green('✔ SUCCESS-AFTER-FAILURE ARC DETECTED!'));
    // For now, we use a generic rule. Real extraction follows in Phase 2.
    const rule = 'Verified breakthrough detected in logs.';
    Injector.inject([rule], '.gemini_context');
    console.log(chalk.yellow(`✔ Injected new rule into .gemini_context`));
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

#!/usr/bin/env node
import { SieveEngine } from './processor';
import { Injector } from './injector';
import chalk from 'chalk';

console.log(chalk.blue('Context-Sieve Daemon Started...'));

const engine = new SieveEngine();

// Simulate a log stream for the demo
const mockLogStream = [
  '2026-04-26 10:00:01 INFO: Starting build...',
  '2026-04-26 10:00:05 ERROR: Test failed: Race condition in Auth session handler',
  '2026-04-26 10:05:20 INFO: File modified: src/auth/session.ts',
  '2026-04-26 10:05:45 INFO: Running tests...',
  '2026-04-26 10:05:50 INFO: Test passed'
];

mockLogStream.forEach(line => {
  console.log(chalk.gray(`[LOG]: ${line}`));
  const signal = engine.ingest(line);
  if (signal === 'ARC_DETECTED') {
    console.log(chalk.green('✔ SUCCESS-AFTER-FAILURE ARC DETECTED!'));
    const rule = 'Always use connectSafe() in Auth to prevent race conditions.';
    Injector.inject([rule], '.gemini_context');
    console.log(chalk.yellow(`✔ Injected new rule into .gemini_context`));
  }
});

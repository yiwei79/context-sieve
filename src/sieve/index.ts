#!/usr/bin/env node
import chalk from 'chalk';
import { runCli, stopActiveDaemon } from './cli';

runCli();

process.on('SIGINT', () => {
  console.log(chalk.blue('\nContext-Sieve Daemon Stopping...'));
  stopActiveDaemon();
  process.exit();
});

process.on('SIGTERM', () => {
  stopActiveDaemon();
  process.exit();
});

import { Command } from 'commander';
import chalk from 'chalk';
import {
  loadConfig,
  SieveConfig,
  SieveProfile,
  writeProfileConfig,
} from './config';
import { DaemonHandle, startDaemon as defaultStartDaemon } from './daemon';

interface CliDependencies {
  cwd?: string;
  output?: (message: string) => void;
  startDaemon?: (config: SieveConfig) => DaemonHandle | void;
}

const profiles: SieveProfile[] = ['default', 'legacy-gemini'];
let activeDaemon: DaemonHandle | void;

function parseProfile(value?: string): SieveProfile | undefined {
  if (!value) {
    return undefined;
  }

  if (profiles.includes(value as SieveProfile)) {
    return value as SieveProfile;
  }

  throw new Error(`Unknown profile "${value}". Use one of: ${profiles.join(', ')}`);
}

export function createCli(dependencies: CliDependencies = {}) {
  const cwd = dependencies.cwd ?? process.cwd();
  const output = dependencies.output ?? console.log;
  const startDaemon = dependencies.startDaemon ?? defaultStartDaemon;
  const program = new Command();

  program
    .name('context-sieve')
    .description('Capture agent breakthroughs and hydrate durable project context.')
    .option('--profile <profile>', 'Run once with a config profile: default or legacy-gemini')
    .action((options: { profile?: string }) => {
      const profile = parseProfile(options.profile);
      activeDaemon = startDaemon(loadConfig(cwd, { profile }));
    });

  program
    .command('init')
    .description('Write .sieve/config.json from a known profile.')
    .option('--profile <profile>', 'Profile to write: default or legacy-gemini', 'default')
    .action((options: { profile?: string }) => {
      const inheritedProfile = program.opts().profile;
      const selectedProfile = options.profile === 'default' && inheritedProfile
        ? inheritedProfile
        : options.profile;
      const profile = parseProfile(selectedProfile) ?? 'default';
      const result = writeProfileConfig(profile, cwd);
      output(chalk.green(`Wrote ${profile} config to ${result.configPath}`));
    });

  return program;
}

export function runCli(argv = process.argv) {
  createCli().parse(argv);
}

export function stopActiveDaemon() {
  activeDaemon?.stop();
  activeDaemon = undefined;
}

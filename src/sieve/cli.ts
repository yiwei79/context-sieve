import { Command } from 'commander';
import chalk from 'chalk';
import {
  loadConfig,
  SieveConfig,
  SieveProfile,
  writeProfileConfig,
} from './config';
import { DaemonHandle, startDaemon as defaultStartDaemon } from './daemon';
import { Injector } from './injector';
import { Ledger, LedgerDiagnostic, LedgerEntry } from './ledger';
import { collectStatus, formatStatus } from './status';

interface CliDependencies {
  cwd?: string;
  output?: (message: string) => void;
  setExitCode?: (code: number) => void;
  startDaemon?: (config: SieveConfig) => DaemonHandle | void;
}

const profiles: SieveProfile[] = ['default', 'legacy-gemini'];
let activeDaemon: DaemonHandle | void;

function renderPendingEntries(entries: LedgerEntry[]) {
  const pending = entries.filter((entry) => entry.status === 'pending');

  if (pending.length === 0) {
    return 'No pending rules.';
  }

  return [
    'Pending rules:',
    ...pending.map((entry) => `${entry.id}  ${entry.rule}`),
  ].join('\n');
}

function renderLedgerDiagnostics(diagnostics: LedgerDiagnostic[]) {
  if (diagnostics.length === 0) {
    return undefined;
  }

  return [
    'Ledger diagnostics:',
    ...diagnostics.map((diagnostic) => `line ${diagnostic.line}: ${diagnostic.message}`),
  ].join('\n');
}

function requirePendingEntry(ledger: Ledger, id: string) {
  const entry = ledger.findById(id);

  if (!entry) {
    throw new Error(`No ledger entry found for id "${id}".`);
  }

  if (entry.status !== 'pending') {
    throw new Error(`Entry "${id}" is ${entry.status}; only pending entries can be reviewed.`);
  }

  return entry;
}

function rehydrateContext(config: SieveConfig, ledger: Ledger) {
  Injector.clearReflectionPrompt();
  Injector.injectFromLedger(ledger.getAll(), config.contextTargets);
}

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
  const setExitCode = dependencies.setExitCode ?? ((code) => { process.exitCode = code; });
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

  program
    .command('status')
    .description('Report config, ledger, log source, and context target health.')
    .action(() => {
      const profile = parseProfile(program.opts().profile);
      const report = collectStatus(cwd, { profile });
      output(formatStatus(report));
      if (report.summary.errors > 0) {
        setExitCode(1);
      }
    });

  const loadCliConfig = () => {
    const profile = parseProfile(program.opts().profile);
    return loadConfig(cwd, { profile });
  };

  const withReviewLedger = () => {
    const config = loadCliConfig();
    const ledger = new Ledger(config.ledgerPath);

    return { config, ledger };
  };

  const listPending = () => {
    const { ledger } = withReviewLedger();
    const entries = ledger.getAll();
    const diagnostics = renderLedgerDiagnostics(ledger.getDiagnostics());
    if (diagnostics) {
      output(chalk.yellow(diagnostics));
    }
    output(renderPendingEntries(entries));
  };

  const review = program
    .command('review')
    .description('List and curate pending Context-Sieve rules.')
    .action(listPending);

  review
    .command('list')
    .description('List pending rules awaiting review.')
    .action(listPending);

  review
    .command('approve')
    .description('Approve a pending rule and rehydrate context.')
    .argument('<id>', 'Pending ledger entry id')
    .action((id: string) => {
      const { config, ledger } = withReviewLedger();
      requirePendingEntry(ledger, id);
      const entry = ledger.updateEntry(id, { status: 'approved' });
      rehydrateContext(config, ledger);
      output(chalk.green(`Approved ${entry.id}`));
    });

  review
    .command('reject')
    .description('Reject a pending rule and rehydrate context.')
    .argument('<id>', 'Pending ledger entry id')
    .action((id: string) => {
      const { config, ledger } = withReviewLedger();
      requirePendingEntry(ledger, id);
      const entry = ledger.updateEntry(id, { status: 'rejected' });
      rehydrateContext(config, ledger);
      output(chalk.yellow(`Rejected ${entry.id}`));
    });

  review
    .command('edit')
    .description('Edit a pending rule without approving it.')
    .argument('<id>', 'Pending ledger entry id')
    .argument('<rule...>', 'Replacement rule text')
    .action((id: string, ruleParts: string[]) => {
      const rule = ruleParts.join(' ').trim();
      if (!rule) {
        throw new Error('Replacement rule must not be empty.');
      }

      const { config, ledger } = withReviewLedger();
      requirePendingEntry(ledger, id);
      const entry = ledger.updateEntry(id, { rule });
      rehydrateContext(config, ledger);
      output(chalk.green(`Updated ${entry.id}`));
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

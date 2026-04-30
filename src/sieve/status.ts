import fs from 'fs';
import path from 'path';
import { loadConfig, SieveProfile } from './config';
import { Ledger, LedgerStatus } from './ledger';

export type HealthLevel = 'ok' | 'warn' | 'error';

export interface HealthItem {
  level: HealthLevel;
  label: string;
  message: string;
}

export interface StatusReport {
  cwd: string;
  configPath: string;
  profileOverride?: SieveProfile;
  items: HealthItem[];
  summary: {
    ok: number;
    warnings: number;
    errors: number;
  };
}

export interface CollectStatusOptions {
  profile?: SieveProfile;
}

function countByStatus(entries: Array<{ status: LedgerStatus }>) {
  return entries.reduce<Record<LedgerStatus, number>>((counts, entry) => {
    counts[entry.status] += 1;
    return counts;
  }, { pending: 0, approved: 0, rejected: 0 });
}

function getLogFileCount(sourcePath: string): number | undefined | null {
  try {
    if (!fs.existsSync(sourcePath)) {
      return undefined;
    }

    if (!fs.statSync(sourcePath).isDirectory()) {
      return null;
    }

    return fs.readdirSync(sourcePath).filter((file) => file.endsWith('.log')).length;
  } catch {
    return undefined;
  }
}

function canWritePath(targetPath: string) {
  const existingPath = fs.existsSync(targetPath)
    ? targetPath
    : nearestExistingParent(path.dirname(targetPath));

  if (!existingPath) {
    return false;
  }

  try {
    fs.accessSync(existingPath, fs.constants.W_OK);
    return true;
  } catch {
    return false;
  }
}

function nearestExistingParent(startPath: string): string | undefined {
  let current = path.resolve(startPath);

  while (!fs.existsSync(current)) {
    const next = path.dirname(current);
    if (next === current) {
      return undefined;
    }
    current = next;
  }

  return current;
}

function summarize(items: HealthItem[]): StatusReport['summary'] {
  return items.reduce((summary, item) => {
    if (item.level === 'error') {
      summary.errors += 1;
    } else if (item.level === 'warn') {
      summary.warnings += 1;
    } else {
      summary.ok += 1;
    }
    return summary;
  }, { ok: 0, warnings: 0, errors: 0 });
}

export function collectStatus(cwd = process.cwd(), options: CollectStatusOptions = {}): StatusReport {
  const configPath = path.join(cwd, '.sieve/config.json');
  const items: HealthItem[] = [];

  try {
    const config = loadConfig(cwd, { profile: options.profile });
    const configExists = fs.existsSync(configPath);

    items.push({
      level: 'ok',
      label: 'Config',
      message: options.profile
        ? `Using ${options.profile} profile override.`
        : configExists
          ? `Loaded ${configPath}.`
          : 'Using provider-neutral defaults; no .sieve/config.json found.',
    });

    for (const source of config.logSources) {
      const logFileCount = getLogFileCount(source.path);
      items.push({
        level: logFileCount === null ? 'error' : logFileCount === undefined ? 'warn' : 'ok',
        label: 'Log Source',
        message: logFileCount === null
          ? `${source.path} exists but is not a directory.`
          : logFileCount === undefined
            ? `${source.path} does not exist yet.`
            : `${source.path} exists with ${logFileCount} .log file(s).`,
      });
    }

    const ledger = new Ledger(config.ledgerPath, { ensureDir: false });
    const entries = ledger.getAll();
    const diagnostics = ledger.getDiagnostics();
    const counts = countByStatus(entries);
    items.push({
      level: diagnostics.length > 0 ? 'warn' : 'ok',
      label: 'Ledger',
      message: `${config.ledgerPath}: ${entries.length} entr${entries.length === 1 ? 'y' : 'ies'} `
        + `(${counts.pending} pending, ${counts.approved} approved, ${counts.rejected} rejected), `
        + `${diagnostics.length} diagnostic(s).`,
    });

    for (const target of config.contextTargets) {
      const exists = fs.existsSync(target.path);
      const writable = canWritePath(target.path);
      items.push({
        level: writable ? 'ok' : 'error',
        label: 'Context Target',
        message: `${target.path} ${exists ? 'exists' : 'will be created'} `
          + `with ${target.strategy ?? 'replace'} strategy${writable ? '.' : ', but is not writable.'}`,
      });
    }
  } catch (error) {
    items.push({
      level: 'error',
      label: 'Config',
      message: error instanceof Error ? error.message : String(error),
    });
  }

  return {
    cwd,
    configPath,
    profileOverride: options.profile,
    items,
    summary: summarize(items),
  };
}

export function formatStatus(report: StatusReport) {
  const lines = [
    'Context-Sieve Status',
    `Workspace: ${report.cwd}`,
    `Summary: ${report.summary.ok} ok, ${report.summary.warnings} warning(s), ${report.summary.errors} error(s)`,
  ];

  for (const item of report.items) {
    lines.push(`${item.level.toUpperCase()}  ${item.label}: ${item.message}`);
  }

  return lines.join('\n');
}

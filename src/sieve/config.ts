import fs from 'fs';
import path from 'path';
import type { ContextTargetConfig } from './contextTarget';
import type { LogSourceConfig } from './logSource';

export type SieveMode = 'auto' | 'strict';

export interface SieveConfig {
  mode: SieveMode;
  ledgerPath: string;
  logSources: LogSourceConfig[];
  contextTargets: ContextTargetConfig[];
}

interface RawSieveConfig {
  mode?: SieveMode;
  ledgerPath?: string;
  logSources?: Array<Partial<LogSourceConfig> & { path: string }>;
  contextTargets?: Array<Partial<ContextTargetConfig> & { path: string }>;
}

function resolveFromCwd(cwd: string, value: string) {
  return path.isAbsolute(value) ? value : path.join(cwd, value);
}

function normalizeConfig(raw: RawSieveConfig, cwd: string): SieveConfig {
  const defaults = createDefaultConfig(cwd);

  return {
    mode: raw.mode ?? defaults.mode,
    ledgerPath: raw.ledgerPath ? resolveFromCwd(cwd, raw.ledgerPath) : defaults.ledgerPath,
    logSources: (raw.logSources ?? defaults.logSources).map((source) => ({
      type: source.type ?? 'tail',
      path: resolveFromCwd(cwd, source.path),
      legacy: source.legacy ?? false,
    })),
    contextTargets: (raw.contextTargets ?? defaults.contextTargets).map((target) => ({
      path: resolveFromCwd(cwd, target.path),
      strategy: target.strategy ?? 'replace',
      legacy: target.legacy ?? false,
    })),
  };
}

export function createDefaultConfig(cwd = process.cwd()): SieveConfig {
  return {
    mode: 'auto',
    ledgerPath: path.join(cwd, '.sieve/memory.jsonl'),
    logSources: [
      {
        type: 'tail',
        path: path.join(cwd, '.sieve/logs'),
        legacy: false,
      },
    ],
    contextTargets: [
      {
        path: path.join(cwd, '.sieve/context.md'),
        strategy: 'replace',
        legacy: false,
      },
    ],
  };
}

export function createLegacyGeminiConfig(cwd = process.cwd()): SieveConfig {
  return {
    mode: 'auto',
    ledgerPath: path.join(cwd, '.sieve/memory.jsonl'),
    logSources: [
      {
        type: 'tail',
        path: path.join(cwd, '.gemini/logs'),
        legacy: true,
      },
    ],
    contextTargets: [
      {
        path: path.join(cwd, '.gemini_context'),
        strategy: 'replace',
        legacy: true,
      },
    ],
  };
}

export function loadConfig(cwd = process.cwd()): SieveConfig {
  const configPath = path.join(cwd, '.sieve/config.json');
  if (!fs.existsSync(configPath)) {
    return createDefaultConfig(cwd);
  }

  const raw = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as RawSieveConfig;
  return normalizeConfig(raw, cwd);
}

import fs from 'fs';
import path from 'path';
import type { ContextTargetConfig } from './contextTarget';
import type { LogSourceConfig } from './logSource';

export type SieveMode = 'auto' | 'strict';
export type SieveProfile = 'default' | 'legacy-gemini';
export const DEFAULT_REFLECTION_TIMEOUT_MS = 300000;

export interface SieveConfig {
  mode: SieveMode;
  ledgerPath: string;
  reflectionTimeoutMs: number;
  logSources: LogSourceConfig[];
  contextTargets: ContextTargetConfig[];
}

interface RawSieveConfig {
  mode?: SieveMode;
  ledgerPath?: string;
  reflectionTimeoutMs?: number;
  logSources?: Array<Partial<LogSourceConfig> & { path: string }>;
  contextTargets?: Array<Partial<ContextTargetConfig> & { path: string }>;
}

export interface LoadConfigOptions {
  profile?: SieveProfile;
}

export interface WriteProfileConfigResult {
  configPath: string;
  config: SieveConfig;
}

function resolveFromCwd(cwd: string, value: string) {
  return path.isAbsolute(value) ? value : path.join(cwd, value);
}

function normalizeConfig(raw: RawSieveConfig, cwd: string): SieveConfig {
  const defaults = createRawDefaultConfig();

  return {
    mode: raw.mode ?? defaults.mode,
    ledgerPath: resolveFromCwd(cwd, raw.ledgerPath ?? defaults.ledgerPath),
    reflectionTimeoutMs: raw.reflectionTimeoutMs ?? defaults.reflectionTimeoutMs,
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

function createRawDefaultConfig(): Required<RawSieveConfig> {
  return {
    mode: 'auto',
    ledgerPath: '.sieve/memory.jsonl',
    reflectionTimeoutMs: DEFAULT_REFLECTION_TIMEOUT_MS,
    logSources: [
      {
        type: 'tail',
        path: '.sieve/logs',
        legacy: false,
      },
    ],
    contextTargets: [
      {
        path: '.sieve/context.md',
        strategy: 'replace',
        legacy: false,
      },
    ],
  };
}

function createRawLegacyGeminiConfig(): Required<RawSieveConfig> {
  return {
    mode: 'auto',
    ledgerPath: '.sieve/memory.jsonl',
    reflectionTimeoutMs: DEFAULT_REFLECTION_TIMEOUT_MS,
    logSources: [
      {
        type: 'tail',
        path: '.gemini/logs',
        legacy: true,
      },
    ],
    contextTargets: [
      {
        path: '.gemini_context',
        strategy: 'replace',
        legacy: true,
      },
    ],
  };
}

function createRawProfileConfig(profile: SieveProfile): Required<RawSieveConfig> {
  if (profile === 'legacy-gemini') {
    return createRawLegacyGeminiConfig();
  }

  return createRawDefaultConfig();
}

export function createDefaultConfig(cwd = process.cwd()): SieveConfig {
  return normalizeConfig(createRawDefaultConfig(), cwd);
}

export function createLegacyGeminiConfig(cwd = process.cwd()): SieveConfig {
  return normalizeConfig(createRawLegacyGeminiConfig(), cwd);
}

export function createProfileConfig(profile: SieveProfile, cwd = process.cwd()): SieveConfig {
  return normalizeConfig(createRawProfileConfig(profile), cwd);
}

export function writeProfileConfig(profile: SieveProfile, cwd = process.cwd()): WriteProfileConfigResult {
  const configPath = path.join(cwd, '.sieve/config.json');
  const configDir = path.dirname(configPath);
  if (!fs.existsSync(configDir)) {
    fs.mkdirSync(configDir, { recursive: true });
  }

  fs.writeFileSync(configPath, `${JSON.stringify(createRawProfileConfig(profile), null, 2)}\n`);

  return {
    configPath,
    config: createProfileConfig(profile, cwd),
  };
}

export function loadConfig(cwd = process.cwd(), options: LoadConfigOptions = {}): SieveConfig {
  if (options.profile) {
    return createProfileConfig(options.profile, cwd);
  }

  const configPath = path.join(cwd, '.sieve/config.json');
  if (!fs.existsSync(configPath)) {
    return createDefaultConfig(cwd);
  }

  const raw = JSON.parse(fs.readFileSync(configPath, 'utf-8')) as RawSieveConfig;
  return normalizeConfig(raw, cwd);
}

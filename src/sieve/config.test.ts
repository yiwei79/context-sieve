import { describe, expect, it, afterEach } from 'vitest';
import fs from 'fs';
import os from 'os';
import path from 'path';
import {
  createDefaultConfig,
  createLegacyGeminiConfig,
  createProfileConfig,
  loadConfig,
  writeProfileConfig,
} from './config';

describe('Sieve config', () => {
  const tempDirs: string[] = [];

  afterEach(() => {
    for (const dir of tempDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('uses provider-neutral defaults for Codex/OpenCode-style workspaces', () => {
    const cwd = path.join(os.tmpdir(), 'context-sieve-defaults');
    const config = createDefaultConfig(cwd);

    expect(config.ledgerPath).toBe(path.join(cwd, '.sieve/memory.jsonl'));
    expect(config.reflectionTimeoutMs).toBe(300000);
    expect(config.logSources).toEqual([
      {
        type: 'tail',
        path: path.join(cwd, '.sieve/logs'),
        legacy: false,
      },
    ]);
    expect(config.contextTargets).toEqual([
      {
        path: path.join(cwd, '.sieve/context.md'),
        strategy: 'replace',
        legacy: false,
      },
    ]);
    expect(JSON.stringify(config)).not.toContain('.gemini');
  });

  it('keeps Gemini behavior available as an explicit legacy config', () => {
    const cwd = path.join(os.tmpdir(), 'context-sieve-legacy');
    const config = createLegacyGeminiConfig(cwd);

    expect(config.logSources[0]).toEqual({
      type: 'tail',
      path: path.join(cwd, '.gemini/logs'),
      legacy: true,
    });
    expect(config.contextTargets[0]).toEqual({
      path: path.join(cwd, '.gemini_context'),
      strategy: 'replace',
      legacy: true,
    });
  });

  it('loads project config and resolves relative paths from the project root', () => {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'context-sieve-config-'));
    tempDirs.push(cwd);
    fs.mkdirSync(path.join(cwd, '.sieve'), { recursive: true });
    fs.writeFileSync(
      path.join(cwd, '.sieve/config.json'),
      JSON.stringify({
        ledgerPath: '.sieve/custom-ledger.jsonl',
        reflectionTimeoutMs: 1000,
        logSources: [{ type: 'tail', path: 'logs/agent' }],
        contextTargets: [{ path: 'AGENTS.md', strategy: 'managed-block' }],
      }),
    );

    const config = loadConfig(cwd);

    expect(config.ledgerPath).toBe(path.join(cwd, '.sieve/custom-ledger.jsonl'));
    expect(config.reflectionTimeoutMs).toBe(1000);
    expect(config.logSources[0].path).toBe(path.join(cwd, 'logs/agent'));
    expect(config.contextTargets[0]).toEqual({
      path: path.join(cwd, 'AGENTS.md'),
      strategy: 'managed-block',
      legacy: false,
    });
  });

  it('loads a named profile without requiring a config file', () => {
    const cwd = path.join(os.tmpdir(), 'context-sieve-profile');
    const config = loadConfig(cwd, { profile: 'legacy-gemini' });

    expect(config).toEqual(createLegacyGeminiConfig(cwd));
  });

  it('writes a named profile config using project-relative paths', () => {
    const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'context-sieve-write-config-'));
    tempDirs.push(cwd);

    const result = writeProfileConfig('legacy-gemini', cwd);

    expect(result.config).toEqual(createProfileConfig('legacy-gemini', cwd));
    expect(result.configPath).toBe(path.join(cwd, '.sieve/config.json'));

    const raw = JSON.parse(fs.readFileSync(result.configPath, 'utf-8'));
    expect(raw).toMatchObject({
      ledgerPath: '.sieve/memory.jsonl',
      logSources: [{ type: 'tail', path: '.gemini/logs', legacy: true }],
      contextTargets: [{ path: '.gemini_context', strategy: 'replace', legacy: true }],
    });
  });
});

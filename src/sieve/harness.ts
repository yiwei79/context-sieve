import fs from 'fs';
import os from 'os';
import path from 'path';
import { createCli } from './cli';
import { createDefaultConfig, createLegacyGeminiConfig, SieveConfig } from './config';
import { startDaemon } from './daemon';
import { LogSource } from './logSource';

export interface HarnessReport {
  scenarioId: string;
  status: 'pass' | 'fail';
  notes: string[];
}

interface HarnessRuntime {
  cwd: string;
  config: SieveConfig;
  emit(line: string): void;
  advance(ms: number): void;
  stop(): void;
  cleanup(): void;
}

type HarnessScenario = {
  id: string;
  run: () => void;
};

function assert(condition: unknown, message: string) {
  if (!condition) {
    throw new Error(message);
  }
}

function readFile(filePath: string) {
  return fs.readFileSync(filePath, 'utf-8');
}

function readLedger(filePath: string) {
  if (!fs.existsSync(filePath)) {
    return [] as Array<{ id: string; rule: string; status: string }>;
  }

  return readFile(filePath)
    .trim()
    .split('\n')
    .filter(Boolean)
    .map((line) => JSON.parse(line) as { id: string; rule: string; status: string });
}

function createRuntime(configFactory: (cwd: string) => SieveConfig): HarnessRuntime {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'context-sieve-harness-'));
  const config = configFactory(cwd);
  let onLine: ((line: string) => void) | undefined;
  let now = 0;
  const timers: Array<() => void> = [];

  const source: LogSource = {
    description: 'harness-log-source',
    start(callback) {
      onLine = callback;
    },
    stop() {},
  };

  const daemon = startDaemon(config, {
    createLogSource: () => source,
    now: () => now,
    setInterval(callback) {
      timers.push(callback);
      return callback;
    },
    clearInterval() {},
  });

  return {
    cwd,
    config,
    emit(line: string) {
      if (!onLine) {
        throw new Error('Harness log source was not started.');
      }
      onLine(line);
    },
    advance(ms: number) {
      now += ms;
      for (const timer of timers) {
        timer();
      }
    },
    stop() {
      daemon.stop();
    },
    cleanup() {
      fs.rmSync(cwd, { recursive: true, force: true });
    },
  };
}

function withRuntime(configFactory: (cwd: string) => SieveConfig, test: (runtime: HarnessRuntime) => void) {
  const runtime = createRuntime(configFactory);
  try {
    test(runtime);
  } finally {
    runtime.stop();
    runtime.cleanup();
  }
}

function simulateSuccessfulReflection(runtime: HarnessRuntime, rule: string) {
  runtime.emit('Test failed: reproducible context issue');
  runtime.emit('Test passed after a targeted fix');
  runtime.emit(`SIEVE_RULE: ${rule}`);
}

const scenarios: HarnessScenario[] = [
  {
    id: 'default-profile-hydrates-sieve-context',
    run() {
      withRuntime(createDefaultConfig, (runtime) => {
        const rule = 'Always keep Context-Sieve defaults provider-neutral.';
        simulateSuccessfulReflection(runtime, rule);

        const context = readFile(path.join(runtime.cwd, '.sieve/context.md'));
        const ledger = readLedger(path.join(runtime.cwd, '.sieve/memory.jsonl'));

        assert(context.includes('Verified Invariants'), 'Expected verified invariant section.');
        assert(context.includes(rule), 'Expected approved rule in hydrated context.');
        assert(!context.includes('Reflection Prompt'), 'Reflection prompt should be cleared after rule extraction.');
        assert(!context.includes('[Awaiting Reflection...]'), 'Placeholder should not remain hydrated.');
        assert(!fs.existsSync(path.join(runtime.cwd, '.gemini_context')), 'Default profile must not create legacy Gemini context.');
        assert(ledger[0]?.status === 'approved', 'Expected approved ledger entry.');
      });
    },
  },
  {
    id: 'managed-agents-block-preserves-existing-content',
    run() {
      withRuntime((cwd) => {
        const config = createDefaultConfig(cwd);
        config.contextTargets = [{ path: path.join(cwd, 'AGENTS.md'), strategy: 'managed-block' }];
        fs.writeFileSync(path.join(cwd, 'AGENTS.md'), '# Agent Rules\n\nKeep local instructions.\n');
        return config;
      }, (runtime) => {
        const rule = 'Preserve human-authored agent instructions.';
        simulateSuccessfulReflection(runtime, rule);

        const agents = readFile(path.join(runtime.cwd, 'AGENTS.md'));
        assert(agents.includes('# Agent Rules'), 'Expected original AGENTS header to remain.');
        assert(agents.includes('Keep local instructions.'), 'Expected original AGENTS content to remain.');
        assert(agents.includes('CONTEXT-SIEVE:START'), 'Expected managed Context-Sieve block.');
        assert(agents.includes(rule), 'Expected rule inside managed block.');
        assert((agents.match(/CONTEXT-SIEVE:START/g) ?? []).length === 1, 'Expected exactly one managed block.');
      });
    },
  },
  {
    id: 'legacy-gemini-profile-is-explicit',
    run() {
      withRuntime(createLegacyGeminiConfig, (runtime) => {
        const rule = 'Legacy Gemini context is explicit compatibility only.';
        simulateSuccessfulReflection(runtime, rule);

        const geminiContext = readFile(path.join(runtime.cwd, '.gemini_context'));
        assert(geminiContext.includes(rule), 'Expected legacy Gemini target to receive the rule.');
        assert(!fs.existsSync(path.join(runtime.cwd, '.sieve/context.md')), 'Legacy profile should not also write default context target.');
      });
    },
  },
  {
    id: 'reflection-timeout-rejects-placeholder',
    run() {
      withRuntime((cwd) => {
        const config = createDefaultConfig(cwd);
        config.reflectionTimeoutMs = 10;
        return config;
      }, (runtime) => {
        runtime.emit('Test failed: timeout case');
        runtime.emit('Test passed without any reflection');

        const contextPath = path.join(runtime.cwd, '.sieve/context.md');
        assert(readFile(contextPath).includes('Reflection Prompt'), 'Expected prompt before timeout.');

        runtime.advance(10);

        const context = readFile(contextPath);
        const ledger = readLedger(path.join(runtime.cwd, '.sieve/memory.jsonl'));
        assert(!context.includes('Reflection Prompt'), 'Expected prompt to clear after timeout.');
        assert(!context.includes('[Awaiting Reflection...]'), 'Timed-out placeholder should not remain hydrated.');
        assert(ledger[0]?.status === 'rejected', 'Expected timed-out entry to be rejected.');
      });
    },
  },
  {
    id: 'pending-lessons-do-not-become-invariants-without-signal',
    run() {
      withRuntime(createDefaultConfig, (runtime) => {
        runtime.emit('Test failed: pending case');
        runtime.emit('Test passed before reflection');

        const context = readFile(path.join(runtime.cwd, '.sieve/context.md'));
        assert(context.includes('Proposed Lessons'), 'Expected pending lesson in proposed section.');
        assert(context.includes('[Awaiting Reflection...]'), 'Expected placeholder while awaiting reflection.');
        assert(!context.includes('Verified Invariants'), 'Pending placeholder must not be trusted as a verified invariant.');
      });
    },
  },
  {
    id: 'review-approval-promotes-pending-lesson',
    run() {
      withRuntime(createDefaultConfig, (runtime) => {
        runtime.emit('Test failed: review case');
        runtime.emit('Test passed before human review');

        const ledgerPath = path.join(runtime.cwd, '.sieve/memory.jsonl');
        const entry = readLedger(ledgerPath)[0];
        assert(entry?.status === 'pending', 'Expected pending entry before review.');

        createCli({
          cwd: runtime.cwd,
          output: () => undefined,
          startDaemon: () => undefined,
        }).parse(['node', 'context-sieve', 'review', 'edit', entry.id, 'Reviewed governance lesson.']);

        createCli({
          cwd: runtime.cwd,
          output: () => undefined,
          startDaemon: () => undefined,
        }).parse(['node', 'context-sieve', 'review', 'approve', entry.id]);

        const context = readFile(path.join(runtime.cwd, '.sieve/context.md'));
        const reviewed = readLedger(ledgerPath)[0];
        assert(reviewed?.status === 'approved', 'Expected reviewed entry to be approved.');
        assert(context.includes('Verified Invariants'), 'Expected approved rule in verified section.');
        assert(context.includes('Reviewed governance lesson.'), 'Expected edited rule to hydrate.');
        assert(!context.includes('Reflection Prompt'), 'Review should clear stale reflection prompt.');
        assert(!context.includes('[Awaiting Reflection...]'), 'Review should replace placeholder text.');
      });
    },
  },
];

export function runHarness(): HarnessReport[] {
  return scenarios.map((scenario) => {
    try {
      scenario.run();
      return {
        scenarioId: scenario.id,
        status: 'pass',
        notes: ['Product contract satisfied.'],
      };
    } catch (error) {
      return {
        scenarioId: scenario.id,
        status: 'fail',
        notes: [error instanceof Error ? error.message : String(error)],
      };
    }
  });
}

export function formatHarnessSummary(reports: HarnessReport[]) {
  const passed = reports.filter((report) => report.status === 'pass').length;
  const lines = [`Harness summary: ${passed}/${reports.length} scenarios passed.`];

  for (const report of reports) {
    lines.push(`${report.status === 'pass' ? 'PASS' : 'FAIL'}  ${report.scenarioId}`);
    for (const note of report.notes) {
      lines.push(`  - ${note}`);
    }
  }

  return lines.join('\n');
}

if (require.main === module) {
  const reports = runHarness();
  console.log(formatHarnessSummary(reports));
  if (reports.some((report) => report.status === 'fail')) {
    process.exitCode = 1;
  }
}

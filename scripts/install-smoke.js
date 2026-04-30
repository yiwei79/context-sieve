const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const root = path.resolve(__dirname, '..');

function fail(message) {
  throw new Error(`Install smoke failed: ${message}`);
}

function run(command, args, options = {}) {
  return execFileSync(command, args, {
    encoding: 'utf-8',
    stdio: ['ignore', 'pipe', 'pipe'],
    ...options,
  });
}

function parsePackOutput(output) {
  const jsonStart = output.indexOf('[');
  if (jsonStart < 0) {
    fail('npm pack did not return JSON output.');
  }

  return JSON.parse(output.slice(jsonStart));
}

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'context-sieve-install-smoke-'));
const packDir = path.join(tempRoot, 'pack');
const projectDir = path.join(tempRoot, 'project');

try {
  fs.mkdirSync(packDir, { recursive: true });
  fs.mkdirSync(projectDir, { recursive: true });

  const pack = parsePackOutput(run('npm', ['pack', '--json', '--silent', '--pack-destination', packDir], { cwd: root }));
  const tarball = path.join(packDir, pack[0].filename);
  if (!fs.existsSync(tarball)) {
    fail(`tarball was not created at ${tarball}.`);
  }

  run('npm', ['init', '-y', '--silent'], { cwd: projectDir });
  run('npm', ['install', '--silent', '--no-audit', '--no-fund', tarball], { cwd: projectDir });

  const binPath = path.join(projectDir, 'node_modules/.bin/context-sieve');
  if (!fs.existsSync(binPath)) {
    fail('installed context-sieve bin does not exist.');
  }

  const output = run(binPath, ['status'], { cwd: projectDir });
  if (!output.includes('Context-Sieve Status')) {
    fail('installed context-sieve status command did not run.');
  }

  console.log(`Install smoke passed for ${pack[0].filename}.`);
} finally {
  fs.rmSync(tempRoot, { recursive: true, force: true });
}

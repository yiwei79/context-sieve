const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const root = path.resolve(__dirname, '..');
const binPath = path.join(root, 'dist/sieve/index.js');

function fail(message) {
  throw new Error(`Package smoke failed: ${message}`);
}

function run(command, args, options = {}) {
  return execFileSync(command, args, {
    cwd: root,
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

function assertPackContents(files) {
  const paths = files.map((file) => file.path);

  for (const required of ['dist/sieve/index.js', 'README.md', 'LICENSE', 'package.json']) {
    if (!paths.includes(required)) {
      fail(`missing ${required} from npm package.`);
    }
  }

  const forbidden = paths.filter((filePath) => (
    filePath.startsWith('src/')
    || filePath.startsWith('docs/')
    || filePath.startsWith('.github/')
    || filePath.endsWith('.test.js')
  ));

  if (forbidden.length > 0) {
    fail(`unexpected package files: ${forbidden.join(', ')}.`);
  }
}

function assertBinSmoke() {
  if (!fs.existsSync(binPath)) {
    fail('built CLI bin does not exist.');
  }

  const bin = fs.readFileSync(binPath, 'utf-8');
  if (!bin.startsWith('#!/usr/bin/env node')) {
    fail('built CLI bin is missing the node shebang.');
  }

  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'context-sieve-package-smoke-'));
  try {
    const output = execFileSync(process.execPath, [binPath, 'status'], {
      cwd,
      encoding: 'utf-8',
      stdio: ['ignore', 'pipe', 'pipe'],
    });

    if (!output.includes('Context-Sieve Status')) {
      fail('CLI status command did not run from the built bin.');
    }
  } finally {
    fs.rmSync(cwd, { recursive: true, force: true });
  }
}

const pack = parsePackOutput(run('npm', ['pack', '--dry-run', '--json', '--silent']));
assertPackContents(pack[0].files);
assertBinSmoke();

console.log(`Package smoke passed with ${pack[0].entryCount} files.`);

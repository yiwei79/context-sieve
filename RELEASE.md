# Context-Sieve Release Checklist

This checklist is for the first public npm publish of `context-sieve`.

## Current Release Target

- Package: `context-sieve`
- Version: `0.1.0`
- Access: public
- Install UX: `npm install -g context-sieve`

## Preconditions

- `main` is clean and synced with `origin/main`.
- GitHub Actions CI is green.
- npm package name `context-sieve` is available.
- Publisher is authenticated with npm on the release machine.

## Verification

Run locally before publishing:

```bash
npm run harness
npm test
npm run build
npm run smoke:package
npm run smoke:install
npm publish --dry-run --access public
```

## First Publish

After dry-run succeeds and npm auth is confirmed:

```bash
npm publish --access public
```

## Post-Publish Verification

Use a temporary project so the local checkout does not mask registry behavior:

```bash
mkdir /tmp/context-sieve-registry-smoke
cd /tmp/context-sieve-registry-smoke
npm init -y
npm install context-sieve
npx context-sieve status
```

Expected output includes `Context-Sieve Status`.

## Notes

- Do not add npm tokens or automated publish workflow until the first manual publish path is proven.
- GitHub Actions currently reports a non-blocking Node 20 action-runtime deprecation for `actions/checkout@v4` and `actions/setup-node@v4`; update when Node 24-compatible action versions are available.

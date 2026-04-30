import fs from 'fs';
import path from 'path';

export type ContextTargetStrategy = 'replace' | 'managed-block';

export interface ContextTargetConfig {
  path: string;
  strategy?: ContextTargetStrategy;
  legacy?: boolean;
}

const managedBlockStart = '<!-- CONTEXT-SIEVE:START -->';
const managedBlockEnd = '<!-- CONTEXT-SIEVE:END -->';

function ensureParentDir(targetPath: string) {
  const dir = path.dirname(targetPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function withTrailingNewline(content: string) {
  return content.endsWith('\n') ? content : `${content}\n`;
}

function renderManagedBlock(content: string) {
  return `${managedBlockStart}\n${content.trim()}\n${managedBlockEnd}\n`;
}

export function hydrateContextTarget(target: ContextTargetConfig, content: string) {
  const targetPath = path.resolve(process.cwd(), target.path);
  ensureParentDir(targetPath);

  if ((target.strategy ?? 'replace') === 'managed-block') {
    const nextBlock = renderManagedBlock(content);
    const existing = fs.existsSync(targetPath) ? fs.readFileSync(targetPath, 'utf-8') : '';
    const startIndex = existing.indexOf(managedBlockStart);
    const endIndex = existing.indexOf(managedBlockEnd);

    if (startIndex >= 0 && endIndex >= startIndex) {
      const before = existing.slice(0, startIndex).trimEnd();
      const after = existing.slice(endIndex + managedBlockEnd.length).trimStart();
      const next = [before, nextBlock.trimEnd(), after].filter(Boolean).join('\n\n');
      fs.writeFileSync(targetPath, withTrailingNewline(next));
      return;
    }

    const next = existing.trim()
      ? `${existing.trimEnd()}\n\n${nextBlock}`
      : nextBlock;
    fs.writeFileSync(targetPath, withTrailingNewline(next));
    return;
  }

  fs.writeFileSync(targetPath, withTrailingNewline(content));
}

export function hydrateContextTargets(targets: ContextTargetConfig[], content: string) {
  for (const target of targets) {
    hydrateContextTarget(target, content);
  }
}

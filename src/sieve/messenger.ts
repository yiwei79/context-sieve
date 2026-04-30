export const DEFAULT_REFLECTION_TIMEOUT_MS = 300000;

interface PendingReflectionRequest {
  id: string;
  requestedAt: number;
}

interface MessengerOptions {
  now?: () => number;
  reflectionTimeoutMs?: number;
  onReflectionExpired?: (id: string) => void;
}

export class Messenger {
  private pendingRequests: PendingReflectionRequest[] = [];
  private now: () => number;
  private reflectionTimeoutMs: number;
  private onReflectionExpired?: (id: string) => void;

  constructor(
    private onRuleExtracted: (rule: string, id: string) => void,
    options: MessengerOptions = {},
  ) {
    this.now = options.now ?? Date.now;
    this.reflectionTimeoutMs = options.reflectionTimeoutMs ?? DEFAULT_REFLECTION_TIMEOUT_MS;
    this.onReflectionExpired = options.onReflectionExpired;
  }

  requestReflection(id: string) {
    this.pendingRequests.push({ id, requestedAt: this.now() });
  }

  handleLine(line: string) {
    const expired = this.expireStaleRequests();

    const match = line.match(/^SIEVE_RULE:\s*(.*)$/);
    if (match) {
      const request = this.pendingRequests.pop();
      if (request) {
        this.onRuleExtracted(match[1].trim(), request.id);
      }
    }

    return expired;
  }

  expireStaleRequests() {
    const now = this.now();
    const expired: string[] = [];
    const active: PendingReflectionRequest[] = [];

    for (const request of this.pendingRequests) {
      if (now - request.requestedAt >= this.reflectionTimeoutMs) {
        expired.push(request.id);
        this.onReflectionExpired?.(request.id);
      } else {
        active.push(request);
      }
    }

    this.pendingRequests = active;
    return expired;
  }

  getLatestPendingRequestId() {
    return this.pendingRequests[this.pendingRequests.length - 1]?.id;
  }

  getPrompt(id?: string): string {
    const requestId = id || this.getLatestPendingRequestId() || 'unknown';
    return `### 🧠 SIEVE REFLECTION REQUIRED [ID: ${requestId}]\nI noticed a breakthrough (Failure -> Success). Please summarize the key lesson as a project invariant.\n**Format:** \`SIEVE_RULE: <One sentence summarizing the fix/invariant>\``;
  }
}

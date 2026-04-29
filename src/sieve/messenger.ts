export class Messenger {
  private pendingRequestIds: string[] = [];

  constructor(private onRuleExtracted: (rule: string, id: string) => void) {}

  requestReflection(id: string) {
    this.pendingRequestIds.push(id);
  }

  handleLine(line: string) {
    const match = line.match(/^SIEVE_RULE:\s*(.*)$/);
    if (match) {
      const id = this.pendingRequestIds.pop();
      if (id) {
        this.onRuleExtracted(match[1].trim(), id);
      }
    }
  }

  getPrompt(id?: string): string {
    const requestId = id || (this.pendingRequestIds.length > 0 ? this.pendingRequestIds[this.pendingRequestIds.length - 1] : 'unknown');
    return `### 🧠 SIEVE REFLECTION REQUIRED [ID: ${requestId}]\nI noticed a breakthrough (Failure -> Success). Please summarize the key lesson as a project invariant.\n**Format:** \`SIEVE_RULE: <One sentence summarizing the fix/invariant>\``;
  }
}

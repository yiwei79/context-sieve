export class Messenger {
  constructor(private onRuleExtracted: (rule: string) => void) {}

  handleLine(line: string) {
    const match = line.match(/^SIEVE_RULE:\s*(.*)$/);
    if (match) {
      this.onRuleExtracted(match[1].trim());
    }
  }

  getPrompt(): string {
    return `### 🧠 SIEVE REFLECTION REQUIRED\nI noticed a breakthrough (Failure -> Success). Please summarize the key lesson as a project invariant.\n**Format:** \`SIEVE_RULE: <One sentence summarizing the fix/invariant>\``;
  }
}

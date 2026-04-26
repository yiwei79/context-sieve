export class SieveEngine {
  private history: string[] = [];
  private hasFailure = false;

  ingest(line: string): string | null {
    this.history.push(line);
    const lowerLine = line.toLowerCase();
    
    if (lowerLine.includes('failed')) {
      this.hasFailure = true;
    }
    
    if (this.hasFailure && lowerLine.includes('passed')) {
      this.hasFailure = false;
      return 'ARC_DETECTED';
    }
    
    return null;
  }
}

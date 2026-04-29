export type EngineState = 'IDLE' | 'FAILURE_DETECTED' | 'AWAITING_REFLECTION';

export class SieveEngine {
  private state: EngineState = 'IDLE';

  ingest(line: string): string | null {
    const lowerLine = line.toLowerCase();
    
    if (this.state === 'IDLE' && lowerLine.includes('failed')) {
      this.state = 'FAILURE_DETECTED';
      return null;
    }
    
    if (this.state === 'FAILURE_DETECTED' && lowerLine.includes('passed')) {
      this.state = 'AWAITING_REFLECTION';
      return 'ARC_DETECTED';
    }
    
    return null;
  }

  getState(): EngineState { return this.state; }
  reset() { this.state = 'IDLE'; }
}

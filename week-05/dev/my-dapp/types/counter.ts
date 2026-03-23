export type CounterAction = 'increment' | 'decrement' | 'reset';

export interface TxRecord {
  hash: string;
  action: CounterAction; 
  timestamp: Date;
}

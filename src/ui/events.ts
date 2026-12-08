// Zdarzenia gry dla „oprawy”: animacji, dźwięków, wibracji, komunikatów. Logika gry ich nie potrzebuje.
import type { CoreEvent } from '../core';

export type GameEvent =
  | CoreEvent
  | { type: 'earn'; station: string; amount: number; manual: boolean }
  | { type: 'tap'; station: string }
  | { type: 'buy'; station: string; count: number; firstLevel: boolean }
  | { type: 'milestone'; station: string; level: number }
  | { type: 'hire'; station: string }
  | { type: 'stage'; stage: number }
  | { type: 'denied' }
  | { type: 'rushOrder'; orderId: number; amount: number }
  | { type: 'stars'; amount: number }
  | { type: 'upgrade'; id: string }
  | { type: 'dailyDish'; station: string }
  | { type: 'franchise'; gain: number };

type Listener = (e: GameEvent) => void;

export class EventBus {
  private listeners = new Set<Listener>();
  on(fn: Listener): () => void {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }
  emit(e: GameEvent): void {
    this.listeners.forEach((fn) => fn(e));
  }
}

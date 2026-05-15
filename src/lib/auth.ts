import type { Subscriber } from './api';

const KEY = 'oe_subscriber';

export function getSubscriber(): Subscriber | null {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    return JSON.parse(raw) as Subscriber;
  } catch {
    return null;
  }
}

export function setSubscriber(sub: Subscriber): void {
  localStorage.setItem(KEY, JSON.stringify(sub));
}

export function clearSubscriber(): void {
  localStorage.removeItem(KEY);
}

export function isLoggedIn(): boolean {
  return getSubscriber() !== null;
}

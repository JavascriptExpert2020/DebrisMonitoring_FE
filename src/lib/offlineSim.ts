import { useSyncExternalStore } from 'react';
import { queryClient } from './queryClient';

/**
 * Simulates the doc's offline behavior for the field-entry screens: "When
 * the roadside monitor submits a ticket with no signal, the app simply
 * saves it on the device and shows a quiet counter... The moment the device
 * next finds a signal — even briefly — it sends everything on its own."
 * There's no real network here to lose — this is a manual toggle so the
 * behavior can be demonstrated and tested on demand.
 */
interface QueuedSubmission {
  id: string;
  label: string;
  run: () => Promise<void>;
}

let isOffline = false;
let queue: QueuedSubmission[] = [];
let flushing = false;
const listeners = new Set<() => void>();

function notify() {
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

// useSyncExternalStore requires getSnapshot to return a referentially stable
// value when nothing has changed — a fresh object literal every call makes
// React think the store changed on every render, causing an infinite loop.
let cachedSnapshot = { isOffline, queueCount: queue.length };

function getSnapshot() {
  if (cachedSnapshot.isOffline !== isOffline || cachedSnapshot.queueCount !== queue.length) {
    cachedSnapshot = { isOffline, queueCount: queue.length };
  }
  return cachedSnapshot;
}

async function flushQueue() {
  if (flushing) return;
  flushing = true;
  while (queue.length > 0 && !isOffline) {
    const next = queue[0];
    try {
      await next.run();
    } catch {
      // Best-effort demo flush — drop the item rather than blocking the rest.
    }
    queue = queue.slice(1);
    notify();
  }
  flushing = false;
  queryClient.invalidateQueries();
}

export function setOfflineMode(value: boolean) {
  isOffline = value;
  notify();
  if (!value) void flushQueue();
}

let idCounter = 0;

/**
 * Runs `run` immediately when online. When offline, queues it and resolves
 * right away with `{ queued: true }` — the caller shouldn't wait on the
 * network, exactly like the doc's "he carries on working without
 * interruption."
 */
export function submitOrQueue<T>(
  label: string,
  run: () => Promise<T>,
): Promise<{ queued: false; result: T } | { queued: true }> {
  if (!isOffline) {
    return run().then((result) => ({ queued: false as const, result }));
  }
  idCounter += 1;
  queue = [...queue, { id: `queued-${idCounter}`, label, run: () => run().then(() => undefined) }];
  notify();
  return Promise.resolve({ queued: true as const });
}

export function useOfflineSim() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  return { ...snapshot, setOfflineMode };
}

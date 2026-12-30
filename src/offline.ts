import { registerSW } from 'virtual:pwa-register';

type OfflineState = 'saving' | 'ready' | 'not available';
let state: OfflineState = 'serviceWorker' in navigator ? 'saving' : 'not available';

/** Saves the whole game on the tablet so it opens with no internet. */
export function saveForOffline(): void {
  if (state === 'not available') return;
  registerSW({
    immediate: true,
    onOfflineReady: () => (state = 'ready'),
    onRegisterError: () => (state = 'not available'),
  });
  // Already saved on an earlier visit.
  void navigator.serviceWorker.ready.then(() => (state = 'ready'));
}

export function offlineState(): OfflineState {
  return state;
}

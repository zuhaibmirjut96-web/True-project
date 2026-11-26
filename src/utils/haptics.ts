/**
 * Omni-Sense Haptic Feedback Engine
 * Supports standard Web Vibration API and Capacitor Haptics plugin
 */

export type HapticType = 'light' | 'medium' | 'heavy' | 'selection' | 'warning' | 'error' | 'success';

export function triggerHaptic(type: HapticType = 'light'): void {
  if (typeof window === 'undefined') return;

  // 1. Check if Capacitor Native Haptics is available
  const capacitor = (window as any).Capacitor;
  if (capacitor && capacitor.isNativePlatform && capacitor.isNativePlatform()) {
    try {
      const Haptics = (window as any).Capacitor?.Plugins?.Haptics;
      if (Haptics) {
        if (type === 'selection' || type === 'light') {
          Haptics.impact({ style: 'LIGHT' });
        } else if (type === 'medium') {
          Haptics.impact({ style: 'MEDIUM' });
        } else if (type === 'heavy') {
          Haptics.impact({ style: 'HEAVY' });
        } else if (type === 'warning') {
          Haptics.notification({ type: 'WARNING' });
        } else if (type === 'error') {
          Haptics.notification({ type: 'ERROR' });
        } else if (type === 'success') {
          Haptics.notification({ type: 'SUCCESS' });
        }
        return;
      }
    } catch {
      // Fall through to navigator.vibrate
    }
  }

  // 2. Fallback to standard Web Vibration API
  if (navigator && typeof navigator.vibrate === 'function') {
    try {
      switch (type) {
        case 'selection':
        case 'light':
          navigator.vibrate(10);
          break;
        case 'medium':
          navigator.vibrate(25);
          break;
        case 'heavy':
          navigator.vibrate(45);
          break;
        case 'warning':
          navigator.vibrate([25, 40, 25]);
          break;
        case 'error':
          navigator.vibrate([40, 30, 40, 30, 60]);
          break;
        case 'success':
          navigator.vibrate([15, 30, 30]);
          break;
        default:
          navigator.vibrate(15);
      }
    } catch {
      // Vibration not supported or permission denied in this context
    }
  }
}

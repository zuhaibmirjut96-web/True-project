/**
 * iOS & Mobile Native Capacitor Bridge
 * Provides platform detection and native integration hooks for iOS Xcode wrapper
 */

export interface NativePlatformInfo {
  isNative: boolean;
  platform: 'ios' | 'android' | 'web';
  hasNotch: boolean;
}

export function getNativePlatformInfo(): NativePlatformInfo {
  if (typeof window === 'undefined') {
    return { isNative: false, platform: 'web', hasNotch: false };
  }

  const capacitor = (window as any).Capacitor;
  const isNative = Boolean(capacitor?.isNativePlatform && capacitor.isNativePlatform());
  const platform = capacitor?.getPlatform ? capacitor.getPlatform() : 'web';

  // Detect iOS viewport aspect ratio or standalone display mode
  const isIos = /iPad|iPhone|iPod/.test(navigator.userAgent) || platform === 'ios';
  const hasNotch = isIos && (window.screen.height / window.screen.width > 2.0);

  return {
    isNative,
    platform: (isIos ? 'ios' : platform === 'android' ? 'android' : 'web'),
    hasNotch,
  };
}

/**
 * Configure iOS Status Bar style
 */
export async function setupNativeStatusBar(): Promise<void> {
  if (typeof window === 'undefined') return;
  const StatusBar = (window as any).Capacitor?.Plugins?.StatusBar;
  if (StatusBar) {
    try {
      await StatusBar.setStyle({ style: 'DARK' });
      await StatusBar.setBackgroundColor({ color: '#020617' });
    } catch {
      // Ignore if web
    }
  }
}

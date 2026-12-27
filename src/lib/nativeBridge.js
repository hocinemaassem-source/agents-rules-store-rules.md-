import { Capacitor } from '@capacitor/core';
import { App as CapApp } from '@capacitor/app';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { Directory, Encoding, Filesystem } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

/**
 * Native Android / Capacitor UX Bridge for MAASSEM STORE Admin (إدارة معصم)
 */

export function isNativePlatform() {
  try {
    return Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

export function isAdminApkMode() {
  return import.meta.env.VITE_APP_MODE === 'admin-apk' || isNativePlatform();
}

export async function syncStatusBarForRoute(pathname = '/admin') {
  if (!isNativePlatform()) return;
  const usesDarkHeader = pathname.startsWith('/preview');

  try {
    await StatusBar.setOverlaysWebView({ overlay: false });
    if (usesDarkHeader) {
      await StatusBar.setBackgroundColor({ color: '#1C1917' });
      await StatusBar.setStyle({ style: Style.Dark });
    } else {
      await StatusBar.setBackgroundColor({ color: '#F8F7F4' });
      await StatusBar.setStyle({ style: Style.Light });
    }
  } catch {
    // Ignore on platforms where StatusBar is unavailable
  }
}

export async function initNativeBridge() {
  if (!isNativePlatform()) return;

  await syncStatusBarForRoute('/admin');

  try {
    await SplashScreen.hide();
  } catch {
    // Ignore if splash screen already hidden
  }
}

export function registerAndroidBackButton({ getPathname, navigate, showToast }) {
  if (!isNativePlatform()) {
    return () => {};
  }

  let lastBackAttemptTs = 0;
  let listenerHandle = null;

  const setup = async () => {
    try {
      listenerHandle = await CapApp.addListener('backButton', () => {
        const path = getPathname() || '/';

        if (path.startsWith('/preview/product/')) {
          navigate('/preview');
          return;
        }

        if (path === '/preview' || path.startsWith('/preview/')) {
          navigate('/admin');
          return;
        }

        if (path === '/admin' || path === '/') {
          const now = Date.now();
          if (now - lastBackAttemptTs < 2000) {
            CapApp.exitApp();
          } else {
            lastBackAttemptTs = now;
            showToast?.('اضغط مرة أخرى للخروج', 'info');
          }
          return;
        }

        navigate('/admin');
      });
    } catch {
      // Ignore if App plugin listener cannot be attached
    }
  };

  setup();

  return () => {
    if (listenerHandle && typeof listenerHandle.remove === 'function') {
      listenerHandle.remove();
    }
  };
}

export async function exportCsvNativeOrWeb(csvContent, filename) {
  if (isNativePlatform()) {
    const written = await Filesystem.writeFile({
      path: filename,
      data: csvContent,
      directory: Directory.Cache,
      encoding: Encoding.UTF8
    });

    await Share.share({
      title: filename,
      text: 'ملف طلبات متجر معصم (CSV UTF-8)',
      url: written.uri,
      dialogTitle: 'مشاركة أو حفظ ملف الطلبات CSV'
    });
    return { native: true, uri: written.uri };
  }

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return { native: false };
}

export function openExternalUrl(url) {
  if (!url) return;
  if (url.startsWith('tel:') || url.startsWith('mailto:')) {
    window.location.href = url;
    return;
  }
  window.open(url, '_blank', 'noopener,noreferrer');
}

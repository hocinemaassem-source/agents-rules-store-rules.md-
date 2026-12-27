import { Capacitor } from '@capacitor/core';

/**
 * Dynamic Meta Pixel & TikTok Pixel Manager for MAASSEM STORE (متجر معصم)
 *
 * - Injects pixel scripts ONLY when valid IDs exist in `store_settings/main`.
 * - Fires `PageView` on route transitions, `ViewContent` on product pages,
 *   and `Purchase` ONLY after `createOrder` resolves successfully.
 * - PIXEL GUARD: Strictly disabled in `admin-apk` mode, on native Capacitor,
 *   and on `/preview*` or `/admin*` routes so owner previews never pollute ad analytics.
 */

let initializedMetaId = null;
let initializedTikTokId = null;

export function isPixelsBlocked() {
  if (import.meta.env.VITE_APP_MODE === 'admin-apk') {
    return true;
  }
  try {
    if (Capacitor.isNativePlatform()) {
      return true;
    }
  } catch {
    // Non-native environment
  }
  if (typeof window !== 'undefined') {
    const pathname = window.location.pathname || '';
    const hash = window.location.hash || '';
    if (
      pathname.startsWith('/preview') ||
      pathname.startsWith('/admin') ||
      hash.startsWith('#/preview') ||
      hash.startsWith('#/admin')
    ) {
      return true;
    }
  }
  return false;
}

function sanitizePixelId(raw) {
  const cleaned = String(raw || '').trim();
  if (!cleaned || !/^[A-Za-z0-9_-]{5,64}$/.test(cleaned)) {
    return '';
  }
  return cleaned;
}

function injectMetaPixel(pixelId) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (!pixelId || initializedMetaId === pixelId) return;

  if (!window.fbq) {
    const fbq = function (...args) {
      if (fbq.callMethod) {
        fbq.callMethod.apply(fbq, args);
      } else {
        fbq.queue.push(args);
      }
    };
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = '2.0';
    fbq.queue = [];
    window.fbq = fbq;
    window._fbq = fbq;

    const script = document.createElement('script');
    script.async = true;
    script.src = 'https://connect.facebook.net/en_US/fbevents.js';
    document.head.appendChild(script);
  }

  window.fbq('init', pixelId);
  initializedMetaId = pixelId;
}

function injectTikTokPixel(pixelId) {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  if (!pixelId || initializedTikTokId === pixelId) return;

  if (!window.ttq) {
    const methods = [
      'page',
      'track',
      'identify',
      'instances',
      'debug',
      'on',
      'off',
      'once',
      'ready',
      'alias',
      'group',
      'enableCookie',
      'disableCookie'
    ];
    const ttq = (window.ttq = window.ttq || []);
    ttq.methods = methods;
    ttq.setAndDefer = function (target, method) {
      target[method] = function (...args) {
        target.push([method, ...args]);
      };
    };
    for (let i = 0; i < methods.length; i += 1) {
      ttq.setAndDefer(ttq, methods[i]);
    }
    ttq.load = function (id) {
      const script = document.createElement('script');
      script.type = 'text/javascript';
      script.async = true;
      script.src = `https://analytics.tiktok.com/i18n/pixel/events.js?sdkid=${encodeURIComponent(id)}&lib=ttq`;
      document.head.appendChild(script);
    };
  }

  window.ttq.load(pixelId);
  initializedTikTokId = pixelId;
}

export function initPixels({ metaPixelId, tiktokPixelId } = {}) {
  if (isPixelsBlocked()) return;
  const validMeta = sanitizePixelId(metaPixelId);
  const validTikTok = sanitizePixelId(tiktokPixelId);

  if (validMeta) {
    injectMetaPixel(validMeta);
  }
  if (validTikTok) {
    injectTikTokPixel(validTikTok);
  }
}

export function trackPageView() {
  if (typeof window === 'undefined' || isPixelsBlocked()) return;
  if (initializedMetaId && typeof window.fbq === 'function') {
    window.fbq('track', 'PageView');
  }
  if (initializedTikTokId && window.ttq && typeof window.ttq.page === 'function') {
    window.ttq.page();
  }
}

export function trackViewContent(product) {
  if (typeof window === 'undefined' || !product || isPixelsBlocked()) return;
  const value = Number(product.price) || 0;

  if (initializedMetaId && typeof window.fbq === 'function') {
    window.fbq('track', 'ViewContent', {
      content_ids: [product.id],
      content_name: product.name,
      content_type: 'product',
      value,
      currency: 'DZD'
    });
  }

  if (initializedTikTokId && window.ttq && typeof window.ttq.track === 'function') {
    window.ttq.track('ViewContent', {
      content_id: product.id,
      content_name: product.name,
      content_type: 'product',
      value,
      currency: 'DZD'
    });
  }
}

export function trackPurchase(order) {
  if (typeof window === 'undefined' || !order || isPixelsBlocked()) return;
  const totalValue = Number(order.pricing?.total ?? order.total) || 0;
  const contentIds = (order.items || []).map((item) => item.id).filter(Boolean);
  const numItems = (order.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

  if (initializedMetaId && typeof window.fbq === 'function') {
    window.fbq('track', 'Purchase', {
      value: totalValue,
      currency: 'DZD',
      content_ids: contentIds,
      content_type: 'product',
      num_items: numItems
    });
  }

  if (initializedTikTokId && window.ttq && typeof window.ttq.track === 'function') {
    window.ttq.track('CompletePayment', {
      value: totalValue,
      currency: 'DZD',
      content_ids: contentIds,
      content_type: 'product',
      quantity: numItems
    });
  }
}

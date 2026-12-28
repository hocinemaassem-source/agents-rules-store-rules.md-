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
  const rawMeta = sanitizePixelId(metaPixelId);
  const validMeta = rawMeta === LEGACY_META_PIXEL_ID ? DEFAULT_META_PIXEL_ID : rawMeta;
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

// ======================================================
// LANDING PAGE (/p/:productId) DEDUPLICATED PIXEL HELPERS
// ======================================================

export const DEFAULT_META_PIXEL_ID = '1686111499961023';
export const DEFAULT_TIKTOK_PIXEL_ID = 'DCOQ6N3C77UD7OPE901G';
const LEGACY_META_PIXEL_ID = '1148554933417711';

const firedPurchaseIds = new Set();

function safeSessionGet(key) {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return null;
    return window.sessionStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSessionSet(key, val) {
  try {
    if (typeof window === 'undefined' || !window.sessionStorage) return;
    window.sessionStorage.setItem(key, val);
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

export function ensureLandingPixelsInitialized({ metaPixelId, tiktokPixelId } = {}) {
  if (typeof window === 'undefined' || isPixelsBlocked()) return;

  const candidateMeta = sanitizePixelId(metaPixelId);
  const resolvedMeta =
    candidateMeta && candidateMeta !== LEGACY_META_PIXEL_ID
      ? candidateMeta
      : DEFAULT_META_PIXEL_ID;

  const candidateTikTok = sanitizePixelId(tiktokPixelId);
  const resolvedTikTok = candidateTikTok || DEFAULT_TIKTOK_PIXEL_ID;

  try {
    injectMetaPixel(resolvedMeta);
  } catch {
    // Safe guard if Meta Pixel script is blocked
  }

  try {
    injectTikTokPixel(resolvedTikTok);
  } catch {
    // Safe guard if TikTok Pixel script is blocked
  }
}

export function trackLandingPageViewAndContent(product, pixelSettings = {}) {
  if (typeof window === 'undefined' || !product || isPixelsBlocked()) return;
  ensureLandingPixelsInitialized(pixelSettings);

  const value = Number(product.price) || 0;
  const contentId = String(product.id || '');
  const contentName = String(product.landingMarketingTitle || product.name || '');

  try {
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'PageView');
      window.fbq('track', 'ViewContent', {
        content_ids: contentId ? [contentId] : [],
        content_name: contentName,
        content_type: 'product',
        value,
        currency: 'DZD'
      });
    }
  } catch {
    // Safe guard if Meta Pixel script is blocked
  }

  try {
    if (window.ttq) {
      if (typeof window.ttq.page === 'function') {
        window.ttq.page();
      }
      if (typeof window.ttq.track === 'function') {
        window.ttq.track('ViewContent', {
          content_ids: contentId ? [contentId] : [],
          content_id: contentId,
          content_name: contentName,
          content_type: 'product',
          value,
          currency: 'DZD'
        });
      }
    }
  } catch {
    // Safe guard if TikTok Pixel script is blocked
  }
}

export function trackLandingInitiateCheckout(product, currentValue, pixelSettings = {}) {
  if (typeof window === 'undefined' || !product || isPixelsBlocked()) return;
  ensureLandingPixelsInitialized(pixelSettings);

  const value = Number(currentValue ?? product.price) || 0;
  const contentId = String(product.id || '');
  const contentName = String(product.landingMarketingTitle || product.name || '');

  try {
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'InitiateCheckout', {
        content_ids: contentId ? [contentId] : [],
        content_name: contentName,
        content_type: 'product',
        value,
        currency: 'DZD'
      });
    }
  } catch {
    // Safe guard if Meta Pixel script is blocked
  }

  try {
    if (window.ttq && typeof window.ttq.track === 'function') {
      window.ttq.track('InitiateCheckout', {
        content_ids: contentId ? [contentId] : [],
        content_id: contentId,
        content_name: contentName,
        content_type: 'product',
        value,
        currency: 'DZD'
      });
    }
  } catch {
    // Safe guard if TikTok Pixel script is blocked
  }
}

export function trackLandingPurchaseOnce(order, pixelSettings = {}) {
  if (typeof window === 'undefined' || !order || isPixelsBlocked()) return false;
  ensureLandingPixelsInitialized(pixelSettings);

  const orderId = String(order.orderId || order.id || '').trim();
  const storageKey = orderId ? `maassem_lp_purchase_${orderId}` : '';

  if (orderId && (firedPurchaseIds.has(orderId) || safeSessionGet(storageKey) === '1')) {
    return false;
  }

  const totalValue = Number(order.pricing?.total ?? order.total) || 0;
  const contentIds = (order.items || []).map((item) => item.id).filter(Boolean);
  const numItems = (order.items || []).reduce((sum, item) => sum + (Number(item.quantity) || 1), 0);

  if (orderId) {
    firedPurchaseIds.add(orderId);
    safeSessionSet(storageKey, '1');
  }

  try {
    if (typeof window.fbq === 'function') {
      window.fbq('track', 'Purchase', {
        value: totalValue,
        currency: 'DZD',
        content_ids: contentIds,
        content_type: 'product',
        num_items: numItems
      });
    }
  } catch {
    // Safe guard if Meta Pixel script is blocked
  }

  try {
    if (window.ttq && typeof window.ttq.track === 'function') {
      window.ttq.track('CompletePayment', {
        value: totalValue,
        currency: 'DZD',
        content_ids: contentIds,
        content_type: 'product',
        quantity: numItems
      });
    }
  } catch {
    // Safe guard if TikTok Pixel script is blocked
  }

  return true;
}

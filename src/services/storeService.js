import productsData from '../data/products.json';
import wilayasData from '../data/wilayas.json';

/**
 * MAASSEM STORE (متجر معصم) — Modular Data Service Layer (Phase 1)
 *
 * All product, wilaya, and order operations are isolated here so Phase 2
 * (Firebase Firestore & Firebase Auth) can replace the underlying transport
 * without rewriting UI components.
 *
 * NOTE ON WILAYAS 59–69:
 * Wilayas with codes "59" through "69" in `src/data/wilayas.json` are
 * customizable tariffs designed to be edited directly from the Admin Panel
 * in Phase 2 (Firestore `wilayas` collection).
 */

const ORDERS_STORAGE_KEY = 'maassem_store_orders_v1';
const COOLDOWN_STORAGE_KEY = 'maassem_store_last_order_ts_v1';
const COOLDOWN_DURATION_MS = 3 * 60 * 1000; // 3 minutes anti-duplicate cooldown

export const ALGERIAN_PHONE_REGEX = /^(05|06|07)[0-9]{8}$/;

export const PROMO_CODES = {
  WELCOME10: {
    code: 'WELCOME10',
    discountPercent: 10,
    label: 'خصم ترحيبي 10%'
  }
};

function safeGetStorage(key) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function safeSetStorage(key, value) {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return false;
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

function delay(ms = 120) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function formatDzd(amount) {
  const numeric = Number(amount) || 0;
  return `${numeric.toLocaleString('en-US')} د.ج`;
}

export function validateAlgerianPhone(rawPhone) {
  const cleaned = String(rawPhone || '').replace(/\s+/g, '');
  return ALGERIAN_PHONE_REGEX.test(cleaned);
}

export function validatePromoCode(rawCode) {
  const normalized = String(rawCode || '').trim().toUpperCase();
  if (!normalized) {
    return { valid: false, promo: null, message: '' };
  }
  const match = PROMO_CODES[normalized];
  if (!match) {
    return {
      valid: false,
      promo: null,
      message: 'كود الخصم غير صالح. جرب كود WELCOME10 للحصول على 10% خصم.'
    };
  }
  return {
    valid: true,
    promo: match,
    message: `تم تفعيل كود ${match.code} (${match.label}) بنجاح!`
  };
}

export function getCooldownRemainingMs() {
  const raw = safeGetStorage(COOLDOWN_STORAGE_KEY);
  if (!raw) return 0;
  const lastTs = Number(raw);
  if (!Number.isFinite(lastTs)) return 0;
  const elapsed = Date.now() - lastTs;
  return elapsed < COOLDOWN_DURATION_MS ? COOLDOWN_DURATION_MS - elapsed : 0;
}

export function generateOrderId() {
  const randomPart = Math.floor(1000 + Math.random() * 9000);
  return `MS-${randomPart}`;
}

export async function getProducts() {
  await delay(140);
  return productsData.map((item) => ({ ...item }));
}

export async function getProductById(productId) {
  await delay(100);
  const found = productsData.find((item) => item.id === productId);
  return found ? { ...found } : null;
}

export async function getWilayas() {
  await delay(80);
  // Wilayas 59–69 are customizable tariffs editable from Admin in Phase 2.
  return wilayasData
    .filter((w) => w.active)
    .map((w) => ({
      ...w,
      isCustomizablePhase2Tariff: Number(w.code) >= 59
    }));
}

export async function getLocalOrders() {
  await delay(80);
  const raw = safeGetStorage(ORDERS_STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function createOrder(orderPayload) {
  await delay(180);

  const remainingMs = getCooldownRemainingMs();
  if (remainingMs > 0) {
    const seconds = Math.ceil(remainingMs / 1000);
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    throw new Error(
      `لحمايتك من تكرار الطلبات بالخطأ، يرجى الانتظار ${mins > 0 ? `${mins} دقيقة و` : ''}${secs} ثانية قبل إرسال طلب جديد.`
    );
  }

  const cleanedPhone = String(orderPayload.phone || '').replace(/\s+/g, '');
  if (!validateAlgerianPhone(cleanedPhone)) {
    throw new Error('يرجى إدخال رقم هاتف جزائري صحيح مكون من 10 أرقام يبدأ بـ 05 أو 06 أو 07.');
  }

  if (!orderPayload.fullName || orderPayload.fullName.trim().length < 3) {
    throw new Error('يرجى إدخال الاسم الكامل (3 أحرف على الأقل).');
  }

  if (!orderPayload.wilayaCode) {
    throw new Error('يرجى اختيار الولاية.');
  }

  if (!orderPayload.commune || orderPayload.commune.trim().length < 2) {
    throw new Error('يرجى إدخال البلدية أو العنوان.');
  }

  const order = {
    orderId: generateOrderId(),
    createdAt: new Date().toISOString(),
    status: 'pending_confirmation',
    customer: {
      fullName: orderPayload.fullName.trim(),
      phone: cleanedPhone,
      wilayaCode: orderPayload.wilayaCode,
      wilayaName: orderPayload.wilayaName,
      commune: orderPayload.commune.trim()
    },
    deliveryType: orderPayload.deliveryType, // 'desk' | 'home'
    items: orderPayload.items,
    pricing: {
      subtotal: orderPayload.subtotal,
      deliveryPrice: orderPayload.deliveryPrice,
      discountAmount: orderPayload.discountAmount,
      promoCode: orderPayload.promoCode || null,
      total: orderPayload.total
    }
  };

  const existing = await getLocalOrders();
  const updated = [order, ...existing].slice(0, 30);
  safeSetStorage(ORDERS_STORAGE_KEY, JSON.stringify(updated));
  safeSetStorage(COOLDOWN_STORAGE_KEY, String(Date.now()));

  return order;
}

export function getWhatsAppNumber() {
  const configured = import.meta.env.VITE_WHATSAPP_NUMBER;
  return String(configured || '213500000000').replace(/[^\d]/g, '');
}

export function buildWhatsAppOrderUrl(order) {
  const phone = getWhatsAppNumber();
  const deliveryLabel =
    order.deliveryType === 'desk' ? 'مكتب التوصيل (Stop Desk)' : 'توصيل للمنزل (Home Delivery)';

  const itemsText = order.items
    .map((item, idx) => {
      const variantParts = [item.color, item.size].filter(Boolean).join(' / ');
      return `${idx + 1}. ${item.name}${variantParts ? ` (${variantParts})` : ''} × ${item.quantity} = ${formatDzd(item.price * item.quantity)}`;
    })
    .join('\n');

  const lines = [
    `السلام عليكم متجر معصم (MAASSEM STORE)`,
    `أرغب في تأكيد طلبي رقم: ${order.orderId}`,
    ``,
    `الاسم: ${order.customer.fullName}`,
    `الهاتف: ${order.customer.phone}`,
    `الولاية: ${order.customer.wilayaCode} - ${order.customer.wilayaName}`,
    `البلدية: ${order.customer.commune}`,
    `نوع التوصيل: ${deliveryLabel}`,
    ``,
    `المنتجات:`,
    itemsText,
    ``,
    `المجموع الفرعي: ${formatDzd(order.pricing.subtotal)}`,
    `سعر التوصيل: ${formatDzd(order.pricing.deliveryPrice)}`,
    order.pricing.discountAmount > 0
      ? `الخصم (${order.pricing.promoCode}): -${formatDzd(order.pricing.discountAmount)}`
      : null,
    `المجموع النهائي للدفع عند الاستلام: ${formatDzd(order.pricing.total)}`
  ].filter((line) => line !== null);

  return `https://wa.me/${phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function buildGeneralWhatsAppUrl() {
  const phone = getWhatsAppNumber();
  const text = 'السلام عليكم متجر معصم (MAASSEM STORE)، لدي استفسار حول المنتجات والتوصيل.';
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

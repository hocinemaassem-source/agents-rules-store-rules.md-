import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch
} from 'firebase/firestore';
import productsData from '../data/products.json';
import wilayasData from '../data/wilayas.json';
import { db, isFirebaseConfigured } from '../lib/firebase';

/**
 * MAASSEM STORE (متجر معصم) — Modular Data Service Layer (Phase 2)
 *
 * Transparently connects to Firebase Firestore when `isFirebaseConfigured === true`,
 * and falls back gracefully to Phase 1 local JSON + localStorage when env vars are
 * missing or collections have not been seeded yet.
 *
 * NOTE ON WILAYAS 59–69:
 * Wilayas with codes "59" through "69" in `src/data/wilayas.json` are
 * customizable tariffs editable directly from `/admin` -> التوصيل (`shipping_rates`).
 */

const ORDERS_STORAGE_KEY = 'maassem_store_orders_v1';
const COOLDOWN_STORAGE_KEY = 'maassem_store_last_order_ts_v1';
const COOLDOWN_DURATION_MS = 3 * 60 * 1000; // 3 minutes anti-duplicate cooldown

export const ALGERIAN_PHONE_REGEX = /^(05|06|07)[0-9]{8}$/;

export const ORDER_STATUSES = ['جديد', 'مؤكد', 'قيد التوصيل', 'مكتمل', 'ملغى'];

export const DEFAULT_STORE_SETTINGS = {
  whatsappNumber: String(import.meta.env.VITE_WHATSAPP_NUMBER || '213500000000').replace(
    /[^\d]/g,
    ''
  ),
  announcementText: 'توصيل سريع إلى 69 ولاية • الدفع عند الاستلام • معاينة قبل الدفع',
  promoCode: 'WELCOME10',
  promoDiscountPercent: 10,
  metaPixelId: '',
  tiktokPixelId: ''
};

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

function delay(ms = 90) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalizeTimestamp(ts) {
  if (!ts) return new Date().toISOString();
  if (typeof ts === 'string') return ts;
  if (typeof ts?.toDate === 'function') return ts.toDate().toISOString();
  if (typeof ts?.seconds === 'number') return new Date(ts.seconds * 1000).toISOString();
  return new Date().toISOString();
}

function normalizeProduct(raw, docId) {
  const images = Array.isArray(raw.images) && raw.images.length > 0
    ? raw.images.filter(Boolean)
    : raw.image
      ? [raw.image]
      : ['/products/watch-ultra.svg'];

  const price = Number(raw.price) || 0;
  const oldPrice = Number(raw.oldPrice) || 0;
  const computedDiscount =
    oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;

  return {
    ...raw,
    id: docId || raw.id,
    name: raw.name || '',
    shortName: raw.shortName || raw.name || '',
    category: raw.category || 'إكسسوارات',
    price,
    oldPrice,
    discountPercent:
      raw.discountPercent !== undefined ? Number(raw.discountPercent) : computedDiscount,
    rating: Number(raw.rating) || 4.8,
    reviewsCount: Number(raw.reviewsCount) || 24,
    stock: Number(raw.stock ?? 10),
    active: raw.active !== false,
    image: images[0],
    images,
    variants: {
      colors: Array.isArray(raw.variants?.colors) ? raw.variants.colors : [],
      sizes: Array.isArray(raw.variants?.sizes) ? raw.variants.sizes : []
    },
    description: raw.description || '',
    features: Array.isArray(raw.features) ? raw.features : []
  };
}

function normalizeOrder(raw, docId) {
  const customerName = raw.customerName || raw.customer?.fullName || '';
  const phone = raw.phone || raw.customer?.phone || '';
  const wilayaCode = raw.wilayaCode || raw.customer?.wilayaCode || '';
  const wilayaName = raw.wilayaName || raw.customer?.wilayaName || '';
  const commune = raw.commune || raw.customer?.commune || '';
  const subtotal = Number(raw.subtotal ?? raw.pricing?.subtotal ?? 0);
  const deliveryPrice = Number(raw.deliveryPrice ?? raw.pricing?.deliveryPrice ?? 0);
  const discountAmount = Number(raw.discountAmount ?? raw.pricing?.discountAmount ?? 0);
  const promoCode = raw.promoCode ?? raw.pricing?.promoCode ?? null;
  const total = Number(raw.total ?? raw.pricing?.total ?? 0);
  const status = ORDER_STATUSES.includes(raw.status) ? raw.status : 'جديد';

  return {
    id: docId || raw.id || raw.orderId,
    orderId: raw.orderId || docId || generateOrderId(),
    createdAt: normalizeTimestamp(raw.createdAt),
    status,
    customerName,
    phone,
    wilayaCode,
    wilayaName,
    commune,
    deliveryType: raw.deliveryType || 'desk',
    items: Array.isArray(raw.items) ? raw.items : [],
    subtotal,
    deliveryPrice,
    discountAmount,
    promoCode,
    total,
    customer: {
      fullName: customerName,
      phone,
      wilayaCode,
      wilayaName,
      commune
    },
    pricing: {
      subtotal,
      deliveryPrice,
      discountAmount,
      promoCode,
      total
    }
  };
}

export function formatDzd(amount) {
  const numeric = Number(amount) || 0;
  return `${numeric.toLocaleString('en-US')} د.ج`;
}

export function validateAlgerianPhone(rawPhone) {
  const cleaned = String(rawPhone || '').replace(/\s+/g, '');
  return ALGERIAN_PHONE_REGEX.test(cleaned);
}

export function formatAlgerianPhoneForWhatsApp(rawPhone) {
  const digits = String(rawPhone || '').replace(/[^\d]/g, '');
  if (/^0(5|6|7)\d{8}$/.test(digits)) {
    return `213${digits.slice(1)}`;
  }
  if (/^213(5|6|7)\d{8}$/.test(digits)) {
    return digits;
  }
  return digits;
}

export function validatePromoCode(rawCode, settings = DEFAULT_STORE_SETTINGS) {
  const normalized = String(rawCode || '').trim().toUpperCase();
  if (!normalized) {
    return { valid: false, promo: null, message: '' };
  }

  const configuredCode = String(settings?.promoCode || 'WELCOME10').trim().toUpperCase();
  const configuredPercent = Number(settings?.promoDiscountPercent ?? 10);

  if (configuredCode && configuredPercent > 0 && normalized === configuredCode) {
    const promo = {
      code: configuredCode,
      discountPercent: configuredPercent,
      label: `خصم ${configuredPercent}%`
    };
    return {
      valid: true,
      promo,
      message: `تم تفعيل كود ${promo.code} (${promo.label}) بنجاح!`
    };
  }

  const fallbackMatch = PROMO_CODES[normalized];
  if (fallbackMatch) {
    return {
      valid: true,
      promo: fallbackMatch,
      message: `تم تفعيل كود ${fallbackMatch.code} (${fallbackMatch.label}) بنجاح!`
    };
  }

  return {
    valid: false,
    promo: null,
    message: `كود الخصم غير صالح. جرب كود ${configuredCode || 'WELCOME10'} للحصول على ${configuredPercent || 10}% خصم.`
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

export async function getStoreSettings() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, 'store_settings', 'main'));
      if (snap.exists()) {
        const data = snap.data();
        return {
          ...DEFAULT_STORE_SETTINGS,
          ...data,
          whatsappNumber: String(
            data.whatsappNumber || DEFAULT_STORE_SETTINGS.whatsappNumber
          ).replace(/[^\d]/g, ''),
          promoDiscountPercent: Number(
            data.promoDiscountPercent ?? DEFAULT_STORE_SETTINGS.promoDiscountPercent
          )
        };
      }
    } catch {
      // Graceful fallback to defaults
    }
  }
  return { ...DEFAULT_STORE_SETTINGS };
}

export async function getProducts() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, 'products'));
      if (!snap.empty) {
        return snap.docs
          .map((d) => normalizeProduct(d.data(), d.id))
          .filter((item) => item.active !== false);
      }
    } catch {
      // Graceful fallback to local seed data
    }
  }
  await delay(90);
  return productsData.map((item) => normalizeProduct(item, item.id));
}

export async function getProductById(productId) {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDoc(doc(db, 'products', productId));
      if (snap.exists()) {
        return normalizeProduct(snap.data(), snap.id);
      }
    } catch {
      // Graceful fallback to local seed data
    }
  }
  await delay(70);
  const found = productsData.find((item) => item.id === productId);
  return found ? normalizeProduct(found, found.id) : null;
}

export async function getWilayas() {
  if (isFirebaseConfigured && db) {
    try {
      const snap = await getDocs(collection(db, 'shipping_rates'));
      if (!snap.empty) {
        return snap.docs
          .map((d) => {
            const w = d.data();
            const code = String(w.code || d.id).padStart(2, '0');
            return {
              ...w,
              code,
              desk_price: Number(w.desk_price) || 0,
              home_price: Number(w.home_price) || 0,
              active: w.active !== false,
              isCustomizablePhase2Tariff: Number(code) >= 59
            };
          })
          .filter((w) => w.active)
          .sort((a, b) => Number(a.code) - Number(b.code));
      }
    } catch {
      // Graceful fallback to local 69 wilayas JSON
    }
  }

  await delay(60);
  // Wilayas 59–69 are customizable tariffs editable from Admin in Phase 2.
  return wilayasData
    .filter((w) => w.active)
    .map((w) => ({
      ...w,
      isCustomizablePhase2Tariff: Number(w.code) >= 59
    }));
}

export async function getLocalOrders() {
  await delay(60);
  const raw = safeGetStorage(ORDERS_STORAGE_KEY);
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map((o) => normalizeOrder(o, o.id)) : [];
  } catch {
    return [];
  }
}

export async function createOrder(orderPayload) {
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

  if (!orderPayload.fullName || orderPayload.fullName.trim().length < 2) {
    throw new Error('يرجى إدخال الاسم الكامل (حرفان على الأقل).');
  }

  if (!orderPayload.wilayaCode) {
    throw new Error('يرجى اختيار الولاية.');
  }

  if (!orderPayload.commune || orderPayload.commune.trim().length < 2) {
    throw new Error('يرجى إدخال البلدية أو العنوان.');
  }

  const orderId = generateOrderId();
  const nowIso = new Date().toISOString();

  const firestoreDocPayload = {
    orderId,
    status: 'جديد',
    customerName: orderPayload.fullName.trim(),
    phone: cleanedPhone,
    wilayaCode: String(orderPayload.wilayaCode),
    wilayaName: String(orderPayload.wilayaName || ''),
    commune: orderPayload.commune.trim(),
    deliveryType: orderPayload.deliveryType || 'desk',
    items: orderPayload.items,
    subtotal: Number(orderPayload.subtotal) || 0,
    deliveryPrice: Number(orderPayload.deliveryPrice) || 0,
    discountAmount: Number(orderPayload.discountAmount) || 0,
    promoCode: orderPayload.promoCode || null,
    total: Number(orderPayload.total) || 0,
    createdAt: serverTimestamp()
  };

  let savedDocId = orderId;

  if (isFirebaseConfigured && db) {
    const docRef = await addDoc(collection(db, 'orders'), firestoreDocPayload);
    savedDocId = docRef.id;
  } else {
    await delay(140);
  }

  const normalized = normalizeOrder(
    {
      ...firestoreDocPayload,
      createdAt: nowIso
    },
    savedDocId
  );

  // Also keep recent customer history in localStorage for Demo Orders modal & cooldown
  const existing = await getLocalOrders();
  const updated = [normalized, ...existing].slice(0, 30);
  safeSetStorage(ORDERS_STORAGE_KEY, JSON.stringify(updated));
  safeSetStorage(COOLDOWN_STORAGE_KEY, String(Date.now()));

  return normalized;
}

// ======================================================
// ADMIN CRUD OPERATIONS (Firestore, Auth-Protected)
// ======================================================

function assertFirebaseReady() {
  if (!isFirebaseConfigured || !db) {
    throw new Error('Firebase غير مفعل حالياً. أضف متغيرات البيئة VITE_FIREBASE_* أولاً.');
  }
}

export async function getAllProductsAdmin() {
  assertFirebaseReady();
  const snap = await getDocs(collection(db, 'products'));
  return snap.docs
    .map((d) => normalizeProduct(d.data(), d.id))
    .sort((a, b) => a.name.localeCompare(b.name, 'ar'));
}

export async function saveProductAdmin(productInput) {
  assertFirebaseReady();
  const id =
    productInput.id?.trim() ||
    `ms-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;

  const price = Number(productInput.price) || 0;
  const oldPrice = Number(productInput.oldPrice) || 0;
  const discountPercent =
    oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0;

  const images = (productInput.images || []).map((u) => String(u).trim()).filter(Boolean);
  const primaryImage = images[0] || '/products/watch-ultra.svg';

  const payload = {
    id,
    name: String(productInput.name || '').trim(),
    shortName: String(productInput.shortName || productInput.name || '').trim(),
    category: String(productInput.category || 'ساعات').trim(),
    price,
    oldPrice,
    discountPercent,
    rating: Number(productInput.rating) || 4.8,
    reviewsCount: Number(productInput.reviewsCount) || 12,
    stock: Math.max(0, Number(productInput.stock) || 0),
    badge: String(productInput.badge || '').trim(),
    active: productInput.active !== false,
    image: primaryImage,
    images: images.length > 0 ? images : [primaryImage],
    variants: {
      colors: Array.isArray(productInput.variants?.colors) ? productInput.variants.colors : [],
      sizes: Array.isArray(productInput.variants?.sizes) ? productInput.variants.sizes : []
    },
    description: String(productInput.description || '').trim(),
    features: Array.isArray(productInput.features) ? productInput.features : [],
    updatedAt: serverTimestamp()
  };

  await setDoc(doc(db, 'products', id), payload, { merge: true });
  return normalizeProduct(payload, id);
}

export async function toggleProductActiveAdmin(productId, active) {
  assertFirebaseReady();
  await updateDoc(doc(db, 'products', productId), {
    active: Boolean(active),
    updatedAt: serverTimestamp()
  });
}

export async function deleteProductAdmin(productId) {
  assertFirebaseReady();
  await deleteDoc(doc(db, 'products', productId));
}

export async function getAllOrdersAdmin() {
  assertFirebaseReady();
  const q = query(collection(db, 'orders'), orderBy('createdAt', 'desc'));
  const snap = await getDocs(q);
  return snap.docs.map((d) => normalizeOrder(d.data(), d.id));
}

export async function updateOrderStatusAdmin(orderDocId, status) {
  assertFirebaseReady();
  if (!ORDER_STATUSES.includes(status)) {
    throw new Error('حالة الطلب غير صالحة.');
  }
  await updateDoc(doc(db, 'orders', orderDocId), {
    status,
    updatedAt: serverTimestamp()
  });
}

export async function deleteOrderAdmin(orderDocId) {
  assertFirebaseReady();
  await deleteDoc(doc(db, 'orders', orderDocId));
}

export async function getAllWilayasAdmin() {
  assertFirebaseReady();
  const snap = await getDocs(collection(db, 'shipping_rates'));
  return snap.docs
    .map((d) => {
      const w = d.data();
      const code = String(w.code || d.id).padStart(2, '0');
      return {
        ...w,
        code,
        desk_price: Number(w.desk_price) || 0,
        home_price: Number(w.home_price) || 0,
        active: w.active !== false
      };
    })
    .sort((a, b) => Number(a.code) - Number(b.code));
}

export async function updateWilayaRateAdmin(code, { desk_price, home_price, active, name_ar }) {
  assertFirebaseReady();
  const padded = String(code).padStart(2, '0');
  await setDoc(
    doc(db, 'shipping_rates', padded),
    {
      code: padded,
      ...(name_ar ? { name_ar } : {}),
      desk_price: Math.max(0, Number(desk_price) || 0),
      home_price: Math.max(0, Number(home_price) || 0),
      active: Boolean(active),
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );
}

export async function bulkUpdateWilayaRatesAdmin(wilayasList) {
  assertFirebaseReady();
  const batch = writeBatch(db);
  wilayasList.forEach((w) => {
    const padded = String(w.code).padStart(2, '0');
    batch.set(
      doc(db, 'shipping_rates', padded),
      {
        code: padded,
        name_ar: w.name_ar,
        desk_price: Math.max(0, Number(w.desk_price) || 0),
        home_price: Math.max(0, Number(w.home_price) || 0),
        active: Boolean(w.active),
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
  });
  await batch.commit();
}

export async function saveStoreSettingsAdmin(settings) {
  assertFirebaseReady();
  const payload = {
    whatsappNumber: String(settings.whatsappNumber || '').replace(/[^\d]/g, ''),
    announcementText: String(settings.announcementText || '').trim(),
    promoCode: String(settings.promoCode || '').trim().toUpperCase(),
    promoDiscountPercent: Math.min(90, Math.max(0, Number(settings.promoDiscountPercent) || 0)),
    metaPixelId: String(settings.metaPixelId || '').trim(),
    tiktokPixelId: String(settings.tiktokPixelId || '').trim(),
    updatedAt: serverTimestamp()
  };
  await setDoc(doc(db, 'store_settings', 'main'), payload, { merge: true });
  return payload;
}

export async function seedInitialData() {
  assertFirebaseReady();
  const batch = writeBatch(db);

  productsData.forEach((prod) => {
    batch.set(
      doc(db, 'products', prod.id),
      {
        ...prod,
        active: true,
        images: [prod.image],
        createdAt: serverTimestamp()
      },
      { merge: true }
    );
  });

  wilayasData.forEach((w) => {
    const code = String(w.code).padStart(2, '0');
    batch.set(
      doc(db, 'shipping_rates', code),
      {
        code,
        name_ar: w.name_ar,
        desk_price: Number(w.desk_price) || 0,
        home_price: Number(w.home_price) || 0,
        active: w.active !== false,
        updatedAt: serverTimestamp()
      },
      { merge: true }
    );
  });

  batch.set(
    doc(db, 'store_settings', 'main'),
    {
      ...DEFAULT_STORE_SETTINGS,
      updatedAt: serverTimestamp()
    },
    { merge: true }
  );

  await batch.commit();
  return {
    productsCount: productsData.length,
    wilayasCount: wilayasData.length
  };
}

// ======================================================
// WHATSAPP & UTF-8 BOM CSV EXPORT HELPERS
// ======================================================

export function getWhatsAppNumber(overrideNumber) {
  const configured = overrideNumber || import.meta.env.VITE_WHATSAPP_NUMBER;
  return String(configured || '213500000000').replace(/[^\d]/g, '');
}

export function buildWhatsAppOrderUrl(order, storeWhatsAppNumber) {
  const phone = getWhatsAppNumber(storeWhatsAppNumber);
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

export function buildAdminCustomerWhatsAppUrl(order) {
  const intlPhone = formatAlgerianPhoneForWhatsApp(order.phone || order.customer?.phone);
  const deliveryLabel =
    order.deliveryType === 'desk' ? 'مكتب التوصيل (Stop Desk)' : 'توصيل للمنزل';
  const productsSummary = (order.items || [])
    .map((it) => `${it.shortName || it.name} × ${it.quantity}`)
    .join(' + ');

  const text = [
    `السلام عليكم ${order.customerName}، معك فريق متجر معصم (MAASSEM STORE).`,
    `نؤكد استلام طلبك رقم ${order.orderId}:`,
    `المنتج: ${productsSummary}`,
    `العنوان: ${order.wilayaCode} - ${order.wilayaName} (${order.commune}) — ${deliveryLabel}`,
    `المبلغ عند الاستلام: ${formatDzd(order.total)}`,
    `يرجى الرد بـ "نعم" لتأكيد الشحن فوراً. شكراً لثقتك!`
  ].join('\n');

  return `https://wa.me/${intlPhone}?text=${encodeURIComponent(text)}`;
}

export function buildGeneralWhatsAppUrl(storeWhatsAppNumber) {
  const phone = getWhatsAppNumber(storeWhatsAppNumber);
  const text = 'السلام عليكم متجر معصم (MAASSEM STORE)، لدي استفسار حول المنتجات والتوصيل.';
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

function escapeCsvCell(value) {
  const str = String(value ?? '').replace(/\r?\n/g, ' ');
  if (/[",]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function exportOrdersToCsv(orders, filenamePrefix = 'maassem-orders') {
  const headers = [
    'OrderID',
    'Date',
    'CustomerName',
    'Phone',
    'Wilaya',
    'Commune',
    'DeliveryType',
    'Products',
    'Total',
    'Status'
  ];

  const rows = orders.map((order) => {
    const dateStr = new Date(order.createdAt).toLocaleString('fr-DZ', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
    const deliveryLabel = order.deliveryType === 'desk' ? 'Stop Desk' : 'Home Delivery';
    const productsLabel = (order.items || [])
      .map((it) => {
        const variant = [it.color, it.size].filter(Boolean).join('/');
        return `${it.shortName || it.name}${variant ? ` (${variant})` : ''} x${it.quantity}`;
      })
      .join(' | ');

    return [
      order.orderId,
      dateStr,
      order.customerName,
      order.phone,
      `${order.wilayaCode} - ${order.wilayaName}`,
      order.commune,
      deliveryLabel,
      productsLabel,
      order.total,
      order.status
    ].map(escapeCsvCell);
  });

  // Prefix with UTF-8 BOM (\uFEFF) so Arabic opens cleanly in Excel, Yalidine, and ZR Express
  const csvContent =
    '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\r\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const stamp = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `${filenamePrefix}-${stamp}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

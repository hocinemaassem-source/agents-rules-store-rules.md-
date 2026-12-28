/**
 * MAASSEM STORE (متجر معصم) — Safe Asset Resolution & Studio SVG Fallback
 * Ensures local assets resolve cleanly in both Vercel (base: "/") and Capacitor APK (base: "./"),
 * and guarantees a broken image icon NEVER appears on product cards or detail pages.
 */

export function resolveAssetUrl(url) {
  if (!url) return '';
  const trimmed = String(url).trim();
  if (/^(https?:|data:|blob:)/i.test(trimmed)) return trimmed;
  const clean = trimmed.replace(/^\.?\//, '');
  const base = import.meta.env.BASE_URL || '/';
  return `${base.endsWith('/') ? base : `${base}/`}${clean}`;
}

export function optimizeCloudinaryUrl(url, transform = 'f_auto,q_auto,w_800') {
  const resolved = resolveAssetUrl(url);
  if (!resolved || !resolved.includes('/upload/')) return resolved;

  const [prefix, rest] = resolved.split('/upload/');
  if (!rest) return resolved;

  const firstSegment = rest.split('/')[0] || '';
  const hasTransforms = /(^|,)(f_|q_|w_|h_|c_|dpr_|ar_)/.test(firstSegment);
  if (hasTransforms) return resolved;

  return `${prefix}/upload/${transform}/${rest}`;
}

function escapeXml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

export function buildInlineStudioFallbackSvg(productName = 'MAASSEM STORE', category = 'متجر معصم') {
  const safeName = escapeXml(String(productName).slice(0, 34));
  const safeCat = escapeXml(String(category).slice(0, 24));
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600" width="600" height="600">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#272017"/>
      <stop offset="100%" stop-color="#141414"/>
    </linearGradient>
  </defs>
  <rect width="600" height="600" fill="url(#g)"/>
  <rect x="28" y="28" width="544" height="544" rx="28" fill="none" stroke="#C97A2B" stroke-opacity="0.4" stroke-width="2"/>
  <circle cx="300" cy="215" r="76" fill="#C97A2B" fill-opacity="0.14" stroke="#C97A2B" stroke-width="2.5"/>
  <text x="300" y="226" text-anchor="middle" fill="#FDE68A" font-family="Cairo, Arial, sans-serif" font-size="28" font-weight="800">MS</text>
  <text x="300" y="340" text-anchor="middle" fill="#C97A2B" font-family="Cairo, Arial, sans-serif" font-size="18" font-weight="700">${safeCat}</text>
  <text x="300" y="395" text-anchor="middle" fill="#F8F7F4" font-family="Cairo, Arial, sans-serif" font-size="24" font-weight="800">${safeName}</text>
  <text x="300" y="510" text-anchor="middle" fill="#A8A29E" font-family="Cairo, Arial, sans-serif" font-size="16" font-weight="700">MAASSEM STORE • متجر معصم</text>
</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function handleProductImageError(event, product) {
  const img = event?.currentTarget;
  if (!img || img.dataset.fallbackApplied === '1') return;
  img.dataset.fallbackApplied = '1';
  img.src = buildInlineStudioFallbackSvg(product?.shortName || product?.name, product?.category);
}

/**
 * Cloudinary Unsigned Image Upload + Client-Side WebP Compression
 * Zero extra SDKs — uses HTML5 Canvas + native fetch + FormData.
 */

const CLOUD_NAME = String(import.meta.env.VITE_CLOUDINARY_CLOUD_NAME || '').trim();
const UPLOAD_PRESET = String(import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET || '').trim();

const MAX_DIMENSION = 1200;
const DEFAULT_QUALITY = 0.8;
const MAX_UPLOAD_BYTES = 2 * 1024 * 1024; // 2MB hard guard

export const isCloudinaryConfigured = Boolean(CLOUD_NAME && UPLOAD_PRESET);

function loadImageFromFile(file) {
  return new Promise((resolve, reject) => {
    const objectUrl = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error('تعذر قراءة ملف الصورة. تأكد من أنه ملف صورة صالح.'));
    };
    img.src = objectUrl;
  });
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) {
          reject(new Error('فشل ضغط الصورة في المتصفح.'));
          return;
        }
        resolve(blob);
      },
      type,
      quality
    );
  });
}

export async function compressImageToWebP(
  file,
  { maxDimension = MAX_DIMENSION, quality = DEFAULT_QUALITY, maxBytes = MAX_UPLOAD_BYTES } = {}
) {
  if (!file || !file.type?.startsWith('image/')) {
    throw new Error('يرجى اختيار ملف صورة صالح (JPG, PNG, WebP).');
  }

  const img = await loadImageFromFile(file);
  let targetWidth = img.naturalWidth || img.width;
  let targetHeight = img.naturalHeight || img.height;

  if (targetWidth > maxDimension || targetHeight > maxDimension) {
    if (targetWidth >= targetHeight) {
      targetHeight = Math.round((targetHeight * maxDimension) / targetWidth);
      targetWidth = maxDimension;
    } else {
      targetWidth = Math.round((targetWidth * maxDimension) / targetHeight);
      targetHeight = maxDimension;
    }
  }

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, targetWidth);
  canvas.height = Math.max(1, targetHeight);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('المتصفح لا يدعم ضغط الصور عبر Canvas.');
  }

  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

  let currentQuality = quality;
  let blob = await canvasToBlob(canvas, 'image/webp', currentQuality);

  // If WebP is unsupported by an older browser, fallback to JPEG
  if (blob.type !== 'image/webp' && blob.size > maxBytes) {
    blob = await canvasToBlob(canvas, 'image/jpeg', currentQuality);
  }

  while (blob.size > maxBytes && currentQuality > 0.45) {
    currentQuality = Number((currentQuality - 0.1).toFixed(2));
    blob = await canvasToBlob(canvas, blob.type || 'image/webp', currentQuality);
  }

  if (blob.size > maxBytes) {
    throw new Error('حجم الصورة بعد الضغط ما زال أكبر من 2 ميغابايت. يرجى اختيار صورة أصغر.');
  }

  const ext = blob.type === 'image/webp' ? 'webp' : 'jpg';
  const baseName = (file.name || 'product').replace(/\.[^.]+$/, '');
  return new File([blob], `${baseName}.${ext}`, { type: blob.type });
}

export async function uploadImageToCloudinary(file, onProgress) {
  if (!isCloudinaryConfigured) {
    throw new Error(
      'إعدادات Cloudinary غير مكتملة. أضف VITE_CLOUDINARY_CLOUD_NAME و VITE_CLOUDINARY_UPLOAD_PRESET في ملف البيئة أو Vercel، أو الصق رابط الصورة مباشرة.'
    );
  }

  onProgress?.({ stage: 'compressing', percent: 25, label: 'جاري ضغط الصورة إلى WebP...' });
  const compressedFile = await compressImageToWebP(file);

  onProgress?.({ stage: 'uploading', percent: 65, label: 'جاري رفع الصورة إلى Cloudinary...' });

  const formData = new FormData();
  formData.append('file', compressedFile);
  formData.append('upload_preset', UPLOAD_PRESET);
  formData.append('folder', 'maassem-store/products');

  const endpoint = `https://api.cloudinary.com/v1_1/${encodeURIComponent(CLOUD_NAME)}/image/upload`;

  let response;
  try {
    response = await fetch(endpoint, {
      method: 'POST',
      body: formData
    });
  } catch {
    throw new Error('تعذر الاتصال بخادم Cloudinary. تحقق من اتصالك بالإنترنت وحاول مجدداً.');
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok || !data?.secure_url) {
    const apiMsg = data?.error?.message;
    throw new Error(
      apiMsg
        ? `فشل رفع الصورة إلى Cloudinary: ${apiMsg}`
        : 'فشل رفع الصورة إلى Cloudinary. تحقق من اسم الحساب و Unsigned Upload Preset.'
    );
  }

  onProgress?.({ stage: 'done', percent: 100, label: 'تم رفع الصورة بنجاح' });

  return {
    url: data.secure_url,
    width: data.width,
    height: data.height,
    bytes: data.bytes,
    format: data.format
  };
}

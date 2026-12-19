import { ProcessedLogoAsset } from '../types';

const ALLOWED_MIME_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);
const MAX_RAW_FILE_BYTES = 5 * 1024 * 1024; // 5 MB raw upload cap
const MAX_DATA_URL_LENGTH = 360000; // Well within 450k Firestore rule limit

function loadImageElement(objectUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error('Could not decode the selected image file.'));
    img.src = objectUrl;
  });
}

/**
 * Validates and safely re-encodes an uploaded raster logo image (PNG/JPG/WEBP)
 * via HTML5 Canvas to strip metadata/EXIF and enforce safe dimensions & size.
 */
export async function processUploadedLogo(file: File): Promise<ProcessedLogoAsset> {
  if (!ALLOWED_MIME_TYPES.has(file.type)) {
    throw new Error('Please upload a PNG, JPG, or WEBP logo file.');
  }

  if (file.size <= 0 || file.size > MAX_RAW_FILE_BYTES) {
    throw new Error('Logo file size must be under 5 MB.');
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await loadImageElement(objectUrl);
    if (!img.naturalWidth || !img.naturalHeight) {
      throw new Error('Invalid image dimensions.');
    }

    const attempts = [
      { maxDim: 720, mime: file.type === 'image/jpeg' ? 'image/jpeg' : 'image/png', quality: 0.9 },
      { maxDim: 560, mime: 'image/webp', quality: 0.86 },
      { maxDim: 420, mime: 'image/jpeg', quality: 0.82 },
    ] as const;

    for (const attempt of attempts) {
      const scale = Math.min(1, attempt.maxDim / Math.max(img.naturalWidth, img.naturalHeight));
      const width = Math.max(1, Math.round(img.naturalWidth * scale));
      const height = Math.max(1, Math.round(img.naturalHeight * scale));

      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        throw new Error('Canvas image processing is unavailable in this browser.');
      }

      if (attempt.mime === 'image/jpeg') {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
      }
      ctx.drawImage(img, 0, 0, width, height);

      const dataUrl = canvas.toDataURL(attempt.mime, attempt.quality);
      const actualMime = dataUrl.startsWith('data:image/webp')
        ? 'image/webp'
        : dataUrl.startsWith('data:image/jpeg')
          ? 'image/jpeg'
          : 'image/png';

      if (dataUrl.length <= MAX_DATA_URL_LENGTH) {
        const cleanName = file.name.replace(/[^\w.\- ]+/g, '_').slice(0, 140) || 'restaurant-logo.png';
        return {
          fileName: cleanName,
          mimeType: actualMime,
          dataUrl,
          width,
          height,
          byteSize: Math.round((dataUrl.length * 3) / 4),
        };
      }
    }

    throw new Error('Logo image is still too large after optimization. Please upload a simpler or smaller logo.');
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

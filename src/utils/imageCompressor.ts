/**
 * ================================================================
 * 🖼️ IMAGE COMPRESSOR — Auto-compress images to target size
 * ================================================================
 * Uses HTML5 Canvas to resize and compress images.
 * Iteratively reduces quality and dimensions until target size is met.
 * Output format: JPEG (smallest file size for photos)
 * ================================================================
 */

interface CompressOptions {
  targetSizeKB: number;       // Target file size in KB (e.g., 12)
  maxWidth: number;           // Max width in pixels
  maxHeight: number;          // Max height in pixels
  initialQuality: number;     // Starting JPEG quality (0-1)
  minQuality: number;         // Minimum quality before stopping
  outputFormat: 'image/jpeg' | 'image/png' | 'image/webp';
}

const DEFAULT_OPTIONS: CompressOptions = {
  targetSizeKB: 12,
  maxWidth: 256,
  maxHeight: 256,
  initialQuality: 0.8,
  minQuality: 0.1,
  outputFormat: 'image/jpeg',
};

/**
 * Get the byte size of a base64 data URI string
 */
function getBase64SizeKB(base64: string): number {
  // Remove the data URI prefix (e.g., "data:image/jpeg;base64,")
  const base64String = base64.split(',')[1] || base64;
  // Each base64 char represents 6 bits, so 4 chars = 3 bytes
  const padding = (base64String.match(/=/g) || []).length;
  const bytes = (base64String.length * 3) / 4 - padding;
  return bytes / 1024;
}

/**
 * Load an image from a base64 data URI
 */
function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Draw image on canvas with specified dimensions and return base64
 */
function canvasToBase64(
  img: HTMLImageElement,
  width: number,
  height: number,
  quality: number,
  format: string
): string {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas context not available');

  // White background (for transparency in PNG → JPEG conversion)
  if (format === 'image/jpeg') {
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, width, height);
  }

  // Draw with smooth scaling
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(img, 0, 0, width, height);

  return canvas.toDataURL(format, quality);
}

/**
 * Compress an image (base64 data URI) to target size
 * 
 * @param base64Input - The input image as a base64 data URI
 * @param options - Compression options (partial, merged with defaults)
 * @returns Compressed image as base64 data URI
 * 
 * Algorithm:
 * 1. Scale image to fit within maxWidth × maxHeight (maintain aspect ratio)
 * 2. Try progressively lower quality levels
 * 3. If still too large, reduce dimensions by 20% and repeat
 * 4. Continue until target size is reached or minimum quality is hit
 */
export async function compressImage(
  base64Input: string,
  options?: Partial<CompressOptions>
): Promise<string> {
  const opts = { ...DEFAULT_OPTIONS, ...options };
  const { targetSizeKB, maxWidth, maxHeight, initialQuality, minQuality, outputFormat } = opts;

  // Check if already small enough
  const inputSizeKB = getBase64SizeKB(base64Input);
  if (inputSizeKB <= targetSizeKB) {
    console.log(`🖼️ Image already within target (${inputSizeKB.toFixed(1)}KB ≤ ${targetSizeKB}KB)`);
    return base64Input;
  }

  console.log(`🖼️ Compressing image: ${inputSizeKB.toFixed(1)}KB → target ${targetSizeKB}KB`);

  const img = await loadImage(base64Input);
  
  // Calculate initial dimensions (maintain aspect ratio)
  let width = img.naturalWidth;
  let height = img.naturalHeight;
  
  // Scale to fit within max bounds
  if (width > maxWidth || height > maxHeight) {
    const ratio = Math.min(maxWidth / width, maxHeight / height);
    width = Math.round(width * ratio);
    height = Math.round(height * ratio);
  }

  let bestResult = base64Input;
  let bestSizeKB = inputSizeKB;
  let attempts = 0;
  const maxAttempts = 20; // Safety limit

  // Outer loop: reduce dimensions
  while (attempts < maxAttempts) {
    // Inner loop: reduce quality
    let quality = initialQuality;
    
    while (quality >= minQuality && attempts < maxAttempts) {
      attempts++;
      const result = canvasToBase64(img, width, height, quality, outputFormat);
      const sizeKB = getBase64SizeKB(result);

      if (sizeKB <= targetSizeKB) {
        console.log(
          `✅ Compressed: ${inputSizeKB.toFixed(1)}KB → ${sizeKB.toFixed(1)}KB ` +
          `(${width}×${height}, quality: ${(quality * 100).toFixed(0)}%, ${attempts} attempts)`
        );
        return result;
      }

      // Track best result so far
      if (sizeKB < bestSizeKB) {
        bestResult = result;
        bestSizeKB = sizeKB;
      }

      // Reduce quality by 10%
      quality -= 0.1;
    }

    // If quality reduction wasn't enough, reduce dimensions by 20%
    width = Math.round(width * 0.8);
    height = Math.round(height * 0.8);

    // Don't go below 32x32 pixels
    if (width < 32 || height < 32) break;
  }

  // Return the best result we achieved
  console.log(
    `⚠️ Best compression: ${inputSizeKB.toFixed(1)}KB → ${bestSizeKB.toFixed(1)}KB ` +
    `(${width}×${height}, ${attempts} attempts)`
  );
  return bestResult;
}

/**
 * Compress an image from a File input to target size
 */
export async function compressImageFile(
  file: File,
  options?: Partial<CompressOptions>
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64 = reader.result as string;
        const compressed = await compressImage(base64, options);
        resolve(compressed);
      } catch (error) {
        reject(error);
      }
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Get human-readable size string
 */
export function formatImageSize(base64: string): string {
  const kb = getBase64SizeKB(base64);
  if (kb < 1) return `${(kb * 1024).toFixed(0)} bytes`;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  return `${(kb / 1024).toFixed(2)} MB`;
}

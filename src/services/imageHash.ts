import { manipulateAsync, SaveFormat } from 'expo-image-manipulator';
import { Asset } from 'expo-asset';
import { FOOD_DATABASE } from '../data/foodDatabase';
import { FoodItem } from '../types';

// ── Configuration ─────────────────────────────────────────────────────
const THUMB_SIZE = 8;
const MATCH_THRESHOLD = 0.6; // minimum similarity score (0–1)

// ── In-memory cache ───────────────────────────────────────────────────
const thumbCache: Map<string, number[]> = new Map();

// ── Helpers ───────────────────────────────────────────────────────────

/**
 * Resize an image to a tiny thumbnail and return its raw base64 bytes
 * as a numeric array for comparison.
 */
async function getThumbnailBytes(imageUri: string): Promise<number[]> {
  console.log('[imageHash] Resizing image:', imageUri.substring(0, 80));

  const result = await manipulateAsync(
    imageUri,
    [{ resize: { width: THUMB_SIZE, height: THUMB_SIZE } }],
    { format: SaveFormat.PNG, base64: true },
  );

  if (!result.base64) {
    throw new Error('manipulateAsync did not return base64 data');
  }

  console.log('[imageHash] Got base64, length:', result.base64.length);

  // Decode base64 to raw bytes
  const binary = atob(result.base64);
  const bytes: number[] = [];
  for (let i = 0; i < binary.length; i++) {
    bytes.push(binary.charCodeAt(i));
  }

  return bytes;
}

/**
 * Compare two byte arrays using normalized correlation.
 * Returns a value from 0 (completely different) to 1 (identical).
 */
function compareThumbnails(a: number[], b: number[]): number {
  const len = Math.min(a.length, b.length);
  if (len === 0) return 0;

  // Compute means
  let meanA = 0;
  let meanB = 0;
  for (let i = 0; i < len; i++) {
    meanA += a[i];
    meanB += b[i];
  }
  meanA /= len;
  meanB /= len;

  // Compute Pearson correlation coefficient
  let sumAB = 0;
  let sumA2 = 0;
  let sumB2 = 0;
  for (let i = 0; i < len; i++) {
    const da = a[i] - meanA;
    const db = b[i] - meanB;
    sumAB += da * db;
    sumA2 += da * da;
    sumB2 += db * db;
  }

  if (sumA2 === 0 || sumB2 === 0) return 0;

  const correlation = sumAB / Math.sqrt(sumA2 * sumB2);

  // Normalize from [-1, 1] to [0, 1]
  return (correlation + 1) / 2;
}

/**
 * Load a bundled asset's local URI.
 */
async function getAssetUri(moduleId: number): Promise<string> {
  const asset = Asset.fromModule(moduleId);
  await asset.downloadAsync();
  const uri = asset.localUri ?? asset.uri;
  console.log('[imageHash] Loaded asset URI:', uri.substring(0, 80));
  return uri;
}

/**
 * Get (or compute + cache) the thumbnail bytes for a reference food image.
 */
async function getRefThumbnail(foodId: string, imageModule: number): Promise<number[]> {
  if (thumbCache.has(foodId)) {
    return thumbCache.get(foodId)!;
  }

  const uri = await getAssetUri(imageModule);
  const bytes = await getThumbnailBytes(uri);
  thumbCache.set(foodId, bytes);
  return bytes;
}

// ── Public API ────────────────────────────────────────────────────────

/**
 * Find the best matching food item by comparing a captured photo
 * against all locally stored reference food images.
 */
export async function findBestLocalMatch(capturedImageUri: string): Promise<{
  food: FoodItem;
  distance: number;
  confidence: number;
} | null> {
  console.log('[imageHash] === Starting food image matching ===');

  // 1. Get thumbnail bytes for the captured image
  let capturedBytes: number[];
  try {
    capturedBytes = await getThumbnailBytes(capturedImageUri);
    console.log('[imageHash] Captured thumbnail bytes:', capturedBytes.length);
  } catch (err: any) {
    console.error('[imageHash] Failed to process captured image:', err?.message);
    throw new Error('Failed to process captured image: ' + (err?.message ?? 'unknown error'));
  }

  // 2. Compare against all food items that have a reference image
  const itemsWithImages = FOOD_DATABASE.filter((f) => f.image != null);
  console.log('[imageHash] Comparing against', itemsWithImages.length, 'reference images');

  if (itemsWithImages.length === 0) {
    throw new Error('No food items have reference images. Check foodDatabase.ts');
  }

  let bestFood: FoodItem | null = null;
  let bestScore = 0;

  for (const food of itemsWithImages) {
    try {
      const refBytes = await getRefThumbnail(food.id, food.image as unknown as number);
      const score = compareThumbnails(capturedBytes, refBytes);

      console.log(`[imageHash]   ${food.name}: score=${score.toFixed(3)}`);

      if (score > bestScore) {
        bestScore = score;
        bestFood = food;
      }
    } catch (err: any) {
      console.warn(`[imageHash] Skipping ${food.id}: ${err?.message}`);
    }
  }

  console.log('[imageHash] Best match:', bestFood?.name, 'score:', bestScore.toFixed(3));

  if (!bestFood || bestScore < MATCH_THRESHOLD) {
    console.log('[imageHash] No match above threshold', MATCH_THRESHOLD);
    return null;
  }

  const confidence = Math.round(bestScore * 100);
  return {
    food: bestFood,
    distance: Math.round((1 - bestScore) * 64),
    confidence,
  };
}

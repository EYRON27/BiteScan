import { FOOD_DATABASE } from '../data/foodDatabase';
import { FoodItem } from '../types';
import { VISION_API_KEY } from '../config';

const VISION_API_URL = `https://vision.googleapis.com/v1/images:annotate?key=${VISION_API_KEY}`;

/**
 * Sends a base64-encoded image to Google Cloud Vision and returns the best
 * matching FoodItem from the local database, or null if nothing matched.
 */
export async function identifyFoodFromBase64(base64: string): Promise<FoodItem | null> {
  const response = await fetch(VISION_API_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      requests: [
        {
          image: { content: base64 },
          features: [
            { type: 'WEB_DETECTION', maxResults: 15 },
            { type: 'LABEL_DETECTION', maxResults: 15 },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Vision API error ${response.status}: ${errText}`);
  }

  const json = await response.json();
  const result = json.responses?.[0];

  if (result?.error) {
    throw new Error(result.error.message ?? 'Vision API returned an error');
  }

  // Collect all descriptors returned by the API
  const detectedLabels: string[] = [];

  result?.webDetection?.bestGuessLabels?.forEach((l: { label: string }) => {
    if (l.label) detectedLabels.push(l.label.toLowerCase());
  });
  result?.webDetection?.webEntities?.forEach((e: { description?: string }) => {
    if (e.description) detectedLabels.push(e.description.toLowerCase());
  });
  result?.labelAnnotations?.forEach((l: { description: string }) => {
    if (l.description) detectedLabels.push(l.description.toLowerCase());
  });

  if (detectedLabels.length === 0) return null;

  // Score each food item: count how many of its tags appear in the detected labels
  let bestMatch: FoodItem | null = null;
  let bestScore = 0;

  for (const food of FOOD_DATABASE) {
    let score = 0;
    for (const tag of food.tags) {
      const tagLower = tag.toLowerCase();
      if (detectedLabels.some((label) => label.includes(tagLower) || tagLower.includes(label))) {
        score++;
      }
    }
    if (score > bestScore) {
      bestScore = score;
      bestMatch = food;
    }
  }

  return bestScore >= 1 ? bestMatch : null;
}

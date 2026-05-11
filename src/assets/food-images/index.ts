import { ImageSourcePropType } from 'react-native';

/**
 * Maps food IDs to their locally bundled reference images.
 * Only custom QR-code recipes (BITESCAN_001–010) have reference images.
 * Canned-product items are identified by barcode and don't need reference images.
 */
export const FOOD_IMAGES: Record<string, ImageSourcePropType> = {
  BITESCAN_001: require('./BITESCAN_001.png'),
  BITESCAN_002: require('./BITESCAN_002.png'),
  BITESCAN_003: require('./BITESCAN_003.png'),
  BITESCAN_004: require('./BITESCAN_004.png'),
  BITESCAN_005: require('./BITESCAN_005.png'),
  BITESCAN_006: require('./BITESCAN_006.png'),
  BITESCAN_007: require('./BITESCAN_007.png'),
  BITESCAN_008: require('./BITESCAN_008.png'),
  BITESCAN_009: require('./BITESCAN_009.png'),
  BITESCAN_010: require('./BITESCAN_010.png'),
};

/**
 * Returns the reference image for a given food ID, or undefined if none exists.
 */
export function getFoodImage(foodId: string): ImageSourcePropType | undefined {
  return FOOD_IMAGES[foodId];
}

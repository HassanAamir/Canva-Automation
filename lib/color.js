/**
 * Color extraction and contrast utilities
 * Uses node-vibrant to extract dominant colors from images
 * Provides contrast checking and text color adjustments
 */

const Vibrant = require('node-vibrant');
const axios = require('axios');
const logger = require('../utils/logger');

/**
 * Extract dominant color from an image URL
 * @param {string} imageUrl - URL of the image
 * @returns {Promise<object>} Color object with hex, rgb, and contrast info
 */
async function extractDominantColor(imageUrl) {
  try {
    logger.debug('Extracting dominant color from image', { imageUrl });

    // Download image
    const response = await axios.get(imageUrl, {
      responseType: 'arraybuffer',
    });

    // Create Vibrant palette
    const vibrant = Vibrant.from(response.data);
    const palette = await vibrant.getPalette();

    // Get the most vibrant color
    const swatch = palette.Vibrant || palette.Muted || palette.DarkVibrant || palette.LightVibrant;

    if (!swatch) {
      logger.warn('No color swatch found, using default', { imageUrl });
      return {
        hex: '#000000',
        rgb: { r: 0, g: 0, b: 0 },
        isDark: true,
      };
    }

    const hex = swatch.getHex();
    const rgb = swatch.getRgb();

    // Determine if color is dark or light
    const isDark = isColorDark(rgb[0], rgb[1], rgb[2]);

    logger.debug('Dominant color extracted', {
      hex,
      rgb,
      isDark,
    });

    return {
      hex: `#${hex}`,
      rgb: {
        r: rgb[0],
        g: rgb[1],
        b: rgb[2],
      },
      isDark,
    };
  } catch (err) {
    logger.error('Error extracting dominant color', { imageUrl, error: err });
    // Return default dark color on error
    return {
      hex: '#000000',
      rgb: { r: 0, g: 0, b: 0 },
      isDark: true,
    };
  }
}

/**
 * Check if a color is dark (for contrast purposes)
 * Uses relative luminance formula
 * @param {number} r - Red component (0-255)
 * @param {number} g - Green component (0-255)
 * @param {number} b - Blue component (0-255)
 * @returns {boolean} True if color is dark
 */
function isColorDark(r, g, b) {
  // Convert to 0-1 range
  const rsRGB = r / 255;
  const gsRGB = g / 255;
  const bsRGB = b / 255;

  // Apply gamma correction
  const rLinear = rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
  const gLinear = gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
  const bLinear = bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);

  // Calculate relative luminance
  const luminance = 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;

  // If luminance is less than 0.5, color is considered dark
  return luminance < 0.5;
}

/**
 * Calculate contrast ratio between two colors
 * @param {object} color1 - First color {r, g, b}
 * @param {object} color2 - Second color {r, g, b}
 * @returns {number} Contrast ratio (1-21)
 */
function calculateContrastRatio(color1, color2) {
  const luminance1 = calculateLuminance(color1.r, color1.g, color1.b);
  const luminance2 = calculateLuminance(color2.r, color2.g, color2.b);

  const lighter = Math.max(luminance1, luminance2);
  const darker = Math.min(luminance1, luminance2);

  return (lighter + 0.05) / (darker + 0.05);
}

/**
 * Calculate relative luminance of a color
 * @param {number} r - Red component (0-255)
 * @param {number} g - Green component (0-255)
 * @param {number} b - Blue component (0-255)
 * @returns {number} Luminance value (0-1)
 */
function calculateLuminance(r, g, b) {
  const rsRGB = r / 255;
  const gsRGB = g / 255;
  const bsRGB = b / 255;

  const rLinear = rsRGB <= 0.03928 ? rsRGB / 12.92 : Math.pow((rsRGB + 0.055) / 1.055, 2.4);
  const gLinear = gsRGB <= 0.03928 ? gsRGB / 12.92 : Math.pow((gsRGB + 0.055) / 1.055, 2.4);
  const bLinear = bsRGB <= 0.03928 ? bsRGB / 12.92 : Math.pow((bsRGB + 0.055) / 1.055, 2.4);

  return 0.2126 * rLinear + 0.7152 * gLinear + 0.0722 * bLinear;
}

/**
 * Get contrasting text color for a background color
 * Returns white for dark backgrounds, black for light backgrounds
 * @param {object} backgroundColor - Background color {r, g, b}
 * @returns {string} Hex color for text (#ffffff or #000000)
 */
function getContrastingTextColor(backgroundColor) {
  const isDark = isColorDark(backgroundColor.r, backgroundColor.g, backgroundColor.b);
  return isDark ? '#ffffff' : '#000000';
}

/**
 * Adjust text color for optimal readability on a background
 * Ensures WCAG AA contrast ratio (4.5:1 minimum)
 * @param {object} backgroundColor - Background color {r, g, b}
 * @returns {string} Hex color for text
 */
function getOptimalTextColor(backgroundColor) {
  const white = { r: 255, g: 255, b: 255 };
  const black = { r: 0, g: 0, b: 0 };

  const whiteContrast = calculateContrastRatio(white, backgroundColor);
  const blackContrast = calculateContrastRatio(black, backgroundColor);

  // WCAG AA requires 4.5:1 for normal text
  const minContrast = 4.5;

  // Choose the color with better contrast
  if (whiteContrast >= minContrast && whiteContrast >= blackContrast) {
    return '#ffffff';
  } else if (blackContrast >= minContrast) {
    return '#000000';
  } else {
    // If neither meets the standard, choose the better one
    return whiteContrast > blackContrast ? '#ffffff' : '#000000';
  }
}

module.exports = {
  extractDominantColor,
  isColorDark,
  calculateContrastRatio,
  calculateLuminance,
  getContrastingTextColor,
  getOptimalTextColor,
};


/**
 * Keyword detection and styling utilities
 * Detects brand-specific keywords and applies emphasis (bold, highlight)
 */

const logger = require('../utils/logger');

/**
 * Default keyword map for emphasis
 * Maps keywords to their styling rules
 */
const DEFAULT_KEYWORD_MAP = {
  // Add your brand-specific keywords here
  // Format: 'keyword': { bold: true, highlight: false, color: '#ff0000' }
  sale: { bold: true, highlight: false },
  new: { bold: true, highlight: false },
  free: { bold: true, highlight: false },
  limited: { bold: true, highlight: false },
  exclusive: { bold: true, highlight: false },
  discount: { bold: true, highlight: false },
  offer: { bold: true, highlight: false },
  now: { bold: true, highlight: false },
  urgent: { bold: true, highlight: true },
  important: { bold: true, highlight: false },
};

/**
 * Detect keywords in text and return styling information
 * @param {string} text - Text to analyze
 * @param {object} keywordMap - Custom keyword map (optional)
 * @returns {Array} Array of styled segments { text, bold, highlight, color }
 */
function detectKeywords(text, keywordMap = null) {
  try {
    const keywords = keywordMap || DEFAULT_KEYWORD_MAP;
    const lowerText = text.toLowerCase();
    const segments = [];
    let lastIndex = 0;

    // Find all keyword matches
    const matches = [];
    for (const [keyword, style] of Object.entries(keywords)) {
      const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
      let match;
      while ((match = regex.exec(text)) !== null) {
        matches.push({
          index: match.index,
          length: match[0].length,
          keyword: match[0],
          style: { ...style },
        });
      }
    }

    // Sort matches by index
    matches.sort((a, b) => a.index - b.index);

    // Build segments
    for (const match of matches) {
      // Add text before match
      if (match.index > lastIndex) {
        segments.push({
          text: text.substring(lastIndex, match.index),
          bold: false,
          highlight: false,
        });
      }

      // Add matched keyword with styling
      segments.push({
        text: text.substring(match.index, match.index + match.length),
        bold: match.style.bold || false,
        highlight: match.style.highlight || false,
        color: match.style.color || null,
      });

      lastIndex = match.index + match.length;
    }

    // Add remaining text
    if (lastIndex < text.length) {
      segments.push({
        text: text.substring(lastIndex),
        bold: false,
        highlight: false,
      });
    }

    // If no matches, return original text as single segment
    if (segments.length === 0) {
      segments.push({
        text,
        bold: false,
        highlight: false,
      });
    }

    logger.debug('Keywords detected', {
      textLength: text.length,
      segmentsCount: segments.length,
      keywordsFound: matches.length,
    });

    return segments;
  } catch (err) {
    logger.error('Error detecting keywords', { text, error: err });
    // Return original text as single segment on error
    return [{
      text,
      bold: false,
      highlight: false,
    }];
  }
}

/**
 * Check if text contains any keywords
 * @param {string} text - Text to check
 * @param {object} keywordMap - Custom keyword map (optional)
 * @returns {boolean} True if keywords found
 */
function hasKeywords(text, keywordMap = null) {
  const keywords = keywordMap || DEFAULT_KEYWORD_MAP;
  const lowerText = text.toLowerCase();

  for (const keyword of Object.keys(keywords)) {
    if (lowerText.includes(keyword.toLowerCase())) {
      return true;
    }
  }

  return false;
}

/**
 * Get keywords found in text
 * @param {string} text - Text to analyze
 * @param {object} keywordMap - Custom keyword map (optional)
 * @returns {Array} Array of found keywords
 */
function getFoundKeywords(text, keywordMap = null) {
  const keywords = keywordMap || DEFAULT_KEYWORD_MAP;
  const lowerText = text.toLowerCase();
  const found = [];

  for (const keyword of Object.keys(keywords)) {
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
    if (regex.test(text)) {
      found.push(keyword);
    }
  }

  return found;
}

/**
 * Apply keyword styling to text for Canva
 * Note: Canva API might have limitations on rich text
 * This function returns styling information that can be applied
 * @param {string} text - Text to style
 * @param {object} keywordMap - Custom keyword map (optional)
 * @returns {object} Styling information { text, styles: [] }
 */
function applyKeywordStyling(text, keywordMap = null) {
  const segments = detectKeywords(text, keywordMap);
  
  // Check if any segments need styling
  const needsStyling = segments.some(
    (seg) => seg.bold || seg.highlight || seg.color
  );

  if (!needsStyling) {
    return {
      text,
      styles: [],
    };
  }

  // For Canva API, we might need to apply styles differently
  // This is a simplified version - adjust based on Canva API capabilities
  return {
    text,
    segments,
    hasBold: segments.some((seg) => seg.bold),
    hasHighlight: segments.some((seg) => seg.highlight),
    hasColor: segments.some((seg) => seg.color),
  };
}

module.exports = {
  detectKeywords,
  hasKeywords,
  getFoundKeywords,
  applyKeywordStyling,
  DEFAULT_KEYWORD_MAP,
};


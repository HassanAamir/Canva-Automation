/**
 * Environment variable loader and validator
 * Ensures all required environment variables are set
 */

require('dotenv').config();

const requiredEnvVars = [
  'AIRTABLE_API_KEY',
  'AIRTABLE_BASE_ID',
  // Table ID or Table Name (at least one required)
];

// Canva requires either API_KEY (access token) or OAuth credentials
const canvaAuthProvided = 
  process.env.CANVA_API_KEY || 
  (process.env.CANVA_CLIENT_ID && process.env.CANVA_CLIENT_SECRET);

/**
 * Validate that all required environment variables are set
 * @throws {Error} If any required variable is missing
 */
function validateEnv() {
  const missing = requiredEnvVars.filter((key) => !process.env[key]);
  
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(', ')}`
    );
  }
}

/**
 * Get environment variable value
 * @param {string} key - Environment variable key
 * @param {string} defaultValue - Default value if not set
 * @returns {string} Environment variable value
 */
function getEnv(key, defaultValue = null) {
  return process.env[key] || defaultValue;
}

// Validate on load
try {
  validateEnv();
} catch (error) {
  console.warn('Environment validation warning:', error.message);
}

module.exports = {
  validateEnv,
  getEnv,
  // Export commonly used env vars for convenience
  airtable: {
    apiKey: process.env.AIRTABLE_API_KEY,
    baseId: process.env.AIRTABLE_BASE_ID,
    tableName: process.env.AIRTABLE_TABLE_NAME,
    tableId: process.env.AIRTABLE_TABLE_ID, // Can use table ID instead of name
  },
  canva: {
    apiKey: process.env.CANVA_API_KEY, // Access token (if you have it)
    clientId: process.env.CANVA_CLIENT_ID,
    clientSecret: process.env.CANVA_CLIENT_SECRET,
    templateId: process.env.CANVA_TEMPLATE_ID,
  },
  app: {
    baseUrl: process.env.BASE_URL || 'http://localhost:3000',
    nodeEnv: process.env.NODE_ENV || 'development',
  },
};


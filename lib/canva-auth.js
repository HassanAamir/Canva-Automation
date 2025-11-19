/**
 * Canva OAuth authentication helper
 * Handles OAuth token generation and refresh for Canva API
 */

const axios = require('axios');
const { canva } = require('../config/env');
const logger = require('../utils/logger');

const CANVA_OAUTH_BASE = 'https://api.canva.com/rest/v1/oauth';
const CANVA_TOKEN_URL = `${CANVA_OAUTH_BASE}/token`;

// In-memory token cache (in production, use a database or cache service)
let accessTokenCache = {
  token: null,
  expiresAt: null,
};

/**
 * Get access token using client credentials grant
 * @returns {Promise<string>} Access token
 */
async function getAccessToken() {
  // If we have a cached valid token, return it
  if (
    accessTokenCache.token &&
    accessTokenCache.expiresAt &&
    Date.now() < accessTokenCache.expiresAt
  ) {
    logger.debug('Using cached Canva access token');
    return accessTokenCache.token;
  }

  // If API key is provided directly, use it
  if (canva.apiKey) {
    logger.debug('Using provided Canva API key');
    return canva.apiKey;
  }

  // Canva API doesn't support client_credentials grant type
  // You need to get an access token manually and use it as CANVA_API_KEY
  // See: https://www.canva.dev/docs/authentication/
  if (!canva.clientId || !canva.clientSecret) {
    throw new Error(
      'Canva authentication not configured. Provide CANVA_API_KEY (access token). ' +
      'To get an access token, visit: https://www.canva.dev/docs/authentication/ ' +
      'or use your Canva Developer Portal to generate one.'
    );
  }

  // Canva OAuth doesn't support client_credentials flow
  // The user needs to provide CANVA_API_KEY directly (an access token)
  throw new Error(
    'Canva API requires a direct access token (CANVA_API_KEY). ' +
    'Client credentials OAuth flow is not supported. ' +
    'Please get an access token from Canva Developer Portal and set it as CANVA_API_KEY in your .env file. ' +
    'See: https://www.canva.dev/docs/authentication/ for instructions.'
  );
}

/**
 * Clear the cached access token (useful for testing or forced refresh)
 */
function clearTokenCache() {
  accessTokenCache = {
    token: null,
    expiresAt: null,
  };
}

module.exports = {
  getAccessToken,
  clearTokenCache,
};


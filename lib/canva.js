/**
 * Canva API wrapper and helper functions
 * Handles Canva template operations: duplicate, update, and export
 */

const axios = require('axios');
const FormData = require('form-data');
const { canva } = require('../config/env');
const { getAccessToken } = require('./canva-auth');
const logger = require('../utils/logger');

const CANVA_API_BASE = 'https://api.canva.com/rest/v1';

/**
 * Get Canva API headers with valid access token
 * @returns {Promise<object>} Headers with authorization
 */
async function getHeaders(additionalHeaders = {}) {
  const token = await getAccessToken();
  return {
    Authorization: `Bearer ${token}`,
    'Content-Type': 'application/json',
    ...additionalHeaders,
  };
}

/**
 * Duplicate a Canva template
 * @returns {Promise<object>} New design object with designId
 */
async function duplicateTemplate() {
  try {
    logger.info('Duplicating Canva template', { templateId: canva.templateId });

    const url = `${CANVA_API_BASE}/designs`;

    const response = await axios.post(
      url,
      {
        design_type: 'TEMPLATE',
        template_id: canva.templateId,
      },
      {
        headers: await getHeaders(),
      }
    );

    const designId = response.data.design?.id;
    
    if (!designId) {
      throw new Error('Failed to get design ID from Canva response');
    }

    logger.success('Template duplicated successfully', { designId });

    return {
      designId,
      design: response.data.design,
    };
  } catch (err) {
    logger.error('Error duplicating Canva template', err);
    
    // Provide detailed error information
    let errorMessage = err.message || 'Failed to duplicate template';
    
    if (err.response) {
      const status = err.response.status;
      const data = err.response.data;
      
      if (status === 401 || status === 403) {
        errorMessage = `Canva authentication failed (${status}). Check your API credentials.`;
      } else if (status === 404) {
        errorMessage = `Canva template not found. Check your TEMPLATE_ID: ${canva.templateId}`;
      } else if (data && data.error) {
        errorMessage = `Canva API error: ${data.error.message || data.error.type || JSON.stringify(data)}`;
      } else {
        errorMessage = `Canva API returned status ${status}: ${JSON.stringify(data || {})}`;
      }
    } else if (err.request) {
      errorMessage = 'No response from Canva API. Check your network connection.';
    }
    
    const detailedError = new Error(errorMessage);
    detailedError.originalError = err;
    throw detailedError;
  }
}

/**
 * Update text layer in Canva design
 * @param {string} designId - Canva design ID
 * @param {string} layerId - Layer ID to update
 * @param {string} text - New text content
 * @param {object} style - Optional styling (color, bold, etc.)
 * @returns {Promise<object>} Update response
 */
async function updateTextLayer(designId, layerId, text, style = {}) {
  try {
    logger.debug('Updating text layer', { designId, layerId, textLength: text.length });

    const url = `${CANVA_API_BASE}/designs/${designId}/layers/${layerId}`;

    const updateData = {
      type: 'TEXT',
      content: text,
    };

    // Add styling if provided
    if (style.color) {
      updateData.color = style.color;
    }
    if (style.bold !== undefined) {
      updateData.bold = style.bold;
    }

    const response = await axios.patch(url, updateData, {
      headers: await getHeaders(),
    });

    logger.debug('Text layer updated successfully', { layerId });

    return response.data;
  } catch (err) {
    logger.error('Error updating text layer', { designId, layerId, error: err });
    throw err;
  }
}

/**
 * Update image layer in Canva design
 * @param {string} designId - Canva design ID
 * @param {string} layerId - Layer ID to update
 * @param {string} imageUrl - URL of the new image
 * @returns {Promise<object>} Update response
 */
async function updateImageLayer(designId, layerId, imageUrl) {
  try {
    logger.debug('Updating image layer', { designId, layerId, imageUrl });

    const url = `${CANVA_API_BASE}/designs/${designId}/layers/${layerId}`;

    // First, upload the image
    const imageResponse = await axios.get(imageUrl, {
      responseType: 'arraybuffer',
    });

    // Upload image to Canva
    const uploadUrl = `${CANVA_API_BASE}/uploads`;
    const formData = new FormData();
    formData.append('image', imageResponse.data, {
      filename: 'image.jpg',
      contentType: 'image/jpeg',
    });

    const baseHeaders = await getHeaders();
    const uploadResponse = await axios.post(uploadUrl, formData, {
      headers: {
        ...baseHeaders,
        ...formData.getHeaders(),
        'Content-Type': 'multipart/form-data',
      },
    });

    const uploadedImageId = uploadResponse.data.upload?.id;
    if (!uploadedImageId) {
      throw new Error('Failed to upload image to Canva');
    }

    // Update the layer with the uploaded image
    const updateResponse = await axios.patch(
      url,
      {
        type: 'IMAGE',
        image_id: uploadedImageId,
      },
      {
        headers: getHeaders(),
      }
    );

    logger.debug('Image layer updated successfully', { layerId });

    return updateResponse.data;
  } catch (err) {
    logger.error('Error updating image layer', { designId, layerId, error: err });
    throw err;
  }
}

/**
 * Get all layers from a Canva design
 * @param {string} designId - Canva design ID
 * @returns {Promise<Array>} Array of layers
 */
async function getDesignLayers(designId) {
  try {
    logger.debug('Fetching design layers', { designId });

    const url = `${CANVA_API_BASE}/designs/${designId}/layers`;

    const response = await axios.get(url, {
      headers: await getHeaders(),
    });

    return response.data.layers || [];
  } catch (err) {
    logger.error('Error fetching design layers', { designId, error: err });
    throw err;
  }
}

/**
 * Find layer by name or type in design
 * @param {string} designId - Canva design ID
 * @param {string} searchTerm - Layer name to search for or type
 * @param {string} type - Optional layer type filter (TEXT, IMAGE, etc.)
 * @returns {Promise<object|null>} Found layer or null
 */
async function findLayer(designId, searchTerm, type = null) {
  try {
    const layers = await getDesignLayers(designId);

    const found = layers.find((layer) => {
      const matchesSearch = 
        layer.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        layer.id === searchTerm;
      
      if (type) {
        return matchesSearch && layer.type === type;
      }
      
      return matchesSearch;
    });

    return found || null;
  } catch (err) {
    logger.error('Error finding layer', { designId, searchTerm, error: err });
    throw err;
  }
}

/**
 * Add brand logo to design based on brand name
 * @param {string} designId - Canva design ID
 * @param {string} brandName - Brand name to find logo for
 * @returns {Promise<object>} Update response
 */
async function addBrandLogo(designId, brandName) {
  try {
    logger.info('Adding brand logo', { designId, brandName });

    // This is a placeholder - in a real implementation, you would:
    // 1. Map brand names to logo URLs (from a database or config)
    // 2. Find a logo layer in the design
    // 3. Update that layer with the brand logo

    // Example brand logo mapping (should be in a config file or database)
    const brandLogos = {
      // Add your brand logo mappings here
      // 'Brand Name': 'https://example.com/logo.png',
    };

    const logoUrl = brandLogos[brandName];
    if (!logoUrl) {
      logger.warn('No logo found for brand', { brandName });
      return null;
    }

    // Find logo layer (assuming there's a layer named "Logo" or similar)
    const logoLayer = await findLayer(designId, 'logo', 'IMAGE');
    if (!logoLayer) {
      logger.warn('No logo layer found in design', { designId });
      return null;
    }

    // Update logo layer
    return await updateImageLayer(designId, logoLayer.id, logoUrl);
  } catch (err) {
    logger.error('Error adding brand logo', { designId, brandName, error: err });
    throw err;
  }
}

/**
 * Export Canva design as PNG or JPG
 * @param {string} designId - Canva design ID
 * @param {string} format - Export format ('png' or 'jpg')
 * @returns {Promise<object>} Export response with download URL
 */
async function exportDesign(designId, format = 'png') {
  try {
    logger.info('Exporting Canva design', { designId, format });

    const url = `${CANVA_API_BASE}/designs/${designId}/exports`;

    const response = await axios.post(
      url,
      {
        format: format.toUpperCase(),
        quality: 'HIGH',
      },
      {
        headers: await getHeaders(),
      }
    );

    const exportId = response.data.export?.id;
    if (!exportId) {
      throw new Error('Failed to get export ID from Canva response');
    }

    // Poll for export completion
    const downloadUrl = await pollExportStatus(designId, exportId);

    logger.success('Design exported successfully', { designId, downloadUrl });

    return {
      exportId,
      downloadUrl,
    };
  } catch (err) {
    logger.error('Error exporting Canva design', { designId, error: err });
    throw err;
  }
}

/**
 * Poll export status until complete
 * @param {string} designId - Canva design ID
 * @param {string} exportId - Export ID
 * @param {number} maxAttempts - Maximum polling attempts
 * @returns {Promise<string>} Download URL
 */
async function pollExportStatus(designId, exportId, maxAttempts = 30) {
  const url = `${CANVA_API_BASE}/designs/${designId}/exports/${exportId}`;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      const response = await axios.get(url, {
        headers: await getHeaders(),
      });

      const status = response.data.export?.status;

      if (status === 'COMPLETED') {
        return response.data.export?.download_url;
      }

      if (status === 'FAILED') {
        throw new Error('Export failed');
      }

      // Wait before next poll (exponential backoff)
      await new Promise((resolve) => setTimeout(resolve, 1000 * (attempt + 1)));
    } catch (err) {
      if (attempt === maxAttempts - 1) {
        throw err;
      }
    }
  }

  throw new Error('Export polling timeout');
}

module.exports = {
  duplicateTemplate,
  updateTextLayer,
  updateImageLayer,
  getDesignLayers,
  findLayer,
  addBrandLogo,
  exportDesign,
};


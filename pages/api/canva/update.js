/**
 * API endpoint to update Canva design elements
 * POST /api/canva/update
 * Body: { 
 *   designId: string,
 *   updates: [
 *     { type: 'text', layerId: string, text: string, style?: object },
 *     { type: 'image', layerId: string, imageUrl: string }
 *   ]
 * }
 */

const {
  updateTextLayer,
  updateImageLayer,
  findLayer,
  addBrandLogo,
} = require('../../../lib/canva');
const logger = require('../../../utils/logger');

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { designId, updates, brandName } = req.body;

    // Validate required fields
    if (!designId) {
      return res.status(400).json({
        success: false,
        error: 'designId is required',
      });
    }

    logger.info('API: Updating Canva design', { designId, updatesCount: updates?.length });

    const results = [];

    // Process each update
    if (updates && Array.isArray(updates)) {
      for (const update of updates) {
        try {
          if (update.type === 'text') {
            const result = await updateTextLayer(
              designId,
              update.layerId,
              update.text,
              update.style || {}
            );
            results.push({ type: 'text', layerId: update.layerId, result });
          } else if (update.type === 'image') {
            const result = await updateImageLayer(
              designId,
              update.layerId,
              update.imageUrl
            );
            results.push({ type: 'image', layerId: update.layerId, result });
          } else if (update.type === 'find-text') {
            // Find layer by name/type and update
            const layer = await findLayer(designId, update.searchTerm, 'TEXT');
            if (layer) {
              const result = await updateTextLayer(
                designId,
                layer.id,
                update.text,
                update.style || {}
              );
              results.push({ type: 'text', layerId: layer.id, result });
            } else {
              results.push({
                type: 'text',
                error: `Layer not found: ${update.searchTerm}`,
              });
            }
          } else if (update.type === 'find-image') {
            // Find layer by name/type and update
            const layer = await findLayer(designId, update.searchTerm, 'IMAGE');
            if (layer) {
              const result = await updateImageLayer(
                designId,
                layer.id,
                update.imageUrl
              );
              results.push({ type: 'image', layerId: layer.id, result });
            } else {
              results.push({
                type: 'image',
                error: `Layer not found: ${update.searchTerm}`,
              });
            }
          }
        } catch (updateError) {
          logger.error('API: Error processing update', {
            update,
            error: updateError,
          });
          results.push({
            type: update.type,
            layerId: update.layerId,
            error: updateError.message,
          });
        }
      }
    }

    // Add brand logo if brandName is provided
    if (brandName) {
      try {
        const logoResult = await addBrandLogo(designId, brandName);
        if (logoResult) {
          results.push({ type: 'logo', result: logoResult });
        }
      } catch (logoError) {
        logger.error('API: Error adding brand logo', { brandName, error: logoError });
        results.push({ type: 'logo', error: logoError.message });
      }
    }

    return res.status(200).json({
      success: true,
      designId,
      results,
    });
  } catch (error) {
    logger.error('API: Error updating Canva design', error);

    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to update design',
    });
  }
}


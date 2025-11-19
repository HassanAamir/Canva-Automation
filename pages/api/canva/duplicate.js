/**
 * API endpoint to duplicate a Canva template
 * POST /api/canva/duplicate
 */

const { duplicateTemplate } = require('../../../lib/canva');
const logger = require('../../../utils/logger');

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    logger.info('API: Duplicating Canva template');

    const result = await duplicateTemplate();

    return res.status(200).json({
      success: true,
      designId: result.designId,
      design: result.design,
    });
  } catch (error) {
    logger.error('API: Error duplicating Canva template', error);

    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to duplicate template',
    });
  }
}


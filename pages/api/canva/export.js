/**
 * API endpoint to export a Canva design
 * POST /api/canva/export
 * Body: { designId: string, format?: 'png' | 'jpg' }
 */

const { exportDesign } = require('../../../lib/canva');
const logger = require('../../../utils/logger');

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { designId, format = 'png' } = req.body;

    // Validate required fields
    if (!designId) {
      return res.status(400).json({
        success: false,
        error: 'designId is required',
      });
    }

    // Validate format
    if (format !== 'png' && format !== 'jpg') {
      return res.status(400).json({
        success: false,
        error: 'format must be "png" or "jpg"',
      });
    }

    logger.info('API: Exporting Canva design', { designId, format });

    const result = await exportDesign(designId, format);

    return res.status(200).json({
      success: true,
      exportId: result.exportId,
      downloadUrl: result.downloadUrl,
    });
  } catch (error) {
    logger.error('API: Error exporting Canva design', error);

    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to export design',
    });
  }
}


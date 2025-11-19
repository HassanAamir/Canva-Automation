/**
 * API endpoint to update an Airtable record
 * POST /api/airtable/update
 * Body: { recordId: string, fields: object }
 */

const { updateRecord } = require('../../../lib/airtable');
const logger = require('../../../utils/logger');

export default async function handler(req, res) {
  // Only allow POST requests
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const { recordId, fields } = req.body;

    // Validate required fields
    if (!recordId) {
      return res.status(400).json({
        success: false,
        error: 'recordId is required',
      });
    }

    if (!fields || typeof fields !== 'object') {
      return res.status(400).json({
        success: false,
        error: 'fields object is required',
      });
    }

    logger.info('API: Updating Airtable record', { recordId, fields });

    const updatedRecord = await updateRecord(recordId, fields);

    return res.status(200).json({
      success: true,
      record: updatedRecord,
    });
  } catch (error) {
    logger.error('API: Error updating Airtable record', error);

    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to update record',
    });
  }
}


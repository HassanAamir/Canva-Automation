/**
 * API endpoint to fetch pending records from Airtable
 * GET /api/airtable/fetch
 */

const { fetchPendingRecords } = require('../../../lib/airtable');
const logger = require('../../../utils/logger');

export default async function handler(req, res) {
  // Only allow GET requests
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    logger.info('API: Fetching pending records');

    const records = await fetchPendingRecords();

    return res.status(200).json({
      success: true,
      count: records.length,
      records,
    });
  } catch (error) {
    logger.error('API: Error fetching pending records', error);

    return res.status(500).json({
      success: false,
      error: error.message || 'Failed to fetch pending records',
    });
  }
}


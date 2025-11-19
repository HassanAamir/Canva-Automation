/**
 * API endpoint to fetch all records from Airtable (all statuses)
 * GET /api/airtable/fetch-all
 */

const axios = require('axios');
const { airtable } = require('../../../config/env');
const logger = require('../../../utils/logger');

const AIRTABLE_API_BASE = 'https://api.airtable.com/v0';

export default async function handler(req, res) {
  // Only allow GET requests
  if (req.method !== 'GET') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    logger.info('API: Fetching all records from Airtable');

    // Validate environment variables
    if (!airtable.apiKey) {
      logger.error('Missing AIRTABLE_API_KEY in environment variables');
      return res.status(500).json({
        success: false,
        error: 'Missing AIRTABLE_API_KEY. Please configure your .env file.',
      });
    }

    if (!airtable.baseId) {
      logger.error('Missing AIRTABLE_BASE_ID in environment variables');
      return res.status(500).json({
        success: false,
        error: 'Missing AIRTABLE_BASE_ID. Please configure your .env file.',
      });
    }

    const tableIdentifier = airtable.tableId || airtable.tableName;
    if (!tableIdentifier) {
      logger.error('Missing AIRTABLE_TABLE_ID or AIRTABLE_TABLE_NAME in environment variables');
      return res.status(500).json({
        success: false,
        error: 'Missing AIRTABLE_TABLE_ID or AIRTABLE_TABLE_NAME. Please configure your .env file.',
      });
    }

    const url = `${AIRTABLE_API_BASE}/${airtable.baseId}/${encodeURIComponent(tableIdentifier)}`;
    
    // Fetch all records (or filter by status if provided)
    const status = req.query.status;
    // Don't specify fields parameter to get ALL fields from Airtable
    const params = {};

    if (status) {
      params.filterByFormula = `{Status} = '${status}'`;
    }

    logger.debug('Airtable API request', { url, baseId: airtable.baseId, tableId: tableIdentifier });

    const response = await axios.get(url, {
      headers: {
        Authorization: `Bearer ${airtable.apiKey}`,
        'Content-Type': 'application/json',
      },
      params,
      timeout: 30000, // 30 second timeout
    });

    const records = (response.data.records || []).map((record) => {
      // Get all fields from the record
      const fields = record.fields || {};
      
      // Map common fields with fallbacks for different naming
      const mappedRecord = {
        id: record.id,
        title: fields['Title'] || '',
        caption: fields['Caption'] || '',
        imageUrl: fields['Image URL'] || fields['Image'] || '',
        brandName: fields['Brand Name'] || fields['Brand'] || '',
        keywords: fields['Keywords'] || '',
        status: fields['Status'] || 'Pending',
        exportUrl: fields['Export URL'] || fields['Export Link'] || '',
        dominantColor: fields['Dominant Color (Auto)'] || fields['Dominant Color'] || '',
        // Include additional fields
        logo: fields['Logo'] || null,
        templateReference: fields['Template Reference'] || fields['Template'] || '',
        lastUpdated: fields['Last Updated'] || fields['Last Modified'] || '',
        // Include ALL raw fields for complete data access
        rawFields: fields,
      };
      
      return mappedRecord;
    });

    return res.status(200).json({
      success: true,
      count: records.length,
      records,
    });
  } catch (error) {
    logger.error('API: Error fetching records from Airtable', error);

    // Provide more detailed error messages
    let errorMessage = error.message || 'Failed to fetch records';
    
    if (error.response) {
      // Airtable API error
      const status = error.response.status;
      const data = error.response.data;
      
      if (status === 404) {
        errorMessage = `Airtable table not found. Check your BASE_ID (${airtable.baseId || 'not set'}) and TABLE_ID (${airtable.tableId || airtable.tableName || 'not set'})`;
      } else if (status === 401) {
        errorMessage = 'Airtable authentication failed. Check your API_KEY.';
      } else if (status === 403) {
        const airtableError = data?.error || {};
        errorMessage = `Airtable permissions error: ${airtableError.message || 'Invalid permissions or table not found'}. ` +
          `Possible issues:\n` +
          `1. API key doesn't have access to this base/table\n` +
          `2. Table ID might be incorrect\n` +
          `3. Try using TABLE_NAME instead of TABLE_ID`;
      } else if (data && data.error) {
        errorMessage = `Airtable API error: ${data.error.message || data.error.type || 'Unknown error'}`;
      } else {
        errorMessage = `Airtable API returned status ${status}`;
      }
    } else if (error.request) {
      errorMessage = 'No response from Airtable API. Check your network connection.';
    }

    return res.status(500).json({
      success: false,
      error: errorMessage,
      details: process.env.NODE_ENV === 'development' ? {
        baseId: airtable.baseId || 'not set',
        tableId: airtable.tableId || airtable.tableName || 'not set',
        hasApiKey: !!airtable.apiKey,
      } : undefined,
    });
  }
}


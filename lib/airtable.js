/**
 * Airtable API wrapper and helper functions
 * Handles fetching and updating Airtable records
 */

const axios = require('axios');
const { airtable } = require('../config/env');
const logger = require('../utils/logger');

const AIRTABLE_API_BASE = 'https://api.airtable.com/v0';

/**
 * Get Airtable API headers
 * @returns {object} Headers with authorization
 */
function getHeaders() {
  return {
    Authorization: `Bearer ${airtable.apiKey}`,
    'Content-Type': 'application/json',
  };
}

/**
 * Fetch records from Airtable where Status = "Pending"
 * @returns {Promise<Array>} Array of pending records
 */
async function fetchPendingRecords() {
  try {
    logger.info('Fetching pending records from Airtable', {
      baseId: airtable.baseId,
      tableName: airtable.tableName,
    });

    // Use table ID if provided, otherwise use table name
    const tableIdentifier = airtable.tableId || airtable.tableName;
    const url = `${AIRTABLE_API_BASE}/${airtable.baseId}/${encodeURIComponent(tableIdentifier)}`;
    
    // Filter for records where Status = "Pending" or Status is empty
    // If Status field doesn't exist, fetch all records and filter in code
    const params = {
      fields: ['Title', 'Caption', 'Image URL', 'Brand Name', 'Status', 'Keywords'],
    };
    
    // Try to filter by Status, but if field doesn't exist, we'll filter in code
    try {
      params.filterByFormula = "OR({Status} = 'Pending', {Status} = '')";
    } catch (e) {
      // If Status field doesn't exist, don't filter - we'll handle it in code
    }

    const response = await axios.get(url, {
      headers: getHeaders(),
      params,
    });

    const records = response.data.records || [];
    
    logger.success(`Fetched ${records.length} pending records`, {
      recordCount: records.length,
    });

    // Filter records - include those with Status = "Pending" or empty status
    return records
      .filter((record) => {
        const status = record.fields['Status'] || '';
        return status === 'Pending' || status === '';
      })
      .map((record) => ({
        id: record.id,
        title: record.fields['Title'] || '',
        caption: record.fields['Caption'] || '',
        imageUrl: record.fields['Image URL'] || '',
        brandName: record.fields['Brand Name'] || '',
        keywords: record.fields['Keywords'] || '',
        status: record.fields['Status'] || 'Pending', // Default to Pending if empty
      }));
  } catch (err) {
    logger.error('Error fetching pending records from Airtable', err);
    throw err;
  }
}

/**
 * Update a record in Airtable
 * @param {string} recordId - Airtable record ID
 * @param {object} fields - Fields to update (e.g., { Status: 'Ready for Review', Export Link: '...' })
 * @returns {Promise<object>} Updated record
 */
async function updateRecord(recordId, fields) {
  try {
    logger.info('Updating Airtable record', { recordId, fields });

    // Use table ID if provided, otherwise use table name
    const tableIdentifier = airtable.tableId || airtable.tableName;
    const url = `${AIRTABLE_API_BASE}/${airtable.baseId}/${encodeURIComponent(tableIdentifier)}/${recordId}`;

    const response = await axios.patch(
      url,
      {
        fields,
      },
      {
        headers: getHeaders(),
        timeout: 30000,
      }
    );

    logger.success('Record updated successfully', {
      recordId,
      updatedFields: Object.keys(fields),
    });

    return response.data;
  } catch (err) {
    // Extract detailed error information from Airtable
    let errorDetails = {
      message: err.message,
      status: err.response?.status,
      statusText: err.response?.statusText,
    };

    if (err.response?.data) {
      errorDetails.airtableError = err.response.data;
      
      // Log the actual Airtable error message
      if (err.response.data.error) {
        errorDetails.airtableMessage = err.response.data.error.message || err.response.data.error.type;
      }
    }

    logger.error('Error updating Airtable record', {
      recordId,
      fields,
      ...errorDetails,
    });

    // Create a more descriptive error message
    if (err.response?.status === 422) {
      const airtableError = err.response.data?.error;
      const errorMsg = airtableError?.message || 'Field validation failed';
      const errorType = airtableError?.type || 'UNKNOWN_ERROR';
      
      throw new Error(`Airtable 422 Error: ${errorMsg} (${errorType}). This usually means a field doesn't exist, has wrong type, or value is not allowed.`);
    }

    throw err;
  }
}

/**
 * Update record status to "Ready for Review"
 * @param {string} recordId - Airtable record ID
 * @param {string} exportLink - URL to the exported design
 * @returns {Promise<object>} Updated record
 */
async function markRecordReady(recordId, exportLink, dominantColor = null) {
  const fields = {
    Status: 'Ready for Review',
    'Export URL': exportLink,
  };
  
  // Store dominant color if provided
  if (dominantColor) {
    fields['Dominant Color (Auto)'] = dominantColor;
  }
  
  return updateRecord(recordId, fields);
}

/**
 * Update record status to "Processing"
 * Note: If "Processing" is not a valid option in the Status field,
 * this will fail gracefully and the automation will continue.
 * @param {string} recordId - Airtable record ID
 * @returns {Promise<object|null>} Updated record (or null if update fails)
 */
async function markRecordProcessing(recordId) {
  try {
    return await updateRecord(recordId, {
      Status: 'Processing',
    });
  } catch (error) {
    // If Status field doesn't exist, has wrong options, or update fails, log warning but continue
    // Common reasons: "Processing" is not in the allowed select options
    logger.warn('Failed to mark record as Processing (continuing anyway)', {
      recordId,
      error: error.message,
      note: 'Status field may not have "Processing" as an option, or field may not exist',
    });
    // Return null to indicate update was skipped, but don't throw
    return null;
  }
}

/**
 * Update record status to "Error"
 * @param {string} recordId - Airtable record ID
 * @param {string} errorMessage - Error message to store
 * @returns {Promise<object>} Updated record
 */
async function markRecordError(recordId, errorMessage) {
  return updateRecord(recordId, {
    Status: 'Error',
    'Error Message': errorMessage,
  });
}

/**
 * Fetch a single record by ID from Airtable
 * @param {string} recordId - Airtable record ID
 * @returns {Promise<object>} Record object with mapped fields
 */
async function fetchRecordById(recordId) {
  try {
    logger.info('Fetching record by ID from Airtable', { recordId });

    // Use table ID if provided, otherwise use table name
    const tableIdentifier = airtable.tableId || airtable.tableName;
    const url = `${AIRTABLE_API_BASE}/${airtable.baseId}/${encodeURIComponent(tableIdentifier)}/${recordId}`;

    const response = await axios.get(url, {
      headers: getHeaders(),
      timeout: 30000, // 30 second timeout
    });

    const record = response.data;

    logger.success('Record fetched successfully', { recordId });

    return {
      id: record.id,
      title: record.fields['Title'] || '',
      caption: record.fields['Caption'] || '',
      imageUrl: record.fields['Image URL'] || '',
      brandName: record.fields['Brand Name'] || '',
      keywords: record.fields['Keywords'] || '',
      status: record.fields['Status'] || 'Pending',
    };
  } catch (err) {
    logger.error('Error fetching record by ID from Airtable', {
      recordId,
      error: err.message,
      response: err.response?.data,
      status: err.response?.status,
    });
    throw err;
  }
}

module.exports = {
  fetchPendingRecords,
  updateRecord,
  markRecordReady,
  markRecordError,
  markRecordProcessing,
  fetchRecordById,
};


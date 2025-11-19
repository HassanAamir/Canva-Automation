/**
 * Main automation endpoint
 * Processes pending Airtable records and creates Canva designs
 * POST /api/automation/run
 */

const { fetchPendingRecords, markRecordReady, markRecordError, markRecordProcessing } = require('../../../lib/airtable');
const { duplicateTemplate, findLayer, updateTextLayer, updateImageLayer, addBrandLogo, exportDesign } = require('../../../lib/canva');
const { extractDominantColor, getOptimalTextColor } = require('../../../lib/color');
const { applyKeywordStyling } = require('../../../lib/keyword');
const logger = require('../../../utils/logger');

/**
 * Process a single Airtable record
 * @param {object} record - Airtable record
 */
async function processRecord(record) {
  const { id, title, caption, imageUrl, brandName, keywords } = record;

  logger.info('Processing record', { recordId: id, title, brandName });

  try {
    // Mark as Processing
    await markRecordProcessing(id);

    // Step 1: Duplicate the Canva template
    logger.info('Step 1: Duplicating template', { recordId: id });
    const { designId } = await duplicateTemplate();

    // Step 2: Extract dominant color from image
    logger.info('Step 2: Extracting dominant color', { recordId: id, imageUrl });
    const dominantColor = await extractDominantColor(imageUrl);
    const optimalTextColor = getOptimalTextColor(dominantColor.rgb);

    logger.info('Color analysis complete', {
      recordId: id,
      dominantColor: dominantColor.hex,
      textColor: optimalTextColor,
    });

    // Step 3: Apply keyword styling to title and caption
    // Use Keywords from Airtable if provided, otherwise auto-detect
    logger.info('Step 3: Detecting keywords', { recordId: id });
    const titleStyling = applyKeywordStyling(title);
    const captionStyling = applyKeywordStyling(caption);
    
    // If Keywords field is provided, use those for styling
    if (keywords && keywords.trim()) {
      // Parse keywords (assuming comma-separated or newline-separated)
      const keywordList = keywords.split(/[,\n]/).map(k => k.trim()).filter(k => k);
      logger.info('Using provided keywords from Airtable', { keywordList });
    }

    // Step 4: Update design elements
    logger.info('Step 4: Updating design elements', { recordId: id });

    // Find and update Title layer (try common layer names)
    const titleLayerNames = ['Title', 'title', 'Heading', 'heading', 'Headline', 'headline'];
    let titleLayer = null;
    for (const layerName of titleLayerNames) {
      titleLayer = await findLayer(designId, layerName, 'TEXT');
      if (titleLayer) break;
    }

    if (titleLayer) {
      await updateTextLayer(designId, titleLayer.id, title, {
        color: optimalTextColor,
        bold: titleStyling.hasBold,
      });
      logger.info('Title updated', { recordId: id, layerId: titleLayer.id });
    } else {
      logger.warn('Title layer not found', { recordId: id });
    }

    // Find and update Caption layer
    const captionLayerNames = ['Caption', 'caption', 'Description', 'description', 'Subtitle', 'subtitle'];
    let captionLayer = null;
    for (const layerName of captionLayerNames) {
      captionLayer = await findLayer(designId, layerName, 'TEXT');
      if (captionLayer) break;
    }

    if (captionLayer) {
      await updateTextLayer(designId, captionLayer.id, caption, {
        color: optimalTextColor,
        bold: captionStyling.hasBold,
      });
      logger.info('Caption updated', { recordId: id, layerId: captionLayer.id });
    } else {
      logger.warn('Caption layer not found', { recordId: id });
    }

    // Find and update Image layer
    const imageLayerNames = ['Image', 'image', 'Photo', 'photo', 'Picture', 'picture', 'Background', 'background'];
    let imageLayer = null;
    for (const layerName of imageLayerNames) {
      imageLayer = await findLayer(designId, layerName, 'IMAGE');
      if (imageLayer) break;
    }

    if (imageLayer) {
      await updateImageLayer(designId, imageLayer.id, imageUrl);
      logger.info('Image updated', { recordId: id, layerId: imageLayer.id });
    } else {
      logger.warn('Image layer not found', { recordId: id });
    }

    // Step 5: Add brand logo if brand name provided
    if (brandName) {
      logger.info('Step 5: Adding brand logo', { recordId: id, brandName });
      try {
        await addBrandLogo(designId, brandName);
      } catch (logoError) {
        logger.warn('Failed to add brand logo (continuing)', {
          recordId: id,
          brandName,
          error: logoError.message,
        });
      }
    }

    // Step 6: Export the design
    logger.info('Step 6: Exporting design', { recordId: id });
    const exportResult = await exportDesign(designId, 'png');
    const exportLink = exportResult.downloadUrl;

    // Step 7: Update Airtable record
    logger.info('Step 7: Updating Airtable record', { recordId: id });
    await markRecordReady(id, exportLink, dominantColor.hex);

    logger.success('Record processed successfully', {
      recordId: id,
      designId,
      exportLink,
    });

    return {
      success: true,
      recordId: id,
      designId,
      exportLink,
    };
  } catch (error) {
    logger.error('Error processing record', {
      recordId: id,
      error: error.message,
    });

    // Mark record as error in Airtable
    try {
      await markRecordError(id, error.message || 'Unknown error occurred');
    } catch (updateError) {
      logger.error('Failed to mark record as error', {
        recordId: id,
        error: updateError.message,
      });
    }

    return {
      success: false,
      recordId: id,
      error: error.message,
    };
  }
}

/**
 * Main handler for automation endpoint
 */
export default async function handler(req, res) {
  // Allow both GET and POST for flexibility
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    logger.info('=== AUTOMATION STARTED ===');

    // Fetch pending records
    const records = await fetchPendingRecords();

    if (records.length === 0) {
      logger.info('No pending records found');
      return res.status(200).json({
        success: true,
        message: 'No pending records to process',
        processed: 0,
        results: [],
      });
    }

    logger.info(`Processing ${records.length} record(s)`, {
      recordCount: records.length,
    });

    // Process each record
    const results = [];
    for (const record of records) {
      const result = await processRecord(record);
      results.push(result);

      // Small delay between records to avoid rate limiting
      if (records.length > 1) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
      }
    }

    const successCount = results.filter((r) => r.success).length;
    const errorCount = results.filter((r) => !r.success).length;

    logger.info('=== AUTOMATION COMPLETED ===', {
      total: records.length,
      successful: successCount,
      errors: errorCount,
    });

    return res.status(200).json({
      success: true,
      processed: records.length,
      successful: successCount,
      errors: errorCount,
      results,
    });
  } catch (error) {
    logger.error('Automation failed', error);

    return res.status(500).json({
      success: false,
      error: error.message || 'Automation failed',
    });
  }
}


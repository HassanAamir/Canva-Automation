/**
 * Optional cron script for scheduled automation
 * Runs the automation endpoint at specified intervals
 * Usage: node scripts/cron.js
 */

const cron = require('node-cron');
const axios = require('axios');
const { app } = require('../config/env');
const logger = require('../utils/logger');

/**
 * Trigger automation endpoint
 */
async function triggerAutomation() {
  try {
    const url = `${app.baseUrl}/api/automation/run`;
    logger.info('Cron: Triggering automation', { url });

    const response = await axios.post(url);

    logger.success('Cron: Automation completed', {
      status: response.status,
      data: response.data,
    });
  } catch (error) {
    logger.error('Cron: Automation failed', error);
  }
}

// Schedule automation to run every hour (adjust as needed)
// Cron format: minute hour day month day-of-week
// '0 * * * *' = every hour at minute 0
// '*/30 * * * *' = every 30 minutes
// '0 9 * * *' = every day at 9 AM

const CRON_SCHEDULE = process.env.CRON_SCHEDULE || '0 * * * *'; // Default: every hour

logger.info('Starting cron scheduler', {
  schedule: CRON_SCHEDULE,
  baseUrl: app.baseUrl,
});

// Schedule the job
const job = cron.schedule(CRON_SCHEDULE, () => {
  logger.info('Cron job triggered', { schedule: CRON_SCHEDULE });
  triggerAutomation();
}, {
  scheduled: true,
  timezone: 'America/New_York', // Adjust timezone as needed
});

// Optionally run immediately on start (set RUN_ON_START=true in env)
if (process.env.RUN_ON_START === 'true') {
  logger.info('Running automation on startup');
  triggerAutomation();
}

logger.info('Cron scheduler started. Press Ctrl+C to stop.');

// Keep the process running
process.on('SIGINT', () => {
  logger.info('Stopping cron scheduler');
  job.stop();
  process.exit(0);
});


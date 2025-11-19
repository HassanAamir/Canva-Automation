/**
 * Logger utility for console and error logging
 * Provides structured logging with timestamps and log levels
 */

/**
 * Format timestamp for logs
 * @returns {string} Formatted timestamp
 */
function getTimestamp() {
  return new Date().toISOString();
}

/**
 * Log info message
 * @param {string} message - Log message
 * @param {object} data - Optional data object
 */
function info(message, data = null) {
  const timestamp = getTimestamp();
  if (data) {
    console.log(`[${timestamp}] [INFO] ${message}`, data);
  } else {
    console.log(`[${timestamp}] [INFO] ${message}`);
  }
}

/**
 * Log error message
 * @param {string} message - Error message
 * @param {Error|object} error - Error object or additional data
 */
function error(message, err = null) {
  const timestamp = getTimestamp();
  if (err instanceof Error) {
    console.error(`[${timestamp}] [ERROR] ${message}`, {
      message: err.message,
      stack: err.stack,
      ...(err.response && {
        status: err.response.status,
        statusText: err.response.statusText,
        data: err.response.data,
      }),
    });
  } else if (err) {
    console.error(`[${timestamp}] [ERROR] ${message}`, err);
  } else {
    console.error(`[${timestamp}] [ERROR] ${message}`);
  }
}

/**
 * Log warning message
 * @param {string} message - Warning message
 * @param {object} data - Optional data object
 */
function warn(message, data = null) {
  const timestamp = getTimestamp();
  if (data) {
    console.warn(`[${timestamp}] [WARN] ${message}`, data);
  } else {
    console.warn(`[${timestamp}] [WARN] ${message}`);
  }
}

/**
 * Log debug message (only in development)
 * @param {string} message - Debug message
 * @param {object} data - Optional data object
 */
function debug(message, data = null) {
  if (process.env.NODE_ENV === 'development') {
    const timestamp = getTimestamp();
    if (data) {
      console.log(`[${timestamp}] [DEBUG] ${message}`, data);
    } else {
      console.log(`[${timestamp}] [DEBUG] ${message}`);
    }
  }
}

/**
 * Log success message
 * @param {string} message - Success message
 * @param {object} data - Optional data object
 */
function success(message, data = null) {
  const timestamp = getTimestamp();
  if (data) {
    console.log(`[${timestamp}] [SUCCESS] ${message}`, data);
  } else {
    console.log(`[${timestamp}] [SUCCESS] ${message}`);
  }
}

module.exports = {
  info,
  error,
  warn,
  debug,
  success,
};


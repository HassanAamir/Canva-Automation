/**
 * Utility script to convert Google Drive URLs to direct image URLs
 * Run: node convert-google-drive-urls.js
 */

// Your Google Drive URLs
const driveUrls = [
  'https://drive.google.com/open?id=1Rt9p9ITDJOxIKEUOxRDfnHCjy6FwD-Qf&usp=drive_copy',
  'https://drive.google.com/open?id=1LZpyQx3QpzwvGNs2p4c__gPu3X7xKKv7&usp=drive_copy',
  'https://drive.google.com/open?id=1148bUHerF2e5WyxW21LZUdqjrlUNK1pu&usp=drive_copy',
  'https://drive.google.com/open?id=1eUQ6aFG-KJcz9E_skdNRLQKVemsAM3d6&usp=drive_copy',
  'https://drive.google.com/open?id=1v3LNCFOfqKHXKhbDIGvgeeIHlV0PcQUs&usp=drive_copy',
];

/**
 * Convert Google Drive share URL to direct image URL
 */
function convertDriveUrl(url) {
  // Extract file ID from various Google Drive URL formats
  let fileId = null;
  
  // Format 1: https://drive.google.com/open?id=FILE_ID&usp=drive_copy
  const match1 = url.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (match1) {
    fileId = match1[1];
  }
  
  // Format 2: https://drive.google.com/file/d/FILE_ID/view
  const match2 = url.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
  if (match2) {
    fileId = match2[1];
  }
  
  if (!fileId) {
    console.warn(`Could not extract file ID from: ${url}`);
    return url;
  }
  
  // Convert to direct image URL
  return `https://drive.google.com/uc?export=view&id=${fileId}`;
}

console.log('Google Drive URL Conversion:\n');
console.log('='.repeat(80));

driveUrls.forEach((url, index) => {
  const converted = convertDriveUrl(url);
  console.log(`\n${index + 1}. Original:`);
  console.log(`   ${url}`);
  console.log(`   Converted:`);
  console.log(`   ${converted}`);
});

console.log('\n' + '='.repeat(80));
console.log('\nCopy these converted URLs to your Airtable "Image URL" field.\n');


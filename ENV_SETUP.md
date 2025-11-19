# Environment Setup Instructions

## Required Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Airtable Configuration
AIRTABLE_API_KEY=your_airtable_api_key_here
AIRTABLE_BASE_ID=your_airtable_base_id_here
AIRTABLE_TABLE_NAME=your_table_name_here

# Canva Configuration
CANVA_API_KEY=your_canva_api_key_here
CANVA_TEMPLATE_ID=your_canva_template_id_here

# Application Configuration
BASE_URL=http://localhost:3000
NODE_ENV=development
```

## How to Get API Keys

### Airtable API Key

1. Go to https://airtable.com/api
2. Select your base
3. Click "Generate API key"
4. Copy the API key to `.env` as `AIRTABLE_API_KEY`
5. The Base ID is visible in the API documentation URL: `https://api.airtable.com/v0/{BASE_ID}/...`
6. Copy the table name exactly as it appears in your Airtable base

### Canva API Key

1. Go to https://www.canva.com/developers/
2. Create a new app or use an existing one
3. Generate an API key
4. Copy the API key to `.env` as `CANVA_API_KEY`
5. Create or select a template in Canva
6. Get the template ID from the Canva template URL or API

## Airtable Table Structure

Your Airtable table should have the following fields:

- **Title** (Single line text) - The title text for the design
- **Caption** (Long text) - The caption/description text
- **Image URL** (URL) - URL to the image to use in the design
- **Brand Name** (Single line text) - Brand name for logo lookup
- **Status** (Single select) - Options: "Pending", "Ready for Review", "Error"
- **Export Link** (URL, optional) - Will be filled automatically when design is exported
- **Error Message** (Long text, optional) - Will be filled if processing fails

## Canva Template Requirements

Your Canva template should have layers with these names (case-insensitive):

- **Title layer**: "Title", "Heading", or "Headline"
- **Caption layer**: "Caption", "Description", or "Subtitle"
- **Image layer**: "Image", "Photo", "Picture", or "Background"
- **Logo layer** (optional): "Logo"

Note: The automation will try multiple common layer names if the exact name isn't found.

## Brand Logo Mapping

To enable automatic brand logo insertion, edit `lib/canva.js` and update the `brandLogos` object in the `addBrandLogo` function:

```javascript
const brandLogos = {
  'Brand Name 1': 'https://example.com/logos/brand1.png',
  'Brand Name 2': 'https://example.com/logos/brand2.png',
  // Add more mappings as needed
};
```

## Testing

1. Create a test record in Airtable with Status = "Pending"
2. Run the development server: `npm run dev`
3. Trigger automation: Visit `http://localhost:3000/api/automation/run`
4. Check the console logs for processing details
5. Verify the Airtable record status is updated to "Ready for Review"


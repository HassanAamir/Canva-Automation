# How Canva Gets Your Record Data and Processes It

## Complete Flow Diagram

```
┌─────────────────┐
│  Airtable       │
│  Record Data    │
└────────┬────────┘
         │
         │ 1. User clicks "Run Automation" on card
         ▼
┌─────────────────────────────────────┐
│  Frontend (Dashboard.js)            │
│  - Gets recordId from card           │
│  - Calls /api/automation/run-single  │
└────────┬─────────────────────────────┘
         │
         │ 2. POST /api/automation/run-single
         │    Body: { recordId: "rec1qRb823kZLdqa4" }
         ▼
┌─────────────────────────────────────┐
│  API: run-single.js                  │
│  Step 1: Fetch Record from Airtable │
│  - Uses recordId to get full record  │
│  - Extracts: Title, Caption, Image,  │
│    Brand Name, Keywords              │
└────────┬─────────────────────────────┘
         │
         │ 3. Record data extracted
         ▼
┌─────────────────────────────────────┐
│  Step 2: Duplicate Canva Template    │
│  - Calls Canva API                    │
│  - Uses CANVA_TEMPLATE_ID            │
│  - Creates new design copy            │
│  - Returns designId                   │
└────────┬─────────────────────────────┘
         │
         │ 4. New design created
         ▼
┌─────────────────────────────────────┐
│  Step 3: Extract Dominant Color       │
│  - Downloads image from Image URL    │
│  - Uses node-vibrant library         │
│  - Gets dominant color               │
│  - Calculates optimal text color     │
└────────┬─────────────────────────────┘
         │
         │ 5. Color extracted
         ▼
┌─────────────────────────────────────┐
│  Step 4: Update Canva Design          │
│  ┌──────────────────────────────┐    │
│  │ 4a. Find Title Layer          │    │
│  │     - Searches for "Title"    │    │
│  │     - Updates text content    │    │
│  │     - Applies color & bold    │    │
│  └──────────────────────────────┘    │
│  ┌──────────────────────────────┐    │
│  │ 4b. Find Caption Layer        │    │
│  │     - Searches for "Caption"   │    │
│  │     - Updates text content    │    │
│  │     - Applies color & bold    │    │
│  └──────────────────────────────┘    │
│  ┌──────────────────────────────┐    │
│  │ 4c. Find Image Layer          │    │
│  │     - Searches for "Image"     │    │
│  │     - Downloads image from URL│    │
│  │     - Uploads to Canva        │    │
│  │     - Replaces layer image    │    │
│  └──────────────────────────────┘    │
│  ┌──────────────────────────────┐    │
│  │ 4d. Find Logo Layer (optional)│    │
│  │     - Searches for "Logo"     │    │
│  │     - Gets logo URL by brand  │    │
│  │     - Replaces logo image     │    │
│  └──────────────────────────────┘    │
└────────┬─────────────────────────────┘
         │
         │ 6. Design updated
         ▼
┌─────────────────────────────────────┐
│  Step 5: Export Design               │
│  - Calls Canva export API            │
│  - Requests PNG format               │
│  - Polls for completion              │
│  - Gets download URL                 │
└────────┬─────────────────────────────┘
         │
         │ 7. Export URL received
         ▼
┌─────────────────────────────────────┐
│  Step 6: Update Airtable              │
│  - Updates Status = "Ready"          │
│  - Saves Export URL                  │
│  - Saves Dominant Color              │
└─────────────────────────────────────┘
         │
         │ 8. Record updated
         ▼
┌─────────────────────────────────────┐
│  Response to Frontend                │
│  { success: true,                    │
│    designId: "...",                  │
│    exportLink: "..." }               │
└─────────────────────────────────────┘
```

## Detailed Step-by-Step Process

### Step 1: Fetch Record from Airtable

**Code Location**: `pages/api/automation/run-single.js` → `fetchRecordById()`

```javascript
// Gets the full record from Airtable using recordId
const record = await fetchRecordById(recordId);

// Extracted data:
{
  id: "rec1qRb823kZLdqa4",
  title: "Nature's Cancer Fighter",
  caption: "Nature's Cancer Fighter",
  imageUrl: "https://drive.google.com/...",
  brandName: "Science Pulse",
  keywords: "15-20"
}
```

### Step 2: Duplicate Canva Template

**Code Location**: `lib/canva.js` → `duplicateTemplate()`

```javascript
// Uses your template ID from .env
const { designId } = await duplicateTemplate();

// What happens:
// 1. Calls Canva API: POST /designs
// 2. Sends: { design_type: 'TEMPLATE', template_id: 'DAG4CR6pgCg' }
// 3. Canva creates a copy of your template
// 4. Returns new designId
```

### Step 3: Extract Dominant Color

**Code Location**: `lib/color.js` → `extractDominantColor()`

```javascript
// Downloads your image
const dominantColor = await extractDominantColor(imageUrl);

// What happens:
// 1. Downloads image from Image URL
// 2. Uses node-vibrant to analyze colors
// 3. Gets dominant color (e.g., #3A5F8A)
// 4. Calculates if it's dark or light
// 5. Determines best text color (white or black)
```

### Step 4: Update Canva Design Layers

**Code Location**: `pages/api/automation/run-single.js` → `processRecord()`

#### 4a. Update Title Layer

```javascript
// Finds layer named "Title", "Heading", or "Headline"
const titleLayer = await findLayer(designId, 'Title', 'TEXT');

// Updates the layer
await updateTextLayer(designId, titleLayer.id, title, {
  color: optimalTextColor,  // From color extraction
  bold: titleStyling.hasBold  // From keyword detection
});
```

#### 4b. Update Caption Layer

```javascript
// Finds layer named "Caption", "Description", or "Subtitle"
const captionLayer = await findLayer(designId, 'Caption', 'TEXT');

// Updates the layer
await updateTextLayer(designId, captionLayer.id, caption, {
  color: optimalTextColor,
  bold: captionStyling.hasBold
});
```

#### 4c. Update Image Layer

```javascript
// Finds layer named "Image", "Photo", "Picture", or "Background"
const imageLayer = await findLayer(designId, 'Image', 'IMAGE');

// What happens:
// 1. Downloads image from Image URL
// 2. Uploads to Canva
// 3. Gets uploaded image ID
// 4. Replaces layer's image with new one
await updateImageLayer(designId, imageLayer.id, imageUrl);
```

#### 4d. Update Logo Layer (Optional)

```javascript
// Finds layer named "Logo"
const logoLayer = await findLayer(designId, 'Logo', 'IMAGE');

// Gets logo URL from brand name mapping
const logoUrl = brandLogos[brandName];  // e.g., "Science Pulse" → logo URL

// Replaces logo
await updateImageLayer(designId, logoLayer.id, logoUrl);
```

### Step 5: Export Design

**Code Location**: `lib/canva.js` → `exportDesign()`

```javascript
// Exports as PNG
const exportResult = await exportDesign(designId, 'png');

// What happens:
// 1. Calls Canva API: POST /designs/{designId}/exports
// 2. Requests PNG format, HIGH quality
// 3. Gets export ID
// 4. Polls export status until complete
// 5. Returns download URL
```

### Step 6: Update Airtable

**Code Location**: `lib/airtable.js` → `markRecordReady()`

```javascript
// Updates the record
await markRecordReady(recordId, exportLink, dominantColor.hex);

// What happens:
// 1. Updates Status = "Ready for Review"
// 2. Saves Export URL
// 3. Saves Dominant Color (Auto)
```

## Data Flow Summary

```
Airtable Record
    ↓
[Extract] Title, Caption, Image URL, Brand Name
    ↓
Canva Template (DAG4CR6pgCg)
    ↓
[Duplicate] → New Design
    ↓
[Download Image] → Extract Color
    ↓
[Update Layers]
    ├─ Title Layer → Title text + color
    ├─ Caption Layer → Caption text + color
    ├─ Image Layer → Image from URL
    └─ Logo Layer → Brand logo (if configured)
    ↓
[Export] → PNG file
    ↓
[Get Download URL]
    ↓
[Update Airtable] → Status + Export URL + Color
```

## Key Files and Functions

| Step | File | Function |
|------|------|----------|
| Fetch Record | `pages/api/automation/run-single.js` | `fetchRecordById()` |
| Duplicate Template | `lib/canva.js` | `duplicateTemplate()` |
| Extract Color | `lib/color.js` | `extractDominantColor()` |
| Find Layers | `lib/canva.js` | `findLayer()` |
| Update Text | `lib/canva.js` | `updateTextLayer()` |
| Update Image | `lib/canva.js` | `updateImageLayer()` |
| Export Design | `lib/canva.js` | `exportDesign()` |
| Update Airtable | `lib/airtable.js` | `markRecordReady()` |

## Troubleshooting

If you get `{"success":false,"error":"Error"}`:

1. **Check server logs** - Look at terminal where `npm run dev` is running
2. **Verify Canva credentials** - Check `.env` has correct CANVA_TEMPLATE_ID
3. **Check Canva API** - Ensure OAuth is working
4. **Verify layer names** - Make sure your Canva design has layers named correctly
5. **Check image URLs** - Ensure Image URLs are accessible

The detailed error should appear in server logs!


# Canva Layer Setup Guide

## Your Template ID
✅ **Template ID**: `DAG4CR6pgCg`

This has been added to your `.env` file.

## Required Layer Names

Your Canva design **MUST** have layers with these names for the automation to work:

### 1. Title Layer
**Name one of these** (case-insensitive):
- `Title`
- `Heading`
- `Headline`

This layer will be replaced with the Title from Airtable.

### 2. Caption Layer
**Name one of these** (case-insensitive):
- `Caption`
- `Description`
- `Subtitle`

This layer will be replaced with the Caption from Airtable.

### 3. Image Layer
**Name one of these** (case-insensitive):
- `Image`
- `Photo`
- `Picture`
- `Background`

This layer will be replaced with the Image URL from Airtable.

### 4. Logo Layer (Optional)
**Name one of these** (case-insensitive):
- `Logo`
- `Brand Logo`

This layer will be replaced with the brand logo (if configured).

## How to Name Layers in Canva

1. **Select the layer** in your Canva design
2. **Click on the layer name** in the left sidebar (or right-click → Rename)
3. **Type the exact name** (e.g., "Title", "Caption", "Image")
4. **Press Enter** to save

## Example Layout

Your Canva design should look something like this:

```
┌─────────────────────────┐
│                         │
│      [Image Layer]      │  ← Name this "Image"
│                         │
│   [Title Layer]         │  ← Name this "Title"
│                         │
│   [Caption Layer]       │  ← Name this "Caption"
│                         │
│   [Logo Layer]          │  ← Name this "Logo" (optional)
│                         │
└─────────────────────────┘
```

## Testing Your Setup

1. **Verify Layer Names**:
   - Open your design: https://www.canva.com/design/DAG4CR6pgCg/GH-9B1Kon9l4jMBzwPpOsQ/edit
   - Check that layers are named correctly
   - The automation will find them automatically

2. **Test Template Duplication**:
   ```bash
   curl -X POST http://localhost:3001/api/canva/duplicate
   ```
   Should return a new design ID if successful.

3. **Run Automation**:
   - Make sure Status field exists in Airtable
   - Set records to "Pending"
   - Click "Run Automation" in dashboard

## Important Notes

- **Layer names are case-insensitive**: "Title", "title", "TITLE" all work
- **Exact match required**: "Title Text" won't match, but "Title" will
- **Multiple layers**: If you have multiple layers with the same name, the first one found will be used
- **Layer types**: 
  - Title/Caption must be TEXT layers
  - Image/Logo must be IMAGE layers

## Troubleshooting

### "Layer not found" error
- ✅ Check layer names match exactly
- ✅ Verify layer types (text vs image)
- ✅ Make sure layers are not locked or hidden

### "Template not found" error
- ✅ Verify Template ID: `DAG4CR6pgCg`
- ✅ Check Canva API credentials
- ✅ Ensure design is accessible

### Text not updating
- ✅ Verify layer is a TEXT layer (not image)
- ✅ Check layer name matches exactly
- ✅ Make sure layer is not locked


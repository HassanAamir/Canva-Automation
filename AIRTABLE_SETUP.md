# Airtable Setup Guide

## Required Fields

Your Airtable table **must have** these exact field names:

1. **Title** - Single line text or Long text
2. **Caption** - Long text
3. **Image URL** - URL field (or Single line text)
4. **Brand Name** - Single line text
5. **Status** - Single select field with these options:
   - `Pending`
   - `Processing`
   - `Ready for Review`
   - `Error`

## Optional Fields

- **Keywords** - Long text (optional)
- **Export URL** - URL field (will be auto-filled)
- **Dominant Color (Auto)** - Single line text (will be auto-filled)
- **Error Message** - Long text (will be auto-filled)

## Important: Status Field

**You MUST add a Status field** and set records to "Pending" for them to be processed!

### How to Add Status Field:

1. In your Airtable table, click the "+" button to add a new field
2. Name it: **Status**
3. Set field type to: **Single select**
4. Add these options:
   - Pending
   - Processing
   - Ready for Review
   - Error
5. Set all your records to **"Pending"** status

## Google Drive Image URLs

Your Image URLs are Google Drive links. These need to be converted to direct image URLs.

### Convert Google Drive URL to Direct Image URL:

**Format:**
```
https://drive.google.com/file/d/FILE_ID/view?usp=sharing
```

**Convert to:**
```
https://drive.google.com/uc?export=view&id=FILE_ID
```

**Or use:**
```
https://lh3.googleusercontent.com/d/FILE_ID
```

### Example:
- Original: `https://drive.google.com/open?id=1Rt9p9ITDJOxIKEUOxRDfnHCjy6FwD-Qf&usp=drive_copy`
- Converted: `https://drive.google.com/uc?export=view&id=1Rt9p9ITDJOxIKEUOxRDfnHCjy6FwD-Qf`

## Your Current Data

Based on your data, here's what you have:
- ✅ Title
- ✅ Caption  
- ✅ Image URL (but needs conversion from Google Drive)
- ✅ Brand Name

**Missing:**
- ❌ **Status field** - You MUST add this!

## Quick Setup Steps

1. **Add Status Field:**
   - Field name: `Status`
   - Type: Single select
   - Options: Pending, Processing, Ready for Review, Error

2. **Set All Records to "Pending":**
   - Select all records
   - Set Status = "Pending"

3. **Convert Google Drive URLs** (optional but recommended):
   - Update Image URL field to use direct image links
   - Or the code will try to download from Google Drive (may fail)

4. **Test:**
   - Restart your server
   - Visit dashboard
   - Click "Run Automation"

## Field Mapping

| Your Column | Expected Field Name | Status |
|------------|-------------------|--------|
| Column 1 | Title | ✅ |
| Column 2 | Caption | ✅ |
| Column 3 | Image URL | ⚠️ (Google Drive - needs conversion) |
| Column 4 | Logo | ℹ️ (Not used by automation) |
| Column 5 | Brand Name | ✅ |
| Column 6 | Template Reference | ℹ️ (Not used) |
| - | **Status** | ❌ **MISSING - ADD THIS!** |


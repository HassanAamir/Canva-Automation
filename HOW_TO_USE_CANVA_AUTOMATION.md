# How to Use Canva Automation

## Step-by-Step Guide

### Prerequisites

1. ✅ Airtable table set up with records
2. ✅ Status field added and records set to "Pending"
3. ✅ Canva template ID configured in `.env`
4. ✅ Server running (`npm run dev`)

### Step 1: Prepare Your Canva Template

1. **Create or Select Your Template in Canva**
   - Go to https://www.canva.com
   - Create a design template
   - Note: The template layout, fonts, and colors will stay fixed - only content changes

2. **Name Your Layers Correctly**
   Your template should have layers with these names (case-insensitive):
   - **Title layer**: "Title", "Heading", or "Headline"
   - **Caption layer**: "Caption", "Description", or "Subtitle"
   - **Image layer**: "Image", "Photo", "Picture", or "Background"
   - **Logo layer** (optional): "Logo"

3. **Get Your Template ID**
   - In Canva, open your template
   - The template ID is usually in the URL or you can find it in Canva's API
   - Update your `.env` file:
     ```
     CANVA_TEMPLATE_ID=your_template_id_here
     ```

### Step 2: Configure Brand Logos (Optional)

If you want automatic logo insertion:

1. **Edit `lib/canva.js`**
   - Find the `addBrandLogo()` function
   - Update the `brandLogos` object:
   ```javascript
   const brandLogos = {
     'Science Pulse': 'https://example.com/logos/science-pulse.png',
     'Tech Time': 'https://example.com/logos/tech-time.png',
     'Prehistoric World': 'https://example.com/logos/prehistoric-world.png',
     'Global Report': 'https://example.com/logos/global-report.png',
     'Animal World': 'https://example.com/logos/animal-world.png',
   };
   ```

2. **Upload Logos**
   - Host your logos on a public URL (e.g., Imgur, Cloudinary, or your server)
   - Add the URLs to the `brandLogos` object

### Step 3: Prepare Your Airtable Records

1. **Add Required Fields** (if not already):
   - Title
   - Caption
   - Image URL (use direct image URLs, not Google Drive share links)
   - Brand Name
   - **Status** (set to "Pending" for records to process)

2. **Set Status to "Pending"**
   - Select all records you want to process
   - Set Status = "Pending"

### Step 4: Run the Automation

#### Option A: Using the Dashboard (Recommended)

1. **Open Dashboard**
   - Go to `http://localhost:3002`
   - You should see your records

2. **Click "Run Automation" Button**
   - Located at the top right of the dashboard
   - Shows number of pending records: "Run Automation (5 pending)"

3. **Wait for Processing**
   - The button will show "Processing..." with a spinner
   - Records will update to "Processing" status
   - Check console logs for progress

4. **Check Results**
   - Records will update to "Ready for Review" when complete
   - Export URL will be filled automatically
   - Click "View Design" to see the exported design

#### Option B: Using API Directly

1. **Trigger via Browser**
   - Visit: `http://localhost:3002/api/automation/run`

2. **Trigger via curl**
   ```bash
   curl -X POST http://localhost:3002/api/automation/run
   ```

3. **Check Response**
   - Returns JSON with processing results
   - Check Airtable for updated records

### Step 5: Monitor Progress

1. **Dashboard**
   - Statistics cards show: Total, Pending, Processing, Ready, Errors
   - Records update in real-time (refresh every 30 seconds)

2. **Server Logs**
   - Check terminal where `npm run dev` is running
   - See detailed logs for each step:
     - Template duplication
     - Color extraction
     - Text/image updates
     - Export status

3. **Airtable**
   - Status field updates automatically
   - Export URL filled when complete
   - Error Message filled if something fails

## What the Automation Does

For each "Pending" record:

1. ✅ **Duplicates Template** - Creates a copy of your Canva template
2. ✅ **Extracts Color** - Analyzes image to get dominant color
3. ✅ **Updates Title** - Replaces title text with dynamic color
4. ✅ **Updates Caption** - Replaces caption text
5. ✅ **Updates Image** - Replaces image layer with your image URL
6. ✅ **Adds Logo** - Inserts brand logo (if configured)
7. ✅ **Applies Keywords** - Detects and styles keywords (bold/highlight)
8. ✅ **Exports Design** - Exports as PNG
9. ✅ **Updates Airtable** - Saves export URL and updates status

## Troubleshooting

### Records Not Processing

- ✅ Check Status = "Pending"
- ✅ Verify all required fields are filled
- ✅ Check server logs for errors

### Canva Errors

- ✅ Verify CANVA_TEMPLATE_ID in `.env`
- ✅ Check Canva API credentials
- ✅ Ensure template has correct layer names

### Image Errors

- ✅ Use direct image URLs (not Google Drive share links)
- ✅ Ensure images are publicly accessible
- ✅ Check image format (JPG, PNG supported)

### Export Not Working

- ✅ Check Canva API permissions
- ✅ Verify template ID is correct
- ✅ Wait for export to complete (may take 30-60 seconds)

## Example Workflow

1. **Morning**: Add 10 new records to Airtable, set Status = "Pending"
2. **Click "Run Automation"** in dashboard
3. **Wait 2-5 minutes** (depending on number of records)
4. **Review**: Check "Ready for Review" records
5. **Download**: Click "View Design" to see final designs
6. **Approve**: Update Status to "Approved" manually (optional)

## Tips

- ✅ Process records in batches (10-20 at a time)
- ✅ Monitor server logs for any issues
- ✅ Keep Canva template simple for faster processing
- ✅ Use high-quality images for better color extraction
- ✅ Test with 1-2 records first before bulk processing


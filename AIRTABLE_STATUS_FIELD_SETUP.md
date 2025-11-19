# Airtable Status Field Setup Guide

## Issue: 422 Error When Updating Status

If you're getting a `422 Unprocessable Entity` error when trying to update the Status field, it means:

1. **The Status field is a Single Select field** with predefined options
2. **The value you're trying to set is not in the allowed options**
3. **Your API key doesn't have permission to create new select options**

## Solution: Add "Processing" to Status Field Options

### Step 1: Open Your Airtable Base
1. Go to your Airtable base: https://airtable.com/applK7iSNYqTYnudx
2. Open the table: `Table 1`

### Step 2: Edit the Status Field
1. Click on the **Status** column header
2. Click **Customize field type** or the field settings icon
3. Make sure it's set to **Single select**

### Step 3: Add "Processing" Option
1. In the field options, you should see a list of allowed values
2. Click **Add option** or the **+** button
3. Type: `Processing`
4. Click **Save** or press Enter

### Step 4: Verify All Required Options
Make sure your Status field has these options:
- ✅ `Pending`
- ✅ `Processing` ← **Add this if missing**
- ✅ `Ready for Review`
- ✅ `Error`

### Step 5: Test Again
After adding "Processing" as an option, try running the automation again.

## Alternative: Skip Status Updates

If you don't want to add "Processing" as an option, the automation will still work! The code now handles this gracefully:

- It tries to set Status to "Processing"
- If it fails, it logs a warning and continues
- The automation completes successfully
- Only the Status field won't be updated (other fields like Export URL will still be updated)

## Current Status Field Options

Based on your Airtable setup, your Status field should have these options:
- `Pending` - Initial state
- `Processing` - While automation is running (optional)
- `Ready for Review` - When design is complete
- `Error` - If something goes wrong

## API Permissions

If you want the API to be able to create new select options automatically, you need to:
1. Go to Airtable Account Settings
2. Check your API token permissions
3. Ensure it has write access to create new select options

However, it's better to pre-define all options in Airtable rather than creating them via API.


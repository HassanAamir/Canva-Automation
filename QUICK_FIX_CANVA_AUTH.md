# Quick Fix: Canva Authentication Error

## Error Message
```
Canva API requires a direct access token (CANVA_API_KEY). 
Client credentials OAuth flow is not supported.
```

## Solution: Get Canva Access Token

### Step 1: Get Access Token from Canva

**Option A: Canva Developer Portal (Recommended)**
1. Go to: https://www.canva.dev/
2. Sign in with your Canva account
3. Navigate to your app (or create one)
4. Go to "API Keys" or "Access Tokens" section
5. Click "Generate Access Token" or "Create Token"
6. Copy the token (starts with `cnv_`)

**Option B: If you already have a token**
- Use your existing access token directly

### Step 2: Add to .env File

Open your `.env` file and add:

```bash
CANVA_API_KEY=cnv_your_access_token_here
```

**Example:**
```bash
CANVA_API_KEY=cnv_abc123xyz789...
CANVA_TEMPLATE_ID=DAG4CR6pgCg
```

### Step 3: Restart Server

```bash
# Stop the server (Ctrl+C)
# Then restart:
npm run dev
```

### Step 4: Retry Automation

1. Go to your dashboard: http://localhost:3001
2. Find the record with "Error" status
3. Click the **"Retry Automation"** button (orange button)
4. The automation should now work!

## Verify It's Working

After adding `CANVA_API_KEY`, you should see in the logs:
```
[DEBUG] Using provided Canva API key
```

Instead of the authentication error.

## Still Having Issues?

1. **Check token format**: Should start with `cnv_`
2. **Check token hasn't expired**: Get a new one if needed
3. **Check token permissions**: Ensure it has `design:read` and `design:write` scopes
4. **See full guide**: `CANVA_AUTHENTICATION_SETUP.md`

## Retry Button

Cards with "Error" status now have a **"Retry Automation"** button that you can click to try again after fixing the issue.


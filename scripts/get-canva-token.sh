#!/bin/bash

# Script to help get Canva API access token
# Canva API doesn't support client_credentials, so you need to get a token manually

echo "=========================================="
echo "Canva API Access Token Helper"
echo "=========================================="
echo ""
echo "Canva API does NOT support client_credentials OAuth flow."
echo "You need to get an access token manually from Canva Developer Portal."
echo ""
echo "Steps:"
echo "1. Go to: https://www.canva.dev/"
echo "2. Sign in with your Canva account"
echo "3. Navigate to your app settings"
echo "4. Find 'API Keys' or 'Access Tokens' section"
echo "5. Generate a new access token"
echo "6. Copy the token (it will look like: cnv_xxxxxxxxxxxxx)"
echo "7. Add it to your .env file as: CANVA_API_KEY=cnv_xxxxxxxxxxxxx"
echo ""
echo "Your current credentials:"
echo "Client ID: ${CANVA_CLIENT_ID:-not set}"
echo "Client Secret: ${CANVA_CLIENT_SECRET:-not set}"
echo ""
echo "After getting the access token, update your .env file:"
echo "  CANVA_API_KEY=your_access_token_here"
echo ""
echo "For more details, see: CANVA_AUTHENTICATION_SETUP.md"
echo ""


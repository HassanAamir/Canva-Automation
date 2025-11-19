#!/bin/bash

echo "Updating Canva Template ID in .env file..."

# Create backup
cp .env .env.backup 2>/dev/null || true

# Update or add CANVA_TEMPLATE_ID
if grep -q "CANVA_TEMPLATE_ID" .env; then
    sed -i 's/^CANVA_TEMPLATE_ID=.*/CANVA_TEMPLATE_ID=DAG4CR6pgCg/' .env
    echo "✅ Updated CANVA_TEMPLATE_ID=DAG4CR6pgCg"
else
    echo "CANVA_TEMPLATE_ID=DAG4CR6pgCg" >> .env
    echo "✅ Added CANVA_TEMPLATE_ID=DAG4CR6pgCg"
fi

echo ""
echo "✅ .env file updated!"
echo ""
echo "Current Canva settings:"
grep -E "CANVA_" .env | grep -v "^#"
echo ""
echo "⚠️  IMPORTANT: Make sure your Canva design has layers named:"
echo "   - Title (or Heading/Headline)"
echo "   - Caption (or Description/Subtitle)"
echo "   - Image (or Photo/Picture/Background)"
echo ""
echo "⚠️  Please restart your Next.js server for changes to take effect!"


#!/bin/bash

echo "Updating .env file to use table name instead of table ID..."

# Create backup
cp .env .env.backup 2>/dev/null || true

# Update .env file
sed -i 's/^AIRTABLE_TABLE_ID=.*/# AIRTABLE_TABLE_ID=tblxLLxGH4d9lVJsr/' .env

# Check if TABLE_NAME already exists
if ! grep -q "AIRTABLE_TABLE_NAME" .env; then
    echo "AIRTABLE_TABLE_NAME=Table 1" >> .env
    echo "✅ Added AIRTABLE_TABLE_NAME=Table 1"
else
    sed -i 's/^AIRTABLE_TABLE_NAME=.*/AIRTABLE_TABLE_NAME=Table 1/' .env
    echo "✅ Updated AIRTABLE_TABLE_NAME=Table 1"
fi

echo ""
echo "✅ .env file updated!"
echo ""
echo "Current settings:"
grep -E "AIRTABLE_" .env | grep -v "^#"
echo ""
echo "⚠️  Please restart your Next.js server for changes to take effect!"



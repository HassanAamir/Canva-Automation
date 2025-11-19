# Canva-Airtable Automation

A Next.js application that automates Canva design creation using data from Airtable.

## Features

- 🔄 Automatically fetches pending records from Airtable
- 🎨 Duplicates Canva templates and customizes them
- 🖼️ Replaces images, text, and adds brand logos
- 🎨 Dynamically adjusts text colors based on image dominant colors
- 🔍 Detects keywords and applies styling
- 📤 Exports designs and updates Airtable records

## Prerequisites

- Node.js 18+ and npm/yarn
- Airtable account with API access
- Canva account with API access
- A Canva template ready for automation

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd canva-airtable-automation
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
cp .env.example .env
```

4. Edit `.env` file with your credentials:
```
AIRTABLE_API_KEY=your_airtable_api_key
AIRTABLE_BASE_ID=your_airtable_base_id
AIRTABLE_TABLE_NAME=your_table_name
CANVA_API_KEY=your_canva_api_key
CANVA_TEMPLATE_ID=your_canva_template_id
BASE_URL=http://localhost:3000
```

## Usage

### Development Mode

```bash
npm run dev
```

The application will be available at `http://localhost:3000`

### Trigger Automation

Visit or POST to:
```
http://localhost:3000/api/automation/run
```

### Scheduled Automation (Optional)

Run the cron script to automate at intervals:
```bash
npm run cron
```

Or configure cron to run the script periodically.

## API Endpoints

### Automation
- `POST /api/automation/run` - Main automation trigger

### Airtable
- `GET /api/airtable/fetch` - Fetch pending records
- `POST /api/airtable/update` - Update record status

### Canva
- `POST /api/canva/duplicate` - Duplicate template
- `POST /api/canva/update` - Update design elements
- `POST /api/canva/export` - Export design

## Project Structure

```
/
├── pages/
│   ├── api/
│   │   ├── automation/
│   │   │   └── run.js
│   │   ├── airtable/
│   │   │   ├── fetch.js
│   │   │   └── update.js
│   │   ├── canva/
│   │   │   ├── duplicate.js
│   │   │   ├── update.js
│   │   │   └── export.js
│   └── index.js
├── lib/
│   ├── airtable.js
│   ├── canva.js
│   ├── color.js
│   └── keyword.js
├── utils/
│   └── logger.js
├── config/
│   └── env.js
└── scripts/
    └── cron.js
```

## How It Works

1. **Fetch Records**: Retrieves Airtable records where Status = "Pending"
2. **Duplicate Template**: Creates a copy of the base Canva template
3. **Extract Colors**: Analyzes the image to get dominant colors
4. **Update Design**: 
   - Replaces text (Title, Caption)
   - Replaces image
   - Adds brand logo
   - Adjusts text color for contrast
   - Applies keyword styling
5. **Export**: Exports the final design as PNG/JPG
6. **Update Airtable**: Saves export link and updates status to "Ready for Review"

## Error Handling

All errors are logged to the console with detailed information. Failed records are marked with Status = "Error" in Airtable.

## License

MIT


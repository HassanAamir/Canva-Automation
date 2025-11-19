# Frontend Dashboard

A modern, responsive dashboard for managing Canva-Airtable automation.

## Features

✨ **Real-time Dashboard**
- View all Airtable records with their status
- See statistics: Total, Pending, Processing, Ready, Errors
- Beautiful card-based layout

🎨 **Modern UI**
- Built with Tailwind CSS
- Responsive design (mobile, tablet, desktop)
- Smooth animations and transitions
- Color-coded status badges

⚡ **Interactive Features**
- One-click automation trigger
- Manual record refresh
- Auto-refresh every 30 seconds
- View exported designs directly

## Getting Started

1. **Install dependencies** (if not already done):
   ```bash
   npm install
   ```

2. **Run the development server**:
   ```bash
   npm run dev
   ```

3. **Open your browser**:
   ```
   http://localhost:3000
   ```

## Dashboard Components

### Main Dashboard (`pages/index.js`)
- Main entry point that renders the Dashboard component

### Dashboard Component (`components/Dashboard.js`)
- Main dashboard logic and layout
- Fetches records from Airtable
- Triggers automation
- Manages state and statistics

### Stats Cards (`components/StatsCards.js`)
- Displays statistics in colorful cards
- Shows: Total, Pending, Processing, Ready, Errors

### Record Cards (`components/RecordCard.js`)
- Individual record display
- Shows title, caption, brand, status, color
- Displays image thumbnail
- Link to view exported design

### Loading Spinner (`components/LoadingSpinner.js`)
- Reusable loading indicator
- Multiple sizes (sm, md, lg)

## API Endpoints Used

- `GET /api/airtable/fetch-all` - Fetches all records
- `POST /api/automation/run` - Triggers automation

## Styling

The frontend uses **Tailwind CSS** for styling:
- Custom color palette (primary colors)
- Responsive utilities
- Custom component classes in `styles/globals.css`

## Features Breakdown

### Statistics
- **Total Records**: All records in Airtable
- **Pending**: Records ready to be processed
- **Processing**: Currently being processed
- **Ready**: Successfully completed
- **Errors**: Failed processing

### Record Display
Each record card shows:
- Title and caption
- Brand name
- Status badge (color-coded)
- Dominant color (if available)
- Image thumbnail (if available)
- Export URL link (if ready)

### Automation Trigger
- Large button in header
- Shows number of pending records
- Disabled when processing or no pending records
- Shows loading spinner during processing

## Customization

### Colors
Edit `tailwind.config.js` to change the color scheme:
```javascript
colors: {
  primary: {
    // Your custom colors
  }
}
```

### Auto-refresh Interval
In `components/Dashboard.js`, change:
```javascript
const interval = setInterval(fetchRecords, 30000); // 30 seconds
```

### Card Layout
In `components/Dashboard.js`, change grid columns:
```javascript
<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
```

## Troubleshooting

### Styles not loading?
- Make sure Tailwind CSS is installed: `npm install tailwindcss postcss autoprefixer`
- Check that `pages/_app.js` imports `styles/globals.css`
- Verify `tailwind.config.js` and `postcss.config.js` exist

### API errors?
- Check browser console for error messages
- Verify API endpoints are working: `curl http://localhost:3000/api/airtable/fetch-all`
- Check that `.env` file is configured correctly

### Records not showing?
- Verify Airtable API credentials in `.env`
- Check browser network tab for API responses
- Ensure records exist in Airtable


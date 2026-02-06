# OG Image Generator

A single-purpose tool that generates Open Graph images from website URLs. Paste a URL, and the system crawls and extracts HTML content (title, description, meta tags), then uses Google's Nano Banana Pro AI model to generate a beautiful 1200x630 OG image.

## Features

- **URL Crawling**: Extracts title, description, and OG tags from any website
- **AI Image Generation**: Creates professional OG images using Nano Banana Pro
- **Customization**: Choose templates, colors, fonts, and edit text
- **Instant Download**: Export as 1200x630 PNG ready for social media

## Tech Stack

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + Express
- **AI**: Google Nano Banana Pro (Gemini 3 Pro Image API)

## Prerequisites

- Node.js 20+
- npm or yarn
- Google AI API key for Nano Banana Pro access

## Quick Start

1. Clone the repository and navigate to the project directory

2. Set your Google AI API key:
   ```bash
   export GOOGLE_AI_API_KEY=your-api-key-here
   ```

3. Run the setup script:
   ```bash
   ./init.sh
   ```

4. Open your browser to http://localhost:5173

## Manual Setup

### Backend

```bash
cd server
npm install
npm run dev
```

The backend runs on http://localhost:3001

### Frontend

```bash
cd client
npm install
npm run dev
```

The frontend runs on http://localhost:5173

## API Endpoints

| Endpoint | Method | Description |
|----------|--------|-------------|
| `/api/health` | GET | Health check |
| `/api/crawl` | POST | Crawl a URL and extract metadata |
| `/api/generate` | POST | Generate an OG image |

### POST /api/crawl

Request:
```json
{
  "url": "https://example.com"
}
```

Response:
```json
{
  "title": "Example Domain",
  "description": "This domain is for use in examples...",
  "ogTags": {
    "og:title": "...",
    "og:description": "...",
    "og:image": "..."
  }
}
```

### POST /api/generate

Request:
```json
{
  "content": {
    "title": "My Page Title",
    "description": "Page description"
  },
  "settings": {
    "template": "minimal",
    "backgroundColor": "#ffffff",
    "textColor": "#000000",
    "accentColor": "#3b82f6",
    "font": "inter"
  }
}
```

Response:
```json
{
  "image": "data:image/png;base64,..."
}
```

## Customization Options

### Templates
- `minimal` - Clean and simple
- `bold` - Strong typography
- `gradient` - Colorful gradients
- `dark` - Dark theme

### Fonts
- Inter (default)
- Playfair Display
- Space Grotesk
- JetBrains Mono

## Project Structure

```
og-image/
├── client/               # React frontend
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── hooks/        # Custom React hooks
│   │   ├── types/        # TypeScript types
│   │   └── App.tsx       # Main app component
│   └── package.json
├── server/               # Express backend
│   ├── src/
│   │   ├── routes/       # API routes
│   │   ├── services/     # Business logic
│   │   └── index.ts      # Server entry point
│   └── package.json
├── init.sh              # Setup script
└── README.md
```

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `GOOGLE_AI_API_KEY` | Google AI API key for image generation | Yes |
| `PORT` | Backend server port (default: 3001) | No |
| `VITE_API_URL` | Backend API URL for frontend (default: http://localhost:3001) | No |

## License

MIT

# Shopping Assistant

A personal shopping assistant powered by Claude AI that helps you find products, compare prices, and make informed purchasing decisions through natural conversation.

![Shopping Assistant](public/hero.png)

## Features

- **Intelligent Product Search**: Powered by Claude with Google Custom Search API integration (best quality results)
- **Visual Product Search**: Upload images to find similar products
- **Natural Conversation**: Chat-based interface for easy product discovery
- **Real-Time Results**: Product cards with images, prices, and direct links
- **Model Selection**: Choose between Claude 3.5 Haiku (faster) and Claude 3.7 Sonnet (smarter)
- **Flexible Search Providers**: Easy switching between Google, Serper, and Brave Search

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Anthropic API key ([Get one here](https://console.anthropic.com/))
- **Google Custom Search API** (recommended):
  - API Key from [Google Cloud Console](https://console.cloud.google.com/)
  - Search Engine ID from [Programmable Search Engine](https://programmablesearchengine.google.com/controlpanel/create)
  - 100 free queries/day
- **OR** Serper API key ([Get free key](https://serper.dev/) - 2500 queries/month)
- **OR** Brave Search API key ([Get key](https://brave.com/search/api/))

### Installation

1. Navigate to the shopping-assistant directory:
```bash
cd shopping-assistant
```

2. Install dependencies:
```bash
npm install
```

3. Create a `.env.local` file in the root directory:
```env
ANTHROPIC_API_KEY=your_anthropic_api_key_here

# Google Custom Search (recommended)
GOOGLE_API_KEY=your_google_api_key_here
GOOGLE_CX=your_search_engine_id_here

# OR use Serper/Brave as alternatives (see .env.local.example)
```

4. Run the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) with your browser

## How It Works

1. **Ask for Products**: Type what you're looking for (e.g., "wireless headphones under $100")
2. **Claude Searches**: The AI uses the web search tool to find relevant products
3. **View Results**: Products appear in the right panel with images, prices, and links
4. **Get Recommendations**: Claude provides summaries and recommendations based on the results
5. **Visual Search**: Upload a product image to find similar items

## Technology Stack

- **Frontend**: Next.js 14, React, TailwindCSS, Shadcn/ui
- **Backend**: Next.js API Routes, Edge Runtime
- **AI**: Anthropic SDK (Claude 3.5 Haiku & Claude 3.7 Sonnet)
- **Search**: Google Custom Search API (with abstraction layer for easy provider switching)
- **MCP Integration**: Custom Google Search MCP server available

## Architecture

The application uses a modular search provider system:

- **Search Abstraction Layer** (`lib/search/`): Switch between different search providers easily
- **Tool Calling**: Claude automatically triggers web searches when needed
- **Product Display**: Responsive grid layout for product cards
- **State Management**: React hooks for messages and product state

## Switching Search Providers

The search provider is abstracted in `lib/search/index.ts`. Priority order:

1. **Google Custom Search** (if `GOOGLE_API_KEY` + `GOOGLE_CX` are set) - Best quality
2. **Serper** (if `SERPER_API_KEY` is set) - 2500 free queries/month
3. **Brave Search** (if `BRAVE_SEARCH_API_KEY` is set) - Fallback

To add a new provider:

1. Implement the `SearchProvider` interface in `lib/search/interface.ts`
2. Create a new provider class (e.g., `lib/search/serpapi.ts`)
3. Update `getSearchProvider()` in `lib/search/index.ts`
4. Add the new API key to `.env.local`

### MCP Server Alternative

For advanced use cases, a Google Custom Search MCP server is available in `../google-search-mcp/`. This allows Claude Code to access search directly via MCP tools.

## Development Commands

```bash
# Run development server
GOOGLE_API_KEY=<key> GOOGLE_CX=<key> npm run dev

# Build for production
npm run build

# Start production server
GOOGLE_API_KEY=<key> GOOGLE_CX=<key> npm start

# Run linter
npm run lint
```

## Environment Variables

- `ANTHROPIC_API_KEY`: Your Anthropic API key (required)
- `GOOGLE_API_KEY`: Google Cloud API key (recommended)
- `GOOGLE_CX`: Google Custom Search Engine ID (required with Google API)
- `SERPER_API_KEY`: Serper API key (alternative - 2500 free queries/month)
- `BRAVE_SEARCH_API_KEY`: Brave Search API key (alternative fallback)

## Example Queries

- "Find me the best wireless earbuds under $150"
- "Show me gaming laptops with RTX 4060"
- "Compare iPhone 15 Pro vs Samsung Galaxy S24"
- "What are the top-rated coffee makers?"
- Upload an image: "Find me this product or something similar"

## Reference Implementation

This app is based on the financial-data-analyst architecture. See `../financial-data-analyst/CLAUDE.md` for detailed architecture patterns.

## License

MIT

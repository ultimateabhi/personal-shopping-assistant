# Shopping Assistant

A personal shopping assistant powered by Claude AI that helps you find products, compare prices, and make informed purchasing decisions through natural conversation.

![Shopping Assistant](public/hero.png)

## Features

- **Intelligent Product Search**: Powered by Claude with Serper API integration (2500 free queries/month)
- **Visual Product Search**: Upload images to find similar products
- **Natural Conversation**: Chat-based interface for easy product discovery
- **Real-Time Results**: Product cards with images, prices, and direct links
- **Model Selection**: Choose between Claude 3 Haiku (faster) and Claude 3.5 Sonnet (smarter)

## Getting Started

### Prerequisites

- Node.js 18+ installed
- Anthropic API key ([Get one here](https://console.anthropic.com/))
- Serper API key ([Get your free key here](https://serper.dev/) - 2500 queries/month, no credit card required)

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
SERPER_API_KEY=your_serper_api_key_here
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
- **AI**: Anthropic SDK (Claude 3 Haiku & Claude 3.5 Sonnet)
- **Search**: Serper API (with abstraction layer for easy provider switching)

## Architecture

The application uses a modular search provider system:

- **Search Abstraction Layer** (`lib/search/`): Switch between different search providers easily
- **Tool Calling**: Claude automatically triggers web searches when needed
- **Product Display**: Responsive grid layout for product cards
- **State Management**: React hooks for messages and product state

## Switching Search Providers

The search provider is abstracted in `lib/search/index.ts`. The app currently uses Serper (free tier), with Brave Search as an optional fallback.

To switch to another provider:

1. Implement the `SearchProvider` interface in `lib/search/interface.ts`
2. Create a new provider class (e.g., `lib/search/serpapi.ts`)
3. Update `getSearchProvider()` in `lib/search/index.ts`
4. Add the new API key to `.env.local`

Currently available providers:
- **Serper** (default) - 2500 free queries/month
- **Brave Search** (fallback) - Requires API key

## Development Commands

```bash
# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run linter
npm run lint
```

## Environment Variables

- `ANTHROPIC_API_KEY`: Your Anthropic API key (required)
- `SERPER_API_KEY`: Your Serper API key (required - 2500 free queries/month)
- `BRAVE_SEARCH_API_KEY`: Optional fallback if you prefer Brave Search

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

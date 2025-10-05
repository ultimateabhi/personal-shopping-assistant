# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a Next.js 14 personal shopping assistant application that uses Claude AI (via Anthropic SDK) with web search integration to help users find products, compare prices, and make informed purchasing decisions through natural conversation.

## Development Commands

```bash
# Install dependencies
npm install

# Run development server (http://localhost:3000)
npm run dev

# Build for production
npm run build

# Start production server
npm start

# Run ESLint
npm run lint
```

## Environment Setup

Required environment variables in `.env.local`:
- `ANTHROPIC_API_KEY`: Your Anthropic API key for Claude integration
- `GOOGLE_API_KEY`: Google Cloud API key for Custom Search (recommended)
- `GOOGLE_CX`: Google Custom Search Engine ID (required with Google API)
- `SERPER_API_KEY`: Serper API key for product search (alternative - 2500 free queries/month)
- `BRAVE_SEARCH_API_KEY`: Brave Search API key (alternative fallback)

## Architecture

### Application Structure

The application uses Next.js App Router with a split-view chat interface:

- **Left panel**: Chat interface with message history and image upload
- **Right panel**: Product cards grid with search results

### Key Components

**API Route (`app/api/shopping/route.ts`)**
- Edge runtime API that handles Claude AI integration
- Implements tool calling with `web_search` tool for product search
- Processes image uploads for visual product search
- Executes search via abstracted search provider
- Returns structured JSON with both text responses and product data

**Main Chat Interface (`app/shopping/page.tsx`)**
- Client-side React component managing the entire chat experience
- Handles image uploads via `FilePreview` component
- Manages message state including user messages, assistant responses, and product data
- Updates product display based on search results
- Uses model selector dropdown (Claude 3 Haiku and Claude 3.5 Sonnet)

**Product Display Components**
- `components/ProductCard.tsx`: Individual product card with image, title, price, rating, source, and link
- `components/ProductDisplay.tsx`: Grid layout for displaying multiple product cards

### Tool Calling Pattern

The API implements Claude's tool calling feature with a single tool:

**`web_search` tool**:
- Input schema defines: `query` (required) and `maxResults` (optional)
- Claude automatically calls this tool when users ask about products
- The system prompt (in `app/api/shopping/route.ts:124-162`) instructs Claude on when and how to search
- Backend executes the actual search via the search provider abstraction layer
- Returns array of `Product` objects with structured data

### Search Provider Abstraction

**Modular Design** (`lib/search/`):
- `interface.ts`: Defines `SearchProvider` interface and `SearchOptions` type
- `google.ts`: Google Custom Search API implementation (default - best quality)
- `serper.ts`: Serper API implementation (alternative - 2500 free queries/month)
- `brave.ts`: Brave Search API implementation (fallback)
- `index.ts`: Factory function that returns the configured provider

**Provider Priority**:
The `index.ts` file automatically selects providers in this order:
1. Google Custom Search (if `GOOGLE_API_KEY` + `GOOGLE_CX` are set) - Best quality results
2. Serper (if `SERPER_API_KEY` is set) - Free tier available
3. Brave Search (if `BRAVE_SEARCH_API_KEY` is set) - Fallback

**MCP Server Integration**:
A Google Custom Search MCP server is available in `../google-search-mcp/` that exposes the `google_web_search` tool to Claude Code via the Model Context Protocol.

To add a new provider:
1. Create a new provider class implementing `SearchProvider` interface
2. Update `getSearchProvider()` in `lib/search/index.ts`
3. Add necessary API key to environment variables

Example structure for a new provider:
```typescript
export class NewSearchProvider implements SearchProvider {
  name = "New Search";
  async search(options: SearchOptions): Promise<Product[]> {
    // Implementation
  }
}
```

### File Processing

**Image Upload Flow** (`utils/fileHandling.ts`):
1. **Images**: Convert to base64 → send to Claude's vision API
2. Claude describes the image and uses that to construct search query
3. Search executes and returns similar products

### State Management

Messages are managed as an array of `Message` objects containing:
- `id`: Unique identifier
- `role`: "user" or "assistant"
- `content`: Text content
- `file`: Optional image metadata (base64, fileName, mediaType)
- `products`: Optional array of `Product` objects from search results
- `searchQuery`: Optional search query string
- `hasToolUse`: Boolean indicating if message used tools

Product display uses separate state:
- `currentProducts`: Array of products to display
- `currentSearchQuery`: Current search query for display header

### Data Types

**Product Type** (`types/product.ts`):
```typescript
interface Product {
  title: string;
  price: string;
  image?: string;
  url: string;
  source: string;
  description?: string;
  rating?: number;
}
```

### Styling

- TailwindCSS for utility-first styling
- Shadcn/ui components for consistent UI patterns
- Theme support via `next-themes` with light/dark modes
- Responsive grid layout for product cards

## Important Implementation Notes

1. **Message History**: The entire conversation history is sent to Claude on each request to maintain context
2. **File Handling**: Only images are supported for visual product search
3. **Search Execution**: The backend handles actual search API calls, not Claude
4. **Tool Response Flow**:
   - Claude returns tool call → Backend executes search → Products returned to frontend
5. **Model Selection**: Users can switch between Claude 3 Haiku (faster) and Claude 3.5 Sonnet (more capable) mid-conversation
6. **Edge Runtime**: The API route uses Edge runtime for better performance
7. **Search Provider**: Abstracted to allow easy switching between Google Custom Search (default), Serper, Brave Search, SerpAPI, etc.

## Comparison to Financial Data Analyst App

This app is based on the financial-data-analyst reference implementation with key differences:

| Aspect | Financial App | Shopping App |
|--------|--------------|--------------|
| Tool | `generate_graph_data` | `web_search` |
| Right Panel | Chart visualizations | Product grid |
| File Upload | PDF, CSV, images | Images only |
| Output | ChartData objects | Product arrays |
| External API | None | Google Custom Search API |
| MCP Server | None | Optional (google-search-mcp) |

## TypeScript Configuration

- Path alias: `@/*` maps to project root
- Strict mode enabled
- Module resolution: bundler

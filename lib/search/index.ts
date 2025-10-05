// lib/search/index.ts

import { BraveSearchProvider } from "./brave";
import { SerperSearchProvider } from "./serper";
import { GoogleSearchProvider } from "./google";
import type { SearchProvider } from "./interface";

/**
 * Get the configured search provider
 * Priority: Google Custom Search > Serper > Brave Search
 */
export function getSearchProvider(): SearchProvider {
  // Priority 1: Google Custom Search (best quality results)
  const googleApiKey = process.env.GOOGLE_API_KEY;
  const googleCx = process.env.GOOGLE_CX;

  if (googleApiKey && googleCx) {
    return new GoogleSearchProvider(googleApiKey, googleCx);
  }

  // Priority 2: Serper (free tier: 2500 queries/month)
  const serperApiKey = process.env.SERPER_API_KEY;

  if (serperApiKey) {
    return new SerperSearchProvider(serperApiKey);
  }

  // Priority 3: Brave Search (fallback)
  const braveApiKey = process.env.BRAVE_SEARCH_API_KEY;

  if (braveApiKey) {
    return new BraveSearchProvider(braveApiKey);
  }

  throw new Error(
    "No search API key configured. Please set GOOGLE_API_KEY + GOOGLE_CX, SERPER_API_KEY, or BRAVE_SEARCH_API_KEY"
  );
}

export type { SearchProvider, SearchOptions } from "./interface";

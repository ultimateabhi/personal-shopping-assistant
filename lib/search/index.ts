// lib/search/index.ts

import { BraveSearchProvider } from "./brave";
import { SerperSearchProvider } from "./serper";
import type { SearchProvider } from "./interface";

/**
 * Get the configured search provider
 * To switch providers, just change the implementation here
 */
export function getSearchProvider(): SearchProvider {
  // Currently using Serper (free tier: 2500 queries/month)
  const serperApiKey = process.env.SERPER_API_KEY;

  if (serperApiKey) {
    return new SerperSearchProvider(serperApiKey);
  }

  // Fallback to Brave Search if Serper key not available
  const braveApiKey = process.env.BRAVE_SEARCH_API_KEY;

  if (braveApiKey) {
    return new BraveSearchProvider(braveApiKey);
  }

  throw new Error("No search API key configured. Please set either SERPER_API_KEY or BRAVE_SEARCH_API_KEY");
}

export type { SearchProvider, SearchOptions } from "./interface";

// lib/search/google.ts

import type { SearchProvider, SearchOptions } from "./interface";
import type { Product } from "@/types/product";

export class GoogleSearchProvider implements SearchProvider {
  name = "Google Custom Search";
  private apiKey: string;
  private cx: string;
  private baseUrl = "https://www.googleapis.com/customsearch/v1";

  constructor(apiKey: string, cx: string) {
    this.apiKey = apiKey;
    this.cx = cx;
  }

  async search(options: SearchOptions): Promise<Product[]> {
    const { query, maxResults = 10 } = options;

    try {
      const url = new URL(this.baseUrl);
      url.searchParams.append("key", this.apiKey);
      url.searchParams.append("cx", this.cx);
      url.searchParams.append("q", query);
      url.searchParams.append("num", Math.min(maxResults, 10).toString()); // Max 10 per request

      const response = await fetch(url.toString());

      if (!response.ok) {
        throw new Error(`Google API error: ${response.status}`);
      }

      const data = await response.json();

      // Transform Google Search results to Product format
      const products: Product[] = [];

      if (data.items) {
        for (const item of data.items) {
          // Extract image from various possible locations in pagemap
          const image =
            item.pagemap?.product?.[0]?.image ||
            item.pagemap?.cse_image?.[0]?.src ||
            item.pagemap?.metatags?.[0]?.["og:image"];

          // Extract price if available
          const price =
            item.pagemap?.product?.[0]?.price ||
            this.extractPrice(item.snippet) ||
            "Price not available";

          products.push({
            title: item.title || "Unknown Product",
            price,
            image,
            url: item.link,
            source: new URL(item.link).hostname.replace("www.", ""),
            description: item.snippet,
          });
        }
      }

      return products;
    } catch (error) {
      console.error("Google Search error:", error);
      throw error;
    }
  }

  // Helper to extract price from snippet text
  private extractPrice(text: string): string | null {
    if (!text) return null;

    // Match common price patterns like $99.99, $1,234.56, etc.
    const priceMatch = text.match(/\$[\d,]+\.?\d*/);
    return priceMatch ? priceMatch[0] : null;
  }
}

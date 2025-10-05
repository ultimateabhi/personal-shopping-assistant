// lib/search/serper.ts

import type { SearchProvider, SearchOptions } from "./interface";
import type { Product } from "@/types/product";

export class SerperSearchProvider implements SearchProvider {
  name = "Serper";
  private apiKey: string;
  private baseUrl = "https://google.serper.dev/search";

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async search(options: SearchOptions): Promise<Product[]> {
    const { query, maxResults = 10 } = options;

    try {
      const response = await fetch(this.baseUrl, {
        method: "POST",
        headers: {
          "X-API-KEY": this.apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          q: query,
          num: maxResults,
        }),
      });

      if (!response.ok) {
        throw new Error(`Serper API error: ${response.status}`);
      }

      const data = await response.json();

      // Transform Serper results to Product format
      const products: Product[] = [];

      // Check organic results
      if (data.organic) {
        for (const result of data.organic.slice(0, maxResults)) {
          products.push({
            title: result.title || "Unknown Product",
            price: this.extractPrice(result.snippet) || "Price not available",
            image: result.imageUrl,
            url: result.link,
            source: new URL(result.link).hostname.replace("www.", ""),
            description: result.snippet,
            rating: result.rating,
          });
        }
      }

      // Also check shopping results if available
      if (data.shopping && products.length < maxResults) {
        for (const item of data.shopping.slice(0, maxResults - products.length)) {
          products.push({
            title: item.title || "Unknown Product",
            price: item.price || "Price not available",
            image: item.imageUrl,
            url: item.link,
            source: item.source || new URL(item.link).hostname.replace("www.", ""),
            description: item.snippet,
            rating: item.rating,
          });
        }
      }

      return products;
    } catch (error) {
      console.error("Serper Search error:", error);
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

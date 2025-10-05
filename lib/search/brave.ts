// lib/search/brave.ts

import type { SearchProvider, SearchOptions } from "./interface";
import type { Product } from "@/types/product";

export class BraveSearchProvider implements SearchProvider {
  name = "Brave Search";
  private apiKey: string;
  private baseUrl = "https://api.search.brave.com/res/v1/web/search";

  constructor(apiKey: string) {
    this.apiKey = apiKey;
  }

  async search(options: SearchOptions): Promise<Product[]> {
    const { query, maxResults = 10 } = options;

    try {
      const url = new URL(this.baseUrl);
      url.searchParams.append("q", query);
      url.searchParams.append("count", maxResults.toString());

      const response = await fetch(url.toString(), {
        headers: {
          "X-Subscription-Token": this.apiKey,
          Accept: "application/json",
        },
      });

      if (!response.ok) {
        throw new Error(`Brave Search API error: ${response.status}`);
      }

      const data = await response.json();

      // Transform Brave Search results to Product format
      const products: Product[] = [];

      if (data.web?.results) {
        for (const result of data.web.results) {
          products.push({
            title: result.title || "Unknown Product",
            price: result.extra_snippets?.find((s: any) => s.includes("$"))
              ? result.extra_snippets.find((s: any) => s.includes("$"))
              : "Price not available",
            image: result.thumbnail?.src,
            url: result.url,
            source: new URL(result.url).hostname.replace("www.", ""),
            description: result.description,
            rating: result.meta_url?.rating,
          });
        }
      }

      return products;
    } catch (error) {
      console.error("Brave Search error:", error);
      throw error;
    }
  }
}

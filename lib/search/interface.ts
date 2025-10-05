// lib/search/interface.ts

import type { Product } from "@/types/product";

export interface SearchOptions {
  query: string;
  maxResults?: number;
  searchType?: "products" | "general";
}

export interface SearchProvider {
  search(options: SearchOptions): Promise<Product[]>;
  name: string;
}

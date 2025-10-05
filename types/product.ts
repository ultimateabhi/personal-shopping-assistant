// types/product.ts

export interface Product {
  title: string;
  price: string;
  image?: string;
  url: string;
  source: string;
  description?: string;
  rating?: number;
}

export interface SearchResult {
  products: Product[];
  query: string;
  totalResults?: number;
}

export interface WebSearchResponse {
  web?: {
    results: Array<{
      title: string;
      url: string;
      description: string;
      price?: {
        price: string;
        price_extracted?: number;
      };
      thumbnail?: {
        src: string;
      };
      rating?: {
        ratingValue: number;
      };
    }>;
  };
}

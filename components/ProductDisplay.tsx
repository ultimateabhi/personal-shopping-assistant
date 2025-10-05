// components/ProductDisplay.tsx
"use client";

import React from "react";
import { ProductCard } from "./ProductCard";
import type { Product } from "@/types/product";
import { ShoppingBag } from "lucide-react";

interface ProductDisplayProps {
  products: Product[];
  query?: string;
}

export function ProductDisplay({ products, query }: ProductDisplayProps) {
  if (!products || products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center p-8">
        <ShoppingBag className="w-16 h-16 text-muted-foreground mb-4" />
        <h3 className="text-lg font-semibold mb-2">No products found</h3>
        <p className="text-muted-foreground">
          Try adjusting your search query or ask for different products
        </p>
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-y-auto p-6">
      {query && (
        <div className="mb-4">
          <h2 className="text-xl font-semibold">
            Search results for: <span className="text-primary">{query}</span>
          </h2>
          <p className="text-sm text-muted-foreground">
            Found {products.length} product{products.length !== 1 ? "s" : ""}
          </p>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {products.map((product, index) => (
          <ProductCard key={`${product.url}-${index}`} product={product} />
        ))}
      </div>
    </div>
  );
}

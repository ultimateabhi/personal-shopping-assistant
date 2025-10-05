// components/ProductCard.tsx
"use client";

import React from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Star } from "lucide-react";
import type { Product } from "@/types/product";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  return (
    <Card className="flex flex-col h-full hover:shadow-lg transition-shadow">
      {product.image && (
        <div className="relative w-full h-48 overflow-hidden rounded-t-lg bg-muted">
          <img
            src={product.image}
            alt={product.title}
            className="object-cover w-full h-full"
            onError={(e) => {
              e.currentTarget.src = "/placeholder-product.png";
            }}
          />
        </div>
      )}
      <CardHeader className="flex-grow">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base line-clamp-2">
            {product.title}
          </CardTitle>
          {product.rating && (
            <Badge variant="secondary" className="flex items-center gap-1 shrink-0">
              <Star className="w-3 h-3 fill-current" />
              {product.rating.toFixed(1)}
            </Badge>
          )}
        </div>
        {product.description && (
          <CardDescription className="line-clamp-2 text-sm">
            {product.description}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-primary">
              {product.price}
            </span>
            <Badge variant="outline" className="text-xs">
              {product.source}
            </Badge>
          </div>
        </div>
      </CardContent>
      <CardFooter>
        <Button
          className="w-full"
          onClick={() => window.open(product.url, "_blank")}
        >
          <ExternalLink className="w-4 h-4 mr-2" />
          View Product
        </Button>
      </CardFooter>
    </Card>
  );
}

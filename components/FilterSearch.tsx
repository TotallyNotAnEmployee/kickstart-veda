"use client";

import { useState, useCallback } from "react";
import { Product } from "@/lib/types";
import { getAllProducts } from "@/lib/filterSearch";
import Filters from "./Filters";
import ProductCard from "./Cards/product";

interface FilterOption {
  name: string;
  terms: {
    uid: string;
    name: string;
  }[];
}

interface ProductsPageClientProps {
  initialProducts: Product[];
  filterOptions: FilterOption[];
}

// Mapping from display names to API taxonomy keys
const TAXONOMY_MAP: Record<string, string> = {
  Materials: "materials",
  "Product Type": "product_type",
  "Product Line": "product_line",
};

export default function ProductsPageClient({
  initialProducts,
  filterOptions,
}: ProductsPageClientProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [loading, setLoading] = useState(false);

  const handleFiltersChange = useCallback(
    async (filters: Record<string, string[]>) => {
      setLoading(true);
      try {
        // Transform filter names to taxonomy keys, filtering out empty arrays
        const taxonomyFilters = Object.fromEntries(
          Object.entries(filters)
            .filter(([key, values]) => values.length > 0 && TAXONOMY_MAP[key])
            .map(([key, values]) => [TAXONOMY_MAP[key], values])
        );

        const result = await getAllProducts({
          taxonomies:
            Object.keys(taxonomyFilters).length > 0
              ? taxonomyFilters
              : undefined,
        });

        setProducts(result.products);
      } catch (error) {
        console.error("Error filtering products:", error);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  return (
    <div className="max-w-[1440px] mx-auto py-8">
      <div className="lg:grid lg:grid-cols-5 lg:gap-8">
        <div className="mb-8 lg:mb-0">
          <Filters
            filterOptions={filterOptions}
            onFiltersChange={handleFiltersChange}
            loading={loading}
          />
        </div>

        <div className="lg:col-span-4">
          <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {products.map((product) => (
              <ProductCard key={product.uid} product={product} loading="lazy" />
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
}

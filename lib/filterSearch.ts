import { stack } from "./contentstack";
import { Product } from "./types";

export interface ProductFilters {
  taxonomies?: {
    [taxonomyUid: string]: string | string[];
  };
  limit?: number;
  skip?: number;
  orderBy?: 'title' | 'price' | 'created_at' | 'updated_at';
  orderDirection?: 'asc' | 'desc';
}

export async function getAllProducts(filters?: ProductFilters): Promise<{
  products: Product[];
  totalCount?: number;
}> {
  const productQuery = stack
    .contentType("product")
    .entry()
    .only(["uid", "title", "price", "media.url", "short_description", "taxonomies", "url"])
    .query();

  if (!filters?.skip) {
    productQuery.includeCount();
  }

  if (filters?.taxonomies) {
    Object.entries(filters.taxonomies).forEach(([taxonomyUid, terms]) => {
      const termArray = Array.isArray(terms) ? terms : [terms];
      productQuery.containedIn(`taxonomies.${taxonomyUid}.term_uid`, termArray);
    });
  }

  if (filters?.orderBy) {
    if (filters.orderDirection === 'desc') {
      productQuery.orderByDescending(filters.orderBy);
    } else {
      productQuery.orderByAscending(filters.orderBy);
    }
  } else {
    productQuery.orderByAscending('title');
  }

  if (filters?.limit) {
    productQuery.limit(filters.limit);
  }

  if (filters?.skip) {
    productQuery.skip(filters.skip);
  }

  try {
    const result = await productQuery.find<Product>();

    if (result.entries) {
      return {
        products: result.entries,
        totalCount: result.count || result.entries.length
      };
    } else {
      return {
        products: [],
        totalCount: 0
      };
    }
  } catch (error) {
    console.error('Error fetching products:', error);
    throw new Error(`Failed to fetch products: ${error instanceof Error ? error.message : 'Unknown error'}`);
  }
}

export function getFilterOptions() {
  return [
    {
      "name": "Materials",
      "terms": [
        {
          "uid": "white_gold",
          "name": "White Gold"
        },
        {
          "uid": "gold",
          "name": "Gold"
        },
        {
          "uid": "silver",
          "name": "Silver"
        },
        {
          "uid": "diamond",
          "name": "Diamond"
        }
      ]
    },
    {
      "name": "Product Type",
      "terms": [
        {
          "uid": "necklace",
          "name": "Necklace"
        },
        {
          "uid": "earring",
          "name": "Earring"
        },
        {
          "uid": "bracelet",
          "name": "Bracelet"
        },
        {
          "uid": "ring",
          "name": "Ring"
        }
      ]
    },
    {
      "name": "Product Line",
      "terms": [
        {
          "uid": "digital_dawn",
          "name": "Digital Dawn"
        },
        {
          "uid": "charmed_revival",
          "name": "Charmed Revival"
        },
        {
          "uid": "urban_armor",
          "name": "Urban Armor"
        },
        {
          "uid": "elegant_rebellion",
          "name": "Elegant Rebellion"
        }
      ]
    }
  ]
}
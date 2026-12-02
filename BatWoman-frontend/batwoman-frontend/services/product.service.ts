// import api from "@/lib/axios";
//
// import { Product } from "@/types/product";
// import { ProductDetail } from "@/types/product-detail";
// import { ProductSortOption } from "@/types/product";
//
// export interface ProductFilters {
//   categoryId?: string;
//   minPrice?: number;
//   maxPrice?: number;
//   fabric?: string;
//   color?: string;
//   page?: number;
//   size?: number;
// }
//
// export async function searchProducts(
//     filters: ProductFilters = {},
//     sortBy: ProductSortOption = "newest"
// ): Promise<Product[]> {
//
//   const response = await api.post("/products/search", {
//
//     keyword: null,
//
//     categoryId: filters.categoryId ?? null,
//
//     minPrice: filters.minPrice ?? null,
//
//     maxPrice: filters.maxPrice ?? null,
//
//     fabric: filters.fabric ?? null,
//
//     color: filters.color ?? null,
//
//     page: filters.page ?? 0,
//
//     size: filters.size ?? 12,
//
//     sort: sortBy,
//
//   });
//
//   return response.data.content;
// }
//
// export async function getProductBySlug(
//     slug: string
// ): Promise<ProductDetail> {
//
//   const response = await api.get(
//       `/products/slug/${slug}`
//   );
//
//   return response.data;
// }
//
// export async function getNewArrivalProducts(): Promise<Product[]> {
//   const response = await api.get("/products/new-arrivals");
//   return response.data;
// }

import api from "@/lib/axios";

import { Product, ProductSortOption } from "@/types/product";
import { ProductDetail } from "@/types/product-detail";

export interface ProductFilters {
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  fabric?: string;
  color?: string;
  page?: number;
  size?: number;
}

interface ProductPageResponse {
  content: Product[];
  totalPages?: number;
  totalElements?: number;
  number?: number;
  last?: boolean;
}

const DEFAULT_PAGE_SIZE = 100;

export async function searchProducts(
  filters: ProductFilters = {},
  sortBy: ProductSortOption = "newest"
): Promise<Product[]> {
  const pageSize = filters.size ?? DEFAULT_PAGE_SIZE;
  const products: Product[] = [];

  let currentPage = filters.page ?? 0;
  let totalPages: number | undefined;

  do {
    const response = await api.post<ProductPageResponse>(
      "/products/search",
      {
        keyword: null,
        categoryId: filters.categoryId ?? null,
        minPrice: filters.minPrice ?? null,
        maxPrice: filters.maxPrice ?? null,
        fabric: filters.fabric ?? null,
        color: filters.color ?? null,
        page: currentPage,
        size: pageSize,
        sort: sortBy,
      }
    );

    const pageData = response.data;
    const pageProducts = pageData.content ?? [];

    products.push(...pageProducts);

    totalPages = pageData.totalPages;

    // Stop when the backend confirms this is the last page.
    if (pageData.last === true) {
      break;
    }

    // Use the backend's total page count when available.
    if (totalPages !== undefined) {
      currentPage++;
      continue;
    }

    // Fallback for APIs that don't return pagination metadata.
    if (pageProducts.length < pageSize) {
      break;
    }

    currentPage++;
  } while (
    totalPages !== undefined
      ? currentPage < totalPages
      : true
  );

  return products;
}

export async function getProductBySlug(
  slug: string
): Promise<ProductDetail> {
  const response = await api.get(
    `/products/slug/${slug}`
  );

  return response.data;
}

export async function getNewArrivalProducts(): Promise<Product[]> {
  const response = await api.get("/products/new-arrivals");

  return response.data;
}

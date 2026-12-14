import "server-only";

import { cookies } from "next/headers";

export type GearItem = {
  id: string;
  title: string;
  brand: string;
  description: string;
  dailyRate: string;
  stockQuantity: number;
  isAvailable: boolean;
  category: {
    id: string;
    name: string;
  };
};

type GearApiResponse =
  | {
      success: true;
      statusCode: number;
      message: string;
      data: GearItem[];
      meta: {
        page: number;
        limit: number;
        total: number;
        totalPages: number;
      };
    }
  | {
      success: false;
      statusCode: number;
      message: string;
    };

export type GearDetailsData = GearItem & {
  provider: {
    fullName: string;
  };
};

type GearDetailsApiResponse =
  | {
      success: true;
      statusCode: number;
      message: string;
      data: GearDetailsData;
    }
  | {
      success: false;
      statusCode: number;
      message: string;
    };

export type GearFilters = {
  searchTerm?: string;
  brand?: string;
  categoryId?: string;
  minPrice?: number;
  maxPrice?: number;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: "asc" | "desc";
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isGearItem(value: unknown): value is GearItem {
  if (!isRecord(value) || !isRecord(value.category)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    typeof value.brand === "string" &&
    typeof value.description === "string" &&
    typeof value.dailyRate === "string" &&
    typeof value.stockQuantity === "number" &&
    typeof value.isAvailable === "boolean" &&
    typeof value.category.id === "string" &&
    typeof value.category.name === "string"
  );
}

function isGearApiResponse(value: unknown): value is GearApiResponse {
  if (
    !isRecord(value) ||
    typeof value.success !== "boolean" ||
    typeof value.statusCode !== "number" ||
    typeof value.message !== "string"
  ) {
    return false;
  }

  if (!value.success) {
    return true;
  }

  return (
    Array.isArray(value.data) &&
    value.data.every(isGearItem) &&
    isRecord(value.meta) &&
    typeof value.meta.page === "number" &&
    typeof value.meta.limit === "number" &&
    typeof value.meta.total === "number" &&
    typeof value.meta.totalPages === "number"
  );
}

function isGearDetailsData(value: unknown): value is GearDetailsData {
  const provider = isRecord(value) ? value.provider : undefined;
  return (
    isGearItem(value) &&
    isRecord(provider) &&
    typeof provider.fullName === "string"
  );
}

function isGearDetailsApiResponse(value: unknown): value is GearDetailsApiResponse {
  if (
    !isRecord(value) ||
    typeof value.success !== "boolean" ||
    typeof value.statusCode !== "number" ||
    typeof value.message !== "string"
  ) {
    return false;
  }

  return !value.success || isGearDetailsData(value.data);
}

async function fetchGearApi(path: string) {
  const apiUrl = process.env.BACKEND_API_URL;
  if (!apiUrl) {
    throw new Error("BACKEND_API_URL is not configured.");
  }

  const token = (await cookies()).get("accessToken")?.value;
  return fetch(`${apiUrl.replace(/\/+$/, "")}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : undefined,
    cache: "no-store",
  });
}

export async function getAllGears(filters: GearFilters = {}): Promise<GearApiResponse> {
  const page = filters.page ?? 1;
  const limit = filters.limit ?? 10;

  if (!Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1) {
    throw new Error("Gear page and limit must be positive integers.");
  }
  if (
    (filters.minPrice !== undefined && filters.minPrice < 0) ||
    (filters.maxPrice !== undefined && filters.maxPrice < 0) ||
    (filters.minPrice !== undefined &&
      filters.maxPrice !== undefined &&
      filters.minPrice > filters.maxPrice)
  ) {
    throw new Error("Gear price filters are invalid.");
  }

  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
    sortBy: filters.sortBy?.trim() || "createdAt",
    sortOrder: filters.sortOrder ?? "desc",
  });
  const searchTerm = filters.searchTerm?.trim();
  const brand = filters.brand?.trim();
  const categoryId = filters.categoryId?.trim();
  if (searchTerm) params.set("searchTerm", searchTerm);
  if (brand) params.set("brand", brand);
  if (categoryId) params.set("categoryId", categoryId);
  if (filters.minPrice !== undefined) params.set("minPrice", String(filters.minPrice));
  if (filters.maxPrice !== undefined) params.set("maxPrice", String(filters.maxPrice));

  const response = await fetchGearApi(`/api/providers/gears?${params}`);
  const result: unknown = await response.json();

  if (!isGearApiResponse(result)) {
    throw new Error("The gear API returned an invalid response.");
  }
  if (!response.ok && result.success) {
    throw new Error(result.message || "Failed to retrieve gear.");
  }

  if (!result.success) {
    return result;
  }

  return {
    ...result,
    data: result.data.map((gear) => ({
      id: gear.id,
      title: gear.title,
      brand: gear.brand,
      description: gear.description,
      dailyRate: gear.dailyRate,
      stockQuantity: gear.stockQuantity,
      isAvailable: gear.isAvailable,
      category: { id: gear.category.id, name: gear.category.name },
    })),
  };
}

export async function getGearById(id: string): Promise<GearDetailsApiResponse> {
  if (!id.trim()) {
    throw new Error("A gear ID is required.");
  }

  const response = await fetchGearApi(
    `/api/providers/gears/${encodeURIComponent(id)}`,
  );
  const result: unknown = await response.json();

  if (!isGearDetailsApiResponse(result)) {
    throw new Error("The gear detail API returned an invalid response.");
  }
  if (!response.ok && result.success) {
    throw new Error(result.message || "Failed to retrieve gear details.");
  }

  return result;
}

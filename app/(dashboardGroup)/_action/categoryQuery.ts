import "server-only";

import { cacheLife, cacheTag } from "next/cache";

export type GearCategory = {
  id: string;
  name: string;
};

type CategoryListResult =
  | { success: true; data: GearCategory[] }
  | { success: false; message: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isGearCategory(value: unknown): value is GearCategory {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string"
  );
}

export async function getGearCategories(): Promise<CategoryListResult> {
  try {
    return { success: true, data: await getCachedGearCategories() };
  } catch (error) {
    if (!(error instanceof Error)) throw error;
    return { success: false, message: error.message };
  }
}

async function getCachedGearCategories(): Promise<GearCategory[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("gear-categories");

  const apiUrl = process.env.BACKEND_API_URL;
  if (!apiUrl) {
    throw new Error("BACKEND_API_URL is not configured.");
  }

  const response = await fetch(
    `${apiUrl.replace(/\/+$/, "")}/api/categories`,
  );
  const result: unknown = await response.json();

  if (
    !isRecord(result) ||
    typeof result.success !== "boolean" ||
    typeof result.message !== "string"
  ) {
    throw new Error("The category API returned an invalid response.");
  }

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Unable to load categories.");
  }

  if (
    !isRecord(result.data) ||
    !Array.isArray(result.data.result) ||
    !result.data.result.every(isGearCategory)
  ) {
    throw new Error("The category API returned invalid category data.");
  }

  return result.data.result;
}

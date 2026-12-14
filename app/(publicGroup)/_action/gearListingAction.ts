"use server";

import {
  getAllGears,
  type GearItem,
} from "./gearAction";

const pageSize = 12;

export type GearPageResult =
  | {
      success: true;
      data: GearItem[];
      page: number;
      totalPages: number;
    }
  | { success: false; message: string };

export async function getGearPageAction({
  page,
  searchTerm,
  categoryId,
}: {
  page: number;
  searchTerm: string;
  categoryId: string;
}): Promise<GearPageResult> {
  if (
    !Number.isInteger(page) ||
    page < 1 ||
    typeof searchTerm !== "string" ||
    typeof categoryId !== "string"
  ) {
    return { success: false, message: "Invalid gear page request." };
  }

  const result = await getAllGears({
    page,
    limit: pageSize,
    searchTerm,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  if (!result.success) {
    return { success: false, message: result.message };
  }

  return {
    success: true,
    data: categoryId
      ? result.data.filter((gear) => gear.category.id === categoryId)
      : result.data,
    page: result.meta.page,
    totalPages: result.meta.totalPages,
  };
}

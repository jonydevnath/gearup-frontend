"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

type GearActionState =
  | false
  | { success: true; message: string }
  | { success: false; message: string };

export type ProviderGearItem = {
  id: string;
  title: string;
  brand: string | null;
  description: string;
  dailyRate: string;
  stockQuantity: number;
  isAvailable: boolean;
  category: { id: string; name: string };
};

export type ProviderGearListResult =
  | {
      success: true;
      data: ProviderGearItem[];
      meta: { page: number; totalPages: number };
    }
  | { success: false; message: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isProviderGearItem(value: unknown): value is ProviderGearItem {
  return (
    isRecord(value) &&
    isRecord(value.category) &&
    typeof value.id === "string" &&
    typeof value.title === "string" &&
    (typeof value.brand === "string" || value.brand === null) &&
    typeof value.description === "string" &&
    typeof value.dailyRate === "string" &&
    typeof value.stockQuantity === "number" &&
    typeof value.isAvailable === "boolean" &&
    typeof value.category.id === "string" &&
    typeof value.category.name === "string"
  );
}

export async function getProviderGears(
  page: number,
  limit = 10,
): Promise<ProviderGearListResult> {
  if (
    !Number.isInteger(page) ||
    page < 1 ||
    !Number.isInteger(limit) ||
    limit < 1
  ) {
    return { success: false, message: "Invalid gear inventory page." };
  }

  const apiUrl = process.env.BACKEND_API_URL;
  if (!apiUrl) {
    throw new Error("BACKEND_API_URL is not configured.");
  }

  const accessToken = (await cookies()).get("accessToken")?.value;
  if (!accessToken) {
    return {
      success: false,
      message: "Sign in with a provider account to view your gear.",
    };
  }

  const query = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });
  const response = await fetch(
    `${apiUrl.replace(/\/+$/, "")}/api/providers/gear?${query}`,
    {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    },
  );
  const result: unknown = await response.json();

  if (
    !isRecord(result) ||
    typeof result.success !== "boolean" ||
    typeof result.message !== "string"
  ) {
    throw new Error("The provider gear API returned an invalid response.");
  }

  if (!response.ok || !result.success) {
    return {
      success: false,
      message: result.message || "Unable to load your gear inventory.",
    };
  }

  if (
    !Array.isArray(result.data) ||
    !result.data.every(isProviderGearItem) ||
    !isRecord(result.meta) ||
    typeof result.meta.page !== "number" ||
    typeof result.meta.totalPages !== "number"
  ) {
    throw new Error("The provider gear API returned invalid inventory data.");
  }

  return {
    success: true,
    data: result.data,
    meta: {
      page: result.meta.page,
      totalPages: result.meta.totalPages,
    },
  };
}

export async function addGearAction(
  _previousState: GearActionState,
  formData: FormData,
): Promise<GearActionState> {
  const title = formData.get("title");
  const description = formData.get("description");
  const categoryId = formData.get("categoryId");
  const brand = formData.get("brand");
  const dailyRate = Number(formData.get("dailyRate"));
  const stockQuantity = Number(formData.get("stockQuantity"));
  const isAvailable = formData.get("isAvailable") === "on";

  if (
    typeof title !== "string" ||
    !title.trim() ||
    typeof description !== "string" ||
    !description.trim() ||
    typeof categoryId !== "string" ||
    !categoryId.trim() ||
    typeof brand !== "string" ||
    !brand.trim() ||
    !Number.isFinite(dailyRate) ||
    dailyRate <= 0 ||
    !Number.isInteger(stockQuantity) ||
    stockQuantity < 0
  ) {
    return {
      success: false,
      message: "Complete all fields with a valid rate and stock quantity.",
    };
  }

  const apiUrl = process.env.BACKEND_API_URL;
  if (!apiUrl) {
    throw new Error("BACKEND_API_URL is not configured.");
  }

  const accessToken = (await cookies()).get("accessToken")?.value;
  if (!accessToken) {
    return {
      success: false,
      message: "Sign in with a provider account to add gear.",
    };
  }

  const response = await fetch(
    `${apiUrl.replace(/\/+$/, "")}/api/providers/gear`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: title.trim(),
        description: description.trim(),
        categoryId: categoryId.trim(),
        brand: brand.trim(),
        dailyRate,
        stockQuantity,
        isAvailable,
      }),
    },
  );
  const result: unknown = await response.json();

  if (
    !isRecord(result) ||
    typeof result.success !== "boolean" ||
    typeof result.message !== "string"
  ) {
    throw new Error("The add-gear API returned an invalid response.");
  }

  if (!response.ok || !result.success) {
    return {
      success: false,
      message: result.message || "Unable to add gear. Please try again.",
    };
  }

  revalidatePath("/dashboard/provider/gear");
  return {
    success: true,
    message: result.message || "Gear added successfully.",
  };
}

export async function updateGearAction(
  gearId: string,
  _previousState: GearActionState,
  formData: FormData,
): Promise<GearActionState> {
  const title = formData.get("title");
  const description = formData.get("description");
  const categoryId = formData.get("categoryId");
  const brand = formData.get("brand");
  const dailyRate = Number(formData.get("dailyRate"));
  const stockQuantity = Number(formData.get("stockQuantity"));
  const isAvailable = formData.get("isAvailable") === "on";

  if (
    !gearId.trim() ||
    typeof title !== "string" ||
    !title.trim() ||
    typeof description !== "string" ||
    !description.trim() ||
    typeof categoryId !== "string" ||
    !categoryId.trim() ||
    typeof brand !== "string" ||
    !brand.trim() ||
    !Number.isFinite(dailyRate) ||
    dailyRate <= 0 ||
    !Number.isInteger(stockQuantity) ||
    stockQuantity < 0
  ) {
    return {
      success: false,
      message: "Complete all fields with a valid rate and stock quantity.",
    };
  }

  const apiUrl = process.env.BACKEND_API_URL;
  if (!apiUrl) {
    throw new Error("BACKEND_API_URL is not configured.");
  }

  const accessToken = (await cookies()).get("accessToken")?.value;
  if (!accessToken) {
    return {
      success: false,
      message: "Sign in with a provider account to update gear.",
    };
  }

  const response = await fetch(
    `${apiUrl.replace(/\/+$/, "")}/api/providers/gear/${encodeURIComponent(gearId)}`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: title.trim(),
        description: description.trim(),
        categoryId: categoryId.trim(),
        brand: brand.trim(),
        dailyRate,
        stockQuantity,
        isAvailable,
      }),
    },
  );
  const result: unknown = await response.json();

  if (
    !isRecord(result) ||
    typeof result.success !== "boolean" ||
    typeof result.message !== "string"
  ) {
    throw new Error("The update-gear API returned an invalid response.");
  }

  if (!response.ok || !result.success) {
    return {
      success: false,
      message: result.message || "Unable to update gear. Please try again.",
    };
  }

  revalidatePath("/dashboard/provider/gear");
  return {
    success: true,
    message: result.message || "Gear updated successfully.",
  };
}

export async function updateGearAvailabilityAction(
  gearId: string,
  isAvailable: boolean,
  _previousState: GearActionState,
): Promise<GearActionState> {
  void _previousState;

  if (!gearId.trim() || typeof isAvailable !== "boolean") {
    return { success: false, message: "A gear ID and valid status are required." };
  }

  const apiUrl = process.env.BACKEND_API_URL;
  if (!apiUrl) {
    throw new Error("BACKEND_API_URL is not configured.");
  }

  const accessToken = (await cookies()).get("accessToken")?.value;
  if (!accessToken) {
    return {
      success: false,
      message: "Sign in with a provider account to update gear availability.",
    };
  }

  const response = await fetch(
    `${apiUrl.replace(/\/+$/, "")}/api/providers/gear/${encodeURIComponent(gearId)}`,
    {
      method: "PATCH",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ isAvailable }),
    },
  );
  const result: unknown = await response.json();

  if (
    !isRecord(result) ||
    typeof result.success !== "boolean" ||
    typeof result.message !== "string"
  ) {
    throw new Error("The gear availability API returned an invalid response.");
  }

  if (!response.ok || !result.success) {
    return {
      success: false,
      message:
        result.message || "Unable to update gear availability. Please try again.",
    };
  }

  revalidatePath("/dashboard/provider/gear");

  return {
    success: true,
    message:
      result.message ||
      `Gear ${isAvailable ? "enabled" : "disabled"} successfully.`,
  };
}

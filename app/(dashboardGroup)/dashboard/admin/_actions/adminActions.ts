"use server";

import { revalidatePath, updateTag } from "next/cache";
import { cookies } from "next/headers";
import { getPayments } from "@/app/_lib/paymentApi";

const userStatuses = ["ACTIVE", "SUSPENDED"] as const;
const userRoles = ["CUSTOMER", "PROVIDER", "ADMIN"] as const;
const rentalStatuses = [
  "PLACED",
  "CONFIRMED",
  "PAID",
  "PICKED_UP",
  "RETURNED",
  "CANCELLED",
] as const;

export type AdminUserStatus = (typeof userStatuses)[number];
export type AdminUserRole = (typeof userRoles)[number];
export type AdminRentalStatus = (typeof rentalStatuses)[number];

export type AdminUser = {
  id: string;
  fullName: string;
  email: string;
  role: AdminUserRole;
  status: AdminUserStatus;
  phone: string;
  createdAt: string;
  updatedAt: string;
};

export type AdminGear = {
  id: string;
  providerId: string;
  categoryId: string;
  title: string;
  brand: string;
  description: string;
  dailyRate: string;
  stockQuantity: number;
  isAvailable: boolean;
  createdAt: string;
  updatedAt: string;
};

export type AdminRental = {
  id: string;
  customerId: string;
  startDate: string;
  endDate: string;
  totalAmount: string;
  status: AdminRentalStatus;
  createdAt: string;
  rentalOrderItems: {
    quantity: number;
    pricePerDay: string;
    GearItems: {
      id: string;
      title: string;
      description: string;
      providerId: string;
    };
  }[];
};

export type AdminCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  createdAt: string;
};

export type AdminActionState =
  | false
  | { success: true; message: string }
  | { success: false; message: string };

type AdminApiResult =
  | { success: true; message: string; data: unknown }
  | { success: false; message: string };

export type AdminListResult<T> =
  | { success: true; message: string; data: T[] }
  | { success: false; message: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isUserStatus(value: unknown): value is AdminUserStatus {
  return userStatuses.some((status) => status === value);
}

function isRentalStatus(value: unknown): value is AdminRentalStatus {
  return rentalStatuses.some((status) => status === value);
}

function isAdminUser(value: unknown): value is AdminUser {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.fullName === "string" &&
    typeof value.email === "string" &&
    userRoles.some((role) => role === value.role) &&
    isUserStatus(value.status) &&
    typeof value.phone === "string" &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string"
  );
}

function isAdminGear(value: unknown): value is AdminGear {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.providerId === "string" &&
    typeof value.categoryId === "string" &&
    typeof value.title === "string" &&
    typeof value.brand === "string" &&
    typeof value.description === "string" &&
    typeof value.dailyRate === "string" &&
    typeof value.stockQuantity === "number" &&
    typeof value.isAvailable === "boolean" &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string"
  );
}

function isAdminRental(value: unknown): value is AdminRental {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.customerId !== "string" ||
    typeof value.startDate !== "string" ||
    typeof value.endDate !== "string" ||
    typeof value.totalAmount !== "string" ||
    !isRentalStatus(value.status) ||
    typeof value.createdAt !== "string" ||
    !Array.isArray(value.rentalOrderItems)
  ) {
    return false;
  }

  return value.rentalOrderItems.every((item) => {
    if (!isRecord(item) || !isRecord(item.GearItems)) return false;
    return (
      typeof item.quantity === "number" &&
      typeof item.pricePerDay === "string" &&
      typeof item.GearItems.id === "string" &&
      typeof item.GearItems.title === "string" &&
      typeof item.GearItems.description === "string" &&
      typeof item.GearItems.providerId === "string"
    );
  });
}

function isAdminCategory(value: unknown): value is AdminCategory {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    typeof value.slug === "string" &&
    typeof value.description === "string" &&
    typeof value.createdAt === "string"
  );
}

async function requestAdminApi(
  path: string,
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE" = "GET",
  body?: Record<string, string>,
): Promise<AdminApiResult> {
  const apiUrl = process.env.BACKEND_API_URL;
  if (!apiUrl) {
    throw new Error("BACKEND_API_URL is not configured.");
  }

  const accessToken = (await cookies()).get("accessToken")?.value;
  if (!accessToken) {
    return {
      success: false,
      message: "Sign in with an admin account to access this dashboard.",
    };
  }

  const response = await fetch(`${apiUrl.replace(/\/+$/, "")}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(method === "GET" ? { cache: "no-store" as const } : {}),
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  const result: unknown = await response.json();

  if (
    !isRecord(result) ||
    typeof result.success !== "boolean" ||
    typeof result.message !== "string"
  ) {
    throw new Error("The admin API returned an invalid response.");
  }

  if (!response.ok || !result.success) {
    return { success: false, message: result.message };
  }

  return { success: true, message: result.message, data: result.data };
}

async function getAdminList<T>(
  path: string,
  isItem: (value: unknown) => value is T,
): Promise<AdminListResult<T>> {
  const result = await requestAdminApi(path);
  if (!result.success) return result;

  if (
    !isRecord(result.data) ||
    !Array.isArray(result.data.result) ||
    !result.data.result.every(isItem)
  ) {
    throw new Error(`The admin API returned invalid data for ${path}.`);
  }

  return {
    success: true,
    message: result.message,
    data: result.data.result,
  };
}

export async function getAdminUsers(): Promise<AdminListResult<AdminUser>> {
  return getAdminList("/api/admin/users", isAdminUser);
}

export async function getAdminGears(): Promise<AdminListResult<AdminGear>> {
  return getAdminList("/api/admin/gears", isAdminGear);
}

export async function getAdminRentals(): Promise<AdminListResult<AdminRental>> {
  return getAdminList("/api/admin/rentals", isAdminRental);
}

export async function getAdminPayments() {
  return getPayments();
}

export async function getAdminCategories(): Promise<
  AdminListResult<AdminCategory>
> {
  return getAdminList("/api/categories", isAdminCategory);
}

export async function updateAdminUserStatusAction(
  userId: string,
  status: AdminUserStatus,
  _previousState: AdminActionState,
  _formData: FormData,
): Promise<AdminActionState> {
  void _previousState;
  void _formData;

  if (!userId.trim() || !isUserStatus(status)) {
    return { success: false, message: "This user status update is invalid." };
  }

  const result = await requestAdminApi(
    `/api/admin/users/${encodeURIComponent(userId.trim())}`,
    "PATCH",
    { status },
  );
  if (!result.success) return result;

  if (
    !isRecord(result.data) ||
    !isRecord(result.data.result) ||
    result.data.result.id !== userId.trim() ||
    result.data.result.status !== status
  ) {
    throw new Error("The admin API did not confirm the requested user status.");
  }

  revalidatePath("/dashboard/admin");
  return { success: true, message: result.message };
}

function getCategoryFields(formData: FormData) {
  const name = formData.get("name");
  const slug = formData.get("slug");
  const description = formData.get("description");

  if (
    typeof name !== "string" ||
    !name.trim() ||
    typeof slug !== "string" ||
    !slug.trim() ||
    typeof description !== "string" ||
    !description.trim()
  ) {
    return null;
  }

  return {
    name: name.trim(),
    slug: slug.trim(),
    description: description.trim(),
  };
}

export async function addAdminCategoryAction(
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  void _previousState;
  const fields = getCategoryFields(formData);
  if (!fields) {
    return {
      success: false,
      message: "Enter a category name, slug, and description.",
    };
  }

  const result = await requestAdminApi("/api/categories", "POST", fields);
  if (!result.success) return result;

  if (
    !isRecord(result.data) ||
    !isAdminCategory(result.data.result)
  ) {
    throw new Error("The category API did not return the created category.");
  }

  updateTag("gear-categories");
  revalidatePath("/dashboard/admin/categories");
  return { success: true, message: result.message };
}

export async function updateAdminCategoryAction(
  categoryId: string,
  _previousState: AdminActionState,
  formData: FormData,
): Promise<AdminActionState> {
  void _previousState;
  if (!categoryId.trim()) {
    return { success: false, message: "A category ID is required." };
  }

  const fields = getCategoryFields(formData);
  if (!fields) {
    return {
      success: false,
      message: "Enter a category name, slug, and description.",
    };
  }

  const result = await requestAdminApi(
    `/api/categories/${encodeURIComponent(categoryId.trim())}`,
    "PUT",
    fields,
  );
  if (!result.success) return result;

  if (
    !isRecord(result.data) ||
    !isAdminCategory(result.data.result) ||
    result.data.result.id !== categoryId.trim()
  ) {
    throw new Error("The category API did not confirm the requested update.");
  }

  updateTag("gear-categories");
  revalidatePath("/dashboard/admin/categories");
  return { success: true, message: result.message };
}

export async function deleteAdminCategoryAction(
  categoryId: string,
  _previousState: AdminActionState,
  _formData: FormData,
): Promise<AdminActionState> {
  void _previousState;
  void _formData;

  if (!categoryId.trim()) {
    return { success: false, message: "A category ID is required." };
  }

  const result = await requestAdminApi(
    `/api/categories/${encodeURIComponent(categoryId.trim())}`,
    "DELETE",
  );
  if (!result.success) return result;

  updateTag("gear-categories");
  revalidatePath("/dashboard/admin/categories");
  return { success: true, message: result.message };
}

"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

const rentalStatuses = [
  "PLACED",
  "CONFIRMED",
  "PAID",
  "PICKED_UP",
  "RETURNED",
  "CANCELLED",
] as const;

const providerActionStatuses = ["CONFIRMED", "PICKED_UP"] as const;

export type ProviderRentalStatus = (typeof rentalStatuses)[number];
export type ProviderActionStatus = (typeof providerActionStatuses)[number];

export type ProviderRentalOrder = {
  id: string;
  startDate: string;
  endDate: string;
  totalAmount: string;
  status: ProviderRentalStatus;
  createdAt: string;
  customer: {
    fullName: string;
    email: string;
    phone?: string;
  };
  rentalOrderItems: {
    id: string;
    quantity: number;
    GearItems: {
      id: string;
      title: string;
      description: string;
    };
  }[];
};

export type ProviderOrderActionState =
  | false
  | { success: true; message: string }
  | { success: false; message: string };

type ProviderApiResult =
  | { success: true; message: string; data: unknown }
  | { success: false; message: string };

export type ProviderOrdersResult =
  | { success: true; message: string; data: ProviderRentalOrder[] }
  | { success: false; message: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isProviderRentalOrder(value: unknown): value is ProviderRentalOrder {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    typeof value.startDate !== "string" ||
    typeof value.endDate !== "string" ||
    typeof value.totalAmount !== "string" ||
    typeof value.createdAt !== "string" ||
    !rentalStatuses.some((status) => status === value.status) ||
    !isRecord(value.customer) ||
    typeof value.customer.fullName !== "string" ||
    typeof value.customer.email !== "string" ||
    (value.customer.phone !== undefined &&
      typeof value.customer.phone !== "string") ||
    !Array.isArray(value.rentalOrderItems)
  ) {
    return false;
  }

  return value.rentalOrderItems.every((item) => {
    if (!isRecord(item) || !isRecord(item.GearItems)) return false;
    return (
      typeof item.id === "string" &&
      typeof item.quantity === "number" &&
      typeof item.GearItems.id === "string" &&
      typeof item.GearItems.title === "string" &&
      typeof item.GearItems.description === "string"
    );
  });
}

async function requestProviderApi(
  path: string,
  method: "GET" | "PATCH" = "GET",
  body?: Record<string, string>,
): Promise<ProviderApiResult> {
  const apiUrl = process.env.BACKEND_API_URL;
  if (!apiUrl) {
    throw new Error("BACKEND_API_URL is not configured.");
  }

  const accessToken = (await cookies()).get("accessToken")?.value;
  if (!accessToken) {
    return {
      success: false,
      message: "Sign in with a provider account to manage rental orders.",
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
    throw new Error("The provider rental API returned an invalid response.");
  }

  if (!response.ok || !result.success) {
    return {
      success: false,
      message: result.message || "The rental request could not be completed.",
    };
  }

  return { success: true, message: result.message, data: result.data };
}

export async function getProviderRentalOrders(): Promise<ProviderOrdersResult> {
  const result = await requestProviderApi("/api/providers/orders");
  if (!result.success) return result;

  if (
    !Array.isArray(result.data) ||
    !result.data.every(isProviderRentalOrder)
  ) {
    throw new Error("The provider rental API returned invalid order data.");
  }

  return { success: true, message: result.message, data: result.data };
}

export async function updateProviderRentalStatusAction(
  rentalId: string,
  status: ProviderActionStatus,
  _previousState: ProviderOrderActionState,
  _formData: FormData,
): Promise<ProviderOrderActionState> {
  void _previousState;
  void _formData;

  if (
    !rentalId.trim() ||
    !providerActionStatuses.some((actionStatus) => actionStatus === status)
  ) {
    return { success: false, message: "This rental status update is invalid." };
  }

  const result = await requestProviderApi(
    `/api/rentals/${encodeURIComponent(rentalId.trim())}/status`,
    "PATCH",
    { status },
  );
  if (!result.success) return result;

  if (
    !isRecord(result.data) ||
    result.data.id !== rentalId.trim() ||
    result.data.status !== status
  ) {
    throw new Error("The rental API did not confirm the requested status.");
  }

  revalidatePath("/dashboard/provider/orders");
  return { success: true, message: result.message };
}

"use server";

import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";

const rentalOrderStatuses = [
  "PLACED",
  "CONFIRMED",
  "PAID",
  "PICKED_UP",
  "RETURNED",
  "CANCELLED",
] as const;

const reviewRatings = ["ONE", "TWO", "THREE", "FOUR", "FIVE"] as const;

export type RentalOrderStatus = (typeof rentalOrderStatuses)[number];
export type ReviewRating = (typeof reviewRatings)[number];

export type RentalReview = {
  id: string;
  gearItemsId: string;
  rating: ReviewRating;
  comment: string;
  createdAt: string;
};

export type RentalOrderItem = {
  id: string;
  GearItemsId: string;
  quantity: number;
  pricePerDay: string;
  GearItems: {
    id: string;
    title: string;
    brand: string;
    dailyRate: string;
    category: { name: string };
  };
};

export type RentalOrder = {
  id: string;
  startDate: string;
  endDate: string;
  totalAmount: string;
  status: RentalOrderStatus;
  createdAt: string;
  updatedAt: string;
  rentalOrderItems: RentalOrderItem[];
  reviews: RentalReview[];
};

export type ActionResult<T> =
  | { success: true; message: string; data: T }
  | { success: false; message: string };

export type EmptyActionState = false | ActionResult<null>;
export type RentalLookupState = false | ActionResult<RentalOrder>;

type CustomerApiResult =
  | { success: true; message: string; data: unknown }
  | { success: false; message: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isRentalOrderStatus(value: unknown): value is RentalOrderStatus {
  return (
    typeof value === "string" &&
    rentalOrderStatuses.some((status) => status === value)
  );
}

function isReviewRating(value: unknown): value is ReviewRating {
  return (
    typeof value === "string" &&
    reviewRatings.some((rating) => rating === value)
  );
}

function isRentalReview(value: unknown): value is RentalReview {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.gearItemsId === "string" &&
    isReviewRating(value.rating) &&
    typeof value.comment === "string" &&
    typeof value.createdAt === "string"
  );
}

function isRentalOrderItem(value: unknown): value is RentalOrderItem {
  if (!isRecord(value) || !isRecord(value.GearItems)) return false;
  const gear = value.GearItems;

  return (
    typeof value.id === "string" &&
    typeof value.GearItemsId === "string" &&
    typeof value.quantity === "number" &&
    typeof value.pricePerDay === "string" &&
    typeof gear.id === "string" &&
    typeof gear.title === "string" &&
    typeof gear.brand === "string" &&
    typeof gear.dailyRate === "string" &&
    isRecord(gear.category) &&
    typeof gear.category.name === "string"
  );
}

function isRentalOrder(value: unknown): value is RentalOrder {
  return (
    isRecord(value) &&
    typeof value.id === "string" &&
    typeof value.startDate === "string" &&
    typeof value.endDate === "string" &&
    typeof value.totalAmount === "string" &&
    isRentalOrderStatus(value.status) &&
    typeof value.createdAt === "string" &&
    typeof value.updatedAt === "string" &&
    Array.isArray(value.rentalOrderItems) &&
    value.rentalOrderItems.every(isRentalOrderItem) &&
    Array.isArray(value.reviews) &&
    value.reviews.every(isRentalReview)
  );
}

async function requestCustomerApi(
  path: string,
  method: "GET" | "PATCH" | "POST" = "GET",
  body?: Record<string, string>,
): Promise<CustomerApiResult> {
  const apiUrl = process.env.BACKEND_API_URL;
  if (!apiUrl) {
    throw new Error("BACKEND_API_URL is not configured.");
  }

  const accessToken = (await cookies()).get("accessToken")?.value;
  if (!accessToken) {
    return { success: false, message: "Sign in to view and manage your orders." };
  }

  const response = await fetch(
    `${apiUrl.replace(/\/+$/, "")}${path}`,
    {
      method,
      headers: {
        Authorization: `Bearer ${accessToken}`,
        ...(body ? { "Content-Type": "application/json" } : {}),
      },
      ...(method === "GET" ? { cache: "no-store" as const } : {}),
      ...(body ? { body: JSON.stringify(body) } : {}),
    },
  );
  const result: unknown = await response.json();

  if (
    !isRecord(result) ||
    typeof result.success !== "boolean" ||
    typeof result.message !== "string"
  ) {
    throw new Error("The rental API returned an invalid response.");
  }

  if (!response.ok || !result.success) {
    return {
      success: false,
      message: result.message || "The rental request could not be completed.",
    };
  }

  return { success: true, message: result.message, data: result.data };
}

export async function getCustomerRentalOrders(): Promise<
  ActionResult<RentalOrder[]>
> {
  const result = await requestCustomerApi("/api/rentals");
  if (!result.success) return result;

  if (
    !Array.isArray(result.data) ||
    !result.data.every(isRentalOrder)
  ) {
    throw new Error("The rental API returned invalid customer order data.");
  }

  return { success: true, message: result.message, data: result.data };
}

export async function getRentalByIdAction(
  rentalId: string,
  _previousState: RentalLookupState,
  _formData: FormData,
): Promise<RentalLookupState> {
  void _previousState;
  void _formData;

  if (!rentalId.trim()) {
    return { success: false, message: "A rental order ID is required." };
  }

  const result = await requestCustomerApi(
    `/api/rentals/${encodeURIComponent(rentalId.trim())}`,
  );
  if (!result.success) return result;

  if (!isRentalOrder(result.data)) {
    throw new Error("The rental detail API returned invalid order data.");
  }

  return { success: true, message: result.message, data: result.data };
}

async function updateCustomerRentalStatus(
  rentalId: string,
  status: "CANCELLED" | "RETURNED",
): Promise<EmptyActionState> {
  if (!rentalId.trim()) {
    return { success: false, message: "A rental order ID is required." };
  }

  const result = await requestCustomerApi(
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
    throw new Error(`The rental API did not confirm the ${status.toLowerCase()} status.`);
  }

  revalidatePath("/dashboard/customer/orders");
  return { success: true, message: result.message, data: null };
}

export async function cancelRentalOrderAction(
  rentalId: string,
  _previousState: EmptyActionState,
  _formData: FormData,
): Promise<EmptyActionState> {
  void _previousState;
  void _formData;
  return updateCustomerRentalStatus(rentalId, "CANCELLED");
}

export async function markRentalAsReturnedAction(
  rentalId: string,
  _previousState: EmptyActionState,
  _formData: FormData,
): Promise<EmptyActionState> {
  void _previousState;
  void _formData;
  return updateCustomerRentalStatus(rentalId, "RETURNED");
}

export async function submitRentalReviewAction(
  rentalId: string,
  gearItemsId: string,
  _previousState: EmptyActionState,
  formData: FormData,
): Promise<EmptyActionState> {
  void _previousState;

  const rating = formData.get("rating");
  const comment = formData.get("comment");

  if (
    !rentalId.trim() ||
    !gearItemsId.trim() ||
    !isReviewRating(rating) ||
    typeof comment !== "string" ||
    !comment.trim() ||
    comment.trim().length > 1000
  ) {
    return {
      success: false,
      message: "Choose a rating and enter a review of 1,000 characters or fewer.",
    };
  }

  const result = await requestCustomerApi("/api/reviews", "POST", {
    rentalOrderId: rentalId.trim(),
    gearItemsId: gearItemsId.trim(),
    rating,
    comment: comment.trim(),
  });
  if (!result.success) return result;

  revalidatePath("/dashboard/customer/orders");
  return { success: true, message: result.message, data: null };
}

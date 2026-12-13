"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";

type RentalState =
  | false
  | { success: true; message: string }
  | { success: false; message: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isDateOnly(value: FormDataEntryValue | null): value is string {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export async function createRentalAction(
  gearId: string,
  _previousState: RentalState,
  formData: FormData,
): Promise<RentalState> {
  const startDate = formData.get("startDate");
  const endDate = formData.get("endDate");

  if (
    !gearId.trim() ||
    !isDateOnly(startDate) ||
    !isDateOnly(endDate) ||
    endDate <= startDate
  ) {
    return {
      success: false,
      message: "Choose valid rental dates. The end date must be after the start date.",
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
      message: "Sign in to create a rental order.",
    };
  }

  const response = await fetch(`${apiUrl.replace(/\/+$/, "")}/api/rentals`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${accessToken}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      startDate,
      endDate,
      items: [{ gearId: gearId.trim(), quantity: 1 }],
    }),
  });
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
      message: result.message || "Unable to create the rental order.",
    };
  }

  revalidatePath(`/gear/${encodeURIComponent(gearId)}`);

  return {
    success: true,
    message: result.message || "Rental order created successfully.",
  };
}

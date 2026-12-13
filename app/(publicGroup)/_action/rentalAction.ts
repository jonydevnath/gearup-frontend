"use server";

import { revalidatePath } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { getRentalDays } from "../_lib/rentalDates";

type RentalState =
  | false
  | { success: true; message: string }
  | { success: false; message: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

export async function createRentalAction(
  gearId: string,
  _previousState: RentalState,
  formData: FormData,
): Promise<RentalState> {
  const startDate = formData.get("startDate");
  const endDate = formData.get("endDate");
  const rentalDays = getRentalDays(startDate, endDate);

  if (
    !gearId.trim() ||
    typeof startDate !== "string" ||
    typeof endDate !== "string" ||
    rentalDays === null
  ) {
    return {
      success: false,
      message: "Choose valid rental dates. The end date must be after the start date.",
    };
  }

  if (startDate < new Date().toISOString().slice(0, 10)) {
    return {
      success: false,
      message: "The rental start date cannot be in the past.",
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

  const data = isRecord(result.data) ? result.data : null;
  const order = data && isRecord(data.result) ? data.result : null;
  if (!order || typeof order.id !== "string" || !order.id) {
    throw new Error("The rental API response is missing the created order ID.");
  }

  const query = new URLSearchParams({
    startDate,
    endDate,
    rentalOrderId: order.id,
    orderCreated: "1",
  });
  revalidatePath(`/gear/${encodeURIComponent(gearId)}`);
  redirect(`/gear/${encodeURIComponent(gearId)}/checkout?${query}`);
}

export async function createStripeCheckoutAction(
  _previousState: RentalState,
  formData: FormData,
): Promise<RentalState> {
  const rentalOrderId = formData.get("rentalOrderId");
  if (typeof rentalOrderId !== "string" || !rentalOrderId.trim()) {
    return { success: false, message: "A rental order is required for payment." };
  }

  const apiUrl = process.env.BACKEND_API_URL;
  if (!apiUrl) {
    throw new Error("BACKEND_API_URL is not configured.");
  }

  const accessToken = (await cookies()).get("accessToken")?.value;
  if (!accessToken) {
    return { success: false, message: "Sign in to continue to payment." };
  }

  const requestHeaders = await headers();
  const originHeader =
    requestHeaders.get("origin") ?? requestHeaders.get("referer");
  if (!originHeader) {
    throw new Error("The frontend origin is missing from the checkout request.");
  }

  const appUrl = new URL(originHeader);
  if (appUrl.protocol !== "http:" && appUrl.protocol !== "https:") {
    throw new Error("The frontend origin is invalid.");
  }

  const encodedOrderId = encodeURIComponent(rentalOrderId.trim());
  const successUrl = `${appUrl.origin}/payment?success=true&session_id={CHECKOUT_SESSION_ID}`;
  const cancelUrl = `${appUrl.origin}/payment?success=false&rentalOrderId=${encodedOrderId}`;

  const response = await fetch(
    `${apiUrl.replace(/\/+$/, "")}/api/payments/create-checkout-session`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${accessToken}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        rentalOrderId: rentalOrderId.trim(),
        successUrl,
        cancelUrl,
      }),
    },
  );
  const result: unknown = await response.json();

  if (
    !isRecord(result) ||
    typeof result.success !== "boolean" ||
    typeof result.message !== "string"
  ) {
    throw new Error("The payment API returned an invalid response.");
  }

  if (!response.ok || !result.success) {
    return {
      success: false,
      message: result.message || "Unable to start secure checkout.",
    };
  }

  const data = isRecord(result.data) ? result.data : null;
  if (!data || typeof data.checkoutUrl !== "string") {
    throw new Error("The payment API response is missing the checkout URL.");
  }

  const checkoutUrl = new URL(data.checkoutUrl);
  if (
    checkoutUrl.protocol !== "https:" ||
    checkoutUrl.hostname !== "checkout.stripe.com"
  ) {
    throw new Error("The payment API returned an untrusted checkout URL.");
  }

  redirect(checkoutUrl.toString());
}

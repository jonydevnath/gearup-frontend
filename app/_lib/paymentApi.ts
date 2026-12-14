import "server-only";

import { cookies } from "next/headers";

export type PaymentRecord = {
  id: string;
  rentalOrderId: string;
  transactionId: string;
  amount: string;
  paymentMethod: string;
  status: string;
  paidAt: string | null;
  createdAt: string;
  rentalOrder: {
    id: string;
    customerId: string;
    startDate: string;
    endDate: string;
    totalAmount: string;
    status: string;
  };
};

export type PaymentConfirmation = {
  alreadyProcessed: boolean;
  rentalOrderId: string;
};

export type PaymentApiResult<T> =
  | { success: true; message: string; data: T }
  | { success: false; message: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function isPaymentRecord(value: unknown): value is PaymentRecord {
  if (!isRecord(value) || !isRecord(value.rentalOrder)) return false;
  const rentalOrder = value.rentalOrder;

  return (
    typeof value.id === "string" &&
    typeof value.rentalOrderId === "string" &&
    typeof value.transactionId === "string" &&
    typeof value.amount === "string" &&
    typeof value.paymentMethod === "string" &&
    typeof value.status === "string" &&
    (typeof value.paidAt === "string" || value.paidAt === null) &&
    typeof value.createdAt === "string" &&
    typeof rentalOrder.id === "string" &&
    typeof rentalOrder.customerId === "string" &&
    typeof rentalOrder.startDate === "string" &&
    typeof rentalOrder.endDate === "string" &&
    typeof rentalOrder.totalAmount === "string" &&
    typeof rentalOrder.status === "string"
  );
}

async function requestPaymentApi(
  path: string,
  method: "GET" | "POST",
  body?: Record<string, string>,
): Promise<PaymentApiResult<unknown>> {
  const apiUrl = process.env.BACKEND_API_URL;
  if (!apiUrl) {
    throw new Error("BACKEND_API_URL is not configured.");
  }

  const accessToken = (await cookies()).get("accessToken")?.value;
  if (!accessToken) {
    return { success: false, message: "Sign in to access payment information." };
  }

  const response = await fetch(`${apiUrl.replace(/\/+$/, "")}${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${accessToken}`,
      ...(body ? { "Content-Type": "application/json" } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
    cache: "no-store",
  });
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
      message: result.message || "The payment request could not be completed.",
    };
  }

  return { success: true, message: result.message, data: result.data };
}

export async function confirmStripePayment(
  sessionId: string,
): Promise<PaymentApiResult<PaymentConfirmation>> {
  if (!sessionId.trim()) {
    return { success: false, message: "The Stripe checkout session is missing." };
  }

  const result = await requestPaymentApi("/api/payments/confirm", "POST", {
    sessionId: sessionId.trim(),
  });
  if (!result.success) return result;

  if (
    !isRecord(result.data) ||
    typeof result.data.alreadyProcessed !== "boolean" ||
    typeof result.data.rentalOrderId !== "string" ||
    !result.data.rentalOrderId
  ) {
    throw new Error("The payment API did not return a valid confirmation.");
  }

  return {
    success: true,
    message: result.message,
    data: {
      alreadyProcessed: result.data.alreadyProcessed,
      rentalOrderId: result.data.rentalOrderId,
    },
  };
}

export async function getPayments(): Promise<PaymentApiResult<PaymentRecord[]>> {
  const result = await requestPaymentApi("/api/payments", "GET");
  if (!result.success) return result;

  if (!Array.isArray(result.data) || !result.data.every(isPaymentRecord)) {
    throw new Error("The payment API returned invalid payment list data.");
  }

  return { success: true, message: result.message, data: result.data };
}

export async function getPaymentByRentalOrderId(
  rentalOrderId: string,
): Promise<PaymentApiResult<PaymentRecord>> {
  if (!rentalOrderId.trim()) {
    return { success: false, message: "A rental order ID is required." };
  }

  const result = await requestPaymentApi(
    `/api/payments/${encodeURIComponent(rentalOrderId.trim())}`,
    "GET",
  );
  if (!result.success) return result;

  if (!isPaymentRecord(result.data)) {
    throw new Error("The payment API returned invalid payment details.");
  }

  return { success: true, message: result.message, data: result.data };
}

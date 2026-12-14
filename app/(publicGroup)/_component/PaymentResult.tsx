"use client";

import { useEffect } from "react";
import Link from "next/link";
import { toast } from "sonner";
import type { PaymentRecord } from "@/app/_lib/paymentApi";

const ordersPath = "/dashboard/customer/orders";

export function PaymentResult({
  status,
  message,
  payment,
  paymentDetailsMessage,
}: {
  status: "confirmed" | "cancelled" | "error";
  message?: string;
  payment?: PaymentRecord;
  paymentDetailsMessage?: string;
}) {
  useEffect(() => {
    if (status === "confirmed") {
      toast.success("Payment confirmed.", { id: "payment-result" });
    } else if (status === "cancelled") {
      toast.error("Payment was not completed.", { id: "payment-result" });
    } else {
      toast.error(message ?? "Payment could not be verified.", {
        id: "payment-result",
      });
    }
  }, [message, status]);

  return (
    <main className="grid min-h-dvh place-items-center bg-[#0b0c0f] px-4 py-10 text-white">
      <section className="w-full max-w-lg border border-white/10 bg-white/4 p-6 text-center sm:p-8">
        <h1 className="text-2xl font-bold">
          {status === "confirmed"
            ? "Payment confirmed"
            : status === "cancelled"
              ? "Checkout canceled"
              : "Payment could not be verified"}
        </h1>
        <p className="mt-3 text-sm text-white/65" role="status">
          {status === "confirmed"
            ? "Your payment was confirmed by Stripe."
            : status === "cancelled"
              ? "Your order has not been paid."
              : message}
        </p>
        {payment && (
          <dl className="mt-6 grid gap-3 border-y border-white/10 py-4 text-left text-sm sm:grid-cols-2">
            <div>
              <dt className="text-white/50">Amount</dt>
              <dd className="mt-1">${payment.amount}</dd>
            </div>
            <div>
              <dt className="text-white/50">Payment method</dt>
              <dd className="mt-1">{payment.paymentMethod}</dd>
            </div>
            <div>
              <dt className="text-white/50">Payment status</dt>
              <dd className="mt-1">{payment.status}</dd>
            </div>
            <div>
              <dt className="text-white/50">Rental order</dt>
              <dd className="mt-1 break-all font-mono text-xs">
                {payment.rentalOrderId}
              </dd>
            </div>
          </dl>
        )}
        {paymentDetailsMessage && (
          <p className="mt-4 text-sm text-amber-200" role="status">
            Payment was confirmed, but details could not be loaded:{" "}
            {paymentDetailsMessage}
          </p>
        )}
        <Link
          href={ordersPath}
          className="mt-6 inline-flex h-9 items-center justify-center bg-teal-700 px-4 text-sm font-medium hover:bg-teal-700/90"
        >
          Go to My Orders
        </Link>
      </section>
    </main>
  );
}

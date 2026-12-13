"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

const ordersPath = "/dashboard/customer/orders";

export function PaymentResult({ success }: { success: boolean }) {
  const router = useRouter();

  useEffect(() => {
    if (success) {
      toast.success("Payment confirmed.", { id: "payment-result" });
    } else {
      toast.error("Payment was not completed.", { id: "payment-result" });
    }

    const timeout = window.setTimeout(() => {
      router.replace(ordersPath);
    }, 2000);

    return () => window.clearTimeout(timeout);
  }, [router, success]);

  return (
    <main className="grid min-h-dvh place-items-center bg-[#0b0c0f] px-4 py-10 text-white">
      <section className="w-full max-w-lg border border-white/10 bg-white/4 p-6 text-center sm:p-8">
        <h1 className="text-2xl font-bold">
          {success ? "Payment confirmed" : "Checkout canceled"}
        </h1>
        <p className="mt-3 text-sm text-white/65" role="status">
          {success
            ? "Taking you to My Orders..."
            : "Your order has not been paid. Taking you to My Orders..."}
        </p>
        <Link
          href={ordersPath}
          className="mt-6 inline-flex h-9 items-center bg-teal-700 px-4 text-sm font-medium hover:bg-teal-700/90"
        >
          Go to My Orders
        </Link>
      </section>
    </main>
  );
}

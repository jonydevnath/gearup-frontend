import { Suspense } from "react";
import Link from "next/link";
import { getPaymentByRentalOrderId } from "@/app/_lib/paymentApi";

type CustomerPaymentPageProps = {
  params: Promise<{ orderId: string }>;
};

async function CustomerPaymentContent({ params }: CustomerPaymentPageProps) {
  const { orderId } = await params;
  const result = await getPaymentByRentalOrderId(orderId);

  return (
    <main
      className="min-h-dvh px-4 py-10 text-white sm:px-6 lg:px-8"
      style={{
        backgroundColor: "#0b0c0f",
        backgroundImage:
          "radial-gradient(ellipse at 25% 30%, rgba(45, 48, 54, .34), transparent 52%), radial-gradient(ellipse at 78% 72%, rgba(34, 37, 43, .4), transparent 55%)",
      }}
    >
      <section className="mx-auto w-full max-w-2xl">
        <Link
          href="/dashboard/customer/orders"
          className="text-sm text-teal-300 underline underline-offset-4 hover:text-teal-200"
        >
          Back to My Orders
        </Link>
        <h1 className="mt-5 text-3xl font-bold tracking-tight">
          Payment details
        </h1>
        {result.success ? (
          <dl className="mt-6 grid gap-4 border-y border-white/10 py-6 sm:grid-cols-2">
            <div>
              <dt className="text-sm text-white/50">Amount</dt>
              <dd className="mt-1">${result.data.amount}</dd>
            </div>
            <div>
              <dt className="text-sm text-white/50">Payment method</dt>
              <dd className="mt-1">{result.data.paymentMethod}</dd>
            </div>
            <div>
              <dt className="text-sm text-white/50">Status</dt>
              <dd className="mt-1">{result.data.status}</dd>
            </div>
            <div>
              <dt className="text-sm text-white/50">Paid at</dt>
              <dd className="mt-1">
                {result.data.paidAt
                  ? new Date(result.data.paidAt).toLocaleString()
                  : "Not paid"}
              </dd>
            </div>
            <div className="sm:col-span-2">
              <dt className="text-sm text-white/50">Transaction ID</dt>
              <dd className="mt-1 break-all font-mono text-sm">
                {result.data.transactionId}
              </dd>
            </div>
          </dl>
        ) : (
          <p className="mt-6 border-y border-white/10 py-6 text-sm text-red-300" role="alert">
            {result.message}
          </p>
        )}
      </section>
    </main>
  );
}

export default function CustomerPaymentPage(props: CustomerPaymentPageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-dvh bg-[#0b0c0f] px-4 py-10 text-white sm:px-6 lg:px-8">
          <p className="mx-auto max-w-2xl text-sm text-white/60" role="status">
            Loading payment details...
          </p>
        </main>
      }
    >
      <CustomerPaymentContent params={props.params} />
    </Suspense>
  );
}

import { Suspense } from "react";
import { PaymentResult } from "../_component/PaymentResult";
import {
  confirmStripePayment,
  getPaymentByRentalOrderId,
} from "@/app/_lib/paymentApi";

type PaymentPageProps = {
  searchParams: Promise<{
    success?: string | string[];
    session_id?: string | string[];
  }>;
};

async function PaymentContent({ searchParams }: PaymentPageProps) {
  const params = await searchParams;
  const checkoutSucceeded = (Array.isArray(params.success)
    ? params.success[0]
    : params.success) === "true";

  if (!checkoutSucceeded) {
    return <PaymentResult status="cancelled" />;
  }

  const sessionId = Array.isArray(params.session_id)
    ? params.session_id[0]
    : params.session_id;
  if (!sessionId) {
    return (
      <PaymentResult
        status="error"
        message="The Stripe checkout session is missing. Your payment could not be verified."
      />
    );
  }

  const confirmation = await confirmStripePayment(sessionId);
  if (!confirmation.success) {
    return <PaymentResult status="error" message={confirmation.message} />;
  }

  const paymentResult = await getPaymentByRentalOrderId(
    confirmation.data.rentalOrderId,
  );

  return (
    <PaymentResult
      status="confirmed"
      payment={paymentResult.success ? paymentResult.data : undefined}
      paymentDetailsMessage={
        paymentResult.success ? undefined : paymentResult.message
      }
    />
  );
}

export default function PaymentPage(props: PaymentPageProps) {
  return (
    <Suspense
      fallback={
        <main className="grid min-h-dvh place-items-center bg-[#0b0c0f] px-4 py-10 text-white">
          <p className="text-sm text-white/60" role="status">
            Loading payment status...
          </p>
        </main>
      }
    >
      <PaymentContent searchParams={props.searchParams} />
    </Suspense>
  );
}

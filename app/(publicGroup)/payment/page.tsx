import { Suspense } from "react";
import { PaymentResult } from "../_component/PaymentResult";

type PaymentPageProps = {
  searchParams: Promise<{ success?: string | string[] }>;
};

async function PaymentContent({ searchParams }: PaymentPageProps) {
  const params = await searchParams;
  const success = (Array.isArray(params.success)
    ? params.success[0]
    : params.success) === "true";

  return <PaymentResult success={success} />;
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

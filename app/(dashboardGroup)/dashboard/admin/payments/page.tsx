import { Suspense } from "react";
import { AdminPaymentsTable } from "../_components/AdminPaymentsTable";
import { AdminRequestError } from "../_components/AdminRequestError";
import { getAdminPayments } from "../_actions/adminActions";

async function AdminPaymentsContent() {
  const result = await getAdminPayments();
  if (!result.success) {
    return (
      <AdminRequestError
        message={result.message}
        returnTo="/dashboard/admin/payments"
      />
    );
  }

  return <AdminPaymentsTable payments={result.data} />;
}

export default function AdminPaymentsPage() {
  return (
    <section>
      <header className="mb-6">
        <h2 className="text-xl font-semibold">Payments</h2>
        <p className="mt-2 text-sm text-white/60">
          Review payment transactions and their rental orders.
        </p>
      </header>
      <Suspense
        fallback={
          <p
            className="border-y border-white/10 py-8 text-sm text-white/60"
            role="status"
          >
            Loading payments...
          </p>
        }
      >
        <AdminPaymentsContent />
      </Suspense>
    </section>
  );
}

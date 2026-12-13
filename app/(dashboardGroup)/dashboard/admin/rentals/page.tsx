import { Suspense } from "react";
import { AdminRentalsTable } from "../_components/AdminRentalsTable";
import { AdminRequestError } from "../_components/AdminRequestError";
import { getAdminRentals } from "../_actions/adminActions";

async function AdminRentalsContent() {
  const result = await getAdminRentals();
  if (!result.success) {
    return (
      <AdminRequestError
        message={result.message}
        returnTo="/dashboard/admin/rentals"
      />
    );
  }

  return <AdminRentalsTable rentals={result.data} />;
}

export default function AdminRentalsPage() {
  return (
    <section>
      <header className="mb-6">
        <h2 className="text-xl font-semibold">All rentals</h2>
        <p className="mt-2 text-sm text-white/60">
          Monitor rental dates, items, totals, and status.
        </p>
      </header>
      <Suspense
        fallback={
          <p className="border-y border-white/10 py-8 text-sm text-white/60" role="status">
            Loading rentals...
          </p>
        }
      >
        <AdminRentalsContent />
      </Suspense>
    </section>
  );
}

import { Suspense } from "react";
import { AdminGearsTable } from "../_components/AdminGearsTable";
import { AdminRequestError } from "../_components/AdminRequestError";
import { getAdminGears } from "../_actions/adminActions";

async function AdminGearsContent() {
  const result = await getAdminGears();
  if (!result.success) {
    return (
      <AdminRequestError
        message={result.message}
        returnTo="/dashboard/admin/gears"
      />
    );
  }

  return <AdminGearsTable gears={result.data} />;
}

export default function AdminGearsPage() {
  return (
    <section>
      <header className="mb-6">
        <h2 className="text-xl font-semibold">All gear</h2>
        <p className="mt-2 text-sm text-white/60">
          Browse gear listings across all providers.
        </p>
      </header>
      <Suspense
        fallback={
          <p className="border-y border-white/10 py-8 text-sm text-white/60" role="status">
            Loading gear...
          </p>
        }
      >
        <AdminGearsContent />
      </Suspense>
    </section>
  );
}

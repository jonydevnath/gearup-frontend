import { Suspense } from "react";
import { AdminRequestError } from "./_components/AdminRequestError";
import { AdminUsersTable } from "./_components/AdminUsersTable";
import { getAdminUsers } from "./_actions/adminActions";

async function AdminUsersContent() {
  const result = await getAdminUsers();
  if (!result.success) {
    return (
      <AdminRequestError
        message={result.message}
        returnTo="/dashboard/admin"
      />
    );
  }

  return <AdminUsersTable users={result.data} />;
}

export default function AdminUsersPage() {
  return (
    <section>
      <header className="mb-6">
        <h2 className="text-xl font-semibold">Users</h2>
        <p className="mt-2 text-sm text-white/60">
          Review user accounts and update their active status.
        </p>
      </header>
      <Suspense
        fallback={
          <p className="border-y border-white/10 py-8 text-sm text-white/60" role="status">
            Loading users...
          </p>
        }
      >
        <AdminUsersContent />
      </Suspense>
    </section>
  );
}

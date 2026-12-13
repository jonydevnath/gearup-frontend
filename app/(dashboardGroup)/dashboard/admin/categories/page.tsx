import { Suspense } from "react";
import { AdminCategoriesManager } from "../_components/AdminCategoriesManager";
import { AdminRequestError } from "../_components/AdminRequestError";
import { getAdminCategories } from "../_actions/adminActions";

async function AdminCategoriesContent() {
  const result = await getAdminCategories();
  if (!result.success) {
    return (
      <AdminRequestError
        message={result.message}
        returnTo="/dashboard/admin/categories"
      />
    );
  }

  return <AdminCategoriesManager categories={result.data} />;
}

export default function AdminCategoriesPage() {
  return (
    <section>
      <header className="mb-6">
        <h2 className="text-xl font-semibold">Categories</h2>
        <p className="mt-2 text-sm text-white/60">
          Add, update, and remove gear categories.
        </p>
      </header>
      <Suspense
        fallback={
          <p className="border-y border-white/10 py-8 text-sm text-white/60" role="status">
            Loading categories...
          </p>
        }
      >
        <AdminCategoriesContent />
      </Suspense>
    </section>
  );
}

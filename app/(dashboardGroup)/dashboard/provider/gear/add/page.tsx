import { Suspense } from "react";
import Link from "next/link";
import { AddGearForm } from "../../../../_component/AddGearForm";
import { getGearCategories } from "../../../../_action/categoryQuery";
import { Button } from "@/components/ui/button";

async function AddGearContent() {
  const result = await getGearCategories();

  if (!result.success) {
    return (
      <p className="text-sm text-red-300" role="alert">
        {result.message}
      </p>
    );
  }

  return <AddGearForm categories={result.data} />;
}

export default function AddGearPage() {
  return (
    <main
      className="min-h-dvh px-4 py-10 text-white sm:px-6 lg:px-8"
      style={{
        backgroundColor: "#0b0c0f",
        backgroundImage:
          "radial-gradient(ellipse at 25% 30%, rgba(45, 48, 54, .34), transparent 52%), radial-gradient(ellipse at 78% 72%, rgba(34, 37, 43, .4), transparent 55%)",
      }}
    >
      <div className="mx-auto w-full max-w-3xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-primary">Provider dashboard</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">Add gear</h1>
            <p className="mt-2 text-sm text-white/60">
              Add an item to your rental inventory.
            </p>
          </div>
          <Button
            asChild
            variant="outline"
            className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
          >
            <Link href="/dashboard/provider/gear">View inventory</Link>
          </Button>
        </header>

        <section className="border border-white/10 bg-white/4 p-5 sm:p-8">
          <Suspense
            fallback={
              <p className="text-sm text-white/60" role="status">
                Loading categories...
              </p>
            }
          >
            <AddGearContent />
          </Suspense>
        </section>
      </div>
    </main>
  );
}

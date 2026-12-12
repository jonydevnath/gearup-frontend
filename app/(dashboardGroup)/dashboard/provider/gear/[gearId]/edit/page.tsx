import { Suspense } from "react";
import Link from "next/link";
import { UpdateGearForm } from "../../../../../_component/UpdateGearForm";
import { getGearCategories } from "../../../../../_action/categoryQuery";
import { getGearById } from "@/app/(publicGroup)/_action/gearAction";

type EditGearPageProps = {
  params: Promise<{ gearId: string }>;
};

async function EditGearContent({ params }: EditGearPageProps) {
  const { gearId } = await params;
  const [result, categories] = await Promise.all([
    getGearById(gearId),
    getGearCategories(),
  ]);

  if (!result.success) {
    return (
      <p className="text-sm text-red-300" role="alert">
        {result.message}
      </p>
    );
  }

  if (!categories.success) {
    return (
      <p className="text-sm text-red-300" role="alert">
        {categories.message}
      </p>
    );
  }

  return <UpdateGearForm gear={result.data} categories={categories.data} />;
}

export default function EditGearPage(props: EditGearPageProps) {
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
        <header className="mb-8">
          <p className="text-sm font-medium text-primary">Provider dashboard</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Update gear</h1>
          <p className="mt-2 text-sm text-white/60">
            Edit the details in your rental inventory.
          </p>
        </header>

        <section className="border border-white/10 bg-white/4 p-5 sm:p-8">
          <Suspense
            fallback={
              <p className="text-sm text-white/60" role="status">
                Loading gear...
              </p>
            }
          >
            <EditGearContent params={props.params} />
          </Suspense>
        </section>

        <Link
          href="/dashboard/provider/gear"
          className="mt-5 inline-block text-sm text-white/65 underline underline-offset-4 hover:text-white"
        >
          Back to gear inventory
        </Link>
        <Link
          href="/dashboard/provider/gear/add"
          className="ml-5 inline-block text-sm text-white/65 underline underline-offset-4 hover:text-white"
        >
          Add another gear item
        </Link>
      </div>
    </main>
  );
}

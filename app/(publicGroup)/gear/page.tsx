import { Suspense } from "react";
import { getAllGears } from "../_action/gearAction";
import { GearCard } from "../_component/GearCard";
import { GearSearchForm } from "../_component/GearSearchForm";

type GearPageProps = {
  searchParams: Promise<{
    searchTerm?: string | string[];
    categoryId?: string | string[];
  }>;
};

async function getSearchTerm(searchParams: GearPageProps["searchParams"]) {
  const params = await searchParams;
  return Array.isArray(params.searchTerm)
    ? params.searchTerm[0] ?? ""
    : params.searchTerm ?? "";
}

async function GearSearch({
  searchParams,
}: {
  searchParams: GearPageProps["searchParams"];
}) {
  const searchTerm = await getSearchTerm(searchParams);

  return <GearSearchForm searchTerm={searchTerm} />;
}

async function GearDetails({
  searchParams,
}: {
  searchParams: GearPageProps["searchParams"];
}) {
  const params = await searchParams;
  const searchTerm = Array.isArray(params.searchTerm)
    ? params.searchTerm[0] ?? ""
    : params.searchTerm ?? "";
  const categoryId = Array.isArray(params.categoryId)
    ? params.categoryId[0] ?? ""
    : params.categoryId ?? "";
  const result = await getAllGears({ searchTerm, categoryId });

  if (!result.success) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {result.message}
      </p>
    );
  }

  const gears = categoryId
    ? result.data.filter((gear) => gear.category.id === categoryId)
    : result.data;

  if (gears.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        {categoryId
          ? "No gear is available in this category yet."
          : searchTerm
            ? `No gear matches "${searchTerm}".`
            : "No gear is available yet."}
      </p>
    );
  }

  return gears.map((gear) => (
    <GearCard key={gear.id} gear={gear} />
  ));
}

export default function GearPage({ searchParams }: GearPageProps) {
  return (
    <main
      className="min-h-dvh text-white"
      style={{
        backgroundColor: "#0b0c0f",
        backgroundImage:
          "radial-gradient(ellipse at 25% 30%, rgba(45, 48, 54, .34), transparent 52%), radial-gradient(ellipse at 78% 72%, rgba(34, 37, 43, .4), transparent 55%)",
      }}
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <header className="mb-8 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-primary">Gear rental</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
              Find gear for your next adventure
            </h1>
            <p className="mt-3 max-w-2xl text-white/60">
              Browse quality gear available to rent by the day.
            </p>
          </div>
          <Suspense
            fallback={
              <div
                aria-hidden="true"
                className="h-9 w-full animate-pulse border border-white/10 bg-white/5 sm:w-80"
              />
            }
          >
            <GearSearch searchParams={searchParams} />
          </Suspense>
        </header>

        <section
          aria-label="Available gear"
          className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          <Suspense fallback={<p className="text-white/60" role="status">Loading gear...</p>}>
            <GearDetails searchParams={searchParams} />
          </Suspense>
        </section>
      </div>
    </main>
  );
}
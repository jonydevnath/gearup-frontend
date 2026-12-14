import { Suspense } from "react";
import { getAllGears } from "../_action/gearAction";
import { GearBrowser } from "../_component/GearBrowser";
import { GearCategoryFilter } from "../_component/GearCategoryFilter";
import { GearSearchForm } from "../_component/GearSearchForm";
import { getGearCategories } from "@/app/(dashboardGroup)/_action/categoryQuery";

type GearPageProps = {
  searchParams: Promise<{
    searchTerm?: string | string[];
    categoryId?: string | string[];
  }>;
};

function firstValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] ?? "" : value ?? "";
}

async function GearSearch({
  searchParams,
}: {
  searchParams: GearPageProps["searchParams"];
}) {
  const params = await searchParams;
  const searchTerm = firstValue(params.searchTerm);
  const categoryId = firstValue(params.categoryId);

  return <GearSearchForm searchTerm={searchTerm} categoryId={categoryId} />;
}

async function GearCategorySection({
  searchParams,
}: {
  searchParams: GearPageProps["searchParams"];
}) {
  const [params, categoryResult] = await Promise.all([
    searchParams,
    getGearCategories(),
  ]);
  const searchTerm = firstValue(params.searchTerm);

  if (!categoryResult.success) {
    return (
      <p className="mb-6 text-sm text-amber-200" role="status">
        Categories could not be loaded: {categoryResult.message}
      </p>
    );
  }

  const categoryId = firstValue(params.categoryId);
  return (
    <GearCategoryFilter
      categories={categoryResult.data}
      categoryId={categoryId}
      searchTerm={searchTerm}
    />
  );
}

async function GearListing({
  searchParams,
}: {
  searchParams: GearPageProps["searchParams"];
}) {
  const params = await searchParams;
  const searchTerm = firstValue(params.searchTerm);
  const categoryId = firstValue(params.categoryId);
  const gearResult = await getAllGears({
    searchTerm,
    page: 1,
    limit: 12,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  if (!gearResult.success) {
    return (
      <p className="text-sm text-destructive" role="alert">
        {gearResult.message}
      </p>
    );
  }

  const initialGears = categoryId
    ? gearResult.data.filter((gear) => gear.category.id === categoryId)
    : gearResult.data;

  return (
    <GearBrowser
      key={`${searchTerm}:${categoryId}`}
      initialGears={initialGears}
      initialPage={gearResult.meta.page}
      totalPages={gearResult.meta.totalPages}
      searchTerm={searchTerm}
      categoryId={categoryId}
    />
  );
}

function GearLoadingFallback() {
  return (
    <div role="status" aria-label="Loading gear">
      <p className="sr-only">Loading gear...</p>
      <div
        aria-hidden="true"
        className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
      >
        {Array.from({ length: 8 }, (_, index) => (
          <div
            key={index}
            className="h-72 animate-pulse rounded-xl border border-white/10 bg-white/5"
          />
        ))}
      </div>
    </div>
  );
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
                className="h-10 w-full animate-pulse rounded-md bg-white/10 sm:w-80"
              />
            }
          >
            <GearSearch searchParams={searchParams} />
          </Suspense>
        </header>
        <Suspense
          fallback={
            <div
              aria-hidden="true"
              className="mb-6 h-16 w-full animate-pulse rounded-md bg-white/5 sm:max-w-xs"
            />
          }
        >
          <GearCategorySection searchParams={searchParams} />
        </Suspense>
        <Suspense fallback={<GearLoadingFallback />}>
          <GearListing searchParams={searchParams} />
        </Suspense>
      </div>
    </main>
  );
}

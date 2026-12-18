import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { GearAvailabilityButton } from "../../../_component/GearAvailabilityButton";
import { getProviderGears } from "../../../_action/gearAction";

type GearInventoryPageProps = {
  searchParams: Promise<{ page?: string | string[] }>;
};

async function GearInventory({
  searchParams,
}: GearInventoryPageProps) {
  const params = await searchParams;
  const pageValue = Array.isArray(params.page) ? params.page[0] : params.page;
  const requestedPage = Number(pageValue);
  const page =
    Number.isInteger(requestedPage) && requestedPage > 0 ? requestedPage : 1;
  const result = await getProviderGears(page, 10);

  if (!result.success) {
    return (
      <p className="text-sm text-red-300" role="alert">
        {result.message}
      </p>
    );
  }

  if (result.data.length === 0) {
    return (
      <p className="text-sm text-white/60">
        No gear is in your inventory yet.
      </p>
    );
  }

  return (
    <>
      <div className="overflow-x-auto border-y border-white/10">
        <table className="w-full min-w-2xl text-left">
          <thead className="border-b border-white/10 text-xs uppercase tracking-wide text-white/55">
            <tr>
              <th scope="col" className="py-3 pr-4 font-medium">
                Gear
              </th>
              <th scope="col" className="px-4 py-3 font-medium">
                Status
              </th>
              <th scope="col" className="py-3 pl-4 text-right font-medium">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {result.data.map((gear) => (
              <tr key={gear.id}>
                <td className="py-5 pr-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-white/55">
                    {gear.category.name}
                  </p>
                  <h2 className="mt-1 font-semibold">{gear.title}</h2>
                  <p className="mt-1 line-clamp-2 text-sm text-white/60">
                    {gear.description}
                  </p>
                  <p className="mt-2 text-sm text-white/60">
                    ${gear.dailyRate} / day · {gear.stockQuantity} in stock
                  </p>
                </td>
                <td className="px-4 py-5">
                  <span
                    className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                      gear.isAvailable
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-white/10 text-white/60"
                    }`}
                  >
                    {gear.isAvailable ? "Enabled" : "Disabled"}
                  </span>
                </td>
                <td className="py-5 pl-4">
                  <div className="flex justify-end gap-2">
                    <Button
                      asChild
                      variant="outline"
                      className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                    >
                      <Link href={`/dashboard/provider/gear/${gear.id}/edit`}>
                        Edit gear
                      </Link>
                    </Button>
                    <GearAvailabilityButton
                      gearId={gear.id}
                      isAvailable={gear.isAvailable}
                    />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {result.meta.totalPages > 1 && (
        <nav
          aria-label="Gear inventory pages"
          className="mt-5 flex items-center justify-between"
        >
          {page > 1 ? (
            <Button asChild variant="outline">
              <Link href={`/dashboard/provider/gear?page=${page - 1}`}>
                Previous
              </Link>
            </Button>
          ) : (
            <Button variant="outline" disabled>
              Previous
            </Button>
          )}
          <span className="text-sm text-white/60">
            Page {page} of {result.meta.totalPages}
          </span>
          {page < result.meta.totalPages ? (
            <Button asChild variant="outline">
              <Link href={`/dashboard/provider/gear?page=${page + 1}`}>
                Next
              </Link>
            </Button>
          ) : (
            <Button variant="outline" disabled>
              Next
            </Button>
          )}
        </nav>
      )}
    </>
  );
}

export default function ProviderGearPage(props: GearInventoryPageProps) {
  return (
    <main
      className="min-h-dvh px-4 py-10 text-white sm:px-6 lg:px-8"
      style={{
        backgroundColor: "#0b0c0f",
        backgroundImage:
          "radial-gradient(ellipse at 25% 30%, rgba(45, 48, 54, .34), transparent 52%), radial-gradient(ellipse at 78% 72%, rgba(34, 37, 43, .4), transparent 55%)",
      }}
    >
      <div className="mx-auto w-full max-w-4xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-primary">Provider dashboard</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              Gear inventory
            </h1>
            <p className="mt-2 text-sm text-white/60">
              View and update your rental gear.
            </p>
          </div>
          <Button asChild className="bg-teal-700 hover:bg-teal-700/90">
            <Link href="/dashboard/provider/gear/add">Add gear</Link>
          </Button>
        </header>

        <Suspense
          fallback={
            <p className="text-sm text-white/60" role="status">
              Loading inventory...
            </p>
          }
        >
          <GearInventory searchParams={props.searchParams} />
        </Suspense>
      </div>
    </main>
  );
}
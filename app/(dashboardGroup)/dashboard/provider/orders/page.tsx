import { Suspense } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { ProviderOrdersTable } from "../../../_component/ProviderOrdersTable";
import { getProviderRentalOrders } from "../../../_action/providerRentalAction";

async function ProviderOrdersContent() {
  const result = await getProviderRentalOrders();

  if (!result.success) {
    return (
      <div className="border-y border-white/10 py-8">
        <p className="text-sm text-red-300" role="alert">
          {result.message}
        </p>
        <Button asChild className="mt-4 bg-teal-700 hover:bg-teal-700/90">
          <Link href="/auth/login?redirectTo=/dashboard/provider/orders">
            Sign in
          </Link>
        </Button>
      </div>
    );
  }

  return <ProviderOrdersTable orders={result.data} />;
}

export default function ProviderOrdersPage() {
  return (
    <main
      className="min-h-dvh px-4 py-10 text-white sm:px-6 lg:px-8"
      style={{
        backgroundColor: "#0b0c0f",
        backgroundImage:
          "radial-gradient(ellipse at 25% 30%, rgba(45, 48, 54, .34), transparent 52%), radial-gradient(ellipse at 78% 72%, rgba(34, 37, 43, .4), transparent 55%)",
      }}
    >
      <div className="mx-auto w-full max-w-7xl">
        <header className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-primary">
              Provider dashboard
            </p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              Incoming orders
            </h1>
            <p className="mt-2 text-sm text-white/60">
              Review bookings and update pickup status for your gear.
            </p>
          </div>
          <Button
            asChild
            variant="outline"
            className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
          >
            <Link href="/dashboard/provider/gear">Gear inventory</Link>
          </Button>
        </header>

        <Suspense
          fallback={
            <p className="border-y border-white/10 py-8 text-sm text-white/60" role="status">
              Loading incoming orders...
            </p>
          }
        >
          <ProviderOrdersContent />
        </Suspense>
      </div>
    </main>
  );
}

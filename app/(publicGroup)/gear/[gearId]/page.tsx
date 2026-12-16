import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getGearById } from "../../_action/gearAction";
import { RentalForm } from "../../_component/RentalForm";

type GearDetailPageProps = {
  params: Promise<{ gearId: string }>;
};

async function GearDetails({ params }: GearDetailPageProps) {
  const { gearId } = await params;
  const result = await getGearById(gearId);

  if (!result.success) {
    return (
      <p className="mt-8 text-sm text-red-300" role="alert">
        {result.message}
      </p>
    );
  }

  const { data: gear } = result;
  const today = new Date().toISOString().slice(0, 10);

  return (
    <article className="mt-8 w-full border border-white/10 bg-white/4 p-6 sm:p-8">
      <p className="text-sm font-medium uppercase tracking-wide text-white/60">
        {gear.category.name}
      </p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
        {gear.title}
      </h1>
      <p className="mt-2 text-white/60">By {gear.brand}</p>

      <p className="mt-6 leading-relaxed text-white/75">{gear.description}</p>

      <dl className="mt-8 grid grid-cols-1 gap-5 border-t border-white/10 pt-6 sm:grid-cols-2">
        <div>
          <dt className="text-sm text-white/55">Rental rate</dt>
          <dd className="mt-1 text-xl font-semibold">${gear.dailyRate} per day</dd>
        </div>
        <div>
          <dt className="text-sm text-white/55">Stock</dt>
          <dd className="mt-1 font-medium">{gear.stockQuantity} in stock</dd>
        </div>
        <div>
          <dt className="text-sm text-white/55">Availability</dt>
          <dd className="mt-1 font-medium">
            {gear.isAvailable ? "Available" : "Unavailable"}
          </dd>
        </div>
        <div>
          <dt className="text-sm text-white/55">Provider</dt>
          <dd className="mt-1 font-medium">{gear.provider.fullName}</dd>
        </div>
      </dl>

      {gear.isAvailable && gear.stockQuantity > 0 ? (
        <RentalForm
          gearId={gear.id}
          today={today}
          stockQuantity={gear.stockQuantity}
        />
      ) : (
        <p className="mt-8 border-t border-white/10 pt-6 text-sm text-white/60">
          This gear is currently unavailable for rental.
        </p>
      )}
    </article>
  );
}

export default function GearDetailPage({ params }: GearDetailPageProps) {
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
        <Link
          href="/gear"
          className="inline-flex items-center gap-2 text-sm text-white/65 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          <ArrowLeft aria-hidden="true" size={18} />
          Back to gear
        </Link>
        <Suspense
          fallback={
            <p className="mt-8 text-sm text-white/60" role="status">
              Loading gear details...
            </p>
          }
        >
          <GearDetails params={params} />
        </Suspense>
      </div>
    </main>
  );
}

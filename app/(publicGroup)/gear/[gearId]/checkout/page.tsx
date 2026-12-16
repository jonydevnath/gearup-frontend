import { Suspense } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { CreateRentalOrderForm } from "../../../_component/CreateRentalOrderForm";
import { RentalOrderToast } from "../../../_component/RentalOrderToast";
import { StripeCheckoutForm } from "../../../_component/StripeCheckoutForm";
import { getGearById } from "../../../_action/gearAction";
import { getRentalDays } from "../../../_lib/rentalDates";

type CheckoutPageProps = {
  params: Promise<{ gearId: string }>;
  searchParams: Promise<{
    startDate?: string | string[];
    endDate?: string | string[];
    quantity?: string | string[];
    rentalOrderId?: string | string[];
    orderCreated?: string | string[];
  }>;
};

function firstValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] : value;
}

async function CheckoutContent({
  params,
  searchParams,
}: CheckoutPageProps) {
  const [{ gearId }, query] = await Promise.all([params, searchParams]);
  const startDate = firstValue(query.startDate);
  const endDate = firstValue(query.endDate);
  const quantityValue = firstValue(query.quantity) ?? "1";
  const quantity = Number(quantityValue);
  const rentalOrderId = firstValue(query.rentalOrderId);
  const orderCreated = firstValue(query.orderCreated) === "1";
  const rentalDays = getRentalDays(startDate, endDate);

  if (
    typeof startDate !== "string" ||
    typeof endDate !== "string" ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    rentalDays === null
  ) {
    return (
      <main className="min-h-dvh bg-[#0b0c0f] px-4 py-10 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm text-red-300" role="alert">
            Choose valid rental dates before checkout.
          </p>
          <Link
            href={`/gear/${encodeURIComponent(gearId)}`}
            className="mt-5 inline-flex items-center gap-2 text-sm text-white/65 underline underline-offset-4 hover:text-white"
          >
            <ArrowLeft aria-hidden="true" size={16} />
            Back to gear
          </Link>
        </div>
      </main>
    );
  }

  const result = await getGearById(gearId);
  if (!result.success) {
    return (
      <main className="min-h-dvh bg-[#0b0c0f] px-4 py-10 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm text-red-300" role="alert">
            {result.message}
          </p>
        </div>
      </main>
    );
  }

  const gear = result.data;
  if (!rentalOrderId && quantity > gear.stockQuantity) {
    return (
      <main className="min-h-dvh bg-[#0b0c0f] px-4 py-10 text-white sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl">
          <p className="text-sm text-red-300" role="alert">
            The requested quantity exceeds the available stock.
          </p>
          <Link
            href={`/gear/${encodeURIComponent(gearId)}`}
            className="mt-5 inline-flex items-center gap-2 text-sm text-white/65 underline underline-offset-4 hover:text-white"
          >
            <ArrowLeft aria-hidden="true" size={16} />
            Back to gear
          </Link>
        </div>
      </main>
    );
  }

  const dailyRate = Number(gear.dailyRate);
  if (!Number.isFinite(dailyRate) || dailyRate < 0) {
    throw new Error("Gear has an invalid daily rental rate.");
  }
  const subtotal = dailyRate * rentalDays * quantity;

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
        <RentalOrderToast created={orderCreated} />
        <Link
          href={`/gear/${encodeURIComponent(gearId)}`}
          className="inline-flex items-center gap-2 text-sm text-white/65 transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
        >
          <ArrowLeft aria-hidden="true" size={18} />
          Back to gear
        </Link>

        <header className="mb-8 mt-6">
          <p className="text-sm font-medium text-primary">Gear rental</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">Checkout</h1>
          <p className="mt-2 text-sm text-white/60">
            Review your rental before continuing to secure payment.
          </p>
        </header>

        <section className="border border-white/10 bg-white/4 p-5 sm:p-8">
          <h2 className="text-lg font-semibold">Order summary</h2>
          <div className="mt-5 flex flex-col gap-5 border-b border-white/10 pb-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-white/55">
                {gear.category.name}
              </p>
              <h3 className="mt-1 text-lg font-semibold">{gear.title}</h3>
              <p className="mt-1 text-sm text-white/60">By {gear.brand}</p>
            </div>
            <p className="text-sm text-white/70">
              ${dailyRate.toFixed(2)} / day
            </p>
          </div>

          <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
            <div>
              <dt className="text-white/55">Start date</dt>
              <dd className="mt-1 font-medium">{startDate}</dd>
            </div>
            <div>
              <dt className="text-white/55">End date</dt>
              <dd className="mt-1 font-medium">{endDate}</dd>
            </div>
            <div>
              <dt className="text-white/55">Duration</dt>
              <dd className="mt-1 font-medium">
                {rentalDays} {rentalDays === 1 ? "day" : "days"}
              </dd>
            </div>
            <div>
              <dt className="text-white/55">Quantity</dt>
              <dd className="mt-1 font-medium">{quantity}</dd>
            </div>
          </dl>

          <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-5">
            <span className="font-semibold">Estimated total</span>
            <span className="text-xl font-bold">${subtotal.toFixed(2)}</span>
          </div>
          <p className="mt-2 text-xs text-white/50">
            Final total is confirmed when the rental order is created.
          </p>

          {rentalOrderId ? (
            <div className="mt-6 border-t border-white/10 pt-6">
              <h2 className="font-semibold">Payment</h2>
              <p className="mt-2 text-sm text-white/60">
                Your rental order is ready. Continue to Stripe to complete
                payment securely.
              </p>
              <StripeCheckoutForm rentalOrderId={rentalOrderId} />
            </div>
          ) : !gear.isAvailable || gear.stockQuantity < 1 ? (
            <p className="mt-6 border-t border-white/10 pt-6 text-sm text-amber-200">
              This gear is no longer available for rental.
            </p>
          ) : (
            <CreateRentalOrderForm
              gearId={gear.id}
              startDate={startDate}
              endDate={endDate}
              quantity={quantity}
            />
          )}
        </section>
      </div>
    </main>
  );
}

export default function CheckoutPage(props: CheckoutPageProps) {
  return (
    <Suspense
      fallback={
        <main className="min-h-dvh bg-[#0b0c0f] px-4 py-10 text-white sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl">
            <p className="text-sm text-white/60" role="status">
              Loading checkout details...
            </p>
          </div>
        </main>
      }
    >
      <CheckoutContent
        params={props.params}
        searchParams={props.searchParams}
      />
    </Suspense>
  );
}

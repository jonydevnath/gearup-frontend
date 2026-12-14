import { Suspense } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Bike,
  Camera,
  CreditCard,
  MapPin,
  Mountain,
  ShieldCheck,
  Tag,
  Tent,
} from "lucide-react";
import { Navbar } from "@/components/shared/navbar";
import { Button } from "@/components/ui/button";
import { GearCard } from "@/app/(publicGroup)/_component/GearCard";
import {
  getAllGears,
  type GearItem,
} from "@/app/(publicGroup)/_action/gearAction";
import { getGearCategories } from "@/app/(dashboardGroup)/_action/categoryQuery";

const categoryIcons = [Mountain, Tent, Camera, Bike, Tag];

async function CategorySection() {
  const result = await getGearCategories();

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
        Categories are being added. Check back soon.
      </p>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {result.data.map((category, index) => {
        const Icon = categoryIcons[index % categoryIcons.length];

        return (
          <Link
            key={category.id}
            href={`/gear?categoryId=${encodeURIComponent(category.id)}`}
            className="group flex min-h-36 flex-col justify-between rounded-xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-primary/50 hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            <Icon
              aria-hidden="true"
              className="text-primary transition group-hover:-translate-y-0.5"
              size={24}
            />
            <span className="mt-6 flex items-center justify-between gap-3 font-semibold text-white/85">
              <span>{category.name}</span>
              <ArrowRight
                aria-hidden="true"
                className="text-white/35 transition group-hover:translate-x-1 group-hover:text-primary"
                size={17}
              />
            </span>
          </Link>
        );
      })}
    </div>
  );
}

async function FeaturedGearSection() {
  const result = await getAllGears({
    page: 1,
    limit: 6,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  if (!result.success) {
    return (
      <p className="text-sm text-red-300" role="alert">
        {result.message}
      </p>
    );
  }

  const latestGears = result.data.slice(0, 6);
  if (latestGears.length === 0) {
    return (
      <p className="text-sm text-white/60">
        No gear is listed yet. Be the first to add a rental.
      </p>
    );
  }

  return (
    <>
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {latestGears.map((gear: GearItem) => (
          <GearCard key={gear.id} gear={gear} />
        ))}
      </div>
      <div className="mt-8 flex justify-center">
        <Button
          asChild
          variant="outline"
          className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
        >
          <Link href="/gear">
            Show more gear
            <ArrowRight aria-hidden="true" />
          </Link>
        </Button>
      </div>
    </>
  );
}

function CategoryFallback() {
  return (
    <div
      aria-hidden="true"
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
    >
      {Array.from({ length: 5 }, (_, index) => (
        <div
          key={index}
          className="h-36 animate-pulse rounded-xl border border-white/10 bg-white/[0.03]"
        />
      ))}
    </div>
  );
}

function GearFallback() {
  return (
    <p className="border-y border-white/10 py-8 text-sm text-white/60" role="status">
      Loading the latest gear...
    </p>
  );
}

function SiteFooter() {
  return (
    <footer className="border-t border-white/10 bg-[#0b0c0f] text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-2 lg:grid-cols-4 lg:px-8">
        <div>
          <Link href="/" className="flex items-center gap-2 text-lg font-bold">
            <Mountain aria-hidden="true" className="text-primary" size={23} />
            GearUp
          </Link>
          <p className="mt-3 max-w-xs text-sm leading-6 text-white/55">
            Find the gear you need for the places you want to go. Rent from
            local providers and make more of every adventure.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold">Explore</h2>
          <ul className="mt-4 grid gap-3 text-sm text-white/60">
            <li>
              <Link className="transition hover:text-primary" href="/gear">
                Browse all gear
              </Link>
            </li>
            <li>
              <Link
                className="transition hover:text-primary"
                href="/dashboard/customer/orders"
              >
                My orders
              </Link>
            </li>
            <li>
              <Link className="transition hover:text-primary" href="/auth/register">
                Become a provider
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h2 className="text-sm font-semibold">Contact</h2>
          <ul className="mt-4 grid gap-3 text-sm text-white/60">
            <li>
              <a
                className="inline-flex items-center gap-2 transition hover:text-primary"
                href="mailto:hello@gearup.example"
              >
                <span>hello@gearup.example</span>
              </a>
            </li>
            <li className="inline-flex items-center gap-2">
              <span>+1 (202) 555-0142</span>
            </li>
            <li className="inline-flex items-start gap-2">
              <MapPin aria-hidden="true" className="mt-0.5 shrink-0" size={16} />
              <span>123 Trail Lane, Example City</span>
            </li>
          </ul>
          <p className="mt-3 text-xs text-amber-200/75">
            Sample contact details — replace before launch.
          </p>
        </div>

        <div>
          <h2 className="text-sm font-semibold">Secure payments</h2>
          <div className="mt-4 flex items-start gap-3 text-sm leading-6 text-white/60">
            <CreditCard
              aria-hidden="true"
              className="mt-1 shrink-0 text-primary"
              size={19}
            />
            <p>Pay securely by card through Stripe checkout.</p>
          </div>
          <div className="mt-3 flex items-start gap-3 text-sm leading-6 text-white/60">
            <ShieldCheck
              aria-hidden="true"
              className="mt-1 shrink-0 text-primary"
              size={19}
            />
            <p>Your payment is processed through Stripe’s secure checkout.</p>
          </div>
          <Button asChild className="mt-5 bg-teal-700 hover:bg-teal-700/90">
            <Link href="/gear">Find gear to rent</Link>
          </Button>
        </div>
      </div>
      <div className="border-t border-white/10">
        <p className="mx-auto max-w-7xl px-4 py-5 text-xs text-white/40 sm:px-6 lg:px-8">
          GearUp. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="text-white">
        <section className="relative isolate overflow-hidden border-b border-white/10 bg-[#0b0c0f]">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_75%_20%,rgba(20,184,166,0.16),transparent_38%),radial-gradient(ellipse_at_25%_85%,rgba(45,48,54,0.5),transparent_48%)]"
          />
          <div className="mx-auto grid min-h-[530px] max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-24">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-xs font-semibold uppercase tracking-[0.18em] text-teal-200">
                <Mountain aria-hidden="true" size={14} />
                Adventure starts here
              </p>
              <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Get out there.
                <span className="block text-primary">We’ve got the gear.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-7 text-white/60 sm:text-lg">
                Discover quality outdoor gear from local providers. Rent what
                you need, for the days you need it, and spend more time on your
                next adventure.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild className="bg-teal-700 hover:bg-teal-700/90">
                  <Link href="/gear">
                    Browse gear
                    <ArrowRight aria-hidden="true" />
                  </Link>
                </Button>
                <Button
                  asChild
                  variant="outline"
                  className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                >
                  <Link href="/auth/register">List your gear</Link>
                </Button>
              </div>
              <ul className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-sm text-white/55">
                <li className="inline-flex items-center gap-2">
                  <ShieldCheck aria-hidden="true" className="text-primary" size={17} />
                  Trusted local providers
                </li>
                <li className="inline-flex items-center gap-2">
                  <CreditCard aria-hidden="true" className="text-primary" size={17} />
                  Secure card checkout
                </li>
              </ul>
            </div>

            <div
              aria-hidden="true"
              className="relative mx-auto flex aspect-square w-full max-w-[420px] items-center justify-center"
            >
              <div className="absolute inset-[8%] rounded-full border border-primary/15" />
              <div className="absolute inset-[18%] rounded-full border border-dashed border-white/10" />
              <div className="absolute inset-[29%] rounded-full bg-primary/10 blur-2xl" />
              <div className="relative flex size-48 items-center justify-center rounded-[2.5rem] border border-primary/25 bg-gradient-to-br from-teal-950/90 to-[#17181c] shadow-[0_30px_100px_rgba(20,184,166,0.13)] sm:size-56">
                <Mountain className="text-primary" size={96} strokeWidth={1.1} />
                <span className="absolute -bottom-4 rounded-full border border-white/10 bg-[#141519] px-4 py-2 text-xs font-medium tracking-wide text-white/70">
                  YOUR NEXT ADVENTURE
                </span>
              </div>
              <div className="absolute left-[5%] top-[25%] rounded-2xl border border-white/10 bg-[#17181c]/90 p-3 shadow-xl">
                <Tent className="text-teal-300" size={22} />
              </div>
              <div className="absolute bottom-[18%] right-[4%] rounded-2xl border border-white/10 bg-[#17181c]/90 p-3 shadow-xl">
                <Bike className="text-teal-300" size={22} />
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="categories-heading"
          className="bg-[#0d0e11] px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-medium text-primary">Find your fit</p>
                <h2
                  id="categories-heading"
                  className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl"
                >
                  Explore by category
                </h2>
              </div>
              <p className="max-w-md text-sm leading-6 text-white/55">
                Start with the kind of adventure you have in mind. Choose a
                category to see matching gear.
              </p>
            </div>
            <Suspense fallback={<CategoryFallback />}>
              <CategorySection />
            </Suspense>
          </div>
        </section>

        <section
          aria-labelledby="latest-gear-heading"
          className="bg-[#0b0c0f] px-4 py-16 sm:px-6 lg:px-8 lg:py-20"
        >
          <div className="mx-auto max-w-7xl">
            <div className="mb-8 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="text-sm font-medium text-primary">Fresh listings</p>
                <h2
                  id="latest-gear-heading"
                  className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl"
                >
                  Latest gear
                </h2>
              </div>
              <Link
                href="/gear"
                className="inline-flex items-center gap-2 text-sm font-medium text-teal-300 transition hover:text-teal-200"
              >
                Browse all gear
                <ArrowRight aria-hidden="true" size={16} />
              </Link>
            </div>
            <Suspense fallback={<GearFallback />}>
              <FeaturedGearSection />
            </Suspense>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}

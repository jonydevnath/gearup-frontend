import Link from "next/link";
import type { ReactNode } from "react";

const sections = [
  { href: "/dashboard/admin", label: "Users" },
  { href: "/dashboard/admin/gears", label: "Gear" },
  { href: "/dashboard/admin/rentals", label: "Rentals" },
  { href: "/dashboard/admin/payments", label: "Payments" },
  { href: "/dashboard/admin/categories", label: "Categories" },
];

export default function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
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
        <header className="mb-8">
          <p className="text-sm font-medium text-primary">Admin dashboard</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            GearUp management
          </h1>
          <nav
            aria-label="Admin sections"
            className="mt-6 flex flex-wrap gap-3"
          >
            {sections.map((section) => (
              <Link
                key={section.href}
                href={section.href}
                className="border border-white/15 bg-white/5 px-4 py-2 text-sm text-white/80 transition hover:bg-white/10 hover:text-white"
              >
                {section.label}
              </Link>
            ))}
          </nav>
        </header>
        {children}
      </div>
    </main>
  );
}

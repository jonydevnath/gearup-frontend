import { Suspense } from "react";
import Link from "next/link";
import { cookies } from "next/headers";
import { io } from "next/cache";
import jwt from "jsonwebtoken";
import { LogOut, Menu, Mountain, UserRound } from "lucide-react";
import { logoutAction } from "@/app/(authGroup)/_action/authAction";

type UserRole = "CUSTOMER" | "PROVIDER" | "ADMIN";

type Account = {
  role: UserRole;
  name?: string;
};

const publicLinks = [
  { href: "/", label: "Home" },
  { href: "/gear", label: "Browse gear" },
];

const accountLinks: Record<UserRole, { href: string; label: string }[]> = {
  CUSTOMER: [{ href: "/dashboard/customer/orders", label: "My orders" }],
  PROVIDER: [
    { href: "/dashboard/provider/orders", label: "Incoming orders" },
    { href: "/dashboard/provider/gear", label: "Gear inventory" },
  ],
  ADMIN: [
    { href: "/dashboard/admin", label: "Admin dashboard" },
    { href: "/dashboard/admin/categories", label: "Manage categories" },
    { href: "/dashboard/admin/gears", label: "All gear" },
    { href: "/dashboard/admin/rentals", label: "All rentals" },
  ],
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

async function getAccount(): Promise<Account | null> {
  const token = (await cookies()).get("accessToken")?.value;
  if (!token) return null;

  const payload: unknown = jwt.decode(token);
  if (!isRecord(payload) || typeof payload.exp !== "number") {
    return null;
  }

  await io();
  if (payload.exp <= Math.floor(Date.now() / 1000)) {
    return null;
  }

  const role = payload.role;
  if (role !== "CUSTOMER" && role !== "PROVIDER" && role !== "ADMIN") {
    return null;
  }

  return {
    role,
    name: typeof payload.fullName === "string" ? payload.fullName : undefined,
  };
}

function LoginLinks({ mobile = false }: { mobile?: boolean }) {
  return (
    <div className={`flex items-center gap-2 ${mobile ? "pt-3" : ""}`}>
      <Link
        href="/auth/login"
        className="inline-flex h-9 items-center justify-center rounded-md px-3 text-sm font-medium text-white/80 transition hover:bg-white/10 hover:text-white"
      >
        Login
      </Link>
      <Link
        href="/auth/register"
        className="inline-flex h-9 items-center justify-center rounded-md bg-teal-700 px-3 text-sm font-semibold text-white transition hover:bg-teal-700/90"
      >
        Register
      </Link>
    </div>
  );
}

function AccountMenu({ account }: { account: Account }) {
  return (
    <details className="group relative">
      <summary
        aria-label="Open account menu"
        title="Account"
        className="flex size-10 cursor-pointer list-none items-center justify-center rounded-full border border-white/15 bg-white/5 text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 [&::-webkit-details-marker]:hidden"
      >
        <UserRound aria-hidden="true" size={19} />
      </summary>
      <div className="absolute right-0 z-50 mt-3 w-60 rounded-xl border border-white/10 bg-[#17181c] p-3 shadow-2xl">
        <div className="border-b border-white/10 px-2 pb-3">
          <p className="truncate text-sm font-semibold text-white">
            {account.name ?? "Your account"}
          </p>
          <p className="mt-1 text-xs text-white/50">{account.role.toLowerCase()}</p>
        </div>
        <nav aria-label="Account links" className="mt-2 grid gap-1">
          {accountLinks[account.role].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-md px-2 py-2 text-sm text-white/75 transition hover:bg-white/10 hover:text-white"
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <form action={logoutAction} className="mt-2 border-t border-white/10 pt-2">
          <button
            type="submit"
            className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm text-red-300 transition hover:bg-white/10 hover:text-red-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400"
          >
            <LogOut aria-hidden="true" size={16} />
            Logout
          </button>
        </form>
      </div>
    </details>
  );
}

async function NavbarContent() {
  const account = await getAccount();

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-[#0b0c0f]/95 shadow-lg backdrop-blur-xl">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8"
      >
        <Link
          href="/"
          className="flex shrink-0 items-center gap-2 text-lg font-bold tracking-tight text-white"
        >
          <Mountain aria-hidden="true" className="text-teal-400" size={25} />
          GearUp
        </Link>

        <div className="hidden items-center gap-8 md:flex">
          {publicLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium text-white/75 transition hover:text-teal-300"
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <details className="group relative md:hidden">
            <summary
              aria-label="Open navigation menu"
              className="flex size-10 cursor-pointer list-none items-center justify-center rounded-md text-white/80 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal-400 [&::-webkit-details-marker]:hidden"
            >
              <Menu aria-hidden="true" size={20} />
            </summary>
            <div className="absolute right-0 z-50 mt-3 w-60 rounded-xl border border-white/10 bg-[#17181c] p-3 shadow-2xl">
              <nav aria-label="Mobile navigation" className="grid gap-1">
                {publicLinks.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="rounded-md px-2 py-2 text-sm text-white/75 transition hover:bg-white/10 hover:text-white"
                  >
                    {link.label}
                  </Link>
                ))}
              </nav>
              {!account && (
                <div className="mt-2 border-t border-white/10">
                  <LoginLinks mobile />
                </div>
              )}
            </div>
          </details>

          {account ? (
            <AccountMenu account={account} />
          ) : (
            <div className="hidden sm:block">
              <LoginLinks />
            </div>
          )}
        </div>
      </nav>
    </header>
  );
}

function NavbarFallback() {
  return (
    <header
      aria-hidden="true"
      className="fixed inset-x-0 top-0 z-50 h-16 border-b border-white/10 bg-[#0b0c0f]/95"
    >
      <div className="mx-auto h-full max-w-7xl px-4 sm:px-6 lg:px-8" />
    </header>
  );
}

export function Navbar() {
  return (
    <>
      <Suspense fallback={<NavbarFallback />}>
        <NavbarContent />
      </Suspense>
      <div aria-hidden="true" className="h-16 shrink-0" />
    </>
  );
}

import Link from "next/link";
import { Button } from "@/components/ui/button";

export function AdminRequestError({
  message,
  returnTo,
}: {
  message: string;
  returnTo: string;
}) {
  return (
    <div className="border-y border-white/10 py-8">
      <p className="text-sm text-red-300" role="alert">
        {message}
      </p>
      <Button asChild className="mt-4 bg-teal-700 hover:bg-teal-700/90">
        <Link href={`/auth/login?redirectTo=${encodeURIComponent(returnTo)}`}>
          Sign in
        </Link>
      </Button>
    </div>
  );
}

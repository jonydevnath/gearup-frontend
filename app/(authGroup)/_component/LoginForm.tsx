'use client'

import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { loginAction } from "../_action/authAction";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const LoginForm = () => {
    const searchParams = useSearchParams();
    const redirectTo = searchParams.get('redirectTo') ?? ''

    const [state, action, pending] = useActionState(loginAction.bind(null, redirectTo), false);

    return (
        <main
            className="fixed inset-0 z-10 grid min-h-dvh place-items-center overflow-y-auto px-4 py-10 text-white"
            style={{
                backgroundColor: "#0b0c0f",
                backgroundImage:
                    "radial-gradient(ellipse at 25% 30%, rgba(45, 48, 54, .34), transparent 52%), radial-gradient(ellipse at 78% 72%, rgba(34, 37, 43, .4), transparent 55%)",
            }}
        >
            <Link
                href="/"
                aria-label="Back to home"
                title="Back to home"
                className="absolute left-4 top-4 inline-flex size-9 items-center justify-center border border-white/20 bg-white/5 text-white/70 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/40"
            >
                <ArrowLeft aria-hidden="true" size={18} />
            </Link>

            <form action={action} className="w-full max-w-88">
                <header className="mb-6 space-y-1 text-center">
                    <h1 className="text-base font-semibold">Login to your account</h1>
                    <p className="text-sm text-white/60">
                        Enter your email below to login to your account
                    </p>
                </header>

                <div>
                    {state && !state.success && (
                        <p className="mb-4 text-sm text-red-300" role="alert">
                            {state.message || "Login failed"}
                        </p>
                    )}
                </div>

                <div className="space-y-5">
                    <div>
                        <label className="mb-2 block text-sm font-medium" htmlFor="login-email">
                            Email
                        </label>
                        <Input
                            id="login-email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            placeholder="m@example.com"
                            className="h-9 border-white/25 bg-white/4 px-2.5 text-sm text-white placeholder:text-white/45 focus:border-white/25 focus:ring-0 focus-visible:border-white/25 focus-visible:ring-0"
                            required
                        />
                    </div>

                    <div>
                        <div className="mb-2 flex items-center justify-between">
                            <label className="text-sm font-medium" htmlFor="login-password">
                                Password
                            </label>
                            {/* <span className="text-sm text-white/70 underline underline-offset-4">
                                Forgot password?
                            </span> */}
                        </div>
                        <Input
                            id="login-password"
                            name="password"
                            type="password"
                            autoComplete="current-password"
                            placeholder="••••••••••••"
                            className="h-9 border-white/25 bg-white/4 px-2.5 text-sm text-white focus:border-white/25 focus:ring-0 focus-visible:border-white/25 focus-visible:ring-0"
                            required
                        />

                    </div>
                </div>

                <Button
                    type="submit"
                    className="mt-6 h-9 w-full border-0 bg-teal-700 text-sm hover:bg-teal-700/90"
                >
                    {pending ? "Submitting..." : "Log in"}
                </Button>

                <p className="mt-3 text-center text-sm text-white/65">
                    Don&apos;t have an account?{" "}
                    <Link
                        href="/auth/register"
                        className="text-white underline underline-offset-4 hover:text-white/80"
                    >
                        Register
                    </Link>
                </p>
            </form>
        </main>
    )
}

export default LoginForm



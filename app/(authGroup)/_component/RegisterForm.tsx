'use client'

import { useActionState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { registerAction } from "../_action/authAction";

const fieldClassName =
    "h-9 border-white/25 bg-white/4 px-2.5 text-sm text-white placeholder:text-white/45 focus:border-white/25 focus:outline-none focus:ring-0 focus-visible:border-white/25 focus-visible:ring-0";

const RegisterForm = () => {
    const router = useRouter();
    const [state, action, pending] = useActionState(registerAction, false);

    useEffect(() => {
        if (!state) return;
        if (!state.success) return;
        router.replace("/auth/login");
    }, [state, router]);

    return (
        <main
            className="fixed inset-0 z-10 flex min-h-dvh justify-center overflow-y-auto px-4 py-10 text-white"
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

            <form action={action} className="my-auto w-full max-w-88">
                <header className="mb-6 space-y-1 text-center">
                    <h1 className="text-base font-semibold">Create an account</h1>
                    <p className="text-sm text-white/60">
                        Enter your information below to create your account
                    </p>
                </header>

                {state && (
                    <p
                        className={`mb-4 text-sm ${state.success ? "text-emerald-300" : "text-red-300"}`}
                        role={state.success ? "status" : "alert"}
                    >
                        {state.message}
                    </p>
                )}

                <div className="space-y-4">
                    <div>
                        <label className="mb-2 block text-sm font-medium" htmlFor="fullName">
                            Full name
                        </label>
                        <Input
                            id="fullName"
                            name="fullName"
                            autoComplete="name"
                            placeholder="John Doe"
                            className={fieldClassName}
                            required
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium" htmlFor="phone">
                            Phone
                        </label>
                        <Input
                            id="phone"
                            name="phone"
                            type="tel"
                            autoComplete="tel"
                            placeholder="Your phone number"
                            className={fieldClassName}
                            required
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium" htmlFor="email">
                            Email
                        </label>
                        <Input
                            id="email"
                            name="email"
                            type="email"
                            autoComplete="email"
                            placeholder="m@example.com"
                            className={fieldClassName}
                            required
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium" htmlFor="password">
                            Password
                        </label>
                        <Input
                            id="password"
                            name="password"
                            type="password"
                            autoComplete="new-password"
                            placeholder="••••••••••••"
                            className={fieldClassName}
                            required
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium" htmlFor="role">
                            Role
                        </label>
                        <select
                            id="role"
                            name="role"
                            defaultValue="CUSTOMER"
                            className={`${fieldClassName} w-full appearance-none`}
                            required
                        >
                            <option className="bg-[#17181c]" value="CUSTOMER">Customer</option>
                            <option className="bg-[#17181c]" value="PROVIDER">Provider</option>
                        </select>
                    </div>
                </div>

                <Button
                    type="submit"
                    disabled={pending}
                    className="mt-6 h-9 w-full border-0 bg-teal-700 text-sm hover:bg-teal-700/90"
                >
                    {pending ? "Creating account..." : "Create account"}
                </Button>

                <p className="mt-3 text-center text-sm text-white/65">
                    Already have an account?{" "}
                    <Link
                        href="/auth/login"
                        className="text-white underline underline-offset-4 hover:text-white/80"
                    >
                        Log in
                    </Link>
                </p>
            </form>
        </main>
    );
};

export default RegisterForm;

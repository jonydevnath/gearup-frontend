'use server'

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import jwt, { JwtPayload } from "jsonwebtoken";

type LoginState =
    | false
    | {
        success: true,
        statusCode: number,
        message: string,
        data: {
            accessToken: string,
            refreshToken: string,
        }
    }
    | {
        success: false,
        statusCode?: number,
        message?: string,
    }

type RegisterState =
    | false
    | {
        success: true,
        message: string,
    }
    | {
        success: false,
        message: string,
    }

export const loginAction = async (redirectTo: string, prevState: LoginState, formData: FormData) => {
    const email = formData.get('email');
    const password = formData.get('password');

    const payload = {
        email,
        password
    };

    const res = await fetch(`${process.env.BACKEND_API_URL}/api/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify(payload)
    });

    const result = await res.json();

    // setting token in nextjs cookie
    if (result.success) {
        const cookiesStore = await cookies();

        cookiesStore.set("accessToken", result.data.accessToken, {
            httpOnly: true,
            maxAge: 60 * 60 * 24,
            sameSite: "lax"
        });

        cookiesStore.set("refreshToken", result.data.refreshToken, {
            httpOnly: true,
            maxAge: 60 * 60 * 24 * 7,
            sameSite: "lax"
        });

        const decodedToken = jwt.decode(result.data.accessToken) as JwtPayload;

        if (redirectTo && typeof redirectTo === 'string' && redirectTo.startsWith('/') && !redirectTo.startsWith('//')) {
            redirect(redirectTo);
        }

        if (decodedToken.role == "CUSTOMER") {
            redirect("/dashboard/customer/orders", "replace");
        } else if (decodedToken.role == "PROVIDER") {
            redirect("/dashboard/provider/orders", "replace");
        } else if (decodedToken.role == "ADMIN") {
            redirect("/dashboard/admin", "replace");
        }
    }

    return result;
}

export const registerAction = async (_prevState: RegisterState, formData: FormData): Promise<RegisterState> => {
    const fullName = formData.get("fullName");
    const email = formData.get("email");
    const password = formData.get("password");
    const phone = formData.get("phone");
    const role = formData.get("role");

    if (
        typeof fullName !== "string" || !fullName.trim() ||
        typeof email !== "string" || !email.trim() ||
        typeof password !== "string" || !password ||
        typeof phone !== "string" || !phone.trim() ||
        (role !== "CUSTOMER" && role !== "PROVIDER")
    ) {
        return { success: false, message: "Please complete all fields." };
    }

    const res = await fetch(`${process.env.BACKEND_API_URL}/api/auth/register`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ fullName, email, password, phone, role }),
    });

    const result: unknown = await res.json();

    if (
        !res.ok ||
        typeof result !== "object" ||
        result === null ||
        !("success" in result) ||
        result.success !== true
    ) {
        return { success: false, message: "Registration failed. Please try again." };
    }

    const message =
        "message" in result && typeof result.message === "string"
            ? result.message
            : "Account created. Please sign in.";

    return { success: true, message };
}

export const logoutAction = async () => {
    const cookiesStore = await cookies();
    cookiesStore.delete("accessToken");
    cookiesStore.delete("refreshToken");
    redirect("/auth/login");
}
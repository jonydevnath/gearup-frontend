import jwt from "jsonwebtoken";
import { NextResponse, type NextRequest } from "next/server";

const accessTokenCookie = "accessToken";
const refreshTokenCookie = "refreshToken";
const refreshBeforeExpirySeconds = 60;
const roleProtectedRoutes = [
  { pathname: "/dashboard/admin", role: "ADMIN" },
  { pathname: "/dashboard/provider", role: "PROVIDER" },
  { pathname: "/dashboard/customer", role: "CUSTOMER" },
] as const;

type RefreshedSession = {
  accessToken: string;
  expiresAt: number;
};

type RefreshResult =
  | { kind: "refreshed"; session: RefreshedSession }
  | { kind: "invalid" }
  | { kind: "unavailable" };

type UserVerification =
  | { kind: "verified"; role: string; status: string }
  | { kind: "unauthorized" }
  | { kind: "forbidden" }
  | { kind: "unavailable" };

function getTokenExpiry(token: string): number | null {
  const payload = jwt.decode(token);
  return typeof payload === "object" && payload && typeof payload.exp === "number"
    ? payload.exp
    : null;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getProtectedRole(pathname: string): string | undefined {
  return roleProtectedRoutes.find(
    ({ pathname: route }) =>
      pathname === route || pathname.startsWith(`${route}/`),
  )?.role;
}

function applySessionCookies(
  response: NextResponse,
  request: NextRequest,
  refreshedSession?: RefreshedSession,
  clearSession = false,
  clearAccessToken = false,
) {
  if (refreshedSession) {
    response.cookies.set(accessTokenCookie, refreshedSession.accessToken, {
      httpOnly: true,
      maxAge: refreshedSession.expiresAt - Math.floor(Date.now() / 1000),
      path: "/",
      sameSite: "lax",
      secure: request.nextUrl.protocol === "https:",
    });
  }

  if (clearSession || clearAccessToken) {
    response.cookies.delete(accessTokenCookie);
  }
  if (clearSession) {
    response.cookies.delete(refreshTokenCookie);
  }
  return response;
}

async function requestNewAccessToken(
  apiUrl: string,
  refreshToken: string,
): Promise<RefreshResult> {
  const response = await fetch(
    `${apiUrl.replace(/\/+$/, "")}/api/auth/refresh-token`,
    {
      method: "POST",
      headers: { Cookie: `${refreshTokenCookie}=${refreshToken}` },
      cache: "no-store",
    },
  );

  if (response.status === 401 || response.status === 403) {
    return { kind: "invalid" };
  }
  if (!response.ok) {
    console.error(`Token refresh failed with status ${response.status}.`);
    return { kind: "unavailable" };
  }

  const result: unknown = await response.json();
  if (
    !isRecord(result) ||
    result.success !== true ||
    !isRecord(result.data) ||
    typeof result.data.accessToken !== "string" ||
    !result.data.accessToken
  ) {
    throw new Error("The auth refresh API returned an invalid response.");
  }

  const expiresAt = getTokenExpiry(result.data.accessToken);
  if (expiresAt === null || expiresAt <= Math.floor(Date.now() / 1000)) {
    throw new Error("The auth refresh API returned an invalid access token.");
  }

  return {
    kind: "refreshed",
    session: { accessToken: result.data.accessToken, expiresAt },
  };
}

async function verifyUser(
  apiUrl: string,
  accessToken: string,
): Promise<UserVerification> {
  let response: Response;
  try {
    response = await fetch(`${apiUrl.replace(/\/+$/, "")}/api/auth/me`, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });
  } catch (error) {
    console.error("Unable to verify the current user.", error);
    return { kind: "unavailable" };
  }

  if (response.status === 401) return { kind: "unauthorized" };
  if (response.status === 403) return { kind: "forbidden" };
  if (!response.ok) {
    console.error(`Current-user verification failed with status ${response.status}.`);
    return { kind: "unavailable" };
  }

  let result: unknown;
  try {
    result = await response.json();
  } catch (error) {
    console.error("The current-user API returned invalid JSON.", error);
    return { kind: "unavailable" };
  }

  if (
    !isRecord(result) ||
    result.success !== true ||
    !isRecord(result.data) ||
    !isRecord(result.data.currentUser) ||
    typeof result.data.currentUser.role !== "string" ||
    typeof result.data.currentUser.status !== "string"
  ) {
    console.error("The current-user API returned an invalid response.");
    return { kind: "unavailable" };
  }

  return {
    kind: "verified",
    role: result.data.currentUser.role,
    status: result.data.currentUser.status,
  };
}

function redirectToLogin(request: NextRequest) {
  const loginUrl = new URL("/auth/login", request.url);
  loginUrl.searchParams.set("redirectTo", request.nextUrl.pathname);
  return NextResponse.redirect(loginUrl);
}

function rewriteToNotFound(request: NextRequest) {
  return NextResponse.rewrite(new URL("/not-found", request.url));
}

export async function proxy(request: NextRequest) {
  let accessToken = request.cookies.get(accessTokenCookie)?.value;
  const refreshToken = request.cookies.get(refreshTokenCookie)?.value;
  let refreshedSession: RefreshedSession | undefined;
  let sessionInvalid = false;
  let accessTokenInvalid = false;
  let refreshAttempted = false;
  let refreshUnavailable = false;
  const now = Math.floor(Date.now() / 1000);

  const expiry = accessToken ? getTokenExpiry(accessToken) : null;
  if (
    refreshToken &&
    (expiry === null || expiry <= now + refreshBeforeExpirySeconds)
  ) {
    const apiUrl = process.env.BACKEND_API_URL;
    if (!apiUrl) {
      throw new Error("BACKEND_API_URL is not configured.");
    }

    refreshAttempted = true;
    const refreshResult = await requestNewAccessToken(apiUrl, refreshToken);
    if (refreshResult.kind === "refreshed") {
      refreshedSession = refreshResult.session;
      accessToken = refreshedSession.accessToken;
      request.cookies.set(accessTokenCookie, accessToken);
    } else if (refreshResult.kind === "invalid") {
      request.cookies.delete(accessTokenCookie);
      request.cookies.delete(refreshTokenCookie);
      accessToken = undefined;
      sessionInvalid = true;
    } else {
      refreshUnavailable = true;
    }
  }

  const requiredRole = getProtectedRole(request.nextUrl.pathname);
  if (!requiredRole) {
    return applySessionCookies(
      NextResponse.next({ request }),
      request,
      refreshedSession,
      sessionInvalid,
    );
  }

  if (!accessToken) {
    if (refreshAttempted && !sessionInvalid && refreshToken) {
      return new NextResponse("Unable to verify your session.", {
        status: 503,
      });
    }
    return applySessionCookies(
      redirectToLogin(request),
      request,
      refreshedSession,
      sessionInvalid,
    );
  }

  const apiUrl = process.env.BACKEND_API_URL;
  if (!apiUrl) {
    throw new Error("BACKEND_API_URL is not configured.");
  }

  let verification = await verifyUser(apiUrl, accessToken);
  if (
    verification.kind === "unauthorized" &&
    refreshToken &&
    !refreshAttempted
  ) {
    refreshAttempted = true;
    const refreshResult = await requestNewAccessToken(apiUrl, refreshToken);
    if (refreshResult.kind === "refreshed") {
      refreshedSession = refreshResult.session;
      accessToken = refreshedSession.accessToken;
      request.cookies.set(accessTokenCookie, accessToken);
      verification = await verifyUser(apiUrl, accessToken);
    } else if (refreshResult.kind === "invalid") {
      request.cookies.delete(accessTokenCookie);
      request.cookies.delete(refreshTokenCookie);
      accessToken = undefined;
      sessionInvalid = true;
    } else {
      return new NextResponse("Unable to verify your session.", {
        status: 503,
      });
    }
  }

  if (verification.kind === "unavailable") {
    return new NextResponse("Unable to verify your session.", {
      status: 503,
    });
  }
  if (verification.kind === "forbidden") {
    return applySessionCookies(
      rewriteToNotFound(request),
      request,
      refreshedSession,
      sessionInvalid,
    );
  }
  if (verification.kind === "unauthorized" || !accessToken) {
    if (refreshUnavailable) {
      return new NextResponse("Unable to verify your session.", {
        status: 503,
      });
    }
    request.cookies.delete(accessTokenCookie);
    accessTokenInvalid = true;
    return applySessionCookies(
      redirectToLogin(request),
      request,
      refreshedSession,
      sessionInvalid,
      accessTokenInvalid,
    );
  }

  if (verification.status !== "ACTIVE" || verification.role !== requiredRole) {
    return applySessionCookies(
      rewriteToNotFound(request),
      request,
      refreshedSession,
      sessionInvalid,
    );
  }

  return applySessionCookies(
    NextResponse.next({ request }),
    request,
    refreshedSession,
    sessionInvalid,
  );
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.).*)"],
};

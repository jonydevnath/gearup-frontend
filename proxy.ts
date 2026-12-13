import jwt from "jsonwebtoken";
import { NextResponse, type NextRequest } from "next/server";

const accessTokenCookie = "accessToken";
const refreshTokenCookie = "refreshToken";
const refreshBeforeExpirySeconds = 60;

function getTokenExpiry(token: string): number | null {
  const payload = jwt.decode(token);
  return typeof payload === "object" && payload && typeof payload.exp === "number"
    ? payload.exp
    : null;
}

function continueWithoutSession(request: NextRequest) {
  request.cookies.delete(accessTokenCookie);
  request.cookies.delete(refreshTokenCookie);

  const response = NextResponse.next({ request });
  response.cookies.delete(accessTokenCookie);
  response.cookies.delete(refreshTokenCookie);
  return response;
}

function continueRequest(request: NextRequest) {
  return NextResponse.next({ request });
}

export async function proxy(request: NextRequest) {
  const accessToken = request.cookies.get(accessTokenCookie)?.value;
  const refreshToken = request.cookies.get(refreshTokenCookie)?.value;

  if (!refreshToken) return continueRequest(request);

  const expiry = accessToken ? getTokenExpiry(accessToken) : null;
  const now = Math.floor(Date.now() / 1000);
  if (expiry !== null && expiry > now + refreshBeforeExpirySeconds) {
    return continueRequest(request);
  }

  const apiUrl = process.env.BACKEND_API_URL;
  if (!apiUrl) {
    throw new Error("BACKEND_API_URL is not configured.");
  }

  const refreshResponse = await fetch(
    `${apiUrl.replace(/\/+$/, "")}/api/auth/refresh-token`,
    {
      method: "POST",
      headers: { Cookie: `${refreshTokenCookie}=${refreshToken}` },
      cache: "no-store",
    },
  );

  if (refreshResponse.status === 401 || refreshResponse.status === 403) {
    return continueWithoutSession(request);
  }

  if (!refreshResponse.ok) {
    console.error(
      `Token refresh failed with status ${refreshResponse.status}.`,
    );
    return continueRequest(request);
  }

  const result: unknown = await refreshResponse.json();
  if (
    typeof result !== "object" ||
    result === null ||
    !("success" in result) ||
    result.success !== true ||
    !("data" in result) ||
    typeof result.data !== "object" ||
    result.data === null ||
    !("accessToken" in result.data) ||
    typeof result.data.accessToken !== "string" ||
    !result.data.accessToken
  ) {
    throw new Error("The auth refresh API returned an invalid response.");
  }

  const newAccessToken = result.data.accessToken;
  const newExpiry = getTokenExpiry(newAccessToken);
  if (newExpiry === null || newExpiry <= now) {
    throw new Error("The auth refresh API returned an invalid access token.");
  }

  request.cookies.set(accessTokenCookie, newAccessToken);
  const response = continueRequest(request);
  response.cookies.set(accessTokenCookie, newAccessToken, {
    httpOnly: true,
    maxAge: newExpiry - now,
    path: "/",
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:",
  });
  return response;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.).*)"],
};

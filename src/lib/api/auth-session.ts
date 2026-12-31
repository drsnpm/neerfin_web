import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

const REFRESH_COOKIES = {
  admin: "refresh_admin_token",
  customer: "refresh_customer_token",
} as const;
const LEGACY_REFRESH_COOKIE = "refresh_token";

const ACCESS_COOKIES = {
  admin: "neerfin_admin_token",
  customer: "neerfin_customer_token",
} as const;

type AuthRole = keyof typeof ACCESS_COOKIES;

type BackendTokens = {
  accessToken: string;
  expiresIn: number;
  role: string;
};

function readCookie(response: Response, role: AuthRole) {
  const setCookie = response.headers.get("set-cookie");
  const cookieName = REFRESH_COOKIES[role];
  const match = setCookie?.match(
    new RegExp(`(?:^|,\\s*)${cookieName}=([^;,]*)`)
  );
  const maxAge = setCookie?.match(/;\s*max-age=(\d+)/i);

  if (!match) {
    return null;
  }

  return {
    value: match[1],
    maxAge: maxAge ? Number(maxAge[1]) : 30 * 24 * 60 * 60,
  };
}

export function attachSessionCookies(
  response: NextResponse,
  role: AuthRole,
  accessToken: string,
  expiresIn: unknown,
  refreshToken: string,
  refreshMaxAge = 30 * 24 * 60 * 60
) {
  const requestedMaxAge = Number(expiresIn);
  const accessMaxAge = Math.min(
    Math.max(
      Number.isFinite(requestedMaxAge) ? requestedMaxAge : 1800,
      1
    ),
    1800
  );

  response.cookies.set(ACCESS_COOKIES[role], accessToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: role === "admin" ? "strict" : "lax",
    path: "/",
    maxAge: accessMaxAge,
  });

  response.cookies.set(REFRESH_COOKIES[role], refreshToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api",
    maxAge: refreshMaxAge,
  });
  clearLegacyRefreshCookie(response);
}

export function clearSessionCookies(
  response: NextResponse,
  role: AuthRole
) {
  for (const [name, path] of [
    [ACCESS_COOKIES[role], "/"],
    [REFRESH_COOKIES[role], "/api"],
  ]) {
    response.cookies.set(name, "", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path,
      maxAge: 0,
    });
  }
  clearLegacyRefreshCookie(response);
}

function clearLegacyRefreshCookie(response: NextResponse) {
  response.cookies.set(LEGACY_REFRESH_COOKIE, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/api",
    maxAge: 0,
  });
}

export async function logoutBackendSession(
  request: NextRequest,
  role: AuthRole
) {
  const cookieName = REFRESH_COOKIES[role];
  const refreshToken = request.cookies.get(cookieName)?.value;

  if (!refreshToken) {
    return null;
  }

  const backend = process.env.SPRING_BOOT_API_URL;
  if (!backend) {
    throw new Error("Backend URL is not configured.");
  }

  return fetch(
    `${backend.replace(/\/+$/, "")}/api/auth/session/logout?role=${role.toUpperCase()}`,
    {
      method: "POST",
      headers: { Cookie: `${cookieName}=${refreshToken}` },
      cache: "no-store",
    }
  );
}

async function refreshBackendSession(
  backendUrl: string,
  refreshToken: string,
  role: AuthRole
) {
  const cookieName = REFRESH_COOKIES[role];
  const response = await fetch(
    `${backendUrl}/api/auth/session/refresh?role=${role.toUpperCase()}`,
    {
      method: "POST",
      headers: { Cookie: `${cookieName}=${refreshToken}` },
      cache: "no-store",
    }
  );

  if (!response.ok) {
    return null;
  }

  const data = (await response.json()) as Partial<BackendTokens>;
  const cookie = readCookie(response, role);

  if (
    typeof data.accessToken !== "string" ||
    !data.accessToken ||
    data.role !== role.toUpperCase() ||
    !cookie
  ) {
    throw new Error("Invalid session refresh response from backend.");
  }

  return {
    accessToken: data.accessToken,
    expiresIn: data.expiresIn,
    refreshToken: cookie.value,
    refreshMaxAge: cookie.maxAge,
  };
}

type RefreshedSession = Awaited<
  ReturnType<typeof refreshBackendSession>
>;

const pendingRefreshes = new Map<
  string,
  Promise<RefreshedSession>
>();

async function refreshBackendSessionOnce(
  backendUrl: string,
  refreshToken: string,
  role: AuthRole
) {
  const tokenHash = createHash("sha256")
    .update(refreshToken)
    .digest("hex");
  const key = `${role}:${tokenHash}`;
  const pending = pendingRefreshes.get(key);

  if (pending) {
    return pending;
  }

  // Rotation invalidates the old token; concurrent requests must share one refresh.
  const refresh = refreshBackendSession(backendUrl, refreshToken, role);
  pendingRefreshes.set(key, refresh);

  try {
    return await refresh;
  } finally {
    if (pendingRefreshes.get(key) === refresh) {
      pendingRefreshes.delete(key);
    }
  }
}

export async function proxyAuthenticatedRequest(
  request: NextRequest,
  backendPath: string,
  role: AuthRole,
  unauthenticatedMessage: string,
  allowAnonymous = false
) {
  const backend = process.env.SPRING_BOOT_API_URL;
  if (!backend) {
    return NextResponse.json(
      { message: "Backend URL is not configured." },
      { status: 500 }
    );
  }

  const backendUrl = backend.replace(/\/+$/, "");
  const refreshToken = request.cookies.get(REFRESH_COOKIES[role])?.value;
  let accessToken = request.cookies.get(ACCESS_COOKIES[role])?.value;
  let refreshed:
    | Awaited<ReturnType<typeof refreshBackendSession>>
    | null = null;
  let refreshFailed = false;

  try {
    if (!accessToken && refreshToken) {
      refreshed = await refreshBackendSessionOnce(
        backendUrl,
        refreshToken,
        role
      );
      refreshFailed = !refreshed;
      accessToken = refreshed?.accessToken;
    }

    if (!accessToken && !allowAnonymous) {
      const response = NextResponse.json(
        { message: unauthenticatedMessage },
        { status: 401 }
      );
      if (refreshToken) {
        clearSessionCookies(response, role);
      }
      return response;
    }

    const url = new URL(backendPath, backendUrl);
    url.search = new URL(request.url).search;
    const method = request.method.toUpperCase();
    const headers = new Headers({
      Accept: "application/json",
    });

    if (accessToken) {
      headers.set("Authorization", `Bearer ${accessToken}`);
    }

    const contentType = request.headers.get("content-type");
    if (contentType) {
      headers.set("Content-Type", contentType);
    }

    const body =
      method === "GET" || method === "HEAD"
        ? undefined
        : await request.text();

    let backendResponse = await fetch(url, {
      method,
      headers,
      body,
      cache: "no-store",
    });

    if (backendResponse.status === 401 && refreshToken && !refreshed) {
      refreshed = await refreshBackendSessionOnce(
        backendUrl,
        refreshToken,
        role
      );
      refreshFailed = !refreshed;

      if (refreshed) {
        accessToken = refreshed.accessToken;
        headers.set("Authorization", `Bearer ${accessToken}`);
        backendResponse = await fetch(url, {
          method,
          headers,
          body,
          cache: "no-store",
        });
      }
    }

    const responseText = await backendResponse.text();
    const response = new NextResponse(responseText || null, {
      status: backendResponse.status,
      headers: {
        "Content-Type":
          backendResponse.headers.get("content-type") ??
          "application/json",
      },
    });

    if (refreshed) {
      attachSessionCookies(
        response,
        role,
        refreshed.accessToken,
        refreshed.expiresIn,
        refreshed.refreshToken,
        refreshed.refreshMaxAge
      );
    } else if (refreshFailed || (backendResponse.status === 401 && refreshToken)) {
      clearSessionCookies(response, role);
    }

    return response;
  } catch {
    return NextResponse.json(
      { message: "Unable to connect to Spring Boot backend." },
      { status: 502 }
    );
  }
}

export function getRefreshCookie(response: Response, role: AuthRole) {
  return readCookie(response, role);
}

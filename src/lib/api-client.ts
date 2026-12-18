export class ApiError extends Error {
  constructor(
    message: string,
    public status: number
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const tokenResponse = await fetch("/api/auth/token", {
    credentials: "include",
    cache: "no-store",
    signal: options.signal,
  });

  if (!tokenResponse.ok) {
    throw new ApiError(
      "Unable to authenticate your session.",
      tokenResponse.status
    );
  }

  const { token } = await tokenResponse.json();

  if (typeof token !== "string" || !token) {
    throw new ApiError("Invalid session token.", 401);
  }

  const headers = new Headers(options.headers);

  headers.set("Authorization", `Bearer ${token}`);

  const response = await fetch(path, {
    ...options,
    headers,
    credentials: "include",
    cache: "no-store",
  });

  if (!response.ok) {
    const data = await response.json().catch(() => null);

    throw new ApiError(
      data?.message || "Request failed.",
      response.status
    );
  }

  return response.json() as Promise<T>;
}
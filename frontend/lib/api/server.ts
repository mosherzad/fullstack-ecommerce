import "server-only";

import { ApiError } from "./api-error";

const BACKEND_URL = process.env.BACKEND_URL;

if (!BACKEND_URL) {
  throw new Error("BACKEND_URL is not defined");
}

type ApiFetchOptions = RequestInit & {
  cookies?: string;
};

type ApiFetchResult<T> = {
  data: T | null;
  response: Response;
};

export async function apiFetch<T>(
  endpoint: string,
  options: ApiFetchOptions = {},
): Promise<ApiFetchResult<T>> {
  const { cookies, headers, ...fetchOptions } = options;

  const requestHeaders = new Headers(headers);

  if (cookies) {
    requestHeaders.set("Cookie", cookies);
  }

  const response = await fetch(`${BACKEND_URL}${endpoint}`, {
    ...fetchOptions,
    headers: requestHeaders,
    cache: "no-store",
  });

  const text = await response.text();

  let data: T | null = null;

  if (text) {
    try {
      data = JSON.parse(text) as T;
    } catch {
      if (response.ok) {
        throw new Error("Backend returned an invalid JSON response");
      }
    }
  }

  if (!response.ok) {
    const errorData = data as { message?: string } | null;

    throw new ApiError(
      errorData?.message || "Something went wrong",
      response.status,
    );
  }

  return {
    data,
    response,
  };
}


import { getToken, clearToken } from "./session";

const BASE = process.env.NEXT_PUBLIC_API_URL;

export async function api<T>(
  path: string,
  body?: unknown,
  method?: "PATCH" | "DELETE",
): Promise<T> {
  if (!BASE) {
    throw new Error("NEXT_PUBLIC_API_URL is not configured");
  }

  const token = getToken();

  const normalizedPath = path.startsWith("/")
    ? path
    : `/${path}`;

  const url = `${BASE.replace(/\/+$/, "")}${normalizedPath}`;

  const res = await fetch(url, {
    method: method ?? (body !== undefined ? "POST" : "GET"),
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  const data = await res.json().catch(() => null);

  // Clear expired or invalid authentication
  if (res.status === 401 && token) {
    clearToken();
  }

  if (!res.ok) {
    const detail = data?.detail;

    throw new Error(
      typeof detail === "string"
        ? detail
        : Array.isArray(detail)
          ? detail
              .map(
                (d) =>
                  `${d.loc?.slice(1).join(".")}: ${d.msg}`,
              )
              .join(", ")
          : `Request failed with status ${res.status}`,
    );
  }

  return data as T;
}

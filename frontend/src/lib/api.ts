
import { getToken, clearToken } from "./session";
import { redirect } from "next/navigation";

const BASE = process.env.NEXT_PUBLIC_API_URL;

export async function api<T>(
  path: string,
  body?: unknown,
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
    method: body !== undefined ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  const data = await res.json().catch(() => null);

  if (
    res.status === 401 &&
    token &&
    !normalizedPath.startsWith("/auth")
  ) {
    clearToken();
    redirect("/login");
  }

  if (!res.ok) {
    console.error("API Error:", {
      url,
      path: normalizedPath,
      status: res.status,
      method: body !== undefined ? "POST" : "GET",
      data,
    });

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

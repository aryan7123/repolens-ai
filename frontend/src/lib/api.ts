import { getToken, clearToken } from "./session";
import { redirect } from "next/navigation";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

export async function api<T>(path: string, body?: unknown): Promise<T> {
  const token = getToken();

  const res = await fetch(`${BASE}${path}`, {
    method: body !== undefined ? "POST" : "GET",
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const data = await res.json().catch(() => null);

  if (res.status === 401 && token && !path.startsWith("/auth")) {
    clearToken();
    redirect("/login");
  }

  if (!res.ok) {
    const detail = data?.detail;
    throw new Error(
      typeof detail === "string"
        ? detail
        : Array.isArray(detail)
          ? detail
              .map((d) => `${d.loc?.slice(1).join(".")}: ${d.msg}`)
              .join(", ")
          : "Request failed",
    );
  }

  return data as T;
}

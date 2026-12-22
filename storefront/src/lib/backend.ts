export function getBackendBaseUrl(): string {
  return (process.env.BACKEND_API_URL || "http://localhost:3002").replace(/\/+$/, "");
}

export async function fetchBackend<T>(path: string, fallback: T): Promise<T> {
  try {
    const res = await fetch(`${getBackendBaseUrl()}${path}`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

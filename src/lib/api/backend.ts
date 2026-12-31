
const API_URL = process.env.SPRING_BOOT_API_URL;

function getApiUrl(): string {
  if (!API_URL) {
    throw new Error("SPRING_BOOT_API_URL is not configured.");
  }

  return API_URL.replace(/\/+$/, "");
}

export async function postToBackend(
  endpoint: string,
  body: unknown
): Promise<Response> {
  return fetch(`${getApiUrl()}${endpoint}`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
}

export async function putToBackend(
  endpoint: string,
  token: string,
  body: unknown
): Promise<Response> {
  return fetch(`${getApiUrl()}${endpoint}`, {
    method: "PUT",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(body),
    cache: "no-store",
  });
}

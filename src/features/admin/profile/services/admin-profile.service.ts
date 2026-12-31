import type { AdminProfile } from "../types/admin-profile.types";

export async function getAdminProfile(): Promise<AdminProfile> {
  const response = await fetch("/api/admin/me", {
    method: "GET",
    cache: "no-store",
  });

  const data = await response.json().catch(() => ({
    message: "Unable to read server response.",
  }));

  if (response.status === 401) {
    throw new Error("Admin login required.");
  }

  if (!response.ok) {
    throw new Error(
      data.message || "Unable to load admin profile."
    );
  }

  return data as AdminProfile;
}
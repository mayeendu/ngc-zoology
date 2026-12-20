import "server-only";
import { Me } from "@ngc/contracts";
import { cookies } from "next/headers";

/** The signed-in account, null when signed out, or "unavailable" when the API can't answer. */
export async function getMe(): Promise<Me | null | "unavailable"> {
  try {
    const res = await fetch(`${process.env.API_URL ?? "http://localhost:4000"}/api/v1/me`, {
      headers: { cookie: (await cookies()).toString() },
      cache: "no-store",
    });
    if (res.status === 401) return null;
    if (!res.ok) return "unavailable";
    return Me.parse(((await res.json()) as { data: unknown }).data);
  } catch {
    return "unavailable";
  }
}

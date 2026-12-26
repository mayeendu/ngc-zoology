import "server-only";
import { PageMeta } from "@ngc/contracts";
import { cookies } from "next/headers";
import { z } from "zod";

export type Loaded<T> =
  | { ok: true; data: T; nextCursor: string | null }
  | { ok: false; reason: "notFound" | "unavailable" };

const apiUrl = () => process.env.API_URL ?? "http://localhost:4000";

async function load<T>(path: string, schema: z.ZodType<T>, init: RequestInit): Promise<Loaded<T>> {
  try {
    const res = await fetch(`${apiUrl()}/api/v1${path}`, {
      ...init,
      signal: AbortSignal.timeout(8_000),
    });
    if (res.status === 404) return { ok: false, reason: "notFound" };
    if (!res.ok) return { ok: false, reason: "unavailable" };
    const body = z.object({ data: z.unknown(), meta: PageMeta.optional() }).parse(await res.json());
    return {
      ok: true,
      data: schema.parse(body.data),
      nextCursor: body.meta?.nextCursor ?? null,
    };
  } catch {
    return { ok: false, reason: "unavailable" };
  }
}

/** Reads public content. With `revalidate`, the page can stay pre-built and refresh in seconds. */
export function loadPublic<T>(path: string, schema: z.ZodType<T>, revalidate?: number) {
  return load(
    path,
    schema,
    revalidate === undefined ? { cache: "no-store" } : { next: { revalidate } },
  );
}

/** Reads content as the signed-in visitor. The API checks the permission. */
export async function loadPrivate<T>(path: string, schema: z.ZodType<T>) {
  return load(path, schema, {
    cache: "no-store",
    headers: { cookie: (await cookies()).toString() },
  });
}

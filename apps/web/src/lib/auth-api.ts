export type AuthErrorKey =
  "invalidCredentials" | "emailNotVerified" | "deactivated" | "tooMany" | "badLink" | "unavailable";

const byCode: Record<string, AuthErrorKey> = {
  INVALID_EMAIL_OR_PASSWORD: "invalidCredentials",
  INVALID_EMAIL: "invalidCredentials",
  EMAIL_NOT_VERIFIED: "emailNotVerified",
  ACCOUNT_DEACTIVATED: "deactivated",
  INVALID_TOKEN: "badLink",
};

/** Calls a sign-in endpoint. Returns null on success, or the key of the message to show. */
export async function authPost(path: string, body: object = {}): Promise<AuthErrorKey | null> {
  try {
    const res = await fetch(`/api/v1/auth${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (res.ok) return null;
    if (res.status === 429) return "tooMany";
    const error = (await res.json()) as { code?: string };
    return byCode[error.code ?? ""] ?? "unavailable";
  } catch {
    return "unavailable";
  }
}

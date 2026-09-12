import { cookies } from "next/headers";

const COOKIE = "rr_active_client";
const MAX_AGE = 60 * 60 * 24 * 365;

export async function getActiveClientId(): Promise<string | null> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE)?.value || null;
}

export async function setActiveClientId(clientId: string | null) {
  const cookieStore = await cookies();
  if (!clientId) {
    cookieStore.delete(COOKIE);
  } else {
    cookieStore.set(COOKIE, clientId, {
      httpOnly: false,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: MAX_AGE,
    });
  }
}

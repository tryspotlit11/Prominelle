"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { AuthActionState } from "@/components/auth/action-state";
import {
  buildAuthCallbackUrl,
} from "@/lib/supabase/config";
import { createClient as createServerSupabaseClient } from "@/lib/supabase/server";
import {
  claimPendingScanForUser,
  clearPendingScanCookie,
  getAuthNextParam,
  getAuthErrorRedirect,
  requireUser,
  syncProfileFromUser,
} from "@/lib/auth";
import { createAdminClient, hasServiceRole } from "@/lib/supabase/admin";
import { setActiveClientId } from "@/lib/active-client";
import { requestOrigin } from "@/lib/request-origin";
import { HEARD_FROM } from "@/lib/heard-from";

/* Come back to the address the person started on: the sign-in cookie lives there.
   tryspotlit.com still serves the app next to prominelle.com. Supabase only
   accepts addresses on its allow list. */
async function hereOrigin() {
  return requestOrigin(await headers());
}

function asText(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function errorState(message: string): AuthActionState {
  return { status: "error", message };
}

function successState(message: string): AuthActionState {
  return { status: "success", message };
}

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePassword(password: string) {
  return password.length >= 8;
}

function normalizeName(value: string) {
  return value.trim().replace(/\s+/g, " ");
}

function validateName(value: string) {
  return value.length >= 1 && value.length <= 80;
}

function readNext(formData: FormData, fallback = "/app") {
  return getAuthNextParam(asText(formData, "next"), fallback);
}

export async function signUpAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  /* One "Name" field (fewer boxes = faster sign-up). Split on the first
     space; a single-word name is fine and leaves the last name empty. The
     old firstName/lastName fields are still accepted. */
  const fullName = normalizeName(asText(formData, "name"));
  const [firstPart, ...rest] = fullName.split(" ");
  const firstName = fullName ? firstPart : normalizeName(asText(formData, "firstName"));
  const lastName = fullName ? rest.join(" ") : normalizeName(asText(formData, "lastName"));
  const email = asText(formData, "email").toLowerCase();
  const password = asText(formData, "password");
  const next = readNext(formData);
  /* only a listed answer is kept; anything else counts as not answered */
  const heardFrom = HEARD_FROM.find((x) => x === asText(formData, "heardFrom"));

  if (!validateName(firstName)) {
    return errorState("Enter your name.");
  }

  if (lastName && !validateName(lastName)) {
    return errorState("That name is too long. Use up to 80 characters.");
  }

  if (!isValidEmail(email)) {
    return errorState("Enter a valid email address.");
  }

  if (!validatePassword(password)) {
    return errorState("Use at least 8 characters for your password.");
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: {
        first_name: firstName,
        last_name: lastName,
        full_name: `${firstName} ${lastName}`.trim(),
        ...(heardFrom ? { heard_from: heardFrom } : {}),
      },
      emailRedirectTo: buildAuthCallbackUrl(next, await hereOrigin()),
    },
  });

  if (error) {
    return errorState(
      error.message.toLowerCase().includes("already registered")
        ? "You already have an account with this email. Sign in instead."
        : error.message,
    );
  }

  /* With email confirmation on, Supabase answers a sign-up for an email
     that already has an account with a user that has no identities and
     sends nothing (so emails can't be probed). Without this check the
     person would wait on "Check your inbox" for an email that never comes. */
  if (data.user && data.user.identities?.length === 0) {
    return errorState("You already have an account with this email. Sign in instead.");
  }

  if (data.user && data.session) {
    await syncProfileFromUser(data.user);
    await claimPendingScanForUser(data.user.id);
    redirect(next);
  }

  redirect(
    `/auth/verify-email?email=${encodeURIComponent(email)}&next=${encodeURIComponent(next)}`,
  );
}

export async function signInAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = asText(formData, "email").toLowerCase();
  const password = asText(formData, "password");
  const next = readNext(formData);

  if (!isValidEmail(email)) {
    return errorState("Enter the same email you used for your account.");
  }

  if (!password) {
    return errorState("Enter your password.");
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) {
    /* signed up but never clicked the confirmation link: send them to the
       page that can resend it, keeping where they were headed */
    if (error.message.toLowerCase().includes("email not confirmed")) {
      redirect(
        `/auth/verify-email?email=${encodeURIComponent(email)}&next=${encodeURIComponent(next)}`,
      );
    }
    const isCredentials = error.message.toLowerCase().includes("invalid login credentials");
    return errorState(
      isCredentials
        ? "Incorrect email or password. If you signed up with Google, use that option above. Otherwise click 'Forgot password?' to set one."
        : error.message,
    );
  }

  if (data.user) {
    await syncProfileFromUser(data.user);
    await claimPendingScanForUser(data.user.id);
  }

  redirect(next);
}

export async function signInWithGoogleAction(formData: FormData) {
  const supabase = await createServerSupabaseClient();
  const next = getAuthNextParam(asText(formData, "next"), "/app");

  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: buildAuthCallbackUrl(next, await hereOrigin()),
    },
  });

  if (error || !data.url) {
    redirect("/auth/error?message=Google%20sign-in%20could%20not%20start.");
  }

  try {
    const response = await fetch(data.url, {
      method: "GET",
      redirect: "manual",
      headers: {
        accept: "text/html,application/json",
      },
    });

    if (response.status >= 400) {
      const body = await response.text();
      const message = body.includes("Unsupported provider")
        ? "Google sign-in is not enabled in Supabase yet. Enable the Google provider for this project, then try again."
        : "Google sign-in could not be started right now.";
      redirect(getAuthErrorRedirect(message));
    }

    const location = response.headers.get("location");
    if (location) {
      redirect(location);
    }
  } catch {
    // If the preflight check fails, fall back to the Supabase URL below.
  }

  redirect(data.url);
}

/* ── OTP verification ────────────────────────────────────────────────────
   Called after the user enters the 6-digit code from their email.
   The Supabase email template must include {{ .Token }} for the code to
   appear — update it in: Authentication → Email Templates → Confirm signup. */
export async function verifyOtpAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = asText(formData, "email").toLowerCase();
  const token = asText(formData, "token");
  const next = readNext(formData);

  if (!isValidEmail(email)) {
    return errorState("Email address is invalid.");
  }

  if (!/^\d{6}$/.test(token)) {
    return errorState("Enter the 6-digit code from your email.");
  }

  const supabase = await createServerSupabaseClient();
  const { data, error } = await supabase.auth.verifyOtp({
    email,
    token,
    type: "signup",
  });

  if (error) {
    return errorState(
      error.message.toLowerCase().includes("token")
        ? "That code is wrong or has expired. Request a new one below."
        : error.message,
    );
  }

  if (data.user) {
    await syncProfileFromUser(data.user);
    await claimPendingScanForUser(data.user.id);
  }

  redirect(next);
}

export async function resendVerificationAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = asText(formData, "email").toLowerCase();
  const next = readNext(formData);

  if (!isValidEmail(email)) {
    return errorState("Enter the email address you signed up with.");
  }

  const supabase = await createServerSupabaseClient();
  /* emailRedirectTo intentionally omitted — OTP entry is the primary path.
     The Supabase email template should show {{ .Token }}, not a link. */
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: {
      emailRedirectTo: buildAuthCallbackUrl(next, await hereOrigin()),
    },
  });

  if (error) {
    return errorState(error.message);
  }

  return successState("A fresh verification link is on the way. Check your inbox.");
}

export async function forgotPasswordAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const email = asText(formData, "email").toLowerCase();
  const next = readNext(formData);

  if (!isValidEmail(email)) {
    return errorState("Enter a valid email address.");
  }

  const supabase = await createServerSupabaseClient();
  const { error } = await supabase.auth.resetPasswordForEmail(email, {
    redirectTo: buildAuthCallbackUrl(
      `/auth/update-password?next=${encodeURIComponent(next)}`,
      await hereOrigin(),
    ),
  });

  if (error) {
    return errorState(error.message);
  }

  /* Supabase doesn't say whether the email has an account (so accounts
     can't be probed); the message mustn't promise more than that. */
  return successState(
    "If this email has an account, a reset link is on its way. Open it in this browser.",
  );
}

async function updatePassword(password: string, confirmPassword: string) {
  if (!validatePassword(password)) {
    return errorState("Use at least 8 characters for your new password.");
  }

  if (password !== confirmPassword) {
    return errorState("Passwords do not match.");
  }

  const supabase = await createServerSupabaseClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return errorState("This link is no longer active. Request a new reset email.");
  }

  const { error } = await supabase.auth.updateUser({
    password,
  });

  if (error) {
    return errorState(error.message);
  }

  return null;
}

export async function updatePasswordAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const password = asText(formData, "password");
  const confirmPassword = asText(formData, "confirmPassword");
  const next = readNext(formData);

  const error = await updatePassword(password, confirmPassword);
  if (error) return error;

  /* the recovery link already signed them in — carry on to wherever they
     were going (their scan, or the dashboard) */
  redirect(next);
}

export async function changePasswordAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const password = asText(formData, "password");
  const confirmPassword = asText(formData, "confirmPassword");

  const error = await updatePassword(password, confirmPassword);
  if (error) return error;

  return successState("Password updated.");
}

export async function signOutAction() {
  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  await clearPendingScanCookie();
  /* the remembered brand belongs to this account only */
  await setActiveClientId(null);
  redirect("/");
}

export async function deleteAccountAction(
  _prevState: AuthActionState,
  formData: FormData,
): Promise<AuthActionState> {
  const confirmation = asText(formData, "confirmation");

  if (confirmation !== "DELETE") {
    return errorState('Type "DELETE" to confirm account removal.');
  }

  if (!hasServiceRole()) {
    return errorState("SUPABASE_SERVICE_ROLE_KEY is required to delete accounts.");
  }

  const user = await requireUser("/app/settings/security");
  const admin = createAdminClient();
  const { error } = await admin.auth.admin.deleteUser(user.id);

  if (error) {
    return errorState(error.message);
  }

  const supabase = await createServerSupabaseClient();
  await supabase.auth.signOut();
  await clearPendingScanCookie();

  redirect("/auth/sign-in?deleted=1");
}

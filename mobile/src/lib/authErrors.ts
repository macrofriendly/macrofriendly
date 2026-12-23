import { AuthApiError, AuthRetryableFetchError, isAuthError, isAuthRetryableFetchError } from "@supabase/supabase-js";
import type { ParseKeys } from "i18next";

// Supabase error messages are English and may change, so translate by code only.
const messages = new Map<string, ParseKeys>([
  ["invalid_credentials", "auth.invalidCredentials"],
  ["email_not_confirmed", "auth.emailNotConfirmed"],
  ["user_already_exists", "auth.accountExists"],
  ["email_exists", "auth.accountExists"],
  ["weak_password", "auth.weakPassword"],
  ["validation_failed", "auth.invalidInput"],
  ["email_address_invalid", "auth.emailNotAccepted"],
  ["email_address_not_authorized", "auth.emailNotAccepted"],
  ["over_email_send_rate_limit", "auth.tooManyEmails"],
  ["over_request_rate_limit", "auth.tooManyRequests"],
]);

export function authErrorKey(error: unknown, fallback: ParseKeys): ParseKeys {
  if (!isAuthError(error)) return fallback;
  // Status 0 means the request never got an answer. 5xx errors share the class but not the cause.
  if (isAuthRetryableFetchError(error) && error.status === 0) return "auth.connectionError";
  return messages.get(error.code ?? "") ?? fallback;
}

// Self-check of the mapping (fails at startup in development).
if (__DEV__) {
  const fallback = "auth.genericError";
  const checks: [string, unknown, ParseKeys][] = [
    ["known code", new AuthApiError("", 400, "invalid_credentials"), "auth.invalidCredentials"],
    ["unknown code", new AuthApiError("", 400, "something_new"), fallback],
    ["no network", new AuthRetryableFetchError("", 0), "auth.connectionError"],
    ["server down", new AuthRetryableFetchError("", 503), fallback],
    ["plain error", new Error("invalid_credentials"), fallback],
  ];
  for (const [label, error, expected] of checks) {
    if (authErrorKey(error, fallback) !== expected) throw new Error(`authErrors self-check failed: ${label}`);
  }
}

import { supabase } from "./supabase";

// Throws unless the account is confirmed gone; only then is the local session closed.
export async function deleteAccount(): Promise<void> {
  const { error } = await supabase.functions.invoke("delete-account", { timeout: 30_000 });
  if (error) {
    // The account may already be gone (e.g. the first response was lost): the function answers 500 then, so ask Auth.
    const { error: userError } = await supabase.auth.getUser();
    if (userError?.code !== "user_not_found") throw error;
  }
  // "local" removes the session before calling the server, so it works offline and for a deleted user.
  await supabase.auth.signOut({ scope: "local" });
}

import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

// Replaces Expo Router's English "Unmatched Route" page.
export default function NotFoundScreen() {
  // A redirect to a protected route does nothing, so the target depends on the session.
  const [href, setHref] = useState<"/" | "/sign-in">();
  useEffect(() => {
    void supabase.auth.getSession().then(({ data }) => setHref(data.session ? "/" : "/sign-in"));
  }, []);

  return href ? <Redirect href={href} /> : null;
}

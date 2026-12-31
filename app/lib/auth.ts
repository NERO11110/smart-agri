import { supabase } from "./supabase";

export async function ensureUserAndProfile() {
  let { data: { session } } = await supabase.auth.getSession();

  if (!session) {
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error || !data.session) return null;
    session = data.session;
  }

  let { data: profile } = await supabase
    .from("profiles")
    .select("coin")
    .eq("id", session.user.id)
    .maybeSingle();

  if (!profile) {
    const { data: newProfile } = await supabase
      .from("profiles")
      .insert({ id: session.user.id, coin: 1000 })
      .select("coin")
      .single();

    profile = newProfile;
  }

  return {
    userId: session.user.id,
    coin: profile?.coin ?? 0,
  };
}
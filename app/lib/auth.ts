import { supabase } from "./supabase";

export async function ensureUserAndProfile() {
  let { data: { session }, error: sessionError } = await supabase.auth.getSession();

  if (sessionError) {
    alert("セッション取得エラー: " + sessionError.message);
    return null;
  }

  if (!session) {
    const { data, error } = await supabase.auth.signInAnonymously();
    if (error || !data.session) {
      alert("匿名ログインエラー: " + (error?.message ?? "sessionがnullです"));
      return null;
    }
    session = data.session;
  }

  let { data: profile, error: selectError } = await supabase
    .from("profiles")
    .select("coin")
    .eq("id", session.user.id)
    .maybeSingle();

  if (selectError) {
    alert("profiles取得エラー: " + selectError.message);
    return null;
  }

  if (!profile) {
    const { data: newProfile, error: insertError } = await supabase
      .from("profiles")
      .insert({ id: session.user.id, coin: 1000 })
      .select("coin")
      .single();

    if (insertError) {
      alert("profiles作成エラー: " + insertError.message);
      return null;
    }
    profile = newProfile;
  }

  return {
    userId: session.user.id,
    coin: profile?.coin ?? 0,
  };
}
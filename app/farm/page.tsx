"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";

type FarmSlot = {
  id: string;
  crop_name: string;
  stage: number; // 0: 種, 1: 芽, 2: 成長中, 3: 収穫可能
  reward_coin: number;
};

export default function FarmPage() {
  const [slots, setSlots] = useState<FarmSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadFarm = async () => {
    setLoading(true);
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return setLoading(false);

    const { data } = await supabase
      .from("farm_slots")
      .select("*")
      .eq("user_id", session.user.id)
      .order("created_at", { ascending: true });

    if (data) setSlots(data);
    setLoading(false);
  };

  useEffect(() => {
    loadFarm();
  }, []);

  const handleWater = async (slot: FarmSlot) => {
    const nextStage = Math.min(slot.stage + 1, 3);
    const { error } = await supabase
      .from("farm_slots")
      .update({ stage: nextStage })
      .eq("id", slot.id);

    if (!error) {
      setMessage(`「${slot.crop_name}」に水やりをしました！`);
      loadFarm();
    }
  };

  const handleHarvest = async (slot: FarmSlot) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    // 1. 現在のコインを取得
    const { data: profile } = await supabase
      .from("profiles")
      .select("coin")
      .eq("id", session.user.id)
      .single();

    if (!profile) return;

    // 2. コイン加算
    await supabase
      .from("profiles")
      .update({ coin: profile.coin + slot.reward_coin })
      .eq("id", session.user.id);

    // 3. 収穫したスロットを削除
    await supabase.from("farm_slots").delete().eq("id", slot.id);

    setMessage(`「${slot.crop_name}」を収穫し、${slot.reward_coin} yen 獲得しました！`);
    loadFarm();
  };

  const stageLabel = (stage: number) => {
    if (stage === 0) return "🌰 種";
    if (stage === 1) return "🌱 芽が出た";
    if (stage === 2) return "🌿 ぐんぐん成長中";
    return "🍅 収穫できます！";
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex justify-center">
      <div className="w-full max-w-[420px] px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="text-sm font-bold text-slate-600 hover:text-slate-900">
            ← ホーム
          </Link>
          <h1 className="text-2xl font-black">🌾 ファーム</h1>
          <div className="w-12" />
        </div>

        {message && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold text-center">
            {message}
          </div>
        )}

        {loading ? (
          <p className="text-center text-slate-500">読み込み中...</p>
        ) : slots.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-[18px] p-6 text-center shadow-sm">
            <p className="text-slate-600 font-bold mb-4">まだ植えている作物がありません</p>
            <Link
              href="/inv"
              className="inline-block px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition"
            >
              もちものから植える
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {slots.map((slot) => (
              <div
                key={slot.id}
                className="bg-white border border-slate-200 rounded-[18px] p-4 shadow-sm flex items-center justify-between"
              >
                <div>
                  <div className="font-extrabold text-lg">{slot.crop_name}</div>
                  <div className="text-sm text-slate-600 font-semibold">{stageLabel(slot.stage)}</div>
                </div>
                {slot.stage < 3 ? (
                  <button
                    onClick={() => handleWater(slot)}
                    className="px-4 py-2 rounded-xl bg-sky-500 text-white font-bold text-sm hover:bg-sky-600 transition"
                  >
                    💧 水やり
                  </button>
                ) : (
                  <button
                    onClick={() => handleHarvest(slot)}
                    className="px-4 py-2 rounded-xl bg-amber-500 text-white font-bold text-sm hover:bg-amber-600 transition"
                  >
                    ✨ 収穫 (+{slot.reward_coin})
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
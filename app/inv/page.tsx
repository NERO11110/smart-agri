"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import { ensureUserAndProfile } from "../lib/auth";

type InventoryItem = {
  id: string;
  item_name: string;
  reward_coin: number;
};

export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadInventory = async (uid: string) => {
    setLoading(true);
    const { data } = await supabase
      .from("inventory")
      .select("*")
      .eq("user_id", uid)
      .order("created_at", { ascending: true });

    if (data) setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    const init = async () => {
      const user = await ensureUserAndProfile();
      if (user) {
        setUserId(user.userId);
        await loadInventory(user.userId);
      } else {
        setLoading(false);
      }
    };
    init();
  }, []);

  const handlePlant = async (item: InventoryItem) => {
    if (!userId) return;

    const { error: insertErr } = await supabase.from("farm_slots").insert({
      user_id: userId,
      crop_name: item.item_name.replace("の種", ""),
      stage: 0,
      reward_coin: item.reward_coin,
    });

    if (insertErr) return;

    await supabase.from("inventory").delete().eq("id", item.id);

    setMessage(`「${item.item_name}」をファームに植えました！`);
    loadInventory(userId);
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex justify-center">
      <div className="w-full max-w-[420px] px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="text-sm font-bold text-slate-600 hover:text-slate-900">
            ← ホーム
          </Link>
          <h1 className="text-2xl font-black">🎒 もちもの</h1>
          <div className="w-12" />
        </div>

        {message && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold text-center">
            {message}
          </div>
        )}

        {loading ? (
          <p className="text-center text-slate-500">読み込み中...</p>
        ) : items.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-[18px] p-6 text-center shadow-sm">
            <p className="text-slate-600 font-bold mb-4">もちものがありません</p>
            <Link
              href="/shop"
              className="inline-block px-5 py-2.5 rounded-xl bg-emerald-600 text-white font-bold hover:bg-emerald-700 transition"
            >
              ショップへ行く
            </Link>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {items.map((item) => (
              <div
                key={item.id}
                className="bg-white border border-slate-200 rounded-[18px] p-4 shadow-sm flex items-center justify-between"
              >
                <div className="font-extrabold text-lg">{item.item_name}</div>
                <button
                  onClick={() => handlePlant(item)}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 transition"
                >
                  🌱 植える
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
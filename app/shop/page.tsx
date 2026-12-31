"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";
import { ensureUserAndProfile } from "../lib/auth";

const SHOP_ITEMS = [
  { id: "tomato", name: "トマトの種", price: 100, reward: 220, emoji: "🍅" },
  { id: "strawberry", name: "イチゴの種", price: 250, reward: 550, emoji: "🍓" },
  { id: "melon", name: "メロンの種", price: 500, reward: 1200, emoji: "🍈" },
];

export default function ShopPage() {
  const [coin, setCoin] = useState<number>(0);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  useEffect(() => {
    const init = async () => {
      const user = await ensureUserAndProfile();
      if (user) {
        setUserId(user.userId);
        setCoin(user.coin);
      }
      setLoading(false);
    };
    init();
  }, []);

  const handleBuy = async (item: typeof SHOP_ITEMS[number]) => {
    if (!userId) {
      setMessage("ユーザー情報の取得に失敗しました。再読み込みしてください。");
      return;
    }
    if (coin < item.price) {
      setMessage("コインが足りません！チャージしてください。");
      return;
    }

    const { error: updateErr } = await supabase
      .from("profiles")
      .update({ coin: coin - item.price })
      .eq("id", userId);

    if (updateErr) {
      setMessage("購入処理に失敗しました（コイン更新エラー）");
      return;
    }

    const { error: insertErr } = await supabase.from("inventory").insert({
      user_id: userId,
      item_name: item.name,
      reward_coin: item.reward,
    });

    if (insertErr) {
      setMessage("もちものへの追加に失敗しました");
      return;
    }

    setCoin(coin - item.price);
    setMessage(`「${item.name}」を購入しました！もちものから植えられます。`);
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex justify-center">
      <div className="w-full max-w-[420px] px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="text-sm font-bold text-slate-600 hover:text-slate-900">
            ← ホーム
          </Link>
          <h1 className="text-2xl font-black">🛒 ショップ</h1>
          <div className="w-12" />
        </div>

        <div className="bg-white border border-slate-200 rounded-[18px] px-6 py-4 shadow-sm mb-5 flex justify-between items-center">
          <span className="font-bold text-slate-800">所持コイン</span>
          <span className="text-xl font-black">
            {loading ? "..." : `${coin.toLocaleString()} `}
            <span className="text-sm font-semibold text-slate-600">yen</span>
          </span>
        </div>

        {message && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold text-center">
            {message}
          </div>
        )}

        <div className="flex flex-col gap-3">
          {SHOP_ITEMS.map((item) => (
            <div
              key={item.id}
              className="bg-white border border-slate-200 rounded-[18px] p-4 shadow-sm flex items-center justify-between"
            >
              <div>
                <div className="font-extrabold text-lg">
                  {item.emoji} {item.name}
                </div>
                <div className="text-xs text-slate-500 font-semibold">
                  収穫時: {item.reward} yen
                </div>
              </div>
              <button
                onClick={() => handleBuy(item)}
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 transition"
              >
                {item.price} yen で買う
              </button>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
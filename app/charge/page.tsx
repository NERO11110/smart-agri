"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "../lib/supabase";

const CHARGE_OPTIONS = [500, 1000, 3000, 5000];

export default function ChargePage() {
  const [coin, setCoin] = useState<number>(0);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const loadCoin = async () => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return setLoading(false);

    const { data: profile } = await supabase
      .from("profiles")
      .select("coin")
      .eq("id", session.user.id)
      .single();

    if (profile) setCoin(profile.coin);
    setLoading(false);
  };

  useEffect(() => {
    loadCoin();
  }, []);

  const handleCharge = async (amount: number) => {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) return;

    const newCoin = coin + amount;
    const { error } = await supabase
      .from("profiles")
      .update({ coin: newCoin })
      .eq("id", session.user.id);

    if (!error) {
      setCoin(newCoin);
      setMessage(`${amount.toLocaleString()} yen チャージしました！`);
    }
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex justify-center">
      <div className="w-full max-w-[420px] px-4 py-8">
        <div className="flex items-center justify-between mb-6">
          <Link href="/" className="text-sm font-bold text-slate-600 hover:text-slate-900">
            ← ホーム
          </Link>
          <h1 className="text-2xl font-black">💳 チャージ</h1>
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

        <div className="grid grid-cols-2 gap-3">
          {CHARGE_OPTIONS.map((amount) => (
            <button
              key={amount}
              onClick={() => handleCharge(amount)}
              className="h-[72px] bg-white border border-slate-200 rounded-[18px] shadow-sm font-black text-lg hover:border-emerald-500 hover:bg-emerald-50 transition"
            >
              +{amount.toLocaleString()} yen
            </button>
          ))}
        </div>
      </div>
    </main>
  );
}
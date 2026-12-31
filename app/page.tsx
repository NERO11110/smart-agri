"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { supabase } from "./lib/supabase"; 

export default function Home() {
  const [coin, setCoin] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initUser = async () => {
      // 1. すでにログイン済みか確認。まだなら匿名ログイン（ゲスト）
      let { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        const { data } = await supabase.auth.signInAnonymously();
        session = data.session;
      }

      if (session?.user) {
        // 2. Supabaseのprofilesテーブルから自分のコインを取得
        const { data: profile } = await supabase
          .from("profiles")
          .select("coin")
          .eq("id", session.user.id)
          .single();

        if (profile) {
          setCoin(profile.coin);
        }
      }
      setLoading(false);
    };

    initUser();
  }, []);

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex justify-center">
      <div className="w-full max-w-[420px] px-4 py-8">
        <h1 className="text-center text-3xl font-black mb-6 tracking-tight">
          🌱 スマートアグリ
        </h1>

        {/* 所持コインカード */}
        <div className="bg-white border border-slate-200 rounded-[18px] px-6 py-4 shadow-sm mb-6 flex justify-between items-center">
          <span className="font-bold text-slate-800 text-[1.05rem]">所持コイン</span>
          <span className="text-xl font-black text-slate-900">
            {loading ? "..." : `${(coin ?? 1000).toLocaleString()} `}
            <span className="text-sm font-semibold text-slate-600">yen</span>
          </span>
        </div>

        {/* 1x4 横長カードボタン */}
        <div className="flex flex-col gap-3">
          <Link
            href="/farm"
            className="w-full h-[68px] bg-white border border-slate-200 rounded-[18px] shadow-sm flex items-center justify-center text-lg font-extrabold hover:border-emerald-500 hover:bg-emerald-50 transition"
          >
            🌾 ファーム
          </Link>
          <Link
            href="/shop"
            className="w-full h-[68px] bg-white border border-slate-200 rounded-[18px] shadow-sm flex items-center justify-center text-lg font-extrabold hover:border-emerald-500 hover:bg-emerald-50 transition"
          >
            🛒 ショップ
          </Link>
          <Link
            href="/inv"
            className="w-full h-[68px] bg-white border border-slate-200 rounded-[18px] shadow-sm flex items-center justify-center text-lg font-extrabold hover:border-emerald-500 hover:bg-emerald-50 transition"
          >
            🎒 もちもの
          </Link>
          <Link
            href="/charge"
            className="w-full h-[68px] bg-white border border-slate-200 rounded-[18px] shadow-sm flex items-center justify-center text-lg font-extrabold hover:border-emerald-500 hover:bg-emerald-50 transition"
          >
            💳 チャージ
          </Link>
        </div>
      </div>
    </main>
  );
}
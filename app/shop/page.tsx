"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { loadState, saveState, type SmartAgriState } from "../lib/state";
import { CROPS, CROP_NAMES, type CropName } from "../lib/crops";

export default function ShopPage() {
  const [state, setState] = useState<SmartAgriState | null>(null);
  const [justBought, setJustBought] = useState<CropName | null>(null);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    loadState().then((s) => {
      if (s) setState(s);
    });
  }, []);

  if (!state) {
    return (
      <main className="min-h-screen bg-[#F8FAFC] flex justify-center items-center text-slate-500 font-bold">
        読み込み中...
      </main>
    );
  }

  const handleBuy = async (name: CropName) => {
    const info = CROPS[name];
    if (state.coin < info.seed_price) {
      setMsg("残高不足です！チャージしてください。");
      return;
    }
    const seedKey = info.seedKey;
    const next = {
      ...state,
      coin: state.coin - info.seed_price,
      [seedKey]: state[seedKey] + 1,
    };
    setState(next);
    setJustBought(name);
    setMsg("");
    await saveState(state.user_id, {
      coin: next.coin,
      [seedKey]: next[seedKey],
    });
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex justify-center">
      <div className="w-full max-w-[420px] px-4 py-5">
        <div className="grid grid-cols-2 gap-2 mb-3">
          <Link
            href="/"
            className="py-2 text-center bg-white border border-[#E2E8F0] rounded-xl font-bold text-sm"
          >
            ← ホームへ
          </Link>
          <Link
            href="/farm"
            className="py-2 text-center bg-white border border-[#E2E8F0] rounded-xl font-bold text-sm"
          >
            🌾 ファームへ行く
          </Link>
        </div>

        <h1 className="text-xl font-black mb-2">🛒 ショップ</h1>

        <div className="flex justify-between items-center mb-3">
          <span className="font-bold">💰 残高: {state.coin.toLocaleString()} Coins</span>
          <Link
            href="/charge"
            className="px-4 py-1.5 bg-white border border-[#E2E8F0] rounded-xl font-bold text-sm"
          >
            💳 チャージ
          </Link>
        </div>

        {justBought && (
          <div className="mb-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold">
            <div className="mb-2">✅ {justBought}の種を購入しました！</div>
            <Link
              href="/farm"
              className="block w-full py-2 text-center rounded-xl bg-[#10B981] text-white font-bold"
            >
              🌾 そのままファームで種を植える →
            </Link>
          </div>
        )}

        {msg && (
          <div className="mb-3 p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm font-bold">
            {msg}
          </div>
        )}

        <hr className="border-slate-200 mb-2" />
        <p className="text-xs text-slate-500 mb-3">
          ※ 市場一般価格より約10%引きの特別価格です。
        </p>

        <div className="flex flex-col gap-3">
          {CROP_NAMES.map((name) => {
            const info = CROPS[name];
            const owned = state[info.seedKey];
            return (
              <div
                key={name}
                className="bg-white border border-[#E2E8F0] rounded-[16px] p-4 shadow-sm flex items-center justify-between gap-3"
              >
                <div>
                  <div className="font-bold text-sm">
                    {info.icon} {name} の種（所持: {owned}個）
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">{info.desc}</div>
                  <div className="mt-1">
                    <span className="font-bold text-[#10B981] text-sm">
                      {info.seed_price} Coins
                    </span>{" "}
                    <span className="text-xs text-slate-400 line-through">
                      {info.market_price} Coins
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => handleBuy(name)}
                  className="shrink-0 px-3.5 py-2.5 rounded-xl bg-[#10B981] text-white font-bold text-sm"
                >
                  購入する
                </button>
              </div>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2 mt-4">
          <Link
            href="/"
            className="py-3 text-center bg-white border border-[#E2E8F0] rounded-xl font-bold text-sm"
          >
            🏠 ホームへ戻る
          </Link>
          <Link
            href="/farm"
            className="py-3 text-center bg-white border border-[#E2E8F0] rounded-xl font-bold text-sm"
          >
            🌾 ファームへ行く
          </Link>
        </div>
      </div>
    </main>
  );
}
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { loadState, saveState, type SmartAgriState } from "../lib/state";

const CHARGE_AMOUNTS = [500, 1000, 2000, 3000, 5000, 10000];
const PAY_METHODS = [
  "クレジットカード",
  "Apple Pay / Google Pay",
  "銀行振込・コンビニ決済",
];

export default function ChargePage() {
  const [state, setState] = useState<SmartAgriState | null>(null);
  const [amount, setAmount] = useState(1000);
  const [payMethod, setPayMethod] = useState(PAY_METHODS[0]);
  const [confirmOpen, setConfirmOpen] = useState(false);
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

  const handleConfirmCharge = async () => {
    const nextCoin = state.coin + amount;
    const next = { ...state, coin: nextCoin };
    setState(next);
    setConfirmOpen(false);
    await saveState(state.user_id, { coin: nextCoin });
    setMsg(`¥${amount.toLocaleString()} のチャージが完了しました！`);
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex justify-center">
      <div className="w-full max-w-[420px] px-4 py-5">
        <Link
          href="/"
          className="inline-block mb-3 px-4 py-2 bg-white border border-[#E2E8F0] rounded-xl font-bold text-sm"
        >
          ← ホームに戻る
        </Link>

        <div className="bg-white border border-[#E2E8F0] rounded-[18px] px-5 py-4 shadow-sm mb-4">
          <h1 className="text-[1.15rem] font-black">
            💰 現在の所持コイン: {state.coin.toLocaleString()} yen
          </h1>
          <p className="mt-1.5 text-xs text-slate-500">
            ※ チャージしたコインは、スマートコンテナでの栽培に必要な種（苗）の購入等に使用します。
          </p>
        </div>

        {msg && (
          <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold text-center">
            {msg}
          </div>
        )}

        <h2 className="font-black mb-2">1. チャージ金額の選択</h2>
        <div className="grid grid-cols-3 gap-2 mb-5">
          {CHARGE_AMOUNTS.map((a) => (
            <button
              key={a}
              onClick={() => setAmount(a)}
              className={`py-2.5 rounded-xl font-bold text-sm border transition ${
                amount === a
                  ? "bg-emerald-50 border-[#10B981] text-[#065F46]"
                  : "bg-white border-[#E2E8F0]"
              }`}
            >
              {a.toLocaleString()} 円
            </button>
          ))}
        </div>

        <h2 className="font-black mb-2">2. 入金方法の選択</h2>
        <div className="flex flex-col gap-2 mb-4">
          {PAY_METHODS.map((m) => (
            <button
              key={m}
              onClick={() => setPayMethod(m)}
              className={`py-2.5 px-3 text-left rounded-xl font-bold text-sm border transition ${
                payMethod === m
                  ? "bg-emerald-50 border-[#10B981] text-[#065F46]"
                  : "bg-white border-[#E2E8F0]"
              }`}
            >
              {payMethod === m ? "● " : "○ "}
              {m}
            </button>
          ))}
        </div>

        {payMethod === "クレジットカード" && (
          <div className="grid grid-cols-2 gap-2 mb-4">
            <input
              disabled
              value="•••• •••• •••• 1234"
              className="p-2.5 rounded-xl border border-slate-300 bg-slate-100 text-xs text-slate-600"
            />
            <input
              disabled
              value="12/28  123"
              className="p-2.5 rounded-xl border border-slate-300 bg-slate-100 text-xs text-slate-600"
            />
          </div>
        )}

        <button
          onClick={() => setConfirmOpen(true)}
          className="w-full py-3 rounded-xl bg-[#10B981] text-white font-bold"
        >
          ¥{amount.toLocaleString()} をチャージする
        </button>

        <Link
          href="/"
          className="mt-4 block w-full py-3 text-center bg-white border border-[#E2E8F0] rounded-xl font-bold text-sm"
        >
          🏠 ホームへ戻る
        </Link>
      </div>

      {confirmOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="w-full max-w-[360px] bg-white rounded-[18px] p-5 shadow-xl">
            <h2 className="text-lg font-black mb-2">💳 決済の最終確認</h2>
            <p className="text-sm text-slate-700 mb-2">
              以下の内容でチャージ処理を実行します。
            </p>
            <ul className="text-sm text-slate-800 space-y-1 mb-4">
              <li>
                ・<b>チャージ金額</b>: <b>¥{amount.toLocaleString()}</b>
              </li>
              <li>
                ・<b>お支払い方法</b>: <b>{payMethod}</b>
              </li>
            </ul>
            <p className="text-sm mb-4">よろしいですか？</p>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={handleConfirmCharge}
                className="py-2.5 rounded-xl bg-[#10B981] text-white font-bold text-sm"
              >
                はい（決済確定）
              </button>
              <button
                onClick={() => setConfirmOpen(false)}
                className="py-2.5 rounded-xl bg-white border border-slate-300 font-bold text-sm"
              >
                キャンセル
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
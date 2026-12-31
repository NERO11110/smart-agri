"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { loadState, saveState, type SmartAgriState } from "../lib/state";
import type { CropName } from "../lib/crops";

export default function InventoryPage() {
  const [state, setState] = useState<SmartAgriState | null>(null);
  const [toast, setToast] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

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

  const handleIssueTicket = async (name: CropName, icon: string) => {
    const newHarvested = [...state.harvested_crops_json];
    const idx = newHarvested.findIndex((item) => item.name === name);
    if (idx === -1) return;
    newHarvested.splice(idx, 1);

    const p1 = Math.floor(100 + Math.random() * 900);
    const p2 = Math.floor(100 + Math.random() * 900);
    const expDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const mm = String(expDate.getMonth() + 1).padStart(2, "0");
    const dd = String(expDate.getDate()).padStart(2, "0");
    const hh = String(expDate.getHours()).padStart(2, "0");
    const min = String(expDate.getMinutes()).padStart(2, "0");

    const ticket = {
      name,
      icon,
      code: `${p1}-${p2}`,
      expires: `${mm}/${dd} ${hh}:${min}`,
    };

    const next = {
      ...state,
      harvested_crops_json: newHarvested,
      pickup_ticket_json: ticket,
    };
    setState(next);
    await saveState(state.user_id, {
      harvested_crops_json: newHarvested,
      pickup_ticket_json: ticket,
    });
    showToast(`🔑 ${name}の現地入場パスワードを発行しました！`);
  };

  const handleCompletePickup = async () => {
    const next = { ...state, pickup_ticket_json: null };
    setState(next);
    await saveState(state.user_id, { pickup_ticket_json: null });
    showToast("🎉 野菜の受け取りが完了しました！ありがとうございました。");
  };

  const summary = state.harvested_crops_json.reduce<
    Record<string, { name: CropName; icon: string; count: number }>
  >((acc, item) => {
    if (!acc[item.name]) {
      acc[item.name] = { name: item.name, icon: item.icon || "🥬", count: 0 };
    }
    acc[item.name].count += 1;
    return acc;
  }, {});

  const activeTicket = state.pickup_ticket_json;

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
            🌾 ファームへ
          </Link>
        </div>

        <h1 className="text-xl font-black mb-1">🎒 もちもの（収穫ボックス）</h1>
        <p className="text-xs text-slate-500 mb-3">
          育てた野菜は、スマートコンテナ農園の現地パスワードを発行して受け取れます。
        </p>

        {toast && (
          <div className="mb-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold text-center">
            {toast}
          </div>
        )}

        {activeTicket && (
          <div className="mb-4">
            <div
              className="text-white p-4 rounded-[14px] shadow-md mb-2"
              style={{
                background: "linear-gradient(135deg, #065F46 0%, #10B981 100%)",
              }}
            >
              <div className="text-xs opacity-90 font-bold">
                🔑 スマートコンテナ現地入場パス
              </div>
              <div className="text-[1.8rem] font-extrabold tracking-[4px] text-center bg-white/15 py-2 rounded-lg my-2">
                {activeTicket.code}
              </div>
              <div className="text-xs flex justify-between font-bold">
                <span>
                  対象: {activeTicket.icon} {activeTicket.name}
                </span>
                <span>有効期限: {activeTicket.expires}</span>
              </div>
            </div>
            <button
              onClick={handleCompletePickup}
              className="w-full py-2.5 rounded-xl bg-white border border-[#E2E8F0] font-bold text-sm"
            >
              ✅ 現地での受け取りを完了する（パス消去）
            </button>
          </div>
        )}

        <hr className="border-slate-200 mb-3" />

        {state.harvested_crops_json.length === 0 ? (
          <div>
            <div className="bg-[#F8FAFC] border border-dashed border-slate-300 py-6 px-4 rounded-xl text-center mb-3">
              <div className="text-3xl mb-1">🌱</div>
              <div className="font-bold text-slate-700 mb-1">
                まだ収穫した野菜がありません
              </div>
              <div className="text-xs text-slate-500">
                ファームで種を育てて、成長度100%になったら収穫しましょう！
              </div>
            </div>
            <Link
              href="/farm"
              className="block w-full py-3 text-center rounded-xl bg-[#10B981] text-white font-bold"
            >
              🌾 ファームで野菜を育てる →
            </Link>
          </div>
        ) : (
          <div>
            <div className="font-bold text-sm mb-2">
              📦 収穫済みストック（合計 {state.harvested_crops_json.length} 個）
            </div>
            <div className="flex flex-col gap-3">
              {Object.values(summary).map((data) => (
                <div
                  key={data.name}
                  className="bg-white border border-[#E2E8F0] rounded-[16px] p-4 shadow-sm flex items-center justify-between"
                >
                  <div>
                    <div className="font-bold text-[1.05rem]">
                      {data.icon} {data.name}
                    </div>
                    <div className="text-xs text-[#10B981] font-bold mt-0.5">
                      所持数: {data.count} 個
                    </div>
                  </div>
                  <button
                    onClick={() => handleIssueTicket(data.name, data.icon)}
                    className="px-4 py-2.5 rounded-xl bg-[#10B981] text-white font-bold text-sm"
                  >
                    🔑 受取パス発行
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        <Link
          href="/"
          className="mt-4 block w-full py-3 text-center bg-white border border-[#E2E8F0] rounded-xl font-bold text-sm"
        >
          🏠 ホームへ戻る
        </Link>
      </div>
    </main>
  );
}
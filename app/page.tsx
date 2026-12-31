"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { loadState } from "./lib/state";

export default function HomePage() {
  const [coin, setCoin] = useState<number>(1000);
  const [loading, setLoading] = useState(true);
  const [showTutorial, setShowTutorial] = useState(false);
  const [step, setStep] = useState(0);

  useEffect(() => {
    const init = async () => {
      const s = await loadState();
      if (s) setCoin(s.coin);
      setLoading(false);
    };
    init();

    const done = localStorage.getItem("smart_agri_tutorial_done");
    if (!done) setShowTutorial(true);
  }, []);

  const closeTutorial = () => {
    localStorage.setItem("smart_agri_tutorial_done", "1");
    setShowTutorial(false);
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex justify-center">
      <div className="w-full max-w-[420px] px-4 py-6 pb-10">
        <h1 className="text-center font-black text-[1.8rem] mb-6">
          🌱 スマートアグリ
        </h1>

        <div className="bg-white border border-[#E2E8F0] rounded-[18px] px-6 py-[18px] shadow-[0_4px_12px_rgba(0,0,0,0.03)] mb-6 flex justify-between items-center">
          <span className="font-bold text-[#1E293B] text-[1.05rem]">所持コイン</span>
          <span className="text-[1.3rem] font-black text-[#0F172A]">
            {loading ? "..." : coin.toLocaleString()}{" "}
            <span className="text-[0.85rem] font-semibold text-[#475569]">yen</span>
          </span>
        </div>

        <div className="flex flex-col gap-3">
          {[
            { href: "/farm", label: "🌾  ファーム" },
            { href: "/shop", label: "🛒  ショップ" },
            { href: "/inv", label: "🎒  もちもの" },
            { href: "/charge", label: "💳  チャージ" },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="h-[68px] bg-white border border-[#E2E8F0] rounded-[18px] shadow-[0_4px_12px_rgba(0,0,0,0.04)] flex items-center justify-center text-[1.15rem] font-extrabold text-[#0F172A] hover:border-[#10B981] hover:bg-[#F0FDF4] hover:text-[#10B981] transition"
            >
              {item.label}
            </Link>
          ))}
        </div>

        <button
          onClick={() => {
            setStep(0);
            setShowTutorial(true);
          }}
          className="mt-6 w-full py-3 bg-white border border-[#E2E8F0] rounded-[12px] shadow-[0_2px_6px_rgba(0,0,0,0.03)] font-bold text-[#0F172A] hover:border-[#10B981] hover:bg-[#F0FDF4] hover:text-[#10B981] transition"
        >
          ❓ 使い方ガイドを見る
        </button>
      </div>

{showTutorial && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <div className="w-full max-w-[390px] bg-white rounded-[18px] px-4 py-[1.2rem] shadow-xl">
            <h2 className="text-[1.15rem] font-black mb-1 leading-[1.4] whitespace-nowrap">
              🌱 スマートアグリ ガイド
            </h2>

            <div className="text-center text-[0.85rem] text-[#64748B] font-bold mb-3">
              {[0, 1, 2, 3].map((i) => (
                <span
                  key={i}
                  className={`inline-block w-2 h-2 rounded-full mx-1 transition ${
                    step === i ? "bg-[#10B981] scale-125" : "bg-[#CBD5E1]"
                  }`}
                />
              ))}
              <span className="ml-2">{step + 1} / 4</span>
            </div>

            <div className="min-h-[210px] text-[0.92rem] text-[#334155] leading-[1.55]">
              {step === 0 && (
                <div>
                  <h3 className="text-[1.15rem] font-black text-[#0F172A] mb-2.5">
                    🏙️ スマホの中に、自分だけの農園を
                  </h3>
                  <p className="mb-2.5">
                    「スマートアグリ」は、都市にいながら<b>実際のスマートコンテナ農園</b>と繋がり、野菜づくりを楽しめる農業アプリです。
                  </p>
                  <div className="bg-[#ECFDF5] border-l-4 border-[#10B981] px-3 py-2.5 rounded-lg text-[0.88rem] text-[#065F46]">
                    <b>🎁 初回スタート特典！</b>
                    <br />
                    今なら <b>1,000 yen</b> 分のコインをプレゼント中！まずは好きな野菜の種を買ってみましょう。
                  </div>
                </div>
              )}

              {step === 1 && (
                <div>
                  <h3 className="text-[1.15rem] font-black text-[#0F172A] mb-2.5">
                    🛒 1. ショップで種を選ぼう
                  </h3>
                  <p className="mb-2.5">
                    市場価格より<b>約10%お得</b>な特別価格で、5種類の野菜の種を購入できます。
                  </p>
                  <div className="bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2.5 rounded-lg text-[0.88rem] leading-[1.6]">
                    🍅 <b>ミニトマト</b>：甘くて美味しい定番<br />
                    🍓 <b>いちご</b>：コンテナ制御に最適<br />
                    🥬 <b>サニーレタス</b>：シャキシャキ食感<br />
                    🌿 <b>バジル</b>：摘みたての豊かな香り<br />
                    🥗 <b>ベビーリーフ</b>：短期間で育つ初心者向け
                  </div>
                </div>
              )}

              {step === 2 && (
                <div>
                  <h3 className="text-[1.15rem] font-black text-[#0F172A] mb-2.5">
                    🌾 2. ファームでお世話＆観察
                  </h3>
                  <p className="mb-2.5">
                    <b>3つの栽培区画</b>に種を植えると、時間経過でリアルに成長します。
                  </p>
                  <div className="bg-[#F8FAFC] border border-[#E2E8F0] px-3 py-2.5 rounded-lg text-[0.88rem] leading-[1.6]">
                    📷 <b>定時カメラ</b>：1日3回の写真で成長を確認<br />
                    💧 <b>自動給水</b>：土が乾いたらワンタップで給水<br />
                    🛠️ <b>デバッグ機能</b>：デモ時は右上のデバッグから一瞬で100%に
                  </div>
                </div>
              )}

              {step === 3 && (
                <div>
                  <h3 className="text-[1.15rem] font-black text-[#0F172A] mb-2.5">
                    🎒 3. 収穫＆リアル受け取り！
                  </h3>
                  <p className="mb-2.5">
                    成長度が <b>100%</b> になったら「✂️ 収穫」をタップ！集めた野菜は「🎒 もちもの」に入ります。
                  </p>
                  <div className="bg-[#FFFBEB] border-l-4 border-[#F59E0B] px-3 py-2.5 rounded-lg text-[0.88rem] text-[#92400E]">
                    <b>🔑 現地入場パスワード発行</b>
                    <br />
                    もちもの画面からパスワードを発行すると、実際のコンテナ農園で野菜を受け取れます！
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-2.5 mt-4">
              <button
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="flex-1 py-2.5 rounded-[10px] border border-[#CBD5E1] bg-white font-bold text-[#334155] text-[0.92rem] disabled:opacity-35"
              >
                ← 戻る
              </button>
              {step < 3 ? (
                <button
                  onClick={() => setStep((s) => Math.min(3, s + 1))}
                  className="flex-1 py-2.5 rounded-[10px] bg-[#10B981] text-white font-bold text-[0.92rem]"
                >
                  次へ →
                </button>
              ) : (
                <div className="flex-1" />
              )}
            </div>

            <button
              onClick={closeTutorial}
              className="mt-3 w-full py-2.5 rounded-[12px] bg-[#10B981] text-white font-bold text-[0.95rem] border border-[#10B981]"
            >
              🌱 はじめる！（閉じる）
            </button>
          </div>
        </div>
      )}
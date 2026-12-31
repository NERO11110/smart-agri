"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { loadState, saveState, type SmartAgriState } from "../lib/state";
import {
  CROPS,
  CROP_NAMES,
  type CropName,
  calculateGrowth,
  getGrowthPhotoUrl,
  getLatestSnapshot,
} from "../lib/crops";

export default function FarmPage() {
  const [state, setState] = useState<SmartAgriState | null>(null);
  const [debugMode, setDebugMode] = useState(false);
  const [selectedCrops, setSelectedCrops] = useState<CropName[]>([
    "ミニトマト",
    "ミニトマト",
    "ミニトマト",
  ]);
  const [toast, setToast] = useState("");
  const [photoTime, setPhotoTime] = useState("");

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(""), 3000);
  };

  useEffect(() => {
    setPhotoTime(getLatestSnapshot());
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

  const updateState = async (
    next: SmartAgriState,
    patch: Partial<Omit<SmartAgriState, "user_id">>
  ) => {
    setState(next);
    await saveState(state.user_id, patch);
  };

  const handlePlant = async (i: number) => {
    const cropName = selectedCrops[i];
    const seedKey = CROPS[cropName].seedKey;
    if (state[seedKey] <= 0) return;

    const newFarms = [...state.farms_json];
    newFarms[i] = {
      name: cropName,
      growth: 0,
      icon: CROPS[cropName].icon,
      planted_at: new Date().toISOString(),
      is_watered: false,
    };

    const next = {
      ...state,
      [seedKey]: state[seedKey] - 1,
      farms_json: newFarms,
    };
    await updateState(next, {
      [seedKey]: next[seedKey],
      farms_json: newFarms,
    });
    showToast(`🌱 区画${i + 1}に${cropName}を定植しました！`);
  };

  const handleQuickBuyPlant = async (i: number) => {
    const cropName = selectedCrops[i];
    const price = CROPS[cropName].seed_price;
    if (state.coin < price) {
      showToast("コインが不足しています！チャージしてください。");
      return;
    }

    const newFarms = [...state.farms_json];
    newFarms[i] = {
      name: cropName,
      growth: 0,
      icon: CROPS[cropName].icon,
      planted_at: new Date().toISOString(),
      is_watered: false,
    };

    const next = {
      ...state,
      coin: state.coin - price,
      farms_json: newFarms,
    };
    await updateState(next, { coin: next.coin, farms_json: newFarms });
    showToast(`🎉 ${cropName}を購入して区画${i + 1}に植えました！`);
  };

  const handleWater = async (i: number) => {
    const newFarms = [...state.farms_json];
    if (!newFarms[i]) return;
    newFarms[i] = { ...newFarms[i]!, is_watered: true };
    const next = { ...state, farms_json: newFarms };
    await updateState(next, { farms_json: newFarms });
    showToast(`💧 区画${i + 1}に給水しました！`);
  };

  const handleDebug100 = async (i: number) => {
    const newFarms = [...state.farms_json];
    if (!newFarms[i]) return;
    newFarms[i] = { ...newFarms[i]!, growth: 100 };
    const next = { ...state, farms_json: newFarms };
    await updateState(next, { farms_json: newFarms });
    showToast(`⚡ 区画${i + 1}を収穫可能にしました`);
  };

  const handleHarvest = async (i: number) => {
    const crop = state.farms_json[i];
    if (!crop) return;

    const newFarms = [...state.farms_json];
    newFarms[i] = null;
    const newHarvested = [
      ...state.harvested_crops_json,
      { name: crop.name, icon: crop.icon },
    ];
    const next = {
      ...state,
      farms_json: newFarms,
      harvested_crops_json: newHarvested,
    };
    await updateState(next, {
      farms_json: newFarms,
      harvested_crops_json: newHarvested,
    });
    showToast(`🎉 ${crop.name}を収穫し「もちもの」へ送りました！`);
  };

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex justify-center">
      <div className="w-full max-w-[420px] px-4 py-5">
        <div className="flex items-center gap-2 mb-3">
          <Link
            href="/"
            className="flex-1 py-2 text-center bg-white border border-[#E2E8F0] rounded-xl font-bold text-sm"
          >
            ← ホームへ
          </Link>
          <label className="flex items-center gap-1.5 text-sm font-bold px-2 cursor-pointer">
            <input
              type="checkbox"
              checked={debugMode}
              onChange={(e) => setDebugMode(e.target.checked)}
            />
            🛠️ デバッグ
          </label>
        </div>

        <h1 className="text-xl font-black mb-2">🌾 スマート農業コンテナ</h1>

        {toast && (
          <div className="mb-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-bold text-center">
            {toast}
          </div>
        )}

        <div className="bg-white border border-[#E2E8F0] rounded-[18px] p-3.5 shadow-sm mb-3">
          <div className="flex justify-between items-center">
            <span className="font-bold text-[0.95rem]">
              💰 所持金: {state.coin.toLocaleString()} yen
            </span>
            <span className="text-xs text-[#10B981] font-bold">● 稼働中</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1 items-center">
            <span className="text-xs text-slate-500 mr-1">所持種:</span>
            {CROP_NAMES.map((name) => (
              <span
                key={name}
                className="bg-slate-100 px-1.5 py-0.5 rounded text-xs font-bold"
              >
                {CROPS[name].icon}
                {state[CROPS[name].seedKey]}
              </span>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-500 mb-3">📷 定時カメラ更新: {photoTime}</p>

        <div className="flex flex-col gap-3">
          {[0, 1, 2].map((i) => {
            const crop = state.farms_json[i];
            if (!crop) {
              const sel = selectedCrops[i];
              const seeds = state[CROPS[sel].seedKey];
              const price = CROPS[sel].seed_price;
              return (
                <div
                  key={i}
                  className="bg-white border border-[#E2E8F0] rounded-[16px] p-4 shadow-sm"
                >
                  <div className="font-bold mb-2">
                    【区画 {i + 1}】{" "}
                    <span className="text-slate-500 text-xs">📷 空き区画</span>
                  </div>
                  <select
                    value={sel}
                    onChange={(e) => {
                      const nextSel = [...selectedCrops];
                      nextSel[i] = e.target.value as CropName;
                      setSelectedCrops(nextSel);
                    }}
                    className="w-full mb-2.5 p-2.5 rounded-xl border border-slate-300 bg-white text-sm font-bold"
                  >
                    {CROP_NAMES.map((name) => (
                      <option key={name} value={name}>
                        {CROPS[name].icon} {name}（所持: {state[CROPS[name].seedKey]}個）
                      </option>
                    ))}
                  </select>
                  {seeds > 0 ? (
                    <button
                      onClick={() => handlePlant(i
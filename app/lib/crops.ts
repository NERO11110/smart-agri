export type CropName =
  | "ミニトマト"
  | "いちご"
  | "サニーレタス"
  | "バジル"
  | "ベビーリーフ";

export type CropInfo = {
  seedKey:
    | "tomato_seeds"
    | "strawberry_seeds"
    | "lettuce_seeds"
    | "basil_seeds"
    | "babyleaf_seeds";
  seed_price: number;
  market_price: number;
  harvest_val: number;
  icon: string;
  grow_minutes: number;
  desc: string;
};

export const CROPS: Record<CropName, CropInfo> = {
  ミニトマト: {
    seedKey: "tomato_seeds",
    seed_price: 297,
    market_price: 330,
    harvest_val: 500,
    icon: "🍅",
    grow_minutes: 60,
    desc: "鮮度による味が抜群。甘くて美味しい定番。",
  },
  いちご: {
    seedKey: "strawberry_seeds",
    seed_price: 540,
    market_price: 600,
    harvest_val: 800,
    icon: "🍓",
    grow_minutes: 120,
    desc: "コンテナ環境制御に最適。芳醇な香りと甘み。",
  },
  サニーレタス: {
    seedKey: "lettuce_seeds",
    seed_price: 180,
    market_price: 200,
    harvest_val: 300,
    icon: "🥬",
    grow_minutes: 30,
    desc: "すくすく育つ。シャキシャキ食感の新鮮レタス。",
  },
  バジル: {
    seedKey: "basil_seeds",
    seed_price: 225,
    market_price: 250,
    harvest_val: 350,
    icon: "🌿",
    grow_minutes: 45,
    desc: "摘みたての香りが格別。料理を引き立てます。",
  },
  ベビーリーフ: {
    seedKey: "babyleaf_seeds",
    seed_price: 198,
    market_price: 220,
    harvest_val: 320,
    icon: "🥗",
    grow_minutes: 20,
    desc: "短期間で収穫可能。初心者にも安心のミックス。",
  },
};

export const CROP_NAMES = Object.keys(CROPS) as CropName[];

export const CAMERA_IMAGE_URL =
  "https://smartagri-jp.com/images/upload/2024/03/150aac2b245774b9f802e38d7e3b0acb.jpg";

export type FarmSlot = {
  name: CropName;
  growth: number;
  icon: string;
  planted_at: string;
  is_watered: boolean;
} | null;

export type HarvestedItem = {
  name: CropName;
  icon: string;
};

export type PickupTicket = {
  name: CropName;
  icon: string;
  code: string;
  expires: string;
} | null;

export function getLatestSnapshot(): string {
  const hour = new Date().getHours();
  if (hour < 9) return "昨日の 21:00";
  if (hour < 15) return "本日の 09:00";
  if (hour < 21) return "本日の 15:00";
  return "本日の 21:00";
}

export function calculateGrowth(crop: FarmSlot): number {
  if (!crop) return 0;
  if (crop.growth >= 100) return 100;
  if (!crop.planted_at) return crop.growth ?? 0;

  const plantedMs = new Date(crop.planted_at).getTime();
  const elapsedSeconds = (Date.now() - plantedMs) / 1000;
  const totalGrowSeconds = (CROPS[crop.name]?.grow_minutes ?? 60) * 60;
  return Math.min(Math.max(Math.floor((elapsedSeconds / totalGrowSeconds) * 100), 0), 100);
}
const STORAGE_BUCKET = "farm-photos"; // バケット名
const PHOTO_EXT = "jpeg"; 

export function getGrowthPhotoUrl(growth: number): string {
  let file = `photo_01.${PHOTO_EXT}`;
  if (growth >= 100) {
    file = `photo_04.${PHOTO_EXT}`;
  } else if (growth >= 66) {
    file = `photo_03.${PHOTO_EXT}`;
  } else if (growth >= 33) {
    file = `photo_02.${PHOTO_EXT}`;
  }

  const baseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  return `${baseUrl}/storage/v1/object/public/${STORAGE_BUCKET}/${file}`;
}
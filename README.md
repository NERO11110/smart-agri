# 🌱 スマートアグリ（SmartAgri）

都市にいながら実際のスマートコンテナ農園と繋がり、野菜づくりを楽しめる農業アプリです。  
Streamlit + SQLite で作成したプロトタイプを、本番運用向けに **Next.js + Supabase + Vercel** へ移行しています。

## 主な機能

* **ホーム (`/`)**：所持コイン表示、1×4メニューカード、4スライドの使い方ガイド（初回自動表示／いつでも再表示可能）
* **ファーム (`/farm`)**：3つの栽培区画、種植え（またはその場で購入して植え付け）、時間経過による成長計算、定時カメラ表示、給水、デバッグ100%ボタン、収穫
* **ショップ (`/shop`)**：5種類（ミニトマト / いちご / サニーレタス / バジル / ベビーリーフ）の種を市場価格の約10%引きで販売、購入後のファーム直通バナー
* **もちもの (`/inv`)**：収穫した野菜の種類別集計、現地入場ワンタイムパス（`XXX-XXX` / 24時間有効）の発行・受取完了
* **チャージ (`/charge`)**：6種類の金額（500〜10,000円）、3種類の決済方法（デモ用カード表示）、決済確認モーダル

## 技術スタック

* **フロントエンド**：Next.js (App Router / TypeScript) + Tailwind CSS
* **データベース / 認証 / ストレージ**：Supabase（匿名認証 / PostgreSQL / Storage）
* **デプロイ**：Vercel
* **フォント**：Zen Maru Gothic（Google Fonts）

## ディレクトリ構成

```text
app/
├── layout.tsx        # Zen Maru Gothic 読み込み・共通メタデータ
├── globals.css       # フォント強制適用・ホバー/タップ時の緑枠＋薄緑背景スタイル
├── page.tsx          # ホーム画面（チュートリアル4スライド付き）
├── lib/
│   ├── supabase.ts   # Supabase クライアント初期化
│   ├── crops.ts      # 5種の作物定義・成長度計算・定時カメラ画像URL
│   └── state.ts      # smart_agri_state の読み書き・匿名ログイン
├── farm/page.tsx     # ファーム画面
├── shop/page.tsx     # ショップ画面
├── inv/page.tsx      # もちもの画面（現地入場パス発行）
└── charge/page.tsx   # チャージ画面
```

## データベース設計（Supabase）

`smart_agri_state` テーブルにユーザーごとの全状態を1行で保存します。

```sql
create table if not exists public.smart_agri_state (
  user_id uuid references auth.users on delete cascade primary key,
  coin integer default 1000 not null,
  tomato_seeds integer default 0 not null,
  strawberry_seeds integer default 0 not null,
  lettuce_seeds integer default 0 not null,
  basil_seeds integer default 0 not null,
  babyleaf_seeds integer default 0 not null,
  farms_json jsonb default '[null, null, null]'::jsonb not null,
  harvested_crops_json jsonb default '[]'::jsonb not null,
  pickup_ticket_json jsonb default null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

alter table public.smart_agri_state enable row level security;

create policy "Users can view own state"
  on public.smart_agri_state for select using (auth.uid() = user_id);
create policy "Users can insert own state"
  on public.smart_agri_state for insert with check (auth.uid() = user_id);
create policy "Users can update own state"
  on public.smart_agri_state for update using (auth.uid() = user_id);

grant select, insert, update, delete on table public.smart_agri_state to authenticated;
grant usage on schema public to anon, authenticated;
```

## 定時カメラ写真について（`photo_01` 〜 `photo_04`）

* **本来の仕様**：1日3回の定刻（09:00 / 15:00 / 21:00）に、スマートコンテナ農園のカメラから自動送信されてくる最新写真を表示する。
* **現在の実装（デモ用）**：自動送信のカメラ連携が未接続のため、Supabase Storage に配置した `photo_01` 〜 `photo_04` を、`app/lib/crops.ts` の `getGrowthPhotoUrl` によって成長度（`0%`〜`100%`）に応じて疑似的に切り替えて表示している。

## UI / デザイン方針

* **フォント**：`app/layout.tsx` で Google Fonts の `Zen Maru Gothic`（500 / 700 / 900）を読み込み、`app/globals.css` で `!important` を使ってアプリ全体に適用
* **インタラクション**：ボタン・リンクのホバー時およびタップ時に、元の Streamlit 版（`style.py`）と同じ緑の枠線（`#10B981`）＋薄い緑の背景（`#F0FDF4`）＋緑の文字（`#10B981`）に変化
* **レイアウト**：スマホ幅（`max-w-[420px]`）を基準とした1カラムカード構成

## ローカル開発・起動手順

1. 依存パッケージをインストール
   ```bash
   npm install
   ```
2. `.env.local` に Supabase の接続情報を設定
   ```env
   NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```
3. 開発サーバーを起動
   ```bash
   npm run dev
   ```
4. ブラウザで `http://localhost:3000` を開く
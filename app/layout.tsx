import type { Metadata } from "next";
import { Zen_Maru_Gothic } from "next/font/google";
import "./globals.css";

const zenMaru = Zen_Maru_Gothic({
  subsets: ["latin"],
  weight: ["500", "700", "900"],
  variable: "--font-zen-maru",
});

export const metadata: Metadata = {
  title: "スマートアグリ",
  description: "スマホの中に、自分だけのスマートコンテナ農園を。",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="ja" className={zenMaru.variable}>
      <body className="bg-[#F8FAFC] text-[#0F172A] font-[family-name:var(--font-zen-maru)] antialiased">
        {children}
      </body>
    </html>
  );
}
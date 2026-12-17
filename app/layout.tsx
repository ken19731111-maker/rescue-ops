import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "保護猫団体の運営・猫情報管理ツール｜Rescue Ops（無料）",
  description: "保護猫団体・個人ボランティア向けの無料運営管理アプリ。",
  manifest: "/manifest.json",
  verification: {
    google: "_ASv-eqiK2emMwlvPn4YTHvhJIrApktLhTIfuyYsF6U",
  },
  openGraph: {
    title: "保護猫団体の運営・猫情報管理ツール｜Rescue Ops（無料）",
    description: "保護猫団体・ボランティアの猫情報と譲渡進捗を無料で一元管理。",
    type: "website",
    url: "https://rescue-ops.netlify.app/",
    images: [{ url: "https://rescue-ops.netlify.app/og-image.png", width: 1200, height: 630 }],
  },
  twitter: { card: "summary_large_image", images: ["https://rescue-ops.netlify.app/og-image.png"] },
};

export const viewport: Viewport = {
  themeColor: "#4f46e5",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ja"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}

import type { Metadata } from "next";
export const metadata: Metadata = { title: "保護猫団体の運営・猫情報管理ツール｜Rescue Ops（無料）", description: "保護猫団体・個人ボランティア向けの無料運営管理アプリ。", verification: { google: "_ASv-eqiK2emMwlvPn4YTHvhJIrApktLhTIfuyYsF6U" }, openGraph: { title: "保護猫団体の運営・猫情報管理ツール｜Rescue Ops（無料）", description: "保護猫団体・ボランティアの猫情報と譲渡進捗を無料で一元管理。", type: "website", url: "https://rescue-ops.netlify.app/" } };
export default function RootLayout({ children }: { children: React.ReactNode }) { return (<html lang="ja"><body>{children}</body></html>); }

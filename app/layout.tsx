import type { Metadata } from "next";
export const metadata: Metadata = { verification: { google: "_ASv-eqiK2emMwlvPn4YTHvhJIrApktLhTIfuyYsF6U" } };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="ja"><body>{children}</body></html>);
}

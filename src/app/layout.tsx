import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "CRM & Inventory",
  description: "顧客・在庫を管理するシンプルな業務ツール",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      <body>
        <header className="border-b bg-white">
          <nav className="mx-auto flex max-w-5xl items-center gap-6 px-6 py-4">
            <Link href="/" className="text-lg font-semibold text-slate-900">
              CRM & Inventory
            </Link>
            <Link href="/customers" className="text-sm text-slate-700 hover:text-slate-900">
              顧客
            </Link>
            <Link href="/inventory" className="text-sm text-slate-700 hover:text-slate-900">
              在庫
            </Link>
          </nav>
        </header>
        <main className="mx-auto max-w-5xl px-6 py-8">{children}</main>
      </body>
    </html>
  );
}

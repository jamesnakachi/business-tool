import Link from "next/link";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

async function getStats() {
  try {
    const [customerCount, itemCount, totalQuantity] = await Promise.all([
      prisma.customer.count(),
      prisma.inventoryItem.count(),
      prisma.inventoryItem.aggregate({ _sum: { quantity: true } }),
    ]);
    return {
      customerCount,
      itemCount,
      totalQuantity: totalQuantity._sum.quantity ?? 0,
      ok: true as const,
    };
  } catch (e) {
    return { ok: false as const, error: (e as Error).message };
  }
}

export default async function Home() {
  const stats = await getStats();
  return (
    <div className="space-y-8">
      <section>
        <h1 className="text-2xl font-bold text-slate-900">ダッシュボード</h1>
        <p className="mt-1 text-sm text-slate-600">
          顧客と在庫を一元管理する小さな業務ツールです。
        </p>
      </section>

      {stats.ok ? (
        <section className="grid gap-4 sm:grid-cols-3">
          <Card title="顧客数" value={stats.customerCount.toString()} href="/customers" />
          <Card title="在庫アイテム数" value={stats.itemCount.toString()} href="/inventory" />
          <Card title="総在庫数量" value={stats.totalQuantity.toString()} href="/inventory" />
        </section>
      ) : (
        <section className="rounded border border-amber-300 bg-amber-50 p-4 text-sm text-amber-900">
          <p className="font-medium">DB に接続できませんでした。</p>
          <p className="mt-1">
            Vercel Postgres を作成し、環境変数を設定してから <code>prisma db push</code>{" "}
            を実行してください。詳細は README をご覧ください。
          </p>
        </section>
      )}
    </div>
  );
}

function Card({ title, value, href }: { title: string; value: string; href: string }) {
  return (
    <Link
      href={href}
      className="block rounded-lg border bg-white p-5 shadow-sm transition hover:shadow"
    >
      <p className="text-sm text-slate-500">{title}</p>
      <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
    </Link>
  );
}

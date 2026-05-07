import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

async function createItem(formData: FormData) {
  "use server";
  const sku = String(formData.get("sku") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  if (!sku || !name) return;
  await prisma.inventoryItem.create({
    data: {
      sku,
      name,
      quantity: Number(formData.get("quantity") ?? 0) || 0,
      unitPrice: Number(formData.get("unitPrice") ?? 0) || 0,
      location: (formData.get("location") as string) || null,
      notes: (formData.get("notes") as string) || null,
    },
  });
  revalidatePath("/inventory");
}

async function adjustQuantity(formData: FormData) {
  "use server";
  const id = String(formData.get("id") ?? "");
  const delta = Number(formData.get("delta") ?? 0);
  if (!id || !delta) return;
  await prisma.inventoryItem.update({
    where: { id },
    data: { quantity: { increment: delta } },
  });
  revalidatePath("/inventory");
}

async function deleteItem(formData: FormData) {
  "use server";
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await prisma.inventoryItem.delete({ where: { id } });
  revalidatePath("/inventory");
}

export default async function InventoryPage() {
  const items = await prisma.inventoryItem
    .findMany({ orderBy: { createdAt: "desc" } })
    .catch(() => []);
  const yen = new Intl.NumberFormat("ja-JP", { style: "currency", currency: "JPY" });

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">在庫一覧</h1>
        <span className="text-sm text-slate-500">{items.length} 品目</span>
      </header>

      <section className="rounded-lg border bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-semibold">新規アイテムの追加</h2>
        <form action={createItem} className="grid gap-3 sm:grid-cols-3">
          <Input name="sku" label="SKU *" required />
          <Input name="name" label="商品名 *" required />
          <Input name="location" label="保管場所" />
          <Input name="quantity" label="数量" type="number" />
          <Input name="unitPrice" label="単価(円)" type="number" />
          <Input name="notes" label="メモ" />
          <div className="sm:col-span-3">
            <button
              type="submit"
              className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700"
            >
              追加
            </button>
          </div>
        </form>
      </section>

      <section className="overflow-hidden rounded-lg border bg-white shadow-sm">
        <table className="w-full text-sm">
          <thead className="bg-slate-50 text-left text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-4 py-3">SKU</th>
              <th className="px-4 py-3">商品名</th>
              <th className="px-4 py-3">数量</th>
              <th className="px-4 py-3">単価</th>
              <th className="px-4 py-3">保管</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {items.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-center text-slate-500" colSpan={6}>
                  まだアイテムがありません。
                </td>
              </tr>
            ) : (
              items.map((it) => (
                <tr key={it.id} className="border-t">
                  <td className="px-4 py-3 font-mono text-xs">{it.sku}</td>
                  <td className="px-4 py-3 font-medium">{it.name}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <form action={adjustQuantity}>
                        <input type="hidden" name="id" value={it.id} />
                        <input type="hidden" name="delta" value="-1" />
                        <button className="rounded border px-2 text-xs hover:bg-slate-50">-</button>
                      </form>
                      <span className="min-w-[2rem] text-center">{it.quantity}</span>
                      <form action={adjustQuantity}>
                        <input type="hidden" name="id" value={it.id} />
                        <input type="hidden" name="delta" value="1" />
                        <button className="rounded border px-2 text-xs hover:bg-slate-50">+</button>
                      </form>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{yen.format(it.unitPrice)}</td>
                  <td className="px-4 py-3 text-slate-600">{it.location ?? "—"}</td>
                  <td className="px-4 py-3 text-right">
                    <form action={deleteItem}>
                      <input type="hidden" name="id" value={it.id} />
                      <button className="text-xs text-red-600 hover:underline">削除</button>
                    </form>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </section>
    </div>
  );
}

function Input({
  name,
  label,
  type = "text",
  required = false,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs font-medium text-slate-600">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        className="w-full rounded border border-slate-300 px-3 py-2 text-sm focus:border-slate-500 focus:outline-none"
      />
    </label>
  );
}

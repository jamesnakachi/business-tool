import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";

export const dynamic = "force-dynamic";

async function createCustomer(formData: FormData) {
  "use server";
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  await prisma.customer.create({
    data: {
      name,
      email: (formData.get("email") as string) || null,
      phone: (formData.get("phone") as string) || null,
      company: (formData.get("company") as string) || null,
      notes: (formData.get("notes") as string) || null,
    },
  });
  revalidatePath("/customers");
}

async function deleteCustomer(formData: FormData) {
  "use server";
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  await prisma.customer.delete({ where: { id } });
  revalidatePath("/customers");
}

export default async function CustomersPage() {
  const customers = await prisma.customer
    .findMany({ orderBy: { createdAt: "desc" } })
    .catch(() => []);

  return (
    <div className="space-y-8">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">顧客一覧</h1>
        <span className="text-sm text-slate-500">{customers.length} 件</span>
      </header>

      <section className="rounded-lg border bg-white p-5 shadow-sm">
        <h2 className="mb-4 text-base font-semibold">新規顧客の追加</h2>
        <form action={createCustomer} className="grid gap-3 sm:grid-cols-2">
          <Input name="name" label="氏名 *" required />
          <Input name="company" label="会社名" />
          <Input name="email" label="メール" type="email" />
          <Input name="phone" label="電話番号" />
          <div className="sm:col-span-2">
            <Input name="notes" label="メモ" />
          </div>
          <div className="sm:col-span-2">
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
              <th className="px-4 py-3">氏名</th>
              <th className="px-4 py-3">会社</th>
              <th className="px-4 py-3">メール</th>
              <th className="px-4 py-3">電話</th>
              <th className="px-4 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {customers.length === 0 ? (
              <tr>
                <td className="px-4 py-6 text-center text-slate-500" colSpan={5}>
                  まだ顧客が登録されていません。
                </td>
              </tr>
            ) : (
              customers.map((c) => (
                <tr key={c.id} className="border-t">
                  <td className="px-4 py-3 font-medium">{c.name}</td>
                  <td className="px-4 py-3 text-slate-600">{c.company ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{c.email ?? "—"}</td>
                  <td className="px-4 py-3 text-slate-600">{c.phone ?? "—"}</td>
                  <td className="px-4 py-3 text-right">
                    <form action={deleteCustomer}>
                      <input type="hidden" name="id" value={c.id} />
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

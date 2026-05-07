import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const items = await prisma.inventoryItem.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json(items);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  if (!body?.sku || !body?.name)
    return NextResponse.json({ error: "sku and name are required" }, { status: 400 });
  const created = await prisma.inventoryItem.create({
    data: {
      sku: body.sku,
      name: body.name,
      quantity: Number(body.quantity ?? 0),
      unitPrice: Number(body.unitPrice ?? 0),
      location: body.location ?? null,
      notes: body.notes ?? null,
    },
  });
  return NextResponse.json(created, { status: 201 });
}

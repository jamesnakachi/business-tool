# CRM & Inventory Tool

シンプルな顧客・在庫管理の業務ツール。Next.js 14 (App Router) + TypeScript + Tailwind + Prisma + Vercel Postgres。

## ローカル開発

```bash
npm install
# Vercel Postgres の接続情報を取得して .env.local に貼り付け
cp .env.example .env.local
# DB スキーマを反映(初回のみ)
npx prisma db push
npm run dev
```

## デプロイ手順(Vercel)

1. **GitHub にリポジトリを作成**
   - https://github.com/new で新規リポジトリを作成(Public/Private どちらでも可)
   - リモートを追加して push:
     ```bash
     git remote add origin https://github.com/<your-username>/<repo-name>.git
     git branch -M main
     git push -u origin main
     ```

2. **Vercel で Import**
   - https://vercel.com/new から GitHub リポジトリを選択
   - Framework は Next.js が自動検出されます
   - 環境変数の設定はまだスキップして「Deploy」

3. **Vercel Postgres を追加**
   - Project ダッシュボード → **Storage** タブ → **Create Database** → **Postgres**
   - 作成すると `POSTGRES_PRISMA_URL` などの環境変数が自動で接続されます
   - **Settings → Environment Variables** で値が入っていることを確認

4. **DB スキーマを本番に反映**
   - Vercel の Project ダッシュボード → **Storage** → 作成した DB → `.env.local` をダウンロード
   - ローカルで:
     ```bash
     npx dotenv -e .env.local -- prisma db push
     ```
   - もしくは Vercel CLI:
     ```bash
     vercel env pull .env.local
     npx prisma db push
     ```

5. **再デプロイ**
   - 環境変数を追加後、Vercel ダッシュボードの **Deployments** から最新デプロイを **Redeploy**

## 主な機能

- ダッシュボード(顧客数 / 在庫数 / 総数量)
- 顧客の追加・削除
- 在庫アイテムの追加・数量増減・削除
- REST API
  - `GET/POST /api/customers`、`GET/PATCH/DELETE /api/customers/:id`
  - `GET/POST /api/inventory`、`GET/PATCH/DELETE /api/inventory/:id`

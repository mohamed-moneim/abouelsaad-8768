# abouelsaad.cloud

Personal site of Mohamed Abouelsaad: Next.js on Vercel, content in Neon Postgres, with an admin panel at `/admin`.

## Set up

1. `pnpm install`, then copy `.env.example` to `.env.local` and fill in `DATABASE_URL`.
2. Create or update the tables: `psql "$DATABASE_URL" -f db/schema.sql` (safe to run again).
3. `pnpm dev`, then open http://localhost:3000.

Run `pnpm typecheck` and `pnpm build` before pushing. Vercel builds every branch as a preview, and `main` goes live.

## First admin account

1. In Vercel, add the environment variable `ADMIN_SETUP_TOKEN` (a random value of at least 16 characters) and redeploy.
2. Open `/admin/setup` and create your account. The page closes for good once an admin exists.
3. Delete `ADMIN_SETUP_TOKEN` from Vercel.

Forgot the password? Delete your row from `admin_users` in the Neon console and repeat these steps. Your content stays.

## Where things are

- `lib/site.ts`: domain, email, phone, social links and CV. Empty links are hidden.
- `app/(site)`: public pages. `app/admin`: admin panel.
- `components/admin/rich-text-editor.tsx`: the editor. `lib/sanitize.ts`: the HTML it may save. Change both together.
- Uploaded images are stored in the `media` table and served from `/media/<id>`.
- Contact messages are saved and shown in `/admin/messages`. Set the `SMTP_*` variables to receive them by email too.

Preview deployments use the same database as the live site, so publishing from a preview publishes for real.

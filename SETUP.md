# Setup checklist

## 1. Environment and database ✅ (partial)

- **Done:** `.env` created from `.env.example` with a generated `JWT_SECRET`.
- **You must:** Set a real **Postgres** `DATABASE_URL` in `.env`, then run:

  ```bash
  npm run prisma:generate && npm run prisma:push
  ```

  Example (replace with your host/user/password/db):

  ```env
  DATABASE_URL="postgresql://myuser:mypass@localhost:5432/ai_assessment"
  ```

  For a free hosted DB: [Neon](https://neon.tech) or [Supabase](https://supabase.com) both provide a Postgres connection string.

---

## 2. Git remote and push

From the project root (`ai-assessment-platform/`):

1. Create a **new empty repo** on GitHub/GitLab (no README, no .gitignore).
2. Add the remote and push:

   ```bash
   git remote add origin https://github.com/YOUR_USER/YOUR_REPO.git
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git push -u origin main
   ```

   Use your actual repo URL instead of `YOUR_USER/YOUR_REPO`.

---

## 3. Deploy on Vercel and env vars

1. **Deploy:** Either connect the GitHub repo in [Vercel Dashboard](https://vercel.com/new), or from this folder:

   ```bash
   npx vercel
   ```

2. **Env vars (required for live):** In Vercel → Project → **Settings → Environment Variables**, add:

   | Name           | Value                    | Environments |
   |----------------|--------------------------|--------------|
   | `DATABASE_URL`| Your production Postgres URL | Production, Preview |
   | `JWT_SECRET`   | Same or new long random secret | Production, Preview |
   | `CORS_ORIGINS`| Your live app URL (e.g. `https://your-app.vercel.app`) | Production |

   Redeploy after changing env vars so the live URL works for submission.

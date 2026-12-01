# Presidia on Vercel + GitHub + Supabase

## 1. Supabase (database)
1. supabase.com -> New project (any name, save the database password).
2. Left menu: SQL Editor -> New query -> paste the contents of `supabase.sql` -> Run.
3. Project Settings -> API: copy the **Project URL** and the **service_role** key (keep it secret).

## 2. GitHub
1. github.com -> New repository (name: presidia, Private is fine).
2. "uploading an existing file" -> drag in everything from this folder, including the `api` folder -> Commit.
3. Before committing, edit `index.html`: in `CONFIG` set `facebookName` and `facebookUrl`.
   Delete the 5 "Example" rows inside the `residents` block only if you want; the live list comes from Supabase.

## 3. Vercel
1. vercel.com -> Add New -> Project -> import the GitHub repo.
2. Open "Environment Variables" and add:
   - `SUPABASE_URL` = Project URL
   - `SUPABASE_SERVICE_KEY` = service_role key
   - `ADMIN_PASSWORD` = a long password only you know
3. Deploy. You get `https://presidia-xxxx.vercel.app`.

## 4. Use it
- Public map: your Vercel link (put it in your Facebook bio / video).
- Admin: `your-link/admin.html`. Enter the password, paste the names of people who commented (one per line), click Add.
- The map updates within about 15 seconds.

## Notes
- Never put the service_role key or ADMIN_PASSWORD in any file in GitHub. They only live in Vercel settings.
- If you change an env variable, redeploy (Deployments -> ... -> Redeploy).

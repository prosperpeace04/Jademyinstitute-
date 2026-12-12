# Jademy JAMB Past Questions

Simple past questions site. Every subject costs the same price (set in `lib/config.js`, now ₦1,000) and gives the buyer all the PDFs under that subject. Visitors tick the subjects they want and see the total. Admin signs in and uploads many PDFs at once under a subject.

Not built yet: payment and the download step after payment. The PDFs are stored in a private Blob store, so nobody can open them until we add that step.

## Set up

1. Neon: open the SQL editor and run `schema.sql`.
2. Push this folder to GitHub and import it in Vercel (framework: Other).
3. In Vercel, open the project, go to Storage, create a Blob store and set its access to **Private**. Tick the option to add the read-write token to the project. This adds `BLOB_READ_WRITE_TOKEN` for you.
4. Environment variables in Vercel (see `.env.example`):
   - `DATABASE_URL`: the Neon connection string
   - `ADMIN_PASSWORD`: your admin password
   - `SESSION_SECRET`: a long random string (32 characters or more)
5. Redeploy, then open `/#admin` and sign in.

## Folders

- `public/` the website (index.html, logo.png)
- `api/` login, logout, me, files (list, add, delete) and upload (permission to upload PDFs)
- `lib/` auth.js (admin session) and config.js (price and subject list)


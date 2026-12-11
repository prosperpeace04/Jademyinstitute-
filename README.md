# Jademy JAMB Past Questions

Simple past questions site. Visitors pick a subject, tick the files they want and see the total. Admin signs in to add listings.

Not built yet: payment, PDF upload and the download step. Prices and descriptions are stored now; the `file_url` column is ready for the PDFs.

## Set up

1. Create a Neon project, open the SQL editor and run `schema.sql`.
2. Push this folder to a GitHub repository.
3. In Vercel, import the repository. Leave the framework as Other.
4. Add these environment variables in Vercel (see `.env.example`):
   - `DATABASE_URL`: the Neon connection string
   - `ADMIN_PASSWORD`: your admin password (long, not guessable)
   - `SESSION_SECRET`: a long random string (32 characters or more)
5. Deploy, then open `/#admin` and sign in.

## Folders

- `public/` the website (index.html, logo.png)
- `api/` login, logout, me and files (list, add, delete)
- `lib/auth.js` signed admin session cookie

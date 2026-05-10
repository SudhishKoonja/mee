# Sudhish Personal Website

Static personal website with Vercel serverless functions and Vercel Postgres storage for the wall.

## Deploy on Vercel

1. Import this folder/repository into Vercel.
2. Add a Vercel Postgres database to the project.
3. Vercel will expose `POSTGRES_URL` / related Postgres environment variables automatically.
4. Optional: add `WALL_ADMIN_KEY` if you want writes to require a secret key. The site will ask for it after a blocked save.
5. Deploy.

The API creates the `wall_items` table automatically on first request.

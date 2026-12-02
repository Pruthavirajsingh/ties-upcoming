# Local setup

Requires Node.js 22.13 or newer.

1. Run `npm install`.
2. Create an untracked `.dev.vars` file containing `ROADMAP_PASSWORD="your shared password"`.
3. Run `npm run build` to generate the local database configuration.
4. Apply the SQL files in `drizzle/` in order, once per local database:
   `node --import ./scripts/sites-env.mjs ./node_modules/wrangler/bin/wrangler.js d1 execute DB --local --config dist/server/wrangler.json --persist-to .wrangler/state --file drizzle/<migration-file>.sql`
5. Run `npm run dev` and open http://localhost:5173.

Use `npm.cmd` on Windows if PowerShell blocks `npm.ps1`.

Shared editing is unlocked using the password in `.dev.vars`. Password changes invalidate existing shared editing sessions. Uploaded covers and roadmap records are stored in the local D1 database, which is excluded from Git.

The development server supports a local owner sign-in for previewing. Production authentication uses the hosting platform's identity headers; do not expose the development server as a production service.

The `.openai/hosting.json` file contains the existing private Site identity. Running locally or pushing to GitHub does not publish the website. Do not deploy unless explicitly requested.

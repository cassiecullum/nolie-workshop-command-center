# NoLie Workshop Command Center

A presentation-quality, editable workshop dashboard connected to Supabase and built to closely follow the approved Workshop Command Center mockup.

## Included

- Executive overview matching the approved mockup direction
- Editable tech ecosystem with drag-and-drop
- Editable impact-vs-effort matrix
- MVP gallery with live links
- AI agent roadmap
- Project Aileen strategic-bet view
- August priorities and workshop decisions
- Full-screen Workshop Mode
- Supabase authentication
- Cross-device saving
- JSON export/import backup
- Responsive layout
- Organized `assets` folder
- NoLie brand colors, Syne headings, and Lato body typography

## Supabase setup

1. Open the Supabase project:
   `https://uvghcdkovigihwqkqxuq.supabase.co`
2. Open **SQL Editor**.
3. Create a new query.
4. Paste the entire contents of `supabase-schema.sql`.
5. Click **Run**.
6. Open **Authentication → Users**.
7. Create at least one confirmed email/password user.

## GitHub setup

1. Create a new repository named:
   `nolie-workshop-command-center`
2. Upload:
   - `index.html`
   - `supabase-schema.sql`
   - `README.md`
   - the complete `assets` folder
3. Open **Settings → Pages**.
4. Select:
   - Source: Deploy from a branch
   - Branch: `main`
   - Folder: `/ (root)`
5. Save and wait for the Pages URL.

## Editing the project

- Supabase configuration: `assets/js/config.js`
- Starting workshop content: `assets/js/default-data.js`
- App behavior and editing: `assets/js/app.js`
- Complete visual system: `assets/css/app.css`

## Important

The publishable Supabase key is safe to use in the browser because database access is protected by Row Level Security and authenticated-user policies.

Never place a Supabase secret key or service-role key in GitHub.

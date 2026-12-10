# Architecture

- [index.html](../index.html) is the main three-panel site and contains the membership plan cards and the admin dashboard dialog.
- [about.html](../about.html) provides the About page.
- [styles.css](../styles.css) supplies the shared responsive layout and visual styling.
- [script.js](../script.js) handles the catalog filters, mobile panel navigation, plan inquiry links, and Supabase admin authentication.
- [assets](../assets/) contains existing artwork used by the site.
- [supabase](../supabase/) contains the legacy order migration and the `admin-whop` Edge Function, which verifies administrators through Supabase Auth and reads Whop records server-side and manages email grants in `library_grants`.
- There is no automated test suite in the repository. Serve the root with `python3 -m http.server 8000` for local preview.

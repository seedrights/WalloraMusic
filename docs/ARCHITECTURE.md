# Architecture

- [index.html](../index.html) is the main three-panel site and contains the membership plan cards.
- [about.html](../about.html) provides the About page.
- [styles.css](../styles.css) supplies the shared responsive layout and visual styling.
- [script.js](../script.js) handles the catalog filters, mobile panel navigation, and plan inquiry links.
- [assets](../assets/) contains existing artwork used by the site.
- [supabase](../supabase/) contains legacy order configuration and migrations; the current site does not connect to it.
- There is no automated test suite in the repository. Serve the root with `python3 -m http.server 8000` for local preview.

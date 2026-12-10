# Architecture

- [my-website/src/routes/index.tsx](../my-website/src/routes/index.tsx) is the live Whop home page; the other files in that folder provide the live About, admin, and thank-you routes. [index.html](../index.html) is a legacy standalone preview that opens the Whop development server when available.
- [admin.html](../admin.html), [admin.js](../admin.js), and [admin.css](../admin.css) provide the full-page subscription and payment portal.
- [about.html](../about.html) provides the About page; [thank-you.html](../thank-you.html) is the post-checkout page.
- [styles.css](../styles.css) supplies the shared responsive layout and visual styling.
- [script.js](../script.js) handles the catalog filters, mobile panel navigation, and Supabase subscriber authentication.
- [assets](../assets/) contains existing artwork used by the site.
- [supabase](../supabase/) contains the legacy order migration and the `admin-whop` Edge Function, which verifies administrators through Supabase Auth and reads Whop records server-side and manages email grants in `library_grants`. The `library-access` Edge Function checks verified subscriber emails against manual grants or live Whop memberships.
- There is no automated test suite in the repository. Run the VS Code task “Wallora: Live preview” or `whop apps dev` inside `my-website` to preview the live site with hot reload.

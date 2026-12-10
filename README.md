# Wallora Music

A responsive, three-panel concept for an independent music and sound effects library. Visitors can explore illustrative Effects and Editing sound collections and compare monthly Club, House, and Vibe plans. Tracks, playback, downloads, subscriptions, and checkout are not connected yet. Selecting a cover requests an email before showing plans; plan buttons open an email inquiry.

Open `index.html` in a browser or run `python3 -m http.server 8000` and visit `http://localhost:8000`. Update the contact address in `about.html` and `script.js` when the library contact is ready.

See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) for the repository map.

## Administration (local site)

The local admin screen signs in with Supabase Auth and calls the deployed `admin-whop` Edge Function. The function checks the server-configured administrator email and manages manual grants in `library_grants`. Payment and membership lookup additionally require a Whop API key with the appropriate read permissions configured as the `WHOP_API_KEY` Supabase secret. A manual grant records an entitlement; audio delivery and automatic subscription synchronization are not implemented. The three Whop products and plans remain hidden until delivery is ready.

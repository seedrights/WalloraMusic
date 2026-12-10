// Whop credentials remain in Supabase secrets, never in the browser.
const cors = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Cache-Control': 'no-store',
};
const json = (data: unknown, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
Deno.serve(async (request: Request) => {
  if (request.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const anonKey = Deno.env.get('SUPABASE_ANON_KEY');
  const whopKey = Deno.env.get('WHOP_API_KEY');
  const adminEmail = Deno.env.get('ADMIN_EMAIL')?.trim().toLowerCase();
  const auth = request.headers.get('Authorization');
  if (!supabaseUrl || !anonKey || !adminEmail || !auth?.startsWith('Bearer ')) return json({ error: 'Unauthorized or server not configured' }, 401);
  const userResponse = await fetch(`${supabaseUrl}/auth/v1/user`, { headers: { apikey: anonKey, Authorization: auth } });
  if (!userResponse.ok) return json({ error: 'Unauthorized' }, 401);
  const user = await userResponse.json();
  if (!user.email_confirmed_at || user.email?.toLowerCase() !== adminEmail) return json({ error: 'Forbidden' }, 403);
  let body: { resource?: string; query?: string; email?: string; plan?: string; after?: string };
  try { body = await request.json(); } catch { return json({ error: 'Invalid request' }, 400); }
  if (body.resource === 'grants' || body.resource === 'grant') {
    const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!serviceKey) return json({ error: 'Access management is not configured' }, 503);
    const headers = { apikey: serviceKey, Authorization: `Bearer ${serviceKey}`, 'Content-Type': 'application/json', Prefer: 'resolution=merge-duplicates,return=representation' };
    const url = `${supabaseUrl}/rest/v1/library_grants`;
    if (body.resource === 'grant') {
      const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
      if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !['Club', 'House', 'Vibe'].includes(body.plan || '')) return json({ error: 'Enter a valid email and plan' }, 400);
      const saved = await fetch(url, { method: 'POST', headers, body: JSON.stringify({ email, plan: body.plan }) });
      if (!saved.ok) return json({ error: 'Unable to save access' }, 502);
      return json({ data: await saved.json() });
    }
    const listed = await fetch(`${url}?select=email,plan,created_at&order=created_at.desc&limit=100`, { headers });
    if (!listed.ok) return json({ error: 'Unable to load access' }, 502);
    return json({ data: await listed.json() });
  }
  if (!whopKey) return json({ error: 'Whop integration is not configured' }, 503);
  if (body.resource !== 'payments' && body.resource !== 'memberships') return json({ error: 'Invalid resource' }, 400);
  const url = new URL(`https://api.whop.com/api/v1/${body.resource}`);
  url.searchParams.set('account_id', 'biz_w6DIepX7wBObs3');
  url.searchParams.set('first', '50');
  if (typeof body.after === 'string' && body.after.length <= 500) url.searchParams.set('after', body.after);
  if (body.resource === 'memberships') {
    const products: Record<string, string> = { Club: 'prod_Id0tq3tdc8GYg', House: 'prod_1LOe49kJj4QTR', Vibe: 'prod_R9CEsZBGjE4mn' };
    if (!body.plan || !products[body.plan]) return json({ error: 'Select a subscription tier' }, 400);
    url.searchParams.set('product_id', products[body.plan]);
  }
  if (body.resource === 'payments' && typeof body.query === 'string' && body.query.trim()) url.searchParams.set('query', body.query.trim().slice(0, 254));
  const whopResponse = await fetch(url, { headers: { Authorization: `Bearer ${whopKey}`, 'Accept': 'application/json' } });
  if (!whopResponse.ok) return json({ error: 'Unable to fetch Whop records', upstream_status: whopResponse.status }, 502);
  return json(await whopResponse.json());
});

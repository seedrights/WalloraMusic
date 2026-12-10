// Resolve access from a verified Supabase identity and Whop's current membership state.
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Cache-Control': 'no-store' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
const plans = [
  { name: 'Vibe', product: 'prod_R9CEsZBGjE4mn' },
  { name: 'House', product: 'prod_1LOe49kJj4QTR' },
  { name: 'Club', product: 'prod_Id0tq3tdc8GYg' },
];
Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  const base = Deno.env.get('SUPABASE_URL');
  const anon = Deno.env.get('SUPABASE_ANON_KEY');
  const auth = req.headers.get('Authorization');
  if (!base || !anon || !auth?.startsWith('Bearer ')) return json({ error: 'Sign in first.' }, 401);
  const userResponse = await fetch(`${base}/auth/v1/user`, { headers: { apikey: anon, Authorization: auth } });
  if (!userResponse.ok) return json({ error: 'Your session expired. Please sign in again.' }, 401);
  const user = await userResponse.json();
  if (!user.email_confirmed_at || typeof user.email !== 'string') return json({ error: 'Verify your email first.' }, 403);
  const email = user.email.trim().toLowerCase();
  const grantUrl = new URL(`${base}/rest/v1/library_grants`);
  grantUrl.searchParams.set('select', 'plan'); grantUrl.searchParams.set('email', `eq.${email}`); grantUrl.searchParams.set('limit', '1');
  const grantResponse = await fetch(grantUrl, { headers: { apikey: anon, Authorization: auth } });
  if (!grantResponse.ok) return json({ error: 'Unable to check library access.' }, 503);
  const grants = await grantResponse.json();
  if (Array.isArray(grants) && plans.some(p => p.name === grants[0]?.plan)) return json({ plan: grants[0].plan, source: 'manual' });
  const key = Deno.env.get('WHOP_API_KEY');
  if (!key) return json({ error: 'Subscription verification is temporarily unavailable.' }, 503);
  for (const plan of plans) {
    const url = new URL('https://api.whop.com/api/v1/members');
    url.searchParams.set('account_id', 'biz_w6DIepX7wBObs3');
    url.searchParams.set('query', email); url.searchParams.set('membership_status', 'active');
    url.searchParams.append('product_ids', plan.product); url.searchParams.set('first', '100');
    const response = await fetch(url, { headers: { Authorization: `Bearer ${key}`, Accept: 'application/json', 'Api-Version-Date': '2026-12-09-1' } });
    if (!response.ok) return json({ error: 'Subscription verification is temporarily unavailable.' }, 503);
    const result = await response.json();
    if (!Array.isArray(result.data)) return json({ error: 'Subscription verification is temporarily unavailable.' }, 503);
    if (result.data.some((member: { email?: string }) => typeof member.email === 'string' && member.email.trim().toLowerCase() === email)) return json({ plan: plan.name, source: 'whop' });
    if (result.page_info?.has_next_page) return json({ error: 'Unable to verify your subscription automatically. Please contact support.' }, 503);
  }
  return json({ plan: null });
});

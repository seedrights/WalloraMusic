// Look up access by a user-supplied checkout email. This does not verify email ownership.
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
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!base || !service) return json({ error: 'Subscription verification is temporarily unavailable.' }, 503);
  let body: { email?: string };
  try { body = await req.json(); } catch { return json({ error: 'Enter your checkout email.' }, 400); }
  const email = typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) return json({ error: 'Enter a valid checkout email.' }, 400);
  const grantUrl = new URL(`${base}/rest/v1/library_grants`);
  grantUrl.searchParams.set('select', 'plan'); grantUrl.searchParams.set('email', `eq.${email}`); grantUrl.searchParams.set('limit', '1');
  const grantResponse = await fetch(grantUrl, { headers: { apikey: service, Authorization: `Bearer ${service}` } });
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

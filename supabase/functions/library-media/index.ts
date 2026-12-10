import catalog from './catalog.json' with { type: 'json' };
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, apikey, content-type, x-client-info', 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Cache-Control': 'no-store' };
const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
Deno.serve(async (req: Request) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  if (req.method !== 'POST') return json({ error: 'Method not allowed' }, 405);
  const base = Deno.env.get('SUPABASE_URL'), anon = Deno.env.get('SUPABASE_ANON_KEY'), service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'), auth = req.headers.get('Authorization');
  if (!base || !anon || !service || !auth?.startsWith('Bearer ')) return json({ error: 'Sign in first.' }, 401);
  let body: { id?: string; action?: string; email?: string };
  try { body = await req.json(); } catch { return json({ error: 'Invalid request.' }, 400); }
  if (body.action !== 'play' && body.action !== 'download') return json({ error: 'Invalid action.' }, 400);
  const item = catalog.find(x => x.id === body.id);
  if (!item) return json({ error: 'Sound not found.' }, 404);
  const access = await fetch(`${base}/functions/v1/email-access`, { method: 'POST', headers: { apikey: anon, Authorization: auth, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: body.email }) });
  if (!access.ok) return json({ error: 'Unable to verify subscription.' }, access.status === 401 ? 401 : 503);
  const { plan } = await access.json();
  if (!['Club', 'House', 'Vibe'].includes(plan)) return json({ error: 'An active subscription is required.' }, 403);
  if (body.action === 'download' && !['House','Vibe'].includes(plan)) return json({ error: 'Downloads are available with House or Vibe.' }, 403);
  const urls: string[] = [];
  for (const part of item.parts) {
    const response = await fetch(`${base}/storage/v1/object/sign/wallora-audio/originals/${encodeURIComponent(part)}`, { method: 'POST', headers: { apikey: service, Authorization: `Bearer ${service}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ expiresIn: 300 }) });
    if (!response.ok) return json({ error: 'This file is not available yet.' }, 503);
    const data = await response.json();
    if (!data.signedURL) return json({ error: 'This file is not available yet.' }, 503);
    urls.push(`${base}/storage/v1${data.signedURL}`);
  }
  return json({ urls, filename: item.filename, format: item.format });
});

const base = 'https://fzypdnboamrzivxyunqr.supabase.co';
const publicKey = 'sb_publishable_AzTjsFIhtiPoT3tYZqoDYQ_dQk6jo9Q';
let token = '';
let section = 'subscriptions';
let tier = 'Club';
let paymentQuery = '';
let subscriptionCursor = null;
let paymentCursor = null;
let requestGeneration = 0;
const $ = selector => document.querySelector(selector);
const status = $('#status');

async function api(body) {
  const response = await fetch(`${base}/functions/v1/admin-whop`, { method: 'POST', headers: { apikey: publicKey, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Unable to load records.');
  return data;
}
function textNode(tag, value, className) { const el = document.createElement(tag); if (className) el.className = className; el.textContent = value; return el; }
function valueOf(value) { if (value == null || value === '') return '—'; if (typeof value === 'object') return value.email || value.name || value.title || value.id || '—'; return String(value); }
function renderRecords(target, records, kind, append) {
  if (!append) target.replaceChildren();
  if (!records.length && !append) { target.append(textNode('p', kind === 'grants' ? 'No manual access records yet.' : 'No records found.', 'empty-state')); return; }
  records.forEach(record => {
    const item = document.createElement('article'); item.className = 'record';
    if (kind === 'grants') {
      item.append(textNode('strong', valueOf(record.email)), textNode('span', `${valueOf(record.plan)} · Manual access`, 'record-meta'));
    } else {
      const person = record.email || record.member?.email || record.user?.email || record.customer?.email || record.member_id || record.user_id || record.id;
      item.append(textNode('strong', valueOf(person)));
      const details = [record.status ? `Status: ${valueOf(record.status)}` : '', record.product?.title || record.product_id || '', record.created_at ? `Created: ${new Date(record.created_at).toLocaleDateString()}` : ''].filter(Boolean).join(' · ');
      item.append(textNode('span', details || valueOf(record.id), 'record-meta'));
      const detail = document.createElement('details'); const summary = textNode('summary', 'View record details'); const pre = document.createElement('pre'); pre.textContent = JSON.stringify(record, null, 2); detail.append(summary, pre); item.append(detail);
    }
    target.append(item);
  });
}
async function load(resource, { append = false } = {}) {
  const generation = ++requestGeneration;
  const isMemberships = resource === 'memberships';
  const target = isMemberships ? $('#subscription-records') : $('#payment-records');
  const more = isMemberships ? $('#subscriptions-more') : $('#payments-more');
  const cursor = isMemberships ? subscriptionCursor : paymentCursor;
  const body = { resource, ...(isMemberships ? { plan: tier } : { query: paymentQuery }), ...(append && cursor ? { after: cursor } : {}) };
  status.textContent = 'Loading records…'; more.hidden = true;
  try {
    const result = await api(body); if (generation !== requestGeneration) return;
    const records = Array.isArray(result.data) ? result.data : [];
    renderRecords(target, records, resource, append);
    const next = result.page_info?.has_next_page ? result.page_info.end_cursor : null;
    if (isMemberships) subscriptionCursor = next; else paymentCursor = next;
    more.hidden = !next; status.textContent = records.length ? `${records.length} records loaded.` : 'No records found.';
  } catch (error) { if (generation === requestGeneration) status.textContent = error.message || 'Unable to load records.'; }
}
async function loadGrants() {
  try { const result = await api({ resource: 'grants' }); renderRecords($('#grant-records'), Array.isArray(result.data) ? result.data.filter(record => record.plan === tier) : [], 'grants', false); }
  catch (error) { status.textContent = error.message || 'Unable to load access records.'; }
}
$('#login-form').addEventListener('submit', async event => {
  event.preventDefault(); $('#login-message').textContent = 'Signing in…';
  try {
    const response = await fetch(`${base}/auth/v1/token?grant_type=password`, { method: 'POST', headers: { apikey: publicKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: $('#email').value.trim(), password: $('#password').value }) });
    const result = await response.json(); if (!response.ok || !result.access_token) throw new Error('Sign-in failed. Check your account credentials.');
    token = result.access_token; $('#password').value = ''; $('#login-panel').hidden = true; $('#dashboard').hidden = false; $('#signout').hidden = false;
    await Promise.all([load('memberships'), loadGrants()]);
  } catch (error) { $('#login-message').textContent = error.message || 'Could not sign in.'; }
});
$('#signout').addEventListener('click', async () => {
  const current = token; token = ''; ++requestGeneration; $('#dashboard').hidden = true; $('#login-panel').hidden = false; $('#signout').hidden = true; $('#password').value = ''; $('#login-message').textContent = 'Signed out.';
  $('#subscription-records').replaceChildren(); $('#payment-records').replaceChildren(); $('#grant-records').replaceChildren();
  if (current) await fetch(`${base}/auth/v1/logout`, { method: 'POST', headers: { apikey: publicKey, Authorization: `Bearer ${current}` } }).catch(() => {});
});
document.querySelectorAll('.main-tab').forEach(button => button.addEventListener('click', () => {
  section = button.dataset.section; document.querySelectorAll('.main-tab').forEach(item => { const active = item === button; item.classList.toggle('active', active); item.setAttribute('aria-pressed', active); });
  $('#subscriptions-section').hidden = section !== 'subscriptions'; $('#payments-section').hidden = section !== 'payments'; load(section === 'subscriptions' ? 'memberships' : 'payments');
}));
document.querySelectorAll('.tier-tab').forEach(button => button.addEventListener('click', () => {
  tier = button.dataset.tier; subscriptionCursor = null; $('#membership-title').textContent = `${tier} memberships`; $('#grant-plan').value = tier;
  document.querySelectorAll('.tier-tab').forEach(item => { const active = item === button; item.classList.toggle('active', active); item.setAttribute('aria-pressed', active); });
  load('memberships'); loadGrants();
}));
$('#refresh').addEventListener('click', () => { load(section === 'subscriptions' ? 'memberships' : 'payments'); if (section === 'subscriptions') loadGrants(); });
$('#subscriptions-more').addEventListener('click', () => load('memberships', { append: true }));
$('#payments-more').addEventListener('click', () => load('payments', { append: true }));
$('#payment-search').addEventListener('submit', event => { event.preventDefault(); paymentQuery = $('#payment-query').value.trim(); paymentCursor = null; load('payments'); });
$('#payment-clear').addEventListener('click', () => { $('#payment-query').value = ''; paymentQuery = ''; paymentCursor = null; load('payments'); });
$('#grants-refresh').addEventListener('click', loadGrants);
$('#grant-form').addEventListener('submit', async event => {
  event.preventDefault(); status.textContent = 'Saving access…';
  try { await api({ resource: 'grant', email: $('#grant-email').value.trim(), plan: $('#grant-plan').value }); $('#grant-email').value = ''; await loadGrants(); status.textContent = 'Manual access saved.'; }
  catch (error) { status.textContent = error.message || 'Unable to save access.'; }
});

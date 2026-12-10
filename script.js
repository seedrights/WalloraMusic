const sounds = [
  { title: 'Funny Moments', category: 'Effects', detail: 'Playful & unexpected', art: 'funny', glyph: '☺' },
  { title: 'Lights On', category: 'Effects', detail: 'Bright sparks & switches', art: 'lights', glyph: '✳' },
  { title: 'Laser Beam', category: 'Effects', detail: 'Sci-fi zaps & pulses', art: 'laser', glyph: '✦' },
  { title: 'Falling Down', category: 'Effects', detail: 'Drops, slips & tumbles', art: 'falling', glyph: '↘' },
  { title: 'Pop & Bounce', category: 'Effects', detail: 'Little sounds, big personality', art: 'pop', glyph: '●' },
  { title: 'Whoosh!', category: 'Effects', detail: 'Movement & transitions', art: 'whoosh', glyph: '〰' },
  { title: 'After the Glow', category: 'Editing', detail: 'Warm & atmospheric', art: 'glow', glyph: '◒' },
  { title: 'Neon Dreams', category: 'Editing', detail: 'Late-night electronic', art: 'neon', glyph: '✧' },
  { title: 'Slow Horizons', category: 'Editing', detail: 'Calm & cinematic', art: 'horizon', glyph: '◡' },
  { title: 'Golden Hour', category: 'Editing', detail: 'Sun-soaked moments', art: 'golden', glyph: '☼' },
  { title: 'Somewhere Else', category: 'Editing', detail: 'Travel & discovery', art: 'elsewhere', glyph: '✳' },
  { title: 'Blue Hour', category: 'Editing', detail: 'Soft after-dark energy', art: 'blue', glyph: '☾' },
  { title: 'Good Days', category: 'Editing', detail: 'Feel-good edits', art: 'good', glyph: '✿' },
  { title: 'In Motion', category: 'Editing', detail: 'Rhythm for the rush', art: 'motion', glyph: '➜' }
];
const catalog = document.querySelector('#library-catalog');
const dialog = document.querySelector('#access-dialog');
let selectedSound = '';
let inquiryEmail = '';
let libraryPlan = null;
let libraryToken = '';
let activeFilter = 'All';
function renderSounds(filter = 'All') {
  activeFilter = filter;
  const categories = filter === 'All' ? ['Effects', 'Editing'] : [filter];
  catalog.innerHTML = categories.map(category => `<section class="sound-section"><div class="catalog-heading"><span>${category}</span><span>${category === 'Effects' ? 'SOUND EFFECTS FOR EVERY MOMENT' : 'MUSIC FOR YOUR NEXT EDIT'}</span></div><div class="sound-grid">${sounds.filter(sound => sound.category === category).map(sound => `<button class="mood-card sound-button" type="button" data-sound="${sound.title}"><div class="mood-image album-art ${sound.art}"><span class="album-brand">WALLORA / ${category.toUpperCase()}</span><span class="album-glyph" aria-hidden="true">${sound.glyph}</span><span class="album-title">${sound.title}</span><span class="album-corner">✳</span></div><div class="mood-info"><div><span>${sound.category}</span><h3>${sound.title}</h3><p>${sound.detail}</p></div><span class="mood-symbol" aria-hidden="true">↗</span></div></button>`).join('')}</div></section>`).join('');
}
renderSounds();
document.querySelectorAll('.filter').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.filter').forEach(item => { item.classList.toggle('active', item === button); item.setAttribute('aria-pressed', item === button); });
  renderSounds(button.dataset.filter);
}));
catalog.addEventListener('click', event => {
  const button = event.target.closest('[data-sound]');
  if (!button) return;
  selectedSound = button.dataset.sound;
  if (libraryPlan) { document.querySelector('#library-status').textContent = 'Audio files are coming soon. Your ' + libraryPlan + ' access is active.'; return; }
  document.querySelector('#selected-sound').textContent = selectedSound;
  document.querySelector('#access-email').value = inquiryEmail;
  dialog.showModal();
});
dialog.querySelector('.dialog-close').addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => { if (event.target === dialog) dialog.close(); });
document.querySelector('#access-form').addEventListener('submit', event => {
  event.preventDefault();
  inquiryEmail = document.querySelector('#access-email').value.trim();
  dialog.close();
  const planPanel = document.querySelector('#order');
  document.querySelectorAll('.mobile-section-button').forEach(item => { const active = item.dataset.panel === 'order'; item.classList.toggle('active', active); item.setAttribute('aria-pressed', active); });
  document.querySelectorAll('.panel').forEach(panel => panel.classList.toggle('mobile-active', panel === planPanel));
  planPanel.scrollTo({ top: 0, behavior: 'smooth' });
  document.querySelector('#checkout-title').focus({ preventScroll: true });
});
document.querySelectorAll('.mobile-section-button').forEach(button => button.addEventListener('click', () => {
  document.querySelectorAll('.mobile-section-button').forEach(item => { item.classList.toggle('active', item === button); item.setAttribute('aria-pressed', item === button); });
  document.querySelectorAll('.panel').forEach(panel => panel.classList.toggle('mobile-active', panel.id === button.dataset.panel));
}));
document.querySelector('#year').textContent = new Date().getFullYear();

// The publishable key is intended for browser use; access is enforced server-side.
const supabaseUrl = 'https://fzypdnboamrzivxyunqr.supabase.co';
const supabasePublicKey = 'sb_publishable_AzTjsFIhtiPoT3tYZqoDYQ_dQk6jo9Q';

const libraryLoginDialog = document.querySelector('#library-login-dialog');
const libraryStatus = document.querySelector('#library-status');
document.querySelector('#library-signin').addEventListener('click', () => libraryLoginDialog.showModal());
libraryLoginDialog.querySelector('.dialog-close').addEventListener('click', () => libraryLoginDialog.close());
libraryLoginDialog.addEventListener('click', event => { if (event.target === libraryLoginDialog) libraryLoginDialog.close(); });
document.querySelector('#library-login-form').addEventListener('submit', async event => {
  event.preventDefault();
  const message = document.querySelector('#library-login-message'); message.textContent = 'Sending…';
  try {
    const redirect = new URL('index.html', window.location.href); redirect.hash = ''; redirect.search = '';
    const response = await fetch(`${supabaseUrl}/auth/v1/otp?redirect_to=${encodeURIComponent(redirect.href)}`, { method: 'POST', headers: { apikey: supabasePublicKey, 'Content-Type': 'application/json' }, body: JSON.stringify({ email: document.querySelector('#library-email').value.trim(), create_user: true }) });
    if (!response.ok) throw new Error('Could not send a sign-in link. Please try again later.');
    message.textContent = 'Check your email for a sign-in link.';
  } catch (error) { message.textContent = error.message || 'Could not send a sign-in link.'; }
});
async function checkLibraryAccess(token) {
  libraryStatus.textContent = 'Checking subscription…';
  try {
    const response = await fetch(`${supabaseUrl}/functions/v1/library-access`, { method: 'POST', headers: { apikey: supabasePublicKey, Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }, body: '{}' });
    const result = await response.json(); if (!response.ok) throw new Error(result.error || 'Unable to check your access.');
    libraryPlan = result.plan; libraryToken = token;
    document.querySelector('#library-signin').hidden = true; document.querySelector('#library-signout').hidden = false;
    libraryStatus.textContent = libraryPlan ? `${libraryPlan} access active. Audio files are coming soon.` : 'No active subscription found for this email.';
    renderSounds(activeFilter);
  } catch (error) { libraryStatus.textContent = error.message || 'Unable to check your access.'; }
}
document.querySelector('#library-signout').addEventListener('click', async () => {
  if (libraryToken) await fetch(`${supabaseUrl}/auth/v1/logout`, { method: 'POST', headers: { apikey: supabasePublicKey, Authorization: `Bearer ${libraryToken}` } }).catch(() => {});
  libraryToken = ''; libraryPlan = null; document.querySelector('#library-signin').hidden = false; document.querySelector('#library-signout').hidden = true;
  libraryStatus.textContent = 'Sign in with your checkout email to check access.'; renderSounds(activeFilter);
});
const authFragment = new URLSearchParams(window.location.hash.slice(1));
if (authFragment.has('access_token')) { const token = authFragment.get('access_token'); history.replaceState(null, '', location.pathname + location.search); checkLibraryAccess(token); }

const recordButton = document.querySelector('#record-interactive');
recordButton.addEventListener('click', () => {
  const oldFlash = recordButton.querySelector('.record-flash');
  const nextFlash = oldFlash.cloneNode(false);
  nextFlash.classList.add('is-active');
  oldFlash.replaceWith(nextFlash);
  if (typeof navigator.vibrate === 'function') navigator.vibrate(35);
});

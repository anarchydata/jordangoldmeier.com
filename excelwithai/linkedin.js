(() => {
  'use strict';

  const key = 'excelwithai.linkedinConsent';
  const partner = '11554609';
  const src = 'https://snap.licdn.com/li.lms-analytics/insight.min.js';

  function startInsight() {
    window._linkedin_partner_id = partner;
    const ids = window._linkedin_data_partner_ids = window._linkedin_data_partner_ids || [];
    if (!ids.includes(partner)) ids.push(partner);
    if (document.querySelector('script[src="' + src + '"]')) return;
    if (!window.lintrk) {
      window.lintrk = (a, b) => window.lintrk.q.push([a, b]);
      window.lintrk.q = [];
    }
    const script = document.createElement('script');
    script.async = true;
    script.src = src;
    document.head.append(script);
  }

  const row = document.getElementById('linkedin-consent');
  const button = document.getElementById('linkedin-opt-in');
  if (!row || !button) return;

  function storedConsent() {
    try { return localStorage.getItem(key) === 'Allow'; }
    catch { return false; }
  }

  // Reload on withdrawal so the third-party script can no longer collect events.
  function revoke() {
    for (const name of ['li_fat_id', 'ln_or', 'ln_fatsid']) {
      document.cookie = name + '=; Max-Age=0; Path=/; Secure';
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname + '; Secure';
    }
    location.reload();
  }

  let consent = false;
  function apply(allowed) {
    consent = allowed;
    button.textContent = allowed ? 'Withdraw consent' : 'Accept cookies';
    if (allowed) startInsight();
    else if (document.querySelector('script[src="' + src + '"]')) revoke();
  }

  button.addEventListener('click', () => {
    const allowed = !consent;
    try { localStorage.setItem(key, allowed ? 'Allow' : 'Decline'); } catch {}
    apply(allowed);
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(storedConsent());
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) apply(storedConsent());
  });
  apply(storedConsent());
  row.hidden = false;
})();

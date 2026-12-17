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

  const banner = document.getElementById('linkedin-consent');
  const accept = document.getElementById('linkedin-opt-in');
  const decline = document.getElementById('linkedin-opt-out');
  const saved = document.getElementById('cookie-choice');
  const settings = document.getElementById('cookie-settings');

  function storedChoice() {
    try { return localStorage.getItem(key); }
    catch { return null; }
  }

  // A reload stops the Insight script after consent is withdrawn.
  function revoke() {
    for (const name of ['li_fat_id', 'ln_or', 'ln_fatsid']) {
      document.cookie = name + '=; Max-Age=0; Path=/; Secure';
      document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname + '; Secure';
    }
    location.reload();
  }

  let allowed = false;
  function apply(choice) {
    const previous = allowed;
    allowed = choice === 'Allow';
    banner.hidden = allowed || choice === 'Decline';
    saved.hidden = !banner.hidden;
    settings.textContent = allowed ? 'Withdraw cookie consent' : 'Cookie settings';
    if (allowed) startInsight();
    else if (previous) revoke();
  }

  function choose(choice) {
    try { localStorage.setItem(key, choice); } catch {}
    apply(choice);
  }

  accept.addEventListener('click', () => choose('Allow'));
  decline.addEventListener('click', () => choose('Decline'));
  settings.addEventListener('click', () => {
    if (allowed) {
      choose('Decline');
      return;
    }
    banner.hidden = false;
    saved.hidden = true;
    banner.scrollIntoView({block:'start'});
    accept.focus({preventScroll:true});
  });
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) apply(storedChoice());
  });
  window.addEventListener('pageshow', event => {
    if (event.persisted) apply(storedChoice());
  });
  apply(storedChoice());
})();

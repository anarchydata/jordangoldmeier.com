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

  function init() {
    const container = document.getElementById('linkedin-consent');
    if (!container || container.childElementCount) return;
    let choice;
    try { choice = localStorage.getItem(key); } catch {}
    const panel = document.createElement('div');
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', 'Advertising cookies');
    panel.style.cssText = 'position:fixed;z-index:20;bottom:12px;left:50%;transform:translateX(-50%);width:max-content;max-width:calc(100% - 24px);display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:10px 16px;padding:12px 16px;background:var(--paper);color:var(--ink);border:1px solid var(--border);border-radius:8px;box-shadow:0 2px 12px #0b20161a;font-size:14px;line-height:1.45';
    panel.innerHTML = '<span>Allow <a href="https://www.linkedin.com/legal/cookie-policy" target="_blank" rel="noopener noreferrer" style="text-decoration:underline">LinkedIn cookies</a> to measure ad performance?</span>';
    const actions = document.createElement('div');
    actions.style.cssText = 'display:flex;gap:10px';
    const settings = document.createElement('button');
    settings.type = 'button';
    settings.textContent = 'Cookie settings';
    settings.style.cssText = 'display:block;margin-left:var(--pad);color:var(--paper);font-size:14px;line-height:1.5;text-decoration:underline;text-underline-offset:3px';
    container.style.cssText = 'background:var(--forest);padding-bottom:18px';
    const show = () => { container.append(panel); actions.firstChild.focus({preventScroll:true}); };
    settings.addEventListener('click', show);
    container.append(settings);
    for (const label of ['Decline', 'Allow']) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = label;
      button.style.cssText = 'border:1px solid currentColor;padding:6px 12px;border-radius:5px';
      button.addEventListener('click', () => {
        const previous = choice;
        choice = label;
        try { localStorage.setItem(key, choice); } catch {}
        panel.remove();
        if (choice === 'Allow') startInsight();
        else if (previous === 'Allow') {
          for (const name of ['li_fat_id', 'ln_or', 'ln_fatsid']) {
            document.cookie = name + '=; Max-Age=0; Path=/; Secure';
            document.cookie = name + '=; Max-Age=0; Path=/; Domain=' + location.hostname + '; Secure';
          }
          location.reload();
        }
      });
      actions.append(button);
    }
    panel.append(actions);
    if (choice === 'Allow') startInsight();
    else if (choice !== 'Decline') container.append(panel);
  }

  if (document.readyState === 'complete') init();
  else window.addEventListener('load', init, { once: true });
})();

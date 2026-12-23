// Public, non-secret runtime configuration. Never put credentials here.
window.SS_CONFIG = Object.assign({
  // Base URL of the forms API. In production CloudFront routes /api/* to API Gateway, so '/api' is correct.
  // Leave '' while previewing locally: forms will then report that the service is not connected (no fake success).
  apiBase: '',
  // 'netlify' posts to Netlify Forms (works on any *.netlify.app or custom domain once deployed). '' = not connected.
  formsProvider: (location.protocol === 'file:' ? '' : 'netlify'),
  // 'upcoming' | 'open' | 'closed' — drives every nomination button and the /nominate-now page.
  nominationStatus: 'closed',
  nominationYear: 2026,
  // Nominations are collected by the organization's existing external form (not stored by this site).
  nominationFormUrl: 'https://forms.canadiansme.ca/sheandsuccess2026-nominate-a-small-business',
  contactEmail: 'info@sheandsuccess.ca',
  sponsorshipDeck: 'assets/docs/she-and-success-sponsorship-deck-2026.pdf',
  // Hosted on DocSend by the organization; not downloadable for migration (see docs/CONTENT_REVIEW.md).
  mediaKitUrl: 'https://docsend.com/v/yzwq9/sheandsuccess-media-kit'
}, window.SS_CONFIG_OVERRIDE || {});

window.SSForms = {
  validEmail: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v || '').trim()); },
  validPhone: function (v) { return !v || /^[+()\d\s.-]{7,20}$/.test(String(v).trim()); },
  netlify: async function (kind, payload) {
    var body = new URLSearchParams();
    body.append('form-name', kind);
    body.append('page', location.pathname);
    Object.keys(payload).forEach(function (k) { var v = payload[k]; body.append(k, v === true ? 'yes' : v === false ? 'no' : String(v == null ? '' : v)); });
    var res;
    try { res = await fetch('/', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: body.toString() }); }
    catch (err) { var n = new Error('We could not reach the server. Check your connection and try again.'); n.code = 'network'; throw n; }
    if (!res.ok) { var f = new Error(res.status === 404 ? 'Our form service is not set up yet. Please email ' + (window.SS_CONFIG || {}).contactEmail + ' instead.' : 'Something went wrong. Please try again.'); f.code = res.status; throw f; }
    return { ok: true };
  },
  submit: async function (kind, payload) {
    var cfg = window.SS_CONFIG || {};
    if (cfg.formsProvider === 'netlify') return window.SSForms.netlify(kind, payload);
    if (!cfg.apiBase) {
      var e = new Error('Our form service is not connected in this environment. Please email ' + cfg.contactEmail + ' instead.');
      e.code = 'not-configured'; throw e;
    }
    var res;
    try {
      res = await fetch(cfg.apiBase.replace(/\/$/, '') + '/forms/' + kind, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.assign({ page: location.pathname }, payload))
      });
    } catch (err) {
      var n = new Error('We could not reach the server. Check your connection and try again.'); n.code = 'network'; throw n;
    }
    var body = {}; try { body = await res.json(); } catch (x) {}
    if (!res.ok) {
      var f = new Error(body.message || 'Something went wrong. Please try again.');
      f.fields = body.fields || {}; f.code = res.status; throw f;
    }
    return body;
  }
};

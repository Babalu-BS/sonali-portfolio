// Sends website enquiries to the Colour Beats inbox and an auto-reply to the sender,
// through Microsoft Graph as events@colourbeats.world.
// Secrets are NOT in code. Set these in Azure Portal > Static Web App > Environment variables:
//   GRAPH_TENANT_ID, GRAPH_CLIENT_ID, GRAPH_CLIENT_SECRET, MAIL_FROM (events@colourbeats.world)
const { teamEmail, autoReply } = require('./templates');

const LIMITS = { name: 100, email: 200, phone: 40, company: 150, kind: 40, type: 80, date: 20, guests: 10, services: 600, message: 3000 };
const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').trim().slice(0, max);
const isEmail = e => /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]{2,}$/.test(e);

async function graphToken() {
  const { GRAPH_TENANT_ID: t, GRAPH_CLIENT_ID: id, GRAPH_CLIENT_SECRET: secret } = process.env;
  const r = await fetch(`https://login.microsoftonline.com/${t}/oauth2/v2.0/token`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ client_id: id, client_secret: secret, grant_type: 'client_credentials', scope: 'https://graph.microsoft.com/.default' })
  });
  if (!r.ok) { const j = await r.json().catch(() => ({})); throw new Error(`token ${r.status} AADSTS${(j.error_codes || [])[0] || ''}`); }
  return (await r.json()).access_token;
}

async function send(token, from, message) {
  const r = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(from)}/sendMail`, {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({ message, saveToSentItems: true })
  });
  if (!r.ok) throw new Error(`sendMail ${r.status} ${await r.text()}`);
}

module.exports = async function (context, req) {
  const reply = (status, body) => { context.res = { status, headers: { 'content-type': 'application/json' }, body }; };
  const b = req.body || {};
  if (b.website) return reply(200, { ok: true }); // honeypot: bots fill this hidden field
  const d = {};
  for (const k in LIMITS) d[k] = clean(b[k], LIMITS[k]);
  if (!d.name || !isEmail(d.email) || (!d.message && !d.services && d.kind !== 'Enquiry')) {
    return reply(400, { ok: false, error: 'Please add your name, a valid email and a few details.' });
  }
  const from = process.env.MAIL_FROM;
  if (!from || !process.env.GRAPH_CLIENT_SECRET) {
    context.log.error('Mail settings missing');
    return reply(503, { ok: false, error: 'Our form is being set up. Please email events@colourbeats.world.' });
  }
  try {
    const token = await graphToken();
    const team = teamEmail(d);
    await send(token, from, {
      subject: team.subject,
      body: { contentType: 'HTML', content: team.html },
      toRecipients: [{ emailAddress: { address: from } }],
      replyTo: [{ emailAddress: { address: d.email, name: d.name } }]
    });
    const ar = autoReply(d);
    await send(token, from, {
      subject: ar.subject,
      body: { contentType: 'HTML', content: ar.html },
      toRecipients: [{ emailAddress: { address: d.email, name: d.name } }]
    });
    reply(200, { ok: true });
  } catch (e) {
    context.log.error(e.message);
    // ref: short, non-sensitive failure code (e.g. "token 401", "sendMail 404") to help diagnose
    const ref = String(e.message).match(/^(token \d{3} AADSTS\d*|sendMail \d{3})/)?.[0] || 'error';
    reply(502, { ok: false, ref, error: 'Sorry, sending failed. Please email events@colourbeats.world.' });
  }
};

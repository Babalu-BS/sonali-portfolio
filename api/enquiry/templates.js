// Email templates for website enquiries. Edit wording here.
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const wrap = inner => `<div style="font-family:Arial,Helvetica,sans-serif;font-size:15px;line-height:1.6;color:#111012;max-width:600px">${inner}
<p style="margin-top:28px;color:#5f5b60;font-size:13px;border-top:1px solid #e6e3e6;padding-top:14px"><b style="color:#111012">Colour <span style="color:#e8384f;font-style:italic">Beats</span></b> · Events, Art &amp; Celebrations · Dubai, UAE<br><a href="https://www.colourbeats.world" style="color:#e8384f">www.colourbeats.world</a> · events@colourbeats.world</p></div>`;

function teamEmail(d) {
  const rows = [['Type', d.kind], ['Name', d.name], ['Email', d.email], ['Phone', d.phone], ['Company', d.company], ['Event type', d.type], ['Event date', d.date], ['Guests', d.guests], ['Services', d.services], ['Message', d.message]]
    .filter(([, v]) => v)
    .map(([k, v]) => `<tr><td style="padding:6px 12px 6px 0;color:#5f5b60;vertical-align:top;white-space:nowrap">${k}</td><td style="padding:6px 0">${esc(v).replace(/\n/g, '<br>')}</td></tr>`).join('');
  return {
    subject: `New website ${d.kind === 'Join the crew' ? 'crew application' : 'enquiry'}: ${d.name}${d.type ? ' · ' + d.type : ''}`,
    html: wrap(`<p>New message from the website. Press Reply to answer ${esc(d.name)} directly.</p><table style="border-collapse:collapse">${rows}</table>`)
  };
}

function autoReply(d) {
  const first = esc(d.name.split(/\s+/)[0]);
  if (d.kind === 'Join the crew') {
    return {
      subject: 'Thanks for your interest in joining Colour Beats',
      html: wrap(`<p>Hi ${first},</p><p>Thank you for wanting to join the Colour Beats crew. We've received your details and will review them carefully.</p><p>If your skills match an upcoming event, Sonali or one of the team will contact you. If you have a portfolio, photos or videos of your work, just reply to this email with a link.</p><p>Warm regards,<br>Sonali<br>Founder, Colour Beats</p>`)
    };
  }
  return {
    subject: 'We got your message · Colour Beats',
    html: wrap(`<p>Hi ${first},</p><p>Thank you for contacting Colour Beats. We've received your enquiry${d.type ? ` about your <b>${esc(d.type.toLowerCase())}</b>` : ''}${d.date ? ` on <b>${esc(d.date)}</b>` : ''}, and we'll get back to you within one working day with ideas and availability.</p><p>To speed things up, you can reply to this email with your venue, budget range or any inspiration photos.</p><p>Warm regards,<br>Sonali<br>Founder and lead planner, Colour Beats</p>`)
  };
}

module.exports = { teamEmail, autoReply };

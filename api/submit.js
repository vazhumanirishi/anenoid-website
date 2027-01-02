/* POST /api/submit: every form on the site comes here.
   It checks the fields, stops obvious spam, saves the row in Supabase (visitors may only add rows there),
   and emails a notice to the team. If the email cannot be sent, the row is still saved.

   Environment (Vercel → Settings → Environment Variables):
     SUPABASE_URL (or VITE_SUPABASE_URL)             the project URL
     SUPABASE_ANON_KEY                                the publishable key (never the secret key)
     SMTP_USER, SMTP_PASS                             the Zoho mailbox that sends the notices, and its app password
     SMTP_HOST (default smtp.zoho.in), NOTIFY_TO (default vazhumanirishi@anenoid.com)            */
import nodemailer from 'nodemailer';

const SB_URL = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').replace(/\/$/, '');
const SB_KEY = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();
const NOTIFY_TO = process.env.NOTIFY_TO || 'vazhumanirishi@anenoid.com';
const ALLOWED = [/^https:\/\/(www\.)?anenoid\.com$/, /^https:\/\/[a-z0-9-]+\.vercel\.app$/, /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/];
const EMAIL = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[a-z]{2,}$/i;
const FINISHES = ['Midnight Black', 'Walnut & Black', 'Graphite & Black', 'Chalk White', 'Ink Blue & White', 'Champagne', 'Espresso & Champagne', 'Deep Olive & Champagne'];
const WANTS = { delete: 'Delete my data', stop: 'Unsubscribe from emails', see: 'Access my data', correct: 'Correct my data' };
const TOPICS = ['HaloWing', 'My reservation', 'A complaint', 'Business or press', 'Something else'];

/* a few sends a minute from one address is plenty for a person; this is per server instance, a first line only */
const seen = new Map();
function tooMany(ip) {
  const now = Date.now(), list = (seen.get(ip) || []).filter((t) => now - t < 10 * 60e3);
  list.push(now); seen.set(ip, list);
  if (seen.size > 5000) seen.clear();
  return list.length > 12;
}

const clean = (v, max) => String(v ?? '').replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').trim().slice(0, max);

async function readBody(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  let raw = typeof req.body === 'string' ? req.body : '';
  if (!raw) { for await (const chunk of req) { raw += chunk; if (raw.length > 20000) break; } }
  const type = String(req.headers['content-type'] || '');
  if (type.includes('application/json')) { try { return JSON.parse(raw || '{}'); } catch { return {}; } }
  return Object.fromEntries(new URLSearchParams(raw));
}

async function insert(table, row) {
  const headers = { apikey: SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=minimal' };
  if (SB_KEY.startsWith('eyJ')) headers.Authorization = `Bearer ${SB_KEY}`; // legacy anon key; the publishable key goes in apikey only
  const r = await fetch(`${SB_URL}/rest/v1/${table}`, { method: 'POST', headers, body: JSON.stringify(row) });
  if (r.ok) return 'saved';
  const text = await r.text();
  if (r.status === 409 || text.includes('23505')) return 'already'; // the same email registered before
  throw new Error(`Supabase ${r.status}: ${text.slice(0, 300)}`);
}

let mailer = null;
async function notify(subject, lines, replyTo) {
  if (!process.env.SMTP_USER || !process.env.SMTP_PASS) return 'not set up';
  mailer ||= nodemailer.createTransport({ host: process.env.SMTP_HOST || 'smtp.zoho.in', port: 465, secure: true, auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } });
  await mailer.sendMail({ from: `"Anenoid website" <${process.env.SMTP_USER}>`, to: NOTIFY_TO, replyTo, subject, text: lines.filter(Boolean).join('\n') + '\n\nSaved in Supabase. This notice was sent by anenoid.com.' });
  return 'sent';
}

function reply(req, res, status, body) {
  const wantsPage = !String(req.headers['content-type'] || '').includes('application/json');
  if (wantsPage) { res.statusCode = 303; res.setHeader('Location', body.ok ? '/thanks/' : '/contact/?error=1'); return res.end(); }
  res.statusCode = status; res.setHeader('Content-Type', 'application/json; charset=utf-8'); res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

export default async function handler(req, res) {
  if (req.method !== 'POST') { res.setHeader('Allow', 'POST'); return reply(req, res, 405, { ok: false, error: 'Use POST.' }); }
  const origin = req.headers.origin || '';
  if (origin && !ALLOWED.some((re) => re.test(origin))) return reply(req, res, 403, { ok: false, error: 'Not allowed.' });
  if (!SB_URL || !SB_KEY) return reply(req, res, 503, { ok: false, error: 'The form is not connected yet. Please write to info@anenoid.com.' });

  const ip = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim() || 'unknown';
  if (tooMany(ip)) return reply(req, res, 429, { ok: false, error: 'Too many requests. Please try again in a few minutes.' });

  const b = await readBody(req);
  /* spam: a hidden field people never see, and a form sent faster than a person can fill it */
  if (clean(b.website, 200) || (Number(b.elapsed) > 0 && Number(b.elapsed) < 1500)) return reply(req, res, 200, { ok: true });

  const page = clean(b.page, 200) || null;
  const email = clean(b.email, 254).toLowerCase();
  if (!EMAIL.test(email)) return reply(req, res, 400, { ok: false, error: 'Please enter a complete email address.', field: 'email' });

  try {
    if (b.kind === 'register') {
      const adult = b.adult === true || b.adult === 'on' || b.adult === 'true', agree = b.agree === true || b.agree === 'on' || b.agree === 'true';
      if (!adult) return reply(req, res, 400, { ok: false, error: 'Please confirm that you are 18 or older.', field: 'adult' });
      if (!agree) return reply(req, res, 400, { ok: false, error: 'Please tick the box so that we may email you.', field: 'agree' });
      /* the finishes they are interested in: any number, sent as a list (or one name, or names joined by commas) */
      const asked = Array.isArray(b.finish) ? b.finish : String(b.finish ?? '').split(/,\s*(?=[A-Z])/);
      const finish = FINISHES.filter((f) => asked.includes(f)).join(', ') || null;
      const saved = await insert('subscribers', { email, page, finish, adult: true, consented_at: new Date().toISOString() });
      if (saved === 'saved') await notify(`New reservation: ${email}${finish ? ` (${finish})` : ''}`, ['Someone registered for HaloWing early access.', '', `Email: ${email}`, finish && `Interested in: ${finish}`, 'Confirmed 18 or older, and agreed to launch emails.', page && `Page: ${page}`, `Time: ${new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })}`]).catch((e) => console.error('notify', e.message));
      return reply(req, res, 200, { ok: true, already: saved === 'already' });
    }

    if (b.kind === 'contact') {
      const name = clean(b.name, 120), message = clean(b.message, 5000), phone = clean(b.phone, 20) || null, topic = TOPICS.includes(b.topic) ? b.topic : 'Something else';
      if (!name) return reply(req, res, 400, { ok: false, error: 'Please enter your name.', field: 'name' });
      if (message.length < 2) return reply(req, res, 400, { ok: false, error: 'Please write your message.', field: 'message' });
      if (phone && !/^[+\d][\d\s-]{5,19}$/.test(phone)) return reply(req, res, 400, { ok: false, error: 'Please check the phone number.', field: 'phone' });
      await insert('messages', { kind: 'contact', name, email, phone, message, page, details: { topic } });
      await notify(`${topic === 'A complaint' ? 'Complaint' : 'Message'} from ${name}: ${topic}`, [`From: ${name} <${email}>`, phone && `Phone: ${phone}`, `About: ${topic}`, '', message, '', topic === 'A complaint' ? 'A complaint must be acknowledged within 48 hours.' : ''], email).catch((e) => console.error('notify', e.message));
      return reply(req, res, 200, { ok: true });
    }

    if (b.kind === 'data') {
      const want = WANTS[b.want] ? b.want : 'delete';
      await insert('messages', { kind: 'data-request', email, message: WANTS[want], page, details: { want } });
      await notify(`Data request: ${WANTS[want]} (${email})`, [`${email} asked: ${WANTS[want]}.`, '', 'Complete it within 30 days, as the privacy policy promises.', 'Subscribers are in the "subscribers" table; messages in "messages".'], email).catch((e) => console.error('notify', e.message));
      return reply(req, res, 200, { ok: true });
    }

    return reply(req, res, 400, { ok: false, error: 'Unknown form.' });
  } catch (e) {
    console.error('submit', e.message);
    return reply(req, res, 502, { ok: false, error: 'Something went wrong on our side. Please try again, or write to info@anenoid.com.' });
  }
}

'use strict';
/* Telegram bot for Voter Search BD — dependency-free (Telegram Bot API + the site's search core).
   Run: TELEGRAM_BOT_TOKEN=123:abc node bot/telegram-bot.js
   The bot reads api/districts.json (live URL, local fallback) and searches the same data as the site. */
const path = require('path');
const zlib = require('zlib');
const core = require(path.join(__dirname, '..', 'script_3_search-core.js'));

const TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const SITE = process.env.SITE_URL || 'https://facebookfack700-crypto.github.io/Bangladesh-votar-gov';
if (!TOKEN) { console.error('TELEGRAM_BOT_TOKEN দিন (BotFather থেকে)'); process.exit(1); }
const API = `https://api.telegram.org/bot${TOKEN}`;

async function tg(method, payload) {
  const r = await fetch(`${API}/${method}`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(payload || {}) });
  return r.json();
}

let CFG = null, CFG_AT = 0;
async function config() {
  if (CFG && Date.now() - CFG_AT < 5 * 60e3) return CFG;
  try { CFG = await (await fetch(`${SITE}/api/districts.json`)).json(); }
  catch (e) { CFG = JSON.parse(require('fs').readFileSync(path.join(__dirname, '..', 'api', 'districts.json'), 'utf8')); }
  CFG_AT = Date.now();
  return CFG;
}
function routeName(name, districts) {
  let best = null;
  for (const d of districts) if (d.base && name.startsWith(d.base) && (!best || d.base.length > best.base.length)) best = d;
  if (!best) return name;
  const rest = name.slice(best.base.length);
  let t = best.base;
  if (/^d\d+\.js$/.test(rest)) t = best.detBase || best.base;
  else if (/^[ivy]/.test(rest)) t = best.idxBase || best.base;
  return t + rest;
}
const env = {
  loadText: async (name) => {
    name = routeName(name, CFG.districts);
    const r = await fetch(name); if (!r.ok) throw new Error(name + ' ' + r.status);
    const t = await r.text(); const m = t.match(/="([A-Za-z0-9+/=]+)"\s*;?\s*$/);
    const b = Buffer.from(m[1], 'base64');
    let o; try { o = zlib.inflateSync(b); } catch (e) { o = zlib.inflateRawSync(b); }
    return o.toString();
  },
  loadObj: async (name) => {
    name = routeName(name, CFG.districts);
    const r = await fetch(name); if (!r.ok) return null;
    const t = (await r.text()).trim();
    return JSON.parse(t.slice(t.lastIndexOf(']=') + 2).replace(/;$/, ''));
  },
};

const searchers = {};
function searcherFor(d) { if (!searchers[d.slug]) searchers[d.slug] = { p: (async () => { const m = await (await fetch(d.meta)).text(); return core.createSearcher(env, JSON.parse(m.slice(m.indexOf('=') + 1).trim().replace(/;$/, '')), d.base); })() }; return searchers[d.slug].p; }

const bn = s => String(s == null ? '' : s).replace(/[0-9]/g, x => '০১২৩৪৫৬৭৮৯'[x]);
const HELP = `🔎 ভোটার সার্চ বট

/districts [নাম]  — জেলার তালিকা
/s <জেলা> <নাম>   — নাম দিয়ে খুঁজুন
/v <জেলা> <নম্বর>  — ভোটার নম্বর দিয়ে
/y <জেলা> <সাল>   — জন্মসাল দিয়ে
যেমন: /s dhaka করিম`;

async function findDistrict(q) {
  const cfg = await config();
  q = String(q || '').toLowerCase();
  return cfg.districts.find(d => d.slug === q) || cfg.districts.find(d => (d.bn || '').includes(q) || (d.district || '').includes(q));
}

function card(rec) {
  const r = rec.r, a = rec.a || {};
  return `👤 ${r[3]}\nপিতা: ${r[5]}\nমাতা: ${r[6]}\n${a.union_bn || ''}${a.ward ? ' · ওয়ার্ড ' + bn(a.ward) : ''}${a.upa ? ' · ' + a.upa : ''}\nজন্ম: ${r[8]}${r[10] ? ' (' + bn(r[10]) + ' বছর)' : ''}\nভোটার নং: ${r[4]}`;
}

async function handle(msg) {
  const chat = msg.chat.id;
  const text = (msg.text || '').trim();
  if (!text.startsWith('/')) return;
  const [cmd, ...rest] = text.split(/\s+/);
  if (cmd === '/start' || cmd === '/help') return tg('sendMessage', { chat_id: chat, text: HELP });
  if (cmd === '/districts') {
    const cfg = await config(); const q = rest.join(' ');
    const list = cfg.districts.filter(d => !q || d.bn.includes(q) || d.slug.includes(q.toLowerCase()));
    return tg('sendMessage', { chat_id: chat, text: list.slice(0, 30).map(d => `${d.bn} (${d.slug})`).join('\n') || 'পাইনি' });
  }
  const [dq, ...qs] = rest;
  const d = await findDistrict(dq);
  if (!d) return tg('sendMessage', { chat_id: chat, text: 'জেলা পাইনি — /districts লিখে তালিকা দেখুন' });
  const query = qs.join(' ');
  if (!query) return tg('sendMessage', { chat_id: chat, text: 'কিছু লিখুন, যেমন: /s ' + d.slug + ' করিম' });
  const s = await searcherFor(d);
  let res;
  if (cmd === '/v') res = await s.search({ vno: query.replace(/\D/g, '').slice(0, 12) });
  else if (cmd === '/y') res = await s.search({ year: query.replace(/\D/g, '') });
  else res = await s.search({ name: query });
  if (res.error) return tg('sendMessage', { chat_id: chat, text: 'ভোটার নম্বর কমপক্ষে ৬ ডিজিট দিন' });
  const out = (res.results || []).slice(0, 5).map(card).join('\n\n');
  return tg('sendMessage', { chat_id: chat, text: out || 'কিছু পাইনি' });
}

(async () => {
  console.log('bot started');
  let offset = 0;
  for (;;) {
    try {
      const r = await tg('getUpdates', { offset, timeout: 30 });
      for (const u of (r.result || [])) {
        offset = u.update_id + 1;
        if (u.message) handle(u.message).catch(e => console.error('handle error', e.message));
      }
    } catch (e) { console.error('poll error', e.message); await new Promise(r => setTimeout(r, 3000)); }
  }
})();

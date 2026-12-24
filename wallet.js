/* Voter Search Pro — ওয়ালেট / Upgrade (সার্ভার-সিঙ্ক)
   ব্যালেন্স, মেয়াদ ও পেমেন্ট রিকোয়েস্ট এখন সার্ভারে থাকে; ব্রাউজারে শুধু Coupon Code ও গোপন টোকেন। */
(function () {
  'use strict';
  var API = String(window.VS_API || '').replace(/\/+$/, '');
  var DK = 'vs_device_id', SK = 'vs_device_secret', RK = 'vs_registered_v2', CK = 'vs_cache_v2', SEEN = 'vs_seen_pay', WK = 'vs_wallet_v1', LD = 'vs_legacy_dismiss';
  var AL = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', PAY = String(window.VS_PAY_NO || '+8801873511967'), ADM = String(window.VS_ADMIN_NO || '+966551528982'), ADM_TXT = String(window.VS_ADMIN_TXT || ADM), WA = ADM.replace(/\D/g, '');
  var LOGO = (typeof VSLOGO !== 'undefined' && VSLOGO) || {};
  var mem = {};
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return mem[k] || null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) { mem[k] = v; } }
  function $(id) { return document.getElementById(id); }
  function bn(n) { return String(n).replace(/[0-9]/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }); }
  function money(n) { return '৳ ' + bn(n); }
  function say(t) { if (typeof window.toast === 'function') window.toast(t); }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function b64u(u) { var s = ''; for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }

  /* ---------- পরিচয় ---------- */
  function devId() {
    var v = lsGet(DK);
    if (v && /^VS-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(v)) return v;
    var a = new Uint8Array(12); crypto.getRandomValues(a); var s = '';
    for (var i = 0; i < 12; i++) s += AL[a[i] % 32];
    v = 'VS-' + s.slice(0, 4) + '-' + s.slice(4, 8) + '-' + s.slice(8, 12); lsSet(DK, v); lsSet(RK, ''); return v;
  }
  function secret() {
    var v = lsGet(SK);
    if (v && /^[A-Za-z0-9_-]{40,64}$/.test(v)) return v;
    var a = new Uint8Array(32); crypto.getRandomValues(a); v = b64u(a); lsSet(SK, v); lsSet(RK, ''); return v;
  }
  function newIdentity() { lsSet(DK, ''); lsSet(SK, ''); lsSet(RK, ''); lsSet(CK, ''); try { localStorage.removeItem(DK); localStorage.removeItem(SK); } catch (e) {} location.reload(); }

  /* ---------- সার্ভার ---------- */
  function raw(method, path, body) {
    if (!API) return Promise.reject(Object.assign(new Error('সার্ভার সেট করা হয়নি (config.js এ VS_API দিন)'), { code: 'NOAPI' }));
    var ctl = window.AbortController ? new AbortController() : null, tm = ctl && setTimeout(function () { ctl.abort(); }, 15000);
    return fetch(API + path, {
      method: method, cache: 'no-store', signal: ctl && ctl.signal,
      headers: { 'Content-Type': 'application/json', 'X-Device': devId(), 'X-Secret': secret() },
      body: body ? JSON.stringify(body) : undefined
    }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { s: r.status, j: j }; }); })
      .catch(function () { throw Object.assign(new Error('ইন্টারনেট/সার্ভারে সংযোগ হচ্ছে না'), { code: 'NET' }); })
      .then(function (x) { clearTimeout(tm); return x; });
  }
  function register() {
    if (lsGet(RK) === '1') return Promise.resolve();
    return raw('POST', '/api/register', { id: devId(), secret: secret() }).then(function (x) {
      if (x.j && x.j.ok) { lsSet(RK, '1'); return; }
      throw Object.assign(new Error((x.j && x.j.error) || 'নিবন্ধন হয়নি'), { code: (x.j && x.j.code) || 'REG' });
    });
  }
  function call(method, path, body) {
    return register().then(function () { return raw(method, path, body); }).then(function (x) {
      if (x.s === 401) { lsSet(RK, ''); return register().then(function () { return raw(method, path, body); }); }
      return x;
    }).then(function (x) {
      if (x.j && x.j.ok) return x.j;
      throw Object.assign(new Error((x.j && x.j.error) || 'কিছু একটা ভুল হয়েছে'), { code: (x.j && x.j.code) || 'ERR' });
    });
  }

  /* ---------- অবস্থা ---------- */
  var S = { balance: 0, planUntil: 0, banned: false, payments: [], ledger: [], skew: 0, loaded: false, err: '', user: null };
  try { var c = JSON.parse(lsGet(CK) || 'null'); if (c && c.id === devId()) { S.balance = Number(c.balance) || 0; S.planUntil = Number(c.planUntil) || 0; S.skew = Number(c.skew) || 0; S.user = c.user || null; } } catch (e) {}
  function active() { return S.planUntil > Date.now() + S.skew; }
  function persist() { lsSet(CK, JSON.stringify({ id: devId(), balance: S.balance, planUntil: S.planUntil, skew: S.skew, user: S.user })); }
  function apply(j) {
    S.balance = Number(j.balance) || 0; S.planUntil = Number(j.planUntil) || 0; S.banned = !!j.banned; S.skew = (j.now || Date.now()) - Date.now(); S.loaded = true; S.err = '';
    if (j.payments) S.payments = j.payments; if (j.ledger) S.ledger = j.ledger;
    if ('user' in j) S.user = j.user || null;
    persist(); refreshBal(); updUser();
  }
  function seenSet() { try { return JSON.parse(lsGet(SEEN) || '[]'); } catch (e) { return []; } }
  var redraw = null, busy = false;
  function sync() {
    if (busy) return Promise.resolve(); busy = true;
    return call('GET', '/api/me').then(function (j) {
      var seen = seenSet(), fresh = [];
      (j.payments || []).forEach(function (p) {
        if (p.status === 'approved' && seen.indexOf(p.id) < 0) { seen.push(p.id); if (Date.now() - (p.decided_at || 0) < 3 * 864e5) fresh.push(p); }
      });
      if (fresh.length) lsSet(SEEN, JSON.stringify(seen.slice(-50)));
      apply(j);
      fresh.forEach(function (p) { say('✅ ' + money(p.amount) + ' যোগ হয়েছে — Upgrade সম্পন্ন!'); });
      if (redraw) redraw();
      pullUnlocks(false);
    }).catch(function (e) { S.err = e.message; S.authDead = e.code === 'AUTH'; if (redraw) redraw(); })
      .then(function () { busy = false; });
  }
  function refreshBal() {
    var t = active() ? '👑 Premium' : money(S.balance);
    var a = $('vsmBal'); if (a) a.textContent = active() ? '👑 Premium • ' + money(S.balance) : money(S.balance);
    var b = $('upBal'); if (b) b.textContent = money(S.balance); void t;
  }

  /* ---------- স্টাইল ---------- */
  var css = '.up-hero{border-radius:20px;padding:16px;color:#fff;background:linear-gradient(135deg,#0ea5e9,#6366f1 55%,#ec4899);box-shadow:0 12px 28px rgba(99,102,241,.35);position:relative;overflow:hidden}' +
    '.up-hero:after{content:"";position:absolute;right:-30px;top:-30px;width:130px;height:130px;border-radius:50%;background:rgba(255,255,255,.14)}' +
    '.up-hl small{font-size:12px;opacity:.9;font-weight:600}.up-hl b{display:block;font-size:32px;font-weight:800;line-height:1.15;margin-top:2px}' +
    '.up-plan{display:flex;gap:10px;align-items:center;margin-top:12px;background:rgba(255,255,255,.18);border:1px solid rgba(255,255,255,.28);border-radius:14px;padding:10px 12px;position:relative;z-index:1}' +
    '.up-plan i{font-style:normal;font-size:22px}.up-plan b{font-size:13.5px;display:block}.up-plan small{font-size:11.5px;opacity:.92;display:block;margin-top:1px;line-height:1.45}' +
    '.up-plan.on{background:linear-gradient(135deg,rgba(250,204,21,.35),rgba(255,255,255,.18));border-color:rgba(253,224,71,.7)}' +
    '.up-alert{margin-top:10px;padding:10px 12px;border-radius:12px;font-size:12.5px;line-height:1.55;font-weight:600}.up-alert.bad{background:#fff1f2;color:#be123c;border:1px solid #fecdd3}.up-alert.warn{background:#fffbeb;color:#92400e;border:1px solid #fde68a}' +
    '.up-alert button{margin-top:8px;border:0;background:#6366f1;color:#fff;font:700 12px inherit;font-family:inherit;padding:7px 12px;border-radius:10px;cursor:pointer}' +
    '.up-seg{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:14px 0 4px;padding:4px;background:#eef2ff;border-radius:14px}' +
    '.up-seg button{border:0;background:transparent;padding:10px 6px;border-radius:11px;font:700 13px inherit;font-family:inherit;color:#475569;cursor:pointer;transition:.2s}' +
    '.up-seg button.on{background:#fff;color:#4f46e5;box-shadow:0 4px 12px rgba(79,70,229,.18)}' +
    '.up-st{display:flex;align-items:center;gap:9px;margin:16px 0 8px;font:700 13.5px inherit;font-family:inherit;color:#0f172a}.up-st em{font-style:normal;width:24px;height:24px;border-radius:50%;display:grid;place-items:center;font-size:12px;color:#fff;background:linear-gradient(135deg,#0ea5e9,#6366f1);flex:none}' +
    '.up-m{display:grid;grid-template-columns:1fr 1fr;gap:10px}.up-mc{border:2px solid #e2e8f0;border-radius:16px;padding:10px;text-align:center;background:#fff;cursor:pointer;transition:.2s;position:relative}' +
    '.up-mc.on{border-color:#6366f1;box-shadow:0 8px 20px rgba(99,102,241,.2);background:#f5f7ff}.up-mc.on:after{content:"✓";position:absolute;top:6px;right:8px;color:#fff;background:#6366f1;width:18px;height:18px;border-radius:50%;font-size:11px;line-height:18px}' +
    '.up-mc .ic{width:46px;height:46px;border-radius:50%;margin:0 auto 6px;overflow:hidden;background:#fff;border:1px solid #e2e8f0;display:grid;place-items:center;font-weight:800}.up-mc .ic img{width:100%;height:100%;object-fit:contain}' +
    '.up-mc b{display:block;font-size:13px}.up-mc span{display:block;font-size:12px;color:#475569;margin-top:2px;letter-spacing:.2px}' +
    '.up-cp{margin-top:7px;width:100%;border:0;border-radius:9px;padding:6px;font:700 11.5px inherit;font-family:inherit;background:#eef2ff;color:#4f46e5;cursor:pointer}' +
    '.up-ch{display:flex;gap:7px;flex-wrap:wrap}.up-ch button{flex:1;min-width:52px;border:1.5px solid #e2e8f0;background:#fff;border-radius:12px;padding:10px 0;font:700 13.5px inherit;font-family:inherit;color:#0f172a;cursor:pointer;transition:.15s}' +
    '.up-ch button.on{border-color:#6366f1;background:linear-gradient(135deg,#0ea5e9,#6366f1);color:#fff;box-shadow:0 6px 14px rgba(99,102,241,.3)}' +
    '.up-in{width:100%;margin-top:8px;padding:12px 13px;border:1.5px solid #e2e8f0;border-radius:13px;font:600 16px inherit;font-family:inherit;background:#fff;color:#0f172a;box-sizing:border-box}.up-in:focus{outline:0;border-color:#6366f1;box-shadow:0 0 0 4px rgba(99,102,241,.14)}' +
    '.up-r{display:flex;gap:8px;align-items:center}.up-r .up-in{margin-top:0;flex:1}.up-r button{flex:none;border:0;background:#eef2ff;color:#4f46e5;font:700 12.5px inherit;font-family:inherit;padding:12px 13px;border-radius:12px;cursor:pointer}' +
    '.up-tip{font-size:12px;color:#64748b;margin:8px 2px 0;line-height:1.55}' +
    '.up-go{width:100%;margin-top:14px;border:0;border-radius:15px;padding:14px;font:800 15px inherit;font-family:inherit;color:#fff;cursor:pointer;background:linear-gradient(135deg,#10b981,#059669);box-shadow:0 10px 22px rgba(16,185,129,.35);transition:.15s}.up-go:active{transform:scale(.98)}.up-go:disabled{opacity:.55}' +
    '.up-go.ind{background:linear-gradient(135deg,#0ea5e9,#6366f1);box-shadow:0 10px 22px rgba(99,102,241,.35)}' +
    '.up-msg{margin-top:10px;font-size:12.5px;font-weight:600;line-height:1.55;min-height:18px}.up-msg.err{color:#be123c}.up-msg.ok{color:#047857}' +
    '.up-done{margin-top:12px;border-radius:16px;padding:14px;background:linear-gradient(135deg,#ecfdf5,#f0fdfa);border:1px solid #a7f3d0;text-align:center}.up-done b{display:block;font-size:14px;color:#047857}.up-done small{display:block;color:#065f46;margin-top:4px;line-height:1.55;font-size:12px}' +
    '.up-rq{margin-top:10px;display:flex;flex-direction:column;gap:8px}.up-ri{display:flex;align-items:center;gap:10px;padding:10px 12px;border:1px solid #e2e8f0;border-radius:14px;background:#fff}.up-ri .a{flex:1;min-width:0}.up-ri b{font-size:13.5px;display:block}.up-ri small{font-size:11px;color:#64748b;display:block;margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}' +
    '.up-bd{font-size:11px;font-weight:700;padding:5px 9px;border-radius:99px;white-space:nowrap}.up-bd.p{background:#fef3c7;color:#92400e;animation:upPulse 1.6s infinite}.up-bd.a{background:#d1fae5;color:#047857}.up-bd.r{background:#ffe4e6;color:#be123c}' +
    '@keyframes upPulse{50%{opacity:.55}}' +
    '.up-h{font-size:12px;font-weight:700;color:#64748b;margin:18px 2px 0}' +
    '.up-id{display:flex;align-items:center;gap:8px;margin-top:16px;padding:9px 11px;border-radius:12px;background:#f8fafc;border:1px dashed #cbd5e1;font-size:11.5px;color:#475569}.up-id code{flex:1;font:700 12px ui-monospace,monospace;color:#0f172a;word-break:break-all}.up-id button{border:0;background:#e0e7ff;color:#4338ca;font:700 11.5px inherit;font-family:inherit;padding:6px 10px;border-radius:9px;cursor:pointer}' +
    '.up-ct{display:flex;gap:8px;margin-top:14px}.up-ct a{flex:1;text-align:center;text-decoration:none;font:700 12.5px inherit;font-family:inherit;padding:10px 4px;border-radius:12px;color:#fff}.up-ct .wa{background:#16a34a}.up-ct .tg{background:#0284c7}.up-ct .cl{background:#475569}' +
    '.up-feat{display:grid;gap:8px;margin-top:10px}.up-feat div{display:flex;gap:10px;align-items:center;padding:10px 12px;border-radius:14px;background:#f8fafc;border:1px solid #e2e8f0;font-size:12.5px;color:#334155;line-height:1.45}.up-feat i{font-style:normal;font-size:18px}' +
    '.up-key{width:100%;margin-top:8px;padding:14px;border:2px dashed #a5b4fc;border-radius:14px;background:#f5f7ff;font:700 15px ui-monospace,monospace;letter-spacing:.8px;text-align:center;text-transform:uppercase;color:#312e81;box-sizing:border-box}.up-key:focus{outline:0;border-color:#6366f1}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var css2 = '.up-admin{display:flex;align-items:center;gap:10px;text-decoration:none;color:#fff;padding:9px 12px;border-radius:14px;margin-bottom:10px;background:linear-gradient(180deg,#34d399,#059669);box-shadow:0 4px 0 #046c4e,0 8px 14px rgba(5,150,105,.28),inset 0 1px 0 rgba(255,255,255,.45);transition:transform .08s,box-shadow .08s}' +
    '.up-admin:active{transform:translateY(3px);box-shadow:0 1px 0 #046c4e}.up-admin i{font-style:normal;font-size:19px;width:34px;height:34px;border-radius:11px;display:grid;place-items:center;background:rgba(255,255,255,.25);flex:none}' +
    '.up-admin span{flex:1;min-width:0}.up-admin b{display:block;font-size:13.5px}.up-admin small{display:block;font-size:11px;opacity:.92;margin-top:1px}.up-admin em{font-style:normal;font-size:22px;opacity:.85}' +
    '.up-hero.up-slim{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:8px 11px;border-radius:14px;box-shadow:0 5px 12px rgba(99,102,241,.25)}.up-hero.up-slim:after{display:none}' +
    '.up-slim .up-hl{flex:none;position:relative;z-index:1}.up-slim .up-hl small{font-size:10.5px}.up-slim .up-hl b{font-size:21px;margin-top:0}' +
    '.up-slim .up-plan{margin-top:0;padding:5px 9px;border-radius:11px;flex:1;min-width:0;gap:7px}.up-slim .up-plan i{font-size:16px}.up-slim .up-plan b{font-size:11.5px}.up-slim .up-plan small{font-size:10px;line-height:1.35;margin-top:0}' +
    '.up-sec{margin-top:16px;padding-top:2px;border-top:1px dashed #cbd5e1}' +
    '.up-msg:empty{display:none}.up-st{margin:14px 0 7px;font-size:13px}.up-tip{font-size:11.5px}' +
    '.up-m{gap:12px;padding-bottom:6px}.up-mc{border:0;border-radius:16px;padding:11px 8px 9px;color:#fff;transition:transform .1s,box-shadow .1s,filter .15s,opacity .15s}' +
    '.up-mc.bkash{background:linear-gradient(180deg,#f43f8d,#c80f5c);--sh:#8a0a3f;--glow:rgba(226,19,110,.4)}.up-mc.nagad{background:linear-gradient(180deg,#fdab4a,#e8590c);--sh:#9c3a06;--glow:rgba(237,110,20,.4)}' +
    '.up-mc{box-shadow:0 5px 0 var(--sh),0 10px 16px var(--glow),inset 0 1px 0 rgba(255,255,255,.5),inset 0 -2px 0 rgba(0,0,0,.08)}' +
    '.up-mc:active{transform:translateY(3px);box-shadow:0 2px 0 var(--sh),0 4px 8px var(--glow),inset 0 1px 0 rgba(255,255,255,.4)}' +
    '.up-mc:not(.on){opacity:.8;filter:saturate(.8)}.up-mc.on{box-shadow:0 5px 0 var(--sh),0 0 0 3px #fff,0 0 0 5px var(--sh),0 12px 18px var(--glow),inset 0 1px 0 rgba(255,255,255,.5);background-clip:padding-box}' +
    '.up-mc.on:after{background:#fff;color:var(--sh);font-weight:800;top:6px;right:7px}' +
    '.up-mc .ic{width:42px;height:42px;border:2px solid rgba(255,255,255,.9);box-shadow:0 2px 6px rgba(0,0,0,.2);color:#333}' +
    '.up-mc b{color:#fff;font-size:13.5px;text-shadow:0 1px 2px rgba(0,0,0,.25)}.up-mc span{color:rgba(255,255,255,.96);font-weight:700;font-size:12px}' +
    '.up-cp{background:#fff;color:var(--sh);border-radius:9px;padding:6px;font-size:11px;box-shadow:0 3px 0 rgba(0,0,0,.28);transition:transform .08s,box-shadow .08s}.up-cp:active{transform:translateY(2px);box-shadow:0 1px 0 rgba(0,0,0,.28)}' +
    '.up-go{box-shadow:0 5px 0 #047857,0 10px 18px rgba(16,185,129,.3);transition:transform .08s,box-shadow .08s}.up-go:active{transform:translateY(3px);box-shadow:0 2px 0 #047857}.up-go.ind{box-shadow:0 5px 0 #3730a3,0 10px 18px rgba(99,102,241,.3)}.up-go.ind:active{box-shadow:0 2px 0 #3730a3}' +
    '.up-cc{display:flex;align-items:center;gap:10px;margin-top:16px;padding:9px 11px;border-radius:14px;background:linear-gradient(135deg,#fdf4ff,#eef2ff);border:1.5px dashed #c084fc}.up-cc .e{font-size:20px}.up-cc .m{flex:1;min-width:0}' +
    '.up-cc small{display:block;font-size:10px;font-weight:800;color:#7e22ce;letter-spacing:.8px;text-transform:uppercase}.up-cc code{display:block;font:800 13px ui-monospace,monospace;color:#3b0764;word-break:break-all;margin-top:1px}' +
    '.up-cc button{border:0;border-radius:10px;padding:8px 13px;font:700 12px inherit;font-family:inherit;color:#fff;cursor:pointer;background:linear-gradient(180deg,#a855f7,#7e22ce);box-shadow:0 3px 0 #581c87}.up-cc button:active{transform:translateY(2px);box-shadow:0 1px 0 #581c87}' +
    '.up-cn{font-size:11px;color:#64748b;line-height:1.5;margin:6px 2px 0}';
  css2 += '.up-lk{display:block;width:100%;margin-top:8px;border:0;border-radius:12px;padding:10px;font:700 12.5px inherit;font-family:inherit;color:#fff;cursor:pointer;background:linear-gradient(180deg,#38bdf8,#2563eb);box-shadow:0 4px 0 #1e40af}.up-lk:active{transform:translateY(3px);box-shadow:0 1px 0 #1e40af}';
  css2 += '.up-m{gap:9px;padding-bottom:4px}.up-mc{padding:6px 6px 6px!important;border-radius:12px!important;box-shadow:0 3px 0 var(--sh),0 6px 10px var(--glow),inset 0 1px 0 rgba(255,255,255,.5)!important}.up-mc.on{box-shadow:0 3px 0 var(--sh),0 0 0 2px #fff,0 0 0 4px var(--sh),inset 0 1px 0 rgba(255,255,255,.5)!important}.up-mc .ic{width:28px!important;height:28px!important;margin:0 auto 3px!important;border-width:1.5px!important}.up-mc b{font-size:12px!important}.up-mc span{font-size:11px!important;margin-top:0!important}.up-cp{margin-top:4px!important;padding:3px!important;font-size:10px!important;border-radius:7px!important;box-shadow:0 2px 0 rgba(0,0,0,.28)!important}.up-mc.on:after{width:15px!important;height:15px!important;line-height:15px!important;font-size:10px!important;top:4px!important;right:5px!important}';
  css2 += '.up-m{display:flex!important;flex-direction:column;gap:10px!important;padding:2px 2px 6px!important}.up-mc{display:flex!important;align-items:center;gap:10px;text-align:left!important;padding:7px 10px!important;min-height:0;overflow:visible!important}.up-mc .ic{margin:0!important;flex:none}.up-mc .tx{flex:1;min-width:0;display:flex;flex-direction:column;line-height:1.25}.up-mc .tx b{font-size:13px!important}.up-mc .tx span{font-size:12.5px!important;letter-spacing:.3px}.up-mc .up-cp{margin:0!important;width:auto!important;flex:none;padding:6px 12px!important;font-size:11px!important}.up-mc.on:after{top:-7px!important;right:auto!important;left:-6px!important}';
  var st2 = document.createElement('style'); st2.textContent = css2; document.head.appendChild(st2);

  var css3 = '.au{margin-top:6px}.au-tabs{display:flex;gap:6px;background:#eef2f7;border-radius:13px;padding:4px;margin-bottom:10px}.au-tabs button{flex:1;border:0;background:transparent;border-radius:10px;padding:8px 4px;font:700 12.5px inherit;font-family:inherit;color:#64748b;cursor:pointer}.au-tabs button.on{background:#fff;color:#4338ca;box-shadow:0 2px 6px rgba(15,23,42,.12)}' +
    '.au-in{width:100%;box-sizing:border-box;border:1.5px solid #dbe3ee;border-radius:12px;padding:11px 12px;font:600 14px inherit;font-family:inherit;margin-bottom:8px;background:#fff;color:#0f172a;outline:0}.au-in:focus{border-color:#6366f1;box-shadow:0 0 0 3px rgba(99,102,241,.15)}' +
    '.au-pw{position:relative}.au-pw .au-in{padding-right:44px}.au-pw button{position:absolute;right:6px;top:4px;border:0;background:transparent;font-size:17px;padding:6px 8px;cursor:pointer}' +
    '.au-msg{min-height:0;font-size:12px;font-weight:600;color:#475569;margin:0 2px 6px}.au-msg:empty{display:none}.au-msg.err{color:#b91c1c}' +
    '.au-go{display:block;width:100%;border:0;border-radius:13px;padding:12px;font:800 14px inherit;font-family:inherit;color:#fff;cursor:pointer;background:linear-gradient(180deg,#7c83f5,#5b5bd6);box-shadow:0 3px 0 #4338ca,0 8px 14px rgba(91,91,214,.22)}.au-go:active{transform:translateY(2px);box-shadow:0 1px 0 #4338ca}.au-go:disabled{opacity:.6}' +
    '.au-tip{font-size:11.2px;color:#64748b;line-height:1.55;margin:9px 2px 0}' +
    '.up-lock{margin:12px 0 4px;padding:11px 12px;border-radius:14px;background:linear-gradient(135deg,#eef2ff,#fdf4ff);border:1.5px dashed #a5b4fc}.up-lock b{display:block;font-size:13.5px;color:#312e81}.up-lock small{display:block;font-size:11.5px;color:#475569;line-height:1.55;margin-top:3px}' +
    '.up-me{display:flex;align-items:center;gap:8px;margin:10px 0 2px;padding:7px 10px;border-radius:12px;background:#f1f5f9}.up-me span{font-size:16px}.up-me b{flex:1;min-width:0;font-size:12.5px;color:#334155;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.up-me button{border:0;background:#fff;border-radius:9px;padding:5px 10px;font:700 11.5px inherit;font-family:inherit;color:#4338ca;box-shadow:0 1px 0 #cbd5e1;cursor:pointer}' +
    '.up-wab{margin:10px 0 4px;padding:11px 12px;border-radius:14px;background:linear-gradient(135deg,#ecfdf5,#f0fdf4);border:1.5px solid #86efac}.up-wab b{display:block;font-size:13.5px;color:#065f46}.up-wab small{display:block;font-size:11.5px;color:#166534;line-height:1.55;margin:3px 0 9px}' +
    '.up-wa{display:block;text-align:center;text-decoration:none;color:#fff;font:800 13.5px inherit;font-family:inherit;padding:11px;border-radius:12px;background:linear-gradient(180deg,#34d399,#059669);box-shadow:0 3px 0 #046c4e}.up-wa:active{transform:translateY(2px);box-shadow:0 1px 0 #046c4e}' +
    '.ac-hero{display:flex;align-items:center;gap:12px;padding:12px;border-radius:16px;background:linear-gradient(135deg,#14b8a6,#0e7490);color:#fff;margin-bottom:10px}.ac-av{width:46px;height:46px;border-radius:15px;background:rgba(255,255,255,.25);display:grid;place-items:center;font:800 20px inherit;font-family:inherit;flex:none}.ac-hero b{display:block;font-size:14.5px;word-break:break-all}.ac-hero small{opacity:.92;font-size:11.5px}' +
    '.ac-row{display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:13px;background:#f8fafc;border:1px solid #e8eef6;margin-bottom:8px}.ac-ic{font-size:18px}.ac-m{flex:1;min-width:0}.ac-m small{display:block;font-size:10.5px;color:#64748b;font-weight:700}.ac-m b{display:block;font-size:13px;color:#0f172a;word-break:break-all}.ac-row button{border:0;border-radius:9px;background:#e0e7ff;color:#3730a3;font:700 11.5px inherit;font-family:inherit;padding:6px 11px;cursor:pointer}' +
    '.ac-btn{display:block;width:100%;border:0;border-radius:13px;padding:11px;margin-top:8px;font:800 13.5px inherit;font-family:inherit;cursor:pointer}.ac-up{color:#fff;background:linear-gradient(180deg,#7c83f5,#5b5bd6);box-shadow:0 3px 0 #4338ca}.ac-out{color:#b91c1c;background:#fee2e2;box-shadow:0 2px 0 #fca5a5}.ac-btn:active{transform:translateY(2px)}' +
    '.nt-c{border-radius:15px;padding:11px 12px;margin-bottom:10px;border:1.5px solid;background:#fff}.nt-h{display:flex;align-items:center;gap:9px;margin-bottom:6px}.nt-ic{font-size:20px;width:36px;height:36px;border-radius:12px;display:grid;place-items:center;flex:none}.nt-tt{flex:1;min-width:0}.nt-tt b{display:block;font-size:13.5px;color:#0f172a}.nt-tt small{font-size:10.5px;color:#64748b}.nt-b{font-size:12.8px;line-height:1.65;color:#334155;white-space:pre-wrap;word-break:break-word}' +
    '.nt-new{background:#ef4444;color:#fff;font:800 10px inherit;font-family:inherit;padding:2px 7px;border-radius:99px}.nt-pin{font-size:13px}' +
    '.nt-info{border-color:#bae6fd;background:#f0f9ff}.nt-info .nt-ic{background:#e0f2fe}.nt-offer{border-color:#bbf7d0;background:#f0fdf4}.nt-offer .nt-ic{background:#dcfce7}.nt-warn{border-color:#fed7aa;background:#fff7ed}.nt-warn .nt-ic{background:#ffedd5}.nt-urgent{border-color:#fecaca;background:#fef2f2}.nt-urgent .nt-ic{background:#fee2e2}.nt-empty{text-align:center;color:#64748b;padding:34px 10px;font-weight:600;font-size:13px}' +
    '.np-o{position:fixed;inset:0;z-index:100000;background:rgba(15,23,42,.55);display:grid;place-items:center;padding:20px;animation:npf .2s ease both}@keyframes npf{from{opacity:0}to{opacity:1}}' +
    '.np-c{width:min(340px,100%);border-radius:22px;background:#fff;padding:20px 18px 16px;text-align:center;box-shadow:0 24px 60px rgba(0,0,0,.35);animation:npp .25s ease both;border-top:6px solid #0ea5e9}@keyframes npp{from{transform:scale(.92) translateY(10px);opacity:0}to{transform:none;opacity:1}}' +
    '.np-urgent{border-top-color:#ef4444}.np-offer{border-top-color:#22c55e}.np-warn{border-top-color:#f97316}.np-i{font-size:38px}.np-t{font:800 16px inherit;font-family:inherit;color:#0f172a;margin:6px 0 6px}.np-b{font-size:13px;line-height:1.7;color:#475569;white-space:pre-wrap;word-break:break-word;max-height:46vh;overflow:auto;text-align:left}' +
    '.np-ok{margin-top:14px;width:100%;border:0;border-radius:13px;padding:12px;font:800 14px inherit;font-family:inherit;color:#fff;cursor:pointer;background:linear-gradient(180deg,#38bdf8,#0284c7);box-shadow:0 3px 0 #0369a1}.np-urgent .np-ok{background:linear-gradient(180deg,#f87171,#dc2626);box-shadow:0 3px 0 #991b1b}.np-ok:active{transform:translateY(2px)}' +
    '#vsMenuBtn.has-n::after{content:"";position:absolute;top:6px;right:6px;width:12px;height:12px;border-radius:50%;background:#ef4444;border:2px solid #fff;animation:nbp 1.6s infinite}@keyframes nbp{50%{transform:scale(1.25)}}' +
    '.vsm-badge{background:#fff;color:#be123c;font:800 11px inherit;font-family:inherit;min-width:20px;height:20px;border-radius:99px;display:grid;place-items:center;padding:0 5px;margin-left:auto;margin-right:18px}.vsm-badge[hidden]{display:none}';
  var st3 = document.createElement('style'); st3.textContent = css3; document.head.appendChild(st3);

  /* ---------- অ্যাকাউন্ট (মোবাইল/ইমেইল + পাসওয়ার্ড) ---------- */
  function updUser() {
    var t = $('vsmAccT'), sm = $('vsmAccS'); if (!t) return;
    if (S.user) { t.textContent = S.user.ident; sm.textContent = 'Coupon Code ও লগআউট'; }
    else { t.textContent = 'লগইন / রেজিস্ট্রেশন'; sm.textContent = 'আনলক ও রিচার্জের জন্য'; }
  }
  function resetState() { S.balance = 0; S.planUntil = 0; S.banned = false; S.payments = []; S.ledger = []; S.user = null; S.loaded = false; S.authDead = false; S.err = ''; persist(); refreshBal(); updUser(); }
  function loggedIn() { return !!S.user; }
  function pushUnlocks() {
    if (!S.user || !window.vsUnlockList) return Promise.resolve();
    var k = 'vs_unl_pushed_' + devId(); if (lsGet(k)) return Promise.resolve();
    var list = window.vsUnlockList().slice(-600); lsSet(k, '1');
    return list.length ? call('POST', '/api/unlocks/sync', { list: list }).catch(function () { lsSet(k, ''); }) : Promise.resolve();
  }
  var lastPull = 0;
  function pullUnlocks(force) {
    if (!S.user || !window.vsMergeUnlocks || (!force && Date.now() - lastPull < 60000)) return Promise.resolve();
    lastPull = Date.now();
    return call('GET', '/api/unlocks').then(function (j) { window.vsMergeUnlocks(j.list || []); }).catch(function () {});
  }
  function afterAuth() { return sync().then(pushUnlocks).then(function () { return pullUnlocks(true); }); }
  function doLogin(ident, pw) {
    if (!API) return Promise.reject(new Error('সার্ভার সেট করা হয়নি'));
    var a = new Uint8Array(32); crypto.getRandomValues(a); var ns = b64u(a);
    var oi = lsGet(DK), os = lsGet(SK), hd = { 'Content-Type': 'application/json' };
    if (oi && os) { hd['X-Device'] = oi; hd['X-Secret'] = os; }
    return fetch(API + '/api/auth/login', { method: 'POST', cache: 'no-store', headers: hd, body: JSON.stringify({ ident: ident, password: pw, secret: ns }) })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .catch(function () { throw new Error('ইন্টারনেট/সার্ভারে সংযোগ হচ্ছে না'); })
      .then(function (j) {
        if (!(j && j.ok)) throw new Error((j && j.error) || 'লগইন হয়নি');
        lsSet(DK, j.coupon); lsSet(SK, ns); lsSet(RK, '1'); lsSet(CK, '');
        resetState(); S.user = { ident: j.ident, kind: j.kind }; persist(); updUser();
        if (j.merged > 0) say('✅ এই ডিভাইসের ' + money(j.merged) + ' আপনার অ্যাকাউন্টে যোগ হয়েছে');
        return afterAuth();
      });
  }
  function doRegister(ident, pw) {
    return call('POST', '/api/auth/register', { ident: ident, password: pw }).then(function (j) {
      S.user = { ident: j.ident, kind: j.kind }; persist(); updUser(); return afterAuth();
    });
  }
  function doLogout() {
    lsSet(DK, ''); lsSet(SK, ''); lsSet(RK, ''); lsSet(CK, '');
    try { localStorage.removeItem(DK); localStorage.removeItem(SK); } catch (e) {}
    if (window.vsClearUnlocks) window.vsClearUnlocks();
    devId(); secret(); resetState(); N.list = []; badgeN(); say('✅ লগআউট হয়েছে'); sync();
  }

  /* লগইন/রেজিস্ট্রেশন ফর্ম (আনলক পপআপ, Upgrade ও অ্যাকাউন্ট পেজে একই) */
  function authForm(box, done, startTab) {
    var tab = startTab === 'reg' ? 'reg' : 'login';
    box.innerHTML = '';
    var w = el('div', 'au');
    var tabs = el('div', 'au-tabs'), tl = el('button', '', '🔐 লগইন'), tr = el('button', '', '✨ রেজিস্ট্রেশন'); tl.type = tr.type = 'button'; tabs.appendChild(tl); tabs.appendChild(tr);
    var id = el('input', 'au-in'); id.type = 'text'; id.inputMode = 'email'; id.autocomplete = 'username'; id.autocapitalize = 'none'; id.spellcheck = false; id.placeholder = 'মোবাইল নম্বর (01XXXXXXXXX) বা ইমেইল';
    var pr = el('div', 'au-pw'), pw = el('input', 'au-in'), eye = el('button', '', '👁'); pw.type = 'password'; pw.placeholder = 'পাসওয়ার্ড'; pw.maxLength = 64; eye.type = 'button'; eye.setAttribute('aria-label', 'পাসওয়ার্ড দেখুন'); pr.appendChild(pw); pr.appendChild(eye);
    var msg = el('div', 'au-msg'), go = el('button', 'au-go', ''); go.type = 'button';
    var tip = el('div', 'au-tip');
    w.appendChild(tabs); w.appendChild(id); w.appendChild(pr); w.appendChild(msg); w.appendChild(go); w.appendChild(tip); box.appendChild(w);
    function draw() {
      tl.className = tab === 'login' ? 'on' : ''; tr.className = tab === 'reg' ? 'on' : '';
      go.textContent = tab === 'login' ? '🔓 লগইন করুন' : '✨ অ্যাকাউন্ট খুলুন';
      pw.autocomplete = tab === 'login' ? 'current-password' : 'new-password'; pw.placeholder = tab === 'login' ? 'পাসওয়ার্ড' : 'নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)';
      var extra = S.balance > 0 ? (tab === 'login' ? ' এই ডিভাইসের ' + money(S.balance) + ' লগইন করলে আপনার অ্যাকাউন্টে যোগ হয়ে যাবে।' : ' এই ডিভাইসের ' + money(S.balance) + ' নতুন অ্যাকাউন্টেই থেকে যাবে।') : '';
      tip.textContent = (tab === 'login' ? 'পাসওয়ার্ড ভুলে গেলে এডমিনকে WhatsApp করুন — রিসেট করে দেবে।' : 'অ্যাকাউন্ট খুললেই আপনার Coupon Code পাবেন — ব্যালেন্স, রিচার্জ ও আনলক করা কার্ড সব অ্যাকাউন্টে সুরক্ষিত থাকবে।') + extra;
      msg.textContent = ''; msg.className = 'au-msg';
    }
    tl.onclick = function () { tab = 'login'; draw(); }; tr.onclick = function () { tab = 'reg'; draw(); };
    eye.onclick = function () { pw.type = pw.type === 'password' ? 'text' : 'password'; eye.textContent = pw.type === 'password' ? '👁' : '🙈'; };
    function submit() {
      var i = id.value.trim(), p = pw.value; msg.className = 'au-msg err';
      if (!i) { msg.textContent = 'মোবাইল নম্বর বা ইমেইল দিন'; id.focus(); return; }
      if (!p) { msg.textContent = 'পাসওয়ার্ড দিন'; pw.focus(); return; }
      if (tab === 'reg' && p.length < 6) { msg.textContent = 'পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন'; pw.focus(); return; }
      go.disabled = true; msg.className = 'au-msg'; msg.textContent = tab === 'login' ? 'লগইন হচ্ছে…' : 'অ্যাকাউন্ট খোলা হচ্ছে…';
      (tab === 'login' ? doLogin(i, p) : doRegister(i, p)).then(function () {
        say(tab === 'login' ? '✅ লগইন সম্পন্ন' : '🎉 অ্যাকাউন্ট খোলা হয়েছে — আপনার Coupon Code অ্যাকাউন্ট পেজে দেখুন');
        if (done) done(tab);
      }).catch(function (e) { msg.className = 'au-msg err'; msg.textContent = e.message; go.disabled = false; });
    }
    go.onclick = submit;
    id.addEventListener('keydown', function (e) { if (e.key === 'Enter') pw.focus(); });
    pw.addEventListener('keydown', function (e) { if (e.key === 'Enter') submit(); });
    draw();
  }

  /* ---------- নোটিশ ---------- */
  var NSEEN = 'vs_seen_notices', N = { list: [], loaded: false }, redrawN = null;
  var NK = { info: ['ℹ️', 'তথ্য'], offer: ['🎁', 'অফার'], warn: ['⚠️', 'সতর্কতা'], urgent: ['🚨', 'জরুরি'] };
  function seenN() { try { return JSON.parse(lsGet(NSEEN) || '[]'); } catch (e) { return []; } }
  function unreadN() { var sn = seenN(); return N.list.filter(function (n) { return sn.indexOf(n.id) < 0; }); }
  function markSeen(ids) { var sn = seenN(); ids.forEach(function (i) { if (sn.indexOf(i) < 0) sn.push(i); }); lsSet(NSEEN, JSON.stringify(sn.slice(-150))); badgeN(); }
  function badgeN() {
    var u = unreadN().length, b = $('vsmNb');
    if (b) { b.textContent = u > 9 ? '৯+' : bn(u); b.hidden = !u; }
    var bt = $('vsMenuBtn'); if (bt) bt.classList.toggle('has-n', u > 0);
  }
  function showPop(n) {
    var o = el('div', 'np-o'), c = el('div', 'np-c np-' + (NK[n.kind] ? n.kind : 'info')), k = NK[n.kind] || NK.info;
    c.appendChild(el('div', 'np-i', k[0])); c.appendChild(el('div', 'np-t', n.title)); c.appendChild(el('div', 'np-b', n.body));
    var b = el('button', 'np-ok', 'বুঝেছি ✓'); b.type = 'button';
    b.onclick = function () { markSeen([n.id]); o.remove(); setTimeout(popUrgent, 350); };
    c.appendChild(b); o.appendChild(c); document.body.appendChild(o);
  }
  function popUrgent() { if (document.querySelector('.np-o')) return; var u = unreadN().filter(function (n) { return n.kind === 'urgent'; })[0]; if (u) showPop(u); }
  var nBusy = false;
  function loadNotices() {
    if (nBusy || !API) return Promise.resolve(); nBusy = true;
    return raw('GET', '/api/notices').then(function (x) {
      if (x.j && x.j.ok) { N.list = x.j.list || []; N.loaded = true; badgeN(); popUrgent(); if (redrawN) redrawN(); }
    }).catch(function () {}).then(function () { nBusy = false; });
  }
  function viewNotices(b) {
    $('vssTitle').textContent = '📢 নোটিশ';
    var fresh = unreadN().map(function (n) { return n.id; });
    function paint() {
      b.innerHTML = '';
      if (!N.list.length) { b.appendChild(el('div', 'nt-empty', N.loaded ? '🔔 এখন কোনো নোটিশ নেই' : 'লোড হচ্ছে…')); return; }
      N.list.forEach(function (n) {
        var k = NK[n.kind] ? n.kind : 'info', c = el('div', 'nt-c nt-' + k), h = el('div', 'nt-h');
        h.appendChild(el('span', 'nt-ic', NK[k][0]));
        var tt = el('div', 'nt-tt'); tt.appendChild(el('b', '', n.title));
        var meta = el('small', '', new Date(n.created_at).toLocaleString('bn-BD', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })); tt.appendChild(meta); h.appendChild(tt);
        if (fresh.indexOf(n.id) >= 0) h.appendChild(el('span', 'nt-new', 'নতুন'));
        if (n.pinned) h.appendChild(el('span', 'nt-pin', '📌'));
        c.appendChild(h); c.appendChild(el('div', 'nt-b', n.body)); b.appendChild(c);
      });
    }
    redrawN = paint; paint(); loadNotices();
    if (fresh.length) setTimeout(function () { markSeen(fresh); }, 600);
  }

  /* ---------- মেনু ও শিট ---------- */
  var btn = $('vsMenuBtn'), menu = $('vsMenu'), sheet = $('vsSheet');
  function menuOpen(o) { menu.classList.toggle('on', o); btn.classList.toggle('on', o); btn.setAttribute('aria-expanded', o); menu.setAttribute('aria-hidden', !o); if (o) { refreshBal(); sync(); loadNotices(); } later(); }
  btn.addEventListener('click', function (e) { e.stopPropagation(); menuOpen(!menu.classList.contains('on')); });
  document.addEventListener('click', function (e) { if (!menu.contains(e.target) && e.target !== btn) menuOpen(false); });
  var hs = false; // ফোনের Back বাটনে মেনু/পেজ বন্ধ হওয়ার জন্য
  function syncHist() {
    var any = menu.classList.contains('on') || sheet.classList.contains('on');
    if (any && !hs) { try { history.pushState({ vsx: 1 }, ''); hs = true; } catch (e) {} }
    else if (!any && hs) { hs = false; try { history.back(); } catch (e) {} }
  }
  function later() { Promise.resolve().then(syncHist); }
  window.addEventListener('popstate', function () { if (hs) { hs = false; menu.classList.remove('on'); btn.classList.remove('on'); sheet.classList.remove('on'); redraw = null; } });
  function closeSheet() { sheet.classList.remove('on'); redraw = null; later(); }
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { menuOpen(false); closeSheet(); } });
  function openSheet(view) {
    var b = $('vssBody'); b.innerHTML = ''; redraw = null;
    if (view === 'pay' || view === 'wallet') viewWallet(b); else if (view === 'admin') viewAdmin(b); else if (view === 'history') viewHistory(b); else if (view === 'account') viewAccount(b); else if (view === 'notice') viewNotices(b); else viewHelp(b);
    sheet.setAttribute('data-v', (view === 'pay' || view === 'wallet') ? 'wallet' : (view === 'admin' || view === 'history' || view === 'account' || view === 'notice') ? view : 'help');
    var sb = sheet.querySelector('.vss-box'); sb.scrollTop = 0;
    var bx = sheet.querySelector('.vss-box'); bx.style.animation = 'none'; void bx.offsetWidth; bx.style.animation = '';
    sheet.classList.add('on'); sync(); later();
  }
  (function () { var ft = document.createElement('button'); ft.type = 'button'; ft.id = 'vssFoot'; ft.className = 'vss-foot'; ft.textContent = '✕ বন্ধ করুন'; ft.onclick = closeSheet; $('vssBody').insertAdjacentElement('afterend', ft); })();
  $('vssX').addEventListener('click', closeSheet);
  $('vssBack').addEventListener('click', function (e) { e.stopPropagation(); closeSheet(); menuOpen(true); });
  $('vsmClose').addEventListener('click', function (e) { e.stopPropagation(); menuOpen(false); });
  sheet.addEventListener('click', function (e) { if (e.target === sheet) closeSheet(); });

  function copy(text, okMsg) {
    function fb() { var ta = document.createElement('textarea'); ta.value = text; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); say(okMsg); } catch (e) {} ta.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { say(okMsg); }, fb); else fb();
  }
  function waLink(t) { return 'https://wa.me/' + WA + (t ? '?text=' + encodeURIComponent(t) : ''); }
  function dtl(t) { return new Date(t).toLocaleString('bn-BD', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }); }

  /* ---------- Upgrade পেজ ---------- */
  function planLine() {
    if (!active()) return { on: false, i: '🌱', t: 'সাধারণ অ্যাকাউন্ট', s: 'কার্ড আনলক ' + money(5) + ' • API Key দিলে Premium' };
    var ms = S.planUntil - (Date.now() + S.skew), d = Math.ceil(ms / 864e5), h = Math.ceil(ms / 36e5);
    return { on: true, i: '👑', t: 'Premium সক্রিয়', s: (d >= 2 ? bn(d) + ' দিন বাকি' : bn(h) + ' ঘণ্টা বাকি') + ' • ' + new Date(S.planUntil).toLocaleDateString('bn-BD', { day: 'numeric', month: 'long', year: 'numeric' }) + ' পর্যন্ত • কার্ড আনলক ফ্রি' };
  }
  function waBox(pm, fresh) {
    var d = el('div', 'up-wab');
    d.appendChild(el('b', '', fresh ? '🎉 রিকোয়েস্ট জমা হয়েছে' : '⏳ ' + money(pm.amount) + ' রিকোয়েস্ট যাচাই হচ্ছে'));
    d.appendChild(el('small', '', 'দ্রুত অনুমোদনের জন্য আপনার পেমেন্টের স্ক্রিনশট নিচের বাটনে WhatsApp-এ এডমিনকে পাঠান। মেসেজে আপনার নম্বর/ইমেইল ও Coupon Code আগে থেকেই লেখা থাকবে।'));
    var a = el('a', 'up-wa', '💬 স্ক্রিনশট WhatsApp-এ পাঠান'); a.href = waRecharge(pm); a.target = '_blank'; a.rel = 'noopener'; d.appendChild(a);
    return d;
  }
  function waRecharge(pm) {
    var t = 'আসসালামু আলাইকুম, রিচার্জ রিকোয়েস্ট\n━━━━━━━━━━\nঅ্যাকাউন্ট: ```' + (S.user ? S.user.ident : '') + '```\nCoupon Code: ```' + devId() + '```\nমাধ্যম: ' + (pm.method === 'nagad' ? 'নগদ' : 'বিকাশ') + '\nটাকা: ' + money(pm.amount) + '\nTrxID: ```' + pm.trx + '```\n━━━━━━━━━━\nপেমেন্টের স্ক্রিনশট নিচে দিচ্ছি 👇';
    return waLink(t);
  }
  function viewWallet(b) {
    $('vssTitle').textContent = '⭐ Upgrade';
    var hero = '<div class="up-hero up-slim"><div class="up-hl"><small>আপনার ব্যালেন্স</small><b id="upBal"></b></div><div class="up-plan" id="upPlan"><i></i><div><b></b><small></small></div></div></div><div id="upAl"></div>';
    if (!S.user) {
      b.innerHTML = hero + '<div class="up-lock"><b>🔐 রিচার্জ ও আনলকের জন্য লগইন লাগবে</b><small>মোবাইল নম্বর বা ইমেইল দিয়ে অ্যাকাউন্ট খুলুন। আপনার ব্যালেন্স, রিচার্জ ও আনলক করা কার্ড সব সুরক্ষিত থাকবে এবং যেকোনো ফোনে লগইন করলেই পাবেন।</small></div><div id="upAuth"></div>';
      authForm($('upAuth'), function () { openSheet('wallet'); });
    } else {
      b.innerHTML = hero + '<div class="up-me"><span>👤</span><b></b><button type="button" id="upAcc">অ্যাকাউন্ট ›</button></div><div id="upWa"></div><div id="upPane"></div><div class="up-sec" id="upKey"></div>' +
        '<div class="up-cc"><span class="e">🎟️</span><div class="m"><small>Coupon Code</small><code id="upId"></code></div><button type="button" id="upIdC">কপি</button></div>' +
        '<p class="up-cn">এটি আপনার অ্যাকাউন্টের পরিচয় কোড। কোনো সমস্যায় এডমিনকে আপনার নম্বর/ইমেইল ও এই কোড জানান। কোডটি অন্য কাউকে দেবেন না।</p>';
      b.querySelector('.up-me b').textContent = S.user.ident;
      $('upAcc').onclick = function () { openSheet('account'); };
      $('upId').textContent = devId();
      $('upIdC').onclick = function () { copy(devId(), '📋 Coupon Code কপি হয়েছে'); };
      paneAdd($('upPane')); paneKey($('upKey'));
    }
    function paint() {
      refreshBal();
      var pl = planLine(), box = $('upPlan'); if (!box) return;
      box.className = 'up-plan' + (pl.on ? ' on' : ''); box.querySelector('i').textContent = pl.i; box.querySelector('b').textContent = pl.t; box.querySelector('small').textContent = pl.s;
      var al = $('upAl'); al.innerHTML = '';
      if (S.banned) { var a = el('div', 'up-alert bad', '🚫 আপনার অ্যাকাউন্ট সীমাবদ্ধ করা হয়েছে। এডমিনের সাথে যোগাযোগ করুন।'); al.appendChild(a); }
      else if (S.authDead) {
        var d = el('div', 'up-alert bad', '⚠️ নিরাপত্তার কারণে এই ডিভাইসের সংযোগ বন্ধ করা হয়েছে। আবার লগইন করলেই আপনার ব্যালেন্স ও সব তথ্য ফিরে পাবেন।');
        var lb = el('button', '', '🔐 আবার লগইন করুন'); lb.type = 'button'; lb.onclick = function () { doLogout(); openSheet('account'); }; d.appendChild(lb); al.appendChild(d);
      } else if (S.err && !S.loaded) al.appendChild(el('div', 'up-alert warn', '⚠️ ' + S.err));
      var lg = 0; try { lg = (JSON.parse(lsGet(WK) || '{}').balance | 0); } catch (e) {}
      if (lg > 0 && !lsGet(LD)) {
        var l = el('div', 'up-alert warn', '📦 আগের ওয়ালেটে ' + money(lg) + ' ছিল। ব্যালেন্স এখন সার্ভারে থাকে — এডমিনকে জানালে যাচাই করে যোগ করে দেবে।');
        var w = el('button', '', '💬 এডমিনকে জানান'); w.type = 'button'; w.onclick = function () { window.open(waLink('পুরনো ওয়ালেট ব্যালেন্স: ৳' + lg + '\nCoupon Code: ' + devId()), '_blank'); };
        var x = el('button', '', 'বাদ দিন'); x.type = 'button'; x.style.marginLeft = '6px'; x.style.background = '#94a3b8'; x.onclick = function () { lsSet(LD, '1'); paint(); };
        l.appendChild(w); l.appendChild(x); al.appendChild(l);
      }
      drawReq();
    }
    redraw = paint;
    function drawReq() {
      var q = $('upReq'); if (!q) return; q.innerHTML = '';
      S.payments.slice(0, 6).forEach(function (p) {
        var r = el('div', 'up-ri'), a = el('div', 'a'), bd = el('span', 'up-bd ' + (p.status === 'approved' ? 'a' : p.status === 'rejected' ? 'r' : 'p'), p.status === 'approved' ? '✅ সম্পন্ন' : p.status === 'rejected' ? '❌ বাতিল' : '⏳ যাচাই চলছে');
        a.appendChild(el('b', '', money(p.amount) + ' • ' + (p.method === 'nagad' ? 'নগদ' : 'বিকাশ')));
        a.appendChild(el('small', '', 'TrxID ' + p.trx_id + ' • ' + dtl(p.created_at)));
        r.appendChild(a); r.appendChild(bd); q.appendChild(r);
      });
      var wa = $('upWa'), pe = S.payments.filter(function (x) { return x.status === 'pending'; })[0];
      if (wa) { wa.innerHTML = ''; if (pe) wa.appendChild(waBox({ method: pe.method, amount: pe.amount, trx: pe.trx_id }, false)); }
      var h = $('upRqH'); if (h) h.hidden = !S.payments.length;
      var dn = $('upD'); if (dn) dn.innerHTML = '';
    }
    paint();
    var iv = setInterval(function () { if (!sheet.classList.contains('on') || redraw !== paint) { clearInterval(iv); return; } if (S.payments.some(function (p) { return p.status === 'pending'; })) sync(); }, 5000);
  }

  function paneAdd(p) {
    var sel = 'bkash', amt = 50, N = { bkash: 'বিকাশ', nagad: 'নগদ' }, LOC = '0' + PAY.replace(/\D/g, '').slice(3);
    function card(m) {
      return '<div class="up-mc ' + m + '" data-m="' + m + '"><div class="ic">' + N[m].charAt(0) + '</div><div class="tx"><b>' + N[m] + '</b><span>' + LOC.slice(0, 5) + '-' + LOC.slice(5) + '</span></div><button type="button" class="up-cp">📋 কপি</button></div>';
    }
    p.innerHTML = '<div class="up-h" id="upRqH" hidden>আপনার রিকোয়েস্ট</div><div class="up-rq" id="upReq"></div>' +
      '<div class="up-st"><em>১</em>বিকাশ / নগদ বেছে Send Money করুন</div><div class="up-m">' + card('bkash') + card('nagad') + '</div>' +
      '<div class="up-st"><em>২</em>কত টাকা পাঠিয়েছেন? <small style="font-weight:600;color:#64748b">(সর্বনিম্ন ৳৫০)</small></div><div class="up-ch" id="upCh">' + [50, 100, 200, 500].map(function (v) { return '<button type="button" data-v="' + v + '">৳' + bn(v) + '</button>'; }).join('') + '</div>' +
      '<input class="up-in" id="upA" type="number" min="50" inputmode="numeric" placeholder="অথবা অন্য পরিমাণ (সর্বনিম্ন ৫০)"><p class="up-tip" id="upH"></p>' +
      '<div class="up-st"><em>৩</em>TrxID দিয়ে জমা দিন</div>' +
      '<div class="up-r"><input class="up-in" id="upT" placeholder="TrxID (যেমন: 9AB12CD3EF)" autocomplete="off" autocapitalize="characters" spellcheck="false"><button type="button" id="upP">পেস্ট</button></div>' +
      '<div class="up-msg" id="upM" role="status"></div><div id="upD"></div>' +
      '<button class="up-go" type="button" id="upS">✅ রিকোয়েস্ট জমা দিন</button>' +
      '<p class="up-tip">জমা দিলে এডমিনের কাছে চলে যাবে এবং <b>স্ক্রিনশট পাঠানোর বাটন</b> আসবে। এডমিন যাচাই করলে <b>অটোমেটিক ব্যালেন্স যোগ হয়ে যাবে</b>।</p>' +
      '';
    p.querySelectorAll('.up-mc').forEach(function (c) { var m = c.dataset.m, ic = c.querySelector('.ic');
      if (LOGO[m]) { var im = new Image(); im.alt = N[m] + ' লোগো'; im.onload = function () { ic.textContent = ''; ic.appendChild(im); }; im.src = LOGO[m]; } });
    function draw() {
      p.querySelectorAll('.up-mc').forEach(function (x) { x.classList.toggle('on', x.dataset.m === sel); });
      p.querySelectorAll('#upCh button').forEach(function (x) { x.classList.toggle('on', +x.dataset.v === amt); });
      $('upH').textContent = N[sel] + ' অ্যাপ থেকে ' + (amt > 0 ? money(amt) + ' ' : '') + 'Send Money করুন, তারপর TrxID দিন';
    }
    p.querySelectorAll('.up-mc').forEach(function (c) {
      c.onclick = function (e) { sel = c.dataset.m; draw(); if (e.target.classList.contains('up-cp')) copy(LOC, '📋 ' + N[sel] + ' নম্বর কপি হয়েছে'); };
    });
    p.querySelectorAll('#upCh button').forEach(function (x) { x.onclick = function () { amt = +x.dataset.v; $('upA').value = ''; draw(); }; });
    $('upA').oninput = function () { amt = parseInt(this.value, 10) || 0; draw(); };
    $('upT').oninput = function () { this.value = this.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20); };
    $('upP').onclick = function () {
      var m = $('upM');
      function no() { m.className = 'up-msg err'; m.textContent = 'বক্সে চেপে ধরে Paste করুন'; }
      if (!(navigator.clipboard && navigator.clipboard.readText)) return no();
      navigator.clipboard.readText().then(function (t) { $('upT').value = t.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 20); m.textContent = ''; }, no);
    };
    $('upS').onclick = function () {
      var trx = $('upT').value.trim(), m = $('upM'), b = $('upS');
      m.className = 'up-msg err';
      if (!(amt >= 50)) { m.textContent = 'সর্বনিম্ন রিচার্জ ৳৫০ — এর কম হবে না'; return; }
      if (!/^[A-Z0-9]{6,20}$/.test(trx)) { m.textContent = 'সঠিক TrxID দিন (৬-২০ অক্ষর/সংখ্যা)'; return; }
      b.disabled = true; m.className = 'up-msg'; m.textContent = 'জমা হচ্ছে…';
      call('POST', '/api/pay', { method: sel, amount: amt, trx: trx }).then(function () {
        m.textContent = ''; $('upT').value = '';
        var wb = $('upWa'); if (wb) { wb.innerHTML = ''; wb.appendChild(waBox({ method: sel, amount: amt, trx: trx }, true)); wb.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
        sync();
      }).catch(function (e) { m.className = 'up-msg err'; m.textContent = e.message; }).then(function () { b.disabled = false; });
    };
    draw();
  }

  function paneKey(p) {
    p.innerHTML = '<div class="up-st"><em>🔑</em>API Key দিয়ে Premium নিন</div>' +
      '<p class="up-tip" style="margin:0 0 4px">Premium মেয়াদ থাকলে কার্ড আনলক ফ্রি। মেয়াদ কত দিন বাকি তা উপরেই দেখাবে।</p>' +
      '<input class="up-key" id="upK" placeholder="VSK-XXXXX-XXXXX-XXXXX-XXXXX" autocomplete="off" autocapitalize="characters" spellcheck="false">' +
      '<div class="up-msg" id="upKM" role="status"></div><div id="upKD"></div>' +
      '<button class="up-go ind" type="button" id="upKG">🔓 API Key সক্রিয় করুন</button>' +
      '<p class="up-tip">API Key শুধু একবারই কাজ করে এবং একটি ডিভাইসে বসে যায়। অন্য কাউকে দেবেন না।</p>';
    $('upK').oninput = function () { this.value = this.value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 29); };
    $('upKG').onclick = function () {
      var k = $('upK').value.trim(), m = $('upKM'), b = $('upKG'); m.className = 'up-msg err';
      if (!/^VSK-[0-9A-Z]{5}(-[0-9A-Z]{5}){3}$/.test(k)) { m.textContent = 'API Key সঠিক নয় — পুরোটা কপি করে বসান'; return; }
      b.disabled = true; m.className = 'up-msg'; m.textContent = 'যাচাই হচ্ছে…';
      call('POST', '/api/redeem', { key: k }).then(function (j) {
        apply(j); m.textContent = ''; $('upK').value = '';
        var pl = planLine();
        $('upKD').innerHTML = '<div class="up-done"><b>👑 Premium চালু হয়েছে!</b><small></small></div>'; $('upKD').querySelector('small').textContent = pl.s;
        say('👑 API Key সক্রিয় হয়েছে'); if (redraw) redraw();
      }).catch(function (e) { m.className = 'up-msg err'; m.textContent = e.message; }).then(function () { b.disabled = false; });
    };
  }

  function viewAccount(b) {
    $('vssTitle').textContent = '👤 অ্যাকাউন্ট';
    function row(ic, lab, val, cb) {
      var r = el('div', 'ac-row'); r.appendChild(el('span', 'ac-ic', ic));
      var m = el('div', 'ac-m'); m.appendChild(el('small', '', lab)); m.appendChild(el('b', '', val)); r.appendChild(m);
      if (cb) { var c = el('button', '', 'কপি'); c.type = 'button'; c.onclick = cb; r.appendChild(c); }
      return r;
    }
    function paint() {
      b.innerHTML = '';
      if (!S.user) {
        var g = el('div', 'up-lock'); g.appendChild(el('b', '', '👋 স্বাগতম')); g.appendChild(el('small', '', 'লগইন বা রেজিস্ট্রেশন করে কার্ড আনলক ও রিচার্জ শুরু করুন। অ্যাকাউন্ট খুললে আপনার Coupon Code এখানে দেখা যাবে।'));
        b.appendChild(g); var bx = el('div'); b.appendChild(bx); authForm(bx, function () { openSheet('account'); }); redraw = null; return;
      }
      var h = el('div', 'ac-hero'); h.appendChild(el('div', 'ac-av', (S.user.ident.charAt(0) || '?').toUpperCase()));
      var hm = el('div'); hm.appendChild(el('b', '', S.user.ident)); hm.appendChild(el('small', '', '✅ লগইন করা আছে')); h.appendChild(hm); b.appendChild(h);
      b.appendChild(row('💰', 'ব্যালেন্স', money(S.balance)));
      var pl = planLine(); b.appendChild(row(pl.i, 'প্ল্যান', pl.t + (pl.on ? ' — ' + pl.s : '')));
      b.appendChild(row('🎟️', 'Coupon Code', devId(), function () { copy(devId(), '📋 Coupon Code কপি হয়েছে'); }));
      var up = el('button', 'ac-btn ac-up', '⭐ রিচার্জ / Upgrade'); up.type = 'button'; up.onclick = function () { openSheet('wallet'); }; b.appendChild(up);
      var armed = 0, lo = el('button', 'ac-btn ac-out', '🚪 লগআউট'); lo.type = 'button';
      lo.onclick = function () {
        if (!armed) { armed = 1; lo.textContent = 'নিশ্চিত? আবার চাপুন'; setTimeout(function () { armed = 0; lo.textContent = '🚪 লগআউট'; }, 3000); return; }
        doLogout(); paint();
      };
      b.appendChild(lo);
      b.appendChild(el('p', 'up-cn', 'লগআউট করলে এই ফোন থেকে অ্যাকাউন্ট সরে যাবে। আবার লগইন করলে ব্যালেন্স ও আনলক করা কার্ড সব ফিরে পাবেন।'));
      redraw = paint;
    }
    paint();
  }
  function viewAdmin(b) {
    $('vssTitle').textContent = '🛡️ Admin';
    var L = [['💬', 'WhatsApp', ADM_TXT, waLink('আসসালামু আলাইকুম, একটা সাহায্য দরকার।\nCoupon Code: ' + devId())], ['📞', 'কল', ADM_TXT, 'tel:' + ADM], ['✈️', 'Telegram', '@forhadkhandakar', 'https://t.me/forhadkhandakar']];
    b.innerHTML = '<p class="vw-note" style="margin:0 0 6px">টাকা যোগ বা যেকোনো সমস্যায় সরাসরি যোগাযোগ করুন।</p>';
    L.forEach(function (x) { var a = document.createElement('a'); a.className = 'ad-b'; a.href = x[3]; a.target = '_blank'; a.rel = 'noopener'; a.innerHTML = '<i></i><span><b></b><small></small></span>'; a.querySelector('i').textContent = x[0]; a.querySelector('b').textContent = x[1]; a.querySelector('small').textContent = x[2]; b.appendChild(a); });
  }
  function viewHistory(b) {
    $('vssTitle').textContent = '🧾 লেনদেনের ইতিহাস';
    function paint() {
      b.innerHTML = '';
      if (!S.ledger.length) { b.innerHTML = '<div class="vh-empty">' + (S.loaded ? 'এখনো কোনো লেনদেন নেই' : 'লোড হচ্ছে…') + '</div>'; return; }
      S.ledger.forEach(function (x) {
        var d = el('div', 'vh-item'), l = el('div'), sp = x.kind === 'spend';
        l.appendChild(el('span', '', sp ? (x.ref || 'আনলক') + (x.amount === 0 ? ' (Premium)' : '') : x.kind === 'api' ? '🔑 ' + x.ref : 'টাকা যোগ — ' + (x.ref || '')));
        l.appendChild(el('small', '', new Date(x.created_at).toLocaleString('bn-BD', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' })));
        var a = el('b', '', (sp ? '− ' : '+ ') + money(x.amount)); if (sp) a.style.color = '#b3261e';
        d.appendChild(l); d.appendChild(a); b.appendChild(d);
      });
    }
    redraw = paint; paint();
  }
  function viewHelp(b) {
    $('vssTitle').textContent = '❓ Help';
    var S2 = [
      ['🔍', 'কীভাবে ভোটার খুঁজবেন', '<ol><li>বিভাগ → জেলা → উপজেলা → ইউনিয়ন বেছে নিন।</li><li>নাম, পিতা/মাতার নাম, জন্ম তারিখ বা ভোটার নম্বর লিখুন (বাংলা বা Banglish দুটোই চলে)।</li><li><b>খুঁজুন</b> চাপলে ফলাফল কার্ড আকারে আসবে। খোঁজা সম্পূর্ণ ফ্রি।</li></ol>'],
      ['👤', 'অ্যাকাউন্ট খোলা ও লগইন', '<ol><li>মেনু → <b>লগইন / রেজিস্ট্রেশন</b> (অথবা কার্ডের <b>Unlock</b> চাপলেই আসবে)।</li><li><b>রেজিস্ট্রেশন</b> ট্যাবে মোবাইল নম্বর বা ইমেইল ও পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর) দিন।</li><li>খোলার পর অ্যাকাউন্ট পেজে আপনার <b>Coupon Code</b> দেখতে পাবেন।</li><li>অন্য ফোনে একই নম্বর/ইমেইল ও পাসওয়ার্ড দিয়ে <b>লগইন</b> করলেই ব্যালেন্স ও আনলক করা কার্ড সব পাবেন।</li><li>পাসওয়ার্ড ভুলে গেলে এডমিনকে WhatsApp করুন, রিসেট করে দেবে।</li></ol>'],
      ['🔒', 'কার্ড লক ও আনলক', '<ul><li>ডিফল্টে ক্রমিক নং, ভোটার নম্বর, জন্ম তারিখ ও ঠিকানা ঝাপসা (ব্লার) থাকে।</li><li><b>🔓 Unlock Card</b> চাপলে ব্যালেন্স থেকে <b>৳৫</b> কাটে এবং ওই কার্ডের সব তথ্য খুলে যায়।</li><li>একবার আনলক করা কার্ড আপনার অ্যাকাউন্টে সেভ থাকে — আবার টাকা কাটবে না।</li><li><b>Premium</b> মেয়াদ থাকলে আনলক ফ্রি।</li></ul>'],
      ['💳', 'রিচার্জ করার নিয়ম (ধাপে ধাপে)', '<ol><li>আগে <b>লগইন</b> করুন। তারপর মেনু → <b>Upgrade</b> খুলুন।</li><li><b>বিকাশ</b> বা <b>নগদ</b> বেছে নিন, নম্বর কপি করে অ্যাপ থেকে <b>Send Money</b> করুন (সর্বনিম্ন ৳৫০)।</li><li>কত টাকা পাঠিয়েছেন তা বেছে নিন এবং পেমেন্টের <b>TrxID</b> বসিয়ে <b>রিকোয়েস্ট জমা দিন</b> চাপুন।</li><li>জমা হলে একটি সবুজ <b>“স্ক্রিনশট WhatsApp-এ পাঠান”</b> বাটন আসবে। চাপুন, পেমেন্টের স্ক্রিনশটটি জুড়ে এডমিনকে Send করুন — <b>তাহলে এডমিন দ্রুত অনুমোদন দেবেন</b>।</li><li>অনুমোদন হলে আপনার ব্যালেন্সে <b>নিজে থেকেই টাকা যোগ</b> হবে। তখন <b>Unlock Card</b> চেপে কার্ড খুলুন।</li></ol>'],
      ['🔑', 'API Key (Premium)', '<ul><li>এডমিনের দেওয়া <b>API Key</b> Upgrade পেজের নিচের <b>API Key</b> অংশে বসান।</li><li>মেয়াদ চালু হবে এবং কত দিন বাকি তা Upgrade পেজে দেখাবে।</li><li>Key শুধু একবার ও একটি অ্যাকাউন্টে কাজ করে।</li></ul>'],
      ['👨‍👩‍👧', 'পরিবার দেখা', '<ul><li>কার্ডের <b>পরিবার</b> বাটনে ওই ব্যক্তির পিতা, মাতা, ভাই-বোন ও ছেলে-মেয়ে দেখা যায়।</li><li>প্রতিজনের পাশের <b>Unlock</b> চেপে আলাদাভাবে খুলতে পারবেন।</li></ul>'],
      ['📢', 'নোটিশ', '<ul><li>এডমিনের পাঠানো খবর/অফার মেনুর <b>নোটিশ</b> বাটনে দেখা যায়। নতুন নোটিশ এলে লাল সংখ্যা দেখাবে।</li><li>জরুরি নোটিশ সাইট খুললেই একটি পপআপে আসবে।</li></ul>'],
      ['🎫', 'Voter Slip', '<ul><li>আনলক করা কার্ডে <b>🎫 Voter Slip</b> বাটন আসে।</li><li>ছবি, প্রার্থীর নাম, মার্কা ও ভোটকেন্দ্র বসিয়ে HD ছবি, A4 PDF বা ZIP নামাতে পারবেন।</li></ul>'],
      ['⚠️', 'গুরুত্বপূর্ণ কথা', '<ul><li>ব্যালেন্স, মেয়াদ ও আনলক করা কার্ড <b>সার্ভারে আপনার অ্যাকাউন্টে</b> সুরক্ষিত থাকে।</li><li>পাসওয়ার্ড, API Key বা Coupon Code অন্য কাউকে দেবেন না।</li><li>পেমেন্টের TrxID ভুল দিলে অনুমোদন হবে না — ভালোভাবে দেখে দিন।</li></ul>'],
      ['📞', 'যোগাযোগ', '<ul><li>💬 WhatsApp: <a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">' + ADM_TXT + '</a></li><li>✈️ Telegram: <a href="https://t.me/forhadkhandakar" target="_blank" rel="noopener">@forhadkhandakar</a></li><li>📱 ফোন: <a href="tel:' + ADM + '">' + ADM_TXT + '</a></li></ul>']
    ];
    b.innerHTML = '<div class="hp-top"><b>ব্যবহার নির্দেশিকা</b><small>প্রতিটি অংশ চাপলে বিস্তারিত দেখা যাবে</small></div>';
    S2.forEach(function (x, i) { var d = document.createElement('details'); d.className = 'hp'; if (i === 0) d.open = true; d.innerHTML = '<summary><span>' + x[0] + '</span><span>' + x[1] + '</span></summary><div class="hb">' + x[2] + '</div>'; b.appendChild(d); });
  }

  menu.addEventListener('click', function (e) {
    var it = e.target.closest('[data-act]'); if (!it) return;
    var act = it.dataset.act; menuOpen(false);
    if (act === 'pay' || act === 'wallet' || act === 'history' || act === 'help' || act === 'admin' || act === 'account' || act === 'notice') openSheet(act);
    else if (act === 'id') copy(devId(), '📋 Coupon Code কপি হয়েছে');
    else if (act === 'share') { var url = location.href.split('#')[0]; if (navigator.share) navigator.share({ title: document.title, url: url }).catch(function () {}); else copy(url, '🔗 লিংক কপি হয়েছে'); }
  });

  /* ---------- সাইটের অন্য অংশের জন্য API ---------- */
  window.VSWallet = {
    deviceId: devId,
    open: function () { openSheet('pay'); },
    balance: function () { return S.balance; },
    isActive: active,
    canSpend: function (n) { return !S.banned && (active() || S.balance >= n); },
    /* সার্ভারে খরচ — Promise<{ok, free, msg}> */
    loggedIn: loggedIn,
    authForm: authForm,
    openAccount: function () { openSheet('account'); },
    spend: function (amount, reason, no) {
      return call('POST', '/api/spend', { ref: String(reason || '').slice(0, 60), no: no ? String(no) : undefined }).then(function (j) {
        apply(j); return { ok: true, free: !!j.free };
      }).catch(function (e) {
        if (e.code === 'LOW' || e.code === 'BANNED' || e.code === 'LOGIN') sync();
        return { ok: false, msg: e.code === 'LOW' ? '❌ ব্যালেন্স কম' : '❌ ' + e.message, code: e.code };
      });
    },
    sync: sync
  };
  devId(); secret(); refreshBal(); updUser(); badgeN(); sync(); loadNotices();
  setInterval(function () { if (!document.hidden) sync(); }, 45000);
  setInterval(function () { if (!document.hidden) loadNotices(); }, 180000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { sync(); loadNotices(); } });
})();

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
  function linkCode(code) { // অন্য ফোনের Coupon Code বসিয়ে একই ব্যালেন্স পাওয়া
    if (!API) return Promise.reject(new Error('সার্ভার সেট করা হয়নি'));
    var a = new Uint8Array(32); crypto.getRandomValues(a); var ns = b64u(a);
    return fetch(API + '/api/link', { method: 'POST', cache: 'no-store', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ id: code, secret: ns }) })
      .then(function (r) { return r.json().catch(function () { return {}; }); })
      .catch(function () { throw new Error('ইন্টারনেট/সার্ভারে সংযোগ হচ্ছে না'); })
      .then(function (j) {
        if (!(j && j.ok)) throw new Error((j && j.error) || 'কোডটি পাওয়া যায়নি');
        lsSet(DK, code); lsSet(SK, ns); lsSet(RK, '1'); lsSet(CK, ''); location.reload();
      });
  }
  function askLink() {
    var v = (prompt('Coupon Code লিখুন (VS-XXXX-XXXX-XXXX)') || '').trim().toUpperCase();
    if (!v) return;
    if (!/^VS-[0-9A-Z]{4}-[0-9A-Z]{4}-[0-9A-Z]{4}$/.test(v)) { alert('Coupon Code সঠিক নয়'); return; }
    linkCode(v).catch(function (e) { alert(e.message); });
  }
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
  var S = { balance: 0, planUntil: 0, banned: false, payments: [], ledger: [], skew: 0, loaded: false, err: '' };
  try { var c = JSON.parse(lsGet(CK) || 'null'); if (c && c.id === devId()) { S.balance = Number(c.balance) || 0; S.planUntil = Number(c.planUntil) || 0; S.skew = Number(c.skew) || 0; } } catch (e) {}
  function active() { return S.planUntil > Date.now() + S.skew; }
  function persist() { lsSet(CK, JSON.stringify({ id: devId(), balance: S.balance, planUntil: S.planUntil, skew: S.skew })); }
  function apply(j) {
    S.balance = Number(j.balance) || 0; S.planUntil = Number(j.planUntil) || 0; S.banned = !!j.banned; S.skew = (j.now || Date.now()) - Date.now(); S.loaded = true; S.err = '';
    if (j.payments) S.payments = j.payments; if (j.ledger) S.ledger = j.ledger;
    persist(); refreshBal();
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

  /* ---------- মেনু ও শিট ---------- */
  var btn = $('vsMenuBtn'), menu = $('vsMenu'), sheet = $('vsSheet');
  function menuOpen(o) { menu.classList.toggle('on', o); btn.classList.toggle('on', o); btn.setAttribute('aria-expanded', o); menu.setAttribute('aria-hidden', !o); if (o) { refreshBal(); sync(); } later(); }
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
    if (view === 'pay' || view === 'wallet') viewWallet(b); else if (view === 'admin') viewAdmin(b); else if (view === 'history') viewHistory(b); else viewHelp(b);
    sheet.setAttribute('data-v', (view === 'pay' || view === 'wallet') ? 'wallet' : (view === 'admin' || view === 'history') ? view : 'help');
    var bx = sheet.querySelector('.vss-box'); bx.style.animation = 'none'; void bx.offsetWidth; bx.style.animation = '';
    var ft = document.createElement('button'); ft.type = 'button'; ft.className = 'vss-foot'; ft.textContent = '✕ বন্ধ করুন'; ft.onclick = closeSheet; b.appendChild(ft);
    sheet.classList.add('on'); sync(); later();
  }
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
  function viewWallet(b) {
    $('vssTitle').textContent = '⭐ Upgrade';
    b.innerHTML = '<div class="up-hero up-slim"><div class="up-hl"><small>আপনার ব্যালেন্স</small><b id="upBal"></b></div><div class="up-plan" id="upPlan"><i></i><div><b></b><small></small></div></div></div>' +
      '<div id="upAl"></div><div id="upPane"></div><div class="up-sec" id="upKey"></div>' +
      '<div class="up-cc"><span class="e">🎟️</span><div class="m"><small>Coupon Code</small><code id="upId"></code></div><button type="button" id="upIdC">কপি</button></div>' +
      '<p class="up-cn">এই কোড অন্য ফোনে বসালে একই ব্যালেন্স পাবেন। অচেনা কাউকে কোডটি দেবেন না — কোড থাকলেই ব্যালেন্স খরচ করা যায়।</p>' +
      '<button type="button" class="up-lk" id="upLk">📲 অন্য ফোনের Coupon Code বসান</button>';
    $('upId').textContent = devId();
    $('upIdC').onclick = function () { copy(devId(), '📋 Coupon Code কপি হয়েছে'); };
    $('upLk').onclick = askLink;
    paneAdd($('upPane')); paneKey($('upKey'));
    function paint() {
      refreshBal();
      var pl = planLine(), box = $('upPlan'); if (!box) return;
      box.className = 'up-plan' + (pl.on ? ' on' : ''); box.querySelector('i').textContent = pl.i; box.querySelector('b').textContent = pl.t; box.querySelector('small').textContent = pl.s;
      var al = $('upAl'); al.innerHTML = '';
      if (S.banned) { var a = el('div', 'up-alert bad', '🚫 আপনার অ্যাকাউন্ট সীমাবদ্ধ করা হয়েছে। এডমিনের সাথে যোগাযোগ করুন।'); al.appendChild(a); }
      else if (S.authDead) {
        var d = el('div', 'up-alert bad', '⚠️ এই ডিভাইসের সংযোগ বন্ধ (লক-আউট) করা আছে। এডমিনকে জানান — এডমিন “লক-আউট খুলুন” দিলে এখানে “আবার চেষ্টা” চাপলেই আগের ব্যালেন্স ফিরে আসবে।');
        var rb = el('button', '', '🔄 আবার চেষ্টা'); rb.type = 'button'; rb.onclick = function () { lsSet(RK, ''); S.authDead = false; sync(); }; d.appendChild(rb);
        var cb = el('button', '', '🎟️ Coupon Code বসান'); cb.type = 'button'; cb.style.marginLeft = '6px'; cb.onclick = askLink; d.appendChild(cb);
        var nb = el('button', '', 'নতুন Coupon Code নিন'); nb.style.marginLeft = '6px'; nb.type = 'button'; nb.onclick = function () { if (confirm('নতুন কোড নিলে বর্তমান কোড আর কাজ করবে না। নিশ্চিত?')) newIdentity(); }; d.appendChild(nb); al.appendChild(d);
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
      var h = $('upRqH'); if (h) h.hidden = !S.payments.length;
      var dn = $('upD'); if (dn && dn.firstChild && !S.payments.some(function (p) { return p.status === 'pending'; })) dn.innerHTML = '';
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
      '<p class="up-tip">জমা দিলেই এডমিন প্যানেলে চলে যাবে। এডমিন যাচাই করলে <b>অটোমেটিক ব্যালেন্স যোগ হয়ে যাবে</b> — কোড বসানোর দরকার নেই।</p>' +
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
        $('upD').innerHTML = '<div class="up-done"><b>🎉 রিকোয়েস্ট জমা হয়েছে</b><small>এডমিন যাচাই করলেই ' + bn(amt) + ' টাকা অটো যোগ হবে। এই পেজ খোলা রাখলে নিজে নিজেই আপডেট হবে।</small></div>';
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
      ['🔍', 'কীভাবে ভোটার খুঁজবেন', '<ol><li>বিভাগ → জেলা → উপজেলা → ইউনিয়ন বেছে নিন।</li><li>নাম, পিতা/মাতার নাম, জন্ম তারিখ বা ভোটার নম্বর লিখুন (বাংলা বা Banglish দুটোই চলে)।</li><li><b>খুঁজুন</b> চাপলে ফলাফল কার্ড আকারে আসবে।</li></ol>'],
      ['🔒', 'কার্ড লক ও আনলক', '<ul><li>ডিফল্টে ভোটার নম্বর, জন্ম তারিখ ও ঠিকানা ঝাপসা (ব্লার) থাকে।</li><li><b>🔓 Unlock Card</b> চাপলে ব্যালেন্স থেকে <b>৳৫</b> কাটে এবং ওই কার্ডের সব তথ্য খুলে যায়।</li><li><b>Premium</b> মেয়াদ থাকলে আনলক ফ্রি।</li><li>আনলক ছাড়া ID কপি, সব কপি, শেয়ার ও ডাউনলোড বন্ধ থাকে।</li></ul>'],
      ['💳', 'টাকা যোগ করার ধাপ', '<ol><li>মেনু → <b>Upgrade</b> খুলুন।</li><li>বিকাশ বা নগদের নম্বরে Send Money করুন।</li><li>টাকার পরিমাণ ও <b>TrxID</b> দিয়ে <b>রিকোয়েস্ট জমা দিন</b> চাপুন।</li><li>এডমিন যাচাই করে অনুমোদন দিলে <b>অটোমেটিক ব্যালেন্স যোগ</b> হবে — কোড বসানোর দরকার নেই।</li></ol>'],
      ['🔑', 'API Key (Premium)', '<ul><li>এডমিনের দেওয়া <b>API Key</b> Upgrade পেজের <b>API Key</b> ট্যাবে বসান।</li><li>মেয়াদ চালু হবে এবং কত দিন বাকি তা Upgrade পেজে দেখাবে।</li><li>Key শুধু একবার ও একটি ডিভাইসে কাজ করে।</li></ul>'],
      ['👨‍👩‍👧', 'পরিবার দেখা', '<ul><li>কার্ডের <b>পরিবার</b> বাটনে একই পিতা-মাতার সবাইকে দেখা যায়।</li><li>এখানেও প্রতিজনের পাশের <b>Unlock</b> চেপে আলাদাভাবে খুলতে পারবেন।</li></ul>'],
      ['🎫', 'Voter Slip', '<ul><li>আনলক করা কার্ডে <b>🎫 Voter Slip</b> বাটন আসে।</li><li>ছবি, প্রার্থীর নাম, মার্কা ও ভোটকেন্দ্র বসিয়ে HD ছবি, A4 PDF বা ZIP নামাতে পারবেন।</li></ul>'],
      ['⚠️', 'গুরুত্বপূর্ণ কথা', '<ul><li>ব্যালেন্স ও মেয়াদ <b>সার্ভারে</b> সুরক্ষিত থাকে; ব্রাউজারে শুধু আপনার Coupon Code থাকে।</li><li>ব্রাউজারের ডাটা মুছলে Coupon Code হারাতে পারেন — তাই কোডটি কপি করে রাখুন এবং এডমিনকে জানান।</li><li>API Key বা পেমেন্টের তথ্য অন্য কাউকে দেবেন না।</li></ul>'],
      ['📞', 'যোগাযোগ', '<ul><li>💬 WhatsApp: <a href="https://wa.me/' + WA + '" target="_blank" rel="noopener">' + ADM_TXT + '</a></li><li>✈️ Telegram: <a href="https://t.me/forhadkhandakar" target="_blank" rel="noopener">@forhadkhandakar</a></li><li>📱 ফোন: <a href="tel:' + ADM + '">' + ADM_TXT + '</a></li></ul>']
    ];
    b.innerHTML = '<div class="hp-top"><b>ব্যবহার নির্দেশিকা</b><small>প্রতিটি অংশ চাপলে বিস্তারিত দেখা যাবে</small></div>';
    S2.forEach(function (x, i) { var d = document.createElement('details'); d.className = 'hp'; if (i === 0) d.open = true; d.innerHTML = '<summary><span>' + x[0] + '</span><span>' + x[1] + '</span></summary><div class="hb">' + x[2] + '</div>'; b.appendChild(d); });
  }

  menu.addEventListener('click', function (e) {
    var it = e.target.closest('[data-act]'); if (!it) return;
    var act = it.dataset.act; menuOpen(false);
    if (act === 'pay' || act === 'wallet' || act === 'history' || act === 'help' || act === 'admin') openSheet(act);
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
    spend: function (amount, reason) {
      return call('POST', '/api/spend', { ref: String(reason || '').slice(0, 60) }).then(function (j) {
        apply(j); return { ok: true, free: !!j.free };
      }).catch(function (e) {
        if (e.code === 'LOW' || e.code === 'BANNED') sync();
        return { ok: false, msg: e.code === 'LOW' ? '❌ ব্যালেন্স কম' : '❌ ' + e.message, code: e.code };
      });
    },
    sync: sync
  };
  devId(); secret(); refreshBal(); sync();
  setInterval(function () { if (!document.hidden) sync(); }, 45000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) sync(); });
})();

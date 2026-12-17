'use strict';
/* ============ Banglish / Bengali matching — verbatim port of the live site's tested logic ============ */
function normalizeBn(s){ if(!s) return ''; s=s.normalize('NFC').replace(/\u09DF/g,'\u09AF\u09BC').replace(/\u09DC/g,'\u09A1\u09BC').replace(/\u09DD/g,'\u09A2\u09BC').replace(/\u200C/g,'').replace(/\u200D/g,''); return s.replace(/\s+/g,' ').trim(); }
const CONS={'ক':'k','খ':'kh','গ':'g','ঘ':'gh','ঙ':'ng','চ':'ch','ছ':'ch','জ':'j','ঝ':'jh','ঞ':'n','ট':'t','ঠ':'th','ড':'d','ঢ':'dh','ণ':'n','ত':'t','থ':'th','দ':'d','ধ':'dh','ন':'n','প':'p','ফ':'f','ভ':'bh','ম':'m','য':'j','র':'r','ল':'l','শ':'sh','ষ':'sh','স':'s','হ':'h','ব':'b'};
const VSIGN={'া':'a','ি':'i','ী':'i','ু':'u','ূ':'u','ৃ':'ri','ে':'e','ৈ':'oi','ো':'o','ৌ':'ou','্':'','ং':'ng','ঃ':'','ঁ':'','ৎ':'t'};
const VOW={'অ':'o','আ':'a','ই':'i','ঈ':'i','উ':'u','ঊ':'u','ঋ':'ri','এ':'e','ঐ':'oi','ও':'o','ঔ':'ou'};
const BDIG={'০':'0','১':'1','২':'2','৩':'3','৪':'4','৫':'5','৬':'6','৭':'7','৮':'8','৯':'9'};
function transliterate(s){ s=normalizeBn(s); return s.split(' ').map(word=>{
  const ch=[...word]; let out='';
  for(let i=0;i<ch.length;i++){ const c=ch[i];
    if(c==='\u09BC') continue;
    if(BDIG[c]!==undefined){ out+=BDIG[c]; continue; }
    if(CONS[c]){ let base=CONS[c];
      if(ch[i+1]==='\u09BC'){ if(c==='ড')base='r'; else if(c==='ঢ')base='rh'; else if(c==='য')base='y'; }
      out+=base;
      let nxt=ch[i+1]||''; if(nxt==='\u09BC') nxt=ch[i+2]||'';
      if(CONS[nxt]) out+='o';
      continue; }
    if(VSIGN[c]!==undefined){ out+=VSIGN[c]; continue; }
    if(VOW[c]){ out+=VOW[c]; continue; }
  } return out; }).join(' '); }
const ALIAS={}, ALIASV={};
function _a(c,v){ v.forEach(x=>{ ALIAS[x]=c; if(x!==c) (ALIASV[c]=ALIASV[c]||[]).push(x); }); ALIAS[c]=c; }
_a('hak',['haque','hoque','haq','hak','hok','hoq','hague']);
_a('md',['md','moh','muh','mo','mohd','muhd','mohammad','mohammed','muhammad','mohamad','muhammed','mohammod','mahammad']);
_a('uddin',['uddin','udin','uddeen']); _a('islam',['islam','eslam']);
_a('hossain',['hossain','hossen','hussain','hussein','hosain','hossan']);
_a('khatun',['khatun','khatoon']); _a('begum',['begum','begom']);
_a('akter',['akter','aktar','akther']); _a('ali',['ali','aly']);
_a('mia',['mia','miah','miya']); _a('ullah',['ullah','ulla']);
_a('rahman',['rahman','rahaman','rohman']); _a('karim',['karim','korim']);
_a('fatema',['fatema','fatima','fatma']); _a('ayesha',['ayesha','aysha','aesha','ayesa']);
_a('nasrin',['nasrin','nasreen']); _a('parvin',['parvin','parveen','parbin']);
_a('sarker',['sarker','sarkar','serkar']); _a('sikder',['sikder','sikdar','shikder']);
_a('chowdhury',['chowdhury','choudhury','chowdury','choudhuri']);
_a('majhi',['majhi','maji','majhee']); _a('bhuiyan',['bhuiyan','bhuiya','buiyan','bhuyan']);
_a('molla',['molla','mollah','mulla']); _a('kazi',['kazi','kaji','quazi']);
_a('sheikh',['sheikh','sheik','shaikh','shek']); _a('mir',['mir','meer']);
_a('sultana',['sultana']); _a('yeasmin',['yeasmin','yasmin','easmin','yesmin']);
_a('abdur',['abdur','abdul','abdoul']); _a('nur',['nur','noor']);
function _rep(t){ return t.replace(/ph/g,'f').replace(/bh/g,'b').replace(/v/g,'b').replace(/z/g,'j').replace(/q/g,'k')
     .replace(/chh/g,'ch').replace(/sh/g,'s').replace(/kh/g,'k').replace(/gh/g,'g').replace(/jh/g,'j').replace(/ch/g,'s')
     .replace(/aa/g,'a').replace(/ee/g,'i').replace(/oo/g,'u').replace(/ou/g,'o').replace(/oi/g,'o').replace(/ai/g,'a')
     .replace(/(.)\1+/g,'$1'); }
function looseToken(tok){ let t=tok.toLowerCase().replace(/[^a-z0-9]/g,'');
  if(ALIAS[t]) return ALIAS[t];
  t=_rep(t);
  return ALIAS[t]||t; }
function _bn(c,list){ list.forEach(b=>{ const r=transliterate(b).replace(/[^a-z0-9]/g,''); [r,_rep(r)].forEach(v=>{ if(v && v!==c && !ALIAS[v]){ ALIAS[v]=c; (ALIASV[c]=ALIASV[c]||[]).push(v); } }); }); ALIAS[c]=c; }
/* উপাধি/সম্মানসূচক শব্দ — সার্চে ঐচ্ছিক (মোঃ রুবেল → রুবেল, মোঃ রুবেল চৌধুরী) */
const TITLES=new Set(['md','mst','haji','alhaj','dr']);
_bn('md',['মোঃ','মো','মোহাম্মদ','মুহাম্মদ','মোহাম্মাদ','মুহাম্মাদ','মোহাম্মেদ','মুহাম্মেদ','মহাম্মদ','মোহাঃ','মোহা','মোহামদ','মোহাম্মদ']);
_a('mst',['mst','mosammat','mosammot','mosamat','mosa','mocha','mosha','musammat']);
_bn('mst',['মোছাঃ','মোছা','মোসাঃ','মোসা','মোসাম্মৎ','মোছাম্মৎ','মোসাম্মাৎ','মোছাম্মাৎ','মোসাম্মাত','মোছাম্মাত','মোছাম্মত','মোসাম্মত','মোসামমৎ']);
_a('haji',['haji','hazi','hajee','hajji','hajy']); _bn('haji',['হাজী','হাজি','হাজ্বী']);
_a('alhaj',['alhaj','alhaz','alhajj','alhajh']); _bn('alhaj',['আলহাজ্ব','আলহাজ','আলহাজ্জ','আলহাজ্জ্ব']);
_a('dr',['dr','doctor','dactar','daktar']); _bn('dr',['ডাঃ','ডা','ডাক্তার','ডাক্টার']);
/* সাধারণ বানান-ভেদ: আব্দুল/আবদুল, আহমেদ/আহমদ, মোস্তফা/মুস্তাফা … */
_a('abdur',['abdur','abdul','abdoul','abdol','abodul','abodur','abodol']); _bn('abdur',['আবদুল','আব্দুল','আবদুর','আব্দুর','আবদুল','আব্দূল']);
_bn('abdullah',['আব্দুল্লাহ','আবদুল্লাহ','আব্দুল্লা','আবদুল্লা','আব্দুল্লাহ']); _a('abdullah',['abdullah','abdulla','abdulah','abdullha']);
_a('ahmed',['ahmed','ahmad','ahamed','ahamad','ahammed','ahammad','ahmod','ahomod','ahomed','ahomad','ahammod','ahommod','ahommed','ahmmed']);
_bn('ahmed',['আহমেদ','আহমদ','আহম্মদ','আহাম্মদ','আহাম্মেদ','আহমাদ','আহম্মেদ','আহমাদ']);
_a('mostafa',['mostafa','mustafa','mostofa','mustofa','mostapha','mustapha']); _bn('mostafa',['মোস্তফা','মোস্তাফা','মুস্তাফা','মুস্তফা','মোস্তাফা']);
_a('jahangir',['jahangir','jahangeer','johangir','jahamgir']); _bn('jahangir',['জাহাঙ্গীর','জাহাঙ্গির','জাহাংগীর','জাহাংগির','জাহাঙ্গীর']);
_a('hossain',['hosen','hosein','hosan']); _bn('hossain',['হোসেন','হোসাইন','হুসাইন','হোসেইন','হুসেন','হোছেন','হোসাইন']);
function looseKey(lat){ return lat.split(/\s+/).filter(Boolean).map(looseToken).join(' '); }
function skeleton(t){ return t.replace(/[aeiou]/g,''); }
function skeletonY(t){ return t.replace(/[aeiouy]/g,''); } // y-ও স্বরের মতো (য়-এর বানান-ভেদ: পিয়ার = piyar/piar/pior) — একটু কম স্কোর
/* য়/y এর সম্ভাব্য রূপ: piar ⇄ piyar ⇄ pir — ইনডেক্সের প্রথম-৩-অক্ষরের বালতি যেন মিস না হয় */
function yVars(v){ const o=new Set([v]); if(v.indexOf('y')>0) o.add(v.replace(/(?!^)y/g,'')); const ins=v.replace(/([aeiou])(?=[aeiou])/g,'$1y'); if(ins!==v) o.add(ins); const vy=v.replace(/(?!^)y/g,'i'); if(vy!==v) o.add(vy); return [...o]; }
function lev(a,b,limit){ if(Math.abs(a.length-b.length)>limit) return limit+1;
  let prev=[...Array(b.length+1).keys()];
  for(let i=1;i<=a.length;i++){ const cur=[i]; let best=i;
    for(let j=1;j<=b.length;j++){ cur[j]=Math.min(prev[j]+1,cur[j-1]+1,prev[j-1]+(a[i-1]!==b[j-1]?1:0)); best=Math.min(best,cur[j]); }
    if(best>limit) return limit+1; prev=cur; }
  return prev[b.length]; }
function tokenMatch(qt,storedToks,storedSkels){ let best=0; const qsk=skeleton(qt);
  for(let i=0;i<storedToks.length;i++){ const st=storedToks[i];
    if(qt===st) return 100;
    if(qt.length>=3&&qsk.length>=2&&qsk===storedSkels[i]) best=Math.max(best,90);
    else if(qt.length>=3&&st.includes(qt)&&qt.length>=st.length-2) best=Math.max(best,85);
    if(best<80 && qt.length>=3){ const ys=skeletonY(qt); if(ys.length>=2 && ys===skeletonY(st)) best=Math.max(best,80); } // লম্বা শব্দ ছোট নামে মিলবে না (ফরিদুল ≠ ফরিদ)
  } return best; }
function tokenMatchFuzzy(qt,storedToks){ let best=tokenMatch(qt,storedToks,storedToks.map(skeleton));
  if(best>0) return best;
  for(const st of storedToks){ const d=lev(qt,st,2);
    if(qt.length>=4&&d===1) best=Math.max(best,70);
    else if(qt.length>=7&&d===2) best=Math.max(best,60); }
  return best; }
const isBn=s=>/[\u0980-\u09FF]/.test(s);
const BN_TITLES=new Set(['মো','মোহা','মোহাম্মদ','মুহাম্মদ','মোহাম্মাদ','মুহাম্মাদ','মোহাম্মেদ','মুহাম্মেদ','মোছা','মোসা','মোসাম্মৎ','মোছাম্মৎ','মোসাম্মাৎ','মোছাম্মাৎ','মোসাম্মাত','মোছাম্মাত','হাজী','হাজি','আলহাজ্ব','আলহাজ','ডা','ডাক্তার']);
const _bnTitle=t=>BN_TITLES.has(t.replace(/[.:\u0983।,]/g,''));
const _stCache=new Map();
function storedToks(lk){ let r=_stCache.get(lk); if(r) return r; const raw=lk?lk.split(' '):[]; const set=new Set(raw); for(const t of raw) set.add(looseToken(t)); r=[...set]; if(_stCache.size>20000) _stCache.clear(); _stCache.set(lk,r); return r; }
/* সব টোকেন মিলতে হবে; উপাধি (md, haji…) থাকলেও না থাকলেও চলবে, মিললে সামান্য বোনাস */
function scoreTokens(qts,toks){ let core=qts.filter(t=>!TITLES.has(t)); const titles=core.length?qts.filter(t=>TITLES.has(t)):[]; if(!core.length) core=qts;
  let tot=0; for(const qt of core){ const sc=tokenMatchFuzzy(qt,toks); if(sc===0) return 0; tot+=sc; }
  let r=tot/core.length; for(const t of titles){ if(toks.includes(t)){ r=Math.min(100,r+3); break; } } return r; }
function fieldScore(q,row,fidx){ const bnCol={13:3,14:5,15:6}[fidx]; const toks=storedToks(row[fidx]);
  if(isBn(q)){ const qb=normalizeBn(q); const bn=normalizeBn(row[bnCol]);
    const bt=bn.split(' '), whole=t=>t.split(' ').every(w=>bt.includes(w)); // পুরো শব্দ মিললে ওপরে, শব্দের অংশ মিললে একটু নিচে
    if(bn.includes(qb)) return whole(qb)?100:88;
    if(qb.split(' ').every(t=>bn.includes(t))) return 85;
    const qcore=qb.split(' ').filter(t=>!_bnTitle(t));
    if(qcore.length && qcore.length<qb.split(' ').length){ if(bn.includes(qcore.join(' '))) return whole(qcore.join(' '))?96:86; if(qcore.every(t=>bn.includes(t))) return 84; }
    // ধ্বনিগত মিল: আলি / আলী / আলিম … লিপ্যন্তর করে মেলানো
    const qb2=looseKey(transliterate(qb)).split(' ').filter(Boolean); if(!qb2.length) return 0;
    return Math.round(scoreTokens(qb2,toks)*0.9); }
  const qts=looseKey(q).split(' ').filter(Boolean); if(!qts.length) return 0;
  return scoreTokens(qts,toks); }
/* ============ Searcher (index-driven, chunked records) ============ */
/* ইনডেক্স প্রথম ৩ অক্ষরে ভাগ করা — স্বরের ভেদ (rahim/rohim, hosen/hosein, mohammad/muhammad) যেন মিস না হয় */
const VSWAP={a:'o',o:'au',u:'o',i:'e',e:'i'};
function prefVariants(p){ const out=new Set(); for(let i=1;i<p.length;i++){ const alt=VSWAP[p[i]]; if(alt) for(const c of alt) out.add(p.slice(0,i)+c+p.slice(i+1)); } return out; }
function decodeDeltas(arr){ const out=[]; let s=0; for(const d of arr){ s+=d; out.push(s); } return out; }
function createSearcher(env, META, base){ base=base||'data/'; // district data dir: 'data/' Noakhali, 'data/feni/' Feni, ...
  const CH=META.chunk;
  const chunkCache=new Map(), detCache=new Map(), idxCache=new Map(), vCache=new Map(), yCache=new Map();
  function loadChunk(c){ if(!chunkCache.has(c)) chunkCache.set(c, env.loadText(base+'c'+c+'.js','__chunk',String(c)).then(t=>t.split('\n').map(l=>l.split('\t')))); return chunkCache.get(c); }
  function loadDet(c){ if(!detCache.has(c)) detCache.set(c, env.loadText(base+'d'+c+'.js','__detchunk',String(c)).then(t=>t.split('\n').map(l=>l.split('\t')))); return detCache.get(c); }
  function loadIdx(f,p){ const k=f+':'+p; if(!idxCache.has(k)) idxCache.set(k, env.loadObj(base+'i'+f+'-'+p+'.js','__idx',k).then(x=>x||null)); return idxCache.get(k); }
  function loadV(code){ if(!vCache.has(code)) vCache.set(code, env.loadObj(base+'v'+code+'.js','__vno',code).then(x=>x||null)); return vCache.get(code); }
  function loadY(y){ if(!yCache.has(y)) yCache.set(y, env.loadObj(base+'y'+y+'.js','__yidx',y).then(x=>x||null)); return yCache.get(y); }
  function recFrom(id, l){ const r=[l[0],l[1],l[2],l[3],l[4],l[5],l[6],'',l[7],l[8],l[9],'','',l[10]||'',l[11]||'',l[12]||'']; return {id, r, a: META.areas[l[0]]||{}}; }
  async function fetchRecs(ids){ const byChunk=new Map(); for(const id of ids){ const c=Math.floor(id/CH); if(!byChunk.has(c)) byChunk.set(c,[]); byChunk.get(c).push(id); } const out=[]; await Promise.all([...byChunk].map(async([c,list])=>{ const lines=await loadChunk(c); for(const id of list){ const row=lines&&lines[id-c*CH]; if(row) out.push(recFrom(id,row)); } })); return out; }
  function _w(x){ return String(x==null?'':x).replace(/[০-৯]/g,d=>String('০১২৩৪৫৬৭৮৯'.indexOf(d))).replace(/[^0-9]/g,'').replace(/^0+(?=\d)/,''); }
  function scopeRanges(q){ if(q.area && META.areas[q.area]){ const a=META.areas[q.area]; return [[a.start,a.end]]; }
    if(q.ward){ const rs=Object.values(META.areas||{}).filter(a=>(!q.unionKey||a.union_key===q.unionKey)&&(!q.upa||a.upa===q.upa)&&(String(a.ward||'')===String(q.ward)||_w(a.ward)===_w(q.ward))).map(a=>[a.start,a.end]); if(rs.length) return rs; }
    if(q.unionKey){ const u=(META.unions||[]).find(u=>u.key===q.unionKey); if(u) return [[u.start,u.end]]; }
    if(q.upa){ const rs=(META.unions||[]).filter(u=>u.upa===q.upa).map(u=>[u.start,u.end]); if(rs.length) return rs; const ars=Object.values(META.areas||{}).filter(a=>a.upa===q.upa).map(a=>[a.start,a.end]); if(ars.length) return ars; } return null; }
  function inRanges(id, ranges){ if(!ranges) return true; return ranges.some(([s,e])=>id>=s&&id<=e); }
  function applyFilters(rec, q){ const r=rec.r, a=rec.a; if(q.unionKey && a.union_key!==q.unionKey) return false; if(q.upa && a.upa!==q.upa) return false; if(q.area && r[0]!==q.area) return false; if(q.ward && String(a.ward||'')!==String(q.ward) && _w(a.ward)!==_w(q.ward)) return false; if(q.gender && r[1]!==q.gender) return false; if(q.dob && r[8]!==q.dob) return false; if(q.year && r[9]!==q.year) return false; if(q.vno && !r[4].includes(q.vno)) return false; return true; }
  const TEXT_CAP=300, TEXT_SHOW=120; // নাম/পিতা/মাতা সার্চে সর্বোচ্চ কতজন প্রার্থী আনা ও দেখানো হবে
  const PART_MAX=30; // আংশিক মিল (শুধু নাম / শুধু পিতা-মাতা) সর্বোচ্চ কতজন দেখানো হবে
  function scoreRec(rec, q){ const r=rec.r; const FIELD_MIN=60, fs=(v,i)=>{ const x=fieldScore(v,r,i); return x>=FIELD_MIN?x:0; }; // দুর্বল মিল (ফরিদুল ≈ ফরিদ) বাদ
    const f=[]; if(q.name) f.push(['name',fs(q.name,13)]); if(q.father) f.push(['father',fs(q.father,14)]); if(q.mother) f.push(['mother',fs(q.mother,15)]);
    if(!f.length) return 100;
    const hit=f.filter(x=>x[1]>0); rec.m={}; f.forEach(([k,v])=>{ rec.m[k]=Math.round(v); }); rec.fq=f.length; rec.partial=false;
    const nt=s=>normalizeBn(s||'').split(' ').filter(t=>t&&!_bnTitle(t)).length; // বাড়তি শব্দ কম হলে আগে (ফরহাদ → "ফরহাদ" আগে, "ফরহাদ আলী খান" পরে)
    rec.ex=(q.name?Math.max(0,nt(r[3])-nt(q.name)):0)+(q.father?Math.max(0,nt(r[5])-nt(q.father)):0)+(q.mother?Math.max(0,nt(r[6])-nt(q.mother)):0);
    const avg=a=>a.reduce((x,y)=>x+y[1],0)/a.length;
    if(hit.length===f.length) return Math.round(avg(hit));
    if(q.partial && f.length>=2 && hit.length>=1){ rec.partial=true; return Math.round(avg(hit)*hit.length/f.length); }
    return -1; }
  function finish(recs, q){ const out=[]; for(const rec of recs){ if(!applyFilters(rec,q)) continue; const pct=scoreRec(rec,q); if(pct<0) continue; rec.pct=pct; out.push(rec); }
    out.sort((x,y)=>(x.partial-y.partial) || y.pct-x.pct || (x.ex||0)-(y.ex||0) || x.id-y.id); // সব মিলেছে → আগে
    if(!q.partial) return out; const full=out.filter(r=>!r.partial); return full.concat(out.filter(r=>r.partial).slice(0,PART_MAX)); }
  const RAWTOK=new Map();
  function qTokens(val){ if(!val) return []; const bn=isBn(val); const raw=bn? transliterate(val) : String(val).toLowerCase(); const base=bn? looseKey(raw) : looseKey(val);
    const rts=raw.split(/[^a-z0-9]+/).filter(Boolean), lts=base.split(' ').filter(Boolean);
    lts.forEach((t,i)=>{ const set=RAWTOK.get(t)||new Set(); set.add(rts[i]||t); RAWTOK.set(t,set); });
    return lts; }
  async function bucketScan(f, qt, ranges){ const pset=new Set(); const _vs=new Set(); for(const v0 of [qt,...(ALIASV[qt]||[])]) for(const v1 of yVars(v0)) _vs.add(v1); for(const v of _vs){ if(v.length<=3){ META.prefixes[f].forEach(p=>{ if(p.startsWith(v)||v.startsWith(p)) pset.add(p); }); } else { const p=v.slice(0,3); if(META.prefixes[f].includes(p)) pset.add(p); if(v.length>=4) prefVariants(p).forEach(x=>{ if(META.prefixes[f].includes(x)) pset.add(x); }); } }
    for(const rv0 of (RAWTOK.get(qt)||[])) for(const rv of yVars(rv0)){ if(rv.length>3){ const rp=rv.slice(0,3); if(META.prefixes[f].includes(rp)) pset.add(rp); prefVariants(rp).forEach(x=>{ if(META.prefixes[f].includes(x)) pset.add(x); }); } else { META.prefixes[f].forEach(p=>{ if(p.startsWith(rv)) pset.add(p); }); } }
    const blocks=await Promise.all([...pset].map(p=>loadIdx(f,p))); const idmap=new Map();
    for(const b of blocks){ if(!b) continue; for(const st in b){ const lt=looseToken(st); const cands=lt===st?[st]:[st,lt]; const l2=lt.replace(/o$/,''); if(l2!==lt){ cands.push(l2); if(ALIAS[l2]) cands.push(ALIAS[l2]); } const sc=tokenMatchFuzzy(qt,cands); if(sc>0){ for(const id of decodeDeltas(b[st])){ if(ranges && !inRanges(id,ranges)) continue; if(sc>(idmap.get(id)||0)) idmap.set(id,sc); } } } }
    return idmap; }
  async function genIds(q, ranges){
    const fields=[['n',q.name],['f',q.father],['m',q.mother]].filter(([,v])=>v);
    const prepared=fields.map(([f,v])=>{ let qts=[...new Set(qTokens(v))]; const nt=qts.filter(t=>!TITLES.has(t)); if(nt.length) qts=nt; const long=qts.filter(t=>t.length>2); if(long.length) qts=long;
      // খুব প্রচলিত শব্দ (khatun, begum, md…) ইনডেক্সে লাখ লাখ এন্ট্রি — সেগুলো স্ক্যান না করে বিরল শব্দ দিয়ে খুঁজি; প্রচলিত শব্দ পরে scoreRec দিয়ে মেলানো হয়
      const H=META.heavy||{}; const rare=qts.filter(t=>!H[t]);
      if(rare.length) qts=rare; else if(qts.length>1) qts=[qts.reduce((a,b)=>(H[a]||0)<=(H[b]||0)?a:b)];
      return [f,qts]; }).filter(([,qts])=>qts.length);
    // সব ফিল্ড ও টোকেনের ইনডেক্স একসাথে (parallel) লোড হয়
    const fmaps=await Promise.all(prepared.map(async([f,qts])=>{
      const tmaps=await Promise.all(qts.map(qt=>bucketScan(f,qt,ranges)));
      const fmap=new Map(); for(const [id] of tmaps[0]){ let sum=0, ok=true; for(const m of tmaps){ const sc=m.get(id); if(sc===undefined){ ok=false; break; } sum+=sc; } if(ok) fmap.set(id, sum/tmaps.length); }
      return fmap; }));
    /* কোনো ঘরের (যেমন মাতার নাম) ইনডেক্স-বানান না মিললে পুরো সার্চ খালি হবে না — যে ঘরগুলো প্রার্থী দিয়েছে তাদের দিয়ে খুঁজে, চূড়ান্ত মিল scoreRec-এ বাংলা লেখা দিয়ে যাচাই হয় */
    const live=fmaps.filter(m=>m.size>0);
    let use=live.length?live:fmaps;
    if(use.length>1){ let inter=null; for(const m of use){ if(inter===null){ inter=new Set(m.keys()); } else { for(const id of [...inter]) if(!m.has(id)) inter.delete(id); } } if(inter && inter.size===0){
      /* কোনো ঘরের বানান না মিললেও সব ঘর একসাথে ফেলে দেব না: যেসব ঘরের জোড়া মিলে আছে (যেমন নাম∩পিতা) সেগুলোর প্রার্থী নিই; চূড়ান্ত মিল scoreRec-এ যাচাই হয় */
      const pair=new Map(); for(let i=0;i<use.length;i++) for(let j=i+1;j<use.length;j++){ for(const id of use[i].keys()){ if(use[j].has(id)){ const sc=(use[i].get(id)+use[j].get(id))/2; if(sc>(pair.get(id)||0)) pair.set(id,sc); } } }
      use = pair.size ? [pair] : [use.reduce((a,b)=>a.size>=b.size?a:b)]; } }
    let acc=null;
    for(const fmap of use){ if(acc===null){ acc=new Map(); for(const [id,fs] of fmap) acc.set(id,[fs,1]); } else { const nm=new Map(); for(const [id,pr] of acc){ if(fmap.has(id)) nm.set(id,[pr[0]+fmap.get(id), pr[1]+1]); } acc=nm; } if(acc.size===0) break; }
    const out=new Map(); if(acc) for(const [id,pr] of acc) out.set(id, pr[0]/pr[1]);
    const uni=new Map(); if(fmaps.length>1) for(const fm of fmaps) for(const [id,sc] of fm){ if(!out.has(id) && sc>(uni.get(id)||0)) uni.set(id,sc); }
    return {full:out, uni}; }
  async function search(q){
    if(q.vno){ if(q.vno.length<6) return {error:'vno_short'}; const vm=await loadV(q.vno.slice(0,6)); let ids=[]; if(vm) for(const k in vm){ if(k.includes(q.vno)) ids=ids.concat(vm[k]); } const ranges=scopeRanges(q); if(ranges) ids=ids.filter(id=>inRanges(id,ranges)); if(ids.length>150){ const total=ids.length; ids.sort((a,b)=>a-b); const recs=await fetchRecs(ids.slice(0,150)); return {results: finish(recs,q).slice(0,30), capped:total}; } const recs=await fetchRecs(ids); return {results: finish(recs,q)}; }
    const hasText=q.name||q.father||q.mother;
    if(hasText){ const ranges=scopeRanges(q); const g=await genIds(q,ranges), prov=g.full; let ids=[...prov.keys()]; if(ranges) ids=ids.filter(id=>inRanges(id,ranges));
      if(q.partial && ids.length<=TEXT_CAP && g.uni.size){ let pid=[...g.uni.keys()]; if(ranges) pid=pid.filter(id=>inRanges(id,ranges)); pid.sort((a,b)=>(g.uni.get(b)-g.uni.get(a))||(a-b)); ids=ids.concat(pid.slice(0,TEXT_CAP)); } if(ids.length>TEXT_CAP){ const total=ids.length; ids.sort((a,b)=> (prov.get(b)-prov.get(a)) || (a-b)); const recs=await fetchRecs(ids.slice(0,TEXT_CAP)); return {results: finish(recs,q).slice(0,TEXT_SHOW), capped:total}; } const recs=await fetchRecs(ids); return {results: finish(recs,q)}; }
    if(q.year){ const yd=await loadY(q.year); let ids=yd?decodeDeltas(yd):[]; const ranges=scopeRanges(q); if(ranges) ids=ids.filter(id=>inRanges(id,ranges)); if(ids.length>150){ const total=ids.length; ids.sort((a,b)=>a-b); const recs=await fetchRecs(ids.slice(0,150)); return {results: finish(recs,q).slice(0,30), capped:total}; } const recs=await fetchRecs(ids); return {results: finish(recs,q)}; }
    let ranges=scopeRanges(q);
    if(q.ward && !q.area){ const rs=Object.values(META.areas||{}).filter(a=>(!q.unionKey||a.union_key===q.unionKey) && (String(a.ward||'')===String(q.ward)||_w(a.ward)===_w(q.ward))).map(a=>[a.start,a.end]); if(rs.length) ranges=rs; }
    if(!ranges) ranges=[[0, META.total-1]];
    const out=[]; let truncated=false;
    outer: for(const [s,e] of ranges){ const c0=Math.floor(s/CH), c1=Math.floor(e/CH); for(let c=c0;c<=c1;c++){ for(let k=1;k<=4&&c+k<=c1;k++) loadChunk(c+k); const lines=await loadChunk(c); for(let i=0;i<lines.length;i++){ const id=c*CH+i; if(id<s||id>e) continue; const rec=recFrom(id, lines[i]); if(!applyFilters(rec,q)) continue; rec.pct=100; out.push(rec); if(out.length>=500){ truncated=true; break outer; } } } }
    out.sort((x,y)=>x.id-y.id);
    return {results: out, truncated};
  }
  async function scanFirst(ranges, n){ const out=[]; outer: for(const [s,e] of ranges){ const c0=Math.floor(s/CH), c1=Math.floor(e/CH); for(let c=c0;c<=c1;c++){ const lines=await loadChunk(c); for(let i=0;i<lines.length;i++){ const id=c*CH+i; if(id<s||id>e) continue; out.push(recFrom(id, lines[i])); if(out.length>=n) break outer; } } } for(const rec of out) await loadDetail(rec); return out; }
  async function loadDetail(rec){ if(rec._det) return; const c=Math.floor(rec.id/CH); const lines=await loadDet(c); const d=lines&&lines[rec.id-c*CH]; if(d){ rec.r[7]=d[0]; rec.r[11]=d[1]; rec.r[12]=d[2]; } rec._det=true; }
  return {search, loadDetail, scanFirst};
}
if(typeof module!=='undefined' && module.exports) module.exports={createSearcher, fieldScore, looseKey, transliterate, looseToken};

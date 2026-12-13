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
const ALIAS={}; function _a(c,v){ v.forEach(x=>ALIAS[x]=c); }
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
function looseToken(tok){ let t=tok.toLowerCase().replace(/[^a-z0-9]/g,'');
  if(ALIAS[t]) return ALIAS[t];
  t=t.replace(/ph/g,'f').replace(/bh/g,'b').replace(/v/g,'b').replace(/z/g,'j').replace(/q/g,'k')
     .replace(/chh/g,'ch').replace(/sh/g,'s').replace(/kh/g,'k').replace(/gh/g,'g').replace(/jh/g,'j').replace(/ch/g,'s')
     .replace(/aa/g,'a').replace(/ee/g,'i').replace(/oo/g,'u').replace(/ou/g,'o').replace(/oi/g,'o').replace(/ai/g,'a')
     .replace(/(.)\1+/g,'$1');
  return ALIAS[t]||t; }
function looseKey(lat){ return lat.split(/\s+/).filter(Boolean).map(looseToken).join(' '); }
function skeleton(t){ return t.replace(/[aeiou]/g,''); }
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
    else if(qt.length>=3&&(st.includes(qt)||qt.includes(st))) best=Math.max(best,85);
  } return best; }
function tokenMatchFuzzy(qt,storedToks){ let best=tokenMatch(qt,storedToks,storedToks.map(skeleton));
  if(best>0) return best;
  for(const st of storedToks){ const d=lev(qt,st,2);
    if(qt.length>=4&&d===1) best=Math.max(best,70);
    else if(qt.length>=7&&d===2) best=Math.max(best,60); }
  return best; }
const isBn=s=>/[\u0980-\u09FF]/.test(s);
function fieldScore(q,row,fidx){ const bnCol={13:3,14:5,15:6}[fidx]; const lk=row[fidx]; const toks=lk?lk.split(' '):[]; const skels=toks.map(skeleton);
  if(isBn(q)){ const qb=normalizeBn(q); const bn=normalizeBn(row[bnCol]);
    if(bn.includes(qb)) return 100;
    if(qb.split(' ').every(t=>bn.includes(t))) return 85;
    // ধ্বনিগত মিল: আলি / আলী / আলিম … লিপ্যন্তর করে মেলানো
    const qb2=looseKey(transliterate(qb)).split(' ').filter(Boolean); if(!qb2.length) return 0;
    let t2=0; for(const qt of qb2){ const sc=tokenMatchFuzzy(qt,toks); if(sc===0) return 0; t2+=sc; }
    return Math.round(t2/qb2.length*0.9); }
  const qts=looseKey(q).split(' ').filter(Boolean); if(!qts.length) return 0;
  let tot=0; for(const qt of qts){ const sc=tokenMatchFuzzy(qt,toks); if(sc===0) return 0; tot+=sc; }
  return tot/qts.length; }
/* ============ Searcher (index-driven, chunked records) ============ */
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
  function scopeRanges(q){ if(q.area && META.areas[q.area]){ const a=META.areas[q.area]; return [[a.start,a.end]]; } if(q.unionKey){ const u=META.unions.find(u=>u.key===q.unionKey); if(u) return [[u.start,u.end]]; } if(q.upa){ return META.unions.filter(u=>u.upa===q.upa).map(u=>[u.start,u.end]); } return null; }
  function inRanges(id, ranges){ if(!ranges) return true; return ranges.some(([s,e])=>id>=s&&id<=e); }
  function applyFilters(rec, q){ const r=rec.r, a=rec.a; if(q.unionKey && a.union_key!==q.unionKey) return false; if(q.upa && a.upa!==q.upa) return false; if(q.area && r[0]!==q.area) return false; if(q.ward && a.ward!==q.ward) return false; if(q.gender && r[1]!==q.gender) return false; if(q.dob && r[8]!==q.dob) return false; if(q.year && r[9]!==q.year) return false; if(q.vno && !r[4].includes(q.vno)) return false; return true; }
  function scoreRec(rec, q){ const r=rec.r; const ss=[]; if(q.name){ const s=fieldScore(q.name, r, 13); if(!s) return -1; ss.push(s); } if(q.father){ const s=fieldScore(q.father, r, 14); if(!s) return -1; ss.push(s); } if(q.mother){ const s=fieldScore(q.mother, r, 15); if(!s) return -1; ss.push(s); } return ss.length? Math.round(ss.reduce((x,y)=>x+y,0)/ss.length) : 100; }
  function finish(recs, q){ const out=[]; for(const rec of recs){ if(!applyFilters(rec,q)) continue; const pct=scoreRec(rec,q); if(pct<0) continue; rec.pct=pct; out.push(rec); } out.sort((x,y)=>y.pct-x.pct || x.id-y.id); return out; }
  function qTokens(val){ if(!val) return []; const base=isBn(val)? looseKey(transliterate(val)) : looseKey(val); return base.split(' ').filter(Boolean); }
  async function bucketScan(f, qt, ranges){ let plist; if(qt.length<=3){ plist=META.prefixes[f].filter(p=>p.startsWith(qt)||qt.startsWith(p)); } else { const p=qt.slice(0,3); plist=META.prefixes[f].includes(p)?[p]:[]; }
    const blocks=await Promise.all(plist.map(p=>loadIdx(f,p))); const idmap=new Map();
    for(const b of blocks){ if(!b) continue; for(const st in b){ const sc=tokenMatchFuzzy(qt,[st]); if(sc>0){ for(const id of decodeDeltas(b[st])){ if(ranges && !inRanges(id,ranges)) continue; if(sc>(idmap.get(id)||0)) idmap.set(id,sc); } } } }
    return idmap; }
  async function genIds(q, ranges){
    const fields=[['n',q.name],['f',q.father],['m',q.mother]].filter(([,v])=>v);
    const prepared=fields.map(([f,v])=>{ let qts=[...new Set(qTokens(v))]; const long=qts.filter(t=>t.length>2); if(long.length) qts=long;
      // খুব প্রচলিত শব্দ (khatun, begum, md…) ইনডেক্সে লাখ লাখ এন্ট্রি — সেগুলো স্ক্যান না করে বিরল শব্দ দিয়ে খুঁজি; প্রচলিত শব্দ পরে scoreRec দিয়ে মেলানো হয়
      const H=META.heavy||{}; const rare=qts.filter(t=>!H[t]);
      if(rare.length) qts=rare; else if(qts.length>1) qts=[qts.reduce((a,b)=>(H[a]||0)<=(H[b]||0)?a:b)];
      return [f,qts]; }).filter(([,qts])=>qts.length);
    // সব ফিল্ড ও টোকেনের ইনডেক্স একসাথে (parallel) লোড হয়
    const fmaps=await Promise.all(prepared.map(async([f,qts])=>{
      const tmaps=await Promise.all(qts.map(qt=>bucketScan(f,qt,ranges)));
      const fmap=new Map(); for(const [id] of tmaps[0]){ let sum=0, ok=true; for(const m of tmaps){ const sc=m.get(id); if(sc===undefined){ ok=false; break; } sum+=sc; } if(ok) fmap.set(id, sum/tmaps.length); }
      return fmap; }));
    let acc=null;
    for(const fmap of fmaps){ if(acc===null){ acc=new Map(); for(const [id,fs] of fmap) acc.set(id,[fs,1]); } else { const nm=new Map(); for(const [id,pr] of acc){ if(fmap.has(id)) nm.set(id,[pr[0]+fmap.get(id), pr[1]+1]); } acc=nm; } if(acc.size===0) break; }
    const out=new Map(); if(acc) for(const [id,pr] of acc) out.set(id, pr[0]/pr[1]); return out; }
  async function search(q){
    if(q.vno){ if(q.vno.length<6) return {error:'vno_short'}; const vm=await loadV(q.vno.slice(0,6)); let ids=[]; if(vm) for(const k in vm){ if(k.includes(q.vno)) ids=ids.concat(vm[k]); } const ranges=scopeRanges(q); if(ranges) ids=ids.filter(id=>inRanges(id,ranges)); if(ids.length>150){ const total=ids.length; ids.sort((a,b)=>a-b); const recs=await fetchRecs(ids.slice(0,150)); return {results: finish(recs,q).slice(0,30), capped:total}; } const recs=await fetchRecs(ids); return {results: finish(recs,q)}; }
    const hasText=q.name||q.father||q.mother;
    if(hasText){ const ranges=scopeRanges(q); const prov=await genIds(q,ranges); let ids=[...prov.keys()]; if(ranges) ids=ids.filter(id=>inRanges(id,ranges)); if(ids.length>150){ const total=ids.length; ids.sort((a,b)=> (prov.get(b)-prov.get(a)) || (a-b)); const recs=await fetchRecs(ids.slice(0,150)); return {results: finish(recs,q).slice(0,30), capped:total}; } const recs=await fetchRecs(ids); return {results: finish(recs,q)}; }
    if(q.year){ const yd=await loadY(q.year); let ids=yd?decodeDeltas(yd):[]; const ranges=scopeRanges(q); if(ranges) ids=ids.filter(id=>inRanges(id,ranges)); if(ids.length>150){ const total=ids.length; ids.sort((a,b)=>a-b); const recs=await fetchRecs(ids.slice(0,150)); return {results: finish(recs,q).slice(0,30), capped:total}; } const recs=await fetchRecs(ids); return {results: finish(recs,q)}; }
    let ranges=scopeRanges(q);
    if(q.ward && q.unionKey && !q.area){ ranges=Object.values(META.areas).filter(a=>a.union_key===q.unionKey && a.ward===q.ward).map(a=>[a.start,a.end]); }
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
if(typeof module!=='undefined' && module.exports) module.exports={createSearcher, fieldScore, looseKey, transliterate};

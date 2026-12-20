'use strict';
/* Build districts.js from api/districts.json.
   Usage: node tools/build-districts.js [path-to-json]  (default: api/districts.json) */
const fs = require('fs');
const path = require('path');
const ROOT = path.resolve(__dirname, '..');
const jsonPath = process.argv[2] || path.join(ROOT, 'api', 'districts.json');
const outPath = process.argv[3] || path.join(ROOT, 'districts.js');

const cfg = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
if (!cfg.districts || !cfg.districts.length) throw new Error('districts[] খালি');
const divisions = cfg.divisions || [...new Set(cfg.districts.map(d => d.division))];

const ORDER = ['slug', 'district', 'bn', 'division', 'base', 'detBase', 'idxBase', 'meta', 'sample', 'unionExample'];
const q = v => "'" + String(v).replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
const ser = o => '{' + ORDER.filter(k => o[k] !== undefined).map(k => `${k}:${typeof o[k] === 'number' ? o[k] : q(o[k])}`).join(', ') + '}';

const text = `/* Generated from api/districts.json by tools/build-districts.js — হাতে এডিট না করে JSON বদলান */
const BD_DIVISIONS=${JSON.stringify(divisions).replace(/"/g, "'").replace(/,/g, ', ')};

const DISTRICTS=[
${cfg.districts.map(d => ' ' + ser(d) + ',').join('\n')}
];
`;
fs.writeFileSync(outPath, text);
console.log('wrote', outPath, ':', cfg.districts.length, 'entries');

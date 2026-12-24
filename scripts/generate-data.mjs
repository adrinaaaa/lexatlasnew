// Builds src/lib/data/*.json from the text tables in scripts/. Run once after editing them: npm run data
import fs from 'node:fs';import vm from 'node:vm';
const L=['en','fr','de','it','es','nl','pl'],out='src/lib/data/';
const legacy=process.argv[2];
if(legacy){const run=(f,names)=>{const c={};vm.createContext(c);vm.runInContext(f.map(x=>fs.readFileSync(legacy+x,'utf8')).join('\n')+`\n;globalThis.__r={${names}}`,c);return c.__r};
 const {T,D,SRC,GEO}=run(['geo.js','i18n.js','data.js'],'T,D,SRC,GEO');
 fs.writeFileSync('scripts/base-messages.json',JSON.stringify(T,null,1));fs.writeFileSync(out+'rules.json',JSON.stringify(D,null,1));fs.writeFileSync(out+'sources.json',JSON.stringify(SRC,null,1));fs.writeFileSync(out+'geo.json',JSON.stringify(GEO))}
// Russian lives in its own file: key|text, and @id|text for library entries.
const RU={},RL={};for(const r of fs.readFileSync('scripts/ru.txt','utf8').trim().split('\n')){const i=r.indexOf('|'),k=r.slice(0,i),v=r.slice(i+1);if(k[0]==='@')RL[k.slice(1)]=v;else RU[k]=v}
const T=JSON.parse(fs.readFileSync('scripts/base-messages.json','utf8'));
for(const r of fs.readFileSync('scripts/ui.txt','utf8').trim().split('\n')){const [k,...v]=r.split('|');if(v.length!==7)throw Error('ui '+k+' '+v.length);T[k]=v}
L.forEach((l,i)=>fs.writeFileSync(out+`messages.${l}.json`,JSON.stringify(Object.fromEntries(Object.entries(T).map(([k,v])=>[k,v[i]])),null,1)));
{const miss=Object.keys(T).filter(k=>!RU[k]);if(miss.length)throw Error('ru.txt has no text for: '+miss.join(', '))}
fs.writeFileSync(out+'messages.ru.json',JSON.stringify(RU,null,1));
const lib=fs.readFileSync('scripts/lib.txt','utf8').trim().split('\n').map(r=>{const p=r.split('|');const act=p[0]==='A';const tx=act?p.slice(5):p.slice(6);if(tx.length!==7)throw Error(p[1]+' '+tx.length);
 return act?{id:p[1],type:'act',date:p[2],area:p[3],ref:p[4],name:Object.fromEntries(L.map((l,i)=>[l,tx[i].split('. ')[0]])),text:Object.fromEntries(L.map((l,i)=>[l,tx[i].split('. ').slice(1).join('. ')])),url:`https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:${p[1]}`}
 :{id:p[1],type:'case',date:p[2],court:p[3],area:p[4],ref:p[5],text:Object.fromEntries(L.map((l,i)=>[l,tx[i]])),url:p[3]==='CJEU'?`https://eur-lex.europa.eu/legal-content/EN/TXT/?uri=CELEX:${p[1]}`:`https://hudoc.echr.coe.int/eng#{%22appno%22:[%22${p[1]}%22]}`}});
for(const d of lib){const t=RL[d.id];if(!t)throw Error('ru.txt has no text for '+d.id);if(d.name){d.name.ru=t.split('. ')[0];d.text.ru=t.split('. ').slice(1).join('. ')}else d.text.ru=t}
fs.writeFileSync(out+'library.json',JSON.stringify(lib,null,1));console.log(Object.keys(T).length,'messages',lib.length,'library entries');

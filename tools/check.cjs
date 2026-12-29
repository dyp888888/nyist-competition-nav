const fs=require('node:fs'), assert=require('node:assert/strict')
global.window=global
require('../classic/data');require('../classic/news/data');require('../classic/updates');require('../records')
const names=COMPETITIONS.map(x=>x.name)
assert(names.length>=139 && NYIST_DATA.items.length>=300)
assert(names.every(n=>Object.hasOwn(RECORDS,n)))
const extra=JSON.parse(fs.readFileSync('daily.js','utf8').trim().replace(/^window\.DAILY=/,''))
for(const x of extra.items){
 const u=new URL(x.url)
 assert(u.protocol==='https:' && u.hostname.endsWith('.nyist.edu.cn') && !u.username && !u.password)
 assert(x.title && /^\d{4}-\d\d-\d\d$/.test(x.date) && (!x.name||names.includes(x.name)))
}
if(process.argv.includes('--input'))console.log(JSON.stringify([NYIST_DATA.items,names]))
else console.log(names.length,'competitions,',NYIST_DATA.items.length+extra.items.length,'articles')

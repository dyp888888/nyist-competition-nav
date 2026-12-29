const $=s=>document.querySelector(s), q=$('input'), dlg=$('dialog')
const c=window.COMPETITIONS,n=window.NYIST_DATA,u=window.NYIST_COMP_UPDATES
for(const a of window.DAILY.items){
 if(!n.items.some(x=>x.url===a.url||x.title===a.title))n.items.push(a)
 if(!a.name&&a.title.includes('三色鸽杯')&&a.title.includes('新零售'))a.name='南阳理工学院新零售营销策划大赛'
 if(a.name&&!u.feed.some(x=>x.url===a.url))u.feed.push({...a,type:'校内消息'})
}
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;')
const link=(url,label)=>/^https?:\/\//i.test(url)?`<a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${esc(label)} ↗</a>`:esc(label)
const uniq=a=>[...new Set(a)]
const desc=(a,b)=>(b.date||'').localeCompare(a.date||'')
const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Shanghai'}).format(new Date())
const tabs={home:'竞赛库',news:'校园消息',saved:'我的收藏',sources:'信息来源'}
let coverage="",tab,filter,limit,level,proof
const key='ng-collection-v2'
let saved=new Set()
try{saved=new Set(JSON.parse(localStorage.getItem(key)||'[]'))}catch{}
const events=c.map((x,i)=>{
 const seen=new Set()
 const posts=[...u.feed.filter(a=>a.name===x.name),...(x.latestNews||[])].sort(desc).filter(a=>{
 const id=a.url||a.title
 if(seen.has(id))return false
 seen.add(id);return true})
 return {...x,records:window.RECORDS[x.name]||{},...guides[x.name],i,posts,date:posts[0]?.date||'',has:!!(x.schoolNotice||posts.length)}
}).sort(desc)
const byUrl=new Map()
for(const e of events) for(const post of e.posts) if(post.url&&!byUrl.has(post.url))byUrl.set(post.url,e)
const groups={notice:'通知公告',news:'综合新闻',media:'媒体报道',comp:'竞赛'}
const related=x=>x.isComp||x.group==='comp'
const match=(...values)=>q.value.trim().toLowerCase().split(/\s+/).every(w=>values.join(' ').toLowerCase().includes(w))
const news=n.items.slice().sort(desc)
const star=x=>`<button class="star" data-save="${x.i}" aria-pressed="${saved.has(x.name)}" aria-label="收藏${esc(x.name)}">${saved.has(x.name)?'★':'☆'}</button>`
function row(x){
 const k=uniq(c.map(a=>a.category)).indexOf(x.category)%7
 const color=['#61e7ff','#9bafff','#7de9cb','#ffbd83','#bda1ff','#ff9fd5','#95d8ff'][k]
 return `<div class="row" style="--accent:${color}"><button data-open="${x.i}"><small data-mark="${'◈⌘∑⚙✧✎◉'[k]}">${esc(x.level)} · ${esc(x.topic||x.category)}</small><b>${esc(x.name)}</b><span>${esc(x.tip||x.alias)}</span><aside>${x.posts.length?esc(x.date)+' · '+x.posts.length+' 条动态':x.records['赛事网站']?'含赛事网站':esc(x.category)}<em>赛事档案 ↗</em></aside></button>${star(x)}</div>`
}
function story(x){
 const a=byUrl.get(x.url)
 return `<div class="story"><small>${esc(x.date)}　${esc(x.source)}${related(x)?'　· 竞赛相关':''}</small><b>${link(x.url,x.title)}</b>${esc(x.summary)}${a?`<button data-open="${a.i}">查看对应赛事 →</button>`:''}</div>`
}
function facts(x){
 const out=[]
 for(const k of ['主办记录','参赛对象','组队方式','赛事网站','报名记录']){
 const entry=x.records[k]
 if(!entry)continue
 const [v,url]=entry
 const host=new URL(url).hostname
 const site=k==='赛事网站'
 const title=k==='报名记录'?(/(^|\.)nyist\.edu\.cn$/.test(host)?'南工报名记录':'报名参考 · 非南工截止'):k
 out.push(`<div><small>${title}</small><div>${site?link(v,new URL(v).hostname):esc(v)}</div>${link(url,host)}</div>`)
 }
 return out.length?`<h3>报名与赛制参考</h3><p class="hint">各项取自不同届次或赛道，含其他高校选拔。请按链接核对当届资格与时间。</p><div class="facts">${out.join('')}</div>`:''
}
function detail(x){
 const urls=new Set(x.posts.map(a=>a.url))
 const fields=[['参赛对象',x.target],['组队要求',x.teamSize],['原档案截止时间',x.deadline?(x.deadline<today?'已过期 · ':'')+x.deadline:''],['校内部门',x.schoolDept],['原档案主办单位',['南阳理工学院创意写作大赛','南阳理工学院新零售营销策划大赛'].includes(x.name)?'':x.organizer],['南工往届成绩',x.nyistHistory],['资料更新',x.updatedAt]]
 $('article').innerHTML=`<small>${esc(x.level+' · '+x.category)}</small><h2>${esc(x.name)}${star(x)}</h2>${esc(x.alias)}
 <p>${link(x.schoolNotice,x.schoolNotice?'校内通知':'')}　${link(x.website,x.website?'原档案网站':'')}</p>
 <blockquote>备赛建议 · ${esc(x.topic)}<br>${esc(x.tip)}</blockquote>
 ${facts(x)}
 ${x.ref?`<h3>赛事参考 · 含外校选拔与历届规则</h3>${link(x.ref,x.label)}<p>${x.rule&&!x.records['组队方式']?'该文所述范围 · '+esc(x.rule):''}</p>`:''}
 ${x.org&&!x.records['主办记录']?`<p>往届主办 · ${esc(x.org)}　${link(x.src,'出处')}</p>`:''}
 ${x.posts.length?'<h3>关联动态</h3>':''}${x.posts.map(a=>`<p>${esc(a.date)}　${link(a.url,a.title)}</p>`).join('')}
 ${news.filter(a=>urls.has(a.url)).map(a=>`<blockquote>${esc(a.summary||a.title)}<br>消息库 · ${esc(a.source)}</blockquote>`).join('')}
 ${fields.some(a=>a[1])?'<h3>南工资料库</h3>':''}<p>报名资格、人数和时间以南工当届通知为准。</p>
 ${fields.filter(a=>a[1]).map(([k,v])=>`<p><strong>${k}</strong><br>${esc(v||'暂未收录')}</p>`).join('')}
 <a href="#news" id="find">在校园消息中搜索此赛事 →</a>`
 if(!dlg.open){dlg.showModal();dlg.scrollTop=0}
 $('#find').onclick=e=>{e.preventDefault();dlg.close();history.pushState(null,'','#news');init();q.value=x.name;render()}
}
function render(){
 const info=tab==='news',sources=tab==='sources'
 const opts=info?['全部','竞赛相关','通知公告','综合新闻','媒体报道']:sources?[]:['全部',...uniq(c.map(x=>x.category))]
 $('#filters').innerHTML=opts.map(o=>`<button data-filter="${esc(o)}" aria-pressed="${filter===o}">${esc(o)}</button>`).join('')
 const rows=info?news.filter(x=>(filter==='全部'||(filter==='竞赛相关'?related(x):groups[x.group]===filter))&&match(x.title,x.summary,x.source,x.org,byUrl.get(x.url)?.name,byUrl.get(x.url)?.alias)):
 sources?[...n.channels,...n.wechat].filter(x=>match(x.name,x.desc,x.id)):
 events.filter(x=>(tab!=='saved'||saved.has(x.name))&&(filter==='全部'||filter===x.category)&&(!level||level===x.level)&&(!proof||x.has)&&(!coverage||x.records[coverage])&&match(...Object.values(x.records).map(v=>v[0]),x.org,x.organizer,x.topic,x.tip,x.name,x.alias,x.schoolDept,x.target,x.category,...x.posts.map(a=>a.title)))
 $('#summary').innerHTML=`<strong aria-live="polite">${rows.length} ${info?'条消息':sources?'个来源':'项赛事'}</strong>${info||sources?'':`<select aria-label="竞赛级别"><option value="">全部级别</option>${uniq(c.map(x=>x.level)).map(l=>`<option ${level===l?'selected':''}>${esc(l)}</option>`).join('')}</select><select id="coverage" aria-label="档案内容"><option value="">全部资料</option>${['赛事网站','报名记录','组队方式','参赛对象','主办记录'].map(k=>`<option ${coverage===k?'selected':''}>${k}</option>`).join('')}</select><label><input type="checkbox"  ${proof?'checked':''}> 有通知或动态</label>`}<button id="reset">重置</button>`
 $('#list').innerHTML=rows.slice(0,limit).map(info?story:sources?x=>`<div class="story"><b>${link(x.url,x.name)}</b>${esc(x.id||x.desc)}</div>`:row).join('')||`<p class="empty">${tab==='saved'&&!saved.size?'还没有收藏。去<a href="#home">竞赛库</a>点 ☆ 保存赛事。':'没有匹配结果，请重置筛选或缩短关键词。'}</p>`
 $('#more').hidden=limit>=rows.length
}
function init(){
 if(dlg.open)dlg.close()
 tab=Object.hasOwn(tabs,location.hash.slice(1))?location.hash.slice(1):'home'
 $('nav').innerHTML=Object.entries(tabs).map(([t,label])=>`<a href="#${t}" ${tab===t?'aria-current="page"':''}>${label}</a>`).join('')
 const info=tab==='news'||tab==='sources'
 $('#classic').href='classic/'+(info?'news/':'')+'index.html'
 $('h1').textContent=({home:'南工科创竞赛库',news:'校园消息库',saved:'我的竞赛收藏',sources:'校内信息来源'})[tab]
 document.title=$('h1').textContent+' · 南工导航'
 q.placeholder=info?(tab==='sources'?'搜索部门、网站或微信号':'搜索标题、摘要或发布部门'):'搜索赛事、别名、专业或校内部门'
 $('#stamp').textContent=(tab==='news'?'最新收录 '+news[0].date:'校园消息更新至 '+news[0].date)+'　'+(tab==='saved'?'收藏仅保存在当前浏览器':info?'请以原文为准':'按最近动态排序，历史通知仅供参考')
 q.value=coverage=level='';proof=false;filter='全部';limit=12;render();scrollTo(0,0)
}
document.onclick=e=>{
 const b=e.target.closest('button')
 if(!b)return
 const {open,save,filter:f}=b.dataset
 if(open!=null)return detail(events.find(x=>x.i===+open))
 if(save!=null){
 const x=c[save],name=x.name
 saved.has(name)?saved.delete(name):saved.add(name)
 try{localStorage.setItem(key,JSON.stringify([...saved]))}catch{alert('浏览器未允许保存，收藏仅本次有效')}
 render()
 if(dlg.open)detail(events.find(a=>a.i===+save))
 $(`${dlg.open?'article':'#list'} [data-save="${save}"]`)?.focus({preventScroll:true})
 }else if(f){filter=f;limit=12;render();$(`[data-filter="${f}"]`).focus({preventScroll:true})}
 else if(b.id==='more'){limit+=12;render()}
 else if(b.id==='reset')init()
}
document.onchange=e=>{if(e.target.id==='coverage')coverage=e.target.value;else if(e.target.matches('select'))level=e.target.value;else if(e.target.type==='checkbox')proof=e.target.checked;else return
 limit=12;render();$('#summary '+e.target.tagName).focus({preventScroll:true})}
q.oninput=()=>{limit=12;render()}
document.onkeydown=e=>{if(e.key==='/'&&!dlg.open&&document.activeElement!==q){e.preventDefault();q.focus()}}
window.onhashchange=init
$('#list').onpointermove=e=>{
 const a=e.target.closest('.row,.story')
 if(a){const b=a.getBoundingClientRect();a.style.setProperty('--x',e.clientX-b.left+'px');a.style.setProperty('--y',e.clientY-b.top+'px')}
}
init()





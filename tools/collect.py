"""Read only public NYIST articles. Never evaluate response HTML as code."""
import concurrent.futures as cf
import datetime as dt
import html.parser
import json
import re
import subprocess
from pathlib import Path
from urllib.parse import urljoin, urlsplit, parse_qs
from urllib.request import Request, urlopen, build_opener, HTTPRedirectHandler

sites = {'www':'学校官网','news':'南工新闻网','xsc':'学生处','jwc':'教务处','xtw':'校团委','zjc':'招生就业处','cmxy':'传媒学院','flsxy':'范蠡商学院','soft':'软件学院','kyc':'科研管理处','znzzxy':'智能制造学院'}
today = dt.datetime.now(dt.timezone(dt.timedelta(hours=8))).date()
def safe(url):
    u=urlsplit(url)
    return u.scheme=='https' and u.netloc.endswith('.nyist.edu.cn') and not u.username and not u.port

class Redirect(HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,newurl):
        if not safe(newurl): raise ValueError('off-domain redirect')
        return super().redirect_request(req,fp,code,msg,headers,newurl)

class Page(html.parser.HTMLParser):
    def __init__(self):
        super().__init__()
        self.links=[]; self.head=''; self.tag=''; self.meta={}; self.body=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs); self.tag=tag
        if tag=='a' and a.get('href'): self.links.append(a['href'])
        if tag=='meta': self.meta[(a.get('name') or '').lower()]=a.get('content') or ''
    def handle_endtag(self,tag):
        if tag==self.tag:self.tag=''
    def handle_data(self,s):
        if self.tag=='title':self.head+=s
        if self.tag not in ('style','script'): self.body.append(s.strip())

def read(url):
    if not safe(url): raise ValueError('outside school')
    req=Request(url,headers={'User-Agent':'NYIST-Competition-Nav/1.0 (+https://github.com/dyp888888/nyist-competition-nav)'})
    with build_opener(Redirect).open(req,timeout=9) as f:
        raw=f.read(2000000)
        page=Page()
        try: data=raw.decode('utf-8')
        except UnicodeDecodeError:data=raw.decode('gb18030',errors='replace')
        page.feed(data)
        return page

def key(url):
    u=urlsplit(url)
    return (u.hostname,parse_qs(u.query).get('wbnewsid',[Path(u.path).stem])[0])
def links(base,page):
    for href in page.links:
        url=urljoin(base,href).split('#')[0]
        if safe(url) and re.search(r'/info/\d+/\d+\.html?$|/content\.jsp\?.*wbnewsid=\d+',url):yield url
def article(url,page,names):
    title=page.meta.get('articletitle') or re.split(r'[-_](?:南阳理工|南工|党委|教务|学生|共青团|.{2,14}学院)',page.head)[0]
    title=' '.join(title.split())
    body=' '.join(page.body)
    date=page.meta.get('pubdate') or page.meta.get('publishdate') or page.meta.get('articlepublishtime') or ''
    if not date:
        m=re.search(r'(?:发布时间|发布日期|发文时间|日期|时间)\s*[:：]?\s*(20\d\d[-年./]\d{1,2}[-月./]\d{1,2})',body)
        if m:date=m[1]
    parts=re.findall(r'\d+',date)[:3]
    if len(parts)!=3 or not 7<=len(title)<=150 or re.search('系统提示|访问验证|安全检查|验证码|错误页面',title):return
    day=dt.date(*map(int,parts))
    if not 0<=(today-day).days<=45:return
    name=next((n for n in names if n in title),None)
    if not name and '三色鸽杯' in title and '新零售' in title:name='南阳理工学院新零售营销策划大赛'
    comp=bool(name or re.search('竞赛|大赛|挑战杯|锦标赛|选拔赛|设计赛',title))
    group='comp' if comp else 'notice' if re.search('通知|公示|公告|申报',title) else 'news'
    row=dict(date=day.isoformat(),title=title,source=sites.get(urlsplit(url).hostname.split('.')[0],'校内网站'),url=url,group=group,isComp=comp,summary='')
    if name:row['name']=name
    return row

def attempt(fn,*args):
    try:return fn(*args)
    except Exception as err: print('Skipped',str(args[0])[:95],type(err).__name__)
def main():
    path=Path('daily.js')
    daily=json.loads(path.read_text(encoding='utf-8-sig').strip().split('=',1)[1])
    known,names=json.loads(subprocess.check_output(['node','tools/check.cjs','--input']))
    old=known+daily['items']
    seen={key(r['url']) for r in old}; titles={re.sub(r'\s','',r['title']) for r in old}
    bases=['https://'+h+'.nyist.edu.cn/' for h in sites]+['https://www.nyist.edu.cn/list.jsp?urltype=tree.TreeTempUrl&wbtreeid=1042','https://www.nyist.edu.cn/xwdt/xnkx.htm']
    found=[]; live=0
    with cf.ThreadPoolExecutor(max_workers=4) as pool:
        for base,p in zip(bases,pool.map(lambda u:attempt(read,u),bases)):
            items=list(dict.fromkeys(links(base,p))) if p else []
            print(base,len(items))
            if items:live+=1
            for url in items[:32]:
                if key(url) not in seen:found.append(url);seen.add(key(url))
        if not live:raise SystemExit('No accessible indexes. Keeping the last published site.')
        def fetch(url):
            return article(url,read(url),names)
        added=[]
        for row in pool.map(lambda u:attempt(fetch,u),found):
            if not row:continue
            title=re.sub(r'\s','',row['title'])
            if title in titles:continue
            titles.add(title);added.append(row)
    print('Indexes',live,'New items',len(added))
    if not added:
        if len(found)>40:print('::warning::Check source dates and markup. No recent articles recognized.')
        return
    daily['items']=sorted(daily['items']+added,key=lambda r:r['date'],reverse=True)
    daily['updated']=today.isoformat()
    tmp=path.with_suffix('.tmp')
    tmp.write_text('window.DAILY='+json.dumps(daily,ensure_ascii=False,indent=2),encoding='utf-8')
    tmp.replace(path)
if __name__=='__main__':main()


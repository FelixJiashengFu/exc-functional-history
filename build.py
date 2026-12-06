#!/usr/bin/env python3
"""Build the site: src/<lang>.html + src/ui.<lang>.json -> content/<lang>.js, src/index.html -> index.html.

Chinese (src/zh.html) is the canonical source and holds every display formula.
Translations refer to display formulas of the same section by [[1]], [[2]], ...
The script checks that tokens, list items, tables and internal links line up with
the Chinese source, and dumps every formula to .build/maths.json for check.js.
"""
import re,json,os,sys,shutil
H=os.path.dirname(os.path.abspath(__file__)); S=H+'/src'; D=H
os.makedirs(D+'/content',exist_ok=True)
ROUTES=[['setup','hk','ks','levy','lieb'],['ac','gl','pbe0','sigma'],['lo','pplb','scaling','constraints','sce','frac','ot'],
 ['tf','dirac','ldac','sic','pbe','ladder','scan','r2scan','lak','rsx'],['qc-why','jw','vqe','qpe','ksinv','qma','qc-papers','qc-ai'],
 ['ml-why','ml-fit','ml-krr','ml-hk','ml-nn','ml-diff','ml-dm21','ml-cons','ml-skala','ml-2026','ml-limits'],['routes','status','open','audit']]
ALL=[i for r in ROUTES for i in r]
def escmath(s):
    f=lambda m:m.group(0).replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')
    return re.sub(r'\$\$.+?\$\$|\$[^$\n]+?\$',f,s,flags=re.S)
def parse(path):
    z=open(path).read(); out={}
    for m in re.finditer(r'<section id="([\w-]+)" y="([^"]*)" tag="([^"]*)" who="([^"]*)">\n<h3>(.*?)</h3>\n(.*?)\n</section>',z,flags=re.S):
        out[m.group(1)]=dict(y=m.group(2),tag=m.group(3),who=m.group(4),title=m.group(5),html=m.group(6))
    return out
zh=parse(S+'/zh.html'); assert set(zh)==set(ALL),set(ALL)^set(zh)
disp={k:re.findall(r'\$\$.+?\$\$',v['html'],flags=re.S) for k,v in zh.items()}

# text inside shared display formulas, per language
FT={
 r'\text{对每个 }\mathbf r\text{ 和每个 }\lambda':{
  'en':r'\text{for every }\mathbf r\text{ and every }\lambda','de':r'\text{für jedes }\mathbf r\text{ und jedes }\lambda',
  'ja':r'\text{（任意の }\mathbf r\text{ と }\lambda\text{ について）}','ru':r'\text{для каждого }\mathbf r\text{ и каждого }\lambda','fr':r'\text{pour tout }\mathbf r\text{ et tout }\lambda'},
 r'\text{$F_{LL}$ 的凸包}':{
  'en':r'\text{convex hull of $F_{LL}$}','de':r'\text{konvexe Hülle von $F_{LL}$}','ja':r'\text{$F_{LL}$ の凸包}','ru':r'\text{выпуклая оболочка $F_{LL}$}','fr':r'\text{enveloppe convexe de $F_{LL}$}'},
 r'\text{其余}':{'en':r'\text{otherwise}','de':r'\text{sonst}','ja':r'\text{それ以外}','ru':r'\text{иначе}','fr':r'\text{sinon}'},
 r'\text{短程：半局域交换}':{'en':r'\text{short range: semilocal exchange}','de':r'\text{kurze Reichweite: semilokaler Austausch}','ja':r'\text{短距離：半局所交換}','ru':r'\text{ближняя часть: полулокальный обмен}','fr':r'\text{courte portée : échange semi-local}'},
 r'\text{长程：精确交换}':{'en':r'\text{long range: exact exchange}','de':r'\text{lange Reichweite: exakter Austausch}','ja':r'\text{長距離：厳密交換}','ru':r'\text{дальняя часть: точный обмен}','fr':r'\text{longue portée : échange exact}'},
}
def loc(f,lang):
    for a,b in FT.items(): f=f.replace(a,b[lang])
    if re.search(r'[一-鿿]',f) and lang!='ja': print(lang,'formula still has CJK',f[:80])
    return f
maths=[]
def collect(s):
    for m in re.finditer(r'\$\$(.+?)\$\$|\$([^$\n]+?)\$',s,flags=re.S):
        maths.append((bool(m.group(1)),m.group(1) or m.group(2)))
ok=True
refs=json.load(open(S+'/refs.json'))
open(D+'/content/shared.js','w').write('window.EXC='+json.dumps({'routes':ROUTES,'refs':refs},ensure_ascii=False)+';\n')
for lang in ['zh','en','de','ja','ru','fr']:
    p=S+f'/{lang}.html'; u=S+f'/ui.{lang}.json'
    if not (os.path.exists(p) and os.path.exists(u)): print('skip',lang); continue
    secs=parse(p); ui=json.load(open(u))
    miss=set(ALL)-set(secs)
    if miss:
        # not translated yet: show the Chinese text rather than nothing
        print(lang,'not translated yet, using zh for',sorted(miss))
        raw=parse(S+'/zh.html')
        for k in miss: secs[k]=raw[k]; secs[k]['fallback']=True
    if set(ui['short'])!=set(ALL): print(lang,'short keys',set(ui['short'])^set(ALL)); ok=False
    for k,v in secs.items():
        if lang!='zh' and not v.get('fallback'):
            toks=re.findall(r'\[\[(\d+)\]\]',v['html'])
            exp=[str(i+1) for i in range(len(disp[k]))]
            if toks!=exp: print(lang,k,'tokens',toks,'expected',len(exp)); ok=False
            v['html']=re.sub(r'\[\[(\d+)\]\]',lambda m:loc(disp[k][int(m.group(1))-1],lang) if int(m.group(1))<=len(disp[k]) else '??',v['html'])
            if '$$' in ''.join(re.split(r'\$\$.+?\$\$',v['html'],flags=re.S)): print(lang,k,'stray $$'); ok=False
            # structure check
            for tag in ['<li>','<details','<tr>','<p','<h4>','<a href="#']:
                a,b=zh[k]['html'].count(tag),v['html'].count(tag)
                if a!=b: print(lang,k,'count',tag,a,b)
            if re.search(r'[一-鿿]',v['html']+v['title']) and lang in('en','de','ru','fr'): print(lang,k,'CJK left')
        for f in ('title','html'):
            if v[f].count('$')%2: print(lang,k,f,'odd $'); ok=False
            collect(v[f]); v[f]=escmath(v[f])
    for r in ui['routes']: collect(r['q'])
    collect(ui['title'])
    hrefs=set(re.findall(r'href="#([\w-]+)"',''.join(v['html'] for v in secs.values())))
    if hrefs-set(ALL): print(lang,'bad hrefs',hrefs-set(ALL)); ok=False
    js='window.EXC=window.EXC||{};EXC.'+lang+'='+json.dumps({'ui':ui,'sections':secs},ensure_ascii=False)+';\n'
    open(D+f'/content/{lang}.js','w').write(js); print(lang,len(js))
shutil.copy(S+'/index.html',D+'/index.html')
os.makedirs(H+'/.build',exist_ok=True); json.dump(maths,open(H+'/.build/maths.json','w'),ensure_ascii=False)
print('OK' if ok else 'PROBLEMS',len(maths),'formulas')
sys.exit(0 if ok else 1)

"""Çok sezonluk lig simülasyonu ve gerçek sezonlarla karşılaştırma.

Her sezon: 18 takımlık Süper Lig, çift devreli fikstür, her maç farklı tohumla, iki takımı da AI yönetir.
Haftalar arasında oyundaki gibi kondisyon yenilenir (+24), sakatlık ve ceza haftaları azalır; AI kadroyu buna göre kurar.
Sezon başında herkes tam kondisyonda ve sağlıklı başlar. Transfer, antrenman ve Avrupa maçları yok.
Çıktı: sezon başına puan dağılımı, gol, iç saha/deplasman, 0-0, gol kralı, penaltı; ortalama, standart sapma,
yüzdelikler ve uç değerler; kalibrasyon ve doğrulama sezonlarıyla karşılaştırma.

Kullanım: python3 tests/seasons.py --seasons 500 [--page index.html] [--procs 2] [--seed 1] [--json out.json]
"""
import asyncio,json,sys,os,math,statistics as st
from playwright.async_api import async_playwright
a=sys.argv[1:];D=os.path.dirname(os.path.abspath(__file__))
PAGE=os.path.join(D,'..','index.html');NS=200;PROCS=2;SEED=1;OUT=None
for i,x in enumerate(a):
    if x=='--page':PAGE=a[i+1]
    if x=='--seasons':NS=int(a[i+1])
    if x=='--procs':PROCS=int(a[i+1])
    if x=='--seed':SEED=int(a[i+1])
    if x=='--json':OUT=a[i+1]
JS=r'''([S0,NS])=>{const m=__mm;if(!window.__init){m.newGame(0,true);window.__init=1}const G=m.G,T=G.T.map((t,i)=>i).filter(i=>G.T[i].div==1),n=T.length,POW={};T.forEach(i=>POW[i]=m.power(i));
 /* çift devreli fikstür (daire yöntemi) */
 const rounds=[];const ids=[...T];for(let r=0;r<n-1;r++){const rr=[];for(let k=0;k<n/2;k++){const h=ids[k],w=ids[n-1-k];rr.push(r%2?[w,h]:[h,w])}rounds.push(rr);ids.splice(1,0,ids.pop())}
 const all=[...rounds,...rounds.map(rr=>rr.map(([h,w])=>[w,h]))];
 const reset=()=>G.P.forEach(p=>{p.cond=100;p.ban=0;p.inj=0;if(p.mor0==null)p.mor0=p.mor;p.mor=p.mor0});
 const week=()=>G.P.forEach(p=>{if(p.inj)p.inj--;if(p.ban)p.ban--;p.cond=Math.min(100,p.cond+24)});
 const out=[];
 for(let s=0;s<NS;s++){reset();const tab={};T.forEach(i=>tab[i]={p:0,gf:0,ga:0});const sc={};let hw=0,dr=0,aw=0,hg=0,ag=0,z0=0,pen=0,mi=0;const res={};const gap=[];
  for(const rr of all){for(const [h,w] of rr){const M=m.newMatch(h,w);M.rs=M.seed=((S0+s)*100003+mi*7919+17)>>>0;mi++;while(!M.done)m.step(M,null);
   const [x,y]=M.g;tab[h].gf+=x;tab[h].ga+=y;tab[w].gf+=y;tab[w].ga+=x;hg+=x;ag+=y;if(x>y){tab[h].p+=3;hw++}else if(x<y){tab[w].p+=3;aw++}else{tab[h].p++;tab[w].p++;dr++}
   if(x+y==0)z0++;const k=x+'-'+y;res[k]=(res[k]||0)+1;if(M.kn&&M.kn.pen)pen+=M.kn.pen[2];
   for(const g of M.scorers||[])sc[g[3]]=(sc[g[3]]||0)+1;
   const d=POW[h]-POW[w];gap.push([d,x>y?1:x==y?0:-1])}week()}
  const pts=T.map(i=>tab[i].p).sort((u,v)=>v-u),gf=T.map(i=>tab[i].gf),ga=T.map(i=>tab[i].ga),tops=Object.values(sc).sort((u,v)=>v-u);
  const champ=T.reduce((b,i)=>tab[i].p>tab[b].p?i:b,T[0]);
  out.push({pts,gf,ga,hw,dr,aw,hg,ag,z0,pen,top:tops[0]||0,mc:Object.entries(res).sort((u,v)=>v[1]-u[1])[0][0],champ:G.T[champ].n,gap})}
 return out}'''
async def run(seeds):
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page();pg.set_default_timeout(0)
        await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort());await pg.goto('file://'+os.path.abspath(PAGE))
        out=[]
        for s0 in seeds:out+=await pg.evaluate(JS,[s0,1])
        await b.close();return out
def pct(v,q):v=sorted(v);return v[min(len(v)-1,int(q*len(v)))]
def summ(v):return {'ort':round(st.mean(v),3),'ss':round(st.pstdev(v),3),'p5':pct(v,.05),'p50':pct(v,.5),'p95':pct(v,.95),'min':min(v),'max':max(v)}
def metrics(s,matches=306):
    return {'şampiyon puanı':s['pts'][0],'ikinci puanı':s['pts'][1],'4. puan':s['pts'][3],'9. puan':s['pts'][8],'14. puan':s['pts'][13],'son puanı':s['pts'][-1],
      'puan ss':round(st.pstdev(s['pts']),2),'gol/maç':round((s['hg']+s['ag'])/matches,3),'iç saha gol/maç':round(s['hg']/matches,3),'deplasman gol/maç':round(s['ag']/matches,3),
      'iç saha galibiyeti':round(s['hw']/matches,3),'beraberlik':round(s['dr']/matches,3),'deplasman galibiyeti':round(s['aw']/matches,3),
      'atılan gol ss':round(st.pstdev(s['gf']),2),'yenen gol ss':round(st.pstdev(s['ga']),2),'gol kralı':s['top'],'penaltı golü/maç':round(s['pen']/matches,3)}
async def main():
    seeds=[SEED*100000+i for i in range(NS)];chunks=[seeds[i::PROCS] for i in range(PROCS)]
    parts=await asyncio.gather(*[run(c) for c in chunks]);sims=[x for p in parts for x in p]
    ref=json.load(open(os.path.join(D,'ref_seasons.json')))['seasons']
    R={}
    for k,s in ref.items():
        s2=dict(pts=sorted(s['pts'],reverse=True),gf=s['gf'],ga=s['ga'],hg=s['home_goals'],ag=s['away_goals'],hw=s['home_w'],dr=s['draw'],aw=s['away_w'],top=s['top_scorer'],pen=s['pen_goals'],z0=None)
        R[k]=(s['role'],metrics(s2))
    M=[metrics(x) for x in sims];keys=list(M[0].keys())
    print(f'{len(sims)} sezon simüle edildi.\n')
    print('%-22s %8s %6s %6s %6s %6s %6s %6s | %s'%('ölçü','ort','ss','p5','p50','p95','min','max','gerçek: '+'  '.join(f'{k}({r[0][0]})' for k,r in R.items())))
    out={}
    for k in keys:
        v=[x[k] for x in M];sm=summ(v);out[k]=sm
        refs='  '.join(f'{R[s][1][k]:>8}' for s in R)
        print('%-22s %8.2f %6.2f %6s %6s %6s %6s %6s | %s'%(k,sm['ort'],sm['ss'],sm['p5'],sm['p50'],sm['p95'],sm['min'],sm['max'],refs))
    z=[x['z0']/306 for x in sims];print('%-22s %8.3f (gerçek veri yok; tipik ligde ~0.07)'%('0-0 oranı',st.mean(z)))
    # sürpriz: güç farkına göre zayıf takımın kazanma oranı
    bins={'0-5':[0,0,0],'5-15':[0,0,0],'15-30':[0,0,0],'30+':[0,0,0]}
    for x in sims:
        for d,r in x['gap']:
            ad=abs(d);k='0-5' if ad<5 else '5-15' if ad<15 else '15-30' if ad<30 else '30+';fav=(r if d>=0 else -r);bins[k][0 if fav>0 else 1 if fav==0 else 2]+=1
    print('\nGüç farkına göre favori galibiyeti / beraberlik / sürpriz:')
    for k,v in bins.items():t=sum(v) or 1;print('  fark %-6s favori %.3f  beraberlik %.3f  sürpriz %.3f  (%d maç)'%(k,v[0]/t,v[1]/t,v[2]/t,t))
    ch={};[ch.__setitem__(x['champ'],ch.get(x['champ'],0)+1) for x in sims]
    print('\nŞampiyonluk dağılımı:',', '.join(f'{k} %{100*v/len(sims):.1f}' for k,v in sorted(ch.items(),key=lambda x:-x[1])[:8]))
    if OUT:json.dump({'summary':out,'z0':st.mean(z),'fav':bins,'champs':ch,'ref':{k:v[1] for k,v in R.items()}},open(OUT,'w'),ensure_ascii=False,indent=1)
asyncio.run(main())

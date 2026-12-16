"""Karar verme senaryoları: topa sahip oyuncunun hangi durumda ne yaptığı.

Maçlar simüle edilir; her kararda durum sınıflandırılır (mevki, bölge, baskı, geçiş) ve seçilen aksiyon sayılır.
Her senaryo için futbol açısından beklenen davranış bir aralıkla kontrol edilir (ör. ceza sahası önünde boş alandaki
forvet çoğunlukla ileri gitmeli; kendi ceza sahasında yoğun baskı altındaki savunmacı riskli pas yerine uzaklaştırmalı).
Kullanım: python3 tests/decisions.py [--page index.html] [--n 120]
"""
import asyncio,json,sys,os
from playwright.async_api import async_playwright
a=sys.argv[1:];GREP=None;PAGE=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','index.html');N=120
for i,x in enumerate(a):
    if x=='--page':PAGE=a[i+1]
    if x=='--n':N=int(a[i+1])
    if x=='--grep':GREP=a[i+1]
JS=r'''(N)=>{const m=__mm;m.newGame(0,true);const L={};
 window.__DEC=(M,E,o,kk)=>{const c=E.c;if(!c||c.pos=='K')return;const D=E.ctx[1-E.s],P=m.presD(D,E.b,E.l,E.tr),rr=m.pRel(P,E.b,E.l);
  const sp=rr<.6?'boş':rr<1.1?'normal':'baskı';const lane=E.l==1?'merkez':'kanat';const tr=E.tr>.4?'geçiş':'';
  const keys=[`${c.pos} bant${E.b} ${lane} ${sp}`];if(tr)keys.push(`geçiş ${c.pos=='D'?'savunmacı':'hücumcu'} bant${E.b}`);
  for(const k of keys){const g=L[k]||(L[k]={});g[kk]=(g[kk]||0)+1}};
 for(let k=0;k<N;k++){const D1=m.G.T.map((t,i)=>i).filter(i=>m.G.T[i].div==1),q=k%306,qa=q%17,h=D1[(q/17)|0],w=D1[qa>=((q/17)|0)?qa+1:qa];const M=m.newMatch(h,w);M.rs=M.seed=(4242+k*7919)>>>0;while(!M.done)m.step(M,null);m.G.P.forEach(p=>{p.cond=100;p.ban=0;p.inj=0})}
 window.__DEC=null;return L}'''
FWD={'prog','long','thru','run','carry','drib','cross','shot'}
CHECKS=[ # (senaryo, açıklama, ölçü, alt, üst)
 ('F bant2 merkez boş','boş alandaki forvet ceza sahası önünde ileri gider (koşu, sürme, şut, ara pas, ileri pas)','fwd',.45,1),
 ('F bant2 merkez boş','...ve geri pas az','back',0,.3),
 ('O bant2 merkez boş','boş alandaki orta saha ceza sahası önünde ileri oynar','fwd',.35,1),
 ('F bant3 merkez normal','ceza sahası içinde forvet çoğunlukla şut çeker','shot',.35,.95),
 ('F bant3 merkez baskı','ceza sahasında baskı altında bile şut seçeneği öne çıkar','shot',.25,.95),
 ('O bant2 kanat normal','kanatta son bölgede orta önemli bir seçenek','cross',.08,.6),
 ('D bant0 merkez baskı','kendi ceza sahası önünde baskı altındaki savunmacı riskli dripling yapmaz','drib',0,.03),
 ('D bant0 merkez baskı','...uzaklaştırma ya da uzun top seçenekleri kullanılır','clear+long',.1,1),
 ('D bant1 merkez normal','orta sahadaki savunmacı şut çekmez','shot',0,.01),
 ('geçiş hücumcu bant1','geçişte hücumcu hızla ileri oynar','fwd',.4,1),
]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page();pg.set_default_timeout(0);await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await pg.goto('file://'+os.path.abspath(PAGE));L=await pg.evaluate(JS,N);await b.close()
    def share(k,what):
        g=L.get(k,{});t=sum(g.values())
        if not t:return None,0
        if what=='fwd':v=sum(x for a,x in g.items() if a in FWD)
        elif '+' in what:v=sum(g.get(x,0) for x in what.split('+'))
        else:v=g.get(what,0)
        return v/t,t
    print('Durumlara göre karar dağılımı (maç başına karar sayısı ve en sık seçimler):')
    for k in [k for k in sorted(L,key=lambda k:-sum(L[k].values())) if (GREP in k if GREP else True)][:28]:
        g=L[k];t=sum(g.values());print('  %-28s %6.1f/maç  %s'%(k,t/N,' '.join('%s %.0f%%'%(a,100*v/t) for a,v in sorted(g.items(),key=lambda x:-x[1])[:7])))
    print('\nSenaryo kontrolleri:');ok=0
    for k,desc,what,lo,hi in CHECKS:
        v,t=share(k,what)
        if v is None:print('  YOK   %-26s %s'%(k,desc));continue
        good=lo<=v<=hi;ok+=good
        print('  %s %-26s %-6s %.2f [%g–%g] (%d karar) %s'%('OK   ' if good else 'SAPMA',k,what,v,lo,hi,t,desc))
    print(f'\n{ok}/{len(CHECKS)} senaryo beklenen aralıkta.')
asyncio.run(main())

"""Maç motoru gerçekçilik denetimi.

Çalıştırma:  pip install playwright && playwright install chromium
             python3 tests/realism.py [index.html yolu]

Motoru binlerce maç ve birkaç sezon boyunca oynatır, sonuçları gerçek
istatistiklerden çıkarılmış aralıklarla karşılaştırır.
Kaynaklar (aralıklar bu değerlerin çevresinde tutuldu):
  - 2000-01 1.Lig: 3,32 gol/maç, %50 ev / %22 beraberlik / %28 deplasman,
    3,73 sarı / 0,22 kırmızı kart, şampiyon 76 puan, son 16 puan, gol kralı 23
    (besoccer, rsssf.org/tablest/tur01.html)
  - 2001-02 Süper Lig: 2,97 gol/maç, şampiyon 78, gol kralları 21 (Wikipedia, rsssf)
  - Premier League: penaltı 0,24-0,29/maç, faul 20-29/maç, isabetli şut oranı
    (bloklar hariç ~%45 -> bloklar dahil ~%33-40), 0-0 oranı ~%6-8
  - Gollerin ikinci yarı payı çoğu çalışmada %55-60
  - Spesifikasyon hedefleri: gol 2,5-3,2, şut 22-30, beraberlik %22-30, pas isabeti %70-90,
    sarı kart 3-5, korner 8-12
Kaynağı olmayan (yaklaşık) aralıklar "~" ile işaretli.
"""
import asyncio,json,sys,os
from playwright.async_api import async_playwright
PAGE=os.path.abspath(sys.argv[1] if len(sys.argv)>1 else os.path.join(os.path.dirname(__file__),'..','index.html'))
MATCH=r'''(N)=>{const m=window.__mm;m.newGame(0,true);const G=m.G;const d1=G.T.map((T,i)=>i).filter(i=>G.T[i].div==1);
 const S={n:0,hw:0,d:0,aw:0,g:0,sh:0,ot:0,g0:0,yc:0,rc:0,pen:0,penG:0,h2:0,os:0,co:0,fl:0,mw:0,mr:[],rt:[]};
 /* oyundaki gibi sezon akışı: çift devreli fikstür, haftalık kondisyon yenilenmesi (+24), sakatlık/ceza sayacı; sezon başında sıfırlama */
 const rounds=[],ids=[...d1];for(let r=0;r<17;r++){const rr=[];for(let j=0;j<9;j++){const x=ids[j],y=ids[17-j];rr.push(r%2?[y,x]:[x,y])}rounds.push(rr);ids.splice(1,0,ids.pop())}
 const fx=[...rounds,...rounds.map(rr=>rr.map(([x,y])=>[y,x]))].flat();
 for(let k=0;k<N;k++){if(k%306==0)G.P.forEach(p=>{p.cond=100;p.ban=0;p.inj=0});else if(k%9==0)G.P.forEach(p=>{if(p.inj)p.inj--;if(p.ban)p.ban--;p.cond=Math.min(100,p.cond+24)});
  const [h,a]=fx[k%306];const M=m.newMatch(h,a);M.ai=[true,true];M.ev=[];
  const say=(t,c,s)=>{M.ev.unshift({m:M.min,t,c,s})};
  while(!M.done){m.step(M,say);(M.hls||[]).forEach(H=>{if(H.pen){S.pen++;if(H.out=='goal')S.penG++}if(H.out=='goal'&&M.min>45)S.h2++})}
  S.n++;const[x,y]=M.g;if(x>y)S.hw++;else if(x==y)S.d++;else S.aw++;S.g+=x+y;S.sh+=M.sh[0]+M.sh[1];S.ot+=M.ot[0]+M.ot[1];if(x+y==0)S.g0++;
  S.yc+=M.yc[0]+M.yc[1];S.sh2=(S.sh2||0)+M.sh[0]+M.sh[1];S.pa=(S.pa||0)+M.pk[0]+M.pk[1];S.pt=(S.pt||0)+M.ps[0]+M.ps[1];S.xg=(S.xg||0)+M.xg[0]+M.xg[1];S.rc+=M.rc[0]+M.rc[1];S.os+=M.os[0]+M.os[1];S.co+=M.co[0]+M.co[1];S.fl+=M.fl[0]+M.fl[1];
  for(const id in M.on)S.rt.push(M.rt[id]);if(M.motm!=null){const s=M.side[M.motm];if(M.g[s]>=M.g[1-s])S.mw++;S.mr.push(M.rt[M.motm])}
  }
 const f=v=>v/S.n,mean=a=>a.reduce((x,y)=>x+y,0)/a.length;
 return {shots:f(S.sh2),passAcc:S.pa/S.pt,xgPerGoal:S.xg/S.g,goals:f(S.g),home:f(S.hw),draw:f(S.d),away:f(S.aw),nil:f(S.g0),yellow:f(S.yc),red:f(S.rc),pen:f(S.pen),penConv:S.penG/S.pen,h2:S.h2/S.g,onT:S.ot/S.sh,offs:f(S.os),fouls:f(S.fl),corners:f(S.co),motmNotLosing:S.mw/S.n,motmMean:mean(S.mr),ratingMean:mean(S.rt)}}'''
SEASON=r'''(N)=>{const m=window.__mm;m.newGame(0,true);const G=m.G;const out=[];
 for(let s=0;s<N;s++){G.P.forEach(p=>{if(p.a){p.gls=0;p.ast=0}});while(!G.over)m.endWeek();const tb=G.ss.tb,tr=G.P.filter(p=>p.a&&p.t>=0&&G.T[p.t].div==1);
  out.push({champ:tb[0].p,last:tb[tb.length-1].p,top:Math.max(...tr.map(p=>p.gls)),ast:Math.max(...tr.map(p=>p.ast))});m.newSeason()}
 return out}'''
CHECKS=[('Gol / maç','goals',2.6,3.4),('Şut / maç','shots',22,30),('Pas isabeti','passAcc',.7,.9),('xG / gol (genel bitiricilik)','xgPerGoal',.8,1.1),('Ev sahibi galibiyeti','home',.45,.52),('Beraberlik','draw',.19,.28),('Deplasman galibiyeti','away',.25,.31),
 ('0-0 oranı','nil',.04,.09),('Sarı kart / maç','yellow',3.3,4.1),('Kırmızı kart / maç','red',.15,.3),('Penaltı / maç','pen',.2,.35),('Penaltı isabeti','penConv',.7,.86),
 ('İkinci yarı gol payı','h2',.53,.6),('İsabetli şut / şut','onT',.3,.42),('~Ofsayt / maç','offs',3,6),('Faul / maç','fouls',20,32),('~Korner / maç','corners',8,12),
 ('~Maçın oyuncusu kaybetmeyen takımdan','motmNotLosing',.9,1),('~Maçın oyuncusu notu (ort.)','motmMean',7.8,8.8),('~Oyuncu notu (ort.)','ratingMean',6.3,6.9)]
SCHECKS=[('Şampiyon puanı (34 maç)','champ',66,88),('Son sıradaki puan','last',10,31),('Gol kralı','top',17,30),('~Asist kralı','ast',8,17)]
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort());await pg.goto('file://'+PAGE)
        r=await pg.evaluate(MATCH,int(os.environ.get('N','2000')))
        se=await pg.evaluate(SEASON,int(os.environ.get('S','3')))
        ok=0;tot=0
        def row(l,v,lo,hi):
            nonlocal ok,tot;tot+=1;g=lo<=v<=hi;ok+=g;print(f"{'OK  ' if g else 'SAPMA'}  {l:42s} {v:8.3f}   [{lo} – {hi}]")
        for l,k,lo,hi in CHECKS:row(l,r[k],lo,hi)
        for i,s in enumerate(se):
            for l,k,lo,hi in SCHECKS:row(f'Sezon {i+1}: {l}',s[k],lo,hi)
        print(f'\n{ok}/{tot} ölçü aralıkta. Sayfa hataları: {errs or "yok"}');await b.close()
        sys.exit(0 if ok==tot and not errs else 1)
asyncio.run(main())

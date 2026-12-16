"""Karar ve olasılık ayarlarının kalibrasyonu (rastgele yerel arama).

Hedefler kalibrasyon sezonlarından (1999/00 ve 2001/02; doğrulama sezonu 2000/01 kullanılmaz) ve genel maç istatistiklerinden.
Her değerlendirme aynı maç ve tohumlarla yapılır (ortak rastgele sayılar), böylece parametre farkı gürültüden ayrılır.
Kullanım: python3 tests/tune.py [yineleme] [maç sayısı] ['{"shotK":0.4,...}' başlangıç]
Bulunan değerler engine.js'teki ilgili ayarlara elle aktarılır; ardından tests/seasons.py ile sezon düzeyinde doğrulanır.
"""
import asyncio,json,sys,math,random,time,os
from playwright.async_api import async_playwright
ITER=int(sys.argv[1]) if len(sys.argv)>1 else 150
N=int(sys.argv[2]) if len(sys.argv)>2 else 150
START=json.loads(sys.argv[3]) if len(sys.argv)>3 else None
PAGE=os.environ.get('PAGE',os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','index.html'))
# [ad, başlangıç, alt, üst]
PAR=[['shotK',.38,.15,1.3],['shotKe',1,.2,1.5],['sk0',.84,.45,1.1],['crossK',1.3,.3,5],['dribK',.8,.3,2],['longK',.707,.3,1.3],['T0',.01,.003,.03],['lamK',1,.6,1.6],['gamma',.85,.75,.95],
     ['av0',1.55,.6,2.5],['avK',2,.8,3],['cpk',.41,.15,.8],['hl0',.043,.01,.2],['hlk',.037,.01,.2],['hcost',.014,0,.04],['thruA',.014,.003,.04],['homeA',.04,0,.25],
     ['pb',0,-.15,.05],['ck',1,.5,2],['fk',1,.4,1.6],['second',.45,.1,.8],['yel',.21,.1,.35],['runA',.06,.01,.3],['dogso',.09,.02,.2],['trRisk',.3,.1,.8],['winPr',.3,0,.8],['winWide',.5,.2,1],['chead',1,.4,1.5]]
T={'g':(2.92,.2),'hgm':(1.73,.15),'agm':(1.19,.15),'hw':(.49,.04),'dw':(.236,.04),'sh':(26,3),'boxsh':(.62,.04),'acc':(.77,.025),'cr':(36,8),'co':(10,2),'fl':(27,4),
   'thru':(5,3),'long':(70,25),'hold':(40,20),'prog':(110,30),'pens':(.24,.06),'yc':(3.7,.5),'xgps':(.105,.012),'gxg':(1,.08),'rc':(.25,.07),'b2back':(.30,.05),'f3shot':(.5,.1),'t2fwd':(.55,.1)}
JS=r'''([P,N])=>{const m=__mm,EP=m.EP,X=EP.dec;if(!window.__B){window.__B=JSON.stringify(EP);m.newGame(0,true)}const B=JSON.parse(window.__B);
 X.shotK=P.shotK;X.shotKe=P.shotKe;EP.shot.sk0=P.sk0;X.crossK=P.crossK;X.dribK=P.dribK;X.longK=P.longK;X.T0=P.T0;X.lam=B.dec.lam.map(v=>v*P.lamK);X.gamma=P.gamma;X.av0=P.av0;X.avK=P.avK;X.carry.pk=P.cpk;
 X.hold.l0=P.hl0;X.hold.lk=P.hlk;X.hold.cost=P.hcost;X.thruAvail=P.thruA;EP.home.attr=P.homeA;for(const k in B.pass.base)EP.pass.base[k]=B.pass.base[k]+P.pb;
 EP.cross.corner=B.cross.corner*P.ck;EP.shot.blockCorner=B.shot.blockCorner*P.ck;EP.shot.parryCorner=Math.min(.6,B.shot.parryCorner*P.ck);EP.foul.contest=B.foul.contest*P.fk;EP.foul.dribFail=B.foul.dribFail*P.fk;X.second=P.second;EP.foul.yellow=P.yel;X.run.a0=P.runA;X.trRisk=P.trRisk;EP.foul.dogso=P.dogso;if(P.winPr!=null){X.win.pr=P.winPr;X.win.wide=P.winWide;EP.corner.head=B.corner.head*P.chead}if(P.drop3!=null)EP.band.drop=[0,0,P.drop2||0,P.drop3];
 const DC={b2:0,b2back:0,f3:0,f3shot:0,t2:0,t2fwd:0},FW=new Set(['prog','long','thru','run','carry','drib','cross','shot']);
 window.__DEC=(M,E,o,kk)=>{const c=E.c;if(!c||c.pos=='K')return;if(E.b==2){DC.b2++;if(kk=='back')DC.b2back++;if(E.tr>.4){DC.t2++;if(FW.has(kk))DC.t2fwd++}}if(E.b==3&&c.pos=='F'){DC.f3++;if(kk=='shot')DC.f3shot++}};
 const G=m.G,D1=G.T.map((T,i)=>i).filter(i=>G.T[i].div==1);const S={rc:0,g:0,hg:0,ag:0,sh:0,ps:0,pk:0,cr:0,co:0,fl:0,yc:0,thru:0,long:0,hold:0,prog:0,xg:0,box:0,pen:0,res:[0,0,0]};
 for(let k=0;k<N;k++){/* tüm sıralı eşleşmeler (18×17) dönüşümlü */const q=k%306,qa=q%17,h=D1[(q/17)|0],a=D1[qa>=((q/17)|0)?qa+1:qa];const M=m.newMatch(h,a);M.rs=M.seed=(1000+k*7919)>>>0;while(!M.done)m.step(M,null);
  const sm=x=>M[x][0]+M[x][1];S.g+=sm('g');S.hg+=M.g[0];S.ag+=M.g[1];S.sh+=sm('sh');S.ps+=sm('ps');S.pk+=sm('pk');S.cr+=sm('cr');S.co+=sm('co');S.fl+=sm('fl');S.yc+=sm('yc');S.rc+=sm('rc');S.xg+=sm('xg');
  const d=M.dk||{};S.thru+=d.thru||0;S.long+=d.long||0;S.hold+=d.hold||0;S.prog+=d.prog||0;const kn=M.kn||{};for(const t of ['box','thru','head','cornerHead','pen'])S.box+=(kn[t]||[0])[0];S.pen+=(kn.pen||[0])[0];
  S.res[M.g[0]>M.g[1]?0:M.g[0]==M.g[1]?1:2]++;G.P.forEach(p=>{p.cond=100;p.ban=0;p.inj=0})}
 const o={};for(const k of ['g','sh','cr','co','fl','yc','rc','thru','long','hold','prog'])o[k]=S[k]/N;o.hgm=S.hg/N;o.agm=S.ag/N;o.acc=S.pk/S.ps;o.boxsh=S.box/S.sh;o.pens=S.pen/N;o.xgps=S.xg/S.sh;o.gxg=S.g/S.xg;o.hw=S.res[0]/N;o.dw=S.res[1]/N;o.b2back=DC.b2back/Math.max(1,DC.b2);o.f3shot=DC.f3shot/Math.max(1,DC.f3);o.t2fwd=DC.t2fwd/Math.max(1,DC.t2);window.__DEC=null;return o}'''
def loss(o):return sum(((o[k]-t)/tol)**2 for k,(t,tol) in T.items())
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page();pg.set_default_timeout(0);await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await pg.goto('file://'+os.path.abspath(PAGE))
        cur={k:v for k,v,lo,hi in PAR}
        if START:cur.update(START)
        t0=time.time();o=await pg.evaluate(JS,[cur,N]);best=loss(o);print('start',round(best,2),json.dumps({k:round(v,3) for k,v in o.items()}),round(time.time()-t0,1),'s',flush=True)
        sig=.25
        for it in range(ITER):
            cand=dict(cur)
            for k,v,lo,hi in PAR:
                if random.random()<.3:cand[k]=min(hi,max(lo,cand[k]+random.gauss(0,sig)*.1 if k=='pb' else cand[k]*math.exp(random.gauss(0,sig))))
            o=await pg.evaluate(JS,[cand,N]);L=loss(o)
            if L<best:best=L;cur=cand;print(it,round(L,2),json.dumps({k:round(v,4) for k,v in cur.items()}),json.dumps({k:round(v,3) for k,v in o.items()}),flush=True)
            if it%60==59:sig*=.85
        print('BEST',json.dumps(cur))
        await b.close()
asyncio.run(main())

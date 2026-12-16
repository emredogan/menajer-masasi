"""Karar ayarlarının kalibrasyonu: oyuncu eğilimlerini (şut, orta, dripling isteği, risk ağırlığı, seçim belirsizliği vb.)
toplu simülasyonda gol, şut, pas, orta, faul, korner ve sonuç dağılımları hedeflere yaklaşacak şekilde rastgele yerel aramayla ayarlar.
Kullanım: python3 tests/tune.py [yineleme] [maç sayısı] ['{"T0":0.01,...}' başlangıç]
Sayfa yolu dosyanın içinde (goto satırı). Bulunan değerler engine.js'teki EP.dec ve ilgili ayarlara elle aktarılır.
"""
import asyncio,json,sys,math,random,time
from playwright.async_api import async_playwright
ITER=int(sys.argv[1]) if len(sys.argv)>1 else 150
N=int(sys.argv[2]) if len(sys.argv)>2 else 200
START=json.loads(sys.argv[3]) if len(sys.argv)>3 else None
# ayarlanan parametreler: [ad, başlangıç, alt, üst]
PAR=[['gamma',.85,.5,.97],['T0',.004,.001,.02],['lamK',1,.4,3],['av0',1.3,.4,2],['avK',2,.8,3.5],['cpk',.3,.1,.8],['dminP',.6,.2,1.5],['bias',.03,0,.06],
     ['hl0',.05,.01,.2],['hlk',.08,.01,.25],['thruA',.012,.003,.05],['shotK',1,.3,2],['crossK',1,.3,6],['dribK',1,.3,2],['sk0',.43,.38,.52],['hk',1,.2,1.5],['pb',0,-.15,.08],['ck',1,.5,2.5],['fk',1,.6,4],['hcost',.003,0,.03],['beatV',1.25,1,2.5],['longK',1,.3,1.3],['fc',1,.5,5]]
T={'g':(2.75,.25),'sh':(26,3),'ps':(820,80),'acc':(.80,.03),'cr':(36,8),'dr':(40,10),'bx':(50,12),'co':(10,2),'thru':(5,3),'long':(70,25),'hshare':(.16,.05),'fl':(27,4),'hw':(.48,.04),'dw':(.25,.04),'boxsh':(.6,.06),'fks':(1.3,.6),'xgps':(.105,.012),'gxg':(1,.08),'hold':(40,20),'carry':(70,25),'prog':(110,30)}
JS=r'''([P,N])=>{const m=__mm,EP=m.EP,X=EP.dec;if(!window.__B){window.__B=JSON.parse(JSON.stringify({lam:X.lam}));m.newGame(0,true)}
 const B=window.__B;X.gamma=P.gamma;X.lam=B.lam.map(v=>v*P.lamK);X.T0=P.T0;X.av0=P.av0;X.avK=P.avK;X.carry.pk=P.cpk;X.dribMinP=P.dminP;
 X.bias=P.bias;X.hold.l0=P.hl0;X.hold.cost=P.hcost;X.beatV=P.beatV;X.longK=P.longK;X.hold.lk=P.hlk;X.crossK=P.crossK;X.thruAvail=P.thruA;X.shotK=P.shotK;X.dribK=P.dribK;EP.shot.sk0=P.sk0;EP.home.pass=EP.home.drib=.065*P.hk;EP.home.shot=1+.45*P.hk;if(!window.__PB)window.__PB=JSON.parse(JSON.stringify({b:EP.pass.base,c:EP.cross.corner,bc:EP.shot.blockCorner,pc:EP.shot.parryCorner,ct:EP.foul.contest,df:EP.foul.dribFail}));const Q=window.__PB;for(const k in Q.b)EP.pass.base[k]=Q.b[k]+P.pb;EP.cross.corner=Q.c*P.ck;EP.shot.blockCorner=Q.bc*P.ck;EP.shot.parryCorner=Math.min(.6,Q.pc*P.ck);EP.foul.contest=Q.ct*P.fk*(P.fc??1);EP.foul.dribFail=Q.df*P.fk;
 const G=m.G,D1=G.T.map((T,i)=>i).filter(i=>G.T[i].div==1);const S={hold:0,carry:0,prog:0,xg:0,bxs:0,fks:0,g:0,sh:0,ps:0,pk:0,cr:0,dr:0,bx:0,co:0,thru:0,long:0,head:0,fl:0,res:[0,0,0]};
 for(let k=0;k<N;k++){const h=D1[k%18],a=D1[(k*7+5)%18==k%18?(k+1)%18:(k*7+5)%18];const M=m.newMatch(h,a);M.rs=M.seed=(1000+k*7919)>>>0;while(!M.done)m.step(M,null);
  const sm=x=>M[x][0]+M[x][1];S.g+=sm('g');S.xg+=M.xg[0]+M.xg[1];S.sh+=sm('sh');S.ps+=sm('ps');S.pk+=sm('pk');S.cr+=sm('cr');S.dr+=sm('dr');S.bx+=sm('bx');S.co+=sm('co');S.fl+=sm('fl');S.thru+=(M.dk&&M.dk.thru)||0;S.long+=(M.dk&&M.dk.long)||0;S.hold+=(M.dk&&M.dk.hold)||0;S.carry+=(M.dk&&M.dk.carry)||0;S.prog+=(M.dk&&M.dk.prog)||0;S.head+=M.ck[0][3]+M.ck[1][3];if(M.kn){S.bxs+=((M.kn.box||[0])[0])+((M.kn.thru||[0])[0])+((M.kn.head||[0])[0])+((M.kn.cornerHead||[0])[0])+((M.kn.pen||[0])[0]);S.fks+=(M.kn.fk||[0])[0]}
  S.res[M.g[0]>M.g[1]?0:M.g[0]==M.g[1]?1:2]++;G.P.forEach(p=>{p.cond=100;p.ban=0;p.inj=0})}
 const o={};for(const k of ['g','sh','ps','cr','dr','bx','co','thru','long','fl','hold','carry','prog'])o[k]=S[k]/N;o.acc=S.pk/S.ps;o.hshare=S.head/S.sh;o.boxsh=S.bxs/S.sh;o.fks=S.fks/N;o.xgps=S.xg/S.sh;o.gxg=S.g/S.xg;o.hw=S.res[0]/N;o.dw=S.res[1]/N;o.res=S.res.map(x=>x/N);return o}'''
def loss(o):return sum(((o[k]-t)/tol)**2 for k,(t,tol) in T.items())
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page();pg.set_default_timeout(0);await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await pg.goto('file://'+__import__('os').path.abspath(__import__('os').path.join(__import__('os').path.dirname(__file__),'..','index.html'))+'')
        cur={k:v for k,v,lo,hi in PAR}
        if START:cur.update(START)
        t0=time.time();o=await pg.evaluate(JS,[cur,N]);best=loss(o);print('start',round(best,2),json.dumps({k:round(v,3) for k,v in o.items() if k!='res'}),round(time.time()-t0,1),'s',flush=True)
        sig=.3
        for it in range(ITER):
            cand=dict(cur)
            for k,v,lo,hi in PAR:
                if random.random()<.35:cand[k]=min(hi,max(lo,cand[k]*math.exp(random.gauss(0,sig))))
            o=await pg.evaluate(JS,[cand,N]);L=loss(o)
            if L<best:best=L;cur=cand;print(it,round(L,2),json.dumps({k:round(v,3) for k,v in cur.items()}),json.dumps({k:(round(v,3) if not isinstance(v,list) else [round(x,3) for x in v]) for k,v in o.items()}),flush=True)
            if it%40==39:sig*=.8
        print('BEST',json.dumps(cur));await b.close()
asyncio.run(main())

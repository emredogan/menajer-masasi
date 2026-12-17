"""Pozisyon değer tablosunu motorun kendi maçlarından öğrenir (uyumlu değer iterasyonu).
Her karar anında topun bölgesi ve geçiş düzeyi kaydedilir; o atak golle bitti mi diye etiketlenir.
W0: yerleşik savunma (geçiş<0.15), W1: dağınık savunmaya doğrusal uzanım, K: kalecideki top.
Kullanım: python3 tests/fitw.py [tur] [maç/tur] [sayfa] -> son tabloyu JSON yazar."""
import asyncio,json,os,sys
from playwright.async_api import async_playwright
IT=int(sys.argv[1]) if len(sys.argv)>1 else 3
N=int(sys.argv[2]) if len(sys.argv)>2 else 120
PAGE=os.path.abspath(sys.argv[3] if len(sys.argv)>3 else os.path.join(os.path.dirname(__file__),'..','index.html'))
JS=r'''([N,Wt,off])=>{const m=window.__mm;m.EP.geo.W=Wt;m.newGame(0,true);const G=m.G,D1=G.T.map((t,i)=>i).filter(i=>G.T[i].div==1);const rec=[],gl=[];let g=0;
 for(let k=0;k<N;k++){const q=(k*37+off)%306,qa=q%17,M=m.newMatch(D1[(q/17)|0],D1[qa>=((q/17)|0)?qa+1:qa]);M.wrec=[];M.wgoal=[];while(!M.done)m.step(M,null);
   const S=new Set(M.wgoal.map(x=>k+':'+x));for(const r of M.wrec)rec.push([r[2],r[3],r[4],S.has(k+':'+r[0])?1:0]);g+=M.g[0]+M.g[1];G.P.forEach(p=>{p.cond=100;p.ban=0;p.inj=0})}
 /* bölge × geçiş kovası */const A={};for(const[r,l,t,y]of rec){const ll=r==5?0:l==1?1:0,tb=t<.15?0:t<.5?1:2,key=r+'|'+ll+'|'+tb;const a=A[key]||(A[key]=[0,0,0]);a[0]++;a[1]+=y;a[2]+=t}
 return {A,g:g/N,n:rec.length}}'''
def table(A,prev):
    W0=[[0,0,0] for _ in range(5)];W1=[[0,0,0] for _ in range(5)]
    for r in range(5):
        for ll in (0,1):
            a0=A.get(f'{r}|{ll}|0',[0,0,0]);a2=A.get(f'{r}|{ll}|2',[0,0,0]);a1=A.get(f'{r}|{ll}|1',[0,0,0])
            w0=a0[1]/a0[0] if a0[0]>=30 else (prev['W0'][r][1 if ll else 0] if prev else .01)
            hi=[a1,a2];num=sum(x[1]-w0*x[0] for x in hi);den=sum(x[2] for x in hi)
            w1=w0+num/den if den>5 else (prev['W1'][r][1 if ll else 0] if prev else w0*1.5)
            w1=max(w0,w1)
            for l in ((1,) if ll else (0,2)):W0[r][l]=w0;W1[r][l]=w1
    k=A.get('5|0|0',[0,0,0]);kk=A.get('5|0|1',[0,0,0]);K=(k[1]+kk[1])/max(1,k[0]+kk[0])
    return {'W0':W0,'W1':W1,'K':K}
def damp(a,b,f=.5):
    if a is None:return b
    return {'W0':[[f*x+(1-f)*y for x,y in zip(r1,r2)] for r1,r2 in zip(a['W0'],b['W0'])],'W1':[[f*x+(1-f)*y for x,y in zip(r1,r2)] for r1,r2 in zip(a['W1'],b['W1'])],'K':f*a['K']+(1-f)*b['K']}
async def run():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page();pg.set_default_timeout(0);await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await pg.goto('file://'+PAGE);W=json.loads(os.environ['W0']) if os.environ.get('W0') else None
        for it in range(IT):
            r=await pg.evaluate(JS,[N,W,it*101]);T=table(r['A'],W);W=damp(W,T,.5 if W else 0)
            print(f'tur {it+1}: gol/maç {r["g"]:.2f}, karar {r["n"]}',file=sys.stderr)
            print('  W0 '+' | '.join(' '.join(f'{1000*x:5.1f}' for x in row) for row in W['W0'])+f'  K {1000*W["K"]:.1f}',file=sys.stderr)
            print('  W1 '+' | '.join(' '.join(f'{1000*x:5.1f}' for x in row) for row in W['W1']),file=sys.stderr)
        await b.close()
    print(json.dumps({k:([[round(x,5) for x in r] for r in v] if k!='K' else round(v,5)) for k,v in W.items()}))
asyncio.run(run())

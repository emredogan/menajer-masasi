"""Toplu maç simülasyonu ve analiz.

Çalıştırma:  python3 tests/batch.py [bölüm ...] [--n 10000] [--page index.html]
Bölümler: genel, guc, taktik, ozellik, kirmizi, kondisyon (varsayılan: hepsi)

genel     : ortalamalar, dağılımlar, skorlar, ev sahibi, pozisyona göre gol/asist
guc       : favori kazanma ve sürpriz oranı (takım gücü farkına göre)
taktik    : her talimat değerinin, güç farkı düzeltilmiş puan etkisi (rastgele talimatlarla)
ozellik   : bir takımın tüm oyuncularına +3 verilen tek özelliğin etkisi (izole, eşleştirilmiş tohumlarla)
kirmizi   : kırmızı kartın sonuca etkisi
kondisyon : kondisyonun dakika bazlı performansa etkisi
"""
import asyncio,json,sys,os
from playwright.async_api import async_playwright
args=sys.argv[1:];N=10000;PAGE=os.path.join(os.path.dirname(__file__),'..','index.html');sec=[]
i=0
while i<len(args):
    if args[i]=='--n':N=int(args[i+1]);i+=2
    elif args[i]=='--page':PAGE=args[i+1];i+=2
    else:sec.append(args[i]);i+=1
sec=sec or ['genel','guc','taktik','ozellik','kirmizi','kondisyon']
PAGE=os.path.abspath(PAGE)
COMMON=r'''
const m=window.__mm;m.newGame(0,true);const G=m.G;const D1=G.T.map((T,i)=>i).filter(i=>G.T[i].div==1);
const POW={};D1.forEach(i=>POW[i]=m.power(i));
const reset=()=>G.P.forEach(p=>{if(p.cond<100)p.cond=100;p.ban=0;p.inj=0;p.mor=p.mor0??(p.mor0=p.mor)});
const play=(h,a,opt)=>{opt=opt||{};const M=m.newMatch(h,a);if(opt.ins){M.m=[opt.ins[0]||M.m[0],opt.ins[1]||M.m[1]];M.m0=[{...M.m[0]},{...M.m[1]}];M.ai=[!opt.fix,!opt.fix]}
  if(opt.seed!=null)M.rs=M.seed=opt.seed>>>0;
  const say=opt.say?(t,c,s)=>{M.ev.unshift({m:M.min,t,c,s})}:null;M.say=say;const per=[];
  while(!M.done){m.step(M,say);if(opt.hook)opt.hook(M)}reset();return M};
const pid=(M,s,n)=>{for(const id in M.side)if(M.side[id]==s&&G.P[id].n==n)return +id;return null};
const q=(a,f)=>{const b=[...a].sort((x,y)=>x-y);return b[Math.min(b.length-1,Math.floor(b.length*f))]};
const mean=a=>a.length?a.reduce((x,y)=>x+y,0)/a.length:0;
'''
JS={}
JS['genel']=COMMON+r'''
const S={n:0,res:[0,0,0],g:[],hg:0,ag:0,sh:[],ot:[],co:[],fl:[],yc:[],rc:[],os:[],pa:[],xg:[],sc:{},gpos:{K:0,D:0,O:0,F:0},apos:{K:0,D:0,O:0,F:0},pen:0,cm:0};
for(let k=0;k<N;k++){const h=D1[Math.floor(Math.random()*D1.length)];let a=h;while(a==h)a=D1[Math.floor(Math.random()*D1.length)];
  const M=play(h,a,{say:false});S.n++;const[x,y]=M.g;S.res[x>y?0:x==y?1:2]++;S.g.push(x+y);S.hg+=x;S.ag+=y;
  const sm=k=>M[k]?M[k][0]+M[k][1]:null;S.sh.push(sm('sh'));S.ot.push(sm('ot'));if(M.co)S.co.push(sm('co'));if(M.fl)S.fl.push(sm('fl'));S.yc.push(sm('yc'));S.rc.push(sm('rc'));if(M.os)S.os.push(sm('os'));if(M.xg)S.xg.push(M.xg[0]+M.xg[1]);
  if(M.ps&&M.pk)S.pa.push((M.pk[0]+M.pk[1])/Math.max(1,M.ps[0]+M.ps[1]));
  const key=x+'-'+y;S.sc[key]=(S.sc[key]||0)+1;
  M.scorers.forEach(([s,n])=>{const id=M.gid?null:pid(M,s,n);const p=id!=null?G.P[id]:null;if(p)S.gpos[p.pos]++});
  (M.asl||[]).forEach(id=>{S.apos[G.P[id].pos]++});}
const f=v=>+v.toFixed(3),tg=S.hg+S.ag,dist=a=>({mean:f(mean(a)),p05:q(a,.05),p50:q(a,.5),p95:q(a,.95),max:Math.max(...a)});
const gh={};S.g.forEach(v=>{const k=Math.min(v,7);gh[k]=(gh[k]||0)+1});
return {n:S.n,home:f(S.res[0]/S.n),draw:f(S.res[1]/S.n),away:f(S.res[2]/S.n),goals:dist(S.g),homeGoalShare:f(S.hg/tg),goalHist:Object.fromEntries(Object.entries(gh).map(([k,v])=>[k,f(v/S.n)])),
 shots:dist(S.sh),onTarget:dist(S.ot),corners:S.co.length?dist(S.co):null,fouls:S.fl.length?dist(S.fl):null,yellow:dist(S.yc),red:f(mean(S.rc)),offsides:S.os.length?dist(S.os):null,passAcc:S.pa.length?dist(S.pa.map(x=>x*100)):null,xg:S.xg.length?f(mean(S.xg)):null,
 topScores:Object.entries(S.sc).sort((a,b)=>b[1]-a[1]).slice(0,12).map(([k,v])=>k+' '+(100*v/S.n).toFixed(1)+'%'),
 goalsByPos:Object.fromEntries(Object.entries(S.gpos).map(([k,v])=>[k,f(v/Math.max(1,Object.values(S.gpos).reduce((a,b)=>a+b,0)))])),
 assistsByPos:Object.fromEntries(Object.entries(S.apos).map(([k,v])=>[k,f(v/Math.max(1,Object.values(S.apos).reduce((a,b)=>a+b,0)))]))}'''
JS['guc']=COMMON+r'''
const B={};for(let k=0;k<N;k++){const h=D1[Math.floor(Math.random()*D1.length)];let a=h;while(a==h)a=D1[Math.floor(Math.random()*D1.length)];
  const M=play(h,a,{});const d=POW[h]-POW[a],fav=d>=0?0:1,ad=Math.abs(d),bin=ad<2?'0-2':ad<5?'2-5':ad<10?'5-10':'10+',r=Math.sign(M.g[fav]-M.g[1-fav]);
  const b=B[bin]=B[bin]||{n:0,favW:0,d:0,up:0,favHome:0};b.n++;if(r>0)b.favW++;else if(r==0)b.d++;else b.up++;if(fav==0)b.favHome++}
const out={};for(const k of ['0-2','2-5','5-10','10+'])if(B[k]){const b=B[k];out[k]={n:b.n,favWin:+(b.favW/b.n).toFixed(3),draw:+(b.d/b.n).toFixed(3),upset:+(b.up/b.n).toFixed(3),favAtHome:+(b.favHome/b.n).toFixed(2)}}
const ps=Object.values(POW).sort((a,b)=>a-b);return {powerRange:[ps[0],ps[ps.length-1]].map(x=>+x.toFixed(1)),bins:out}'''
JS['taktik']=COMMON+r'''
const INS=m.INS,rnd=()=>{const o={};INS.forEach(([k,,v])=>o[k]=Math.floor(Math.random()*v.length));return o};
const rows=[];for(let k=0;k<N;k++){const h=D1[Math.floor(Math.random()*D1.length)];let a=h;while(a==h)a=D1[Math.floor(Math.random()*D1.length)];
  const I=[rnd(),rnd()],M=play(h,a,{ins:I,fix:true});const pts=s=>{const d=M.g[s]-M.g[1-s];return d>0?3:d==0?1:0};
  rows.push([POW[h]-POW[a],I[0],pts(0),M.g[0]-M.g[1]]);rows.push([POW[a]-POW[h],I[1],pts(1),M.g[1]-M.g[0],1])}
/* güç farkına göre beklenen puan (bin ortalaması) -> artık puan */
const bins={};rows.forEach(r=>{const b=Math.round(r[0]/2)+(r[4]?'a':'h');(bins[b]=bins[b]||[]).push(r[2])});const ex={};for(const b in bins)ex[b]=mean(bins[b]);
const res={};rows.forEach(r=>{const e=ex[Math.round(r[0]/2)+(r[4]?'a':'h')],d=r[2]-e;INS.forEach(([k,l,v])=>{const key=l+': '+v[r[1][k]];(res[key]=res[key]||[]).push(d)})});
const out={};for(const k in res){const a=res[k],mu=mean(a),sd=Math.sqrt(mean(a.map(x=>(x-mu)**2)))/Math.sqrt(a.length);out[k]=[+mu.toFixed(3),+(1.96*sd).toFixed(3),a.length]}
/* en iyi ve en kötü 5 tam kombinasyon (en az 30 maç) */
const combo={};rows.forEach(r=>{const key=INS.map(([k])=>r[1][k]).join('');(combo[key]=combo[key]||[]).push(r[2]-ex[Math.round(r[0]/2)+(r[4]?'a':'h')])});
const cl=Object.entries(combo).filter(([k,a])=>a.length>=30).map(([k,a])=>[k,+mean(a).toFixed(3),a.length]).sort((x,y)=>y[1]-x[1]);
return {residualPointsPerValue:out,bestCombos:cl.slice(0,5),worstCombos:cl.slice(-5),combosTested:cl.length}'''
JS['ozellik']=COMMON+r'''
const keys=['fin','pas','viz','tek','hiz','tkl','mar','poz','kaf','sog','cal','dyn','guc','uza','ort','agr','kal','cik'];
const sorted=[...D1].sort((a,b)=>POW[a]-POW[b]),A=sorted[Math.floor(sorted.length/2)],B=sorted[Math.floor(sorted.length/2)+1];
const per=Math.max(200,Math.floor(N/(keys.length+1)/2));
const run=(key)=>{const sq=G.P.filter(p=>p.t==A),bak=sq.map(p=>p.a[key]);if(key)sq.forEach(p=>p.a[key]=Math.min(20,p.a[key]+3));
  let pts=0,gf=0,ga=0,xg=0,n=0;for(let k=0;k<per;k++){for(const home of [true,false]){const sd=7919*k+(home?1:2),M=home?play(A,B,{seed:sd}):play(B,A,{seed:sd}),s=home?0:1,d=M.g[s]-M.g[1-s];pts+=d>0?3:d==0?1:0;gf+=M.g[s];ga+=M.g[1-s];xg+=M.xg?M.xg[s]-M.xg[1-s]:0;n++}}
  if(key)sq.forEach((p,i)=>p.a[key]=bak[i]);return {pts:pts/n,gf:gf/n,ga:ga/n,xgd:xg/n,n}};
const base=run(null),out={};for(const k of keys){const r=run(k);out[k]={dPts:+(r.pts-base.pts).toFixed(3),dGF:+(r.gf-base.gf).toFixed(3),dGA:+(r.ga-base.ga).toFixed(3),dXGD:+(r.xgd-base.xgd).toFixed(3)}}
return {team:G.T[A].n,opp:G.T[B].n,matchesPerCase:base.n,base:{pts:+base.pts.toFixed(3),gf:+base.gf.toFixed(3),ga:+base.ga.toFixed(3)},plus3:out}'''
JS['kirmizi']=COMMON+r'''
let w=0,d=0,l=0,n=0,gfb=0,gfa=0,gab=0,gaa=0,minb=0,mina=0,base=[0,0,0];
for(let k=0;k<N;k++){const h=D1[Math.floor(Math.random()*D1.length)];let a=h;while(a==h)a=D1[Math.floor(Math.random()*D1.length)];
  let rm=null,gAt=null;const M=play(h,a,{hook:M=>{if(rm==null){for(const s of [0,1])if(M.rc[s]>0&&M.rc[1-s]==0){rm=M.min;gAt=[s,[...M.g]];break}}}});
  if(rm==null||rm>80)continue;const s=gAt[0],o=1-s,r=Math.sign(M.g[s]-M.g[o]);n++;if(r>0)w++;else if(r==0)d++;else l++;
  gfb+=gAt[1][s];gab+=gAt[1][o];minb+=rm;gfa+=M.g[s]-gAt[1][s];gaa+=M.g[o]-gAt[1][o];mina+=90-rm}
return {matchesWithEarlyRed:n,winDrawLoss:[w,d,l].map(x=>+(x/n).toFixed(3)),goalsPer90Before:{for:+(90*gfb/minb).toFixed(2),against:+(90*gab/minb).toFixed(2)},goalsPer90After:{for:+(90*gfa/mina).toFixed(2),against:+(90*gaa/mina).toFixed(2)}}'''
JS['kondisyon']=COMMON+r'''
/* izole test: aynı iki takım; A takımının oyuncuları maça %100 ya da %75 kondisyonla başlar */
const sorted=[...D1].sort((a,b)=>POW[a]-POW[b]),A=sorted[8],B=sorted[9],per=Math.max(300,Math.floor(N/4));
const run=c0=>{let pts=0,gf=0,ga=0,late=[0,0],n=0;for(let k=0;k<per;k++)for(const home of [true,false]){let g0=[0,0];
  const M=home?m.newMatch(A,B):m.newMatch(B,A),s=home?0:1;M.lu[s].forEach(id=>{if(id!=null)G.P[id].cond=c0});
  while(!M.done){m.step(M,null);if(M.min>75){late[0]+=M.g[s]-g0[s];late[1]+=M.g[1-s]-g0[1-s]}g0=[...M.g]}reset();
  const d=M.g[s]-M.g[1-s];pts+=d>0?3:d==0?1:0;gf+=M.g[s];ga+=M.g[1-s];n++}
  return {pts:+(pts/n).toFixed(3),gf:+(gf/n).toFixed(3),ga:+(ga/n).toFixed(3),last15:[+(late[0]/n).toFixed(3),+(late[1]/n).toFixed(3)]}};
const bins=Array(6).fill(0);let tot=0;for(let k=0;k<Math.min(N,3000);k++){const h=D1[Math.floor(Math.random()*D1.length)];let a=h;while(a==h)a=D1[Math.floor(Math.random()*D1.length)];let g0=0;
  play(h,a,{hook:M=>{const t=M.g[0]+M.g[1];if(t>g0){bins[Math.min(5,Math.floor((M.min-1)/15))]+=t-g0;tot+=t-g0}g0=t}})}
return {goalShareBy15min:bins.map(v=>+(v/tot).toFixed(3)),startCond100:run(100),startCond75:run(75)}'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();errs=[];out={}
        for s in sec:
            pg=await b.new_page();pg.on('pageerror',lambda e:errs.append(str(e)))
            await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort());await pg.goto('file://'+PAGE)
            pg.set_default_timeout(0)
            n=N if s in('genel','guc','taktik','kirmizi') else N
            out[s]=await pg.evaluate('(N)=>{'+JS[s]+'}',n);print('==',s);print(json.dumps(out[s],ensure_ascii=False));await pg.close()
        print('errs',errs[:3]);await b.close()
asyncio.run(main())

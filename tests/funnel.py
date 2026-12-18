import asyncio,json,sys
from playwright.async_api import async_playwright
OV=sys.argv[1] if len(sys.argv)>1 else ''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page()
        await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await pg.goto('file:///home/claude/menajer/index.html');await pg.evaluate("localStorage.clear()");await pg.reload()
        r=await pg.evaluate('''(OV)=>{const m=__mm;m.newGame(0,true);if(OV)eval(OV);const G=m.G;const D1=G.T.map((T,i)=>i).filter(i=>G.T[i].div==1);let cur=null;const P=[];
          window.__DEC=(M,E,o,kk)=>{const key=M.t+':'+E.s+':'+E.pid;if(!cur||cur.key!==key){cur={key,u0:E.G?E.G.bu:null,mx:0,last:null,shot:0,n:0};P.push(cur)}const u=E.G?E.G.bu:null;if(u!=null)cur.mx=Math.max(cur.mx,u);cur.last=[kk,u];cur.n++;if(kk=='shot')cur.shot=1};
          for(let k=0;k<40;k++){const M=m.newMatch(D1[(k*5)%18],D1[(k*7+3)%18]);cur=null;while(!M.done)m.step(M,null)}window.__DEC=null;
          const own=P.filter(p=>p.u0!=null&&p.u0<45);const f=t=>+(own.filter(p=>p.mx>=t).length/own.length).toFixed(3);
          const endU={};for(const p of own){if(p.shot)continue;const u=p.last[1];const k=u==null?'?':u<35?'<35':u<52.5?'35-52':u<70?'52-70':u<88.5?'70-88':'88+';endU[k]=(endU[k]||0)+1}
          const endK={};for(const p of own){if(p.shot)continue;const k=p.last[0]+(p.last[1]!=null&&p.last[1]<52.5?'@ownhalf':'@opphalf');endK[k]=(endK[k]||0)+1}
          const t=own.filter(p=>!p.shot).length,pc=o=>Object.fromEntries(Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([k,v])=>[k,+(100*v/t).toFixed(1)]));
          return {ownPossPerTeam:+(own.length/80).toFixed(1),reach52:f(52.5),reach70:f(70),reachBox:f(88.5),shot:+(own.filter(p=>p.shot).length/own.length).toFixed(3),avgDecisions:+(own.reduce((a,p)=>a+p.n,0)/own.length).toFixed(2),lossWhere:pc(endU),lossHow:pc(endK)}}''',OV)
        print(json.dumps(r,ensure_ascii=False));await b.close()
asyncio.run(main())

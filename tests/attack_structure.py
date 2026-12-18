import asyncio,json,sys
from playwright.async_api import async_playwright
N=int(sys.argv[1]) if len(sys.argv)>1 else 120
OV=sys.argv[2] if len(sys.argv)>2 else ''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page()
        await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await pg.goto('file:///home/claude/menajer/index.html');await pg.evaluate("localStorage.clear()");await pg.reload()
        r=await pg.evaluate('''([N,OV])=>{const m=__mm;m.newGame(0,true);if(OV)eval(OV);const G=m.G;const D1=G.T.map((T,i)=>i).filter(i=>G.T[i].div==1);
          let cur=null;const byStart={},poss={},DK={};let shots=0,goals=0,hw=0,dr=0,sot=0,pas=0,pk=0,cr=0;
          window.__DEC=(M,E,o,kk)=>{DK[kk]=(DK[kk]||0)+1;const key=M.t+':'+E.s+':'+E.pid;if(!cur||cur.key!==key){cur={key,b:E.c&&E.c.pos=='K'?'GK':E.b};poss[cur.b]=(poss[cur.b]||0)+1}
            if(kk=='shot'){shots++;byStart[cur.b]=(byStart[cur.b]||0)+1}};
          for(let k=0;k<N;k++){const M=m.newMatch(D1[k%18],D1[(k*7+3)%18]);cur=null;while(!M.done)m.step(M,null);goals+=M.g[0]+M.g[1];if(M.g[0]>M.g[1])hw++;else if(M.g[0]==M.g[1])dr++;sot+=M.ot[0]+M.ot[1];shots+=0;
            cr+=(M.dks?(M.dks[0].cross||0)+(M.dks[1].cross||0):0)}
          window.__DEC=null;const tp=Object.values(poss).reduce((a,b)=>a+b,0),td=Object.values(DK).reduce((a,b)=>a+b,0);
          const own=['0','1','GK'].reduce((a,k)=>a+(byStart[k]||0),0),ownP=['0','1','GK'].reduce((a,k)=>a+(poss[k]||0),0),hi=(byStart['2']||0)+(byStart['3']||0);
          return {goals:+(goals/N).toFixed(2),home:+(hw/N).toFixed(2),draw:+(dr/N).toFixed(2),shotDecisionsPerMatch:+(shots/N).toFixed(1),sot:+(sot/N).toFixed(1),possPerTeam:+(tp/N/2).toFixed(0),
            ownHalfPossShotRate:+(own/ownP).toFixed(3),highStartShotShare:+(hi/shots).toFixed(2),
            decisionShare:Object.fromEntries(Object.entries(DK).sort((a,b)=>b[1]-a[1]).slice(0,10).map(([k,v])=>[k,+(100*v/td).toFixed(1)]))}}''',[N,OV])
        print(json.dumps(r,ensure_ascii=False));await b.close()
asyncio.run(main())

import asyncio,json,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page()
        await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await pg.goto(sys.argv[1]);await pg.evaluate("localStorage.clear()");await pg.reload()
        r=await pg.evaluate('''()=>{const m=__mm;m.newGame(0,true);const G=m.G;const D1=G.T.map((T,i)=>i).filter(i=>G.T[i].div==1);
          const str=t=>{const ps=G.P.filter(p=>p.t==t).map(p=>m.ov?m.ov(p):0);return ps.sort((a,b)=>b-a).slice(0,11).reduce((a,b)=>a+b,0)};
          const S=D1.map(t=>[t,G.T[t].rep||0]).sort((a,b)=>b[1]-a[1]);const top=S.slice(0,3).map(x=>x[0]),bot=S.slice(-3).map(x=>x[0]);let W=0,D=0,L=0,gd=0,n=0;
          for(let k=0;k<90;k++){G.P.forEach(p=>{p.cond=100;p.ban=0;p.inj=0});const h=top[k%3],a=bot[(k/3|0)%3];const M=m.newMatch(h,a);while(!M.done)m.step(M,null);n++;const d=M.g[0]-M.g[1];gd+=d;if(d>0)W++;else if(d==0)D++;else L++}
          return {top:top.map(t=>G.T[t].n),bot:bot.map(t=>G.T[t].n),W:+(W/n).toFixed(2),D:+(D/n).toFixed(2),L:+(L/n).toFixed(2),gd:+(gd/n).toFixed(2)}}''')
        print(json.dumps(r,ensure_ascii=False));await b.close()
asyncio.run(main())

import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page()
        await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await pg.goto('file:///home/claude/menajer/index.html');await pg.evaluate("localStorage.clear()");await pg.reload()
        r=await pg.evaluate('''()=>{const m=__mm;m.newGame(0,true);const G=m.G;const D1=G.T.map((T,i)=>i).filter(i=>G.T[i].div==1);let n=0,bad=0;const ex=[];
          for(let k=0;k<80;k++){const M=m.newMatch(D1[(k*5)%18],D1[(k*7+3)%18]);M.say=(t,c,s)=>{M.ev.unshift({m:M.min,t,c,s})};
            while(!M.done){m.step(M,M.say);for(const H of (M.hls||[])){const ch=H.ch||[];for(let i=1;i<ch.length;i++){const pr=ch[i-1],cu=ch[i];if(['corner','fk','pen','rec','win'].includes(cu.t)||['corner','fk','pen'].includes(pr.t))continue;n++;
              const holder=pr.r!=null?pr.r:pr.a;if(cu.a!==holder){bad++;if(ex.length<6)ex.push([pr.t,pr.a,pr.r,'->',cu.t,cu.a])}}}}}
          return {pairs:n,mismatch:bad,ex}}''')
        print(json.dumps(r));await b.close()
asyncio.run(main())

import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page()
        await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await pg.goto('file:///home/claude/menajer/index.html');await pg.evaluate("localStorage.clear()");await pg.reload()
        await pg.click('[data-a=team][data-x="0"]');await pg.click('#go');await pg.click('#go');await pg.wait_for_timeout(500)
        r=await pg.evaluate('''()=>{const m=__mm,G=m.G;const D1=G.T.map((T,i)=>i).filter(i=>G.T[i].div==1);let n=0,org=0,steps=0,ex=[];
          for(let k=0;k<120;k++){const M=m.newMatch(D1[(k*5)%18],D1[(k*7+3)%18]);M.say=(t,c,s)=>{M.ev.unshift({m:M.min,t,c,s})};
            while(!M.done){m.step(M,M.say);for(const H of (M.hls||[])){if(H.out!='goal'||!/head/i.test(H.kd||'')||H.kd=='cornerHead')continue;n++;
              const st=m.schTest(M,H);const own=st.filter(e=>e.t==H.s&&['pass','drib','cross'].includes(e.ty)).length;steps+=own;const c0=H.ch&&H.ch[0];if(!(c0&&c0.t=='win'&&c0.b>=2))org++;
              if(ex.length<4&&own>=3)ex.push({dk:M.min,ev:H.t,adimlar:st.filter(e=>e.t==H.s).map(e=>e.txt+(e.res?' — '+e.res:''))})}}}
          return {acikOyunKafaGolu:n,ortalamaAdim:+(steps/n).toFixed(1),topKapmadanBaslamayan:+(org/n).toFixed(2),ornekler:ex}}''')
        print(json.dumps(r,ensure_ascii=False,indent=1));await b.close()
asyncio.run(main())

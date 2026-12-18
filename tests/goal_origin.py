import asyncio,json,sys
from playwright.async_api import async_playwright
PAGE=sys.argv[1] if len(sys.argv)>1 else 'file:///home/claude/menajer/index.html'
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page()
        await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await pg.goto(PAGE);await pg.evaluate("localStorage.clear()");await pg.reload()
        r=await pg.evaluate('''()=>{const m=__mm;m.newGame(0,true);const G=m.G;const D1=G.T.map((T,i)=>i).filter(i=>G.T[i].div==1);let g=0,gk=0,winBox=0,winB2=0,far=0,d25=0,d20=0,dist=[];const N=120;
          for(let k=0;k<N;k++){const M=m.newMatch(D1[(k*5)%18],D1[(k*7+3)%18]);M.say=(t,c,s)=>{M.ev.unshift({m:M.min,t,c,s})};
            while(!M.done){m.step(M,M.say);for(const H of (M.hls||[])){if(H.out!='goal'||H.pen)continue;g++;
              if(!H.sp)window.__NS=(window.__NS||0)+1;if(H.sp){const d=Math.hypot(105-H.sp[0],34-H.sp[1]);dist.push(d);if(d>=30)far++;if(d>=25)d25++;if(d>=20)d20++}
              const c0=H.ch&&H.ch[0];if(c0&&c0.t=='win'){if(c0.b==3){winBox++;const pv=H.pv||[];const L=pv[pv.length-1];const key=!pv.length?'nochain':(L.a===0?'GK:'+L.t:(L.t+(L.b!=null?'@b'+L.b:'')));window.__W=window.__W||{};__W[key]=(__W[key]||0)+1;}else if(c0.b==2)winB2++;const pv=H.pv||[];const L=pv[pv.length-1];if(L&&(L.a===0||L.r===0))gk++}}}}
          dist.sort((a,b)=>a-b);return {W:Object.fromEntries(Object.entries(window.__W||{}).sort((a,b)=>b[1]-a[1]).slice(0,10)),nosp:window.__NS||0,openPlayGoals:+(g/N).toFixed(2),afterGKinvolvedLoss:+(gk/g).toFixed(3),wonInOppBox:+(winBox/g).toFixed(3),wonInAttZone:+(winB2/g).toFixed(3),goalsFrom20m:+(d20/g).toFixed(3),from25m:+(d25/g).toFixed(3),from30m:+(far/g).toFixed(3),medianDist:+dist[dist.length>>1].toFixed(1)}}''')
        print(json.dumps(r));await b.close()
asyncio.run(main())

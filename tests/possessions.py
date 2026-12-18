import asyncio,json,sys
from playwright.async_api import async_playwright
OV=sys.argv[1] if len(sys.argv)>1 else ''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page()
        await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await pg.goto('file:///home/claude/menajer/index.html');await pg.evaluate("localStorage.clear()");await pg.reload()
        r=await pg.evaluate('''(OV)=>{const m=__mm;m.newGame(0,true);if(OV)eval(OV);const G=m.G;const D1=G.T.map((T,i)=>i).filter(i=>G.T[i].div==1);
          let cur=null;const P=[];
          window.__DEC=(M,E,o,kk)=>{const key=M.t+':'+E.s+':'+E.pid;if(!cur||cur.key!==key){cur={key,start:E.c&&E.c.pos=='K'?'GK':E.b,seq:[]};P.push(cur)}cur.seq.push([kk,E.b])};
          for(let k=0;k<60;k++){const M=m.newMatch(D1[k%18],D1[(k*7+3)%18]);cur=null;while(!M.done)m.step(M,null)}window.__DEC=null;
          const own=P.filter(p=>p.start=='0'||p.start=='1'||p.start=='GK'||p.start===0||p.start===1);const reach={2:0,3:0},end={};let shot=0;
          for(const p of own){const mx=Math.max(...p.seq.map(s=>s[1]));if(mx>=2)reach[2]++;if(mx>=3)reach[3]++;if(p.seq.some(s=>s[0]=='shot'))shot++;const L=p.seq[p.seq.length-1];const k=L[0]+'@'+L[1];end[k]=(end[k]||0)+1}
          const SR={};for(const p of P){p.seq.forEach((st,i)=>{const k=st[0]+'@'+st[1],o=SR[k]||(SR[k]=[0,0]);o[0]++;if(i<p.seq.length-1)o[1]++})}
          const hi=P.filter(p=>p.start==2||p.start=='2');const fn=(L)=>{let a=0,bx=0,sh=0,shA=0;for(const p of L){const mx=Math.max(...p.seq.map(s=>s[1]));const s=p.seq.some(x=>x[0]=='shot');if(mx>=2)a++;if(mx>=3)bx++;if(s)sh++}return{n:L.length,att:+(a/L.length).toFixed(3),box:+(bx/L.length).toFixed(3),shot:+(sh/L.length).toFixed(3)}};
          const n=own.length;return {ownF:fn(own),hiF:fn(hi),succ:Object.fromEntries(Object.entries(SR).filter(([k,v])=>v[0]>300&&!k.startsWith('shot')).sort((a,b)=>b[1][0]-a[1][0]).slice(0,16).map(([k,v])=>[k,[v[0],+(v[1]/v[0]).toFixed(2)]])),ownPoss:n,reachAttThird:+(reach[2]/n).toFixed(3),reachBox:+(reach[3]/n).toFixed(3),shot:+(shot/n).toFixed(3),avgLen:+(own.reduce((a,p)=>a+p.seq.length,0)/n).toFixed(2),
            lastAction:Object.fromEntries(Object.entries(end).sort((a,b)=>b[1]-a[1]).slice(0,12).map(([k,v])=>[k,+(100*v/n).toFixed(1)]))}}''',OV)
        print(json.dumps(r,ensure_ascii=False));await b.close()
asyncio.run(main())

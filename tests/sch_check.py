import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort())
        await pg.goto('file:///home/claude/menajer/index.html');await pg.evaluate("localStorage.clear()");await pg.reload()
        await pg.click('[data-a=team][data-x="0"]');await pg.click('#go');await pg.click('#go');await pg.wait_for_timeout(800)
        r=await pg.evaluate('''()=>{const m=__mm,G=m.G;const D1=G.T.map((T,i)=>i).filter(i=>G.T[i].div==1);const bad={};let n=0,steps=0,types={};const ex=[];
          const B=(k,x)=>{bad[k]=(bad[k]||0)+1;if(k!='noname'||ex.length<3)ex.push([k,x])};
          for(let k=0;k<80;k++){const Mx=m.newMatch(D1[k%18],D1[(k*7+3)%18]);Mx.say=(t,c,s)=>{Mx.ev.unshift({m:Mx.min,t,c,s})};const A=[];
            const SS=[];while(!Mx.done){m.step(Mx,Mx.say);for(const H of (Mx.hls||[])){if(H.out!='quiet')SS.push([H,m.schTest(Mx,H)])}}
            for(const [H,st0] of SS){if(H.out=='quiet')continue;n++;const st=st0;steps+=st.length;let prev=null;
              st.forEach((e,i)=>{types[e.ty]=(types[e.ty]||0)+1;for(const q of [e.a,e.b]){if(!q||!isFinite(q.x)||!isFinite(q.y))B('nan',e.ty);else if(q.x<-1||q.x>106||q.y<-1.5||q.y>69.5)B('out',[e.ty,q.x|0,q.y|0])}
                if(!e.txt)B('notxt',e.ty);if(['pass','drib','opp','cross','shot','win'].includes(e.ty)&&!e.n)B('noname',e.ty);
                if(prev&&prev.ty!='shot'&&!e.reb&&e.ty!='set'&&m.lvD(prev.b,e.a)>.01)B('jump',[prev.ty,e.ty,+m.lvD(prev.b,e.a).toFixed(1)]);
                if(['win','rec','foul','off'].includes(e.ty)&&m.lvD(e.a,e.b)>.01)B('marker',e.ty);prev=e});
              if(!st.length)B('empty',H.out);for(const e of st){if(e.ty=='shot'&&!e.reb){const gx=H.s==0?105:0,d=Math.hypot(e.a.x-gx,e.a.y-34);if(d>30&&!/fk|edge/.test(H.kd||''))B('farshot',[H.kd,H.out,+d.toFixed(0)]);if(d>38)B('veryfar',[H.kd,H.out,+d.toFixed(0)])}}
              {const hh={st};let P0=null;for(let p=-0.1;p<st.length+0.5;p+=0.005){const L=m.schLayout(hh,p);for(const[k,q]of Object.entries(L)){if(!isFinite(q.x)||!isFinite(q.y)||!(q.al>=0))B('lnan',k);const o=P0&&P0[k];if(o){const d=Math.hypot(q.x-o.x,q.y-o.y);if(d>3)B('teleport',[+d.toFixed(1),+p.toFixed(2),st.map(e=>e.ty).join('>')])}else if(q.al>0.35)B('popin',[+q.al.toFixed(2),+p.toFixed(2)])}if(P0)for(const k in P0)if(!L[k])B('vanish',k);P0=L}}if(H.out!='off'&&!st.some(e=>e.ty=='shot'))B('noshot',H.out)}}
          return{highlights:n,stepsAvg:+(steps/n).toFixed(2),types,bad,ex}}''')
        print(json.dumps(r,ensure_ascii=False));print('errs',errs[:3]);await b.close()
asyncio.run(main())

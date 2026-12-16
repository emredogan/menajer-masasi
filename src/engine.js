/* =====================================================================
   MAÇ MOTORU — bölge tabanlı olay simülasyonu
   ---------------------------------------------------------------------
   Saha, topa sahip takımın hücum yönüne göre 4 bant x 3 kulvar:
     bant 0: kendi üçte biri · 1: orta saha · 2: rakip yarı, ceza sahası önü · 3: ceza sahası
     kulvar 0: sol · 1: merkez · 2: sağ
   Her dakika ~60 sn oyun zamanıdır. Top bir oyuncudadır; oyuncu pas, top sürme, orta ya da
   şut seçer. Her aksiyon ilgili oyuncu özellikleriyle, bölgedeki sayısal dengeyle ve
   talimatlarla çözülür ve zaman harcar. Gol, şut, korner, faul, kart, penaltı, ofsayt, pas
   isabeti, topa sahip olma ve oyuncu notları bu aksiyonların sonucudur; ayrı sayaç yoktur.
   Skor durumuna göre otomatik davranış yoktur: değişiklik yalnızca menajer (AI ya da kullanıcı)
   talimat değiştirirse olur. Ayarlanabilir değerler EP içindedir.
   ===================================================================== */
const EP={
  sec:{pass:3.6,long:4.6,drib:3.4,cross:4.6,shot:9,foul:20,offside:16,goal:60,corner:26,fk:18,gkick:14,kick:8,throw:6},
  /* takım yerleşimi (bant, hücum yönünde sürekli değer) */
  band:{att:{D:.75,O:1.65,F:2.7},def:{D:.35,O:1.15,F:1.9},arrowFwd:.8,arrowBack:-.6,ment:[-.5,0,.35,.7],mentDef:[-.35,0,.15,.3],trap:.25,press:.3,counterStay:.35,anchor:-.7,sig:.55,sigPos:{D:.5,O:1,F:.55},lsig:.6,dq:33,cal0:.85,calK:.015},
  width:{att:[.78,1,1.22],def:[.8,.92,1]},
  /* aksiyon seçimi */
  pick:{shot3:.105,shot2c:.03,shot2w:.03,cross3:.22,cross2:.08,drib:.045,carry:.25,carryP:1.2,backP:[.3,.5,1.3],pass:1,shotRole:{K:0,D:.55,O:1.1,F:1.05},ment:[.75,1,1.15,1.3]},
  passMix:{back:.26,short:.46,prog:.3,long:.05,thru:.013},
  passStyle:[{},{back:1.25,short:1.3,prog:.9,long:.35,thru:.8},{back:.75,short:.85,prog:1.25,long:1.5,thru:1.25},{back:.7,short:.6,prog:.8,long:3.2,thru:1.2}],
  /* pas başarısı */
  pass:{sup:.022,boxK:.16,base:{back:.95,short:.91,prog:.8,long:.56,thru:.5},pas:.016,viz:.01,press:.02,cover:.04,recv:.008,int:.012,conf:.02,shortStyle:.025},
  /* ara pas: ofsayt ve hız yarışı */
  thru:{lineInv:1.5,offProg:.007,off:.15,offTrap:2.2,offPoz:.05,offViz:.03,beat:.2,pace:.035,viz:.012,space:.25},
  /* top sürme */
  drib:{base:.5,k:.03,press:.08,adv:.6,tack:[0,-.03,.04]},
  /* faul ve kart */
  foul:{box:.035,dribFail:.3,contest:.028,agr:.7,t:[1,.72,1.4],tkl:.03,yellow:.19,tYellow:[1,.75,1.35],counterStop:1.8,red:.003,dogso:.09,pen:1,inj:.012,injHard:1.6},
  /* orta ve kafa */
  cross:{base:.06,ort:.012,air:.02,claim:.012,corner:.14,keep:.25},
  corner:{head:.27,ort:.02,air:.02,second:.33},
  fk:{direct:.15,uza:.02},
  /* xG: durumsal temel değer (gösterilen beklenen gol) */
  xg:{box:.12,boxWide:.055,edge:.04,edgeWide:.02,thru:.28,head:.1,cornerHead:.085,fkDirect:.055,pen:.76,counter:1.35,beat:1.25,press:.3,pressCap:1.6,buildN:5,build:.6},
  /* şut sonucu: beceri, soğukkanlılık, kaleci */
  shot:{penSk:.015,penGk:.012,sk0:.43,skK:.05,sog:.02,cond:.15,gk0:1.35,gkK:.035,block0:.06,blockK:.16,blockMax:.4,blockEdge:.08,ot0:.4,otK:.02,otBox:.08,otHead:-.05,maxG:.92,post:.07,catch0:.55,catchK:.02,parryCorner:.3,blockCorner:.25},
  /* geçiş: top kazanıldığında rakibin dağınıklığı */
  trans:{base:4,k:.15,deep:.4,decay:.7,def:.6,fwd:2,shot:.2},
  /* kondisyon (dakika başı) */
  fat:{chase:.6,base:.36,press:.3,ment:[-.05,0,.08,.18],arrow:.15,act:.012,gk:.3,min:15},
  /* oyuncu verimi */
  eff:{phys:.4,conc:.7,other:.12,mor:.08,off:.9},
  /* sayısal üstünlük: sahadaki oyuncu farkı başına */
  num:{pass:.03,drib:.04,xg:.2},
  /* önde pres: rakibin kendi yarısındaki pas ve top sürme başarısını düşürür */
  press:{pass:.06,drib:.06},
  /* ev sahibi: seyirci desteği uygulamayı ve hakem kararlarını biraz etkiler */
  home:{pass:.065,drib:.065,shot:1.45,card:.85},
  /* not katkıları */
  rt:{pass:.002,prog:.009,key:.15,assist:.45,drib:.04,dribFail:-.03,lost:-.02,win:.02,block:.12,foul:-.05,shotOT:.06,miss:-.03,bigMiss:-.15,goal:.85,save:.08,saveXg:.6,conc:-.15,concGK:-.2}
};
/* ---- maç başına rastgele sayı akışı (seed ile tekrar üretilebilir) ---- */
let RM=null;
/* ---- oyuncu bağlamı: verimli özellikler ve sahadaki yerleşim ---- */
const PHYS=new Set(['hiz','dyn','guc']),CONC=new Set(['poz','mar','tkl']);
const nOut=C=>C.ps.filter(q=>q.pos!='K').length;
/* pres yoğunluğu: önde baskı yapan oyuncuların çalışkanlığı ve kondisyonu */
const presCal=D=>{const a=D.ps.filter(q=>q.pos=='F'||q.pos=='O');return a.length?a.reduce((x,q)=>x+q.a.cal/12*q.cond,0)/a.length:0};
function engCtx(M,s){
  const T=G.T[M.t[s]],I=S2I(M.m[s]),co=(M.cs&&M.cs[s])||coords(T.f),home=!M.neu&&s==0,E=EP.eff,B=EP.band,W=EP.width;
  let anc=-1,ad=-1;M.lu[s].forEach((id,i)=>{if(id!=null&&M.sl[s][i]=='O'&&co[i]&&co[i][1]>ad){ad=co[i][1];anc=i}});
  const ps=[];M.lu[s].forEach((id,i)=>{if(id==null)return;const p=G.P[id],pos=M.sl[s][i],c=co[i]||[50,50],cd=(p.cond??100)/100,mo=(p.mor??60)/100,off=p.pos==pos?1:E.off,a={};
    for(const k in p.a){const sens=PHYS.has(k)?E.phys:CONC.has(k)?E.conc:E.other;a[k]=p.a[k]*off*((1-sens)+sens*cd)*((1-E.mor/2)+E.mor*mo)}
    const arr=arK(M.ar&&M.ar[s]&&M.ar[s][i]),lane=c[0]/50,ab0=pos=='K'?0:B.att[pos]+B.ment[I.m]+(arr==1?B.arrowFwd:arr==-1?B.arrowBack:0)+(I.ta&&i==anc?B.anchor:0);
    const db0=pos=='K'?0:B.def[pos]+B.mentDef[I.m]+(I.of&&pos!='F'?B.trap:0)+(I.pr&&pos!='D'?B.press:0)+(I.ka&&pos=='F'?B.counterStay:0);
    ps.push({i,id,p,pos,a,cond:cd,ab:Math.max(.2,ab0),db:Math.max(.1,db0),la:1+(lane-1)*W.att[I.w??1],ld:1+(lane-1)*W.def[I.w??1],arr,act:0})});
  return{s,I,ps,home}}
/* bölgedeki varlık: hücumda kendi yerleşimi, savunmada rakip çerçevesine aynalanmış yerleşim */
const kern=(d,sg)=>Math.exp(-d*d/(2*sg*sg));
const bsig=q=>EP.band.sigPos[q.pos]||EP.band.sig;
function presA(C,b,l){let w=0;for(const q of C.ps)if(q.pos!='K')w+=kern(q.ab-b,bsig(q))*kern(q.la-l,EP.band.lsig);return w}
function presD(C,b,l,tr){let w=0;const f=1-EP.trans.def*tr;for(const q of C.ps)if(q.pos!='K')w+=kern((3.2-q.db)-b,EP.band.sig)*kern((2-q.ld)-l,EP.band.lsig)*(q.pos=='D'?1:f*(EP.band.cal0+EP.band.calK*q.a.cal))*(q.a.poz+q.a.mar+q.a.tkl)/EP.band.dq*(C.I.pr&&b<=1.5&&q.pos!='D'?q.a.cal/12:1);return w}
function wsel(arr,wf){let t=0;const w=arr.map(x=>{const v=Math.max(0,wf(x));t+=v;return v});if(t<=0)return arr[0];let r=R()*t;for(let i=0;i<arr.length;i++){r-=w[i];if(r<=0)return arr[i]}return arr[arr.length-1]}
const near=(C,b,l,f,atk)=>{const a=C.ps.filter(q=>q.pos!='K');return a.length?wsel(a,q=>(atk?kern(q.ab-b,bsig(q))*kern(q.la-l,EP.band.lsig):kern((3.2-q.db)-b,EP.band.sig)*kern((2-q.ld)-l,EP.band.lsig))*f(q)):C.ps[0]};
const mirB=b=>b==3?0:b==2?(R()<.55?0:1):b==1?(R()<.5?1:2):2;
/* ---- maç durumu ---- */
function engInit(M){
  if(M._e)return;M._e={s:0,b:1,l:1,c:null,tr:0,beat:0,t:0,ch:[],ctx:[null,null],last:null};
  Object.assign(M,{ps:M.ps||[0,0],pk:M.pk||[0,0],tp:M.tp||[0,0],dr:[0,0],dw:[0,0],tw:[0,0],cr:[0,0],ft:[0,0],bx:[0,0],hr:[0,0],ck:M.ck||[[0,0,0,0],[0,0,0,0]],_log:[]});
  M.co=M.co||[0,0];M.fl=M.fl||[0,0];M.os=M.os||[0,0];
}
const ctxOf=(M,s)=>M._e.ctx[s];
function carrierAt(M,s,b,l,role){const C=ctxOf(M,s);const c=role?C.ps.find(q=>q.pos==role):null;return c||near(C,b,l,q=>1,true)}
function setPoss(M,s,b,l,c,tr){const E=M._e;if(E.s!=s){E.ch=[];E.np=0}E.s=s;E.b=b;E.l=l;E.c=c||carrierAt(M,s,b,l);E.tr=tr||0;E.beat=0;E.thru=0}
const engLog=(M,o)=>{if(M.say)M._log.push(o)};
/* ---- pas ---- */
function passType(M,C,b,l,P){const I=C.I,mx=EP.passMix,st=EP.passStyle[I.p]||{},c=M._e.c,tr=M._e.tr;
  const w={back:b>0?mx.back*[1.2,1,.8,.6][I.m]:0,short:mx.short,prog:b<3?mx.prog*c.a.viz/10*[.85,1,1.15,1.3][I.m]:0,long:b<=1?mx.long:0,thru:b>=1&&b<3?mx.thru*c.a.viz/10:0};
  for(const k in w)w[k]*=(st[k]??1);if(tr>0){w.prog*=1+EP.trans.fwd*tr;w.thru*=1+EP.trans.fwd*tr;w.long*=1+tr;w.back*=1-tr*.6}
  if(I.ka&&tr>0){w.thru*=1.5;w.prog*=1.3}
  {const D=ctxOf(M,1-C.s),ld=D.ps.filter(q=>q.pos=='D'),lh=ld.length?ld.reduce((x,q)=>x+q.db,0)/ld.length:.35;w.thru*=1+EP.thru.lineInv*Math.max(0,lh-.35)}
  if(b>=2){const B=EP.pick.backP;w.back*=clamp(B[0]+B[1]*P,B[0],B[2])}
  if(P>1.6){w.back*=1.3;w.short*=1.1}
  let t=0;for(const k in w)t+=w[k];let r=R()*t;for(const k in w){r-=w[k];if(r<=0)return k}return'short'}
function doPass(M,say){
  const E=M._e,s=E.s,o=1-s,C=ctxOf(M,s),D=ctxOf(M,o),c=E.c,b=E.b,l=E.l,P=presD(D,b,l,E.tr),ty=passType(M,C,b,l,P),Q=EP.pass;
  let tb=b,tl=l;if(ty=='back'){tb=Math.max(0,b-1);tl=l==1?l:R()<.5?1:l}else if(ty=='short'){tb=R()<.35?Math.min(3,b+1):b;tl=Math.max(0,Math.min(2,l+(R()<.5?-1:1)*(R()<.6?1:0)))}
  else if(ty=='prog'){tb=Math.min(3,b+1);tl=R()<.6?l:1}else if(ty=='long'){tb=Math.min(2,b+2);tl=Math.floor(R()*3)}else if(ty=='thru'){tb=3;tl=1}
  const mates=C.ps.filter(q=>q!==c&&(q.pos!='K'||(ty=='back'&&b<=1)));if(!mates.length){turnover(M,b,l,null,say);return}
  const rcv=wsel(mates,q=>(q.pos=='K'?.4:kern(q.ab-tb,bsig(q))*kern(q.la-tl,EP.band.lsig))*(1+.02*q.a.tek));
  M.ps[s]++;E.t+=ty=='long'?EP.sec.long:EP.sec.pass;
  if(ty=='thru'){/* ara pas: ofsayt kontrolü, sonra koşucu ile savunma hattının hız yarışı */
    const T=EP.thru,lineDef=D.ps.filter(q=>q.pos=='D'),lh=lineDef.length?lineDef.reduce((x,q)=>x+q.db,0)/lineDef.length:.35,dsp=lineDef.length?lineDef.reduce((x,q)=>x+q.a.hiz,0)/lineDef.length:10;
    const pOff=T.off*(D.I.of?T.offTrap:1)*(1+(12-rcv.a.poz)*T.offPoz)*(1+(10-c.a.viz)*T.offViz);
    if(R()<pOff){M.os[s]++;offsideEv(M,s,rcv,say);return}
    const ps=clamp(T.beat+T.pace*(rcv.a.hiz-dsp)+T.viz*(c.a.viz-10)+T.space*(lh-.35)+(C.home?EP.home.pass:0),.08,.8);
    E.ch.push({t:'thru',a:c.i,r:rcv.i,b:3,l:1});
    if(R()<ps){M.pk[s]++;M.rt[c.p.id]+=EP.rt.prog;E.c=rcv;E.b=3;E.l=1;E.thru=1;M.bx[s]++;rcv.act++;return}
    const w=wsel(lineDef.length?lineDef:D.ps,q=>q.a.hiz+q.a.poz);M.rt[w.p.id]+=EP.rt.win;M.tw[o]++;turnover(M,3,1,w,say);return}
  if((ty=='prog'||ty=='long')&&tb>=2&&rcv.pos!='D'){/* ileri koşuya atılan pas: koşucu erken çıkarsa ofsayt */const T=EP.thru;if(R()<T.offProg*(D.I.of?T.offTrap:1)*(1+(12-rcv.a.poz)*T.offPoz)*(tb==3?1.6:1)){M.os[s]++;offsideEv(M,s,rcv,say);return}}
  const di=near(D,tb,tl,q=>1,false);let p=Q.base[ty]+Q.pas*(c.a.pas-10)-Q.int*((di.a.tkl+di.a.poz)/2-10)+(ty=='prog'||ty=='long'?Q.viz*(c.a.viz-10):0)-Q.press*P*(D.I.pr&&b<=1?1.25:1)-(tb==3?Q.boxK:Q.cover)*presD(D,tb,tl,E.tr)+Q.sup*presA(C,tb,tl)*(tb>=2?2:1)-(D.I.pr&&b<=1?EP.press.pass*presCal(D):0)+Q.recv*(rcv.a.tek-10)+(C.home?EP.home.pass:0)+Q.conf*((c.p.mor??60)-60)/40;
  if(ty=='long'){const dd=near(D,tb,tl,q=>1,false),air=(rcv.a.kaf+rcv.a.guc)/2-(dd.a.kaf+dd.a.guc)/2;p+=.02*air}
  if(C.I.p==1&&(ty=='short'||ty=='back'))p+=Q.shortStyle;p+=EP.num.pass*(nOut(C)-nOut(D));p=clamp(p,.15,.98);
  if(R()<p){M.pk[s]++;E.np=(E.np||0)+1;M.rt[c.p.id]+=ty=='prog'||ty=='long'?EP.rt.prog:EP.rt.pass;E.ch.push({t:ty,a:c.i,r:rcv.i,b:tb,l:tl});
    if(tb>=2&&b<2)M.ft[s]++;if(tb==3&&b<3)M.bx[s]++;E.c=rcv;E.b=tb;E.l=tl;E.thru=0;rcv.act++;E.tr*=EP.trans.decay;
    /* baskı altında top alma: ikili mücadele, faul olabilir */
    if(presD(D,tb,tl,E.tr)>1.2&&R()<EP.foul.contest*presD(D,tb,tl,E.tr)*(tb==3?EP.foul.box:1)){const f=near(D,tb,tl,q=>q.a.agr,false);foulEv(M,o,f,tb,tl,say,false)}
    return}
  M.rt[c.p.id]+=EP.rt.lost;const w=R()<.6?di:near(D,tb,tl,q=>(q.a.poz+q.a.tkl+q.a.mar)/3,false);M.rt[w.p.id]+=EP.rt.win;M.tw[o]++;turnover(M,tb,tl,w,say)}
/* top kaybı: kazanan takım için geçiş fırsatı = kaybeden takımın ne kadar ileride olduğu */
function turnover(M,b,l,w,say){const E=M._e,s=E.s,o=1-s,C=ctxOf(M,s),nb=mirB(b),nl=2-l;
  let dis=0;for(const q of C.ps)if(q.pos!='K')dis+=Math.max(0,q.ab-q.db)*(1.3-.025*q.a.cal);const tr=clamp((dis-EP.trans.base)*EP.trans.k,0,1)*(b>=2?1:EP.trans.deep);
  if(nb>=2)M.hr[o]++;/* rakip yarıda top kazanma (pres) */
  setPoss(M,o,nb,nl,w||null,tr);E.t+=1;if(E.c)E.ch.push({t:'win',a:E.c.i,b:nb,l:nl});
  engLog(M,{m:M.min,s:o,e:'win',p:w?w.id:null,b:nb,l:nl,tr:+tr.toFixed(2)})}
/* ---- top sürme ---- */
function doDrib(M,say){const E=M._e,s=E.s,o=1-s,D=ctxOf(M,o),c=E.c,b=E.b,l=E.l,P=presD(D,b,l,E.tr),d=near(D,b,l,q=>(q.a.tkl+q.a.poz)/2,false),X=EP.drib;
  M.dr[s]++;E.t+=EP.sec.drib;c.act++;d.act++;
  const p=clamp(X.base+X.k*((.5*c.a.tek+.35*c.a.hiz+.15*c.a.guc)-(.42*d.a.tkl+.28*d.a.poz+.15*d.a.hiz+.1*d.a.guc+.05*d.a.agr))-X.press*Math.max(0,P-1)-(D.I.pr&&b<=1?EP.press.drib*presCal(D):0)-EP.drib.tack[D.I.t]+EP.num.drib*(nOut(ctxOf(M,s))-nOut(D))+(ctxOf(M,s).home?EP.home.drib:0)+.03*((c.p.mor??60)-60)/40,.12,.85);
  if(R()<p){M.dw[s]++;M.rt[c.p.id]+=EP.rt.drib;E.beat=1;if(R()<X.adv&&b<3){if(b==2){M.bx[s]++;if(say&&Math.random()<.35)say(tx('dr',{n:c.p.n}),'',s)}if(b==1)M.ft[s]++;E.b=b+1}else if(l!=1)E.l=1;E.ch.push({t:'drib',a:c.i,b:E.b,l:E.l});return}
  M.rt[c.p.id]+=EP.rt.dribFail;
  /* başarısız top sürme: müdahale; sert ya da geç kalan müdahale faul olur */
  const F=EP.foul,I=D.I,pf=F.dribFail*Math.pow(d.a.agr/10,F.agr)*F.t[I.t]*(1.3-F.tkl*d.a.tkl)*(b==3?F.box:1);
  if(R()<pf){foulEv(M,o,d,b,l,say,E.tr>.3||E.thru);return}
  M.rt[d.p.id]+=EP.rt.win;M.tw[o]++;turnover(M,b,l,d,say)}
/* ---- faul: serbest vuruş, penaltı, kart, sakatlık ---- */
function foulEv(M,fs,f,b,l,say,stop){const E=M._e,s=1-fs,F=EP.foul,I=S2I(M.m[fs]);M.fl[fs]++;M.rt[f.p.id]+=EP.rt.foul;E.t+=EP.sec.foul;f.act++;
  const victim=E.c,sev=Math.pow(f.a.agr/10,F.agr)*F.tYellow[I.t];
  if(R()<F.inj*(I.t==2?F.injHard:1)&&victim){injure(M,s,say,victim.id);ctxRefresh(M)}
  let red=false;if(b==3&&E.thru&&R()<F.dogso)red=true;else if(R()<F.red*sev)red=true;
  if(red||R()<F.yellow*sev*(stop?F.counterStop:1)*(ctxOf(M,fs).home?EP.home.card:1))card(M,fs,red,say,f.p.id);
  ctxRefresh(M);if(E.s!=s)return;
  if(b==3){penalty(M,say);return}
  if(say&&b>=2&&l==1)say(tx('fk',{t:G.T[M.t[s]].n}),'',s);
  setPiece(M,b,l,say)}
function setPiece(M,b,l,say){const E=M._e,s=E.s,C=ctxOf(M,s);E.tr=0;E.beat=0;
  if(b>=2&&l==1&&R()<EP.fk.direct+EP.fk.uza*(Math.max(...C.ps.map(q=>q.a.uza))-12)){const t=C.ps.filter(q=>q.pos!='K').sort((x,y)=>y.a.uza-x.a.uza)[0];E.c=t;E.ch=[{t:'fk',a:t.i,b,l}];shoot(M,say,'fk');return}
  if(b>=2){E.c=C.ps.filter(q=>q.pos!='K').sort((x,y)=>y.a.ort-x.a.ort)[0];E.ch=[{t:'fk',a:E.c.i,b,l}];doCross(M,say,true);return}
  E.c=near(C,b,l,q=>1,true)}
function penalty(M,say){const E=M._e;E.b=3;E.l=1;const s=E.s,C=ctxOf(M,s),t=C.ps.filter(q=>q.pos!='K').sort((x,y)=>(y.a.sog+y.a.fin)-(x.a.sog+x.a.fin))[0];
  E.c=t;E.ch.push({t:'pen',a:t.i,b:3,l:1});if(say){const D=ctxOf(M,1-s),fd=D.ps.filter(q=>q.pos=='D');say(`Penaltı! ${fd.length?G.P[fd[Math.floor(Math.random()*fd.length)].id].n+' '+ek(t.p.n,'i')+' ceza sahasında düşürdü':t.p.n+' ceza sahasında yerde kaldı'}. Topun başında ${t.p.n}.`,'',s);E.pre=M.ev[0].m+"' "+M.ev[0].t}
  shoot(M,say,'pen')}
/* ---- orta ---- */
function doCross(M,say,fk){const E=M._e,s=E.s,o=1-s,C=ctxOf(M,s),D=ctxOf(M,o),c=E.c,X=EP.cross;M.cr[s]++;E.t+=EP.sec.cross;c.act++;
  const tg=near(C,3,1,q=>(q.a.kaf+q.a.guc)/2*(q===c?0:1),true),dd=near(D,3,1,q=>(q.a.kaf+q.a.guc)/2,false),gk=D.ps.find(q=>q.pos=='K');
  const p=clamp(X.base+X.ort*(c.a.ort-10)+X.air*((tg.a.kaf+tg.a.guc)/2-(dd.a.kaf+dd.a.guc)/2)-X.claim*(gk?gk.a.cik-10:0),.08,.65);
  E.ch.push({t:'cross',a:c.i,r:tg.i,b:3,l:1});
  if(R()<p){E.c=tg;E.b=3;E.l=1;M.rt[c.p.id]+=EP.rt.prog;tg.act++;shoot(M,say,fk?'cornerHead':'head');return}
  M.rt[dd.p.id]+=EP.rt.win;
  if(R()<X.corner){corner(M,say);return}
  if(R()<X.keep){E.b=2;E.c=near(C,2,1,q=>1,true);return}
  turnover(M,3,1,dd,say)}
function corner(M,say){const E=M._e,s=E.s,C=ctxOf(M,s),D=ctxOf(M,1-s),K=EP.corner;M.co[s]++;E.t+=EP.sec.corner;if(say&&Math.random()<.5)say(tx('co',{t:G.T[M.t[s]].n}),'',s);
  const tk=C.ps.filter(q=>q.pos!='K').sort((x,y)=>y.a.ort-x.a.ort)[0],att=C.ps.filter(q=>q.pos!='K'&&q!==tk).sort((x,y)=>(y.a.kaf+y.a.guc)-(x.a.kaf+x.a.guc)).slice(0,5),def=D.ps.filter(q=>q.pos!='K').sort((x,y)=>(y.a.kaf+y.a.guc)-(x.a.kaf+x.a.guc)).slice(0,4);
  const air=(att.reduce((x,q)=>x+q.a.kaf+q.a.guc,0)-def.reduce((x,q)=>x+q.a.kaf+q.a.guc,0))/Math.max(1,2*att.length);
  E.ch=[{t:'corner',a:tk.i,b:3,l:R()<.5?0:2}];E.tr=0;
  if(R()<K.head+K.ort*(tk.a.ort-10)+K.air*air){const h=wsel(att,q=>(q.a.kaf+q.a.guc)**2*(q.pos=='D'?1.6:1));E.ch.push({t:'cross',a:tk.i,r:h.i,b:3,l:1});E.c=h;E.b=3;E.l=1;shoot(M,say,'cornerHead',tk);return}
  if(R()<K.second){E.b=2;E.l=1;E.c=near(C,2,1,q=>1,true);return}
  turnover(M,3,1,near(D,3,1,q=>q.a.kaf,false),say)}
/* ---- ofsayt ---- */
function offsideEv(M,s,rcv,say){const E=M._e;E.t+=EP.sec.offside;M.rt[rcv.p.id]-=.03;
  if(say){say(tx('os',{n:rcv.p.n,t:G.T[M.t[s]].n,o:G.T[M.t[1-s]].n})+'.','',s);hlPush(M,s,{k:0,out:'off',sh:rcv.id})}
  engLog(M,{m:M.min,s,e:'offside',p:rcv.id});turnover(M,3,1,null,say)}
/* ---- şut ve xG ---- */
function shoot(M,say,kind,assist){
  const E=M._e,s=E.s,o=1-s,C=ctxOf(M,s),D=ctxOf(M,o),c=E.c,b=E.b,l=E.l,X=EP.xg,S=EP.shot,gk=D.ps.find(q=>q.pos=='K');
  kind=kind||(E.thru?'thru':b==3?'box':'edge');E.sk=kind;
  const head=kind=='head'||kind=='cornerHead',P=(kind=='pen'||kind=='thru')?0:presD(D,b,l,E.tr);
  let xg=kind=='pen'?X.pen:kind=='thru'?X.thru:kind=='head'?X.head:kind=='cornerHead'?X.cornerHead:kind=='fk'?X.fkDirect:b==3?(l==1?X.box:X.boxWide):(l==1?X.edge:X.edgeWide);
  const counter=E.tr>EP.trans.shot&&kind!='pen'&&kind!='fk'&&kind!='cornerHead';if(counter)xg*=X.counter;if(E.beat&&!head)xg*=X.beat;
  xg*=1+EP.num.xg*(nOut(C)-nOut(D));if(P>0)xg*=1-X.press*Math.min(1,P/X.pressCap)*((E.np||0)>=X.buildN?X.build:1);xg=Math.min(.85,xg);
  const k=head?3:kind=='edge'||kind=='fk'?2:counter?1:0;
  const sk=head?.8*c.a.kaf+.2*c.a.guc:k==2?c.a.uza:kind=='pen'?.5*c.a.fin+.5*c.a.sog:c.a.fin;
  const kal=gk?(kind=='thru'||counter?(gk.a.kal+gk.a.cik)/2:gk.a.kal)*(gk.p.pos=='K'?1:.4):3;
  let pg=kind=='pen'?clamp(xg+S.penSk*(sk-13)-S.penGk*(kal-12),.6,.9):xg*(S.sk0+S.skK*sk)*(1+S.sog*(c.a.sog-10)*Math.min(1,P+(kind=='pen'?1:0)))*((1-S.cond)+S.cond*c.cond)*(S.gk0-S.gkK*kal)*(C.home&&kind!='pen'?EP.home.shot:1);pg=clamp(pg,.003,.95);
  M.sh[s]++;M.xg[s]+=xg;M.ck[s][k]++;const KN=M.kn||(M.kn={});(KN[kind]=KN[kind]||[0,0,0])[0]++;KN[kind][1]+=xg;E.t+=EP.sec.shot;c.act++;
  const as=assist||(()=>{const ch=E.ch,last=ch[ch.length-1];return last&&last.r===c.i&&last.a!==c.i?C.ps.find(q=>q.i===last.a):null})();
  if(as&&as!==c)M.rt[as.p.id]+=EP.rt.key;
  /* blok, isabet ve gol olasılıkları; toplam gol olasılığı pg'ye eşit */
  const pb=(kind=='pen'||kind=='thru'||head)?0:clamp(S.block0+S.blockK*Math.min(P,2)+(b==2?S.blockEdge:0),.03,S.blockMax);
  let ot=clamp(S.ot0+S.otK*(sk-10)+(b==3?S.otBox:0)+(head?S.otHead:0)+(kind=='pen'?.35:0),.2,.95),gg=pg/((1-pb)*ot);if(gg>S.maxG){ot=Math.min(.98,pg/((1-pb)*S.maxG));gg=Math.min(S.maxG,pg/((1-pb)*ot))}
  const r=R();let out;
  if(r<pb)out='block';else if(r<pb+(1-pb)*ot)out=R()<gg?'goal':'save';else out=R()<S.post?'post':'miss';
  if(out=='goal'&&kind=='thru'&&R()<.04)out='nogoal';
  const v={n:c.p.n,k:gk?gk.p.n:'kaleci',t:G.T[M.t[s]].n,o:G.T[M.t[o]].n};
  engLog(M,{m:M.min,s,e:'shot',p:c.id,kind,b,l,xg:+xg.toFixed(3),pg:+pg.toFixed(3),out});
  if(out=='goal'){M.kn[kind][2]++;M.g[s]++;M.ot[s]++;c.p.gls++;M.rt[c.p.id]+=EP.rt.goal;let A=null;
    if(as&&as!==c&&kind!='pen'&&kind!='fk'){A=as.p;A.ast++;M.rt[A.id]+=EP.rt.assist;(M.asl=M.asl||[]).push(A.id)}
    M.scorers.push([s,c.p.n,M.min,c.id]);M.ke&&M.ke.push([s,'g',c.p.n,M.min]);D.ps.forEach(q=>{if(q.pos=='K')M.rt[q.id]+=EP.rt.concGK*(1-xg);else if(q.pos=='D')M.rt[q.id]+=EP.rt.conc});
    if(say){v.a=A?A.n:'';const d=M.g[s]-M.g[o],hat=M.scorers.filter(q=>q[0]==s&&q[1]==c.p.n).length;
      const ctx=hat==3?'HAT-TRICK! ':d==0?'Eşitlik golü! ':d==1&&M.min>=85?'Son dakikalarda öne geçiren gol! ':d==1?'':d>=3?'Fark açılıyor! ':'';
      const body=kind=='pen'?cpick([`${c.p.n} penaltıyı köşeye yerleştirdi`,`${c.p.n} kaleciyi ters köşeye yatırdı`,`${c.p.n} penaltıyı ortadan vurdu, top ağlarda`]):kind=='fk'?cpick([`${c.p.n} serbest vuruşu barajın üstünden ağlara gönderdi`,`${c.p.n} serbest vuruştan muhteşem bir gol attı`]):tx(A&&TX['g'+k+'a']?'g'+k+'a':'g'+k,v);
      say(`${ctx}GOL! ${body[0].toLocaleUpperCase('tr')+body.slice(1)}. ${sc(M)}`,'goal',s);hlPush(M,s,{k,out:'goal',sh:c.id,as:A?A.id:null,pen:kind=='pen'})}
    E.t+=EP.sec.goal;setPoss(M,o,1,1,carrierAt(M,o,1,1,'F'),0);return}
  if(out=='nogoal'){M.os[s]++;if(say){say(cpick([`GOL İPTAL! ${c.p.n} topu ağlara gönderdi ama yan hakem ofsayt bayrağını kaldırdı`,`${c.p.n} sevinçle koştu ama gol ofsayt gerekçesiyle sayılmadı`])+'. '+sc(M),'',s);hlPush(M,s,{k,out:'nogoal',sh:c.id})}
    setPoss(M,o,0,1,gk||null,0);return}
  if(out=='save'){M.ot[s]++;M.rt[c.p.id]+=EP.rt.shotOT;if(gk)M.rt[gk.id]+=EP.rt.save+EP.rt.saveXg*xg}
  else if(out=='block'){const bl=near(D,b,l,q=>(q.a.poz+q.a.mar)/2,false);M.rt[bl.p.id]+=EP.rt.block}
  else M.rt[c.p.id]+=xg>.25?EP.rt.bigMiss:EP.rt.miss;
  if(say){if(kind=='pen')say(out=='save'?`${v.k} penaltıda doğru köşeye uzandı ve kurtardı!`:`${c.p.n} penaltıda topu dışarı attı!`,'',s);
    else if(head)say(tx(out=='save'?'svh':'msh',v),'',s);
    else if(k==2)say(out=='save'?tx('svl',v):out=='block'?tx('bl',v):tx('msl',v),'',s);
    else say(out=='save'?tx(k==1?'svc':'sv',v):out=='post'?tx('po',v):out=='block'?tx('bl',v):(k==1?G.T[M.t[s]].n+' kontra atağa çıktı. ':'')+tx('ms',v)+'.','',s);
    hlPush(M,s,{k,out,sh:c.id,as:as&&as!==c?as.id:null,pen:kind=='pen'})}
  /* şut sonrası top */
  if(out=='save'){if(R()<S.catch0+S.catchK*(gk?gk.a.kal-10:0)){setPoss(M,o,0,1,gk,0);return}if(R()<S.parryCorner){corner(M,say);return}E.c=near(C,b,l,q=>1,true);E.beat=0;return}
  if(out=='block'){if(R()<S.blockCorner){corner(M,say);return}if(R()<.45){E.c=near(C,Math.max(2,b-1),l,q=>1,true);E.b=Math.max(2,b-1);E.beat=0;return}turnover(M,b,l,null,say);return}
  E.t+=EP.sec.gkick;setPoss(M,o,0,1,gk||null,0)}
/* canlı ekran için pozisyon zinciri */
function hlPush(M,s,o){if(!M.hls)return;const E=M._e,H={m:M.min,s,k:o.k,pen:o.pen?1:0,sh:o.sh,as:o.as??null,out:o.out,kd:o.out=='off'?null:E.sk,ch:E.ch.slice(-6).map(x=>({...x})),t:M.ev[0]?M.ev[0].m+"' "+M.ev[0].t:''};if(E.pre){H.pre=E.pre;E.pre=null}M.hls.push(H)}
/* ---- karar: pas, top sürme, orta, şut ---- */
function engAct(M,say){
  const E=M._e,s=E.s,C=ctxOf(M,s),D=ctxOf(M,1-s);if(!E.c||!C.ps.includes(E.c))E.c=carrierAt(M,s,E.b,E.l);
  const c=E.c,b=E.b,l=E.l,K=EP.pick,I=C.I;
  if(c.pos=='K'){/* kaleci: kısa oyun kurma ya da uzun degaj */E.b=0;const P=presD(D,0,1,0);if(I.p==3||P>1.4&&R()<.6){doPassForce(M,say);return}doPass(M,say);return}
  if(E.thru){shoot(M,say,'thru');E.thru=0;return}
  const P=presD(D,b,l,E.tr);
  const ws=b==3?K.shot3:b==2?(l==1?K.shot2c*c.a.uza/10:K.shot2w):0;
  const w={shot:ws*K.shotRole[c.pos]*K.ment[I.m]*(1-.25*Math.min(P,2)/2)*(b==3?1+.02*(c.a.fin-10):1),
    cross:l!=1&&b>=2?(b==3?K.cross3:K.cross2)*c.a.ort/10*presA(C,3,1)*[.8,1,1.3][I.w??1]*(I.p==3?1.2:1):0,
    drib:K.drib*(c.a.tek+c.a.hiz)/20*(P<1?1.3:.7)*(l!=1?1.2:1)*(b>=2?1.2:1)*(1+.15*((c.p.mor??60)-60)/40),
    carry:b<3||l!=1?K.carry*(c.a.hiz+c.a.tek)/20*Math.max(0,1-P/K.carryP)*(c.pos=='D'?.6:1):0,
    pass:K.pass};
  let t=0;for(const k in w)t+=w[k];let r=R()*t,ch='pass';for(const k in w){r-=w[k];if(r<=0){ch=k;break}}
  if(ch=='carry'){doCarry(M);return}if(ch=='shot')shoot(M,say);else if(ch=='cross')doCross(M,say);else if(ch=='drib')doDrib(M,say);else doPass(M,say)}
function doCarry(M){/* boş alanda topla ilerleme: rakip yokken ileri sürer, ceza sahası çizgisinde içeri kat eder */
  const E=M._e,c=E.c;if(E.b<3)E.b++;else E.l=1;E.t+=EP.sec.drib;c.act++;E.ch.push({t:'drib',a:c.i,r:c.i,b:E.b,l:E.l})}
function doPassForce(M,say){/* kaleci degajı: uzun top, hava topu mücadelesi */
  const E=M._e,s=E.s,o=1-s,C=ctxOf(M,s),D=ctxOf(M,o);E.b=0;const tb=1+(R()<.5?1:0),tl=Math.floor(R()*3),rcv=near(C,tb,tl,q=>(q.a.kaf+q.a.guc)/2,true),dd=near(D,tb,tl,q=>(q.a.kaf+q.a.guc)/2,false);
  M.ps[s]++;E.t+=EP.sec.long;const p=clamp(.5+.03*((rcv.a.kaf+rcv.a.guc)/2-(dd.a.kaf+dd.a.guc)/2),.2,.8);
  if(R()<p){M.pk[s]++;E.c=rcv;E.b=tb;E.l=tl;E.ch.push({t:'long',a:0,r:rcv.i,b:tb,l:tl});if(tb>=2)M.ft[s]++;return}
  M.rt[dd.p.id]+=EP.rt.win;turnover(M,tb,tl,dd,say)}
function ctxRefresh(M){M._e.ctx=[engCtx(M,0),engCtx(M,1)];const E=M._e;if(E.c){const n=E.ctx[E.s].ps.find(q=>q.id==E.c.id);E.c=n||null}}
/* ---- dakika ---- */
function step(M,say){
  const prev=RM;if(M.rs==null)M.rs=M.seed=(R()*4294967296)>>>0;RM=M;
  try{stepIn(M,say)}finally{RM=prev}}
function stepIn(M,say){
  engInit(M);M.min++;if(say)M.hls=[];M.say=say||M.say;const E=M._e;
  ctxRefresh(M);if(M.min==1||M.min==46)setPoss(M,M.min==1?0:1,1,1,carrierAt(M,M.min==1?0:1,1,1,'F'),0);
  const t0=[...M.tp];let guard=0;E.t-=60;
  while(E.t<0&&guard++<60){const s=E.s,t1=E.t;engAct(M,say);M.tp[s]+=Math.max(0,E.t-t1)}
  const tt=(M.tp[0]-t0[0])+(M.tp[1]-t0[1]),sh0=tt>0?(M.tp[0]-t0[0])/tt:.5;M.pc+=sh0;if(M.ph)M.ph.push(Math.round(sh0*100)/100);
  /* kondisyon: temel + pres + mentalite + ileri koşu + aksiyon yoğunluğu */
  const Fa=EP.fat;for(let s=0;s<2;s++){const C=ctxOf(M,s),I=C.I,chase=Fa.chase*Math.max(0,(s==0?1-sh0:sh0)-.5);for(const q of C.ps){const p=q.p,k=(1+(I.pr&&q.pos!='D'?Fa.press:0)+Fa.ment[I.m]+(q.arr==1?Fa.arrow:0)+Fa.act*q.act+chase)*(q.pos=='K'?Fa.gk:1);
    p.cond=Math.max(Fa.min,p.cond-Fa.base*(1.25-p.a.dyn/40)*k)}}
  /* temas dışı sakatlık (nadir) */
  for(let s=0;s<2;s++)if(R()<.0006)injure(M,s,say);
  if(say&&Math.random()<.06){const s=sh0>=.5?0:1,pl=M.lu[s].filter((id,i)=>id!=null&&i>0);say(tx('fill',{t:G.T[M.t[s]].n,o:G.T[M.t[1-s]].n,p:pl.length?G.P[cpick(pl)].n:G.T[M.t[s]].n}),'',s)}
  for(let s=0;s<2;s++)if(M.ai[s])aiAdj(M,s,say);
  if(M.min==45){M.ht=[...M.g];say&&say('İlk yarı sona erdi. '+sc(M),'ht')}
  if(M.min>=90){finish(M);say&&say('Maç sona erdi. '+sc(M),'end');say&&M.motm!=null&&say('Maçın oyuncusu: '+motmTxt(M),'motm')}
}
/* ---- maç özeti: neden kazanıldı / kaybedildi ---- */
function explain(M,s){const o=1-s,f=x=>+x.toFixed(2),pa=k=>M.ps[k]?Math.round(100*M.pk[k]/M.ps[k]):0;
  return{xg:[f(M.xg[s]),f(M.xg[o])],goals:[M.g[s],M.g[o]],shots:[M.sh[s],M.sh[o]],passAcc:[pa(s),pa(o)],finalThird:[M.ft[s],M.ft[o]],boxEntries:[M.bx[s],M.bx[o]],dribbles:[M.dw[s]+'/'+M.dr[s],M.dw[o]+'/'+M.dr[o]],
    highRegains:[M.hr[s],M.hr[o]],tackles:[M.tw[s],M.tw[o]],crosses:[M.cr[s],M.cr[o]],kinds:[M.ck[s],M.ck[o]],finishing:[f(M.g[s]-M.xg[s]),f(M.g[o]-M.xg[o])]}}
/* ---- AI taktik seçimi: kadronun ve rakibin güçlü/zayıf yönlerine göre kurallar ---- */
function bestIns(ids,sl,home,O,mode,noise,ar,start){
  const L=lines(ids,sl,I0(),home,ar),i={...I0()},r=(L.Att+L.Mid+L.Def)/Math.max(1,O.Att+O.Mid+O.Def)*(home?1.04:1);
  i.m=mode=='chase'?(r<.9?3:2):mode=='hold'?0:mode=='keep'?Math.min(1,r>1.12?1:r<.86?0:1):r>1.12?2:r<.86?0:1;
  i.p=L.pas>=13&&L.Mid>=O.Mid*.95?1:L.hA-O.hD>=1.5?2:L.hav-O.havD>=2&&L.pas<11?3:0;
  i.pr=mode!='hold'&&mode!='keep'&&L.cal>=12&&L.dy>=12&&O.pas<12.5?1:0;
  i.of=L.hD>=O.hA+1&&mode!='chase'?1:0;
  i.ka=(r<.97||mode=='hold')&&L.hA>=11.5?1:0;
  i.ta=i.m==0||mode=='keep'?1:0;
  i.t=O.pas>=13.5&&L.agr<13?2:0;
  i.w=L.ort>=12.5&&i.m>=1?2:i.m==0?0:1;
  const J=S2I(O.st||I0());if(J.pr&&L.pas<11.5)i.p=3;if((J.of||J.m>=2)&&L.hA>=12){i.ka=1;if(i.p!=1)i.p=2}if(J.m==0&&J.ta&&i.ka&&r>=1)i.ka=0;
  if(noise&&R()<.25){const ks=['p','pr','of','ka','w'];const k=ks[Math.floor(R()*ks.length)],n=INS.find(x=>x[0]==k)[2].length;i[k]=Math.floor(R()*n)}
  return i}
function chooseForm(ti){const T=G.T[ti];let best=null;
  for(const f in FORMS){const lu=pickXI(ti,f),sl=slots(f);let v=0;const g={D:[],O:[],F:[],K:[]};lu.forEach((id,i)=>{if(id!=null)g[sl[i]].push(eff(G.P[id],sl[i]))});
    for(const k of['K','D','O','F'])v+=g[k].sort((a,b)=>b-a).reduce((x,y,i)=>x+y*((WT[k]||[1])[i]??.4),0)*(k=='K'?1.5:1);
    v+=R()*.3;if(!best||v>best[0])best=[v,f,lu]}
  T.f=best[1];T.lu=best[2]}

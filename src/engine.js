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
  band:{drop:[0,0,0,.8],att:{D:.75,O:1.65,F:2.7},def:{D:.35,O:1.15,F:1.9},arrowFwd:.8,arrowBack:-.6,ment:[-.5,0,.35,.7],mentDef:[-.35,0,.15,.3],trap:.25,press:.3,counterStay:.35,anchor:-.7,sig:.55,sigPos:{D:.5,O:1,F:.55},lsig:.6,dq:33,dqK:0,cal0:.85,calK:.015},
  width:{att:[.78,1,1.22],def:[.8,.92,1]},
  /* karar: her seçeneğin faydası = başarı olasılığı × sonraki durumun değeri − başarısızlık olasılığı × kaybın bedeli.
     Değerler (W) sabit değil, maçtaki iki takım için çözülür (solveW). Burada yalnızca oyuncu davranışını belirleyen ayarlar var. */
  dec:{/* seçim belirsizliği (gol beklentisi biriminde); karar kalitesi (görüş, soğukkanlılık, pozisyon alma) arttıkça azalır */
    T0:.0045,Tk:.08,dq:{viz:.4,sog:.35,poz:.25},
    /* yanlış algı: oyuncu güçlü olduğu becerinin başarı şansını, karar kalitesiyle arasındaki fark kadar abartır */
    bias:.031,
    /* rol eğilimi: algılanan başarı olasılığına çarpan */
    role:{shot:{D:.55,O:.9,F:1.15},drib:{D:.55,O:1,F:1.1},cross:{D:.9,O:1,F:.75},fwd:{D:.9,O:1,F:1}},
    /* taktik: mentalite risk ağırlığı (lam) ve ileri aksiyonlara istek (att); pas stili türlere istek */
    lam:[.5968,.4421,.3625,.2741],att:[.92,1,1.08,1.15],
    style:[{},{back:1.05,short:1.1,prog:1,long:.6,thru:.95,kick:.5},{back:.95,short:.95,prog:1.06,long:1.2,thru:1.1,kick:1.2},{back:.88,short:.85,prog:.95,long:1.5,thru:1.05,kick:1.8}],
    width:[.8,1,1.25],trRisk:.2811,
    /* ileri pas ancak hedef bölgede boşa çıkan arkadaş varsa: (hücumcu / (hücumcu+savunmacı)) üzeri avK */
    av0:1.23,avK:3,avMin:.05,thruAvail:.0039,
    /* bölgelerin olağan savunma yoğunluğu [bant][kanat,merkez] (dengeli dizilişler, geçiş yokken) */Pref:[[.05,.12],[.5,1.4],[1.45,3.7],[1.6,4.1]],/* ortayı kontrol etme: taban, teknik, baskı */ctrl:{p0:.75,tek:.03,pr:.25},run:{a0:.0168,line:.6,tr:1.2,trMin:.4,p0:.23,pace:.035,tek:.015,space:.15,foul:.12},/* şut penceresi: yakın savunmacılar şut açısını kapatır (baskı arttıkça şut fırsatı azalır); ceza sahasında sırtı dönük top alan oyuncu önce dönmeli (teknik) */win:{pr:.2789,min:.1,wide:.4472},turn:{a0:.6,tek:.035},disc:1.5,occ:.2,second:.4189,see0:.75,seeK:.04,carry:{p0:.97,pk:.8},dribMinP:.2,adv:.6,beatV:1,
    hold:{cost:.038,sec:4,l0:.1708,lk:.0288,lg:.012,sup:.03,foul:.3,lead:.004},
    clear:{p:.4,air:.03,maxB:1,minP:.9},
    state:{late:75,leadLam:1.25,trailLam:.75,trailFwd:1.15},
    /* oyuncuların genel eğilimleri (şut, orta, dripling, uzun top isteği). Bunlar ve yukarıdaki ayarlar, toplu simülasyonda gol, şut, pas,
       orta, faul, korner ve sonuç dağılımları gerçek değerlere yaklaşacak şekilde kalibre edildi (tests/tune.py) */
    shotK:1,shotKe:.3,crossK:.9947,dribK:.5038,longK:.3,
    /* değer çözümü: indirim, yineleme, kaç dakikada bir yenilenir */
    gamma:.95,iters:60,tol:1e-6,every:15,shareW:1},
  /* pas başarısı */
  pass:{sup:.022,boxK:.16,base:{back:.8548,short:.8148,prog:.7048,long:.4648,thru:.4048},pas:.009,viz:.01,press:.02,cover:.04,recv:.008,int:.009,conf:.02,shortStyle:.025},
  /* ara pas: ofsayt ve hız yarışı */
  thru:{lineInv:1.5,offProg:.012,off:.15,offTrap:2.2,offPoz:.05,offViz:.03,beat:.2,pace:.035,viz:.012,space:.25},
  /* top sürme */
  drib:{base:.5,k:.018,press:.08,adv:.6,tack:[0,-.03,.04]},
  /* faul ve kart */
  foul:{box:.035,/* savunmacının kendi bölgesine göre faul eğilimi (hücum yönünde bant 0..3; kendi ceza sahası önünde daha dikkatli) */zone:[.8,1.1,.4,.1],dribFail:.2417,contest:.06445,agr:.7,t:[1,.72,1.4],tkl:.03,yellow:.18,tYellow:[1,.75,1.35],counterStop:1.8,red:.0015,dogso:.0264,pen:1,inj:.012,injHard:1.6},
  /* orta ve kafa */
  cross:{/* ortayı kontrol eden oyuncu: savunma topa dönükken yakalanır (kısa süreli dağınıklık) */scr:.6,base:.06,ort:.012,air:.02,claim:.012,corner:.1795,keep:.25,boxA:1},
  corner:{head:.1708,ort:.02,air:.02,second:.33},
  /* xG: durumsal temel değer (gösterilen beklenen gol) */
  xg:{reb:.3,box:.12,boxWide:.055,edge:.04,edgeWide:.02,thru:.28,head:.1,cornerHead:.085,fkDirect:.055,pen:.76,counter:1.35,beat:1.25,press:.3,pressCap:1.6,buildN:5,build:.6},
  /* şut sonucu: beceri, soğukkanlılık, kaleci */
  shot:{penSk:.015,penGk:.012,sk0:.445,skK:.045,sog:.01,cond:.15,gk0:1.365,gkK:.03,block0:.06,blockK:.16,blockMax:.4,blockEdge:.08,ot0:.4,otK:.02,otBox:.08,otHead:-.05,maxG:.92,post:.07,postReb:.3,postClr:.35,saveReb:.5,catch0:.55,catchK:.02,parryCorner:.3852,blockCorner:.321},
  /* geçiş: top kazanıldığında rakibin dağınıklığı */
  trans:{defD:.35,base:3,k:.25,deep:.4,/* geçiş üstünlüğünün aksiyondan sonra kalan payı: ileri oyun savunmayı dağınık yakalamaya devam eder, geri/yan pas ve topu bekletme savunmaya yerleşme zamanı verir */keep:{fwd:.8,lat:.5,back:.25,hold:.2,carry:.9},def:.6,fwd:2,shot:.2},
  /* kondisyon (dakika başı) */
  fat:{chase:.6,base:.36,press:.3,ment:[-.05,0,.08,.18],arrow:.15,act:.012,gk:.3,min:15},
  /* oyuncu verimi */
  eff:{phys:.4,conc:.7,other:.12,mor:.08,off:.9},
  /* sayısal üstünlük: sahadaki oyuncu farkı başına */
  num:{pass:.03,drib:.04,xg:.2},
  /* önde pres: rakibin kendi yarısındaki pas ve top sürme başarısını düşürür */
  press:{pass:.06,drib:.06},
  /* ev sahibi: seyirci desteği uygulamayı ve hakem kararlarını biraz etkiler */
  home:{attr:.13,card:.85},
  /* not katkıları */
  /* canlı ekranda gösterilen pozisyonlar: büyük fırsat (xG) ve önemli kurtarış eşikleri */
  hl:{big:.22,save:.14},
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
    for(const k in p.a){const sens=PHYS.has(k)?E.phys:CONC.has(k)?E.conc:E.other;a[k]=p.a[k]*off*((1-sens)+sens*cd)*((1-E.mor/2)+E.mor*mo)*(home?1+EP.home.attr:1)}
    const arr=arK(M.ar&&M.ar[s]&&M.ar[s][i]),lane=c[0]/50,ab0=pos=='K'?0:B.att[pos]+B.ment[I.m]+(arr==1?B.arrowFwd:arr==-1?B.arrowBack:0)+(I.ta&&i==anc?B.anchor:0);
    const db0=pos=='K'?0:B.def[pos]+B.mentDef[I.m]+(I.of&&pos!='F'?B.trap:0)+(I.pr&&pos!='D'?B.press:0)+(I.ka&&pos=='F'?B.counterStay:0);
    ps.push({i,id,p,pos,a,cond:cd,ab:Math.max(.2,ab0),db:Math.max(.1,db0),la:1+(lane-1)*W.att[I.w??1],ld:1+(lane-1)*W.def[I.w??1],arr,act:0})});
  /* bölge ağırlıkları (12 bölge: bant×3+koridor): oyuncunun hücumda ve savunmada o bölgede bulunma ağırlığı; hız için önceden hesaplanır */
  const zA=new Float64Array(12),zDd=new Float64Array(12),zDn=new Float64Array(12);
  for(const q of ps){q.ka=new Float64Array(12);q.kd=new Float64Array(12);if(q.pos=='K')continue;
    const dq=Math.pow((q.a.poz+q.a.mar+q.a.tkl)/B.dq,B.dqK),cw=B.cal0+B.calK*q.a.cal;
    for(let b=0;b<4;b++)for(let l=0;l<3;l++){const z=b*3+l;q.ka[z]=kern(q.ab-b,bsig(q))*kern(q.la-l,B.lsig);q.kd[z]=kern((3.2-q.db)-b,B.sig)*kern((2-q.ld)-l,B.lsig);zA[z]+=q.ka[z];
      if(q.pos=='D')zDd[z]+=q.kd[z]*dq;else zDn[z]+=q.kd[z]*cw*dq*(I.pr&&b<=1.5?q.a.cal/12:1)}}
  return{s,I,ps,home,zA,zDd,zDn}}
/* bölgedeki varlık: hücumda kendi yerleşimi, savunmada rakip çerçevesine aynalanmış yerleşim */
const kern=(d,sg)=>Math.exp(-d*d/(2*sg*sg));
const bsig=q=>EP.band.sigPos[q.pos]||EP.band.sig;
function presA(C,b,l){if(C.zA&&b%1==0&&l%1==0)return C.zA[b*3+l];let w=0;for(const q of C.ps)if(q.pos!='K')w+=kern(q.ab-b,bsig(q))*kern(q.la-l,EP.band.lsig);return w}
function presD(C,b,l,tr){const dr=EP.band.drop[Math.round(b)]??0,f=(1-EP.trans.def*tr)*(1+dr*(1-tr)),fd=1-EP.trans.defD*tr;/* yerleşik savunmada orta saha ve forvetler kendi ceza sahası önüne geri döner */if(C.zDd&&b%1==0&&l%1==0){const z=b*3+l;return fd*C.zDd[z]+f*C.zDn[z]}let w=0;for(const q of C.ps)if(q.pos!='K')w+=kern((3.2-q.db)-b,EP.band.sig)*kern((2-q.ld)-l,EP.band.lsig)*(q.pos=='D'?1:f*(EP.band.cal0+EP.band.calK*q.a.cal))*Math.pow((q.a.poz+q.a.mar+q.a.tkl)/EP.band.dq,EP.band.dqK)*(C.I.pr&&b<=1.5&&q.pos!='D'?q.a.cal/12:1);return w}
function wsel(arr,wf){let t=0;const w=arr.map(x=>{const v=Math.max(0,wf(x));t+=v;return v});if(t<=0)return arr[0];let r=R()*t;for(let i=0;i<arr.length;i++){r-=w[i];if(r<=0)return arr[i]}return arr[arr.length-1]}
const near=(C,b,l,f,atk)=>{const a=C.ps.filter(q=>q.pos!='K'),z=b*3+l;return a.length?wsel(a,q=>(atk?q.ka[z]:q.kd[z])*f(q)):C.ps[0]};
const mirB=b=>b==3?0:b==2?(R()<.55?0:1):b==1?(R()<.5?1:2):2;
/* ---- maç durumu ---- */
function engInit(M){
  if(M._e)return;M._e={s:0,b:1,l:1,c:null,tr:0,beat:0,t:0,ch:[],ctx:[null,null],last:null};
  Object.assign(M,{ps:M.ps||[0,0],pk:M.pk||[0,0],tp:M.tp||[0,0],dr:[0,0],dw:[0,0],tw:[0,0],cr:[0,0],ft:[0,0],bx:[0,0],hr:[0,0],ck:M.ck||[[0,0,0,0],[0,0,0,0]],_log:[]});
  M.co=M.co||[0,0];M.fl=M.fl||[0,0];M.os=M.os||[0,0];
}
const ctxOf=(M,s)=>M._e.ctx[s];
function carrierAt(M,s,b,l,role){const C=ctxOf(M,s);const c=role?C.ps.find(q=>q.pos==role):null;return c||near(C,b,l,q=>1,true)}
function setPoss(M,s,b,l,c,tr){const E=M._e;if(E.s!=s){E.ch=[];E.np=0}E.s=s;E.nf=0;E.b=b;E.l=l;E.c=c||carrierAt(M,s,b,l);E.tr=tr||0;E.beat=0;E.thru=0}
const engLog=(M,o)=>{if(M.say)M._log.push(o)};
/* ---- karar desteği: aynı olasılık formülleri hem seçimde hem uygulamada kullanılır ---- */
/* rakibin bölgedeki ortalama özelliği (o bölgede kimin müdahale edeceği belli değil) */
/* azalan getiri: etkiler taban olasılık etrafında doğrusal, uçlara yaklaştıkça küçülür (lojistik) */
const lgs=(base,p)=>{const b=clamp(base,.02,.98);return 1/(1+Math.exp(-(Math.log(b/(1-b))+(p-b)/(b*(1-b)))))};
/* boş alanda ilerleme: hem bulunduğu hem gideceği bölgedeki savunma yoğunluğu */
/* ikinci top: hava topu/uzun top kaybedildiğinde, düştüğü bölgedeki destek oranına göre toplama şansı */
const secondP=(C,D,b,l)=>{const a=presA(C,b,l),d=presD(D,b,l,0);return EP.dec.second*a/(a+d+1e-6)};
function secondBall(M,s,b,l,say){const C=ctxOf(M,s),D=ctxOf(M,1-s);if(R()<secondP(C,D,b,l)){const E=M._e,q=near(C,b,l,x=>x.a.poz+x.a.cal,true);E.c=q;E.b=b;E.l=l;E.beat=0;E.ch.push({t:'win',a:q.i,b,l});M.sb=M.sb||[0,0];M.sb[s]++;return true}return false}
const pRel=(P,b,l)=>{const r=EP.dec.Pref[b][l==1?1:0];return P/(r+.3)};
/* kaleye koşu fırsatı ve başarısı: savunma hattının yüksekliği, geçiş, ceza sahasındaki yoğunluğun olağana oranı; hız yarışı */
function runP(C,D,c,Z,tr){const X=EP.dec.run,ld=D.ps.filter(q=>q.pos=='D'),lh=ld.length?ld.reduce((x,q)=>x+q.db,0)/ld.length:.35,dsp=ld.length?ld.reduce((x,q)=>x+q.a.hiz,0)/ld.length:10;
  const space=Math.max(0,1-pRel(Z.PD[3][1],3,1))+X.line*Math.max(0,lh-.35)+X.tr*tr;
  return{a:clamp(X.a0*space,0,1),p:lgs(X.p0,X.p0+X.pace*(c.a.hiz-dsp)+X.tek*(c.a.tek-10)+X.space*space),pf:X.foul}}
const shotA=(c,P,b,l,nf)=>{const X=EP.dec,T=X.turn;return clamp((nf?T.a0+T.tek*(c.a.tek-10):1)*(b==3&&l!=1?X.win.wide:1)-X.win.pr*pRel(P,b,l),X.win.min,1)};/* dar açı: ceza sahasının kenarında kale ağzı kapalı */
const carryP=(P,Pn,b,l,nb,nl)=>clamp(EP.dec.carry.p0-EP.dec.carry.pk*(pRel(P,b,l)+pRel(Pn,nb,nl))/2,.05,.97);
function dAvg(D,b,l,f){let w=0,v=0;const z=b*3+l;for(const q of D.ps){if(q.pos=='K')continue;const k=q.kd[z];w+=k;v+=k*f(q)}return w>0?v/w:10}
/* bölge haritaları: savunma yoğunluğu ve hücum desteği (aksiyon başına bir kez) */
function passP(M,C,D,c,b,l,P,ty,tb,tl,rcv,Z){const Q=EP.pass;
  let p=Q.base[ty]+Q.pas*(c.a.pas-10)-Q.int*(dAvg(D,tb,tl,q=>(q.a.tkl+q.a.poz)/2)-10)+(ty=='prog'||ty=='long'?Q.viz*(c.a.viz-10):0)-Q.press*P
    -(tb==3?Q.boxK:Q.cover)*Z.PD[tb][tl]+Q.sup*Z.PA[tb][tl]*(tb>=2?2:1)+Q.recv*(rcv.a.tek-10);
  if(ty=='long')p+=.02*((rcv.a.kaf+rcv.a.guc)/2-dAvg(D,tb,tl,q=>(q.a.kaf+q.a.guc)/2));
  if(C.I.p==1&&(ty=='short'||ty=='back'))p+=Q.shortStyle;if(M&&M._e.sup)p+=EP.dec.hold.sup;
  return lgs(Q.base[ty],p+EP.num.pass*(nOut(C)-nOut(D)))}
function offProgP(D,rcv,ty,tb){const T=EP.thru;return (ty=='prog'||ty=='long')&&tb>=2&&rcv.pos!='D'?T.offProg*(D.I.of?T.offTrap:1)*(1+(12-rcv.a.poz)*T.offPoz)*(tb==3?1.6:1):0}
function thruP(C,D,c,rcv){const T=EP.thru,ld=D.ps.filter(q=>q.pos=='D'),lh=ld.length?ld.reduce((x,q)=>x+q.db,0)/ld.length:.35,dsp=ld.length?ld.reduce((x,q)=>x+q.a.hiz,0)/ld.length:10;
  return{off:T.off*(D.I.of?T.offTrap:1)*(1+(12-rcv.a.poz)*T.offPoz)*(1+(10-c.a.viz)*T.offViz),ps:lgs(T.beat,T.beat+T.pace*(rcv.a.hiz-dsp)+T.viz*(c.a.viz-10)+T.space*(lh-.35)),lh}}
function dribP(C,D,c,b,l,P){const X=EP.drib,a=f=>dAvg(D,b,l,q=>q.a[f]);
  return lgs(X.base,X.base+X.k*((.5*c.a.tek+.35*c.a.hiz+.15*c.a.guc)-(.42*a('tkl')+.28*a('poz')+.15*a('hiz')+.1*a('guc')+.05*a('agr')))-X.press*Math.max(0,P-1)-X.tack[D.I.t]+EP.num.drib*(nOut(C)-nOut(D))+0)}
function crossP(C,D,c,tg,Z){const X=EP.cross,gk=D.ps.find(q=>q.pos=='K');
  return clamp((X.base+X.ort*(c.a.ort-10)+X.air*((tg.a.kaf+tg.a.guc)/2-dAvg(D,3,1,q=>(q.a.kaf+q.a.guc)/2))-X.claim*(gk?gk.a.cik-10:0))*clamp(Z.PA[3][1]/X.boxA,.4,1.25),.05,.65)}
/* şut tahmini: durumsal xG ve gol olasılığı (shoot ile aynı hesap) */
function shotEst(C,D,c,kind,b,l,st){const X=EP.xg,S=EP.shot,gk=D.ps.find(q=>q.pos=='K'),head=kind=='head'||kind=='cornerHead',P=(kind=='pen'||kind=='thru'||kind=='reb')?0:presD(D,b,l,st.tr);
  let xg=kind=='pen'?X.pen:kind=='reb'?X.reb:kind=='thru'?X.thru:kind=='head'?X.head:kind=='cornerHead'?X.cornerHead:kind=='fk'?X.fkDirect:b==3?(l==1?X.box:X.boxWide):(l==1?X.edge:X.edgeWide);
  const counter=st.tr>EP.trans.shot&&kind!='pen'&&kind!='fk'&&kind!='cornerHead';if(counter)xg*=X.counter;if(st.beat&&!head)xg*=X.beat;
  xg*=1+EP.num.xg*(nOut(C)-nOut(D));if(P>0)xg*=1-X.press*Math.min(1,P/X.pressCap)*((st.np||0)>=X.buildN?X.build:1);xg=Math.min(.85,xg);
  const k=head?3:kind=='edge'||kind=='fk'?2:counter?1:0,sk=head?.8*c.a.kaf+.2*c.a.guc:k==2?c.a.uza:kind=='pen'?.5*c.a.fin+.5*c.a.sog:c.a.fin;
  const kal=gk?(kind=='thru'||counter?(gk.a.kal+gk.a.cik)/2:gk.a.kal)*(gk.p.pos=='K'?1:.4):3;
  let pg=kind=='pen'?clamp(xg+S.penSk*(sk-13)-S.penGk*(kal-12),.6,.9):xg*(S.sk0+S.skK*sk)*(1+S.sog*(c.a.sog-10)*Math.min(1,P+(kind=='pen'?1:0)))*(S.gk0-S.gkK*kal);
  return{xg,pg:clamp(pg,.003,.95),k,sk,kal,P,head,counter,gk}}
/* ---- pozisyon değeri ----
   W[b][l]: takımın o bölgede topa sahipken bu atakta gol atma olasılığı (atak değeri). Oyuncular karar verirken bunu,
   topu kaybederse rakibin o noktadan başlayacağı atağın değeriyle (rakibin W tablosu) tartar.
   Sabit bir tablo değildir: iki takımın gerçek dizilişi, oyuncuları ve talimatlarıyla, oyuncuların kendi karar kuralı (aşağıdaki seçenekler)
   kullanılarak çözülür. Kaleci topu tuttuğunda değer WK. */
function zmapsFor(C,D,tr){const PD=[],PA=[];for(let b=0;b<4;b++){PD.push([0,1,2].map(l=>presD(D,b,l,tr)));PA.push([0,1,2].map(l=>presA(C,b,l)))}return{PD,PA}}
function zmaps(M){const E=M._e;return zmapsFor(ctxOf(M,E.s),ctxOf(M,1-E.s),E.tr)}
/* bölgede topu tipik olarak alan oyuncu: oraya yerleşme olasılığıyla ağırlıklı ortalama */
function proxyAt(C,b,l){const z=b*3+l;if(C.px&&C.px[z])return C.px[z];let w=0,cd=0,mo=0;const a={},pw={D:0,O:0,F:0};for(const q of C.ps){if(q.pos=='K')continue;const k=q.ka[z];w+=k;cd+=k*q.cond;mo+=k*(q.p.mor??60);pw[q.pos]+=k;for(const f in q.a)a[f]=(a[f]||0)+k*q.a[f]}
  for(const f in a)a[f]/=w||1;const r={a,pos:pw.F>=pw.O&&pw.F>=pw.D?'F':pw.O>=pw.D?'O':'D',cond:w?cd/w:1,p:{mor:w?mo/w:60},i:-1,px:1};(C.px||(C.px=[]))[z]=r;return r}
/* rakibe top kaybı: rakip aynalanmış bölgede topa sahip olur */
const mirW=(Wo,b,l)=>{const m=2-l;return b==3?Wo[0][m]:b==2?.55*Wo[0][m]+.45*Wo[1][m]:b==1?.5*Wo[1][m]+.5*Wo[2][m]:Wo[2][m]};
const dqOf=c=>{const q=EP.dec.dq;return q.viz*c.a.viz+q.sog*c.a.sog+q.poz*c.a.poz};
const tempOf=c=>EP.dec.T0*Math.exp(-EP.dec.Tk*(dqOf(c)-11));
/* topa sahip oyuncunun seçenekleri. Her seçenek: a = seçeneğin o an var olma olasılığı (boşta arkadaş, koşu),
   f(V) = algılanan fayda; V tablolarından okunur, böylece aynı seçenek listesi hem değer çözümünde hem maçta kullanılır.
   S: {M,C,D,c,b,l,Z,st,rcvAt,tgAt,held,late,lead,solver} */
function evalOpts(S){
  const {C,D,c,b,l,Z}=S,I=C.I,X=EP.dec,P=Z.PD[b][l],st=X.style[I.p]||{},lead=S.lead||0,late=!!S.late;
  const lam=X.lam[I.m]*(late&&lead>0?X.state.leadLam:late&&lead<0?X.state.trailLam:1),att=X.att[I.m]*(late&&lead<0?X.state.trailFwd:1);
  /* pozisyon değerleri gerçek olasılıklarla çözülür; algı yanılgısı, rol ve eğilimler yalnızca oyuncunun kendi seçiminde */
  const Y=S.solver?{shotK:1,shotKe:1,crossK:1,dribK:1,longK:1,role:{}}:X,rl=(t,p)=>(Y.role[t]&&Y.role[t][p])??1;
  const see=S.solver?1:clamp(X.see0+X.seeK*(c.a.viz-10),.3,1),dq=dqOf(c),per=sk=>S.solver?1:Math.max(.5,1+X.bias*(sk-dq)),sh={tr:S.st.tr,beat:S.st.beat,np:S.st.np};
  let dis=0;for(const q of C.ps)if(q.pos!='K')dis+=Math.max(0,q.ab-q.db)*(1.3-.025*q.a.cal);const tr0=clamp((dis-EP.trans.base)*EP.trans.k,0,1);
  const t0=S.st.tr||0,KP=EP.trans.keep,tnP=tb=>t0*(tb>b?KP.fwd:tb==b?KP.lat:KP.back),tnC=t0*KP.carry,tnH=t0*KP.hold;
  const rk=bb=>lam*(1+X.trRisk*tr0*(bb>=2?1:EP.trans.deep));
  const avail=(tb,tl)=>clamp(X.av0*Math.pow(Z.PA[tb][tl]/(Z.PA[tb][tl]+Z.PD[tb][tl]+1e-6),X.avK),X.avMin,1);
  /* şut sonucu değeri: gol olursa rakip santra yapar, olmazsa top çoğunlukla rakip kalecide */
  const shotV=(pg,V)=>pg*(1-V.wo(1,1))-(1-pg)*lam*V.woK;
  const O=[],add=(o)=>{if(o.a>0)O.push(o)};/* NaN koruması: her fayda sayı olmalı */
  const fwd=tb=>tb>b?att*rl('fwd',c.pos):1,disc=nb=>c.ab==null?1:Math.exp(-X.disc*Math.max(0,nb-c.ab-1));
  const passOpt=(ty,tb,tl,rcv)=>{const hard=ty=='long'||tb==3&&tb>b,a=(ty!='long'&&(tb>b||tb>=2&&tl==1&&l!=1)?avail(tb,tl):1)*(hard?see:1);rcv=rcv||S.rcvAt(tb,tl);if(!rcv)return;const sb=ty=='long'?secondP(C,D,tb,tl):0;
    const p=passP(S.M,C,D,c,b,l,P,ty,tb,tl,rcv,Z),po=offProgP(D,rcv,ty,tb),pm=Math.min(.99,p*(st[ty]??1)*(ty=='long'?Y.longK:1)*fwd(tb)*(ty=='prog'||ty=='long'?per(c.a.pas):1)),gk=rcv.pos=='K',r=rk(tb);
    const tn=tnP(tb),nf=tb==3&&b<3?1:0;add({k:'pass',ty,tb,tl,rcv,a,f:V=>(1-po)*(pm*(gk?V.K:V.w(tb,tl,tn,nf))+(1-pm)*(sb*V.w(tb,tl)-(1-sb)*r*V.mir(tb,tl)))-po*lam*V.wo(0,1)})};
  if(c.pos=='K'){/* kaleci: savunmaya kısa, orta sahaya, ya da uzun degaj */
    for(let tl=0;tl<3;tl++){passOpt('short',0,tl,S.rcvAt(0,tl,q=>q.pos=='D'?2:.3));passOpt('prog',1,tl)}
    const pw=Math.min(.95,.5*(st.kick??1)),s2=(secondP(C,D,1,1)+secondP(C,D,2,1))/2,v12=V=>(V.w(1,0)+V.w(1,1)+V.w(2,0)+V.w(2,1))/4;add({k:'kick',a:1,f:V=>pw*v12(V)+(1-pw)*(s2*v12(V)-(1-s2)*lam*(V.mir(1,1)+V.mir(2,1))/2)});
    return O}
  if(b>0)[...new Set([l,1])].forEach(tl=>passOpt('back',b-1,tl));
  else{const g=C.ps.find(q=>q.pos=='K');if(g)passOpt('back',0,1,g)}
  [l-1,l+1].filter(t=>t>=0&&t<=2).forEach(tl=>passOpt('short',b,tl));
  if(b<3)[l-1,l,l+1].filter(t=>t>=0&&t<=2).forEach(tl=>passOpt('prog',b+1,tl));
  if(b<=1)for(let tl=0;tl<3;tl++)passOpt('long',Math.min(2,b+2),tl);
  if((b==1||b==2)&&l!=1)passOpt('long',b,2-l);/* oyunun yönünü değiştirme */
  /* ara pas: koşu fırsatı ancak bazen oluşur; görüşü iyi pasör daha çok görür, rakip savunma hattı yüksekse daha sık */
  if(b==1||b==2){const rcv=S.rcvAt(3,1,q=>q.pos=='F'?1.6:q.pos=='D'?.2:1);if(rcv){const T=thruP(C,D,c,rcv),a=Math.min(1,X.thruAvail*(c.a.viz/10)*(1+EP.thru.lineInv*Math.max(0,T.lh-.35))*(I.ka&&sh.tr>0?1.5:1)),
    pg=shotEst(C,D,rcv,'thru',3,1,{tr:sh.tr,beat:0,np:0}).pg,ps=Math.min(.95,T.ps*(st.thru??1)*att*per(c.a.viz));
    add({k:'thru',rcv,a,f:V=>(1-T.off)*(ps*shotV(pg,V)-(1-ps)*rk(3)*V.mir(3,1))-T.off*lam*V.wo(0,1)})}}
  /* şut */
  if(b>=2){const e=shotEst(C,D,c,b==3?'box':'edge',b,l,sh),pg=Math.min(.95,e.pg*Y.shotK*(b==2?Y.shotKe:1)*att*rl('shot',c.pos)*per(e.sk));add({k:'shot',a:shotA(c,P,b,l,b==3&&S.st.nf),f:V=>shotV(pg,V)})}
  /* orta */
  if(b>=2&&l!=1){const tg=S.tgAt();if(tg){const Xc=EP.cross,p=Math.min(.9,crossP(C,D,c,tg,Z)*Y.crossK*X.width[I.w??1]*(I.p==3?1.2:1)*rl('cross',c.pos)*att*per(c.a.ort)),
    pg=shotEst(C,D,tg,'head',3,1,{tr:0,beat:0,np:0}).pg,Vc=S.Vco??.03;
    add({k:'cross',tg,a:1,f:V=>p*shotV(pg,V)+(1-p)*(Xc.corner*Vc+(1-Xc.corner)*(Xc.keep*V.w(2,1)-(1-Xc.keep)*lam*V.wo(0,1)))})}}
  /* dripling: önünde rakip varken adam geçme */
  if(P>=X.dribMinP){const p=Math.min(.95,dribP(C,D,c,b,l,P)*Y.dribK*att*rl('drib',c.pos)*per((c.a.tek+c.a.hiz)/2)*disc(b+1)),F=EP.foul,
    pf=Math.min(.9,F.dribFail*Math.pow(dAvg(D,b,l,q=>q.a.agr)/10,F.agr)*F.t[D.I.t]*(1.3-F.tkl*dAvg(D,b,l,q=>q.a.tkl))*F.zone[b]),r=rk(b),pen=EP.xg.pen;
    add({k:'drib',a:1,f:V=>p*X.beatV*(b<3?X.adv*V.w(b+1,l,tnC)+(1-X.adv)*V.w(b,1,tnC):V.w(3,1,tnC))+(1-p)*(pf*(b==3?shotV(pen,V):V.w(b,l))-(1-pf)*r*V.mir(b,l))})}
  /* boş alanda topla ilerleme */
  if(b<3||l!=1){const nb=b<3?b+1:3,nl=b<3?l:1,p=Math.min(.98,carryP(P,Z.PD[nb][nl],b,l,nb,nl)*fwd(nb)*per(c.a.hiz)*disc(nb)),r=rk(b);
    add({k:'carry',a:1,f:V=>p*V.w(nb,nl,tnC)-(1-p)*r*V.mir(b,l)})}
  /* topu tutma (üst üste değil): arkadaşlar yerleşir; önde ve maç sonunda zaman kazanılır */
  if(!S.held){const H=X.hold,pl=clamp(H.l0+H.lk*P-H.lg*((c.a.guc+c.a.tek)/2-10),.02,.6),lb=late&&lead>0?H.lead:0,r=rk(b),hf=H.foul*EP.foul.zone[b];
    add({k:'hold',a:1,f:V=>(1-pl)*V.w(b,l,tnH)-H.cost+lb+pl*(hf*(b==3?shotV(EP.xg.pen,V):V.w(b,l))-(1-hf)*r*V.mir(b,l))})}
  /* kaleye koşu: önü açık hücumcu savunmanın arkasına sürerek kaleciyle karşı karşıya kalmaya çalışır.
     Fırsat, savunmanın arkasındaki boşluğa (yüksek hat, geçiş, olağandan boş ceza sahası) bağlı; başarı hız yarışı ve tekniğe */
  if((b==2||b==1&&sh.tr>X.run.trMin)&&c.pos!='K'&&c.pos!='D'){const R0=runP(C,D,c,Z,sh.tr),pg=shotEst(C,D,c,'thru',3,1,{tr:sh.tr,beat:0,np:0}).pg,p=Math.min(.95,R0.p*fwd(3)*per(c.a.hiz)*disc(3)),r=rk(b);
    add({k:'run',a:R0.a,f:V=>p*shotV(pg,V)+(1-p)*(R0.pf*V.w(b,l)-(1-R0.pf)*r*V.mir(b,l))})}
  /* uzaklaştırma: kendi bölgende yoğun baskı altında; rakip toplasa da savunma yerinde */
  if(b<=X.clear.maxB&&P>=X.clear.minP){const pw=X.clear.p,s2=(secondP(C,D,1,1)+secondP(C,D,2,1))/2,v12=V=>(V.w(1,0)+V.w(1,1)+V.w(2,0)+V.w(2,1))/4;add({k:'clear',a:1,f:V=>pw*v12(V)+(1-pw)*(s2*v12(V)-(1-s2)*lam*(V.mir(1,1)+V.mir(2,1))/2)})}
  return O}
/* iki takımın değer tablolarını birlikte çöz: her bölgedeki değer, oradaki tipik oyuncunun karar kuralıyla beklenen sonuçtur */
/* korner değeri: kafa vuruşu olasılığı × kafa golü olasılığı (takımın en iyi hava topu oyuncularıyla) */
function cornerVal(M){const E=M._e;E.Vco=[0,1].map(s=>{const C=ctxOf(M,s),D=ctxOf(M,1-s),K=EP.corner,tk=C.ps.filter(q=>q.pos!='K').sort((x,y)=>y.a.ort-x.a.ort)[0];if(!tk)return 0;
  const att=C.ps.filter(q=>q.pos!='K'&&q!==tk).sort((x,y)=>(y.a.kaf+y.a.guc)-(x.a.kaf+x.a.guc)).slice(0,5),def=D.ps.filter(q=>q.pos!='K').sort((x,y)=>(y.a.kaf+y.a.guc)-(x.a.kaf+x.a.guc)).slice(0,4);if(!att.length)return 0;
  const air=(att.reduce((x,q)=>x+q.a.kaf+q.a.guc,0)-def.reduce((x,q)=>x+q.a.kaf+q.a.guc,0))/Math.max(1,2*att.length);
  return clamp(K.head+K.ort*(tk.a.ort-10)+K.air*air,0,1)*shotEst(C,D,att[0],'cornerHead',3,1,{tr:0,beat:0,np:0}).pg})}
function solveW(M){const X=EP.dec,ctx=[ctxOf(M,0),ctxOf(M,1)];
  const prep=(s,t)=>{const C=ctx[s],D=ctx[1-s],Z=zmapsFor(C,D,t),sts=[],tg=near0(C);
    for(let b=0;b<5;b++)for(let l=0;l<3;l++){const nf=b==4?1:0,bb=nf?3:b,c=proxyAt(C,bb,l);sts.push({b:bb,l,nf,T:tempOf(c),O:evalOpts({C,D,c,b:bb,l,Z,st:{tr:t,beat:0,np:0,nf},rcvAt:(tb,tl)=>proxyAt(C,tb,tl),tgAt:()=>tg,held:false,solver:true,Vco:M._e.Vco?M._e.Vco[s]:.03})})}
    const g=t?null:C.ps.find(q=>q.pos=='K');if(g)sts.push({K:1,T:tempOf(g),O:evalOpts({C,D,c:g,b:0,l:1,Z,st:{tr:0,beat:0,np:0},rcvAt:(tb,tl)=>proxyAt(C,tb,tl),tgAt:()=>tg,held:false,solver:true,Vco:M._e.Vco?M._e.Vco[s]:.03})});
    return sts};
  const near0=C=>{let best=null,bw=-1;for(const q of C.ps){if(q.pos=='K')continue;const w=(q.a.kaf+q.a.guc)*q.ka[10];if(w>bw){bw=w;best=q}}return best};
  /* iki durum: savunma yerleşik (t=0) ve geçişte dağınık (t=1); aradaki geçiş düzeyleri doğrusal karışım */
  const z0=()=>[0,1,2,3,4].map(()=>[0,0,0]),S=[[prep(0,0),prep(1,0)],[prep(0,1),prep(1,1)]];let W=[[z0(),z0()],[z0(),z0()]],K=[0,0];
  const view=s=>({w:(b,l,tn,nf)=>{const r=nf&&b==3?4:b;return W[0][s][r][l]+(tn||0)*(W[1][s][r][l]-W[0][s][r][l])},K:K[s],wo:(b,l)=>W[0][1-s][b][l],woK:K[1-s],mir:(b,l)=>mirW(W[0][1-s],b,l)});
  for(let it=0;it<X.iters;it++){const nW=[[z0(),z0()],[z0(),z0()]],nK=[0,0];
    for(let t=0;t<2;t++)for(let s=0;s<2;s++){const V=view(s);
      /* seçenekler var olma olasılıklarıyla: en iyi seçenek mevcutsa o, değilse bir sonraki (beklenen en iyi mevcut seçenek) */
      /* tabloya yalnızca bu topa sahip olmanın hücum değeri yazılır (top kaybı = 0); seçim ise rakibe verilecek tehlikeyi de tartar */
      const V0={w:V.w,K:V.K,wo:()=>0,woK:0,mir:()=>0};
      for(const z of S[t][s]){const u=z.O.map(o=>o.f(V)),ix=u.map((x,i)=>i).filter(i=>isFinite(u[i])).sort((i,j)=>u[j]-u[i]);let rem=1,v=0;
        for(const i of ix){const p=rem*Math.min(1,z.O[i].a);v+=p*z.O[i].f(V0);rem-=p;if(rem<=1e-9)break}
        const val=Math.max(0,X.gamma*v);/* gol olasılığı negatif olamaz */if(z.K)nK[s]=val;else nW[t][s][z.nf?4:z.b][z.l]=val}}
    let dmax=0;for(let s=0;s<2;s++){dmax=Math.max(dmax,Math.abs(nK[s]-K[s]));for(let t=0;t<2;t++)for(let b=0;b<5;b++)for(let l=0;l<3;l++)dmax=Math.max(dmax,Math.abs(nW[t][s][b][l]-W[t][s][b][l]))}
    W=nW;K=nK;if(dmax<X.tol)break}
  if(X.shareW){/* oyuncular pozisyonların değerini genel futbol bilgisiyle bilir: iki takım aynı tabloyu kullanır (rakibe özgü her şeyi bilen değer yok) */for(let t=0;t<2;t++){const A=W[t][0].map((r,b)=>r.map((v,l)=>(v+W[t][1][b][l])/2));W[t]=[A,A.map(r=>[...r])]}K=[(K[0]+K[1])/2,(K[0]+K[1])/2]}
  M._e.W=W[0];M._e.W1=W[1];M._e.WK=K}
/* ---- karar: topa sahip oyuncu seçeneklerini değerlendirir; benzer değerdekiler arasında kontrollü belirsizlik ---- */
function decide(M){
  const E=M._e,s=E.s,C=ctxOf(M,s),D=ctxOf(M,1-s),c=E.c,b=E.b,l=E.l,Z=zmaps(M),X=EP.dec;
  const mates=C.ps.filter(q=>q!==c&&q.pos!='K');
  const pickR=(tb,tl,ex)=>{const z=tb*3+tl;if(!mates.length||Math.max(...mates.map(q=>q.ka[z]))<X.occ)return null;return wsel(mates,q=>q.ka[z]**2*(1+.02*q.a.tek)*(ex?ex(q):1))};
  const O=evalOpts({M,C,D,c,b,l,Z,st:{tr:E.tr,beat:E.beat,np:E.np,nf:E.nf||0},rcvAt:pickR,tgAt:()=>mates.length?near(C,3,1,q=>(q.a.kaf+q.a.guc)/2*(q===c?0:1),true):null,
    held:!!E.held,late:M.min>=X.state.late,lead:M.g[s]-M.g[1-s],Vco:E.Vco?E.Vco[s]:.03});
  /* seçenek o an var mı (boşta arkadaş, koşu): olasılığına göre */
  /* şut penceresi aynı durumda (aynı oyuncu, aynı bölge, adam geçmeden) kalıcıdır: topu bekletmek kapanan açıyı açmaz */
  const swk=E.s+'|'+b+'|'+l+'|'+(c.p?c.p.id:c.i)+'|'+(E.beat||0)+'|'+(E.nf||0);if(E.swk!==swk){E.swk=swk;E.swr=R()}
  const A=O.filter(o=>o.a>=1||(o.k=='shot'?E.swr<o.a:R()<o.a));if(!A.length)return null;
  const W=E.W,W1=E.W1||E.W,K=E.WK,V={w:(bb,ll,tn,nf)=>{const r=nf&&bb==3&&W[s][4]?4:bb;return W[s][r][ll]+(tn||0)*(W1[s][r][ll]-W[s][r][ll])},K:K[s],wo:(bb,ll)=>W[1-s][bb][ll],woK:K[1-s],mir:(bb,ll)=>mirW(W[1-s],bb,ll)};
  const T=tempOf(c);let mx=-1e9;const u=A.map(o=>{const x=o.f(V);if(x>mx)mx=x;return x});
  const i=wsel(A.map((o,k)=>k),k=>Math.exp((u[k]-mx)/T));return A[i]}
/* ---- pas uygulaması ---- */
function doPass(M,say,o){
  const E=M._e,s=E.s,C=ctxOf(M,s),D=ctxOf(M,1-s),c=E.c,b=E.b,l=E.l,Z=zmaps(M),P=Z.PD[b][l],ty=o.ty,tb=o.tb,tl=o.tb==0&&o.rcv.pos=='K'?1:o.tl,rcv=o.rcv;
  M.ps[s]++;E.t+=ty=='long'?EP.sec.long:EP.sec.pass;E.sup=0;
  if(R()<offProgP(D,rcv,ty,tb)){M.os[s]++;offsideEv(M,s,rcv,say);return}
  const p=passP(M,C,D,c,b,l,P,ty,tb,tl,rcv,Z),o2=1-s;
  if(R()<p){M.pk[s]++;E.np=(E.np||0)+1;M.rt[c.p.id]+=ty=='prog'||ty=='long'?EP.rt.prog:EP.rt.pass;E.ch.push({t:ty,a:c.i,r:rcv.i,b:tb,l:tl});
    if(tb>=2&&b<2)M.ft[s]++;if(tb==3&&b<3)M.bx[s]++;E.c=rcv;E.nf=tb==3&&b<3?1:0;E.b=tb;E.l=tl;E.thru=0;rcv.act++;E.tr*=tb>b?EP.trans.keep.fwd:tb==b?EP.trans.keep.lat:EP.trans.keep.back;
    /* baskı altında top alma: ikili mücadele, faul olabilir */
    const pt=presD(D,tb,tl,E.tr);if(pt>1.2&&R()<EP.foul.contest*Math.min(pt,2.5)*EP.foul.zone[tb]){const f=near(D,tb,tl,q=>q.a.agr,false);foulEv(M,o2,f,tb,tl,say,false)}
    return}
  if(ty=='long'&&secondBall(M,s,tb,tl,say))return;
  M.rt[c.p.id]+=EP.rt.lost;const w=near(D,tb,tl,q=>(q.a.poz+q.a.tkl+q.a.mar)/3,false);M.rt[w.p.id]+=EP.rt.win;M.tw[o2]++;turnover(M,tb,tl,w,say)}
/* ara pas: ofsayt kontrolü, sonra koşucu ile savunma hattının hız yarışı */
function doThru(M,say,o){const E=M._e,s=E.s,C=ctxOf(M,s),D=ctxOf(M,1-s),c=E.c,rcv=o.rcv,T=thruP(C,D,c,rcv);
  M.ps[s]++;E.t+=EP.sec.pass;E.sup=0;
  if(R()<T.off){M.os[s]++;offsideEv(M,s,rcv,say,true);return}
  E.ch.push({t:'thru',a:c.i,r:rcv.i,b:3,l:1});
  if(R()<T.ps){M.pk[s]++;M.rt[c.p.id]+=EP.rt.prog;E.c=rcv;E.b=3;E.l=1;E.thru=1;M.bx[s]++;rcv.act++;return}
  const ld=D.ps.filter(q=>q.pos=='D'),w=wsel(ld.length?ld:D.ps,q=>q.a.hiz+q.a.poz);M.rt[w.p.id]+=EP.rt.win;M.tw[1-s]++;turnover(M,3,1,w,say)}
/* top kaybı: kazanan takım için geçiş fırsatı = kaybeden takımın ne kadar ileride olduğu */
function turnover(M,b,l,w,say){const E=M._e,s=E.s,o=1-s,C=ctxOf(M,s),nb=mirB(b),nl=2-l;
  let dis=0;for(const q of C.ps)if(q.pos!='K')dis+=Math.max(0,q.ab-q.db)*(1.3-.025*q.a.cal);const tr=clamp((dis-EP.trans.base)*EP.trans.k,0,1)*(b>=2?1:EP.trans.deep);
  if(nb>=2)M.hr[o]++;/* rakip yarıda top kazanma (pres) */
  setPoss(M,o,nb,nl,w||null,tr);E.t+=1;if(E.c)E.ch.push({t:'win',a:E.c.i,b:nb,l:nl});
  engLog(M,{m:M.min,s:o,e:'win',p:w?w.id:null,b:nb,l:nl,tr:+tr.toFixed(2)})}
/* ---- top sürme ---- */
function doDrib(M,say){const E=M._e,s=E.s,o=1-s,C=ctxOf(M,s),D=ctxOf(M,o),c=E.c,b=E.b,l=E.l,P=presD(D,b,l,E.tr),d=near(D,b,l,q=>(q.a.tkl+q.a.poz)/2,false),X=EP.drib;
  M.dr[s]++;E.t+=EP.sec.drib;c.act++;d.act++;E.sup=0;const p=dribP(C,D,c,b,l,P);
  if(R()<p){M.dw[s]++;M.rt[c.p.id]+=EP.rt.drib;E.beat=1;E.nf=0;E.tr*=EP.trans.keep.carry;if(R()<EP.dec.adv&&b<3){if(b==2){M.bx[s]++;if(say&&Math.random()<.35)say(tx('dr',{n:c.p.n}),'',s)}if(b==1)M.ft[s]++;E.b=b+1}else if(l!=1)E.l=1;E.ch.push({t:'drib',a:c.i,b:E.b,l:E.l});return}
  M.rt[c.p.id]+=EP.rt.dribFail;
  /* başarısız dripling: müdahale; sert ya da geç kalan müdahale faul olur */
  const F=EP.foul,I=D.I,pf=F.dribFail*Math.pow(d.a.agr/10,F.agr)*F.t[I.t]*(1.3-F.tkl*d.a.tkl)*F.zone[b];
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
function setPiece(M,b,l,say){const E=M._e,s=E.s,C=ctxOf(M,s);E.tr=0;E.beat=0;E.nf=0;
  /* serbest vuruş: direkt şut, ceza sahasına orta ya da kısa oynayıp topu tutmak; vuran oyuncu üçünü değerlendirir */
  if(b>=2&&E.W){const D=ctxOf(M,1-s),o=1-s,W=E.W,K=E.WK,X=EP.dec,ps=C.ps.filter(q=>q.pos!='K');if(ps.length){
    const t=[...ps].sort((x,y)=>y.a.uza-x.a.uza)[0],tc=[...ps].sort((x,y)=>y.a.ort-x.a.ort)[0],tg=near(C,3,1,q=>(q.a.kaf+q.a.guc)/2*(q===tc?0:1),true),pc=crossP(C,D,tc,tg,zmaps(M)),
      sv=pg=>pg*(1-W[o][1][1])-(1-pg)*K[o],dq=dqOf(t),
      uf=l==1?sv(Math.min(.95,shotEst(C,D,t,'fk',b,l,{tr:0,beat:0,np:0}).pg*X.shotK*(X.role.shot[t.pos]??1)*Math.max(.5,1+X.bias*(t.a.uza-dq)))):-1,
      uc=pc*sv(shotEst(C,D,tg,'cornerHead',3,1,{tr:0,beat:0,np:0}).pg)+(1-pc)*(EP.cross.corner*(E.Vco?E.Vco[s]:.03)+(1-EP.cross.corner)*(EP.cross.keep*W[s][2][1]-(1-EP.cross.keep)*K[o])),
      us=W[s][b][l],T=tempOf(tc),mx=Math.max(uf,uc,us),w=[uf,uc,us].map(u=>Math.exp((u-mx)/T)),k=wsel([0,1,2],i=>w[i]);
    if(k==0){E.c=t;E.ch=[{t:'fk',a:t.i,b,l}];shoot(M,say,'fk');return}
    if(k==1){E.c=tc;E.ch=[{t:'fk',a:tc.i,b,l}];doCross(M,say,true,tg);return}}}
  E.c=near(C,b,l,q=>1,true)}
function penalty(M,say){const E=M._e;E.b=3;E.l=1;const s=E.s,C=ctxOf(M,s),t=C.ps.filter(q=>q.pos!='K').sort((x,y)=>(y.a.sog+y.a.fin)-(x.a.sog+x.a.fin))[0];
  E.c=t;E.ch.push({t:'pen',a:t.i,b:3,l:1});if(say){const D=ctxOf(M,1-s),fd=D.ps.filter(q=>q.pos=='D');say(`Penaltı! ${fd.length?G.P[fd[Math.floor(Math.random()*fd.length)].id].n+' '+ek(t.p.n,'i')+' ceza sahasında düşürdü':t.p.n+' ceza sahasında yerde kaldı'}. Topun başında ${t.p.n}.`,'',s);E.pre=M.ev[0].m+"' "+M.ev[0].t}
  shoot(M,say,'pen')}
/* ---- orta ---- */
function doCross(M,say,fk,tg){const E=M._e,s=E.s,o=1-s,C=ctxOf(M,s),D=ctxOf(M,o),c=E.c,X=EP.cross;M.cr[s]++;E.t+=EP.sec.cross;c.act++;E.sup=0;
  tg=tg||near(C,3,1,q=>(q.a.kaf+q.a.guc)/2*(q===c?0:1),true);const dd=near(D,3,1,q=>(q.a.kaf+q.a.guc)/2,false),p=crossP(C,D,c,tg,zmaps(M));
  E.ch.push({t:'cross',a:c.i,r:tg.i,b:3,l:1});
  if(R()<p){E.c=tg;E.b=3;E.l=1;M.rt[c.p.id]+=EP.rt.prog;tg.act++;
    /* ortayı alan oyuncu: ilk dokunuşta vurmak mı, topu kontrol edip pozisyonu geliştirmek mi (duran toplarda kafa) */
    if(!fk&&E.W){const X=EP.dec,Pb=presD(D,3,1,E.tr),pc=clamp(X.ctrl.p0+X.ctrl.tek*(tg.a.tek-10)-X.ctrl.pr*pRel(Pb,3,1),.15,.92),W=E.W,K=E.WK,lam=X.lam[C.I.m],
      ph=shotEst(C,D,tg,'head',3,1,{tr:E.tr,beat:0,np:E.np}).pg,uh=ph*(1-W[o][1][1])-(1-ph)*lam*K[o],ts=Math.max(E.tr,EP.cross.scr),W1=E.W1||W,/* kontrol edilen top: savunma dağınıkken ceza sahasında topa sahip olmak */uc=pc*(W[s][3][1]+ts*(W1[s][3][1]-W[s][3][1]))-(1-pc)*lam*W[o][0][1],T=tempOf(tg);
      if(R()<1/(1+Math.exp((uh-uc)/T))){M.cc=M.cc||[0,0,0,0];M.cc[s]++;if(R()<pc){M.cc[s+2]++;E.beat=0;E.nf=0;E.tr=Math.max(E.tr,EP.cross.scr);E.ch.push({t:'drib',a:tg.i,r:tg.i,b:3,l:1});return}
        const d=near(D,3,1,q=>(q.a.tkl+q.a.poz)/2,false);M.rt[d.p.id]+=EP.rt.win;turnover(M,3,1,d,say);return}}
    shoot(M,say,fk?'cornerHead':'head');return}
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
function offsideEv(M,s,rcv,say,thru){const E=M._e;E.t+=EP.sec.offside;M.rt[rcv.p.id]-=.03;
  if(say){say(tx('os',{n:rcv.p.n,t:G.T[M.t[s]].n,o:G.T[M.t[1-s]].n})+'.','',s);hlPush(M,s,{k:0,out:'off',sh:rcv.id,thru})}
  engLog(M,{m:M.min,s,e:'offside',p:rcv.id});turnover(M,3,1,null,say)}
/* ---- şut ve xG ---- */
function shoot(M,say,kind,assist){
  const E=M._e,s=E.s,o=1-s,C=ctxOf(M,s),D=ctxOf(M,o),c=E.c,b=E.b,l=E.l,X=EP.xg,S=EP.shot,gk=D.ps.find(q=>q.pos=='K');
  kind=kind||(E.thru?'thru':b==3?'box':'edge');E.sk=kind;E.sup=0;
  const Q=shotEst(C,D,c,kind,b,l,{tr:E.tr,beat:E.beat,np:E.np}),{xg,pg,k,sk,P,head}=Q;
  M.sh[s]++;M.xg[s]+=xg;M.ck[s][k]++;const KN=M.kn||(M.kn={});(KN[kind]=KN[kind]||[0,0,0])[0]++;KN[kind][1]+=xg;const KS=(M.knS||(M.knS=[{},{}]))[s];(KS[kind]=KS[kind]||[0,0,0])[0]++;KS[kind][1]+=xg;E.t+=EP.sec.shot;c.act++;
  const as=assist||(()=>{const ch=E.ch,last=ch[ch.length-1];return last&&last.r===c.i&&last.a!==c.i?C.ps.find(q=>q.i===last.a):null})();
  if(as&&as!==c)M.rt[as.p.id]+=EP.rt.key;
  /* blok, isabet ve gol olasılıkları; toplam gol olasılığı pg'ye eşit */
  const pb=(kind=='pen'||kind=='thru'||head)?0:clamp(S.block0+S.blockK*Math.min(P,2)+(b==2?S.blockEdge:0),.03,S.blockMax);
  let ot=clamp(S.ot0+S.otK*(sk-10)+(b==3?S.otBox:0)+(head?S.otHead:0)+(kind=='pen'?.35:0),.2,.95),gg=pg/((1-pb)*ot);if(gg>S.maxG){ot=Math.min(.98,pg/((1-pb)*S.maxG));gg=Math.min(S.maxG,pg/((1-pb)*ot))}
  const r=R();let out;
  if(r<pb)out='block';else if(r<pb+(1-pb)*ot)out=R()<gg?'goal':'save';else out=R()<S.post?'post':'miss';
  let pst=null;if(out=='post'){const r2=R();pst=r2<S.postReb?'reb':r2<S.postReb+S.postClr?'clr':'out'}
  else if(out=='save'&&kind!='pen'){if(R()<S.catch0+S.catchK*(gk?gk.a.kal-10:0))pst='catch';else if(R()<S.parryCorner)pst='corner';else pst=R()<S.saveReb?'reb':'clr'}
  if(out=='goal'&&kind=='thru'&&R()<.04)out='nogoal';
  const v={n:c.p.n,k:gk?gk.p.n:'kaleci',t:G.T[M.t[s]].n,o:G.T[M.t[o]].n};
  engLog(M,{m:M.min,s,e:'shot',p:c.id,kind,b,l,xg:+xg.toFixed(3),pg:+pg.toFixed(3),out});
  if(out=='goal'){M.kn[kind][2]++;M.knS[s][kind][2]++;M.g[s]++;M.ot[s]++;c.p.gls++;M.rt[c.p.id]+=EP.rt.goal;let A=null;
    if(as&&as!==c&&kind!='pen'&&kind!='fk'){A=as.p;A.ast++;M.rt[A.id]+=EP.rt.assist;(M.asl=M.asl||[]).push(A.id)}
    M.scorers.push([s,c.p.n,M.min,c.id]);M.ke&&M.ke.push([s,'g',c.p.n,M.min]);D.ps.forEach(q=>{if(q.pos=='K')M.rt[q.id]+=EP.rt.concGK*(1-xg);else if(q.pos=='D')M.rt[q.id]+=EP.rt.conc});
    if(say){v.a=A?A.n:'';const d=M.g[s]-M.g[o],hat=M.scorers.filter(q=>q[0]==s&&q[1]==c.p.n).length;
      const ctx=hat==3?'HAT-TRICK! ':d==0?'Eşitlik golü! ':d==1&&M.min>=85?'Son dakikalarda öne geçiren gol! ':d==1?'':d>=3?'Fark açılıyor! ':'';
      const body=kind=='pen'?cpick([`${c.p.n} penaltıyı köşeye yerleştirdi`,`${c.p.n} kaleciyi ters köşeye yatırdı`,`${c.p.n} penaltıyı ortadan vurdu, top ağlarda`]):kind=='fk'?cpick([`${c.p.n} serbest vuruşu barajın üstünden ağlara gönderdi`,`${c.p.n} serbest vuruştan muhteşem bir gol attı`]):tx(A&&TX['g'+k+'a']?'g'+k+'a':'g'+k,v);
      say(`${ctx}GOL! ${body[0].toLocaleUpperCase('tr')+body.slice(1)}. ${sc(M)}`,'goal',s);hlPush(M,s,{k,out:'goal',sh:c.id,as:A?A.id:null,pen:kind=='pen',reb:kind=='reb'})}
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
    hlPush(M,s,{k,out,sh:c.id,as:as&&as!==c?as.id:null,pen:kind=='pen',xg,pst,reb:kind=='reb'})}
  /* şut sonrası top */
  if(pst=='reb'){const rb=near(C,3,1,q=>q.a.poz+q.a.fin,true);E.c=rb;E.b=3;E.l=1;E.beat=0;E.thru=0;shoot(M,say,'reb');return}
  if(pst=='clr'){turnover(M,3,1,near(D,3,1,q=>q.a.poz,false),say);return}
  if(out=='save'){if(kind=='pen'||pst=='catch'){setPoss(M,o,0,1,gk,0);return}if(pst=='corner'){corner(M,say);return}}
  if(out=='block'){if(R()<S.blockCorner){corner(M,say);return}if(R()<.45){E.c=near(C,Math.max(2,b-1),l,q=>1,true);E.b=Math.max(2,b-1);E.beat=0;return}turnover(M,b,l,null,say);return}
  E.t+=EP.sec.gkick;setPoss(M,o,0,1,gk||null,0)}
/* canlı ekran için pozisyon zinciri */
function hlPush(M,s,o){if(!M.hls)return;const E=M._e,L=EP.hl;
  /* direkten dönen topun takibi aynı pozisyonun devamıdır */
  if(o.reb){const P=M.hls[M.hls.length-1];if(P&&(P.out=='post'||P.out=='save')&&P.pst=='reb'&&!P.reb){P.reb={sh:o.sh,out:o.out,t:M.ev[0]?M.ev[0].m+"' "+M.ev[0].t:''};return}}
  if(!(o.out=='goal'||o.out=='nogoal'||o.out=='post'||o.pen||(o.xg??0)>=L.big||(o.out=='save'&&(o.xg??0)>=L.save)))return;
  const H={m:M.min,s,k:o.k,pen:o.pen?1:0,sh:o.sh,as:o.as??null,out:o.out,pst:o.pst||null,kd:o.out=='off'?null:E.sk,ch:E.ch.slice(-6).map(x=>({...x})),t:M.ev[0]?M.ev[0].m+"' "+M.ev[0].t:''};if(E.pre){H.pre=E.pre;E.pre=null}M.hls.push(H)}
/* ---- karar ve uygulama ---- */
function engAct(M,say){
  const E=M._e,s=E.s,C=ctxOf(M,s);if(!E.c||!C.ps.includes(E.c))E.c=carrierAt(M,s,E.b,E.l);
  const c=E.c;if(c.pos=='K')E.b=0;
  if(E.thru){shoot(M,say,'thru');E.thru=0;return}
  const o=decide(M);if(!o){turnover(M,E.b,E.l,null,say);return}
  const held=o.k=='hold',dk=M.dk||(M.dk={}),kk=o.k=='pass'?o.ty:o.k;dk[kk]=(dk[kk]||0)+1;const dks=M.dks||(M.dks=[{},{}]);dks[E.s][kk]=(dks[E.s][kk]||0)+1;if(typeof window!='undefined'&&window.__DEC)window.__DEC(M,E,o,kk);/* test kancası: karar senaryoları (tests/decisions.py) */
  if(o.k=='pass')doPass(M,say,o);else if(o.k=='thru')doThru(M,say,o);else if(o.k=='shot')shoot(M,say);else if(o.k=='cross')doCross(M,say,false,o.tg);
  else if(o.k=='drib')doDrib(M,say);else if(o.k=='carry')doCarry(M,say);else if(o.k=='run')doRun(M,say);else if(o.k=='hold')doHold(M,say);else if(o.k=='clear')doClear(M,say);else doPassForce(M,say);
  E.held=held&&E.s==s?1:0}
/* boş alanda topla ilerleme; baskı arttıkça top kaptırma riski */
/* kaleye koşu: başarılıysa kaleciyle karşı karşıya (ara pas sonrası gibi), değilse savunmacı müdahale eder (faul olabilir) */
function doRun(M,say){const E=M._e,s=E.s,C=ctxOf(M,s),D=ctxOf(M,1-s),c=E.c,R0=runP(C,D,c,zmaps(M),E.tr);E.t+=EP.sec.drib+1;c.act++;E.sup=0;M.dr[s]++;
  if(R()<R0.p){M.dw[s]++;if(E.b<3)M.bx[s]++;E.b=3;E.l=1;E.thru=1;E.ch.push({t:'drib',a:c.i,r:c.i,b:3,l:1});M.rt[c.p.id]+=EP.rt.drib;return}
  const d=near(D,Math.min(3,E.b+1),1,q=>q.a.hiz+q.a.tkl,false);
  if(R()<R0.pf){E.thru=1;foulEv(M,1-s,d,2,1,say,true);E.thru=0;return}
  M.rt[c.p.id]+=EP.rt.dribFail;M.rt[d.p.id]+=EP.rt.win;M.tw[1-s]++;turnover(M,E.b,E.l,d,say)}
function doCarry(M,say){const E=M._e,s=E.s,D=ctxOf(M,1-s),c=E.c,b=E.b,l=E.l,X=EP.dec,P=presD(D,b,l,E.tr),p=carryP(P,presD(D,b<3?b+1:3,b<3?l:1,E.tr),b,l,b<3?b+1:3,b<3?l:1);E.t+=EP.sec.drib;c.act++;E.sup=0;
  if(R()<p){E.tr*=EP.trans.keep.carry;E.nf=0;if(b<3){E.b++;if(E.b==3)M.bx[s]++;if(E.b==2)M.ft[s]++}else E.l=1;E.ch.push({t:'drib',a:c.i,r:c.i,b:E.b,l:E.l});return}
  const d=near(D,b,l,q=>(q.a.tkl+q.a.poz)/2,false);M.rt[c.p.id]+=EP.rt.lost;M.rt[d.p.id]+=EP.rt.win;M.tw[1-s]++;turnover(M,b,l,d,say)}
/* topu tutma: vücutla korur, arkadaşlarının yerleşmesini bekler */
function doHold(M,say){const E=M._e,s=E.s,D=ctxOf(M,1-s),c=E.c,b=E.b,l=E.l,H=EP.dec.hold,P=presD(D,b,l,E.tr),pl=clamp(H.l0+H.lk*P-H.lg*((c.a.guc+c.a.tek)/2-10),.02,.6);E.t+=H.sec;c.act++;
  if(R()>=pl){E.sup=1;E.nf=0;E.tr*=EP.trans.keep.hold;return}
  const d=near(D,b,l,q=>(q.a.tkl+q.a.poz)/2,false);if(R()<H.foul*EP.foul.zone[b]){foulEv(M,1-s,d,b,l,say,false);return}
  M.rt[c.p.id]+=EP.rt.lost;M.rt[d.p.id]+=EP.rt.win;M.tw[1-s]++;turnover(M,b,l,d,say)}
/* uzaklaştırma: topu baskıdan uzağa, hava topu mücadelesine; rakip toplasa da savunma yerinde (geçiş yok) */
function doClear(M,say){const E=M._e,s=E.s,o=1-s,C=ctxOf(M,s),D=ctxOf(M,o),c=E.c,X=EP.dec.clear,tb=1+(R()<.5?1:0),tl=Math.floor(R()*3);E.t+=EP.sec.long;c.act++;E.sup=0;M.cl=M.cl||[0,0];M.cl[s]++;
  const rcv=near(C,tb,tl,q=>(q.a.kaf+q.a.guc)/2,true),dd=near(D,tb,tl,q=>(q.a.kaf+q.a.guc)/2,false),p=clamp(X.p+X.air*((rcv.a.kaf+rcv.a.guc)/2-(dd.a.kaf+dd.a.guc)/2),.15,.7);
  if(R()<p){E.c=rcv;E.b=tb;E.l=tl;E.ch.push({t:'long',a:c.i,r:rcv.i,b:tb,l:tl});return}
  if(secondBall(M,s,tb,tl,say))return;
  M.rt[dd.p.id]+=EP.rt.win;turnover(M,tb,tl,dd,say);M._e.tr=0}
/* kaleci degajı: uzun top, hava topu mücadelesi */
function doPassForce(M,say){
  const E=M._e,s=E.s,o=1-s,C=ctxOf(M,s),D=ctxOf(M,o);E.b=0;E.sup=0;const tb=1+(R()<.5?1:0),tl=Math.floor(R()*3),rcv=near(C,tb,tl,q=>(q.a.kaf+q.a.guc)/2,true),dd=near(D,tb,tl,q=>(q.a.kaf+q.a.guc)/2,false);
  M.ps[s]++;E.t+=EP.sec.long;const p=clamp(.5+.03*((rcv.a.kaf+rcv.a.guc)/2-(dd.a.kaf+dd.a.guc)/2),.2,.8);
  if(R()<p){M.pk[s]++;E.c=rcv;E.b=tb;E.l=tl;E.ch.push({t:'long',a:0,r:rcv.i,b:tb,l:tl});if(tb>=2)M.ft[s]++;return}
  if(secondBall(M,s,tb,tl,say))return;
  M.rt[dd.p.id]+=EP.rt.win;turnover(M,tb,tl,dd,say)}
function ctxRefresh(M){M._e.ctx=[engCtx(M,0),engCtx(M,1)];const E=M._e;if(E.c){const n=E.ctx[E.s].ps.find(q=>q.id==E.c.id);E.c=n||null}}
/* ---- dakika ---- */
function step(M,say){
  const prev=RM;if(M.rs==null)M.rs=M.seed=(R()*4294967296)>>>0;RM=M;
  try{stepIn(M,say)}finally{RM=prev}}
function stepIn(M,say){
  engInit(M);M.min++;if(say)M.hls=[];M.say=say||M.say;const E=M._e;
  ctxRefresh(M);{const key=JSON.stringify([M.lu,M.m,Math.floor((M.min-1)/EP.dec.every)]);if(E.wkey!==key){E.wkey=key;cornerVal(M);solveW(M)}}
  if(M.min==1||M.min==46)setPoss(M,M.min==1?0:1,1,1,carrierAt(M,M.min==1?0:1,1,1,'F'),0);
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

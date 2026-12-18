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
    T0:.0045,Tk:.05,dq:{viz:.4,sog:.35,poz:.25},
    /* yanlış algı: oyuncu güçlü olduğu becerinin başarı şansını, karar kalitesiyle arasındaki fark kadar abartır */
    bias:.031,
    /* rol eğilimi: algılanan başarı olasılığına çarpan */
    role:{shot:{D:.55,O:.9,F:1.15},drib:{D:.55,O:1,F:1.1},cross:{D:.9,O:1,F:.75},fwd:{D:.9,O:1,F:1}},
    /* taktik: mentalite risk ağırlığı (lam) ve ileri aksiyonlara istek (att); pas stili türlere istek */
    lam:[1.79,1.326,1.088,.822],att:[.92,1,1.08,1.15],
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
  drib:{base:.5,k:.012,press:.08,adv:.6,tack:[0,-.03,.04]},
  /* faul ve kart */
  foul:{box:.035,/* savunmacının kendi bölgesine göre faul eğilimi (hücum yönünde bant 0..3; kendi ceza sahası önünde daha dikkatli) */zone:[.8,1.1,.4,.035],dribFail:.18,contest:.055,agr:.7,t:[1,.72,1.25],booked:.55,tkl:.03,yellow:.17,tYellow:[1,.75,1.15],counterStop:1.8,red:.0015,dogso:.0264,pen:1,inj:.012,injHard:1.6},
  /* orta ve kafa */
  cross:{/* ortayı kontrol eden oyuncu: savunma topa dönükken yakalanır (kısa süreli dağınıklık) */scr:.6,base:.06,ort:.012,air:.02,claim:.012,corner:.1795,keep:.25,boxA:1},
  corner:{head:.1708,ort:.02,air:.02,second:.33},
  /* xG: durumsal temel değer (gösterilen beklenen gol) */
  xg:{reb:.3,box:.12,boxWide:.055,edge:.04,edgeWide:.02,thru:.28,head:.15,cornerHead:.11,fkDirect:.055,pen:.76,counter:1.35,beat:1.25,press:.3,pressCap:1.6,buildN:5,build:.6},
  /* şut sonucu: beceri, soğukkanlılık, kaleci */
  shot:{penSk:.015,penGk:.012,sk0:1.07,skK:.012,sog:.01,cond:.15,gk0:1.13,gkK:.012,block0:.06,blockK:.16,blockMax:.4,blockEdge:.08,ot0:.4,otK:.02,otBox:.08,otHead:-.05,otD0:.8,otDK:.019,otThru:.05,maxG:.92,post:.045,postReb:.3,postClr:.35,saveReb:.5,catch0:.55,catchK:.02,parryCorner:.3852,blockCorner:.321},
  /* geçiş: top kazanıldığında rakibin dağınıklığı */
  trans:{defD:.35,base:3,k:.25,deep:.4,/* geçiş üstünlüğünün aksiyondan sonra kalan payı: ileri oyun savunmayı dağınık yakalamaya devam eder, geri/yan pas ve topu bekletme savunmaya yerleşme zamanı verir */keep:{fwd:.8,lat:.5,back:.25,hold:.2,carry:.9},def:.6,fwd:2,shot:.2},
  /* kondisyon (dakika başı) */
  fat:{chase:.6,base:.36,press:.3,ment:[-.05,0,.08,.18],arrow:.15,act:.012,gk:.3,min:15},
  /* oyuncu verimi */
  eff:{spread:.5,phys:.4,conc:.7,other:.12,mor:.08,off:.9},
  /* sayısal üstünlük: sahadaki oyuncu farkı başına */
  num:{pass:.03,drib:.04,xg:.2},
  /* önde pres: rakibin kendi yarısındaki pas ve top sürme başarısını düşürür */
  press:{pass:.06,drib:.06},
  /* ev sahibi: seyirci desteği uygulamayı ve hakem kararlarını biraz etkiler */
  home:{attr:.02,card:.85},
  /* not katkıları */
  /* canlı ekranda gösterilen pozisyonlar: büyük fırsat (xG) ve önemli kurtarış eşikleri */
  /* W: pozisyon değeri tablosu (atak gol olasılığı), bu motorun kendi maçlarından öğrenildi (tests/fitw.py); satırlar bant 0..3 ve ceza sahasında sırtı dönük, sütunlar koridor */
  geo:{on:1,xt:0,W:{"W0":[[0.00094,0.00135,0.00094],[0.00202,0.00144,0.00202],[0.01021,0.01183,0.01021],[0.04223,0.13086,0.04223],[0.04156,0.01,0.04156]],"W1":[[0.00096,0.00162,0.00096],[0.00202,0.00163,0.00202],[0.01253,0.01234,0.01253],[0.08675,0.35965,0.08675],[0.04679,0.015,0.04679]],"K":0.00148}},
  hl:{big:.11,save:.1},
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
    for(const k in p.a){const sens=PHYS.has(k)?E.phys:CONC.has(k)?E.conc:E.other;a[k]=(10+(p.a[k]-10)*(E.spread??1))*off*((1-sens)+sens*cd)/* özellik farkları maç içinde biraz sıkıştırılır: sonuçlar gerçek ligdeki güç farkına göre ayarlı */*((1-E.mor/2)+E.mor*mo)*(home?1+EP.home.attr:1)}
    const arr=arK(M.ar&&M.ar[s]&&M.ar[s][i]),lane=c[0]/50,ab0=pos=='K'?0:B.att[pos]+B.ment[I.m]+(arr==1?B.arrowFwd:arr==-1?B.arrowBack:0)+(I.ta&&i==anc?B.anchor:0);
    const db0=pos=='K'?0:B.def[pos]+B.mentDef[I.m]+(I.of&&pos!='F'?B.trap:0)+(I.pr&&pos!='D'?B.press:0)+(I.ka&&pos=='F'?B.counterStay:0);
    ps.push({i,id,p,pos,a,d0:clamp((90-c[1])/70,0,1.05),w0:c[0]*.68,cond:cd,ab:Math.max(.2,ab0),db:Math.max(.1,db0),la:1+(lane-1)*W.att[I.w??1],ld:1+(lane-1)*W.def[I.w??1],arr,act:0})});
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
function setPoss(M,s,b,l,c,tr){const E=M._e;if(E.s!=s){/* önceki atağın son adımları: top kapılarak başlayan pozisyonun öncesi */E.pch=E.ch&&E.ch.length?E.ch.slice(-4).map(x=>({...x})):null;E.ch=[];E.np=0;E.bu=null;E.pid=(E.pid||0)+1}E.s=s;E.nf=0;E.b=b;E.l=l;E.c=c||carrierAt(M,s,b,l);E.tr=tr||0;E.beat=0;E.thru=0}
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
/* Expected Threat (xT): Karun Singh'in açık veriyle hesapladığı 12x8 saha değer ızgarası (topa o noktada sahip olmanın birkaç hamle içinde gole dönme olasılığı).
   Kaynak: karun.in/blog/expected-threat.html. Satırlar saha genişliği, sütunlar kendi kalemizden rakip kaleye. */
const XT=[[0.00638303,0.00779616,0.00844854,0.00977659,0.01126267,0.01248344,0.01473596,0.0174506,0.02122129,0.02756312,0.03485072,0.0379259],
[0.00750072,0.00878589,0.00942382,0.0105949,0.01214719,0.0138454,0.01611813,0.01870347,0.02401521,0.02953272,0.04066992,0.04647721],
[0.0088799,0.00977745,0.01001304,0.01110462,0.01269174,0.01429128,0.01685596,0.01935132,0.0241224,0.02855202,0.05491138,0.06442595],
[0.00941056,0.01082722,0.01016549,0.01132376,0.01262646,0.01484598,0.01689528,0.0199707,0.02385149,0.03511326,0.10805102,0.25745362],
[0.00941056,0.01082722,0.01016549,0.01132376,0.01262646,0.01484598,0.01689528,0.0199707,0.02385149,0.03511326,0.10805102,0.25745362],
[0.0088799,0.00977745,0.01001304,0.01110462,0.01269174,0.01429128,0.01685596,0.01935132,0.0241224,0.02855202,0.05491138,0.06442595],
[0.00750072,0.00878589,0.00942382,0.0105949,0.01214719,0.0138454,0.01611813,0.01870347,0.02401521,0.02953272,0.04066992,0.04647721],
[0.00638303,0.00779616,0.00844854,0.00977659,0.01126267,0.01248344,0.01473596,0.0174506,0.02122129,0.02756312,0.03485072,0.0379259]];
/* ızgara hücre merkezleri arasında doğrusal ara değer */
function xtAt(u,y){const cx=clamp(u/105*12-.5,0,11),cy=clamp(y/68*8-.5,0,7),x0=Math.floor(cx),y0=Math.floor(cy),x1=Math.min(11,x0+1),y1=Math.min(7,y0+1),fx=cx-x0,fy=cy-y0;
  return (XT[y0][x0]*(1-fx)+XT[y0][x1]*fx)*(1-fy)+(XT[y1][x0]*(1-fx)+XT[y1][x1]*fx)*fy}
/* bölge ortalamaları (bölge tabanlı seçenekler ve top kaybı için); geçiş ve sırtı dönük çarpanları motorun kendi ölçümünden */
function xtW(old){const S=[[0,0,0],[0,0,0],[0,0,0],[0,0,0]],N=[[0,0,0],[0,0,0],[0,0,0],[0,0,0]];
  for(let u=.5;u<105;u+=1)for(let y=.5;y<68;y+=1){const[b,l]=gZone(u,y);S[b][l]+=xtAt(u,y);N[b][l]++}
  const W0=S.map((r,b)=>r.map((x,l)=>x/N[b][l]));W0.push(W0[3].map((x,l)=>x*old.W0[4][l]/old.W0[3][l]));
  const W1=W0.map((r,b)=>r.map((x,l)=>x*old.W1[b][l]/old.W0[b][l]));return{W0,W1,K:xtAt(6,34)}}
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
    const ff=V=>Xc.corner*Vc+(1-Xc.corner)*(Xc.keep*V.w(2,1)-(1-Xc.keep)*lam*V.wo(0,1));add({k:'cross',tg,a:1,p,pg,ff,shotV,f:V=>p*shotV(pg,V)+(1-p)*ff(V)})}}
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
/* ===================== YEREL GEOMETRİ =====================
   Bölge modeli (değer tabloları, istatistik kayıtları) korunur. Karar anında topun etrafındaki 22 oyuncunun metre cinsinden
   konumu kurulur ve seçenekler bu konumlar üzerinden değerlendirilir.
   Çerçeve: hücum eden takıma göre u = kendi kale çizgisinden rakip kale çizgisine 0..105 m, y = 0..68 m (koridor 0 = küçük y).
   Dört ayrı adım: (1) gerçek fırsat: geometri, müdahale süreleri; (2) fark etme: görüş; (3) karar: fayda + karar kalitesi;
   (4) uygulama: teknik, hız, pas, bitiricilik. */
const GX={len:105,wid:68,boxU:88.5,boxY0:13.84,boxY1:54.16,
  /* koşu hızı (m/sn) = v0 + vK·(hız−10); topla koşu bunun vBall + vBallK·(teknik−10) katı; tepki süresi pozisyon almayla kısalır */
  v0:6.2,vK:.03,vBall:.86,vBallK:.006,react0:.3,reactK:.003,reach:1.5,tau:.4,/* pas kesme: savunmacının topun yoluna yetişme payı (sn) */icpt:{tau:.2,off:1.4,k:.28},
  /* pas: yerden hız passV + passVK·(pas−10); air metreden uzun paslar havadan */
  passV:15,passVK:.3,air:30,airV:20,airAcc:2.2,airCtrl:.12,acc0:.0008,accK:.00005,ctrlP:.06,gkShort:.96,lossMid:.5,
  /* sahne: oyunculara konum sapması (savunmada pozisyon alma kötüleştikçe büyür); en yakın savunmacı top sahibine kapanır */
  gs:{k:.72,d:6,w:.3,y:.2},mark:{r:15,k0:.2,k:.02,mid:.7,back:3},trD:{D:.35,O:.75,F:1},jitA:2,jitD:1.4,jitDK:.12,close:{r:16,f:.55,min:1.8,max:8,press:.75},
  carry:{max:20,run:32,min:4,step:1.5,stop:9,ctrl:.96,ctrlK:.006,foul:.25},
  drib:{reach:4,gap:4,cone:1.3,behind:2.5},
  /* xG: mesafe ve açı; savunmacılar şut açısını kapatır (blok), yakın savunmacı vuruşu zorlaştırır */
  xg:{a:1.0,k:.14,ang:1.2,max:.75,u0:70,dmax:35},blk:{w:1.1,p:.32,max:.7},press:{d1:1.3,d2:2.8,d3:5,f1:.5,f2:.78},
  /* fark etme: zorluk × (base − vz·görüş) */
  see:{base:1.2,vz:.05},
  crossP:{a:.6,k:.16,u0:.45,uk:.033},mo:[-6,0,4,9],turn:{a0:.45,tek:.025,pr:.35},lag:.15,/* ileri bakışta sonraki hamlenin iskontosu */look:.9};
const gN=()=>{let u=R();if(u<1e-9)u=1e-9;return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*R())};
const sigm=x=>1/(1+Math.exp(-x));
const gZone=(u,y)=>{const b=u<33?0:u<58?1:(u>=GX.boxU&&y>=GX.boxY0&&y<=GX.boxY1)?3:2;return[b,b==3?(y<27?0:y<=41?1:2):(y<22.7?0:y<=45.3?1:2)]};
const gCenter=(b,l)=>b==3?[95,[22,34,46][l]]:[[16,46,74][b],[12,34,56][l]];
const gVel=q=>GX.v0+GX.vK*(q.a.hiz-10);
const gReact=q=>Math.max(.12,GX.react0-GX.reactK*(q.a.poz-10));
/* müdahale süresi: oyuncunun (pu,py) noktasına erişip topa dokunabilmesi */
const gT=(q,pu,py,x,y)=>gReact(q)+Math.max(0,Math.hypot(x-pu,y-py)-GX.reach)/gVel(q);
const gDist=(a,u,y)=>Math.hypot(a.u-u,a.y-y);
/* takımın kendi çerçevesinde şekil (canlı görüntüdeki şekil kuralıyla aynı) */
function gShape(C,q,ub,yb,inP,line){const I=C.I,mo=GX.mo[I.m??1];
  if(q.pos=='K')return[clamp(2.5+(ub-25)*.1+(I.of?2:0),2.5,inP?18:13),34+(yb-34)*.22];
  const ud=inP?clamp(ub-34+mo,10,58):clamp(ub-24+mo*.6+(I.of?5:0)+(I.pr?4:0),8,48);
  let u=Math.min(ud+(q.d0??.5)*(inP?52:34),inP?97:84);if(inP)u=Math.min(u,line-.3+(12-q.a.poz)*.08);
  else u=Math.min(u,ub*GX.gs.k+(q.d0??.5)*GX.gs.d);/* savunma topla kalesi arasında kalır: top kaleye yaklaştıkça blok geri çekilir */
  const kw=inP?1.02:.74-GX.gs.w*clamp((30-ub)/30,0,1),ky=inP?.2:.36+GX.gs.y*clamp((30-ub)/30,0,1);/* kendi ceza sahasını savunurken blok daralır, topa kayar */
  return[u,clamp(34+((q.w0??34)-34)*kw+(yb-34)*ky,2.5,65.5)]}
/* topun konumu bölgeyle uyuşmuyorsa (duran top, bölge tabanlı aksiyon sonrası) bölge içinde bir noktaya yerleştir */
function geoSync(E){if(E.bu!=null){const z=gZone(E.bu,E.by);if(z[0]==E.b&&z[1]==E.l)return}
  const c=gCenter(E.b,E.l);for(let k=0;k<8;k++){const u=clamp(c[0]+gN()*4,1,104),y=clamp(c[1]+gN()*4,1,67),z=gZone(u,y);if(z[0]==E.b&&z[1]==E.l){E.bu=u;E.by=y;return}}E.bu=c[0];E.by=c[1]}
/* sahne: 22 oyuncunun konumu (hücum eden takımın çerçevesinde) */
function geoScene(M){const E=M._e,s=E.s,C=ctxOf(M,s),D=ctxOf(M,1-s),c=E.c,tr=E.tr||0;
  if(E.scOv){const O=E.scOv,f=(X,arr)=>arr.map(([i,u,y])=>({q:X.ps.find(q=>q.i===i),u,y})).filter(x=>x.q);const A=f(C,O.A),Dp=f(D,O.D),cp=A.find(a=>a.q===c);if(cp){E.bu=cp.u;E.by=cp.y}
    const us=Dp.map(d=>d.u).sort((a,b)=>b-a);return{s,bu:E.bu,by:E.by,A,D:Dp,line:Math.max(us.length>1?us[1]:GX.len,E.bu,52.5)}}
  const bu=E.bu,by=E.by,db=GX.len-bu,dyb=GX.wid-by;
  const Dp=D.ps.map(q=>{let[u,y]=gShape(D,q,db,dyb,false,0);
    if(tr>0&&q.pos!='K'){/* geçiş: savunma az önce hücumdaydı, şekline geri koşuyor */const h=gShape(D,q,db,dyb,true,GX.len),f=tr*(GX.trD[q.pos]??1);u+=(h[0]-u)*f*.8;y+=(h[1]-y)*f*.5}
    if(q.pos!='K'){const sg=GX.jitD+GX.jitDK*Math.max(0,12-q.a.poz);u+=gN()*sg;y+=gN()*sg}
    return{q,u:clamp(GX.len-u,1,104),y:clamp(GX.wid-y,1,67)}});
  const us=Dp.map(d=>d.u).sort((a,b)=>b-a),line=Math.max(us.length>1?us[1]:GX.len,bu,52.5);
  const A=C.ps.map(q=>{if(q===c)return{q,u:bu,y:by};let[u,y]=gShape(C,q,bu,by,true,line);u+=gN()*GX.jitA;y+=gN()*GX.jitA;return{q,u:clamp(u,1,104),y:clamp(y,1,67)}});
  /* markaj: stoper bölgesine giren hücumcuya kale tarafından yaklaşır (geçişte daha az) */
  /* adam adama yakın alan savunması: en ileri hücumcudan başlayarak her hücumcuya en yakın boşta savunmacı kale tarafından yaklaşır;
     hücuma çok oyuncu çıkaran takıma karşı savunma da sayıyı eşler (geçişte daha az) */
  {const used=new Set(),M0=GX.mark,att=A.filter(a=>a.q.pos!="K"&&a.q!==c&&a.u>bu-GX.mark.back).sort((x,y)=>y.u-x.u);
   for(const a of att){let bi=null,bd=M0.r;for(const d of Dp){if(d.q.pos=='K'||used.has(d))continue;const dd=gDist(d,a.u,a.y);if(dd<bd){bd=dd;bi=d}}
     if(!bi)continue;used.add(bi);const k=clamp((M0.k0+M0.k*bi.q.a.mar)*(bi.q.pos=='D'?1:M0.mid)*(1-tr*.7),0,.9),tu=Math.max(a.u+1.5,bi.u-3);bi.u+=(tu-bi.u)*k;bi.y+=(a.y-bi.y)*k}}
  /* top sahibine en yakın savunmacı kapanır; topun önündeyse kale tarafında durur, arkasındaysa arkadan kovalar */
  let cl=null,cd=GX.close.r;for(const d of Dp){if(d.q.pos=='K')continue;const dd=gDist(d,bu,by);if(dd<cd){cd=dd;cl=d}}
  if(cl){const K=GX.close,dn=clamp(cd*K.f*(D.I.pr?K.press:1)*(1+tr*.8)*(1+.2*gN()),K.min,K.max);let dx=(cl.u-bu)/(cd||1),dy=(cl.y-by)/(cd||1);
    if(cl.u>bu-1){const gx=GX.len-bu,gy=34-by,gl=Math.hypot(gx,gy)||1,wg=bu>=GX.boxU-6?.85:.5;dx=(1-wg)*dx+wg*gx/gl;dy=(1-wg)*dy+wg*gy/gl;const n=Math.hypot(dx,dy)||1;dx/=n;dy/=n}
    cl.u=clamp(bu+dx*dn,1,104);cl.y=clamp(by+dy*dn,1,67)}
  return{s,bu,by,A,D:Dp,line}}
/* savunmacının t saniye sonra (pu,py) noktasına doğru gelebileceği yer */
function gPred(d,pu,py,t){const r=Math.max(0,t-gReact(d.q))*gVel(d.q),dx=pu-d.u,dy=py-d.y,dd=Math.hypot(dx,dy);if(dd<=GX.reach)return{u:d.u,y:d.y,q:d.q};const m=Math.min(r,dd-GX.reach*.7);return{u:d.u+dx/dd*m,y:d.y+dy/dd*m,q:d.q}}
/* açık oyun xG: mesafe ve kale ağzının görünen açısı */
function gXG(u,y){const dx=GX.len-u,d=Math.max(1,Math.hypot(dx,y-34));if(dx<=.2)return .005;const th=Math.max(0,Math.atan2(37.66-y,dx)-Math.atan2(30.34-y,dx)),thc=2*Math.atan(3.66/d);
  return Math.min(GX.xg.max,GX.xg.a*Math.exp(-GX.xg.k*d)*Math.pow(th/thc,GX.xg.ang))}
/* şut açısını kapatan ve şutçuya baskı yapan savunmacılar */
function gShotQ(u,y,defs){let keep=1,dn=99,bl=[];const gx=GX.len-u,gy=34-y,L2=gx*gx+gy*gy;
  for(const d of defs){const dd=Math.hypot(d.u-u,d.y-y);if(dd<dn)dn=dd;if(d.u<=u+.2||L2<1)continue;const t=((d.u-u)*gx+(d.y-y)*gy)/L2;if(t<=0||t>=1)continue;
    const off=Math.hypot(d.u-(u+t*gx),d.y-(y+t*gy)),hw=.3+t*3.4,c=clamp(1-off/(hw+GX.blk.w),0,1);if(c>0){const p=GX.blk.p*c*(1-.45*t);keep*=1-p;bl.push(d.q)}}
  const P=GX.press,f=dn<=P.d1?P.f1:dn<=P.d2?P.f1+(dn-P.d1)/(P.d2-P.d1)*(P.f2-P.f1):dn<=P.d3?P.f2+(dn-P.d2)/(P.d3-P.d2)*(1-P.f2):1;
  return{x0:gXG(u,y),xg:gXG(u,y)*f,pb:Math.min(GX.blk.max,1-keep),dn,P:dn<1.5?2:dn<3?1.2:dn<5?.6:0,bl}}
/* bitiricilik ve kaleci: toplam gol olasılığı (blok dahil) */
function gPG(c,D,Q,u,kind){const S=EP.shot,gk=D.ps.find(q=>q.pos=='K'),edge=u<GX.boxU,sk=edge?c.a.uza:c.a.fin,one=kind=='thru';
  const kal=gk?(one?(gk.a.kal+gk.a.cik)/2:gk.a.kal)*(gk.p.pos=='K'?1:.4):3;
  return clamp((1-Q.pb)*Q.xg*(S.sk0+S.skK*sk)*(1+S.sog*(c.a.sog-10)*Math.min(1,Q.P))*(S.gk0-S.gkK*kal),.002,.95)}
let gCross=0;const gCrossF=dn=>clamp(GX.crossP.a+GX.crossP.k*dn,GX.crossP.a,1),gCrossU=u=>clamp(GX.crossP.u0+GX.crossP.uk*(u-70),GX.crossP.u0,1.1);/* derinden orta daha az isabetli *//* baskı altındaki orta: bloklanır, isabet düşer */
const gTurn=(c,dn)=>clamp(GX.turn.a0+GX.turn.tek*(c.a.tek-10)-GX.turn.pr*Math.max(0,3-dn),.1,.95);
/* serbest koridor: başlangıçtan h yönünde, kimse yetişemeden gidilebilecek mesafe ve en dar zaman payı */
function gCorr(G,q,u0,y0,hx,hy,vmax,smax,excl){const v=gVel(q)*vmax,defs=G.D;let L=0,mg=9;
  for(let s=GX.carry.step;s<=smax;s+=GX.carry.step){const u=u0+hx*s,y=y0+hy*s;if(u>104.5||y<1||y>67)break;const tc=s/v+GX.lag;let m=9;
    for(const d of defs){if(d===excl)continue;if(d.q.pos=='K'&&!(u>=GX.boxU-2&&y>GX.boxY0-3&&y<GX.boxY1+3))continue;const x=gT(d.q,d.u,d.y,u,y)-tc;if(x<m)m=x}
    if(m<=0)break;L=s;if(m<mg)mg=m}
  return{L,mg}}
/* bir noktada topa sahip olmanın değeri: bölge değeri ya da (hücum bölgesinde) o noktadan şut fırsatı; savunmacılar o ana kadar yaklaşır */
function gVal(G,D,V,shotV,r,pu,py,t,tn,nf,excl,look){const[b,l]=gZone(pu,py);let v=V.w(b,l,tn,nf&&b==3?1:0),sh=null,ah=null;if(V.xt)v*=xtAt(pu,py)/V.wo(b,l);/* nokta değeri: xT ızgarası, geçiş/sırtı dönük çarpanı bölgeden */
  const defs=G.D.filter(d=>d!==excl).map(d=>gPred(d,pu,py,t)),fd=defs.filter(d=>d.q.pos!='K');
  if(pu>=GX.xg.u0&&Math.hypot(GX.len-pu,34-py)<=GX.xg.dmax){const Q=gShotQ(pu,py,fd),one=Q.dn>4&&Q.pb<.05&&pu>=GX.boxU-6,pg=gPG(r,D,Q,pu,one?'thru':''),
    pt=nf?gTurn(r,Q.dn):1,sv=shotV(pg)*pt+(1-pt)*.5*v;if(sv>v){v=sv;sh={pg,one,xg:Q.xg,pb:Q.pb,dn:Q.dn}}}
  if(gCross&&pu>=70&&(py<20||py>48)&&!nf){let dn=99;for(const d of fd){if(d.u<pu-1)continue;const x=Math.hypot(d.u-pu,d.y-py);if(x<dn)dn=x}const cv=gCross(dn,pu);if(cv>v){v=cv;sh=sh||null}}
  /* bir adım ileri bakış: oradan serbest koridorla ilerlenebiliyorsa (alan) varılacak noktanın değeri */
  if(look!==false&&!nf){const vC=GX.vBall+GX.vBallK*(r.a.tek-10),tx=Math.max(pu+2,GX.boxU+4),ty=clamp(py,22,46),hx0=tx-pu,hy0=ty-py,n=Math.hypot(hx0,hy0)||1,G2={D:defs};
    const K=gCorr(G2,r,pu,py,hx0/n,hy0/n,vC,Math.min(GX.carry.max,Math.max(0,Math.hypot(GX.len-pu,34-py)-GX.carry.stop)));
    if(K.L>=GX.carry.min){const s=K.L-.5,au=pu+hx0/n*s,av=py+hy0/n*s,p=sigm((K.mg+.25)/GX.tau),w=gVal(G2,D,V,shotV,r,au,av,s/(gVel(r)*vC),tn*EP.trans.keep.carry,0,null,false),la=GX.look*p*w.v;
      if(la>v){v=la;ah={L:+s.toFixed(1),v:+w.v.toFixed(4)}}}}
  return{v,b,l,sh,ah}}
/* --- seçenekler --- */
function geoOpts(M,G,V){const E=M._e,s=E.s,C=ctxOf(M,s),D=ctxOf(M,1-s),c=E.c,X=EP.dec,I=C.I,bu=G.bu,by=G.by,[b,l]=gZone(bu,by),tr=E.tr||0,F=EP.foul;
  const lead=M.g[s]-M.g[1-s],late=M.min>=X.state.late,lam=X.lam[I.m]*(late&&lead>0?X.state.leadLam:late&&lead<0?X.state.trailLam:1),att=X.att[I.m]*(late&&lead<0?X.state.trailFwd:1);
  const rl=(t,p)=>(X.role[t]&&X.role[t][p])??1,KP=EP.trans.keep,st=X.style[I.p]||{},shotV=pg=>pg*(1-V.wo(1,1))-(1-pg)*lam*V.woK;
  let dis=0;for(const q of C.ps)if(q.pos!='K')dis+=Math.max(0,q.ab-q.db)*(1.3-.025*q.a.cal);const tr0=clamp((dis-EP.trans.base)*EP.trans.k,0,1);
  const rk=bb=>lam*(1+X.trRisk*tr0*(bb>=2?1:EP.trans.deep)),loss=(u,y)=>{const z=gZone(u,y);return rk(z[0])*V.mir(z[0],z[1])};
  const disc=nb=>c.ab==null?1:Math.exp(-X.disc*Math.max(0,nb-c.ab-1)),see=d=>clamp(1-d*(GX.see.base-GX.see.vz*c.a.viz),.03,1);
  const defs=G.D.filter(d=>d.q.pos!='K'),me=G.A.find(a=>a.q===c)||{u:bu,y:by},O=[];
  let dn=99,dNear=null;for(const d of defs){const x=gDist(d,bu,by);if(x<dn){dn=x;dNear=d}}
  const pz=gZone(bu,by),here=V.w(pz[0],pz[1],tr,E.nf?1:0);
  const nm=q=>q.p?q.p.n:'?',f1=x=>+x.toFixed(1),f3=x=>+x.toFixed(3);
  /* 1) şut */
  if(bu>=GX.xg.u0&&Math.hypot(GX.len-bu,34-by)<=GX.xg.dmax){const Q=gShotQ(bu,by,defs),one=Q.dn>4&&Q.pb<.05&&bu>=GX.boxU-6,kind=one?'thru':bu>=GX.boxU&&by>=GX.boxY0&&by<=GX.boxY1?'box':'edge',
    pg=gPG(c,D,Q,bu,kind),pt=E.nf&&b==3?gTurn(c,Q.dn):1,pp=Math.min(.95,pg*rl('shot',c.pos)*att);
    O.push({k:'gshot',kind,lab:'şut'+(one?' (kaleciyle karşı karşıya)':''),pSee:1,p:pt,pg,u:pt*shotV(pp)-(1-pt)*loss(bu,by),
      info:{xg:f3(Q.x0),xgBaskı:f3(Q.xg),blok:f3(Q.pb),enYakın:f1(Q.dn),dönme:E.nf?f3(pt):null,açıyıKapatan:Q.bl.map(nm)},ov:{xg:(1-Q.pb)*Q.xg,pg,pb:Q.pb,P:Q.P,su:bu,sv:by,turn:pt}})}
  /* 2) boş alanda topla ilerleme / kaleye koşu: yön başına serbest koridor */
  if(c.pos!='K'){const vC=GX.vBall+GX.vBallK*(c.a.tek-10),heads=[[GX.len-bu,34-by,'kaleye'],[1,0,'düz'],[Math.max(2,GX.boxU+4-bu),clamp(by,22,46)-by,'ceza sahasına']],seen=[];
    for(const[hx0,hy0,nmH]of heads){const n=Math.hypot(hx0,hy0)||1,hx=hx0/n,hy=hy0/n;if(seen.some(a=>Math.abs(a[0]*hy-a[1]*hx)<.12&&a[0]*hx+a[1]*hy>0))continue;seen.push([hx,hy]);
      const smax0=Math.min(nmH=='kaleye'?GX.carry.run:GX.carry.max,60);let smax=0;for(let x=GX.carry.step;x<=smax0;x+=GX.carry.step){const pu=bu+hx*x,pv=by+hy*x;if(Math.hypot(GX.len-pu,34-pv)<GX.carry.stop||pu>103)break;smax=x}const K0=gCorr(G,c,bu,by,hx,hy,vC,smax+1);
      if(K0.L<GX.carry.min){O.push({k:'gcarry',lab:'top sürme '+nmH,elim:'koridor kapalı ('+f1(K0.L)+' m serbest)',u:-1,p:0,pSee:0});continue}
      const sE=Math.min(K0.L-.5,smax),tu=bu+hx*sE,tv=by+hy*sE,K1=gCorr(G,c,bu,by,hx,hy,vC,sE),tE=sE/(gVel(c)*vC)+GX.lag,
        ctrl=clamp(GX.carry.ctrl+GX.carry.ctrlK*(c.a.tek-10),.85,.99),p=sigm((K1.mg+.25)/GX.tau)*ctrl,Vn=gVal(G,D,V,shotV,c,tu,tv,tE,tr*KP.carry,0,null),[nb]=gZone(tu,tv),
        pf=GX.carry.foul*F.dribFail*F.zone[b],pp=p*disc(nb),run=!!(Vn.sh&&Vn.sh.one),df=.08+(sE>15?.12:0)+(nmH=='düz'?0:.05);
      O.push({k:'gcarry',run,lab:(run?'kaleye koşu (karşı karşıya)':'top sürme')+' '+nmH+' '+f1(sE)+' m',tu,tv,tE,p,pSee:see(df),vn:Vn.v,
        u:pp*Vn.v+(1-pp)*(pf*here-(1-pf)*loss(bu,by)),info:{serbest:f1(K0.L),zamanPayı:f3(K1.mg),varış:[f1(tu),f1(tv)],şutDeğeri:Vn.sh?f3(Vn.sh.pg):null}})}}
  /* 3) adam geçme: önünde (kaleye doğru) müdahale mesafesinde bir savunmacı varsa */
  if(c.pos!='K'&&dNear){const gx=GX.len-bu,gy=34-by,gl=Math.hypot(gx,gy)||1;let bd=null,bdd=GX.drib.reach;
    for(const d of defs){const x=gDist(d,bu,by);if(x>bdd)continue;const cos=((d.u-bu)*gx+(d.y-by)*gy)/((x||1)*gl);if(cos<Math.cos(GX.drib.cone))continue;bdd=x;bd=d}
    if(!bd)O.push({k:'gdrib',lab:'adam geçme',elim:'önünde müdahale mesafesinde rakip yok',u:-1,p:0,pSee:0});
    else{const d=bd.q,cov=defs.filter(x=>x!==bd&&gDist(x,bd.u,bd.y)<3.5).length,Xd=EP.drib,
      p=lgs(Xd.base,Xd.base+Xd.k*((.5*c.a.tek+.35*c.a.hiz+.15*c.a.guc)-(.42*d.a.tkl+.28*d.a.poz+.15*d.a.hiz+.1*d.a.guc+.05*d.a.agr))-Xd.press*cov-Xd.tack[D.I.t]+EP.num.drib*(nOut(C)-nOut(D)))*(E.nf?gTurn(c,bdd):1);/* sırtı dönükse önce markajını dönerek geçmeli */
      let gp=GX.drib.gap;while(gp>0&&Math.hypot(GX.len-(bd.u+gx/gl*gp),34-(bd.y+gy/gl*gp))<GX.carry.stop)gp-=1;const tu=clamp(bd.u+gx/gl*Math.max(gp,0),1,104),tv=clamp(bd.y+gy/gl*Math.max(gp,0),1,67),tE=Math.hypot(tu-bu,tv-by)/(gVel(c)*.8)+.4,
        Vn=gVal({D:G.D.map(x=>x===bd?{q:x.q,u:tu-GX.drib.behind,y:tv}:x)},D,V,shotV,c,tu,tv,tE,tr*KP.carry,0,null),[nb]=gZone(tu,tv),pf=Math.min(.9,F.dribFail*Math.pow(d.a.agr/10,F.agr)*F.t[D.I.t]*(1.3-F.tkl*d.a.tkl)*F.zone[b]),
        pp=Math.min(.95,p*rl('drib',c.pos)*att*disc(nb));
      O.push({k:'gdrib',lab:'adam geçme: '+nm(d)+(cov?' (+'+cov+' yardımcı)':''),d,tu,tv,p,pSee:1,vn:Vn.v,u:pp*Vn.v+(1-pp)*(pf*(b==3?shotV(EP.xg.pen):here)-(1-pf)*loss(bu,by)),
        info:{rakip:nm(d),mesafe:f1(bdd),yardımcı:cov,varış:[f1(tu),f1(tv)]}})}}
  /* 4) pas: her takım arkadaşı ayrı; ayağa ya da önündeki boşluğa */
  const vb=GX.passV+GX.passVK*(c.a.pas-10),pr=Math.max(0,(2.5-dn)/2.5);
  for(const a of G.A){if(a.q===c)continue;const gk=a.q.pos=='K';if(gk&&b>1)continue;
    const ofs=a.u>G.line+.1&&a.u>bu;
    const tgts=[[a.u,a.y,false]];if(!gk&&a.u>bu-5&&!ofs){const hx0=GX.len-a.u,hy0=34-a.y,n=Math.hypot(hx0,hy0)||1,K=gCorr(G,a.q,a.u,a.y,hx0/n,hy0/n,1,24);if(K.L>=6){const ld=Math.min(K.L*.7,18);tgts.push([a.u+hx0/n*ld,a.y+hy0/n*ld,true])}}
    for(const[tu,tv,lead]of tgts){const dist=Math.hypot(tu-bu,tv-by);if(dist<3)continue;const ty=tu<bu-3?'back':lead&&tu>G.line?'thru':dist>GX.air?'long':tu>bu+5?'prog':'short',lab=(lead?'boşluğa pas → ':'pas → ')+nm(a.q)+' ('+a.q.pos+')';
      if(ofs){O.push({k:'gpass',lab,elim:'ofsayt pozisyonunda',u:-1,p:0,pSee:0});continue}
      const air=dist>GX.air,tR=gReact(a.q)*.6+Math.max(0,Math.hypot(tu-a.u,tv-a.y)-.5)/gVel(a.q);let tB=air?dist/GX.airV+.4:dist/vb;if(lead&&tR>tB)tB=tR;const vEff=dist/tB;
      let keep=1,iw=null,ip=0,iu=tu,iv=tv;
      if(!air){for(const d of G.D){let m=9,mu=tu,mv=tv;if(d.q.pos=='K'&&tu<GX.boxU-1)continue;for(let x=2;x<=dist;x+=1.5){const k=x/dist,pu=bu+(tu-bu)*k,pv=by+(tv-by)*k,mm=gT(d.q,d.u,d.y,pu,pv)-x/vEff;if(mm<m){m=mm;mu=pu;mv=pv}}
        const mT=gT(d.q,d.u,d.y,tu,tv)-tB;if(mT<m){m=mT;mu=tu;mv=tv}const pi=clamp(sigm((-m-GX.icpt.off)/GX.icpt.tau)*(GX.icpt.k+.005*(d.q.a.poz-10)),0,.95);keep*=1-pi;if(pi>ip){ip=pi;iw=d;iu=mu;iv=mv}}}
      else{for(const d of G.D){const m=tR-gT(d.q,d.u,d.y,tu,tv),pc=sigm(m/GX.tau);if(pc<.02)continue;const pw=clamp(.5+.03*((a.q.a.kaf+a.q.a.guc)/2-(d.q.a.kaf+d.q.a.guc)/2),.15,.85),pi=pc*(1-pw);keep*=1-pi;if(pi>ip){ip=pi;iw=d;iu=tu;iv=tv}}}
      const acc=clamp(1-dist*(GX.acc0+GX.accK*(20-c.a.pas))*(air?GX.airAcc:1)-pr*.08,.3,.99);
      let mR=9;for(const d of G.D){const x=gT(d.q,d.u,d.y,tu,tv)-tB;if(x<mR)mR=x}const ctrl=clamp(.985+.003*(a.q.a.tek-10)-GX.ctrlP*sigm((1-mR)/.5)-(air?GX.airCtrl:0),.4,.99);
      const ofr=lead&&tu>G.line?clamp(.3*(1-(G.line-a.u)/2),0,.3):0,p=acc*keep*ctrl,[tb]=gZone(tu,tv),fwd=tu>bu+3,tn=tr*(fwd?KP.fwd:Math.abs(tu-bu)<=3?KP.lat:KP.back);
      let nf=0;if(tb==3&&!lead&&tu>bu-1){let dnR=99;for(const d of defs){const q=gPred(d,tu,tv,tB),x=Math.hypot(q.u-tu,q.y-tv);if(x<dnR)dnR=x}if(dnR<2.5)nf=1}
      const Vn=gk?{v:V.K,sh:null}:gVal(G,D,V,shotV,a.q,tu,tv,tB,tn,nf,null),pp=Math.min(.99,p*(st[ty=='thru'?'thru':ty]??1)*(fwd?att*rl('fwd',c.pos):1));
      const df=dist/45+(lead?.25:0)+(ty=='thru'?.15:0)+(keep<.6?.2:0)+(tu<bu-5?.05:0);
      const sb=air?secondP(C,D,tb,gZone(tu,tv)[1]):0,fl=sb*V.w(tb,gZone(tu,tv)[1],tr*KP.lat)-(1-sb)*loss(iu,iv);/* havadan topta kaybedilen topun bir kısmı ikinci topta geri kazanılır */
      O.push({k:'gpass',ty,lab,rcv:a.q,tu,tv,lead,air,nf,p,ofr,pSee:see(df),vn:Vn.v,u:(1-ofr)*(pp*Vn.v+(1-pp)*fl)-ofr*lam*V.wo(0,1),iw:iw&&iw.q,iu,iv,
        info:{ofsaytRiski:ofr?f3(ofr):0,mesafe:f1(dist),havadan:air,isabet:f3(acc),koridor:f3(keep),kesen:iw?nm(iw.q):null,kontrol:f3(ctrl),varış:[f1(tu),f1(tv)],sırtıDönük:!!nf,şutDeğeri:Vn.sh?f3(Vn.sh.pg):null}})}}
  return{O,b,l,dn,dNear,here}}
/* geometrik karar günlüğü (test ve hata ayıklama): seçenekler, olasılıklar, faydalar, elenenler ve seçimin nedeni */
function geoLog(M,G,R0,A,u,pick,T){const E=M._e,c=E.c,f1=x=>+x.toFixed(1);
  const opts=R0.all.map(o=>({seçenek:o.lab||o.k,görüldü:o.elim?false:o.seen!==false,görmeOlasılığı:o.pSee!=null?+o.pSee.toFixed(2):null,başarı:o.p!=null?+o.p.toFixed(3):null,
    sonrakiDeğer:o.vn!=null?+o.vn.toFixed(4):null,fayda:o.u!=null&&!o.elim?+o.u.toFixed(4):null,elendi:o.elim||(o.seen===false?'fark edilmedi (görüş)':null),...(o.info?{ayrıntı:o.info}:{})}));
  const ch=A[pick],best=A.reduce((x,o,k)=>u[k]>u[x]?k:x,0);
  return{dk:M.min,oyuncu:c.p?c.p.n:'?',mevki:c.pos,top:[f1(G.bu),f1(G.by)],bölge:[E.b,E.l],geçiş:+(E.tr||0).toFixed(2),sırtıDönük:!!E.nf,
    yakınRakipler:G.D.filter(d=>d.q.pos!='K').map(d=>({ad:d.q.p.n,m:f1(gDist(d,G.bu,G.by))})).sort((a,b)=>a.m-b.m).slice(0,3),
    seçenekler:opts.sort((x,y)=>(y.fayda??-9)-(x.fayda??-9)),seçilen:ch.lab||ch.k,
    neden:pick===best?'en yüksek fayda':'karar belirsizliği: en iyisi '+(A[best].lab||A[best].k)+' (fark '+((u[best]-u[pick])*1000).toFixed(1)+'‰, sıcaklık '+(T*1000).toFixed(1)+'‰)'}}

/* senaryo testi: verilen konumlarla aynı durumda n kez karar verdirir (tests/geo_scenarios.py) */
function geoTest(M,sp,n){const E=M._e,s=sp.s||0;E.s=s;const C=ctxOf(M,s),D=ctxOf(M,1-s);
  const pick=(X,list,rest)=>{const used=new Set(),out=[];for(const r of list){const q=X.ps.find(q=>!used.has(q)&&(r.i!=null?q.i===r.i:q.pos==r.pos));if(!q)continue;used.add(q);if(r.a)q.a={...q.a,...r.a};out.push([q.i,r.u,r.y]);if(r.car)E.c=q}
    let k=0;for(const q of X.ps)if(!used.has(q)){const p=q.pos=='K'?rest.K:rest.o[k++%rest.o.length];out.push([q.i,p[0],p[1]])}return out};
  const A=pick(C,sp.A,sp.restA),Dl=pick(D,sp.D,sp.restD);E.scOv={A,D:Dl};const cp=A.find(x=>x[0]===E.c.i);E.bu=cp[1];E.by=cp[2];const z=gZone(E.bu,E.by);E.b=z[0];E.l=z[1];
  const T={};let log=null;for(let k=0;k<n;k++){E.tr=sp.tr||0;E.nf=sp.nf||0;E.beat=0;E.held=0;M.dbg=k==0;M.dbgLog=[];const o=decide(M);if(k==0)log=M.dbgLog[0];
    const key=!o?'yok':o.k=='gshot'?'şut':o.k=='gcarry'?(o.run?'kaleye koşu':'top sürme'):o.k=='gdrib'?'adam geçme':o.k=='gpass'?'pas:'+(o.tu<E.bu-3?'geri':o.tu>E.bu+3?'ileri':'yan')+':'+o.rcv.pos+(o.lead?'(boşluğa)':''):o.k;T[key]=(T[key]||0)+1}
  E.scOv=null;M.dbg=0;for(const k in T)T[k]=+(T[k]/n).toFixed(3);return{dağılım:T,günlük:log}}
function decide(M){
  {const E=M._e;if(EP.geo.on&&E.c&&E.c.pos!='K'&&!M.noGeo){geoSync(E);E.G=geoScene(M);E.gsnap={bu:+E.bu.toFixed(1),by:+E.by.toFixed(1),A:E.G.A.map(a=>[a.q.i,+a.u.toFixed(1),+a.y.toFixed(1)]),D:E.G.D.map(d=>[d.q.i,+d.u.toFixed(1),+d.y.toFixed(1)])}}else E.G=null}
  const E=M._e,s=E.s,C=ctxOf(M,s),D=ctxOf(M,1-s),c=E.c,b=E.b,l=E.l,Z=zmaps(M),X=EP.dec;
  const mates=C.ps.filter(q=>q!==c&&q.pos!='K');
  const pickR=(tb,tl,ex)=>{const z=tb*3+tl;if(!mates.length||Math.max(...mates.map(q=>q.ka[z]))<X.occ)return null;return wsel(mates,q=>q.ka[z]**2*(1+.02*q.a.tek)*(ex?ex(q):1))};
  const O=evalOpts({M,C,D,c,b,l,Z,st:{tr:E.tr,beat:E.beat,np:E.np,nf:E.nf||0},rcvAt:pickR,tgAt:()=>mates.length?near(C,3,1,q=>(q.a.kaf+q.a.guc)/2*(q===c?0:1),true):null,
    held:!!E.held,late:M.min>=X.state.late,lead:M.g[s]-M.g[1-s],Vco:E.Vco?E.Vco[s]:.03});
  /* seçenek o an var mı (boşta arkadaş, koşu): olasılığına göre */
  /* şut penceresi aynı durumda (aynı oyuncu, aynı bölge, adam geçmeden) kalıcıdır: topu bekletmek kapanan açıyı açmaz */
  const swk=E.s+'|'+b+'|'+l+'|'+(c.p?c.p.id:c.i)+'|'+(E.beat||0)+'|'+(E.nf||0);if(E.swk!==swk){E.swk=swk;E.swr=R()}
  const W=E.W,W1=E.W1||E.W,K=E.WK,V={w:(bb,ll,tn,nf)=>{const r=nf&&bb==3&&W[s][4]?4:bb;return W[s][r][ll]+(tn||0)*(W1[s][r][ll]-W[s][r][ll])},K:K[s],wo:(bb,ll)=>W[1-s][bb][ll],woK:K[1-s],mir:(bb,ll)=>mirW(W[1-s],bb,ll)};
  if(EP.geo.on&&c.pos!='K'&&!M.noGeo){const Wg=EP.geo.xt?(EP.geo.WX||(EP.geo.WX=xtW(EP.geo.W))):EP.geo.W;if(Wg){V.xt=!!EP.geo.xt;/* pozisyon değerleri: bu motorun kendi maçlarından öğrenilmiş genel tablo (iki takım için aynı) */
      V.w=(bb,ll,tn,nf)=>{const r=nf&&bb==3?4:bb;return Wg.W0[r][ll]+(tn||0)*(Wg.W1[r][ll]-Wg.W0[r][ll])};V.K=Wg.K;V.wo=(bb,ll)=>Wg.W0[bb][ll];V.woK=Wg.K;V.mir=(bb,ll)=>mirW(Wg.W0,bb,ll)}
    /* geometrik değerlendirme: bölge tabanlı yalnızca orta, topu koruma ve uzaklaştırma */
    const G=E.G;let dn0=99;for(const d of G.D)if(d.q.pos!='K'&&d.u>=G.bu-1){const x=Math.hypot(d.u-G.bu,d.y-G.by);if(x<dn0)dn0=x}
    const oc=O.find(o=>o.k=='cross');gCross=oc?(oc.ff?((dn,pu)=>{const pc=Math.min(.9,oc.p*gCrossF(dn)*gCrossU(pu));return pc*oc.shotV(oc.pg,V)+(1-pc)*oc.ff(V)}):((dn,pu)=>oc.f(V)*gCrossF(dn)*gCrossU(pu))):0;/* ortanın değeri seçenekteki ile aynı hesap: oradan ortaya devam */
    const R0=geoOpts(M,G,V);gCross=0;const Oz=O.filter(o=>o.k=='cross'||o.k=='hold'||o.k=='clear'&&(E.b==0||E.b==1&&R0.dn<2)).map(o=>({...o,lab:{cross:'orta',hold:'topu koru / destek bekle',clear:'uzaklaştır'}[o.k],pSee:1,u:o.k=='cross'?(o.ff?(()=>{const pc=Math.min(.9,o.p*gCrossF(dn0)*gCrossU(G.bu));return pc*o.shotV(o.pg,V)+(1-pc)*o.ff(V)})():o.f(V)*gCrossF(dn0)*gCrossU(G.bu)):o.k=='hold'&&E.nf?o.f({...V,w:(bb,ll,tn)=>V.w(bb,ll,tn,1)}):o.f(V)}));/* sırtı dönük oyuncu topu korusa da dönmüş sayılmaz */
    const all=[...R0.O,...Oz];for(const o of all){if(o.elim)continue;o.seen=o.pSee>=1||R()<o.pSee}
    const A=all.filter(o=>!o.elim&&o.seen);if(!A.length)return null;const T=tempOf(c);let mx=-1e9;const u=A.map(o=>{if(o.u>mx)mx=o.u;return o.u});
    const pick=wsel(A.map((o,k)=>k),k=>Math.exp((u[k]-mx)/T));if(M.dbg)(M.dbgLog=M.dbgLog||[]).push(geoLog(M,G,{all},A,u,pick,T));return A[pick]}
  const A=O.filter(o=>o.a>=1||(o.k=='shot'?E.swr<o.a:R()<o.a));if(!A.length)return null;
  const T=tempOf(c);let mx=-1e9;const u=A.map(o=>{const x=o.f(V);if(x>mx)mx=x;return x});
  const i=wsel(A.map((o,k)=>k),k=>Math.exp((u[k]-mx)/T));return A[i]}
/* ---- pas uygulaması ---- */
function doPass(M,say,o){
  const E=M._e,s=E.s,C=ctxOf(M,s),D=ctxOf(M,1-s),c=E.c,b=E.b,l=E.l,Z=zmaps(M),P=Z.PD[b][l],geo=o.k=='gpass',ty=o.ty,gz=geo?gZone(o.tu,o.tv):null,tb=geo?gz[0]:o.tb,tl=geo?gz[1]:o.tb==0&&o.rcv.pos=='K'?1:o.tl,rcv=o.rcv;
  M.ps[s]++;E.t+=ty=='long'?EP.sec.long:EP.sec.pass;E.sup=0;
  if(R()<(geo?o.ofr:offProgP(D,rcv,ty,tb))){M.os[s]++;offsideEv(M,s,rcv,say);return}
  let p=geo?o.p:passP(M,C,D,c,b,l,P,ty,tb,tl,rcv,Z),o2=1-s;if(!geo&&c.pos=='K'&&ty!='long')p=Math.max(p,GX.gkShort);/* kalecinin baskısız kısa dağıtımı nadiren kaybedilir */
  const ST=M.gst||(M.gst=[{},{}]),sk=(geo?(o.air?'air':'gnd'):'z')+(ty=='thru'?'T':'');ST[s][sk]=ST[s][sk]||[0,0,0];ST[s][sk][0]++;
  if(R()<p){ST[s][sk][1]++;if(geo){E.bu=o.tu;E.by=o.tv}M.pk[s]++;E.np=(E.np||0)+1;M.rt[c.p.id]+=ty=='prog'||ty=='long'?EP.rt.prog:EP.rt.pass;E.ch.push({t:ty,a:c.i,r:rcv.i,b:tb,l:tl});
    if(tb>=2&&b<2)M.ft[s]++;if(tb==3&&b<3)M.bx[s]++;E.c=rcv;E.nf=tb==3&&b<3?1:0;if(geo)E.nf=o.nf;E.b=tb;E.l=tl;E.thru=0;rcv.act++;E.tr*=tb>b?EP.trans.keep.fwd:tb==b?EP.trans.keep.lat:EP.trans.keep.back;
    /* baskı altında top alma: ikili mücadele, faul olabilir */
    const pt=presD(D,tb,tl,E.tr);if(pt>1.2&&R()<EP.foul.contest*Math.min(pt,2.5)*EP.foul.zone[tb]){const f=near(D,tb,tl,q=>q.a.agr,false);foulEv(M,o2,f,tb,tl,say,false)}
    return}
  if((ty=='long'||geo&&o.air)&&secondBall(M,s,tb,tl,say)){ST[s][sk][2]++;return}
  if(geo&&o.iw){const iz=gZone(o.iu,o.iv);E.bu=o.iu;E.by=o.iv;M.rt[c.p.id]+=EP.rt.lost;M.rt[o.iw.p.id]+=EP.rt.win;M.tw[o2]++;turnover(M,iz[0],iz[1],o.iw,say);return}
  if(geo){/* isabetsiz pas topu hedefe değil yolun ortasında kaybettirir: kendi kalesine doğru paslar ceza sahasında değil önünde kesilir */const f=o.tu<E.bu?GX.lossMid:1,mu=E.bu+(o.tu-E.bu)*f,mv=E.by+(o.tv-E.by)*f,mz=gZone(mu,mv);E.bu=mu;E.by=mv;M.rt[c.p.id]+=EP.rt.lost;const w=near(D,mz[0],mz[1],q=>(q.a.poz+q.a.tkl+q.a.mar)/3,false);M.rt[w.p.id]+=EP.rt.win;M.tw[o2]++;turnover(M,mz[0],mz[1],w,say);return}
  M.rt[c.p.id]+=EP.rt.lost;const w=near(D,tb,tl,q=>(q.a.poz+q.a.tkl+q.a.mar)/3,false);M.rt[w.p.id]+=EP.rt.win;M.tw[o2]++;turnover(M,tb,tl,w,say)}
/* ara pas: ofsayt kontrolü, sonra koşucu ile savunma hattının hız yarışı */
function doThru(M,say,o){const E=M._e,s=E.s,C=ctxOf(M,s),D=ctxOf(M,1-s),c=E.c,rcv=o.rcv,T=thruP(C,D,c,rcv);
  M.ps[s]++;E.t+=EP.sec.pass;E.sup=0;
  if(R()<T.off){M.os[s]++;offsideEv(M,s,rcv,say,true);return}
  E.ch.push({t:'thru',a:c.i,r:rcv.i,b:3,l:1});
  if(R()<T.ps){M.pk[s]++;M.rt[c.p.id]+=EP.rt.prog;E.c=rcv;E.b=3;E.l=1;E.thru=1;M.bx[s]++;rcv.act++;return}
  const ld=D.ps.filter(q=>q.pos=='D'),w=wsel(ld.length?ld:D.ps,q=>q.a.hiz+q.a.poz);M.rt[w.p.id]+=EP.rt.win;M.tw[1-s]++;turnover(M,3,1,w,say)}
/* top kaybı: kazanan takım için geçiş fırsatı = kaybeden takımın ne kadar ileride olduğu */
function turnover(M,b,l,w,say){const E=M._e,s=E.s,o=1-s,C=ctxOf(M,s);
  /* top kaybı noktası: fiziksel konum biliniyorsa oradan (rakibin çerçevesine aynalanır) */
  if(E.bu==null||gZone(E.bu,E.by)+''!=[b,l]+''){const g=gCenter(b,l);E.bu=clamp(g[0]+gN()*3,1,104);E.by=clamp(g[1]+gN()*3,1,67)}
  const pu=GX.len-E.bu,pv=GX.wid-E.by,[nb,nl]=gZone(pu,pv);
  let dis=0;for(const q of C.ps)if(q.pos!='K')dis+=Math.max(0,q.ab-q.db)*(1.3-.025*q.a.cal);const tr=clamp((dis-EP.trans.base)*EP.trans.k,0,1)*(b>=2?1:EP.trans.deep);
  if(nb>=2)M.hr[o]++;/* rakip yarıda top kazanma (pres) */
  setPoss(M,o,nb,nl,w||null,tr);E.bu=pu;E.by=pv;E.t+=1;if(E.c)E.ch.push({t:'win',a:E.c.i,b:nb,l:nl});
  engLog(M,{m:M.min,s:o,e:'win',p:w?w.id:null,b:nb,l:nl,tr:+tr.toFixed(2)})}
/* ---- top sürme ---- */
function doDrib(M,say,go){const E=M._e,s=E.s,o=1-s,C=ctxOf(M,s),D=ctxOf(M,o),c=E.c,b=E.b,l=E.l,P=presD(D,b,l,E.tr),d=go&&go.d?go.d:near(D,b,l,q=>(q.a.tkl+q.a.poz)/2,false),X=EP.drib;
  M.dr[s]++;E.t+=EP.sec.drib;c.act++;d.act++;E.sup=0;const p=go?go.p:dribP(C,D,c,b,l,P);
  if(go&&R()<p){M.dw[s]++;M.rt[c.p.id]+=EP.rt.drib;E.beat=1;E.nf=0;E.tr*=EP.trans.keep.carry;E.bu=go.tu;E.by=go.tv;const[nb,nl]=gZone(go.tu,go.tv);if(nb==3&&b<3){M.bx[s]++;if(say&&Math.random()<.35)say(tx('dr',{n:c.p.n}),'',s)}if(nb>=2&&b<2)M.ft[s]++;E.b=nb;E.l=nl;E.ch.push({t:'drib',a:c.i,b:nb,l:nl});return}
  if(!go&&R()<p){M.dw[s]++;M.rt[c.p.id]+=EP.rt.drib;E.beat=1;E.nf=0;E.tr*=EP.trans.keep.carry;if(R()<EP.dec.adv&&b<3){if(b==2){M.bx[s]++;if(say&&Math.random()<.35)say(tx('dr',{n:c.p.n}),'',s)}if(b==1)M.ft[s]++;E.b=b+1}else if(l!=1)E.l=1;E.ch.push({t:'drib',a:c.i,b:E.b,l:E.l});return}
  M.rt[c.p.id]+=EP.rt.dribFail;
  /* başarısız dripling: müdahale; sert ya da geç kalan müdahale faul olur */
  const F=EP.foul,I=D.I,pf=F.dribFail*Math.pow(d.a.agr/10,F.agr)*F.t[I.t]*(1.3-F.tkl*d.a.tkl)*F.zone[b]*(M.yp&&M.yp.includes(d.p.id)?F.booked:1)/* sarı kartlı oyuncu daha dikkatli girer */;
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
      fd=E.bu!=null?Math.hypot(GX.len-E.bu,34-(E.by??34)):b==3?14:(R()<.5?26:40),/* direkt serbest vuruş yalnızca kaleye ~32 m içinden */
      uf=l==1&&fd<=32?sv(Math.min(.95,shotEst(C,D,t,'fk',b,l,{tr:0,beat:0,np:0}).pg*X.shotK*(X.role.shot[t.pos]??1)*Math.max(.5,1+X.bias*(t.a.uza-dq)))):-1,
      uc=pc*sv(shotEst(C,D,tg,'cornerHead',3,1,{tr:0,beat:0,np:0}).pg)+(1-pc)*(EP.cross.corner*(E.Vco?E.Vco[s]:.03)+(1-EP.cross.corner)*(EP.cross.keep*W[s][2][1]-(1-EP.cross.keep)*K[o])),
      us=W[s][b][l],T=tempOf(tc),mx=Math.max(uf,uc,us),w=[uf,uc,us].map(u=>Math.exp((u-mx)/T)),k=wsel([0,1,2],i=>w[i]);
    if(k==0){E.c=t;E.ch=[{t:'fk',a:t.i,b,l}];shoot(M,say,'fk');return}
    if(k==1){E.c=tc;E.ch=[{t:'fk',a:tc.i,b,l}];doCross(M,say,true,tg);return}}}
  E.c=near(C,b,l,q=>1,true);if(E.ch)E.ch.push({t:'rec',w:'fl',a:E.c.i,b,l})}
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
  if(R()<X.keep){E.b=2;E.c=near(C,2,1,q=>1,true);E.ch.push({t:'rec',w:'crs',a:E.c.i,b:2,l:1});return}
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
function shoot(M,say,kind,assist,ov){
  const E=M._e,s=E.s,o=1-s,C=ctxOf(M,s),D=ctxOf(M,o),c=E.c,b=E.b,l=E.l,X=EP.xg,S=EP.shot,gk=D.ps.find(q=>q.pos=='K');
  kind=kind||(E.thru?'thru':b==3?'box':'edge');E.sk=kind;E.sup=0;E.sp=ov?[+ov.su.toFixed(1),+ov.sv.toFixed(1)]:null;
  if(ov&&ov.turn<1&&R()>=ov.turn){/* sırtı dönük: dönemeden top kaptırdı */E.t+=EP.sec.drib;const d=near(D,b,l,q=>(q.a.tkl+q.a.poz)/2,false);M.rt[c.p.id]+=EP.rt.lost;M.rt[d.p.id]+=EP.rt.win;M.tw[o]++;turnover(M,b,l,d,say);return}
  const Q0=shotEst(C,D,c,kind,b,l,{tr:E.tr,beat:E.beat,np:E.np}),Q=ov?{...Q0,xg:ov.xg,pg:ov.pg,P:ov.P}:Q0,{xg,pg,k,sk,P,head}=Q;
  M.sh[s]++;M.xg[s]+=xg;M.ck[s][k]++;const KN=M.kn||(M.kn={});(KN[kind]=KN[kind]||[0,0,0])[0]++;KN[kind][1]+=xg;const KS=(M.knS||(M.knS=[{},{}]))[s];(KS[kind]=KS[kind]||[0,0,0])[0]++;KS[kind][1]+=xg;E.t+=EP.sec.shot;c.act++;
  const as=assist||(()=>{const ch=E.ch,last=ch[ch.length-1];return last&&last.r===c.i&&last.a!==c.i?C.ps.find(q=>q.i===last.a):null})();
  if(as&&as!==c)M.rt[as.p.id]+=EP.rt.key;
  /* blok, isabet ve gol olasılıkları; toplam gol olasılığı pg'ye eşit */
  const pb=ov?ov.pb:(kind=='pen'||kind=='thru'||head)?0:clamp(S.block0+S.blockK*Math.min(P,2)+(b==2?S.blockEdge:0),.03,S.blockMax);
  /* isabet: kaleye yaklaştıkça çerçeveyi bulmak kolaylaşır (yakın mesafede kaçan şutların çoğu kurtarış olur, auta gitmez) */
  const sd=E.sp?Math.hypot(105-E.sp[0],34-E.sp[1]):kind=='thru'?10:b==3?11:b==2?20:26;
  let ot=kind=='pen'?clamp(S.ot0+S.otK*(sk-10)+S.otBox+.35,.2,.95):clamp(S.otD0-S.otDK*sd+S.otK*(sk-10)+(head?S.otHead:0)+(kind=='thru'?S.otThru:0),.22,.9),gg=pg/((1-pb)*ot);if(gg>S.maxG){ot=Math.min(.98,pg/((1-pb)*S.maxG));gg=Math.min(S.maxG,pg/((1-pb)*ot))}
  const r=R();let out;
  if(r<pb)out='block';else if(r<pb+(1-pb)*ot)out=R()<gg?'goal':'save';else out=R()<S.post?'post':'miss';
  let pst=null;if(out=='post'){const r2=R();pst=r2<S.postReb?'reb':r2<S.postReb+S.postClr?'clr':'out'}
  else if(out=='save'&&kind!='pen'){if(R()<S.catch0+S.catchK*(gk?gk.a.kal-10:0))pst='catch';else if(R()<S.parryCorner)pst='corner';else pst=R()<S.saveReb?'reb':'clr'}
  if(out=='goal'&&kind=='thru'&&R()<.04)out='nogoal';
  const v={n:c.p.n,k:gk?gk.p.n:'kaleci',t:G.T[M.t[s]].n,o:G.T[M.t[o]].n};
  engLog(M,{m:M.min,s,e:'shot',p:c.id,kind,b,l,xg:+xg.toFixed(3),pg:+pg.toFixed(3),out});
  if(out=='goal'){if(M.wrec)(M.wgoal=M.wgoal||[]).push(E.pid||0);M.kn[kind][2]++;M.knS[s][kind][2]++;M.g[s]++;M.ot[s]++;c.p.gls++;M.rt[c.p.id]+=EP.rt.goal;let A=null;
    if(as&&as!==c&&kind!='pen'&&kind!='fk'){A=as.p;A.ast++;M.rt[A.id]+=EP.rt.assist;(M.asl=M.asl||[]).push(A.id)}
    M.scorers.push([s,c.p.n,M.min,c.id]);M.ke&&M.ke.push([s,'g',c.p.n,M.min]);D.ps.forEach(q=>{if(q.pos=='K')M.rt[q.id]+=EP.rt.concGK*(1-xg);else if(q.pos=='D')M.rt[q.id]+=EP.rt.conc});
    if(say){v.a=A?A.n:'';const d=M.g[s]-M.g[o],hat=M.scorers.filter(q=>q[0]==s&&q[1]==c.p.n).length;
      const ctx=hat==3?'HAT-TRICK! ':d==0?'Eşitlik golü! ':d==1&&M.min>=85?'Son dakikalarda öne geçiren gol! ':d==1?'':d>=3?'Fark açılıyor! ':'';
      const body=kind=='pen'?cpick([`${c.p.n} penaltıyı köşeye yerleştirdi`,`${c.p.n} kaleciyi ters köşeye yatırdı`,`${c.p.n} penaltıyı ortadan vurdu, top ağlarda`]):kind=='fk'?cpick([`${c.p.n} serbest vuruşu barajın üstünden ağlara gönderdi`,`${c.p.n} serbest vuruştan muhteşem bir gol attı`]):tx(A&&kind=='head'&&TX.g3h?'g3h':A&&TX['g'+k+'a']?'g'+k+'a':'g'+k,v);
      say(`${ctx}GOL! ${body[0].toLocaleUpperCase('tr')+body.slice(1)}. ${sc(M)}`,'goal',s);hlPush(M,s,{k,out:'goal',sh:c.id,as:A?A.id:null,pen:kind=='pen',reb:kind=='reb'})}
    E.t+=EP.sec.goal;setPoss(M,o,1,1,carrierAt(M,o,1,1,'F'),0);return}
  if(out=='nogoal'){M.os[s]++;if(say){say(cpick([`GOL İPTAL! ${c.p.n} topu ağlara gönderdi ama yan hakem ofsayt bayrağını kaldırdı`,`${c.p.n} sevinçle koştu ama gol ofsayt gerekçesiyle sayılmadı`])+'. '+sc(M),'',s);hlPush(M,s,{k,out:'nogoal',sh:c.id})}
    setPoss(M,o,0,1,gk||null,0);return}
  if(out=='save'){M.ot[s]++;M.rt[c.p.id]+=EP.rt.shotOT;if(gk)M.rt[gk.id]+=EP.rt.save+EP.rt.saveXg*xg}
  else if(out=='block'){const bl=near(D,b,l,q=>(q.a.poz+q.a.mar)/2,false);M.rt[bl.p.id]+=EP.rt.block}
  else M.rt[c.p.id]+=xg>.25?EP.rt.bigMiss:EP.rt.miss;
  if(say){if(kind=='pen')say(out=='save'?`${v.k} penaltıda doğru köşeye uzandı ve kurtardı!`:`${c.p.n} penaltıda topu dışarı attı!`,'',s);
    else if(head)say(out=='post'?tx('po',v):tx(out=='save'?'svh':'msh',v),'',s);
    else if(k==2)say(out=='save'?tx('svl',v):out=='block'?tx('bl',v):tx('msl',v),'',s);
    else say(out=='save'?tx(k==1?'svc':'sv',v):out=='post'?tx('po',v):out=='block'?tx('bl',v):(k==1?G.T[M.t[s]].n+' kontra atağa çıktı. ':'')+tx('ms',v)+'.','',s);
    hlPush(M,s,{k,out,sh:c.id,as:as&&as!==c?as.id:null,pen:kind=='pen',xg,pst,reb:kind=='reb'})}
  /* şut sonrası top */
  if(pst=='reb'){const rb=near(C,3,1,q=>q.a.poz+q.a.fin,true);E.c=rb;E.b=3;E.l=1;E.beat=0;E.thru=0;shoot(M,say,'reb');return}
  if(pst=='clr'){turnover(M,3,1,near(D,3,1,q=>q.a.poz,false),say);return}
  if(out=='save'){if(kind=='pen'||pst=='catch'){setPoss(M,o,0,1,gk,0);return}if(pst=='corner'){corner(M,say);return}}
  if(out=='block'){if(R()<S.blockCorner){corner(M,say);return}if(R()<.45){E.c=near(C,Math.max(2,b-1),l,q=>1,true);E.b=Math.max(2,b-1);E.beat=0;E.ch.push({t:'rec',w:'blk',a:E.c.i,b:E.b,l});return}turnover(M,b,l,null,say);return}
  E.t+=EP.sec.gkick;setPoss(M,o,0,1,gk||null,0)}
/* canlı ekran için pozisyon zinciri */
function hlPush(M,s,o){if(!M.hls)return;const E=M._e,L=EP.hl;
  /* direkten dönen topun takibi aynı pozisyonun devamıdır */
  if(o.reb){const P=M.hls[M.hls.length-1];if(P&&(P.out=='post'||P.out=='save')&&P.pst=='reb'&&!P.reb){P.reb={sh:o.sh,out:o.out,t:M.ev[0]?M.ev[0].m+"' "+M.ev[0].t:''};return}}
  if(!(o.out=='goal'||o.out=='nogoal'||o.out=='post'||o.pen||(o.xg??0)>=L.big||(o.out=='save'&&(o.xg??0)>=L.save)))return;
  const H={m:M.min,s,k:o.k,pen:o.pen?1:0,sh:o.sh,as:o.as??null,out:o.out,pst:o.pst||null,kd:o.out=='off'?null:E.sk,sp:E.sp||null,g:E.gsnap&&E.sp?E.gsnap:null,ch:E.ch.slice(o.out=='goal'||o.pen?-10:-6).map(x=>({...x})),pv:E.ch.length&&E.ch.length<=(o.out=='goal'||o.pen?10:6)&&E.ch[0].t=='win'&&E.pch?E.pch:null,t:M.ev[0]?M.ev[0].m+"' "+M.ev[0].t:''};if(E.pre){H.pre=E.pre;E.pre=null}M.hls.push(H)}
/* ---- karar ve uygulama ---- */
function engAct(M,say){
  const E=M._e,s=E.s,C=ctxOf(M,s);if(!E.c||!C.ps.includes(E.c))E.c=carrierAt(M,s,E.b,E.l);
  const c=E.c;if(c.pos=='K')E.b=0;
  if(E.thru){shoot(M,say,'thru');E.thru=0;return}
  if(M.wrec)M.wrec.push([E.pid||0,E.s,c.pos=='K'?5:E.nf&&E.b==3?4:E.b,E.l,+(E.tr||0).toFixed(2)]);
  const o=decide(M);if(!o){M.nodec=(M.nodec||0)+1;turnover(M,E.b,E.l,null,say);return}
  const held=o.k=='hold',dk=M.dk||(M.dk={}),kk=o.k=='pass'||o.k=='gpass'?o.ty:o.k=='gcarry'?(o.run?'run':'carry'):o.k=='gdrib'?'drib':o.k=='gshot'?'shot':o.k;dk[kk]=(dk[kk]||0)+1;const dks=M.dks||(M.dks=[{},{}]);dks[E.s][kk]=(dks[E.s][kk]||0)+1;if(typeof window!='undefined'&&window.__DEC)window.__DEC(M,E,o,kk);/* test kancası: karar senaryoları (tests/decisions.py) */
  const n0=E.ch.length,snap=E.G?E.gsnap:null;
  if(o.k=='gpass')doPass(M,say,o);else if(o.k=='gcarry')doGeoCarry(M,say,o);else if(o.k=='gdrib')doDrib(M,say,o);else if(o.k=='gshot')shoot(M,say,o.kind,null,o.ov);
  else if(o.k=='pass')doPass(M,say,o);else if(o.k=='thru')doThru(M,say,o);else if(o.k=='shot')shoot(M,say);else if(o.k=='cross')doCross(M,say,false,o.tg);
  else if(o.k=='drib')doDrib(M,say);else if(o.k=='carry')doCarry(M,say);else if(o.k=='run')doRun(M,say);else if(o.k=='hold')doHold(M,say);else if(o.k=='clear')doClear(M,say);else doPassForce(M,say);
  if(snap&&E.s===s)for(let k=Math.min(n0,E.ch.length);k<E.ch.length;k++)if(!E.ch[k].g){E.ch[k].g=snap;if(o.tu!=null){E.ch[k].tu=+o.tu.toFixed(1);E.ch[k].tv=+o.tv.toFixed(1)}}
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
/* geometrik top sürme: serbest koridorda ilerleme (adam geçme değil); yetişen savunmacı müdahale eder */
function doGeoCarry(M,say,o){const E=M._e,s=E.s,D=ctxOf(M,1-s),c=E.c,b=E.b,l=E.l;E.t+=Math.max(2,o.tE||3);c.act++;E.sup=0;
  if(R()<o.p){E.tr*=EP.trans.keep.carry;E.nf=0;E.bu=o.tu;E.by=o.tv;const[nb,nl]=gZone(o.tu,o.tv);if(nb==3&&b<3)M.bx[s]++;if(nb>=2&&b<2)M.ft[s]++;if(o.run){M.dr[s]++;M.dw[s]++;M.rt[c.p.id]+=EP.rt.drib}
    E.b=nb;E.l=nl;E.ch.push({t:'drib',a:c.i,r:c.i,b:nb,l:nl});return}
  const G=E.G,dd=G?G.D.filter(x=>x.q.pos!='K').sort((x,y)=>gDist(x,o.tu,o.tv)-gDist(y,o.tu,o.tv))[0]:null,d=dd?dd.q:near(D,b,l,q=>(q.a.tkl+q.a.poz)/2,false);
  /* kesilme noktası: koridorun yarısı */const mu=(E.bu+o.tu)/2,mv=(E.by+o.tv)/2,[mb,ml]=gZone(mu,mv);E.bu=mu;E.by=mv;E.b=mb;E.l=ml;
  if(R()<GX.carry.foul*EP.foul.dribFail*EP.foul.zone[mb]){foulEv(M,1-s,d,mb,ml,say,E.tr>.3);return}
  M.rt[c.p.id]+=EP.rt.lost;M.rt[d.p.id]+=EP.rt.win;M.tw[1-s]++;turnover(M,mb,ml,d,say)}
/* topu tutma: vücutla korur, arkadaşlarının yerleşmesini bekler */
function doHold(M,say){const E=M._e,s=E.s,D=ctxOf(M,1-s),c=E.c,b=E.b,l=E.l,H=EP.dec.hold,P=presD(D,b,l,E.tr),pl=clamp(H.l0+H.lk*P-H.lg*((c.a.guc+c.a.tek)/2-10),.02,.6);E.t+=H.sec;c.act++;
  if(R()>=pl){E.sup=1;if(!(E.nf&&E.b==3))E.nf=0;E.tr*=EP.trans.keep.hold;return}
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

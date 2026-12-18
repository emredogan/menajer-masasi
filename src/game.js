{
const $=s=>document.querySelector(s),V=$('#v');
let sqv='G',mtab='ov',vh=[],lastV=null,noPush=false,pInfo=null,amode=false,cLen=null,G=null,M=null,view='start',sel=null,pDet=null,timer=null,speed=(()=>{try{return +(localStorage.getItem('mm-speed')??1)}catch(e){return 1}})(),fxw=null,tf={pos:'',q:'',fit:false,lg:'',yg:false};
let seed0=(Math.random()*4294967296)>>>0;
/* tohumlu rastgelelik: durum kayıtta tutulur, sayfayı yenilemek sonucu değiştirmez */
function R(){const s=((RM?RM.rs:G?G.rs:seed0)+0x6D2B79F5)|0;if(RM)RM.rs=s;else if(G)G.rs=s;else seed0=s;let t=Math.imul(s^(s>>>15),s|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}
const ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pick=a=>a[Math.floor(R()*a.length)],clamp=(v,a,b)=>Math.max(a,Math.min(b,v)),gauss=()=>(R()+R()+R()+R()-2)*1.73;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=v=>v<0?'−'+money(-v):v>=1?'€'+v.toFixed(1).replace('.',',')+'M':'€'+Math.round(v*1000)+'K';
const r2=v=>Math.round(v*100)/100;

/*DATA*/
/*EURO*/
const LGN={TR:'Türkiye',ENG:'İngiltere',ESP:'İspanya',ITA:'İtalya',GER:'Almanya',FRA:'Fransa',NED:'Hollanda',POR:'Portekiz',SCO:'İskoçya',BEL:'Belçika',GRE:'Yunanistan',RUS:'Rusya',UKR:'Ukrayna',ARG:'Arjantin',BRA:'Brezilya',ESP2:'İspanya 2. Lig',FRA2:'Fransa 2. Lig',SWE:'İsveç',CZE:'Çekya'};
const NAT={ENG:['James John Mark Paul Lee Steven Gary Darren Michael David Chris Danny Ryan Jamie Matthew','Smith Jones Taylor Brown Wilson Evans Walker Wright Hughes Green Hall Wood Clarke Turner Hill'],
 ESP:['Javier Carlos David Sergio Pablo Iván Raúl Alberto Óscar Rubén Jorge Diego Miguel Álvaro Luis','García Fernández López Martínez Sánchez Pérez Gómez Ruiz Díaz Moreno Muñoz Romero Navarro Torres Ramos'],
 ITA:['Marco Luca Andrea Alessandro Davide Matteo Simone Stefano Fabio Paolo Daniele Roberto Massimo Federico Giuseppe','Rossi Russo Ferrari Esposito Bianchi Romano Colombo Ricci Marino Greco Bruno Gallo Conti Costa Mancini'],
 GER:['Thomas Michael Stefan Andreas Christian Markus Daniel Sebastian Jens Tobias Florian Sven Jörg Dirk Marco','Müller Schmidt Schneider Fischer Weber Meyer Wagner Becker Schulz Hoffmann Koch Richter Klein Wolf Neumann'],
 FRA:['Nicolas Julien Sébastien Christophe Laurent Olivier Frédéric Stéphane Cédric Romain Mathieu Yoann Grégory Benoît Jérôme','Martin Bernard Dubois Thomas Robert Richard Petit Durand Leroy Moreau Simon Laurent Lefebvre Michel Garnier'],
 NED:['Jan Pieter Kees Ruud Dennis Frank Patrick Wesley Bas Joris Marco Edwin Arjen Niels Sander','de_Jong de_Vries van_Dijk Bakker Janssen Visser Smit Meijer de_Boer Mulder de_Groot Bos Vos Peters Hendriks'],
 POR:['João Pedro Rui Nuno Tiago Ricardo Hugo Paulo Bruno Miguel Sérgio Fernando Luís Carlos Vítor','Silva Santos Ferreira Pereira Oliveira Costa Rodrigues Martins Sousa Fernandes Gonçalves Gomes Lopes Marques Almeida'],
 BRA:['Rodrigo Fábio Marcelo Leandro Thiago André Rafael Diego Gustavo Alex Felipe Anderson Wellington Cléber Júnior','da_Silva dos_Santos Souza Oliveira Lima Pereira Ferreira Alves Ribeiro Carvalho Gomes Barbosa Rocha Nascimento Araújo'],
 ARG:['Juan Martín Pablo Diego Sebastián Matías Federico Gonzalo Nicolás Lucas Ezequiel Hernán Leandro Mariano Facundo','González Rodríguez Fernández López Martínez Gómez Pérez Díaz Romero Sosa Álvarez Benítez Acosta Medina Ríos'],
 RUS:['Aleksandr Sergei Dmitri Andrei Aleksei Igor Oleg Yuri Vladimir Maksim Roman Denis Pavel Artyom Nikolai','Ivanov Smirnov Kuznetsov Popov Sokolov Lebedev Kozlov Novikov Morozov Petrov Volkov Solovyov Vasilyev Zaytsev Pavlov'],
 GRE:['Giorgos Nikos Kostas Dimitris Giannis Christos Vasilis Panagiotis Thanasis Michalis Stelios Sotiris Antonis Manolis Ilias','Papadopoulos Georgiou Nikolaou Karagiannis Vlachos Papadakis Angelopoulos Dimitriou Konstantinidis Ioannou Makris Antoniou Christodoulou Pappas Stavrou'],
 SWE:['Johan Anders Mikael Fredrik Andreas Daniel Marcus Niklas Henrik Magnus Patrik Erik Tobias Kristoffer Mattias','Andersson Johansson Karlsson Nilsson Eriksson Larsson Olsson Persson Svensson Gustafsson Pettersson Jonsson Lindberg Lindqvist Berg'],
 CZE:['Jan Petr Tomáš Pavel Martin Jiří Michal Lukáš David Jakub Marek Radek Zdeněk Roman Ondřej','Novák Svoboda Novotný Dvořák Černý Procházka Kučera Veselý Horák Němec Pokorný Marek Pospíšil Hájek Král'],
 SRB:['Nikola Marko Stefan Miloš Nemanja Dejan Aleksandar Zoran Goran Dragan Ivan Vladimir Darko Bojan Milan','Jovanović Petrović Nikolić Marković Đorđević Stojanović Ilić Pavlović Popović Kostić Milošević Mitrović Lazić Savić Tomić'],
 AFR:['Kwame Ibrahim Moussa Samuel Emmanuel Abdoulaye Mamadou Joseph Didier Yaya Seydou Kofi Amadou Ousmane Cheick','Mensah Diallo Traoré Koné Touré Diop Ndiaye Owusu Boateng Camara Sissoko Keita Diarra Sylla Bamba']};
const NATLG={ENG:'ENG',SCO:'ENG',ESP:'ESP',ESP2:'ESP',ITA:'ITA',GER:'GER',FRA:'FRA',FRA2:'FRA',NED:'NED',BEL:'NED',POR:'POR',BRA:'BRA',ARG:'ARG',RUS:'RUS',UKR:'RUS',GRE:'GRE',SWE:'SWE',CZE:'CZE'};
const natName=n=>pick(NAT[n][0].split(' '))+' '+pick(NAT[n][1].split(' ')).replace('_',' ');
const forName=()=>natName(pick(['BRA','BRA','ARG','AFR','AFR','SRB','SRB','CZE','SWE','NED','POR','FRA','RUS','GRE']));
const lgName=lg=>R()<.22?forName():natName(NATLG[lg]||'ENG');
const lgOf=ti=>ti<0?'':G.T[ti].lg||(G.T[ti].div>0?'TR':'');
const POOL=[['Malatyaspor','MAL','#ffd200','#c8102e',10.5,40],['Kayserispor','KAY','#e30613','#ffd200',10,42],['Konyaspor','KON','#ffffff','#00843d',10,40],['Sakaryaspor','SAK','#00843d','#111111',10,38],['Mersin İdmanyurdu','MİY','#0057a8','#ff4d4d',9.5,36],['Sivasspor','SİV','#c8102e','#ffffff',9.5,34]];
const FIRST='Emir Burak Mert Kerem Arda Can Ozan Barış Hakan Serkan Tolga Onur Umut Yusuf Furkan Berk Cenk Deniz Efe Kaan Oğuz Selim Sinan Tarık Volkan Yiğit Batuhan Doruk Eren Görkem İlker Koray Levent Mehmet Ahmet Ali Murat Okan Ramazan Taner Halil Erkan Sercan Alper'.split(' ');
const LAST='Yılmaz Kaya Demir Şahin Çelik Yıldız Aydın Öztürk Arslan Kılıç Aslan Çetin Kara Koç Kurt Özdemir Polat Erdem Tekin Ünal Güneş Bulut Korkmaz Aksoy Turan Sarı Bozkurt Keskin Uysal Güler Taş Ateş Akın Karaca Yavuz Toprak Önal Sezer Erbil Tunç Altun Gök Ekinci Yalçın Coşkun Bayram Kocaman Sevim Uçar'.split(' ');
const FN=['Lucas Mateus Diego Andrés Marko Luka Nikola Jonas Kwame Ibrahim Moussa Tomás Viktor Pavel Sergio Jan'.split(' '),'Silva Pereira Costa Kovač Petrović Jansen Mensah Diallo Traoré Novák Horváth Lindqvist Moreno Ferreira Rossi Nielsen'.split(' ')];
const POS={K:'Kaleci',D:'Defans',O:'Orta saha',F:'Forvet'},PORD={K:0,D:1,O:2,F:3};
const INS=[['m','Mentalite',['Defansif','Normal','Hücum','Deli gibi saldır']],['p','Pas',['Karışık','Kısa','Direkt','Uzun']],['t','Müdahale',['Normal','Yumuşak','Sert']],['pr','Pres',['Hayır','Evet']],['of','Ofsayt taktiği',['Hayır','Evet']],['ka','Kontra atak',['Hayır','Evet']],['ta','Topun arkasında adam',['Hayır','Evet']],['w','Genişlik',['Dar','Normal','Geniş']]];
const I0=()=>({m:1,p:0,t:0,pr:0,of:0,ka:0,ta:0,w:1});
const S2I=n=>n&&typeof n=='object'?(n.w==null&&(n.w=1),n):Object.assign(I0(),[{m:0,ta:1},{ka:1,p:2},{},{p:1},{pr:1},{m:2},{m:3}][n??2]||{});
const INSD={m:['Defansif: geride kalabalık savunursun; az gol yersin ama az pozisyon bulursun.','','Hücum: oyuncular ileri çıkar; daha çok pozisyon, arkada daha çok boşluk.','Deli gibi saldır: herkes hücumda. Gol gerektiğinde son çare; kontraya tamamen açıksın ve takım çabuk yorulur.'],
 p:['','Kısa pas: topu tutarsın. İyi pasörler ister; top kaybında arkada boşluk kalır.','Direkt pas: topu hızla ileri taşırsın; hızlı hücumcularla kontralar güçlenir, top hakimiyeti düşer.','Uzun top: orta saha atlanır; hava toplarında güçlü forvet ister. Top kaybı artar, baskı yapan rakibe karşı işe yarar.'],
 t:['','Yumuşak müdahale: faul ve kart azalır, ikili mücadeleleri biraz daha az kazanırsın.','Sert müdahale: ikili mücadeleleri daha çok kazanırsın ama faul, kart ve sakatlık riski artar, rakibe duran top verirsin.'],
 pr:['','Pres: rakibin orta sahası bozulur, özellikle pası zayıf takımlara karşı. Çok yorar; yavaş savunmanın arkasında boşluk kalır.'],
 of:['','Ofsayt taktiği: savunma hattı forvetleri ofsayta düşürmeye çalışır. Savunman hızlıysa kontraları keser, rakip forvetler hızlıysa ters teper.'],
 ka:['','Kontra atak: top kazanınca hızla çıkarsın. Hızlı hücumcular ister; topu rakibe bırakmaya razı olursun.'],
 ta:['','Topun arkasında adam: hücumda bile arkada adam bırakırsın; kontraya kapalısın ama hücum zayıflar.'],
 w:['Dar: oyuncular merkezde toplanır; merkez kapanır ama kanatlar ve orta yapma imkânı azalır.','','Geniş: kanatlar açılır; dar savunmaları açar, orta sayısı artar, ama merkezde araya giren oyuncu azalır.']};
const insTxt=i=>{i=S2I(i);const a=[INS[0][2][i.m]];if(i.p)a.push(INS[1][2][i.p].toLocaleLowerCase('tr')+' pas');if(i.t)a.push(INS[2][2][i.t].toLocaleLowerCase('tr')+' müdahale');if(i.pr)a.push('pres');if(i.of)a.push('ofsayt taktiği');if(i.ka)a.push('kontra atak');if(i.ta)a.push('topun arkasında adam');if(i.w!=null&&i.w!=1)a.push(i.w==0?'dar oyun':'geniş oyun');return a.join(', ')};
const insEq=(a,b)=>INS.every(([k])=>S2I(a)[k]==S2I(b)[k]);
const hh=(...a)=>{let x=2166136261;for(const v of a){x^=v;x=Math.imul(x,16777619)>>>0}return x};
const FORMS={'4-4-2':[4,4,2],'4-3-3':[4,3,3],'4-5-1':[4,5,1],'3-5-2':[3,5,2],'5-3-2':[5,3,2],'4-2-4':[4,2,4]};
/* mevki gücü: özelliklerin ağırlıklı ortalaması */
const PRW={K:{kal:.7,cik:.2,poz:.1},D:{mar:.22,tkl:.2,poz:.18,hiz:.15,kaf:.1,pas:.08,guc:.07},O:{pas:.22,viz:.13,tek:.12,tkl:.1,poz:.08,fin:.1,hiz:.08,cal:.09,uza:.08},F:{fin:.3,sog:.12,hiz:.15,tek:.12,kaf:.1,viz:.08,guc:.06,poz:.07}};
const MAIN={K:Object.keys(PRW.K),D:Object.keys(PRW.D),O:Object.keys(PRW.O),F:Object.keys(PRW.F)};
const ATT=[['kal','Kalecilik','K'],['cik','Bire bir','K'],['mar','Markaj','T'],['tkl','Top kapma','T'],['kaf','Kafa vuruşu','T'],['pas','Pas','T'],['tek','Teknik','T'],['ort','Orta','T'],['fin','Bitiricilik','T'],['uza','Uzaktan şut','T'],['poz','Pozisyon alma','Z'],['viz','Vizyon','Z'],['sog','Soğukkanlılık','Z'],['cal','Çalışkanlık','Z'],['agr','Agresiflik','Z'],['hiz','Hız','F'],['dyn','Dayanıklılık','F'],['guc','Güç','F']];
const AGR={T:'Teknik',Z:'Zihinsel',F:'Fiziksel',K:'Kaleci'},MENT=['poz','viz','sog','cal','agr'];
const GOLS=['ağları havalandırdı','topu köşeye bıraktı','kafa vuruşuyla ağları buldu','uzaktan füzeyi gönderdi','kaleciyi geçip topu boş kaleye yolladı','soğukkanlı bitirdi','voleyi indirdi'];
const MISS=['vurdu ama top auta gitti','kaleyi tutturamadı','vurdu, top üstten auta çıktı','iyi pozisyonda topu kaçırdı'];
const FILL=['# orta sahada topu çeviriyor.','# kanattan bindiriyor.','# baskıyı artırdı.','# topu geride tutuyor.','Tribünler # için ayakta.','# korner kazandı, savunma uzaklaştırdı.'];
const KEY='menajer-masasi-2000-v4';
const FOREIGN=[['Kastilya FK','KAS','#ffffff','#5b2d8e',15.5],['Bavyera SK','BAV','#d00027','#ffffff',15.5],['Lombardiya FK','LOM','#111111','#d00027',15],['Katalonya SK','KAT','#004d98','#a50044',15],['Piemonte SK','PİE','#111111','#ffffff',15],['Londra FK','LON','#ef0107','#ffffff',14.5],['Manchester SK','MAN','#da291c','#111111',15],['Amsterdam SK','AMS','#ffffff','#d2122e',13.5],['Lizbon SK','LİZ','#e00000','#ffffff',13.5],['Douro SK','DOU','#0054a6','#ffffff',13.5],['Paris SK','PAR','#004170','#da291c',13.5],['Glasgow FK','GLA','#0b8a3e','#ffffff',12.5],['Kiev SK','KİE','#ffffff','#003b87',13],['Prag SK','PRG','#a6192e','#ffffff',12],['Brüksel SK','BRÜ','#4b0082','#ffffff',12],['Atina SK','ATN','#e30613','#ffffff',12],['Belgrad SK','BEL','#d00027','#ffffff',12],['Moskova FK','MOS','#c8102e','#ffffff',12.5],['Rotterdam SK','ROT','#e30613','#ffffff',12],['Kopenhag SK','KOP','#ffffff','#003b87',11.5]];
const COMP={cl:{n:'Şampiyonlar Kupası',base:13.6,entry:1,win:.8,fin:3},ue:{n:'Avrupa Kupası',base:12.6,entry:.3,win:.4,fin:1.5}};
const RND=['1. tur','2. tur','Çeyrek final','Yarı final','Final'],EW=[[3,5],[8,10],[19,21],[24,26],[30]];
const clen=p=>p.age<24?4:p.age<28?3:p.age<31?2:1;
const ROLE=['Ana oyuncu','Rotasyon','Yedek'];
const VM={a:'o',o:'u',u:'o',ı:'a',e:'i',i:'e',ö:'ü',ü:'ö',á:'o',é:'i',ó:'u'};
function alt(n){if(n[0]=='=')return n.slice(1);const w=n.split(' '),k=w.length-1,s=w[k],m=s.match(/^(.+?)(o[ğg]lu)$/),st=m?m[1]:s,sf=m?m[2]:'';
  const at=e=>{for(let i=e;i>0;i--){const v=VM[st[i]];if(v)return st.slice(0,i)+v+st.slice(i+1)}return null};
  w[k]=(at(st.length-2)||at(st.length-1)||st)+sf;return w.join(' ')}

/* ---------- oyuncu ve kulüp değerleri ---------- */
const prf=w=>a=>{let s=0;for(const k in w)s+=w[k]*(a[k]??8);return s};
const PR={K:prf(PRW.K),D:prf(PRW.D),O:prf(PRW.O),F:prf(PRW.F)};
const ov=p=>Math.round(PR[p.pos](p.a));
const eff=(p,pos)=>PR[pos](p.a)*(p.pos==pos?1:.8)*(.55+.45*p.cond/100)*(.88+.2*p.mor/100)*(.93+.07*Math.min(1,p.cw/10));
const val=p=>{const o=PR[p.pos](p.a);let v=.15*1.4**(o-6);v*=p.age<21?1.6:p.age<24?1.35:p.age<28?1.1:p.age<31?.85:p.age<33?.55:.3;if(p.age<24)v*=1+.08*Math.max(0,p.pa-o);return Math.max(.02,r2(v))};
const mwage=(p,rp)=>Math.max(.01,r2(WB*1.38**(PR[p.pos](p.a)-6)*(.6+.5*rp/100)));
const WB=.021;
const revOf=T=>T.div==1?1.3+.0008*T.rp**2:.5+.0005*T.rp**2;
const cap=T=>.7*revOf(T)+.1*Math.max(0,T.cash);
const squad=t=>G.P.filter(p=>p.t==t);
const wageBill=t=>squad(t).reduce((s,p)=>s+p.wg,0);
const ok=p=>!p.inj&&!p.ban;
const isAI=i=>i!=G.u||G.obs;
const sortSq=a=>[...a].sort((x,y)=>PORD[x.pos]-PORD[y.pos]||ov(y)-ov(x));
const sn=n=>n.split(' ').slice(-1)[0];
const crest=i=>{const T=G.T[i];return `<span class="crest" style="background:${T.c1};color:${T.c2};border-color:${T.c2}">${esc(T.s)}</span>`};
const stars=rp=>{const k=clamp(Math.round(rp/19),1,5);return '★'.repeat(k)+'☆'.repeat(5-k)};
const pb=p=>`<span class="pb p${p}">${p}</span>`;
const cbar=c=>`<span class="cb" title="${Math.round(c)}%"><i style="width:${c}%;background:${c>75?'var(--g2)':c>55?'var(--y)':'var(--r)'}"></i></span>`;
const avg=p=>p.apps?(p.rs/p.apps).toFixed(2).replace('.',','):'–';
const stat=p=>(p.inj?`<span class="tag r">Sakat ${p.inj} hf</span>`:p.ban?'<span class="tag r">Cezalı</span>':'')+(p.list?' <span class="tag">Satılık</span>':'')+(p.wo?' <span class="tag r">Ayrılmak istiyor</span>':(p.hp??70)<45?' <span class="tag">Mutsuz</span>':'');
const sname=y=>`${y}/${String(y+1).slice(2)}`;
const expTxt=e=>e>=15?'ligde kalmak':`ilk ${e}`;
function wpick(a,f){let t=0;const w=a.map(x=>{const v=Math.max(0,f(x));t+=v;return v});if(!t)return null;let r=R()*t;for(let i=0;i<a.length;i++){r-=w[i];if(r<=0)return a[i]}return a[a.length-1]}

const ARCH={K:[{cik:1},{kal:1,cik:-1}],
  D:[{mar:2,kaf:2,guc:2,hiz:-2,ort:-2},{hiz:2,ort:3,tek:1,kaf:-2,guc:-1},{pas:2,poz:2,viz:1,hiz:-1},{tkl:2,agr:3,cal:1,pas:-2}],
  O:[{pas:2,viz:3,tek:2,tkl:-2,agr:-2},{tkl:3,agr:2,cal:2,viz:-2,fin:-2},{hiz:3,ort:3,tek:2,tkl:-3,kaf:-2},{dyn:2,cal:2,fin:2,uza:1,viz:-1}],
  F:[{kaf:3,guc:3,hiz:-2,tek:-1},{fin:2,sog:2,poz:1,hiz:-1},{hiz:3,tek:2,kaf:-2,guc:-2},{tek:2,viz:2,uza:2,kaf:-1}]};
/* rol dışı özellikler için mevkiye göre taban (hedef güce göre fark) */
const OFF={K:{mar:-8,tkl:-8,kaf:-6,pas:-6,tek:-6,ort:-8,fin:-9,uza:-9,viz:-5,sog:-2,cal:-3,agr:-3,hiz:-4,dyn:-3,guc:-2},
  D:{kal:-12,cik:-12,tek:-3,ort:-3,fin:-5,uza:-4,viz:-3,sog:-2,cal:-1,agr:-1,dyn:-1},
  O:{kal:-12,cik:-12,mar:-3,kaf:-3,ort:-2,sog:-2,agr:-2,dyn:0,guc:-2},
  F:{kal:-12,cik:-12,mar:-6,tkl:-5,pas:-2,ort:-2,uza:-1,cal:-2,agr:-2,dyn:-1}};
const HINT={"Michael Owen": "hiz+5,fin+2,kaf-3,guc-3", "Thierry Henry": "hiz+5,tek+2,kaf-2", "Marc Overmars": "hiz+5,ort+3,kaf-4", "Harry Kewell": "hiz+3,tek+2,ort+2", "Ryan Giggs": "hiz+4,tek+3,ort+3,kaf-2", "Andriy Shevchenko": "hiz+3,fin+2", "Ailton": "hiz+3,fin+1,kaf-5", "Claudio López": "hiz+4,kaf-4", "Gerald Asamoah": "hiz+3,guc+3", "Nicolas Anelka": "hiz+4,tek+2,kaf-2", "Cafú": "hiz+4,dyn+4,ort+3,kaf-2", "Roberto Carlos": "hiz+5,uza+5,ort+3,kaf-3", "Gianluca Zambrotta": "hiz+3,dyn+2", "Bixente Lizarazu": "hiz+3,ort+2,kaf-3", "Ludovic Giuly": "hiz+4,tek+2,kaf-4", "Luís Figo": "tek+4,ort+4,hiz+2", "Raúl González": "fin+2,sog+3,poz+3,kaf-2", "Mário Jardel": "kaf+6,fin+3,hiz-3,tek-4", "Christian Vieri": "kaf+3,guc+5,fin+2", "Oliver Bierhoff": "kaf+6,guc+3,hiz-4,tek-3", "Carsten Jancker": "kaf+5,guc+5,hiz-3,tek-3", "Duncan Ferguson": "kaf+6,guc+4,hiz-3", "Emile Heskey": "guc+6,hiz+2,fin-2", "Jimmy Floyd Hasselbaink": "uza+5,guc+4,fin+2", "Hernán Crespo": "fin+3,kaf+2,poz+2", "Filippo Inzaghi": "poz+6,fin+3,guc-5,tek-2", "Gabriel Batistuta": "uza+4,guc+4,fin+2", "Alan Shearer": "kaf+4,guc+4,fin+3,hiz-3", "Zinédine Zidane": "tek+4,viz+3,tkl-6,agr+2", "Rivaldo": "uza+5,tek+3,tkl-5", "Rui Costa": "viz+4,pas+3,tkl-5", "Juan Sebastián Verón": "pas+4,viz+3,uza+3", "Francesco Totti": "viz+3,tek+3,uza+2,tkl-4", "Gheorghe Hagi": "uza+4,viz+3,tek+3,tkl-7,cal-5,hiz-3", "Juan Carlos Valerón": "viz+4,tek+4,tkl-5,guc-3", "Gaizka Mendieta": "pas+3,uza+3,dyn+3", "Djalminha": "tek+5,viz+3,tkl-6,cal-4", "Robert Pirès": "tek+3,viz+2,tkl-4", "Jay-Jay Okocha": "tek+6,uza+3,tkl-5", "Jari Litmanen": "viz+4,tek+3,hiz-3", "Alessandro Del Piero": "tek+4,uza+3,tkl-6", "David Beckham": "ort+6,uza+4,pas+3,hiz-2,tek-1", "Paul Scholes": "uza+5,poz+2,tkl-1", "Michael Ballack": "kaf+4,uza+3,guc+2", "Stefan Effenberg": "pas+3,agr+5,uza+2", "Patrick Vieira": "tkl+4,guc+5,dyn+3,fin-3", "Roy Keane": "tkl+4,agr+6,cal+4,fin-3", "Edgar Davids": "tkl+4,agr+5,cal+5,dyn+3,fin-4", "Claude Makélélé": "tkl+5,poz+3,cal+3,fin-6,uza-5", "Diego Simeone": "agr+7,tkl+3,cal+3", "Mauro Silva": "tkl+5,poz+4,fin-5", "Gennaro Gattuso": "tkl+5,agr+7,cal+6,tek-4,fin-5", "Jens Jeremies": "tkl+4,agr+4,cal+3", "Paolo Maldini": "hiz+4,poz+3,mar+2", "Alessandro Nesta": "hiz+4,tkl+3,poz+2", "Jaap Stam": "guc+6,mar+3,kaf+2", "Fabio Cannavaro": "hiz+4,tkl+3,kaf+2,guc+2", "Lilian Thuram": "hiz+4,guc+4", "Marcel Desailly": "guc+6,hiz+2", "Fernando Hierro": "kaf+4,uza+5,pas+3,hiz-3", "Sol Campbell": "guc+6,hiz+2,kaf+3", "Rio Ferdinand": "pas+3,hiz+3,tek+2", "Sami Hyypiä": "kaf+5,poz+3,hiz-3", "Paolo Montero": "agr+8,tkl+3", "Walter Samuel": "guc+6,kaf+3", "Roberto Ayala": "kaf+4,poz+3", "Siniša Mihajlović": "uza+6,ort+4,hiz-4", "Hakan Şükür": "kaf+5,fin+2,hiz-2,guc+2", "Emre Belözoğlu": "tek+3,pas+2,agr+4,tkl-1", "Sergen Yalçın": "tek+5,viz+4,uza+3,cal-6,dyn-4", "Rüştü Reçber": "cik+3", "Hasan Şaş": "hiz+3,tek+3,ort+2", "Okan Buruk": "cal+3,uza+2,pas+2"};
const hintOf=n=>{const h=HINT[n];if(!h)return null;const o={};h.split(',').forEach(x=>{const m=x.match(/^(\w+)([+-]\d+)$/);o[m[1]]=+m[2]});return o};
const WK=[["Cristiano Ronaldo", "O", 85, 6, 20, "Sporting CP", "hiz+5,tek+6,ort+2,kaf+1"], ["Wayne Rooney", "F", 85, 6, 19, "Everton", "guc+4,fin+2,tek+3"], ["Andrés Iniesta", "O", 84, 8, 18, "Barcelona", "tek+5,viz+4,pas+3"], ["Daniele De Rossi", "O", 83, 7, 17, "Roma", "tkl+3,pas+2"], ["Philipp Lahm", "D", 83, 8, 17, "Bayern München", "hiz+2,poz+3,pas+2"], ["Bastian Schweinsteiger", "O", 84, 7, 17, "Bayern München", "pas+2,cal+2"], ["Kevin Kurányi", "F", 82, 9, 16, "VfB Stuttgart", "kaf+2"], ["Lukas Podolski", "F", 85, 5, 17, "1. FC Köln", "uza+4,hiz+2"], ["Jérémy Toulalan", "O", 83, 7, 15, "Nantes", "tkl+3"], ["Louis Saha", "F", 78, 12, 16, "Metz", "hiz+3"], ["Robin van Persie", "F", 83, 8, 18, "Feyenoord", "tek+4,uza+3"], ["Wesley Sneijder", "O", 84, 7, 18, "Ajax", "uza+4,pas+3,viz+3"], ["Arjen Robben", "O", 84, 8, 18, "Groningen", "hiz+6,tek+5,kaf-3"], ["John Heitinga", "D", 83, 7, 15, "Ajax", ""], ["Klaas-Jan Huntelaar", "F", 83, 6, 17, "PSV Eindhoven", "fin+3"], ["Ricardo Quaresma", "O", 83, 8, 16, "Sporting CP", "tek+5,hiz+3"], ["Hugo Viana", "O", 83, 9, 15, "Sporting CP", "pas+3"], ["Ricardo Carvalho", "D", 78, 11, 17, "Porto", "poz+3"], ["Kaká", "O", 82, 9, 19, "São Paulo", "tek+3,hiz+3,viz+3"], ["Robinho", "F", 84, 7, 17, "Santos", "tek+5,hiz+4"], ["Ronaldinho", "O", 80, 14, 19, "Grêmio", "tek+6,viz+3,uza+3"], ["Carlos Tevez", "F", 84, 8, 18, "Boca Juniors", "guc+3,hiz+2,agr+3"], ["Javier Mascherano", "O", 84, 7, 17, "River Plate", "tkl+4,agr+3"], ["Zlatan Ibrahimović", "F", 81, 11, 18, "Malmö FF", "tek+4,guc+4"], ["Petr Čech", "K", 82, 9, 18, "Chmel Blšany", ""], ["Didier Drogba", "F", 78, 11, 17, "Le Mans", "guc+5,kaf+3"], ["Tuncay Şanlı", "F", 82, 9, 16, "Sakaryaspor", "hiz+2"], ["Servet Çetin", "D", 81, 9, 15, "Sivasspor", ""], ["Glen Johnson", "D", 84, 6, 16, "West Ham United", "hiz+2"], ["José Antonio Reyes", "F", 83, 9, 17, "Sevilla", "hiz+3,tek+3"]];
const WKPA={"Antonio Cassano": 18, "Steven Gerrard": 18, "Joe Cole": 17, "Xabi Alonso": 18, "Iker Casillas": 18, "Javier Saviola": 17, "Andrés D'Alessandro": 16, "Adriano": 18, "Júlio Baptista": 16, "John Terry": 17, "Ashley Cole": 17, "Michael Carrick": 16, "Jermain Defoe": 16, "Frank Lampard": 17, "Djibril Cissé": 17, "Andrea Pirlo": 18, "Alberto Gilardino": 17, "Luca Toni": 16, "Adrian Mutu": 16, "Pablo Aimar": 17, "Tomáš Rosický": 17, "Michael Ballack": 18, "Cristian Chivu": 16, "Rafael van der Vaart": 17, "Mateja Kežman": 16, "Fernando Torres": 18, "Xavi Hernández": 18, "Carles Puyol": 17, "Vicente Rodríguez": 16, "Emre Belözoğlu": 16, "Nihat Kahveci": 16, "Gökdeniz Karadeniz": 15, "Ledley King": 16, "Robbie Keane": 16, "Samuel Eto'o": 18, "Michael Essien": 17, "Florent Malouda": 16, "Philippe Mexès": 16, "Juan Román Riquelme": 17, "Nicolás Burdisso": 15, "Fernando Cavenaghi": 15, "Dimitar Berbatov": 17, "Sebastian Deisler": 17, "Christoph Metzelder": 16, "Sebastian Kehl": 16, "Owen Hargreaves": 16, "Roque Santa Cruz": 16, "Gareth Barry": 16, "Scott Parker": 16, "Kieron Dyer": 16, "Harry Kewell": 17, "Jonathan Woodgate": 16, "Craig Bellamy": 16, "Shaun Wright-Phillips": 16, "Diego Tristán": 16, "David Albelda": 16, "Carlos Marchena": 15, "Gennaro Gattuso": 16, "Gianluca Zambrotta": 17, "Walter Samuel": 17, "Sébastien Frey": 16, "Massimo Oddo": 15, "Mauro Camoranesi": 15, "Vincenzo Iaquinta": 16, "David Pizarro": 16, "Mikel Arteta": 16, "Deco": 17, "Maniche": 16, "Fernando Meira": 15, "Jorge Andrade": 15, "Mark van Bommel": 16, "Ruud van Nistelrooy": 18, "Stilian Petrov": 15, "Jan Koller": 16, "Wilfred Bouma": 15, "Andy van der Meyde": 15, "Giorgos Karagounis": 15, "Giourkas Seitaridis": 15, "Yegor Titov": 16, "Maksim Shatskikh": 15, "Adriano Leite": 18, "Sidney Govou": 15, "Steed Malbranque": 15};
const PHY=['hiz','dyn','guc'];
function mkAttrs(pos,qa,sp,age,arch,hint){
  const a={},off=OFF[pos],ar=hint||ARCH[pos][arch%ARCH[pos].length],w=PRW[pos],nz=k=>(R()+R()+R()-1.5)*k;
  ATT.forEach(([k])=>{let v;
    if(PHY.includes(k))v=11+(qa-11)*.45+(ar[k]||0)+nz(2.6)-(k!='guc'?Math.max(0,age-29)*.5:0)+(k=='guc'?Math.min(0,age-21)*.4:0);
    else if(k=='agr')v=8+gauss()*2.5+(ar[k]||0);
    else if(MENT.includes(k))v=(w[k]!=null?qa-1:10+(qa-11)*.55)+(age-25)*.22+(ar[k]||0)+nz(1.8);
    else v=(w[k]!=null&&w[k]>=.1?qa:w[k]!=null?qa-2:qa-3+(off[k]??0))+(ar[k]||0)+nz(sp*.8);
    a[k]=clamp(Math.round(v),1,20)});
  const adj=Object.keys(w).filter(k=>!PHY.includes(k));
  for(let it=0;it<4;it++){const d=qa-PR[pos](a);if(Math.abs(d)<.5)break;const st=Math.sign(d)*Math.max(1,Math.round(Math.abs(d)*1.2));adj.forEach(k=>a[k]=clamp(a[k]+st,1,20))}
  return a;
}
function mkPlayer(pos,q,t,age,nm,fx){
  age=age||ri(18,33);const qa=fx?q:q-(age<20?2:age<22?1:age>31?1:0),sp=fx?1.6:3.2;
  const a=mkAttrs(pos,fx?qa:qa+(R()+R()+R()-1.5)*1.2,sp,age,Math.floor(R()*4),nm&&hintOf(nm));
  const n=nm||(t>=0&&G.T[t]&&G.T[t].lg?lgName(G.T[t].lg):R()<.15?forName():pick(FIRST)+' '+pick(LAST));
  const p={id:G.P.length,n,pos,age,a,t,pa:0,wg:0,cw:20,cond:100,mor:70,inj:0,ban:0,apps:0,gls:0,ast:0,rs:0,yc:0,list:false};
  const o=ov(p);p.pa=clamp(o+(age<=19?ri(2,6):age<=21?ri(1,4):age<=23?ri(0,2):0),1,20);
  G.P.push(p);return p;
}
function mkYouth(ti,pos){const T=G.T[ti],pa=clamp(Math.round(6.5+T.rp/16+gauss()*2),5,20),age=ri(16,18);
  const p=mkPlayer(pos||pick('KDDDOOOFF'),Math.max(3,pa-ri(3,6)),ti,age,null,true);p.pa=Math.max(pa,ov(p));p.cw=0;p.wg=r2(mwage(p,T.rp)*.5);p.ct=G.season+3;return p}
const mkFA=()=>mkPlayer(pick('KDDOOOFF'),ri(7,10),-1,ri(22,31));
/* yurtdışı piyasası: her transfer döneminde birkaç yabancı oyuncu teklif edilir, dönem kapanınca kalanlar başka kulüplere gider */
function foreignOpen(){for(let i=0;i<8;i++){const p=mkPlayer(pick('KDDOOOFF'),clamp(Math.round(11+Math.abs(gauss())*2.2),11,18),-3,ri(22,30),forName(),true);p.pa=ov(p)}}
function foreignClose(){G.P.forEach(p=>{if(p.t==-3)G.P[p.id]={id:p.id,n:p.n,t:-2}})}
const fin0=()=>({tv:0,gate:0,prize:0,sale:0,wage:0,buy:0,opex:0,eu:0});
const mkTeam=(n,s,c1,c2,rp,div)=>({n,s,c1,c2,rp,base:rp,div,cash:0,f:'4-4-2',st:I0(),lst:I0(),lu:[],hist:[],fin:fin0()});

/* ---------- kadro seçimi ---------- */
const fpar=f=>f.split('-').map(Number);
const slots=f=>{const[d,o,a]=fpar(f);return['K',...Array(d).fill('D'),...Array(o).fill('O'),...Array(a).fill('F')]};
const coordsT=T=>T.cs&&T.cs.length==11?T.cs:coords(T.f);
const posY=y=>y>=60?'D':y>=33?'O':'F';
const coords=f=>{const[d,o,a]=fpar(f),row=(n,y)=>Array.from({length:n},(_,i)=>[(i+1)/(n+1)*100,y]);return[[50,90],...row(d,71),...row(o,47),...row(a,21)]};
function pickXI(ti,f,lu0){
  const sl=slots(f),lu=lu0?[...lu0]:Array(11).fill(null),used=new Set(lu.filter(x=>x!=null)),pool=squad(ti).filter(ok);
  for(const nat of[true,false])sl.forEach((pos,i)=>{if(lu[i]!=null)return;let b=null,bv=-1;for(const p of pool){if(used.has(p.id)||(nat&&p.pos!=pos))continue;const v=eff(p,pos);if(v>bv){bv=v;b=p}}if(b){lu[i]=b.id;used.add(b.id)}});
  return lu;
}
const autoPick=ti=>{const T=G.T[ti];T.lu=pickXI(ti,T.f);return T.lu};
/* yedek kulübesi (en fazla 7): kullanıcının seçimi korunur, maç önü eksikler doldurulur */
function fixBench(ti,fill){
  const T=G.T[ti],seen=new Set(T.lu);T.bn=(T.bn||[]).filter(id=>{const p=G.P[id];if(!p||p.t!=ti||!ok(p)||seen.has(id))return false;seen.add(id);return true}).slice(0,7);
  if(fill){const rest=squad(ti).filter(p=>ok(p)&&!seen.has(p.id)).sort((x,y)=>ov(y)-ov(x));
    if(!T.bn.some(id=>G.P[id].pos=='K')){const k=rest.find(p=>p.pos=='K');if(k&&T.bn.length<7){T.bn.unshift(k.id);seen.add(k.id)}}
    for(const p of rest){if(T.bn.length>=7)break;if(!seen.has(p.id)){T.bn.push(p.id);seen.add(p.id)}}}
  return T.bn;
}
function fixLU(ti){
  const T=G.T[ti],seen=new Set(),out=[];
  const lu=Array.from({length:11},(_,i)=>{const id=T.lu[i];if(id==null)return null;const p=G.P[id];if(!p||p.t!=ti||!ok(p)||seen.has(id)){if(p&&p.t==ti)out.push(p.n);return null}seen.add(id);return id});
  T.lu=pickXI(ti,T.f,lu);return out;
}

/* ---------- takım hatları ve maç modeli ---------- */
const WT={D:[1,1,1,1,.75,.5],O:[1,1,1,1,.9,.6],F:[1,1,.75,.6,.5]};
const arK=v=>!v?0:v[1]<-6?1:v[1]>6?-1:0;
function lines(ids,sl,st,home,ar){
  const g={K:[],D:[],O:[],F:[]};let pas=0,dy=0,n=0,hA=0,nA=0,hD=0,nD=0,aA=0,aM=0,aD=0,fw=0,hav=0,nh=0,havD=0,ort=0,no=0,cal=0,agr=0,cik=8;
  ids.forEach((id,i)=>{if(id==null)return;const p=G.P[id],pos=sl[i],r=eff(p,pos);g[pos].push(r);
    const k=arK(ar&&ar[i]);if(k==1){if(pos=='D'){aA+=.3*r;aD-=.3*r;fw++}else if(pos=='O'){aA+=.3*r;aD-=.15*r;aM-=.1*r}}else if(k==-1){if(pos=='F'){aM+=.3*r;aA-=.35*r}else if(pos=='O'){aD+=.25*r;aA-=.25*r}}
    const a=p.a;if(pos=='K')cik=a.cik??8;else{pas+=.6*a.pas+.4*(a.tek??a.pas);dy+=a.dyn;cal+=a.cal??10;agr+=a.agr??8;n++}
    if(pos=='O'||pos=='F'){hA+=a.hiz;nA++;if(pos=='F'||arK(ar&&ar[i])==1){hav+=a.kaf??8;nh++}}if(pos=='D'||pos=='O'){ort+=a.ort??8;no++}if(pos=='D'){hD+=.7*a.hiz+.3*(a.poz??a.hiz);havD+=((a.kaf??8)+(a.guc??8))/2;nD++}});
  const sum=k=>g[k].sort((a,b)=>b-a).reduce((s,v,i)=>s+v*(WT[k][i]??.4),0),K=g.K[0]||2,Ds=sum('D'),Os=sum('O'),Fs=sum('F');
  let Def=1.5*K+Ds+.3*Os+aD,Mid=Os+.3*Ds+.25*Fs+aM,Att=Fs+.4*Os+.1*Ds+aA;
  if(g.D.length<4)Def*=.93;if(g.O.length<3)Mid*=.9;if(!g.F.length)Att*=.8;
  if(home){Att*=1.4;Mid*=1.13;Def*=1.11}
  return{Def,Mid,Att,pas:n?pas/n:8,dy:n?dy/n:8,hA:nA?hA/nA:8,hD:nD?hD/nD:8,hav:nh?hav/nh:8,havD:nD?havD/nD:8,ort:no?ort/no:8,cal:n?cal/n:10,agr:n?agr/n:8,cik,st,fw};
}
const REF0={Def:82,Mid:70,Att:49,pas:11,dy:11,hA:11,hD:11,hav:11,havD:11,ort:11,cal:11,agr:8,cik:11,st:I0()};
function computeRef(){const L=G.T.map((T,i)=>i).filter(i=>G.T[i].div==1).map(i=>lines(G.T[i].lu,slots(G.T[i].f),I0(),false));
  const r={...REF0};['Def','Mid','Att','pas','dy','hA','hD','hav','havD','ort','cal','agr','cik'].forEach(k=>r[k]=L.reduce((s,x)=>s+x[k],0)/L.length);G.ref=r}
const idx=(L,k)=>Math.round(100*L[k]/(G.ref||REF0)[k]);

/* ---------- fikstür, güç, beklenti ---------- */
function makeFx(list){
  const n=list.length,t=[...list].sort(()=>R()-.5),r=[];
  for(let k=0;k<n-1;k++){const w=[];for(let i=0;i<n/2;i++){let a=t[i],b=t[n-1-i];if((i==0&&k%2)||(i>0&&i%2))[a,b]=[b,a];w.push({h:a,a:b,g:null})}r.push(w);t.splice(1,0,t.pop())}
  return r.concat(r.map(w=>w.map(f=>({h:f.a,a:f.h,g:null}))));
}
const power=ti=>squad(ti).filter(p=>!p.inj).map(ov).sort((a,b)=>b-a).slice(0,11).reduce((a,b)=>a+b,0);
function startSeason(){
  G.d1=G.T.map((T,i)=>i).filter(i=>G.T[i].div==1);G.fx=makeFx(G.d1);
  const r=[...G.d1].sort((a,b)=>power(b)-power(a));G.er={};r.forEach((i,k)=>G.er[i]=k+1);
  const k=G.er[G.u]||18;G.exp=Math.min(15,k+(k<=2?1:2));G.warn=false;G.bw=false;
  const q=G.euq||{cl:[r[0],r[1]],ue:[r[2],r[3]]};G.eu={ties:[]};q.cl.forEach(i=>{if(G.T[i].div==1)addTie(i,'cl')});q.ue.forEach(i=>{if(G.T[i].div==1)addTie(i,'ue')});
}
function news(s,b,x){G.news.unshift(Object.assign({l:`Sezon ${sname(G.season)} · Hafta ${Math.min(G.wk+1,G.fx.length||34)}`,s,b},x||{}));G.news.length=Math.min(G.news.length,60)}
/* kayıt: oyuncuların sıfır/boş alanları yazılmaz, yüklenirken geri konur */
const DEFK=new Set(['inj','ban','yc','gls','ast','mm','apps','rs','pw','list','wo','fy','cw','hp0']);
let saveWarned=false;
/* kayıt sıkıştırma: özellikler ve gelişim birikimi dizi, ondalıklar kısaltılır */
function REPL(k,v){if(k==='_e'||k==='_log'||k==='say')return undefined;if((v===0||v===false||v==null)&&DEFK.has(k))return undefined;
  if(k=='a'&&v&&typeof v=='object'&&v.kal!=null)return ATT.map(([x])=>v[x]);
  if(k=='ap'&&v&&typeof v=='object'&&!Array.isArray(v)){const a=ATT.map(([x])=>v[x]?Math.round(v[x]*100)/100:0);while(a.length&&!a[a.length-1])a.pop();return a.length?a:undefined}
  if((k=='cond'||k=='hp')&&typeof v=='number')return Math.round(v);if(k=='lr'&&typeof v=='number')return Math.round(v*10)/10;return v}
function save(){if(!G||G.obs)return;if(M)G.lm=M;else delete G.lm;
  try{localStorage.setItem(KEY,JSON.stringify(G,REPL))}
  catch(e){if(!saveWarned){saveWarned=true;ask('Oyun kaydedilemedi: tarayıcının bu sayfaya ayırdığı depolama alanı doldu. Oynamaya devam edebilirsin ama sayfayı kapatırsan son ilerleme kaybolur.',null)}}}
function upAttr(p){const o=p.a;if(o.mar!=null)return;const q=PR0[p.pos](o),a=mkAttrs(p.pos,q,1,p.age,p.id);
  a.kal=p.pos=='K'?o.kal:a.kal;a.hiz=o.hiz;a.dyn=o.dyn;for(let it=0;it<3;it++){const d=Math.round(q-PR[p.pos](a));if(!d)break;for(const k in PRW[p.pos])a[k]=clamp(a[k]+d,1,20)}p.a=a;p.ap={};delete p.tf}
const PR0={K:a=>a.kal,D:a=>.6*a.def+.2*a.hiz+.2*a.pas,O:a=>.45*a.pas+.2*a.def+.2*a.sut+.15*a.hiz,F:a=>.55*a.sut+.3*a.hiz+.15*a.pas};
function unpack(g){g.P.forEach((p,i)=>{if(p.t==-2&&p.a){g.P[i]={id:p.id,n:p.n,t:-2};return}if(!p.a)return;if(Array.isArray(p.a)){const o={};ATT.forEach(([k],i)=>o[k]=p.a[i]);p.a=o}if(Array.isArray(p.ap)){const o={};ATT.forEach(([k],i)=>{if(p.ap[i])o[k]=p.ap[i]});p.ap=o}upAttr(p);DEFK.forEach(k=>{if(p[k]==null)p[k]=k=='list'||k=='wo'?false:0})});return g}
function load(){try{const s=localStorage.getItem(KEY);return s?unpack(JSON.parse(s)):null}catch(e){return null}}
const userFx=()=>G.fx[G.wk].find(f=>f.h==G.u||f.a==G.u);
const inWin=()=>G.wk<=2||(G.wk>=16&&G.wk<=18);
const winText=()=>inWin()?`Transfer dönemi açık (${G.wk<=2?'yaz':'kış'} dönemi, ${G.wk<=2?3-G.wk:19-G.wk} hafta kaldı).`:`Transfer dönemi kapalı. ${G.wk<16?'Kış dönemi 17. haftada açılır.':'Yaz dönemi yeni sezon başında açılır.'} Serbest oyuncularla her zaman anlaşabilirsin.`;

/* ---------- transfer piyasası (insan ve yapay zekâ için aynı kurallar) ---------- */
const keyP=p=>p.t>=0&&!p.list&&!p.wo&&G.T[p.t].cash>=0&&squad(p.t).sort((a,b)=>ov(b)-ov(a)).slice(0,3).includes(p);
function price(p){if(p.t==-3)return r2(val(p)*1.3);if(p.t<0)return r2(val(p)*.2);const T=G.T[p.t];return r2(val(p)*(p.wo?.7:p.list?.85:keyP(p)?2.2:1.15)*(T.cash<0?.8:1)*(p.ct!=null&&p.ct<=G.season?.6:1))}
const hs=(a,b)=>{let h=Math.imul(a^0x9e3779b9,0x85ebca6b)^Math.imul(b,0xc2b2ae35);h^=h>>>13;h=Math.imul(h,0x5bd1e995);h^=h>>>15;return(h>>>0)%10000/10000};
const winId=()=>G.season*10+(G.wk<=2?0:1);
const clubRes=p=>p.t<0?price(p):r2(price(p)*(p.wo?.75+.2*hs(p.id,winId()):keyP(p)?.9+.3*hs(p.id,winId()):.85+.2*hs(p.id,winId())));
const wageRes=(p,b)=>r2(wageDemand(p,b)*(.85+.15*hs(p.id+7,winId()+b)));
const wageDemand=(p,b)=>r2(Math.max(mwage(p,G.T[b].rp)*1.1,p.t>=0?p.wg*1.05:0));
const expRp=p=>clamp((ov(p)-7)*9,0,95);
const willing=(p,b)=>G.T[b].rp>=Math.min(expRp(p),(p.t>=0?G.T[p.t].rp:p.t==-3?60:(p.lrp||0))+5)-10-(p.wo?12:0);
function why(p,b){
  const B=G.T[b];if(p.t==b)return'Senin oyuncun';
  if(p.t!=-1&&!inWin())return'Dönem kapalı';
  if(p.t>=0&&squad(p.t).length<=18&&!p.wo)return'Satılık değil';
  if(!willing(p,b))return'İlgilenmiyor';
  if(price(p)>B.cash)return'Nakit yetmiyor';
  if(wageBill(b)+wageDemand(p,b)>cap(B))return'Maaş limiti';
  if(squad(b).length>=30)return'Kadro dolu';
  return'';
}
function doTransfer(p,b,amt,len,wg){
  const from=p.t;if(from>=0){const F=G.T[from];F.cash=r2(F.cash+amt);F.fin.sale+=amt;F.lu=F.lu.map(x=>x==p.id?null:x)}
  const B=G.T[b];p.wg=wg??wageRes(p,b);B.cash=r2(B.cash-amt);B.fin.buy+=amt;
  p.t=b;p.cw=0;p.list=false;p.wo=false;p.hp=70;p.ct=G.season+(len||clen(p))-1;p.mor=Math.min(100,p.mor+8);
  if(ov(p)>=14&&from!=G.u&&from!=-1&&b!=G.u&&!G.obs)news(`Transfer: ${p.n}`,from>=0?`${G.T[from].n}, ${p.n} (${POS[p.pos]}, ${p.age}) oyuncusunu ${money(amt)} bedelle ${G.T[b].n} kulübüne sattı.`:`${G.T[b].n}, yurtdışından ${p.n} (${POS[p.pos]}, ${p.age}) ile ${money(amt)} bedelle anlaştı.`);
}
function release(p,free){const T=G.T[p.t];if(!free){const c=r2(p.wg*.5*Math.max(1,(p.ct??G.season)-G.season+1));T.cash=r2(T.cash-c);T.fin.wage+=c}T.lu=T.lu.map(x=>x==p.id?null:x);T.bn=(T.bn||[]).filter(x=>x!=p.id);p.lrp=T.rp;p.t=-1;p.list=false;p.wo=false;p.fy=0}
const relCost=p=>r2(p.wg*.5*Math.max(1,(p.ct??G.season)-G.season+1));
/* sözleşme yenileme: oyuncunun talebi ve kabul şartı herkes için aynı */
function renewTerms(p){const T=G.T[p.t];
  if(p.wo)return{no:`${p.n} ayrılmak istiyor; yeni sözleşme imzalamaz.`};
  if((p.hp??70)<40)return{no:`${p.n} kulüpteki durumundan mutsuz; şu an yeni sözleşme konuşmak istemiyor.`};
  if(T.rp<expRp(p)-15)return{no:`${p.n} kendini daha büyük bir kulüpte görüyor; sözleşme uzatmak istemiyor.`};
  return{w:r2(Math.max(p.wg,mwage(p,T.rp))*((p.hp??70)<55?1.2:1.05))}}
function needOf(ti){
  const T=G.T[ti],lu=pickXI(ti,T.f),sl=slots(T.f),gr={};let tot=0,n=0;
  lu.forEach((id,i)=>{const v=id==null?0:ov(G.P[id]);(gr[sl[i]]=gr[sl[i]]||[]).push(v);tot+=v;n++});
  let b=null;for(const pos in gr){const w=Math.min(...gr[pos]),gap=tot/n-w;if(!b||gap>b.gap)b={pos,w,gap}}return b;
}
function aiBuy(ti){
  const T=G.T[ti],nd=needOf(ti);if(!nd||squad(ti).length>=28)return;const rich=T.cash>.6*revOf(T);
  const c=G.P.filter(p=>p.t!=ti&&p.t!=-2&&p.pos==nd.pos&&p.age<=31&&ov(p)>=nd.w+(rich?1:2)&&price(p)<=T.cash*.8&&why(p,ti)=='').sort((a,b)=>ov(b)-ov(a)||price(a)-price(b));
  const p=c[0];if(!p)return;const amt=clubRes(p);
  if(p.t==G.u&&!G.obs){if(!G.news.some(n=>n.of&&!n.done&&n.of.pid==p.id))news(`${T.n} transfer teklifi yaptı`,`${T.n}, ${p.n} (${POS[p.pos]}, ${p.age} yaş) için ${money(amt)} önerdi. Piyasa değeri ${money(val(p))}. Teklif bu hafta geçerli.`,{of:{pid:p.id,ti,amt},ow:G.wk});return}
  doTransfer(p,ti,amt);chooseForm(ti);
}
function aiSell(ti){
  const T=G.T[ti],sq=squad(ti),rv=revOf(T),xi=new Set(pickXI(ti,T.f));
  const wb=wageBill(ti);
  if(T.cash<0||wb>cap(T)){const c=sq.filter(p=>!xi.has(p.id)&&!p.list).sort((a,b)=>b.wg-a.wg)[0];if(c)c.list=true}
  if(T.cash<-.15*rv||wb>1.1*cap(T)){const c=sq.filter(p=>!p.list).sort((a,b)=>b.wg-a.wg)[0];if(c)c.list=true}
  if((T.cash<-.1*rv||sq.length>28)&&sq.length>18){const c=sq.filter(p=>!xi.has(p.id)).sort((a,b)=>b.wg/Math.max(1,ov(b))-a.wg/Math.max(1,ov(a)))[0];if(c)release(c)}
}
function aiFill(){
  G.T.forEach((T,i)=>{const need=isAI(i)?{K:2,D:6,O:6,F:4}:{K:2,D:5,O:5,F:3};
    for(const pos in need){let c=squad(i).filter(p=>p.pos==pos).length;
      while(c<need[pos]){if(T.div==0){mkPlayer(pos,T.q-1,i,ri(19,28),null,true).ct=G.season+2;c++;continue}const fa=isAI(i)?G.P.filter(p=>p.t==-1&&p.pos==pos&&why(p,i)=='').sort((a,b)=>ov(b)-ov(a))[0]:null;
        if(fa)doTransfer(fa,i,price(fa));else mkYouth(i,pos);c++}}});
  let n=G.P.filter(p=>p.t==-1).length;while(n++<15)mkFA();
}
function aiMarket(){G.T.map((_,i)=>i).filter(i=>isAI(i)&&G.T[i].div!=0).sort(()=>R()-.5).forEach(i=>{aiSell(i);const T=G.T[i];if(T.div==1&&R()<(T.cash>.6*revOf(T)?.9:.5))aiBuy(i)})}

/* ---------- maç ---------- */
function newMatch(h,a,neu){
  const M={neu:!!neu,ar:[null,null],cs:[null,null],tac:false,xg:[0,0],os:[0,0],co:[0,0],fl:[0,0],ck:[[0,0,0,0],[0,0,0,0]],ls:[{Def:0,Mid:0,Att:0},{Def:0,Mid:0,Att:0}],t:[h,a],min:0,g:[0,0],sh:[0,0],ot:[0,0],yc:[0,0],rc:[0,0],pc:0,ev:[],lu:[],sl:[],m:[],m0:[],mode:[null,null],bench:[],subs:[0,0],rt:{},on:{},side:{},yp:[],inj:[],scorers:[],ai:[isAI(h),isAI(a)],done:false,pause:false,ke:[],ph:[],ht:null};M.inf=mInfo(h,a);
  [h,a].forEach((ti,s)=>{const T=G.T[ti];if(isAI(ti)){autoPick(ti);T.bn=[]}else fixLU(ti);M.lu[s]=[...T.lu];M.sl[s]=slots(T.f);if(!isAI(ti)){M.ar[s]=T.ar?[...T.ar]:null;M.cs[s]=coordsT(T).map(c=>[...c])}
    M.bench[s]=[...fixBench(ti,true)];
    squad(ti).forEach(p=>M.side[p.id]=s);M.lu[s].forEach(id=>{if(id!=null){M.rt[id]=6.3;M.on[id]=0}})});
  for(let s=0;s<2;s++){const ti=M.t[s],o=1-s;
    if(isAI(ti)){const O=lines(M.lu[o],M.sl[o],S2I(G.T[M.t[o]].lst),hm(M,o),M.ar[o]);M.m[s]=bestIns(M.lu[s],M.sl[s],hm(M,s),O,'gd',true)}else M.m[s]={...S2I(G.T[ti].st)};M.m0[s]={...M.m[s]}}
  return M;
}
function mInfo(h,a){const x=hh(G.season,G.wk,h,a),T=G.T[h],tmp=Math.round(23-18*Math.sin(Math.PI*clamp(G.wk,0,34)/34)+(x>>>12)%5-2);
  return{ref:FIRST[x%FIRST.length]+' '+LAST[(x>>>8)%LAST.length],att:Math.round((T.base||60)*(T.div==0?900:400)*(.75+((x>>>16)%50)/100)/10)*10,wx:['Açık','Parçalı bulutlu','Yağmurlu','Rüzgârlı','Kapalı'][(x>>>4)%5]+', '+tmp+'°C'}}
const sc=M=>`${G.T[M.t[0]].s} ${M.g[0]}-${M.g[1]} ${G.T[M.t[1]].s}`;
const hm=(M,s)=>s==0&&!M.neu;
/* ---------- maç anlatımı: duruma göre çeşitli cümleler ---------- */
const TX={
 co:['{t} korner kazandı.','{t} için korner.','Top auta çıktı, {t} korner kullanacak.'],
 fk:['{t} ceza sahası yakınında serbest vuruş kazandı.','Tehlikeli bölgede faul; {t} serbest vuruş kullanacak.'],
 dr:['{n} rakibini çalımlayıp ceza sahasına girdi.','{n} topla birlikte savunmanın arasından sıyrıldı.','{n} hızlı bir çalımla ceza sahasına sokuldu.'],
 hr:['{t} ön alanda topu kaptı.','{n} baskıyla rakipten topu kazandı.'],
 os:['{n} ofsayta yakalandı, yan hakem bayrağı kaldırdı','{n} savunmanın arkasına sarktı ama bayrak havada: ofsayt','Ara pas {n:i} buldu, fakat yan hakem ofsayt dedi','{o} ofsayt tuzağını iyi kurdu; {n} ofsayta düştü','{n} koşusuna erken başladı, ofsayt','{n} kaleciyle karşı karşıya kalacaktı ama pozisyon ofsayt','{t} atağında son pas {n:i} buldu; ofsayt bayrağı kalktı'],
 g0:['{n} ceza sahasında topla buluştu ve köşeye bıraktı','{n} kaleciyle karşı karşıya kaldı, soğukkanlı bitirdi','{n} iki savunmacıyı geçip şutunu çekti, top ağlarda','{n} penaltı noktası civarından plaseyi yaptı','{n} seken topu boş kaleye tamamladı','{n} yakın direğe sert vurdu, kaleci kıpırdayamadı','{n} topu göğsüyle yumuşattı ve voleyi indirdi','{n} kaleciyi çalımlayıp topu ağlara yolladı','{n} karambolde en hızlı davranan oldu','{n} ters köşeye bıraktı'],
 g0a:['{a} ara pasıyla {n:i} kaleciyle buluşturdu, {n} hata yapmadı','{a} kanattan çevirdi, {n} tek vuruşla ağları buldu','{a} ile verkaç yapan {n} topu ağlara gönderdi','{a} geriye çevirdi, {n} sert vurdu: gol','{a:in} harika pasında {n} kaleciyi avladı'],
 g1:['{t} top kazanır kazanmaz çıktı, {n} kaleciyi geçip ağlara gönderdi','kontra atakta {n} tek başına koştu ve bitirdi','üçe iki yakalayan {t}, {n} ile golü buldu','{n} savunmanın arkasına sarktı ve kaleciyi avladı'],
 g1a:['{a} topu yarı sahadan taşıdı, {n} bitirdi','{a} kontrada {n:i} gördü, {n} affetmedi','hızlı hücumda {a} pas verdi, {n} gol'],
 g2:['{n} 25 metreden füzeyi gönderdi','{n:in} uzaktan şutu direği yalayıp ağlara gitti','{n} vole vurdu, top doksana','{n} ceza sahası dışından plaseyi yaptı, top üst köşede','{n:in} sert şutu sekip ağlara gitti'],
 g3:['{n} ortaya yükseldi, kafayla ağları sarstı','korner sonrası {n} kafayı vurdu, top ağlarda','{n} arka direkte kafayla bitirdi','{n} savunmanın önüne geçip kafayla golü attı'],
 g3a:['{a:in} ortasında {n} kafayla ağları buldu','{a} kanattan ortaladı, {n} kafayla tamamladı','{a:in} duran topunda {n} yükseldi: gol'],
 g3h:['{a:in} ortasında {n} kafayla ağları buldu','{a} kanattan ortaladı, {n} kafayla tamamladı','{a:in} ortasına {n} kafayı vurdu: gol'],
 sv:['{n} vurdu, kaleci {k} müthiş bir refleksle çıkardı','{n} şutunu çekti, {k} köşeden çeldi','{n:in} plasesini {k} parmak uçlarıyla kornere tokatladı','{n} karşı karşıya kaldı ama {k} yerinden çıkıp kapattı','{k} {n:in} sert şutunu iki hamlede kontrol etti'],
 svc:['{t} kontraya çıktı, {n} vurdu, {k} kurtardı','hızlı hücumda {n} kaleciyle karşı karşıya, {k} bire birde kazandı'],
 svl:['{n} uzaktan şansını denedi, {k} rahat kontrol etti','{n:in} uzaktan sert şutunu {k} kornere çeldi'],
 svh:['ortaya {n} kafayla vurdu, {k} topu kontrol etti','{n:in} kafa vuruşunda {k} son anda uzandı'],
 po:['{n} vurdu, top direkten döndü','{n:in} şutu üst direğe çarptı','{n:in} plasesi direği yalayıp auta gitti'],
 bl:['{n} şut çekti, savunma bloke etti','{n:in} şutu savunmadan sekip kornere gitti','{n} vurdu ama araya giren savunma topu uzaklaştırdı'],
 ms:['{n} iyi pozisyonda topu kaçırdı','{n} vurdu, top üstten auta çıktı','{n} kaleyi tutturamadı','{n:in} şutu az farkla dışarıda','{n} topa iyi vuramadı','{n} boş pozisyonda tribünlere gönderdi'],
 msl:['{n} ceza sahası dışından vurdu, top auta gitti','{n:in} uzaktan şutu kaleyi bulmadı'],
 msh:['{n} ortaya yükseldi ama kafa vuruşu auta gitti','{n:in} kafası üstten dışarıda'],
 fill:['{t} orta sahada topu çeviriyor.','{p} kanattan bindiriyor, ortası savunmadan döndü.','{t} baskıyı artırdı.','{t} topu geride tutuyor.','Tribünler {t} için ayakta.','{t} korner kazandı, savunma uzaklaştırdı.','{p} faul yaptı, hakem oyunu durdurdu.','{t} serbest vuruş kazandı; {p} topun başında ama duvar engelledi.','{p} uzun topla kanadı değiştirdi.','{p} çalımla iki oyuncuyu geçti ama topu kaptırdı.','{t} pas yaparak boşluk arıyor.','{p} sakatlık geçirdi, kısa bir tedaviden sonra oyuna döndü.','{o} savunması kademeli çalışıyor, {t} pozisyona giremiyor.','{p} geriye yardıma geldi ve topu kazandı.','{t} taç atışı kazandı.','{p} şut çekmek yerine pası tercih etti.','{p} ile {o} oyuncusu arasında ikili mücadele; oyun sertleşiyor.']};
/* Türkçe ek: ünlü uyumu ve kaynaştırma harfiyle (Hagi'nin, Jardel'i, Revivo'yu) */
const VW='aeıioöuüâáàäãéèêíìîóòôõúùû';const VMAP={â:'a',á:'a',à:'a',ä:'e',ã:'a',é:'e',è:'e',ê:'e',í:'i',ì:'i',î:'i',ó:'o',ò:'o',ô:'o',õ:'o',ú:'u',ù:'u',û:'u'};
function ek(n,t){const w=n.toLocaleLowerCase('tr');let lv='e';for(let i=w.length-1;i>=0;i--)if(VW.includes(w[i])){lv=VMAP[w[i]]||w[i];break}
  const h={a:'ı',ı:'ı',e:'i',i:'i',o:'u',u:'u',ö:'ü',ü:'ü'}[lv]||'i',endV=VW.includes(w[w.length-1]);
  return n+"'"+(t=='in'?(endV?'n':'')+h+'n':(endV?'y':'')+h)}
const cpick=a=>a[Math.floor(Math.random()*a.length)];
const tx=(k,v)=>cpick(TX[k]).replace(/\{(\w)(?::(\w+))?\}/g,(_,c,t)=>v[c]==null?'':t?ek(v[c],t):v[c]);
/*ENGINE*/
function card(M,s,red,say,pid){
  const c=M.lu[s].map((id,i)=>[id,M.sl[s][i]]).filter(x=>x[0]!=null&&x[1]!='K'),x=pid!=null?[pid]:wpick(c,x=>({D:2.2,O:2,F:1.2})[x[1]]*G.P[x[0]].a.agr/9);if(!x)return;
  const p=G.P[x[0]];let sy=false;if(!red&&M.yp.includes(p.id)){if(R()<.65)return;red=true;sy=true}
  if(red){M.rc[s]++;M.ke&&M.ke.push([s,'r',p.n,M.min]);M.lu[s][M.lu[s].indexOf(p.id)]=null;p.ban=2;M.rt[p.id]-=1.5;const k=M.lu[s].filter(x=>x!=null).length;say&&say(`KIRMIZI KART! ${sy?p.n+' ikinci sarı karttan oyundan atıldı':cpick([p.n+' arkadan yaptığı sert müdahale sonrası doğrudan kırmızı kart gördü',p.n+' son adam olarak rakibini düşürdü, hakem kırmızı kartı çıkardı',p.n+' rakibine yaptığı hareket sonrası oyundan atıldı'])}. ${G.T[M.t[s]].n} ${k} kişi kaldı.`,'red',s);if(!M.ai[s]&&say){M.pause=true;M.tac=true;say(`Oyun durdu. ${k} kişiyle yeni düzeni kur: oyuncuları sahada sürükleyerek yerleştir, gerekirse oyuncu değiştir.`,'ht',s)}}
  else{M.yc[s]++;M.yp.push(p.id);p.yc++;M.rt[p.id]-=.3;if(p.yc>=4){p.yc=0;p.ban=2}say&&say(cpick([`${p.n} sert müdahale sonrası sarı kart gördü.`,`${p.n} itiraz edince hakem sarı kartı çıkardı.`,`Taktik faul yapan ${p.n} sarı kart gördü.`,`${p.n} geç kaldığı müdahale yüzünden sarı kart gördü.`,`${p.n} topu oyundan uzaklaştırdığı için sarı kart gördü.`]),'',s)}
}
const bestBench=(M,s,pos)=>M.bench[s].map(id=>G.P[id]).filter(ok).sort((a,b)=>eff(b,pos)-eff(a,pos))[0];
function doSub(M,s,i,inId,say){
  const out=G.P[M.lu[s][i]],pin=G.P[inId];M.lu[s][i]=inId;M.on[inId]=M.min;M.rt[inId]=6.3;M.subs[s]++;M.bench[s]=M.bench[s].filter(x=>x!=inId);
  say&&say(`Oyuncu değişikliği (${G.T[M.t[s]].s}): ${pin.n} girdi, ${out?out.n:'—'} çıktı.`,'',s);
}
function injure(M,s,say,pid){
  const c=M.lu[s].filter(id=>id!=null);if(!c.length)return;const id=pid!=null&&c.includes(pid)?pid:pick(c),p=G.P[id],i=M.lu[s].indexOf(id),w=ri(1,5);
  p.inj=w+1;M.inj.push([s,p.n,w]);M.ke&&M.ke.push([s,'i',p.n,M.min]);say&&say(cpick([`${p.n} sakatlandı ve oyuna devam edemiyor.`,`${p.n} yerde kaldı; sağlık ekibi işaret veriyor, devam edemeyecek.`,`${p.n} topa uzanırken sakatlandı, kenara geliyor.`]),'red',s);
  const b=M.subs[s]<3&&bestBench(M,s,M.sl[s][i]);if(b)doSub(M,s,i,b.id,say);else M.lu[s][i]=null;
}
function aiAdj(M,s,say){
  if(M.min%15==0&&M.min<=75&&!M.mode[s]){const o=1-s,O=lines(M.lu[o],M.sl[o],M.m[o],hm(M,o),M.ar&&M.ar[o]),st=bestIns(M.lu[s],M.sl[s],hm(M,s),O,'gd',false);if(!insEq(st,M.m[s])){M.m[s]=st;say&&say(`${G.T[M.t[s]].n} talimatlarını değiştirdi: ${insTxt(st).toLocaleLowerCase('tr')}.`,'',s)}}
  if(M.min%5==0&&M.min>=60){const d=M.g[s]-M.g[1-s],o=1-s,Ls=lines(M.lu[s],M.sl[s],M.m[s],hm(M,s)),Lo=lines(M.lu[o],M.sl[o],M.m[o],hm(M,o)),r=(Ls.Att+Ls.Mid+Ls.Def)/Math.max(1,Lo.Att+Lo.Mid+Lo.Def);
    /* menajer kararı: geride → yüklen; önde → skoru koru; berabere ve zayıf taraf → puanı koru, güçlü ev sahibi → galibiyet ara */
    const mode=d<0?'chase':d>0&&(M.min>=75&&d==1||M.min>=80)?(M.min>=84||d>=2?'hold':'keep'):d==0&&M.min>=70?(r<(hm(M,s)?.97:1.05)?'keep':r>1.1&&hm(M,s)?'chase':null):null;
    if(mode&&M.mode[s]!=mode){M.mode[s]=mode;const o=1-s,O=lines(M.lu[o],M.sl[o],M.m[o],hm(M,o),M.ar&&M.ar[o]),st=bestIns(M.lu[s],M.sl[s],hm(M,s),O,mode,false,null,M.m[s]);
      if(!insEq(st,M.m[s])){M.m[s]=st;say&&say(`${G.T[M.t[s]].n} talimatlarını değiştirdi: ${insTxt(st).toLocaleLowerCase('tr')}.`,'',s)}}}
  if(M.min<56||M.min>88||M.subs[s]>=3||R()>(M.min>=70?.11:.06))return;
  const d=M.g[s]-M.g[1-s];let wi=-1,wv=0;
  M.lu[s].forEach((id,i)=>{if(id==null||i==0)return;const p=G.P[id],v=Math.max(0,86-p.cond)*.6+Math.max(0,6.4-M.rt[id])*6+(d<0&&M.min>=70&&M.sl[s][i]=='D'?2:0)+R()*2;if(v>wv){wv=v;wi=i}});
  if(wi<0||wv<3)return;const pos=d<0&&M.min>=70&&M.sl[s][wi]!='F'&&M.bench[s].some(id=>G.P[id].pos=='F'&&ok(G.P[id]))?'F':M.sl[s][wi];
  const b=bestBench(M,s,pos);if(!b)return;if(pos!=M.sl[s][wi])M.sl[s][wi]=pos;doSub(M,s,wi,b.id,say);
}
function finish(M){
  M.done=true;
  for(const k in M.on){const p=G.P[k],s=M.side[k];p.pw=1;const res=Math.sign(M.g[s]-M.g[1-s]);let r=M.rt[k]+res*.2;if(M.g[1-s]==0&&(p.pos=='K'||p.pos=='D'))r+=.4;r=clamp(r,3,10);M.rt[k]=r;p.lr=r;p.apps++;p.rs+=r;p.mor=clamp(Math.round(p.mor+res*5+(r-6.5)*2),10,100)}
  /* maçın oyuncusu: en yüksek not; eşitliğe yakın durumda kazanan takımdan; en az 25 dakika oynamış olmalı */
  let best=null,bv=-9;for(const k in M.on){if(90-M.on[k]<25)continue;const s=M.side[k],res=Math.sign(M.g[s]-M.g[1-s]),v=M.rt[k]+(res>0?.25:res==0?.1:0);if(v>bv){bv=v;best=+k}}
  if(best!=null){M.motm=best;const p=G.P[best];p.mm=(p.mm||0)+1;p.mor=Math.min(100,p.mor+4)}
  G.T[M.t[0]].lst=M.m0[0];G.T[M.t[1]].lst=M.m0[1];
}
function motmTxt(M){const p=M.motm!=null?G.P[M.motm]:null;if(!p)return'';const s=M.side[p.id],g=M.scorers.filter(x=>x[0]==s&&x[1]==p.n).length,a=(M.asl||[]).filter(x=>x==p.id).length;
  return `${p.n} (${G.T[M.t[s]].s}) · ${M.rt[p.id].toFixed(1).replace('.',',')}${g?` · ${g} gol`:''}${a?` · ${a} asist`:''}`}
function store(f,M){f.g=[...M.g];f.sc=M.scorers;f.inj=M.inj}

/* ---------- Avrupa kupaları ---------- */
function drawOpp(c,rd,used){const tg=(COMP[c].base+rd*.7)*11;let b=null,bv=1e9;
  G.T.forEach((T,i)=>{if(T.div!=0||used.includes(i)||T.lg=='ARG'||T.lg=='BRA')return;const v=Math.abs(power(i)-tg)+Math.abs(gauss())*6;if(v<bv){bv=v;b=i}});return b}
function mkLegs(ti,opp,rd){if(rd==4)return[{h:ti,a:opp,g:null,n:true}];const h=R()<.5;return[{h:h?ti:opp,a:h?opp:ti,g:null},{h:h?opp:ti,a:h?ti:opp,g:null}]}
function addTie(ti,c){const T=G.T[ti],o=drawOpp(c,0,[]);T.cash=r2(T.cash+COMP[c].entry);T.fin.eu+=COMP[c].entry;
  G.eu.ties.push({ti,c,rd:0,opp:o,used:[o],legs:mkLegs(ti,o,0),out:false,champ:false,hist:[]})}
const euDue=w=>{const r=[];G.eu.ties.forEach((t,k)=>{if(t.out||t.champ)return;const li=EW[t.rd].indexOf(w);if(li>=0&&!t.legs[li].g)r.push({k,li})});return r};
function curFx(){if(!G.over&&G.eu){const d=euDue(G.wk).find(x=>G.eu.ties[x.k].ti==G.u);if(d)return{f:G.eu.ties[d.k].legs[d.li],eu:d}}return{f:userFx()}}
const mFx=M=>M.eu?G.eu.ties[M.eu.k].legs[M.eu.li]:userFx();
const euName=t=>`${COMP[t.c].n} · ${RND[t.rd]}`;
function euLegDone(k,li){const t=G.eu.ties[k],f=t.legs[li];
  if(f.h==t.ti&&!f.n){const T=G.T[t.ti],g=.0008*T.rp**2/17*1.5;T.cash=r2(T.cash+g);T.fin.eu+=g}
  [f.h,f.a].forEach(i=>squad(i).forEach(p=>p.cond=Math.min(100,p.cond+10)));
  if(t.ti==G.u&&!G.obs){const us=f.h==G.u?0:1;news(`${euName(t)}: ${G.T[f.h].n} ${f.g[0]}-${f.g[1]} ${G.T[f.a].n}`,`Goller: ${f.sc.map(x=>`${x[1]} ${x[2]}'`).join(', ')||'yok'}.`)}
  if(t.legs.every(l=>l.g))resolveTie(t);
}
function resolveTie(t){
  const gf=t.legs.reduce((s,l)=>s+(l.h==t.ti?l.g[0]:l.g[1]),0),ga=t.legs.reduce((s,l)=>s+(l.h==t.ti?l.g[1]:l.g[0]),0);
  const aw=t.legs.length>1?t.legs.reduce((s,l)=>s+(l.a==t.ti?l.g[1]:0),0)-t.legs.reduce((s,l)=>s+(l.h==t.ti?l.g[1]:0),0):0;
  let won=gf>ga||(gf==ga&&aw>0),pen=false;
  if(gf==ga&&aw==0){pen=true;const k=x=>{const p=squad(x).filter(q=>q.pos=='K').sort((a,b)=>b.a.kal-a.a.kal)[0];return p?p.a.kal:8};won=R()<.5+(k(t.ti)-k(t.opp))*.02}
  const T=G.T[t.ti],C=COMP[t.c],me=t.ti==G.u&&!G.obs;t.hist.push({rd:t.rd,opp:t.opp,s:`${gf}-${ga}${pen?' (pen.)':''}`,won});
  if(won){const pr=C.win+(t.rd==4?C.fin:0);T.cash=r2(T.cash+pr);T.fin.eu+=pr;T.rp=Math.min(95,T.rp+(t.rd==4?2:.5));if(me)G.eb=(G.eb||0)+(t.rd==4?10:2);
    if(t.rd==4){t.champ=true;if(me){G.tro.push(`${sname(G.season)} ${C.n}`);news(`${C.n} şampiyonu!`,`${T.n} finalde ${G.T[t.opp].n} rakibini ${gf}-${ga}${pen?' (penaltılarla)':''} yenerek kupayı kazandı.`)}else if(!G.obs)news(`${T.n} Avrupa şampiyonu`,`${T.n}, ${C.n} finalinde ${G.T[t.opp].n} rakibini yendi.`)}
    else{t.rd++;const o=drawOpp(t.c,t.rd,t.used);t.used.push(o);t.opp=o;t.legs=mkLegs(t.ti,o,t.rd);if(me)news(`${C.n}: tur atladın`,`Toplam skor ${gf}-${ga}${pen?' (penaltılarla)':''}. ${RND[t.rd]} rakibin ${G.T[o].n}.`)}}
  else{t.out=true;if(me)news(`${C.n}: elendin`,`${G.T[t.opp].n} karşısında toplam skor ${gf}-${ga}${pen?' (penaltılarla)':''}. ${RND[t.rd]} turunda veda ettin.`)}
}
function playEuro(w){euDue(w).forEach(({k,li})=>{const f=G.eu.ties[k].legs[li],m=newMatch(f.h,f.a,f.n);m.ai=[true,true];while(!m.done)step(m,null);store(f,m);euLegDone(k,li)})}

/* ---------- mutluluk ve forma süresi ---------- */
function roleMap(ti){const T=G.T[ti],xi=new Set(pickXI(ti,T.f).filter(x=>x!=null)),m={};
  squad(ti).filter(p=>!xi.has(p.id)).sort((a,b)=>ov(b)-ov(a)).forEach((p,k)=>m[p.id]=k<7?1:2);xi.forEach(id=>m[id]=0);
  squad(ti).forEach(p=>{if(p.age<=20&&m[p.id]>0)m[p.id]=2});return m}
function moodWeek(){
  const by={};G.P.forEach(p=>{if(p.t>=0&&G.T[p.t].div==1)(by[p.t]=by[p.t]||[]).push(p)});
  for(const t in by){const T=G.T[t],L=by[t],rm=roleMap(+t);
    L.forEach(p=>{let h=p.hp??70;const role=rm[p.id]??2;p.role=role;
      if(ok(p)){if(p.pw)h+=role==0?2:4;else if(role==0)h-=6;else if(role==1)h-=2.5;else h+=(60-h)*.05}
      if(mwage(p,T.rp)>1.5*p.wg)h-=1;
      p.hp=clamp(h,0,100);p.pw=0;
      if(!p.wo&&p.hp<30&&p.age>20){p.wo=true;if(+t==G.u&&!G.obs)news(`${p.n} ayrılmak istiyor`,`${p.n} forma süresinden memnun değil ve transfer talep etti. Satış listesinde olmasa da transfer döneminde kulüpler teklif yapabilir; mutsuz kaldıkça morali düşer.`);else if(+t!=G.u||G.obs)p.list=true}
      else if(p.wo&&p.hp>55)p.wo=false;
      p.mor+=Math.round((50+p.hp*.25-p.mor)*.1)})}
}
function warnContracts(){if(G.obs)return;const L=squad(G.u).filter(p=>p.ct!=null&&p.ct<=G.season);
  if(L.length)news('Sözleşmesi bitecek oyuncular',`Sezon sonunda sözleşmesi bitecekler: ${L.map(p=>p.n).join(', ')}. Yenilemezsen bedavaya ayrılırlar. Son yılındaki oyuncuların bonservisi de düşer.`)}

/* ---------- menajer kariyeri ---------- */
function jobOffers(){
  const next=G.over&&G.ss?G.T.map((T,i)=>i).filter(i=>(G.T[i].div==1&&!G.ss.rel.includes(i))||G.ss.prom.includes(i)):G.d1;
  let c=next.filter(i=>i!=G.u&&G.T[i].rp<=G.mr+10).map(i=>[i,G.T[i].rp+gauss()*8]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
  if(!c.length)c=[next.filter(i=>i!=G.u).sort((a,b)=>G.T[a].rp-G.T[b].rp)[0]];return c;
}
function takeJob(ti){
  if(G.over)G.nj=ti;G.car.push({n:G.T[ti].n,s:G.season});G.u=ti;G.dead=null;G.jobs=null;const T=G.T[ti];T.st=S2I(T.st);fixLU(ti);fixBench(ti,true);
  if(!G.over){const k=G.er[ti]||18,pos=posOf(ti);G.exp=Math.min(15,Math.max(k+2,pos));G.warn=false;G.bw=false}
  G.news.forEach(n=>{if(n.of&&!n.done){n.done=true;n.res='Kulüp değiştirdiğin için geçersiz.'}});
  news(`Yeni görev: ${T.n}`,`${T.n} ile anlaştın. Menajer itibarın ${Math.round(G.mr)}. Kulübün kasası ${money(T.cash)}, maaş yükü ${money(wageBill(ti))}/${money(cap(T))}.`);
}

/* ---------- hafta ve sezon ---------- */
function table(){
  const t={};G.d1.forEach(i=>t[i]={i,o:0,g:0,b:0,m:0,a:0,y:0,p:0,f:[]});
  G.fx.forEach(w=>w.forEach(f=>{if(!f.g)return;const h=t[f.h],a=t[f.a],[x,y]=f.g;h.o++;a.o++;h.a+=x;h.y+=y;a.a+=y;a.y+=x;
    if(x>y){h.g++;a.m++;h.p+=3;h.f.push('G');a.f.push('M')}else if(x<y){a.g++;h.m++;a.p+=3;a.f.push('G');h.f.push('M')}else{h.b++;a.b++;h.p++;a.p++;h.f.push('B');a.f.push('B')}}));
  return Object.values(t).sort((p,q)=>q.p-p.p||(q.a-q.y)-(p.a-p.y)||q.a-p.a||G.T[p.i].n.localeCompare(G.T[q.i].n,'tr'));
}
const posOf=ti=>table().findIndex(r=>r.i==ti)+1;
function weekFinance(w){
  const pos={};table().forEach((r,k)=>pos[r.i]=k+1);
  G.T.forEach((T,i)=>{if(T.div==0)return;const wb=wageBill(i)/34,ox=.25*revOf(T)/34;T.cash-=wb+ox;T.fin.wage+=wb;T.fin.opex+=ox;if(T.div==1){T.cash+=.8/34;T.fin.tv+=.8/34}else{const v=revOf(T)/34;T.cash+=v;T.fin.gate+=v}});
  G.fx[w].forEach(f=>{const T=G.T[f.h],g=.0008*T.rp**2/17*(.85+.3*(1-(pos[f.h]-1)/17));T.cash+=g;T.fin.gate+=g});
  G.T.forEach(T=>T.cash=r2(T.cash));
}
function sack(r){if(G.obs)return;G.dead={r,season:G.season,wk:G.wk};G.mr=clamp(G.mr-4,5,95);news('Görevine son verildi',r);G.jobs=jobOffers()}
function boardCheck(){
  if(G.obs||G.dead)return;const T=G.T[G.u],rv=revOf(T),pos=posOf(G.u);
  if(T.cash<-.25*rv)return sack(`Kulübün borcu (${money(T.cash)}) yıllık gelirin dörtte birini aştı. Yönetim sözleşmeni feshetti.`);
  if(T.cash<0&&!G.warn){G.warn=true;news('Yönetimden uyarı: kasa ekside',`Kasa ${money(T.cash)}. Borç ${money(.25*rv)} sınırını aşarsa yönetim görevine son verecek. Maaş yükünü azaltmayı ya da oyuncu satmayı düşün.`)}
  if(T.cash>=0)G.warn=false;
  if(G.wk>=10&&G.exp>=15&&pos>=16&&!G.bw){G.bw=true;news('Yönetim endişeli',`Takım ${pos}. sırada, küme hattında. Küme düşmek görevinin sonu olur.`)}
  if(G.wk>=10&&pos>=G.exp+5&&!G.bw){G.bw=true;news('Yönetim sonuçlardan memnun değil',`Takım ${pos}. sırada, beklenti ilk ${G.exp}. Sonuçlar düzelmezse görevin tehlikeye girecek.`)}
  if(G.wk>=17&&pos>=G.exp+7&&pos>=15)return sack(`Takım ${pos}. sırada; yönetim ilk ${G.exp} bekliyordu. Kötü gidişat nedeniyle görevine son verildi.`);
}
function endWeek(){
  const w=G.wk,f=userFx();
  if(G.eu)playEuro(w);
  G.fx[w].forEach(x=>{if(!x.g){const m=newMatch(x.h,x.a);m.ai=[true,true];while(!m.done)step(m,null);store(x,m)}});
  weekFinance(w);trainWeek();moodWeek();
  G.P.forEach(p=>{if(p.t==-2)return;if(p.inj)p.inj--;if(p.ban)p.ban--;p.cond=Math.min(100,p.cond+[30,24,19][trOf(p.t>=0?G.T[p.t]:null).i]);if(p.t>=0)p.cw++;p.pw=0});
  if(f&&!G.obs){const us=f.h==G.u?0:1,res=Math.sign(f.g[us]-f.g[1-us]);
    const gl=s=>f.sc.filter(x=>x[0]==s).map(x=>`${x[1]} ${x[2]}'`).join(', ');
    let b=`Goller: ${G.T[f.h].s}: ${gl(0)||'yok'} · ${G.T[f.a].s}: ${gl(1)||'yok'}. `;const inj=f.inj.filter(x=>x[0]==us);
    if(inj.length)b+=`Sakatlık: ${inj.map(x=>`${x[1]} (${x[2]} hafta)`).join(', ')}. `;
    news(`${['Mağlubiyet','Beraberlik','Galibiyet'][res+1]}: ${G.T[f.h].n} ${f.g[0]}-${f.g[1]} ${G.T[f.a].n}`,b+`Ligde ${posOf(G.u)}. sıradasın.`)}
  G.news.forEach(n=>{if(n.of&&!n.done&&n.ow<=w){n.done=true;n.res='Teklifin süresi doldu.'}});
  G.wk++;
  if(G.wk==3||G.wk==19)foreignClose();if(G.wk==16)foreignOpen();if(G.wk==16||G.wk==29)warnContracts();
  if(G.wk>=G.fx.length){G.wk=G.fx.length-1;seasonEnd()}
  else{if(inWin())aiMarket();aiFill();boardCheck()}
  save();
}
function seasonEnd(){
  G.over=true;const tb=table(),rel=tb.slice(-3).map(r=>r.i),pool=G.T.map((T,i)=>i).filter(i=>G.T[i].div==2);
  const prom=pool.map(i=>[i,power(i)+gauss()*6]).sort((a,b)=>b[1]-a[1]).slice(0,3).map(x=>x[0]);
  tb.forEach((r,k)=>{const T=G.T[r.i],pos=k+1,pr=(18-pos)/17+(pos==1?.6:0);T.cash=r2(T.cash+pr);T.fin.prize+=pr;
    T.rp+=((G.er[r.i]||pos)-pos)*.6+(pos==1?3:0)-(rel.includes(r.i)?6:0);T.hist.push({s:G.season,d:1,pos,p:r.p,fin:{...T.fin},cash:T.cash})});
  pool.forEach(i=>{const T=G.T[i];if(prom.includes(i))T.rp+=4;T.hist.push({s:G.season,d:2,pos:prom.includes(i)?'↑':'',fin:{...T.fin},cash:T.cash})});
  G.T.forEach(T=>{if(T.div==0)return;const rv=revOf(T),ex=T.cash-1.5*rv;if(ex>0){const inv=r2(ex*.5);T.cash=r2(T.cash-inv);T.inv=inv;T.base=Math.min(95,T.base+inv/rv)}else T.inv=0;
    T.rp+=(T.base-T.rp)*.05;T.base+=(T.rp-T.base)*.08;T.rp=clamp(Math.round(T.rp*10)/10,5,95)});
  const pos=tb.findIndex(r=>r.i==G.u)+1,sc0=scorers()[0];
  G.euq={cl:[tb[0].i,tb[1].i],ue:[tb[2].i,tb[3].i]};
  G.ss={tb:tb.map(r=>({...r})),rel,prom,pos,exp:G.exp,top:sc0?{n:sc0.n,t:sc0.t,g:sc0.gls}:null,eu:G.eu?G.eu.ties.map(t=>({ti:t.ti,c:t.c,rd:t.rd,champ:t.champ})):[]};
  if(!G.obs){const mr0=G.mr;G.mr=clamp(G.mr+(G.exp-pos)*1.2+(pos==1?8:0)+(G.eb||0)-(rel.includes(G.u)?10:0),5,95);G.ss.mr=[mr0,G.mr];
    if(pos==1)G.tro.push(`${sname(G.season)} Lig şampiyonu`);
    if(rel.includes(G.u))sack(`${G.T[G.u].n} küme düştü. Yönetim sözleşmeni feshetti.`);
    else if(pos>G.exp+5)sack(`Sezon ${pos}. sırada bitti; yönetim ilk ${G.exp} bekliyordu. Sözleşmen yenilenmedi.`);
    else{const cur=G.T[G.u].rp,c=G.T.map((T,i)=>i).filter(i=>((G.T[i].div==1&&!rel.includes(i))||prom.includes(i))&&i!=G.u&&G.T[i].rp>=cur+10&&G.T[i].rp<=G.mr+5);
      if(c.length&&R()<.6){const ti=pick(c);news(`${G.T[ti].n} seni istiyor`,`${G.T[ti].n} (itibar ${Math.round(G.T[ti].rp)}) yönetimi gelecek sezon için teknik direktör olmanı teklif ediyor. Yeni sezon başlamadan karar vermelisin.`,{job:ti})}}}
}
/* ---------- antrenman ve gelişim: özellikler hafta hafta değişir ---------- */
const TRI=['Hafif','Normal','Yoğun'],TRF=[['Dengeli',[]],['Fizik',['hiz','dyn','guc']],['Hücum',['fin','uza','tek','ort','kaf']],['Savunma',['mar','tkl','poz','kal','cik']],['Taktik',['poz','viz','pas','cal']]];
const AGEG=a=>a<=18?2.1:a<=20?1.7:a<=22?1.3:a<=23?.9:a<=26?.4:a<=28?0:a<=30?-.45:a<=32?-.9:-1.5;
const trOf=T=>T&&T.tr||{i:1,f:0};
function trainWeek(){
  const wk=G.season*100+G.wk,xi={};
  G.T.forEach((T,ti)=>{if(T.div!=1)squad(ti).sort((a,b)=>ov(b)-ov(a)).slice(0,11).forEach(p=>xi[p.id]=1)});
  G.P.forEach(p=>{if(p.t==-2||!p.a)return;const T=p.t>=0?G.T[p.t]:null,tr=trOf(T),q=.85+.3*((T?T.base:35)/100);
    if(p.ov0==null)p.ov0=ov(p);
    const ag=AGEG(p.age),cf=PR[p.pos](p.a),played=p.pw||xi[p.id];let g=0;
    if(ag>0){const room=p.pa-cf;if(room>0){const play=.8*(played?1.2*clamp(1+((p.lr??6.6)-6.5)*.3,.7,1.5):(p.age<=21?.75:.5));g=ag/34*Math.min(1,room/1.5)*play*[.7,1,1.35][tr.i]*q*(.9+.2*p.mor/100)}}
    else if(ag<0)g=ag/34*[1.1,1,.9][tr.i];
    if(!g)return;
    const fo=TRF[tr.f][1],mn=MAIN[p.pos],w={};let wm=0;
    for(const k in p.a){let x=mn.includes(k)?1:k=='dyn'?.5:((k=='kal'||k=='cik')!=(p.pos=='K'))?.03:.2;
      if(g<0)x=MENT.includes(k)?0:(k=='hiz'||k=='dyn'||k=='guc')?(p.age>=29?2:1):mn.includes(k)?1:.3;else{if(fo.includes(k))x*=1.8;if(p.tf==k)x*=3}w[k]=x}
    mn.forEach(k=>wm+=w[k]);p.ap=p.ap||{};
    for(const k in w){p.ap[k]=Math.round(((p.ap[k]||0)+g*mn.length*w[k]/wm)*500)/500;
      while(p.ap[k]>=1){p.ap[k]-=1;if(p.a[k]<20){p.a[k]++;(p.chg=p.chg||{})[k]=[1,wk]}}
      while(p.ap[k]<=-1){p.ap[k]+=1;if(p.a[k]>1){p.a[k]--;(p.chg=p.chg||{})[k]=[-1,wk]}}
      if(!p.ap[k])delete p.ap[k]}
    if(p.chg&&G.wk%4==0){for(const k in p.chg)if(wk-p.chg[k][1]>8)delete p.chg[k];if(!Object.keys(p.chg).length)delete p.chg}
  });
  /* antrenman sakatlıkları: yoğunluk arttıkça risk artar */
  G.P.forEach(p=>{if(p.t<0||p.inj||!p.a)return;const tr=trOf(G.T[p.t]);if(R()<[.001,.002,.005][tr.i]){p.inj=ri(1,2)+1;if(p.t==G.u&&!G.obs)news(`Antrenmanda sakatlık: ${p.n}`,`${p.n} antrenmanda sakatlandı, ${p.inj-1} hafta yok.${tr.i==2?' Yoğun antrenman sakatlık riskini artırıyor.':''}`)}});
  if(!G.obs&&G.wk%4==3)trainReport();
}
const recent=(p,n)=>Object.entries(p.chg||{}).filter(([k,v])=>G.season*100+G.wk-v[1]<n);
function trainReport(){
  const sq=squad(G.u),up=[],dn=[];sq.forEach(p=>recent(p,4).forEach(([k,v])=>(v[0]>0?up:dn).push(`${p.n} (${ATT.find(a=>a[0]==k)[1].toLocaleLowerCase('tr')} ${p.a[k]})`)));
  if(!up.length&&!dn.length)return;
  news('Antrenman raporu',`${up.length?'Gelişenler: '+up.slice(0,10).join(', ')+'. ':''}${dn.length?'Düşüş yaşayanlar: '+dn.slice(0,8).join(', ')+'.':''} Ayrıntılar Antrenman ekranında.`);
}
function develop(p){
  const o=ov(p),ar=p.apps>=10?p.rs/p.apps:null;
  if(ar!=null&&p.age<=23&&ar>=7.3&&o>=p.pa-1&&R()<.5)p.pa=Math.min(20,p.pa+1);
  if(ar!=null&&p.age<=22&&ar<6.2&&p.pa>o+1&&R()<.3)p.pa--;
  if(p.age>=27)p.pa=Math.min(p.pa,o);
  p.ov0=o;if(p.chg)for(const k in p.chg)if(G.season*100+G.wk-p.chg[k][1]>12)delete p.chg[k];
}
function newSeason(){
  const ss=G.ss,ret=[],yo=[],gone=[];ss.rel.forEach(i=>G.T[i].div=2);ss.prom.forEach(i=>G.T[i].div=1);
  G.news.forEach(n=>{if(n.job!=null&&!n.done){n.done=true;n.res='Teklif geçersiz oldu.'}});
  const rk={};G.T.forEach((T,i)=>{rk[i]=squad(i).sort((a,b)=>ov(b)-ov(a))});
  G.P.forEach(p=>{if(p.t<0||p.ct==null||p.ct>G.season||G.T[p.t].div==0)return;const ti=p.t,T=G.T[ti];
    if(ti==G.u&&!G.obs&&G.nj!=ti){gone.push(p.n);release(p,true);return}
    const r=rk[ti].indexOf(p),xi=rk[ti].slice(0,11),avgXI=xi.reduce((s,q)=>s+ov(q),0)/Math.max(1,xi.length),t=renewTerms(p);
    if((r<16||(p.age<=23&&p.pa>=avgXI))&&p.age<=33&&!t.no&&wageBill(ti)-p.wg+t.w<=cap(T)){p.wg=t.w;p.ct=G.season+clen(p)}else release(p,true)});
  G.P.forEach(p=>{if(p.t==-2)return;develop(p);p.age++;Object.assign(p,{apps:0,gls:0,ast:0,mm:0,rs:0,yc:0,inj:0,ban:0,cond:100,mor:70});
    if(p.t==-1)p.fy=(p.fy||0)+1;
    if(p.age>=36||(p.age>=33&&R()<.35)||(p.t==-1&&(p.age>=30&&R()<.5||p.fy>=3))){if(p.t==G.u)ret.push(p.n);if(p.t>=0)G.T[p.t].lu=G.T[p.t].lu.map(x=>x==p.id?null:x);G.P[p.id]={id:p.id,n:p.n,t:-2};return}
  });
  G.T.forEach((T,i)=>{if(T.div!=0)return;const L=squad(i).sort((a,b)=>ov(a)-ov(b));L.slice(0,3).forEach(p=>{if(!p.wk||p.age>23)G.P[p.id]={id:p.id,n:p.n,t:-2}});
    for(let j=0;j<3;j++)mkPlayer(pick('DOOF'),T.q,i,ri(21,28),null,true).ct=G.season+3});
  G.T.forEach((T,i)=>{for(let j=0;j<(T.div==0?1:3);j++){const p=mkYouth(i);if(i==G.u)yo.push(`${p.n} (${p.pos})`)}T.fin=fin0();
    if(T.div==0){const L=squad(i).sort((a,b)=>ov(a)-ov(b)||b.age-a.age);for(let k=0;k<L.length-26;k++)if(L[k].age>=20){const p=L[k];G.P[p.id]={id:p.id,n:p.n,t:-2};T.lu=(T.lu||[]).map(x=>x==p.id?null:x)}}});
  G.season++;G.wk=0;G.over=false;G.ss=null;
  G.eb=0;G.nj=null;foreignOpen();aiFill();for(let k=0;k<3;k++)aiMarket();aiFill();
  G.T.forEach((T,i)=>{if(isAI(i))chooseForm(i);else{fixLU(i);fixBench(i,true)}});computeRef();startSeason();
  if(!G.obs){const T=G.T[G.u];if(T.inv)news('Yönetim tesislere yatırım yaptı',`Kasadaki fazla paranın ${money(T.inv)} kadarı stadyum ve tesislere harcandı. Bu, kulübün taraftar tabanını uzun vadede büyütür.`);news(`${sname(G.season)} sezonu başladı`,`Yönetimin beklentisi: ${expTxt(G.exp)}. Kasa ${money(T.cash)}, maaş yükü ${money(wageBill(G.u))}/${money(cap(T))}. ${ret.length?'Emekli olanlar: '+ret.join(', ')+'. ':''}${gone.length?'Sözleşmesi bitip ayrılanlar: '+gone.join(', ')+'. ':''}Altyapıdan yükselenler: ${yo.join(', ')}.`)}
  save();view='inbox';
}
function newGame(u,obs){
  G={v:4,mr:0,car:[],tro:[],eb:0,euq:null,eu:null,rs:seed0,season:2000,wk:0,u,obs:!!obs,P:[],T:[],fx:[],d1:[],news:[],over:false,dead:null,ss:null,er:{},exp:9,ref:null};
  const seen=new Set();
  DATA.forEach(([n,s,c1,c2,q,rp,ros],i)=>{G.T.push(mkTeam(n,s,c1,c2,rp,1));
    const L=ros.split(';').map(x=>x.split('|')).filter(([nm,,y])=>{const k=nm.replace('=','')+y;if(seen.has(k))return false;seen.add(k);return true});
    const cnt={D:0,O:0,F:0},tg={D:8,O:8,F:5};L.forEach(x=>{if(cnt[x[1]]!=null)cnt[x[1]]++});
    L.forEach(([nm,pos,y,r])=>{if(pos=='?'){pos=['D','O','F'].sort((a,b)=>(tg[b]-cnt[b])-(tg[a]-cnt[a]))[0];cnt[pos]++}mkPlayer(pos,r?+r:q-1.5,i,2000-(1900+ +y),nm.replace(/^=/,''),!!r)});
  });
  POOL.forEach(([n,s,c1,c2,q,rp])=>{const ti=G.T.length;G.T.push(mkTeam(n,s,c1,c2,rp,2));[['K',3],['D',7],['O',7],['F',5]].forEach(([pos,k])=>{for(let j=0;j<k;j++)mkPlayer(pos,q-(j<k/2?0:1.5),ti)})});
  EURO.forEach(([lg,,cl])=>cl.forEach(([n,s2,c1,c2,pts,ros,gq])=>{const ti=G.T.length,T=mkTeam(n,s2,c1,c2,50,0);T.lg=lg;G.T.push(T);
    if(gq)[['K',3],['D',7],['O',8],['F',5]].forEach(([pos,k])=>{for(let j=0;j<k;j++)mkPlayer(pos,gq-(j<k/2?0:1.5),ti,ri(19,32))});
    if(ros)ros.split(';').map(x=>x.split('|')).forEach(([nm,pos,y,r])=>{const k=nm+y;if(seen.has(k))return;seen.add(k);mkPlayer(pos,+r,ti,2000-(1900+ +y),nm,true)});
    const top=squad(ti).map(ov).sort((x,y)=>y-x).slice(0,14);T.q=r2(top.reduce((x,y)=>x+y,0)/top.length);T.rp=clamp(Math.round((T.q-8)*11+(pts-50)*.2),40,95);T.base=T.rp}));
  WK.forEach(([nm,pos,y,r,pa,cl,h])=>{const ti=G.T.findIndex(T=>T.n==cl);if(ti<0)return;const k=nm+y;if(seen.has(k))return;seen.add(k);if(h)HINT[nm]=h;const p=mkPlayer(pos,r,ti,2000-(1900+y),nm,true);p.pa=Math.max(pa,ov(p));p.wk=1});
  G.P.forEach(p=>{if(p.a&&WKPA[p.n])p.pa=Math.max(p.pa,WKPA[p.n])});
  G.T.forEach((T,i)=>{for(let j=0;j<(T.div==0?1:2);j++)mkYouth(i)});
  for(let j=0;j<15;j++)mkFA();foreignOpen();
  G.P.forEach(p=>{p.wg=p.t>=0&&G.T[p.t].div!=0?mwage(p,G.T[p.t].rp):0;if(p.t>=0)p.ct=G.season+(p.age>=32?0:p.age>=29?ri(0,1):ri(0,3))});
  G.T.forEach(T=>T.cash=r2(revOf(T)*.3));
  aiFill();G.T.forEach((T,i)=>{if(isAI(i))chooseForm(i);else{T.f='4-4-2';autoPick(i);fixBench(i,true)}});computeRef();startSeason();
  G.mr=Math.round(G.T[u].rp*.5+10);G.car=[{n:G.T[u].n,s:2000}];
  if(!obs){const T=G.T[u];news(`${T.n} yönetiminden mesaj`,`Teknik direktörlüğe hoş geldin. Yönetimin bu sezonki beklentisi: ${expTxt(G.exp)}. Kasa ${money(T.cash)}; maaş yükü ${money(wageBill(u))}, izin verilen üst sınır ${money(cap(T))}. Transfer dönemi ilk 3 hafta açık.`)}
  save();
}

/* ---------- görünümler ---------- */
function vInbox(){
  const cf=!G.over&&curFx(),f=cf&&cf.f,T=G.T[G.u],tb=table(),me=tb.findIndex(r=>r.i==G.u),pos=me+1,et=cf&&cf.eu&&G.eu.ties[cf.eu.k];
  const nx=G.over?`<h3>Sezon tamamlandı</h3><p>Sezon özeti için Devam'a bas.</p>`:
    `<p class="mut">Sıradaki maç · ${et?esc(euName(et))+(et.legs.length>1?` · ${cf.eu.li+1}. maç`:''):'Lig · Hafta '+(G.wk+1)}</p><div class="vs">${crest(f.h)}<span>${esc(G.T[f.h].n)}</span><span class="mut">-</span><span>${esc(G.T[f.a].n)}</span>${crest(f.a)}</div><p>${f.n?'Tarafsız saha':f.h==G.u?'İç saha':'Deplasman'}${et?'':` · Rakip ligde ${posOf(f.h==G.u?f.a:f.h)}. sırada`}</p>`;
  const row=tb[me]||{o:0,p:0,f:[]},played=row.o>0,conf=G.dead?'Görevine son verildi.':!played?'Sezon yeni başladı.':pos<=G.exp?'Yönetim memnun.':pos<=G.exp+4?'Yönetim tedirgin.':'Görevin tehlikede.';
  return `<div class="igrid"><div style="display:grid;gap:20px"><section class="card">${nx}</section>
    <section class="card"><h3>Durum</h3><p>${played?`Ligde <b>${pos}.</b> sıra · ${row.p} puan<br>`:''}Yönetim beklentisi: ${expTxt(G.exp)} · ${conf}<br>Kasa: ${money(T.cash)}<br>Maaş yükü: ${money(wageBill(G.u))} / ${money(cap(T))}<br>Menajer itibarın: ${Math.round(G.mr)}/100<br>${esc(winText())}</p>
    <p class="mut">Son maçlar: ${row.f.slice(-5).map(r=>`<span class="res r${r}">${r}</span>`).join(' ')||'henüz maç yok'}</p></section></div>
  <section class="card"><h2>Gelen kutusu</h2>${G.news.map((n,i)=>`<article class="nw"><p class="mut">${esc(n.l)}</p><h3>${esc(n.s)}</h3><p>${esc(n.b)}</p>${(n.of||n.job!=null)&&!n.done?`<div class="row"><button class="pri" data-a="${n.job!=null?'jobacc':'acc'}" data-x="${i}">Kabul et</button>${n.of&&!n.ctr?`<button data-a="ctr" data-x="${i}">%15 fazlasını iste</button>`:''}<button data-a="rej" data-x="${i}">Reddet</button></div>`:''}${n.res?`<p class="mut">${esc(n.res)}</p>`:''}</article>`).join('')}</section></div>`;
}
function detail(p){
  const mine=p.t==G.u,T=G.T[G.u],w=p.t!=G.u?why(p,G.u):'';if(cLen==null)cLen=clen(p);
  const lenSel=`<label>Süre <select data-c="clen">${[1,2,3,4].map(y=>`<option value="${y}" ${y==cLen?'selected':''}>${y} yıl</option>`).join('')}</select></label>`;
  let act='';
  if(mine){const rn=p.ct!=null&&p.ct<=G.season+1?renewTerms(p):null;
    act=`<p>Sözleşme: <b>${p.ct!=null?sname(p.ct)+' sonuna kadar':'–'}</b>${p.ct!=null&&p.ct<=G.season?' <span class="tag r">Son yılı</span>':''} · Rol: ${p.age<=20?'Genç':ROLE[roleMap(G.u)[p.id]??2]} · Mutluluk ${Math.round(p.hp??70)}/100</p>
    ${rn?(rn.no?`<p class="tag r" style="white-space:normal">${esc(rn.no)}</p>`:`<div class="row">${lenSel}<button class="pri" data-a="renew" data-x="${p.id}">Sözleşmeyi uzat: ${money(rn.w)}/yıl</button></div>`):''}
    <div class="row"><button data-a="list" data-x="${p.id}">${p.list?'Satış listesinden çıkar':'Satış listesine koy'}</button><button data-a="rel" data-x="${p.id}">Sözleşmeyi feshet (${money(relCost(p))})</button><button data-a="close">Kapat</button></div><p class="mut">Fesih tazminatı kalan sözleşme süresine göre artar. Satış listesindeki ya da ayrılmak isteyen oyunculara transfer döneminde, ihtiyacı olan kulüpler teklif yapar.</p>`}
  else{const ng=G.ng&&G.ng[p.id]&&G.ng[p.id].w==winId()?G.ng[p.id]:{n:0},club=p.t!=-1,dA=ng.cc??r2(price(p)*.9),dW=ng.cw??r2(wageDemand(p,G.u)*.9);
    act=`${keyP(p)?'<p class="tag" style="white-space:normal">Kulüp bu oyuncuyu satmak istemiyor; ancak çok yüksek bir teklifi düşünebilir.</p>':p.wo?'<p class="tag g" style="white-space:normal">Oyuncu mutsuz ve ayrılmak istiyor: kulüp daha ucuza bırakır, oyuncu daha küçük kulüplere de gelir.</p>':p.list?'<p class="tag g">Satış listesinde.</p>':''}<p>${club?'İstenen bonservis':'İmza parası'}: <b>${money(price(p))}</b> · Beklediği maaş: <b>${money(wageDemand(p,G.u))}</b>/yıl${p.t>=0&&p.ct!=null?` · Sözleşmesi ${sname(p.ct)} sonunda bitiyor`:''}</p>
    ${w&&w!='Nakit yetmiyor'&&w!='Maaş limiti'?`<p class="tag r" style="white-space:normal">${esc(whyLong(p,w))}</p><div class="row"><button data-a="close">Kapat</button></div>`:`
    <div class="row">${club?`<label>Bonservis teklifi (M€) <input id="ofA" type="number" step="0.05" min="0" value="${dA}" style="width:110px"></label>`:''}<label>Maaş teklifi (M€/yıl) <input id="ofW" type="number" step="0.01" min="0" value="${dW}" style="width:110px"></label>${lenSel}</div>
    <div class="row"><button class="pri" data-a="offer" data-x="${p.id}" ${ng.n>=3?'disabled':''}>Teklif yap (${3-ng.n} hak)</button><button data-a="close">Kapat</button></div>
    <p class="mut">Kulübün ve oyuncunun kabul edeceği en düşük rakamı bilmiyorsun; düşük teklife karşı teklif gelir. Bir transfer döneminde en fazla 3 teklif yapabilirsin.</p>${ng.msg?`<p class="tag" style="white-space:normal">${esc(ng.msg)}</p>`:''}`}`}
  return `<section class="card det"><div><p class="mut">${POS[p.pos]} · ${p.age} yaş · ${p.t>=0?esc(G.T[p.t].n):p.t==-3?'Yurtdışında bir kulüp':'Serbest'}</p><h2>${esc(p.n)}</h2>
    <p>Güç <b>${ov(p)}</b>/20 · Piyasa değeri ${money(val(p))} · Maaş ${p.t>=0?money(p.wg)+'/yıl':'–'} ${stat(p)}<br>Maç ${p.apps} · Gol ${p.gls} · Asist ${p.ast} · Ortalama ${avg(p)}${p.mm?` · Maçın oyuncusu ${p.mm}`:''}<br>Kondisyon ${Math.round(p.cond)}% · Moral ${p.mor}${p.t>=0?` · Kulübe uyum ${Math.min(100,p.cw*10)}%`:''}</p>${act}</div>
    <div>${attrGrid(p)}</div></section>`;
}
const acls=v=>v>=16?'a16':v>=13?'a13':v>=9?'a9':'a5';
function attrGrid(p){const gr=p.pos=='K'?['K','Z','F']:['T','Z','F'],rc=recent(p,5),ch=Object.fromEntries(rc);
  return `<div class="ag">${gr.map(g=>`<div><h4>${AGR[g]}</h4>${ATT.filter(x=>x[2]==g||(p.pos=='K'&&g=='K'&&false)).map(([k,l])=>`<div class="ar ${PRW[p.pos][k]!=null?'key':''}"><span>${l}</span><b class="${acls(p.a[k])}">${ch[k]?(ch[k][0]>0?'<i class="up">▲</i>':'<i class="dn">▼</i>'):''}${p.a[k]}</b></div>`).join('')}</div>`).join('')}</div>
  <p class="mut" style="font-size:13px;margin:6px 0 0">Altı çizili özellikler bu mevkinin gücünü belirler. 16+ çok iyi, 13–15 iyi, 9–12 orta, 8 ve altı zayıf.</p>`}
function whyLong(p,w){const T=G.T[G.u];return({
  'Dönem kapalı':winText(),
  'Satılık değil':p.t>=0&&squad(p.t).length<=18?'Kulübünün kadrosu dar; oyuncu bırakmıyor.':'Kulübünün en önemli oyuncularından; satılık değil. Kulüp mali sıkıntıya girerse ya da oyuncuyu listeye koyarsa durum değişebilir.',
  'İlgilenmiyor':`${p.n} kulübünün itibarını yetersiz buluyor (itibarın ${Math.round(T.rp)}). Bu seviyedeki oyuncular daha büyük kulüpleri tercih ediyor.`,
  'Nakit yetmiyor':`Kasada ${money(T.cash)} var.`,'Maaş limiti':`Bu maaşla toplam maaş yükü ${money(wageBill(G.u)+wageDemand(p,G.u))} olur; yönetimin sınırı ${money(cap(T))}.`,'Kadro dolu':'Kadro 30 oyuncuyla sınırlı.'})[w]||w}
const at=(v,p,k)=>{const c=p&&p.chg&&p.chg[k]&&G.season*100+G.wk-p.chg[k][1]<5?p.chg[k][0]:0;return `<td class="num ${v>=15?'ah':v<=7?'al':''}">${c>0?'<i class="up">▲</i>':c<0?'<i class="dn">▼</i>':''}${v}</td>`};
function vSquad(){
  const T=G.T[G.u],sq=sortSq(squad(G.u)),d=pDet!=null?G.P[pDet]:null,rm=roleMap(G.u),cols=sqv=='G'?null:ATT.filter(x=>x[2]==sqv||(sqv=='T'&&x[2]=='K'));
  const head=cols?cols.map(([k,l])=>`<th class="num" title="${l}">${l.length>7?l.slice(0,6)+'.':l}</th>`).join(''):'<th class="num">Güç</th><th>Kondisyon</th><th class="num">Moral</th><th class="num">Maç</th><th class="num">Gol</th><th class="num">Ort.</th><th class="num">Maaş</th><th>Sözleşme</th><th>Rol</th><th class="num">Değer</th><th>Durum</th>';
  const row=p=>cols?cols.map(([k])=>at(p.a[k],p,k)).join('')+`<td class="num"><b>${ov(p)}</b></td>`:`<td class="num"><b>${ov(p)}</b></td><td>${cbar(p.cond)}</td><td class="num">${p.mor}</td><td class="num">${p.apps}</td><td class="num">${p.gls}</td><td class="num">${avg(p)}</td><td class="num">${money(p.wg)}</td><td>${p.ct!=null?(p.ct<=G.season?'<b>'+sname(p.ct)+'</b>':sname(p.ct)):'–'}</td><td>${p.age<=20?'Genç':ROLE[rm[p.id]??2]}</td><td class="num">${money(val(p))}</td><td>${stat(p)}${T.lu.includes(p.id)?' <span class="tag g">İlk 11</span>':''}</td>`;
  return `${d&&d.t==G.u?detail(d):''}<section class="card"><h2>Kadro <span class="mut" style="font-size:22px">${sq.length} oyuncu · maaş ${money(wageBill(G.u))}/yıl</span></h2>
  <div class="row">${[['G','Genel'],['T','Teknik'],['Z','Zihinsel'],['F','Fiziksel']].map(([k,l])=>`<button data-a="sqv" data-x="${k}" aria-pressed="${sqv==k}">${l}</button>`).join('')}</div>
  <p class="mut">Ayrıntı için oyuncu adına dokun. Özellikler 1–20 arasıdır; ▲▼ son haftalardaki değişimi gösterir.</p><div class="scroll"><table><thead><tr><th>Poz</th><th>Oyuncu</th><th class="num">Yaş</th>${head}${cols?'<th class="num">Güç</th>':''}</tr></thead><tbody>
  ${sq.map(p=>`<tr><td>${pb(p.pos)}</td><td><button class="lnk" data-a="det" data-x="${p.id}">${esc(p.n)}</button></td><td class="num">${p.age}</td>${row(p)}</tr>`).join('')}
  </tbody></table></div></section>`;
}
function balHtml(L,lbl){return `${lbl?`<p style="margin:10px 0 4px"><b>${esc(lbl)}</b></p>`:''}${[['Def','Savunma'],['Mid','Orta saha'],['Att','Hücum']].map(([k,l])=>{const v=idx(L,k);return `<div class="att"><span>${l}</span><span class="bar"><i style="width:${clamp(v/1.6,2,100)}%;background:${v>=105?'var(--g2)':v>=95?'var(--y)':'var(--r)'}"></i></span><b class="num">${v}</b></div>`}).join('')}`}
function chip(p,tok,drag){return `<button class="chip ${sel==tok?'on':''}" data-a="${tok[0]=='m'?'mtap':'tap'}" data-x="${tok}" ${drag?`data-drag="${tok}"`:''} data-drop="${tok}" aria-label="Yedek: ${esc(p.n)}">${pb(p.pos)}<span>${esc(sn(p.n))}</span><b>${ov(p)}</b></button>`}
function insHtml(i,a){i=S2I(i);const d=INS.map(([k])=>INSD[k][i[k]]).filter(Boolean);
  return `<section class="ins"><h2>Takım talimatları</h2>${INS.map(([k,l,o])=>`<div class="ir"><span>${l}</span><div class="io">${o.map((t,v)=>`<button data-a="${a}" data-x="${k}:${v}" aria-pressed="${i[k]==v}">${t}</button>`).join('')}</div></div>`).join('')}
  <div class="insd">${d.length?d.map(x=>`<p>${esc(x)}</p>`).join(''):'<p>Dengeli oyun: belirgin bir risk almazsın.</p>'}</div></section>`}
/* CM tarzı numaralı kadro listesi: ilk 11, yedekler (SB), kadro dışı */
function nlist(){
  const T=G.T[G.u],sl=slots(T.f),bn=T.bn||[],used=new Set([...T.lu,...bn]),rest=sortSq(squad(G.u).filter(p=>!used.has(p.id)));
  const row=(no,tok,p,pos,cls,drop)=>{const dr=p&&(tok[0]!='p'||ok(p));return `<button class="nr ${cls} ${sel==tok?'on':''} ${p&&pos&&p.pos!=pos?'mis':''}" data-a="tap" data-x="${tok}" ${dr?`data-drag="${tok}"`:''} data-drop="${drop||tok}" ${tok[0]=='p'&&!ok(p)?'aria-disabled="true"':''}><i class="no">${no}</i><span>${p?esc(p.n):'—'}</span><em>${p?pb(p.pos):''}</em><b class="num">${p?ov(p):''}</b><small>${p?(ok(p)?cbar(p.cond):stat(p)):''}</small></button>`};
  const sp=sel&&(sel[0]=='s'?(T.lu[+sel.slice(2)]!=null?G.P[T.lu[+sel.slice(2)]]:null):sel[0]=='b'?G.P[bn[+sel.slice(2)]]:sel[0]=='p'?G.P[+sel.slice(2)]:null);
  return `<p class="nhint">${sp?`<b>${esc(sp.n)}</b> seçili: gideceği yere dokun ya da sürükle.`:'Oyuncuyu listede ya da sahada başka bir oyuncunun üzerine sürükle. Telefonda numaradan tutarak sürükle.'}</p>
  <div class="nlist">${sl.map((pos,i)=>row(i+1,'s:'+i,T.lu[i]!=null?G.P[T.lu[i]]:null,pos,'xi')).join('')}
  ${bn.map((id,j)=>row('SB'+(j+1),'b:'+j,G.P[id],null,'sb')).join('')}${bn.length<7?row('SB'+(bn.length+1),'b:'+bn.length,null,null,'sb emp'):''}
  <div class="nsep" data-drop="L">Kadro dışı · buraya bırakılan maç kadrosundan çıkar</div>
  ${rest.map(p=>row('','p:'+p.id,p,null,'gr','L')).join('')||'<p class="mut">Herkes maç kadrosunda.</p>'}</div>`;
}
function tacBoard(){return `<div class="tb2"><section class="card nl"><h2>${G.T[G.u].f}${G.T[G.u].cs?' (özel)':''}</h2>${nlist()}</section>${tacPitch()}</div>`}
function vTac(){
  const T=G.T[G.u];T.st=S2I(T.st);const sl=slots(T.f),L=lines(T.lu,sl,T.st,false,T.ar),f1=x=>x.toFixed(1).replace('.',',');
  return `<div class="cmtool"><label>Diziliş <select data-c="form">${Object.keys(FORMS).map(f=>`<option ${f==T.f&&!T.cs?'selected':''}>${f}</option>`).join('')}${T.cs?`<option selected>${T.f} (özel)</option>`:''}</select></label><button data-a="auto">Otomatik kadro</button></div>
  ${tacBoard()}
  <div class="tgrid" style="margin-top:16px">${insHtml(T.st,'ins')}
  <section class="card"><h2>Takım dengesi</h2><p class="mut" style="margin-top:0">Lig ortalaması 100, seçili talimatlarla.</p>${balHtml(L)}
  <p class="mut">Pas ort. ${f1(L.pas)} · Hücum hızı ${f1(L.hA)} · Savunma hızı ${f1(L.hD)} · Dayanıklılık ${f1(L.dy)}</p></section></div>`;
}
function arrSvg(co,ar){if(!ar||!ar.some(Boolean))return'';return `<svg class="arr" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${ar.map((v,i)=>{if(!v||!co[i])return'';const[x,y]=co[i],x2=x+v[0],y2=y+v[1],a=Math.atan2(v[1]*1.47,v[0]),h=4,p1=[x2-h*Math.cos(a-.45),y2-h*Math.sin(a-.45)/1.47],p2=[x2-h*Math.cos(a+.45),y2-h*Math.sin(a+.45)/1.47],c=arK(v)==1?'#ffe14d':arK(v)==-1?'#9fd3ff':'#ffffff';
  return `<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="2.5" stroke-dasharray="5 4" vector-effect="non-scaling-stroke" stroke-linecap="round"/><polygon points="${x2},${y2} ${p1[0]},${p1[1]} ${p2[0]},${p2[1]}" fill="${c}"/>`}).join('')}</svg>`}
function tacPitch(){
  const T=G.T[G.u];fixBench(G.u,false);const sl=slots(T.f),co=coordsT(T);
  return `<section class="tfield"><div class="row" style="margin:0 0 8px;justify-content:space-between"><b class="fname">Saha</b><button data-a="amode" aria-pressed="${amode}">${amode?'Ok çizme modu açık':'Ok çiz'}</button></div>
    <div class="field" data-drop="fld"><div class="bx t"></div><div class="bx b"></div>${arrSvg(co,T.ar)}
    ${sl.map((pos,i)=>{const p=T.lu[i]!=null?G.P[T.lu[i]]:null,[x,y]=co[i],tok='s:'+i;return `<button class="slot ${i==0?'gk':''} ${sel==tok?'on':''} ${p&&p.pos!=pos?'off':''}" style="left:${x}%;top:${y}%" data-a="tap" data-x="${tok}" ${p?`data-drag="${tok}"`:''} data-drop="${tok}" data-slot="${i}" aria-label="${pos} mevkisi${p?': '+esc(p.n):', boş'}"><b>${p?Math.round(eff(p,pos)):'–'}</b><span>${p?esc(sn(p.n)):pos}</span></button>`}).join('')}
    </div>
    <p class="fhelp">Daire içindeki sayı oyuncunun o mevkideki verimidir. Oyuncuyu sahada boş bir yere sürüklersen o bölgeye geçer ve diziliş değişir. <b>Sağ tıkla</b> (telefonda "Ok çiz") oyuncudan ok çek: ileri ok hücuma katılır, geri ok savunmaya yardım eder; aynı yere bırakmak oku siler.</p></section>`;
}
function outList(){
  const T=G.T[G.u],bn=T.bn||[],used=new Set([...T.lu,...bn]),rest=sortSq(squad(G.u).filter(p=>!used.has(p.id)));
  const sp=sel&&(sel[0]=='s'?(T.lu[+sel.slice(2)]!=null?G.P[T.lu[+sel.slice(2)]]:null):sel[0]=='b'?G.P[bn[+sel.slice(2)]]:sel[0]=='p'?G.P[+sel.slice(2)]:null);
  return `<h3 style="margin:16px 0 4px">Kadro dışı</h3><p class="mut" style="margin:0 0 8px">${sp?`<b>${esc(sp.n)}</b> seçili. Gideceği yere dokun ya da sürükle; tekrar dokunursan seçim kalkar.`:'Buraya bıraktığın oyuncu maç kadrosundan çıkar. Telefonda sürüklemek için ⠿ tutamacını kullan.'}</p>
    <div class="plist" data-drop="L">${rest.map(p=>`<button class="pr ${sel=='p:'+p.id?'on':''}" data-a="tap" data-x="p:${p.id}" ${ok(p)?`data-drag="p:${p.id}"`:''} data-drop="L" ${ok(p)?'':'aria-disabled="true"'}><span class="hd" aria-hidden="true">⠿</span>${pb(p.pos)}<span>${esc(p.n)}</span><b class="num">${ov(p)}</b><span>${ok(p)?cbar(p.cond):stat(p)}</span></button>`).join('')||'<p class="mut">Herkes maç kadrosunda.</p>'}</div>`;
}
const fcount=sl=>{const n={D:0,O:0,F:0};sl.slice(1).forEach(q=>n[q]++);return n};
const fcheck=n=>n.D<2?'En az iki savunma oyuncusu gerekir.':n.F>4?'En fazla dört forvet olabilir.':n.O<1?'En az bir orta saha oyuncusu gerekir.':'';
/* sahada serbest konum: bırakılan yüksekliğe göre mevki belirlenir, diziliş yeniden hesaplanır */
function movePos(i,x,y){
  const T=G.T[G.u];if(i==0)return'Kaleci yerinden oynatılamaz.';
  const co=coordsT(T).map(c=>[...c]);co[i]=[clamp(x,6,94),clamp(y,8,80)];
  const ar=T.ar||[],items=[];for(let k=1;k<11;k++)items.push({lu:T.lu[k],c:co[k],p:posY(co[k][1]),a:ar[k]||null});
  const n={D:0,O:0,F:0};items.forEach(t=>n[t.p]++);const er=fcheck(n);if(er)return er;
  items.sort((a,b)=>PORD[a.p]-PORD[b.p]||a.c[0]-b.c[0]);
  T.lu=[T.lu[0],...items.map(t=>t.lu)];T.cs=[co[0],...items.map(t=>t.c)];T.ar=[ar[0]||null,...items.map(t=>t.a)];T.f=`${n.D}-${n.O}-${n.F}`;return'';
}
function tacMove(src,dst){
  const T=G.T[G.u];T.bn=T.bn||[];const k=t=>t[0],n=t=>+t.slice(2);
  const val=t=>k(t)=='s'?T.lu[n(t)]:k(t)=='b'?(T.bn[n(t)]??null):k(t)=='p'?n(t):null;
  const a=val(src);if(a==null||src==dst)return;
  if(k(src)=='p'&&!ok(G.P[a]))return;
  if(dst=='L'||k(dst)=='p'){if(k(src)=='p')return;const b=k(dst)=='p'&&ok(G.P[n(dst)])?n(dst):null;
    if(k(src)=='s')T.lu[n(src)]=b;else if(b==null)T.bn.splice(n(src),1);else T.bn[n(src)]=b;return}
  const b=val(dst);
  if(k(dst)=='s')T.lu[n(dst)]=a;else{const j=n(dst);if(j>=T.bn.length){if(T.bn.length>=7&&k(src)!='b')return;T.bn.push(a)}else T.bn[j]=a}
  if(k(src)=='s')T.lu[n(src)]=b;else if(k(src)=='b'){const j=n(src);if(b==null)T.bn.splice(j,1);else T.bn[j]=b}
}
const potEst=p=>p.age>=27?ov(p):clamp(p.pa+((hh(p.id,11)%3)-1),1,20);
const potStars=p=>{const e=potEst(p);return e>=18?'★★★★★':e>=16?'★★★★':e>=14?'★★★':e>=12?'★★':'★'};
function potTxt(p){if(p.age>=27)return 'Gelişimini tamamladı';const r=p.pa-PR[p.pos](p.a)+((hh(p.id,7)%3)-1)*.6;return r<=.6?'Sınırına yakın':r<=2?'Biraz gelişebilir':r<=4?'Gelişebilir':'Büyük yetenek'}
function vTrain(){
  const T=G.T[G.u],tr=T.tr||(T.tr={i:1,f:0}),sq=sortSq(squad(G.u)),q=Math.round(100*(.85+.3*T.base/100));
  const opt=(lbl,arr,cur,k)=>`<div class="ir"><span>${lbl}</span><div class="io">${arr.map((t,v)=>`<button data-a="trn" data-x="${k}:${v}" aria-pressed="${cur==v}">${t}</button>`).join('')}</div></div>`;
  const ch=[];sq.forEach(p=>recent(p,8).forEach(([k,v])=>ch.push([p,k,v])));ch.sort((a,b)=>b[2][1]-a[2][1]);
  return `<div class="tgrid"><section class="ins"><h2>Takım antrenmanı</h2>${opt('Yoğunluk',TRI,tr.i,'i')}${opt('Odak',TRF.map(x=>x[0]),tr.f,'f')}
    <div class="insd"><p>${['Hafif: gelişim yavaşlar, oyuncular maçlar arasında daha çok dinlenir, antrenman sakatlığı nadirdir.','Normal: dengeli gelişim ve dinlenme.','Yoğun: gençler daha hızlı gelişir, yaşlıların düşüşü yavaşlar; ama kondisyon geç toparlanır ve antrenman sakatlığı riski iki katından fazla artar.'][tr.i]}</p>
    <p>${['Dengeli: her oyuncu kendi mevkisinin ana özelliklerine çalışır.','Fizik: hız, dayanıklılık ve güç öne çıkar.','Hücum: bitiricilik, uzaktan şut, teknik, orta ve kafa vuruşu öne çıkar.','Savunma: markaj, top kapma, pozisyon alma ve kalecilik öne çıkar.','Taktik: pozisyon alma, vizyon, pas ve çalışkanlık öne çıkar.'][tr.f]} Mevki dışı özelliğe ağırlık vermek genel gücü daha yavaş artırır.</p></div></section>
  <section class="card"><h2>Gelişim nasıl işler</h2><p style="margin-top:0">Özellikler sezon içinde hafta hafta değişir. Gelişimi belirleyen şeyler:</p><ul><li><b>Yaş:</b> 23 yaşına kadar hızlı, 27'ye kadar yavaş gelişir; 29'dan sonra önce hız, dayanıklılık ve güç düşer. Zihinsel özellikler yaşla düşmez.</li><li><b>Potansiyel:</b> her oyuncunun gizli bir tavanı var; yaklaştıkça gelişim yavaşlar.</li><li><b>Forma:</b> düzenli oynayan ve iyi puan alan oyuncu en hızlı gelişir; yedekte bekleyen genç yavaş gelişir. Genç ve iyi oynayan oyuncunun tavanı yükselebilir.</li><li><b>Antrenman ve tesisler:</b> tesis puanın <b>${Math.round(T.base)}/100</b>; gelişim hızını %${Math.round(q-100)>=0?'+':''}${q-100} etkiliyor. Kasa fazlası tesislere yatırıldıkça artar.</li><li><b>Moral.</b></li></ul><p class="mut">Rakip kulüpler aynı kurallarla, normal yoğunlukta çalışır.</p></section></div>
  <section class="card" style="margin-top:16px"><h2>Oyuncular</h2><div class="scroll"><table><thead><tr><th>Poz</th><th>Oyuncu</th><th class="num">Yaş</th><th class="num">Güç</th><th class="num">Bu sezon</th><th>Antrenörün görüşü</th><th>Kondisyon</th><th>Bireysel çalışma</th></tr></thead><tbody>
  ${sq.map(p=>{const d=ov(p)-(p.ov0??ov(p));return `<tr><td>${pb(p.pos)}</td><td><button class="lnk" data-a="pinfo" data-x="${p.id}">${esc(p.n)}</button></td><td class="num">${p.age}</td><td class="num"><b>${ov(p)}</b></td><td class="num ${d>0?'ah':d<0?'neg':''}">${d>0?'+'+d:d<0?d:'–'}</td><td>${potTxt(p)}</td><td>${cbar(p.cond)}</td><td><select data-c="tf" data-id="${p.id}" aria-label="${esc(p.n)} bireysel çalışma"><option value="">Mevkisine göre</option>${ATT.map(([k,l])=>`<option value="${k}" ${p.tf==k?'selected':''}>${l}</option>`).join('')}</select></td></tr>`}).join('')}</tbody></table></div>
  <p class="mut">Bireysel çalışma seçilen özelliğe daha çok ağırlık verir. Örneğin hızlı ama şutu zayıf bir forvetin şutuna ya da mevki değiştirecek bir oyuncunun yeni mevkisinin özelliğine çalıştırabilirsin.</p></section>
  <section class="card" style="margin-top:16px"><h2>Son 8 haftadaki değişimler</h2>${ch.length?`<table>${ch.slice(0,30).map(([p,k,v])=>`<tr><td>${pb(p.pos)}</td><td>${esc(p.n)}</td><td>${ATT.find(a=>a[0]==k)[1]}</td><td class="num">${v[0]>0?'<i class="up">▲</i>':'<i class="dn">▼</i>'} ${p.a[k]}</td><td class="mut">${v[1]%100+1}. hafta</td></tr>`).join('')}</table>`:'<p class="mut">Henüz değişim yok. Özellikler birkaç hafta içinde değişmeye başlar.</p>'}</section>`;
}
function vFx(){
  const played=G.fx.map((w,i)=>i).filter(i=>G.fx[i][0].g);if(fxw==null)fxw=played.length?played[played.length-1]:0;
  const rows=G.fx.map((w,i)=>{const f=w.find(f=>f.h==G.u||f.a==G.u);if(!f)return'';const home=f.h==G.u,o=home?f.a:f.h;let r='';
    if(f.g){const[m,t]=home?f.g:[f.g[1],f.g[0]];const k=m>t?'G':m<t?'M':'B';r=`<span class="res r${k}">${k}</span> ${f.g[0]}-${f.g[1]}`}
    return `<tr class="${i==G.wk&&!G.over?'me':''}"><td class="num">${i+1}</td><td>${esc(G.T[o].n)}</td><td>${home?'İç saha':'Deplasman'}</td><td>${r||'<span class="mut">oynanmadı</span>'}</td></tr>`}).join('');
  const eu=G.eu&&G.eu.ties.length?`<section class="card" style="margin-bottom:20px"><h2>Avrupa kupaları</h2><div class="scroll"><table><thead><tr><th>Kulüp</th><th>Kupa</th><th>Tur</th><th>Rakip</th><th>Maçlar</th><th>Durum</th></tr></thead><tbody>${G.eu.ties.map(t=>{const lg=t.legs.map(l=>l.g?`${G.T[l.h].s} ${l.g[0]}-${l.g[1]} ${G.T[l.a].s}`:`${EW[t.rd][t.legs.indexOf(l)]+1}. hafta`).join(' · ');
    return `<tr class="${t.ti==G.u?'me':''}"><td><b>${esc(G.T[t.ti].n)}</b></td><td>${COMP[t.c].n}</td><td>${RND[t.rd]}</td><td>${esc(G.T[t.opp].n)}</td><td>${lg}</td><td>${t.champ?'<span class="tag g">Şampiyon</span>':t.out?'<span class="tag r">Elendi</span>':'Devam ediyor'}</td></tr>`}).join('')}</tbody></table></div>
    ${G.eu.ties.filter(t=>t.ti==G.u&&t.hist.length).map(t=>`<p class="mut">Geçilen turlar: ${t.hist.map(h=>`${RND[h.rd]} ${esc(G.T[h.opp].n)} ${h.s}${h.won?'':' (elendi)'}`).join(' · ')}</p>`).join('')}
    <p class="mut">Ligi ilk iki sırada bitiren Şampiyonlar Kupası'na, 3. ve 4. sıradakiler Avrupa Kupası'na katılır. Maçlar hafta içi oynanır; aynı hafta lig maçı da vardır, kadroyu döndürmek gerekir.</p></section>`:'';
  return `${eu}<div class="igrid"><section class="card"><h2>Fikstürün</h2><div class="scroll"><table><thead><tr><th class="num">Hf</th><th>Rakip</th><th>Yer</th><th>Sonuç</th></tr></thead><tbody>${rows}</tbody></table></div></section>
  <section class="card"><h2>Haftanın sonuçları</h2><label>Hafta <select data-c="fxw">${G.fx.map((_,i)=>`<option value="${i}" ${i==fxw?'selected':''}>${i+1}. hafta</option>`).join('')}</select></label>
  ${G.fx[fxw].map(f=>`<div class="nw"><div class="vs" style="font-size:21px">${esc(G.T[f.h].n)} <span>${f.g?f.g[0]+' - '+f.g[1]:'v'}</span> ${esc(G.T[f.a].n)}</div>${f.g&&f.sc.length?`<p class="mut">${f.sc.map(x=>`${esc(x[1])} ${x[2]}'`).join(', ')}</p>`:''}</div>`).join('')}</section></div>`;
}
function tableHtml(tb){
  return `<div class="scroll"><table><thead><tr><th class="num">#</th><th>Takım</th><th class="num">O</th><th class="num">G</th><th class="num">B</th><th class="num">M</th><th class="num">A</th><th class="num">Y</th><th class="num">Av</th><th class="num">P</th><th>Form</th></tr></thead><tbody>
  ${tb.map((r,k)=>`<tr class="${r.i==G.u?'me':''}"><td><i class="no ${k>=tb.length-3?'rel':''}">${k+1}</i></td><td><b>${esc(G.T[r.i].n)}</b></td><td class="num">${r.o}</td><td class="num">${r.g}</td><td class="num">${r.b}</td><td class="num">${r.m}</td><td class="num">${r.a}</td><td class="num">${r.y}</td><td class="num">${r.a-r.y}</td><td class="num"><b>${r.p}</b></td><td>${r.f.slice(-5).map(x=>`<span class="res r${x}">${x}</span>`).join(' ')}</td></tr>`).join('')}</tbody></table></div>`;
}
const scorers=()=>G.P.filter(p=>p.t>=-1&&p.gls>0).sort((a,b)=>b.gls-a.gls||b.ast-a.ast).slice(0,10);
function vTable(){
  return `<div class="igrid" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr)"><section class="card"><h2>Puan durumu</h2><p class="mut">Kırmızı numaralı son üç takım küme düşer, alt ligden üç kulüp çıkar.</p>${tableHtml(table())}</section>
  <section class="card"><h2>Gol krallığı</h2>${scorers().map((p,k)=>`<div class="att" style="grid-template-columns:24px minmax(0,1fr) 28px"><span class="mut">${k+1}</span><span>${esc(p.n)} <span class="mut">${p.t>=0?esc(G.T[p.t].s):''}</span></span><b class="num">${p.gls}</b></div>`).join('')||'<p class="mut">Henüz gol yok.</p>'}</section></div>`;
}
function vTr(){
  const T=G.T[G.u],q=tf.q.toLocaleLowerCase('tr');
  const L=G.P.filter(p=>p.t!=-2&&p.t!=G.u&&p.a&&(!tf.lg||(tf.lg=='FA'?p.t<0:lgOf(p.t)==tf.lg))&&(!tf.yg||p.age<=21)&&(!tf.pos||p.pos==tf.pos)&&(!q||p.n.toLocaleLowerCase('tr').includes(q))&&(!tf.fit||why(p,G.u)=='')).sort((a,b)=>tf.yg?potEst(b)-potEst(a)||ov(b)-ov(a):ov(b)-ov(a)||val(a)-val(b)).slice(0,80);
  const d=pDet!=null?G.P[pDet]:null;
  return `${d&&d.t!=G.u&&d.t!=-2?detail(d):''}<section class="card"><h2>Transfer</h2><p>${esc(winText())}</p><p>Kasa <b>${money(T.cash)}</b> · Maaş yükü ${money(wageBill(G.u))} / ${money(cap(T))} · Kadro ${squad(G.u).length}/30 · İtibar ${Math.round(T.rp)}</p>
  <div class="row"><select data-c="tlg" aria-label="Lig"><option value="">Tüm ligler</option>${Object.keys(LGN).map(k=>`<option value="${k}" ${tf.lg==k?'selected':''}>${LGN[k]}</option>`).join('')}<option value="FA" ${tf.lg=='FA'?'selected':''}>Serbest ve yurtdışı piyasası</option></select><select data-c="tpos" aria-label="Mevki"><option value="">Tüm mevkiler</option>${Object.keys(POS).map(k=>`<option value="${k}" ${tf.pos==k?'selected':''}>${POS[k]}</option>`).join('')}</select>
  <input data-c="tq" placeholder="Oyuncu ara" value="${esc(tf.q)}" aria-label="Oyuncu ara"><label><input type="checkbox" data-c="tfit" ${tf.fit?'checked':''} style="min-height:auto;width:20px;height:20px;vertical-align:middle"> Sadece alınabilecekler</label><label><input type="checkbox" data-c="tyg" ${tf.yg?'checked':''} style="min-height:auto;width:20px;height:20px;vertical-align:middle"> Genç yetenekler (21 yaş ve altı)</label></div>
  <p class="mut">Avrupa'nın büyük liglerinin, Hollanda, Portekiz, İskoçya, Belçika, Yunanistan, Rusya, Ukrayna, Arjantin ve Brezilya kulüplerinin oyuncuları da alınabilir. "Genç yetenekler" ile 21 yaş ve altını gözlemcinin potansiyel tahminine göre sıralayabilirsin; ama büyük kulüplerin yıldızları itibarı düşük kulüplere gelmez ve bonservisleri yüksektir. Her transfer döneminde yurtdışından birkaç serbest oyuncu da piyasaya çıkar; dönem kapanınca başka kulüplere giderler. Oyuncular kulübünün itibarına bakar: yıldızlar küçük kulüplere gelmez. Kulüpler en iyi 3 oyuncusunu zor bırakır: ancak çok yüksek bir teklife ikna olurlar. Satış listesindekiler, ayrılmak isteyen mutsuz oyuncular ve mali sıkıntıdaki kulüplerin oyuncuları daha ucuzdur. Yeni gelen oyuncu takıma alışana kadar tam verim vermez.</p>
  <div class="scroll"><table><thead><tr><th>Poz</th><th>Oyuncu</th><th class="num">Yaş</th><th>Kulüp</th><th class="num">Güç</th><th>Potansiyel</th><th class="num">Bedel</th><th class="num">Maaş</th><th>Durum</th></tr></thead><tbody>
  ${L.map(p=>{const w=why(p,G.u);return `<tr><td>${pb(p.pos)}</td><td><button class="lnk" data-a="det" data-x="${p.id}">${esc(p.n)}</button></td><td class="num">${p.age}</td><td>${p.t>=0?esc(G.T[p.t].n)+(G.T[p.t].div==2?' <span class="mut">(alt lig)</span>':G.T[p.t].lg?` <span class="mut">(${LGN[G.T[p.t].lg]})</span>`:''):p.t==-3?'<span class="tag">Yurtdışı</span>':'<span class="tag">Serbest</span>'}</td><td class="num"><b>${ov(p)}</b></td><td class="stars" title="Gözlemci tahmini">${potStars(p)}</td><td class="num">${money(price(p))}</td><td class="num">${money(wageDemand(p,G.u))}</td><td>${w?`<span class="mut">${w}</span>`:'<span class="tag g">Alınabilir</span>'}</td></tr>`}).join('')}</tbody></table></div></section>`;
}
function vClub(){
  const T=G.T[G.u],f=T.fin,inc=f.tv+f.gate+f.prize+f.sale+(f.eu||0),out=f.wage+f.buy+(f.opex||0),wb=wageBill(G.u),c=cap(T);
  const row=(l,v)=>`<tr><td>${l}</td><td class="num">${money(v)}</td></tr>`;
  return `<div class="igrid" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><section class="card"><h2>${esc(T.n)}</h2>
    <p>İtibar <b>${Math.round(T.rp)}</b>/100 ${stars(T.rp)}<br>Taraftar tabanı ${Math.round(T.base)}/100<br>Yönetim beklentisi: ${expTxt(G.exp)}</p>
    <p class="mut">İtibar, beklentinin üstünde bitirdikçe yavaşça artar, altında kaldıkça düşer. Bilet ve ticari gelir itibara bağlıdır; iyi oyuncular itibarı yüksek kulüpleri tercih eder.</p>
    <h3>Maaş bütçesi</h3><div class="att" style="grid-template-columns:minmax(0,1fr) 120px"><span class="bar"><i style="width:${clamp(wb/c*100,2,100)}%;background:${wb>c?'var(--r)':wb>.9*c?'var(--y)':'var(--g2)'}"></i></span><b class="num">${money(wb)} / ${money(c)}</b></div>
    <p class="mut">Yönetim toplam yıllık maaşın tahmini gelirin %70'ine, kasadaki paranın %10'u eklenerek bulunan sınırı (${money(c)}) aşmasına izin vermez. Tahmini yıllık gelir ${money(revOf(T))}; bunun dörtte biri stadyum, personel ve işletme giderlerine gider.</p></section>
    <section class="card"><h2>Kasa: ${money(T.cash)}</h2><h3>Bu sezon</h3><table>${row('Yayın geliri',f.tv)}${row('Bilet ve ticari',f.gate)}${row('Lig ödülü',f.prize)}${row('Avrupa kupaları',f.eu||0)}${row('Oyuncu satışı',f.sale)}<tr><th>Toplam gelir</th><th class="num">${money(inc)}</th></tr>${row('Maaşlar ve tazminat',f.wage)}${row('İşletme giderleri',f.opex)}${row('Transfer harcaması',f.buy)}<tr><th>Toplam gider</th><th class="num">${money(out)}</th></tr></table>
    <p class="mut">Borç yıllık gelirin dörtte birini aşarsa yönetim görevine son verir. Kasa yıllık gelirin 1,5 katını aşarsa yönetim sezon sonunda fazlanın yarısını tesislere yatırır.</p></section></div>
    <section class="card" style="margin-top:20px"><h2>Menajer kariyerin</h2><p>Menajer itibarın <b>${Math.round(G.mr)}</b>/100. Kovulursan ya da başarılı olursan, yalnızca itibarına uygun kulüpler sana teklif yapar.</p>
    <p>Kulüpler: ${G.car.map(c=>`${esc(c.n)} (${sname(c.s)}'den)`).join(' → ')}<br>Kupalar: ${G.tro.length?G.tro.map(esc).join(', '):'henüz yok'}</p></section>
    ${T.hist.length?`<section class="card" style="margin-top:20px"><h2>Geçmiş sezonlar</h2><div class="scroll"><table><thead><tr><th>Sezon</th><th>Lig</th><th class="num">Sıra</th><th class="num">Puan</th><th class="num">Sezon sonu kasa</th></tr></thead><tbody>${T.hist.map(h=>`<tr><td>${sname(h.s)}</td><td>${h.d==1?'1. Lig':'Alt lig'}</td><td class="num">${h.pos}</td><td class="num">${h.p??''}</td><td class="num">${money(h.cash)}</td></tr>`).join('')}</tbody></table></div></section>`:''}`;
}
function vMenu(){
  return `<section class="card" style="max-width:780px"><h2>Nasıl oynanır</h2>
  <p><b>Devam</b> oyunu ilerletir: maç önü, maç, hafta sonucu. Diğer maçlar aynı motorla arka planda oynanır; rakip teknik direktörler de aynı kurallarla taktik seçer, transfer yapar ve maaş öder.</p>
  <p><b>Taktik:</b> Diziliş hatların dengesini belirler. Orta sahası güçlü takım topa daha çok sahip olur; topa sahip olan daha çok pozisyon bulur, karşı taraf kontraya çıkar. Takım talimatları (mentalite, pas, müdahale, pres, ofsayt taktiği, kontra atak, topun arkasında adam) birleştirilebilir; her birinin bedeli var ve hangisinin işe yarayacağı kendi oyuncularına ve rakibe bağlı.</p>
  <p><b>Para:</b> Gelir yayın, bilet ve ticari gelir ile lig ödülünden gelir; en büyük gider maaşlardır. Transfer yalnızca yaz (ilk 3 hafta) ve kış (17–19. haftalar) dönemlerinde yapılır.</p>
  <p><b>Oyuncular ve antrenman:</b> Özellikler sezon içinde hafta hafta değişir. Gençler gizli potansiyellerine doğru gelişir; düzenli oynayan ve iyi puan alan genç daha hızlı gelişir, tavanı bile yükselebilir. 29 yaşından sonra önce hız ve dayanıklılık düşer. Antrenman ekranında yoğunluğu, takım odağını ve oyuncu başına bireysel çalışmayı seçersin; yoğun antrenman daha çok geliştirir ama yorar ve sakatlık riskini artırır. Yeni transfer birkaç hafta takıma alışır.</p>
  <p><b>Yabancı ligler:</b> 5 büyük ligin tamamı ve Hollanda, Portekiz, İskoçya, Belçika, Yunanistan, Rusya, Ukrayna, Arjantin, Brezilya'nın önde gelen kulüpleri 2000/01 kadrolarıyla oyunda. Ligleri oynanmaz; Avrupa kulüpleri kupalarda rakip olur, tüm oyuncular satın alınabilir. Geleceğin yıldızları da genç halleriyle kulüplerinde: potansiyeli gizlidir, gözlemci yıldızlarla tahmin eder.</p>
  <p><b>Sözleşmeler ve pazarlık:</b> Her oyuncunun sözleşmesi belli bir sezon sonunda biter; yenilemezsen bedavaya gider, son yılındaki oyuncunun bonservisi düşer. Transferde bonservis ve maaş teklifini sen yazarsın; kulübün ve oyuncunun gizli alt sınırı vardır, düşük teklife karşı teklif gelir.</p>
  <p><b>Forma ve mutluluk:</b> İlk 11'e girmesi beklenen oyuncu oynamazsa mutsuzlaşır, sonunda ayrılmak ister ve sözleşme uzatmaz. Yedekte yıldız biriktirmek bedelsiz değildir.</p>
  <p><b>Avrupa:</b> Ligi ilk iki sırada bitiren Şampiyonlar Kupası'na, 3. ve 4. Avrupa Kupası'na katılır. Maçlar hafta içi oynanır; aynı haftaki lig maçı için kadroyu döndürmek gerekir. Tur atlamak para ve itibar getirir.</p>
  <p><b>Yönetim ve kariyer:</b> Beklentinin çok altında kalırsan, küme düşersen ya da kulübü borca batırırsan görevine son verilir. Menajer itibarın sonuçlarına göre değişir; kovulduğunda ya da başarılı olduğunda yalnızca itibarına uygun kulüpler teklif yapar.</p>
  <p class="mut">Kayıt bu tarayıcıda tutulur ve maç sırasında da güncellenir. Sayfayı yenilersen maç kaldığı yerden devam eder; sonucu yeniden denemek mümkün değildir.</p>
  <div class="row"><button data-a="newgame">Yeni oyun başlat</button></div></section>`;
}
function jobsHtml(){return `<h3 style="margin-top:16px">İş teklifleri</h3><p class="mut">Menajer itibarın ${Math.round(G.mr)}/100. Yalnızca bu seviyeye uygun kulüpler teklif yapıyor.</p>
  <div class="teams">${(G.jobs||[]).map(i=>{const T=G.T[i];return `<button class="tc" data-a="job" data-x="${i}">${crest(i)}<span><b>${esc(T.n)}</b><small>${stars(T.rp)} · İtibar ${Math.round(T.rp)} · Kasa ${money(T.cash)}${!G.over&&T.div==1?' · Ligde '+posOf(i)+'. sıra':''}</small></span></button>`}).join('')}</div>
  <div class="row"><button data-a="newgame2">Kariyeri bitir, yeni oyun başlat</button></div>`}
function vSeason(){
  const s=G.ss,pos=s.pos,ch=s.tb[0];
  const vd=G.dead?'Görevine son verildi':pos==1?'Şampiyon oldun!':pos<=s.exp?`Hedef tuttu: ${pos}. sıra`:pos<=s.exp+3?`Hedefin gerisinde kaldın: ${pos}. sıra`:`Yönetim hayal kırıklığı içinde: ${pos}. sıra`;
  return `<section class="card" style="margin-bottom:20px"><p class="mut">Sezon ${sname(G.season)} sona erdi · Beklenti: ${expTxt(s.exp)}</p><h2>${vd}</h2>${G.dead?`<p>${esc(G.dead.r)}</p>`:''}
  <div class="vs">${crest(ch.i)}<span>Şampiyon: ${esc(G.T[ch.i].n)} · ${ch.p} puan</span></div>
  ${s.top?`<p>Gol kralı: <b>${esc(s.top.n)}</b>${s.top.t>=0?' ('+esc(G.T[s.top.t].n)+')':''} · ${s.top.g} gol</p>`:''}
  <p>Küme düşenler: ${s.rel.map(i=>esc(G.T[i].n)).join(', ')}<br>Alt ligden çıkanlar: ${s.prom.map(i=>esc(G.T[i].n)).join(', ')}</p>
  ${s.eu.length?`<p>Avrupa: ${s.eu.map(t=>`${esc(G.T[t.ti].n)} — ${COMP[t.c].n}, ${t.champ?'<b>şampiyon</b>':RND[t.rd]}`).join('<br>')}</p>`:''}
  ${s.mr?`<p>Menajer itibarın: ${Math.round(s.mr[0])} → <b>${Math.round(s.mr[1])}</b></p>`:''}
  ${G.dead?jobsHtml():'<p class="mut">Yeni sezonda oyuncular bir yaş büyür, gençler potansiyellerine doğru gelişir; sözleşmesi biten oyuncular ayrılır ya da yenilenir. Gelen kutunda iş teklifi varsa yeni sezon başlamadan karar ver.</p><button class="pri" data-a="nseason">Yeni sezona başla</button>'}</section><section class="card">${tableHtml(s.tb)}</section>`;
}
function vOver(){const T=G.T[G.u],h=T.hist.filter(x=>x.d==1);
  return `<section class="card" style="max-width:780px"><p class="mut">Sezon ${sname(G.dead.season)} · Hafta ${G.dead.wk+1}</p><h2>Görevine son verildi</h2><p>${esc(G.dead.r)}</p>
  <p>${esc(T.n)} ile ${h.length} tamamlanmış sezon${h.length?`; en iyi derece ${Math.min(...h.map(x=>x.pos))}.`:'.'}</p>${jobsHtml()}</section>`}
function scout(Lm,Lo,O,T){const N=[],f1=x=>x.toFixed(1).replace('.',',');
  if(Lo.Mid>Lm.Mid*1.08)N.push('Rakibin orta sahası daha güçlü; topa sahip olmakta zorlanabiliriz.');else if(Lm.Mid>Lo.Mid*1.08)N.push('Orta sahada üstünüz; oyunu biz yönetebiliriz.');
  if(Lo.hD<10.5)N.push(`Rakip savunması yavaş (hız ${f1(Lo.hD)}); arkaya atılan toplar ve kontralar etkili olabilir.`);
  if(Lo.pas<10)N.push(`Rakibin pas kalitesi düşük (${f1(Lo.pas)}); önde basmak hata yaptırabilir.`);
  if(Lo.hA>12.5)N.push(`Rakip hücumcuları hızlı (${f1(Lo.hA)}); savunma hattını öne çıkarırsak arkamızda boşluk kalır.`);
  const ol=S2I(O.lst),ts=S2I(T.st);if(ol.m==0||ol.ta)N.push('Rakip son maçlarda geride bekledi; kontra için alan bulmak zor olabilir.');else if(ol.p==1)N.push('Rakip topa sahip olmayı seviyor; top kayıplarında kontra fırsatı çıkabilir.');else if(ol.pr)N.push('Rakip önde basıyor; pas kalitemiz ve dayanıklılığımız önemli olacak.');
  if(ts.pr&&Lm.dy<11)N.push(`Dayanıklılığımız (${f1(Lm.dy)}) pres için düşük; ikinci yarıda düşüş yaşayabiliriz.`);
  if(ts.p==1&&Lm.pas<10.5)N.push(`Pas ortalamamız (${f1(Lm.pas)}) kısa pas oyunu için zayıf.`);
  if(ts.of&&Lo.hA>Lm.hD+1)N.push(`Rakip forvetler savunmamızdan hızlı (${f1(Lo.hA)} / ${f1(Lm.hD)}); ofsayt taktiği ters tepebilir.`);
  if(Lo.havD<Lm.hav-1.5)N.push(`Rakip stoperler hava toplarında zayıf (${f1(Lo.havD)}); ortalar ve uzun top işe yarayabilir.`);else if(Lo.havD>Lm.hav+2)N.push(`Rakip stoperler hava toplarında güçlü (${f1(Lo.havD)}); ortadan çok yerden oynamak daha iyi olabilir.`);
  if(!N.length)N.push('Belirgin bir zaaf ya da üstünlük görünmüyor.');return N}
function mTop(h,a,g){const b=i=>`<div class="mt" style="background:${G.T[i].c1};color:${G.T[i].c2}">${esc(G.T[i].n)}</div>`;return `<div class="mtop">${b(h)}<div class="msc" id="sc0">${g?g[0]:'–'}</div>${b(a)}<div class="msc" id="sc1">${g?g[1]:'–'}</div></div>`}
function vPre(){
  const cf=curFx(),f=cf.f,et=cf.eu&&G.eu.ties[cf.eu.k],T=G.T[G.u],home=f.h==G.u&&!f.n,oi=f.h==G.u?f.a:f.h,O=G.T[oi],ch=fixLU(G.u),sl=slots(T.f),orow=table().find(r=>r.i==oi);
  if(isAI(oi))autoPick(oi);T.st=S2I(T.st);
  const Lm=lines(T.lu,sl,T.st,home,T.ar),Lo=lines(O.lu,slots(O.f),S2I(O.lst),!home&&!f.n);
  const ag=et&&cf.eu.li==1?(()=>{const l=et.legs[0],a=l.h==G.u?l.g[0]:l.g[1],b=l.h==G.u?l.g[1]:l.g[0];return ` · İlk maç ${a}-${b}`})():'';
  return `${mTop(f.h,f.a,null)}<div class="mif"><span>${et?esc(euName(et))+(et.legs.length>1?` · ${cf.eu.li+1}. maç`:'')+ag:'1. Lig · '+(G.wk+1)+'. hafta'}</span><span>${f.n?'Tarafsız saha':esc(G.T[f.h].n)+' Stadı'}</span></div>
  ${ch.length?`<p class="tag r" style="white-space:normal;margin:10px 0 0">Oynayamayacak oyuncular çıkarıldı: ${esc(ch.join(', '))}</p>`:''}
  <div class="cmtool"><label>Diziliş <select data-c="form">${Object.keys(FORMS).map(x=>`<option ${x==T.f&&!T.cs?'selected':''}>${x}</option>`).join('')}${T.cs?`<option selected>${T.f} (özel)</option>`:''}</select></label><button data-a="auto">Otomatik kadro</button><button class="pri" data-a="kick">Maça başla ▸</button><button data-a="quick">Anında sonuç</button></div>
  ${(fixBench(G.u,true),tacBoard())}
  <div class="tgrid" style="margin-top:16px">${insHtml(T.st,'ins')}
  <section class="card"><h2>Rakip: ${esc(O.n)}</h2><p>Diziliş ${O.f} · son maçta: <b>${esc(insTxt(O.lst).toLocaleLowerCase('tr'))}</b><br>${orow?`Ligde ${posOf(oi)}. sıra · ${orow.p} puan</p><p class="mut">Son maçlar: ${orow.f.slice(-5).map(r=>`<span class="res r${r}">${r}</span>`).join(' ')||'henüz maç yok'}`:`Yabancı kulüp · ${stars(O.rp)}`}</p>
    ${balHtml(Lo,O.n)}${balHtml(Lm,T.n+' (seçili talimatlarla)')}<p class="mut">Lig ortalaması 100. Rakibin bugünkü talimatları farklı olabilir.</p>
    <h3 style="margin-top:14px">Gözlemci notları</h3><ul>${scout(Lm,Lo,O,T).map(x=>`<li style="margin-bottom:6px">${esc(x)}</li>`).join('')}</ul></section></div>`;
}
function feedHtml(){return M.ev.map(e=>`<li class="${e.c}" style="border-left-color:${e.s!=null?G.T[M.t[e.s]].c1:'var(--ln)'}"><b>${e.m}'</b> ${esc(e.t)}</li>`).join('')}
function statHtml(){const r=(l,k)=>`<tr><td class="num">${M[k][0]}</td><th>${l}</th><td class="num">${M[k][1]}</td></tr>`,p=M.min?Math.round(100*M.pc/M.min):50;
  return `<tr><th>${esc(G.T[M.t[0]].s)}</th><th></th><th>${esc(G.T[M.t[1]].s)}</th></tr><tr><td class="num">%${p}</td><th>Topa sahip olma</th><td class="num">%${100-p}</td></tr>${r('Şut','sh')}${r('İsabetli şut','ot')}${M.ps?`<tr><td class="num">${M.pk[0]}/${M.ps[0]}</td><th>Pas (isabetli/toplam)</th><td class="num">${M.pk[1]}/${M.ps[1]}</td></tr><tr><td class="num">%${Math.round(100*M.pk[0]/Math.max(1,M.ps[0]))}</td><th>Pas isabeti</th><td class="num">%${Math.round(100*M.pk[1]/Math.max(1,M.ps[1]))}</td></tr>`:''}${M.xg?`<tr><td class="num">${M.xg[0].toFixed(1).replace('.',',')}</td><th>Beklenen gol</th><td class="num">${M.xg[1].toFixed(1).replace('.',',')}</td></tr>`:''}${M.co?r('Korner','co'):''}${M.fl?r('Faul','fl'):''}${M.os?r('Ofsayt','os'):''}${r('Sarı kart','yc')}${r('Kırmızı kart','rc')}<tr><td>${INS[0][2][S2I(M.m[0]).m]}</td><th>Mentalite</th><td>${INS[0][2][S2I(M.m[1]).m]}</td></tr>`}
function onpHtml(us){us=us??M.us;return M.lu[us].map((id,i)=>id==null?'':`<tr><td>${pb(M.sl[us][i])}</td><td><button class="lnk" data-a="pinfo" data-x="${id}">${esc(G.P[id].n)}</button></td><td class="num">${M.rt[id].toFixed(1).replace('.',',')}</td><td>${cbar(G.P[id].cond)}</td></tr>`).join('')}
function mPitch(big){
  const us=M.us,T=G.T[M.t[us]],sl=M.sl[us],co=M.cs&&M.cs[us]||coords(T.f),can=M.pause&&!M.done;
  return `<div class="field ${big?'':'sm'}" data-drop="mfld"><div class="bx t"></div><div class="bx b"></div>${arrSvg(co,M.ar&&M.ar[us])}${sl.map((pos,i)=>{const id=M.lu[us][i],p=id!=null?G.P[id]:null,[x,y]=co[i],tok='ms:'+i;
    return `<button class="slot ${i==0?'gk':''} ${sel==tok?'on':''} ${p&&p.pos!=pos?'off':''} ${p?'':'gone'}" style="left:${x}%;top:${y}%" data-a="mtap" data-x="${tok}" ${can&&p?`data-drag="${tok}"`:''} data-drop="${tok}" aria-label="${pos}${p?': '+esc(p.n):', boş'}"><b>${p?M.rt[id].toFixed(1).replace('.',','):'×'}</b><span>${p?esc(sn(p.n)):pos}</span><i class="cnd"><i style="width:${p?Math.round(p.cond):0}%"></i></i></button>`}).join('')}</div>
  <h3 style="margin:14px 0 6px">Yedekler <span style="font-size:17px;opacity:.85">değişiklik ${M.subs[us]}/3</span></h3>
  <div class="bench">${M.bench[us].map(id=>G.P[id]).filter(ok).map(p=>chip(p,'mb:'+p.id,can&&M.subs[us]<3)).join('')||'<span>Yedek kalmadı.</span>'}</div>
  <p style="margin:10px 0 0;font-size:15px">${M.done?'Maç bitti.':can?(M.subs[us]<3?'Yedeği sahadaki oyuncunun üzerine sürükle ya da önce yedeğe, sonra oyuncuya dokun. Sahadaki iki oyuncunun yerini de böyle değiştirebilirsin.':'Değişiklik hakkın kalmadı; sahadaki oyuncuların yerini değiştirebilirsin.'):'Değişiklik ve yer değişikliği için mola ver.'}</p>`;
}
function mMovePos(i,x,y){
  if(!M.pause||M.done)return'Değişiklik yapmak için önce mola ver.';if(i==0)return'Kaleci yerinden oynatılamaz.';const us=M.us,p=posY(clamp(y,8,80)),sl=[...M.sl[us]];sl[i]=p;
  const n=fcount(sl),er=fcheck(n);if(er)return er;
  const old=M.sl[us][i];M.sl[us][i]=p;M.cs[us]=(M.cs[us]||coords(G.T[M.t[us]].f)).map(c=>[...c]);M.cs[us][i]=[clamp(x,6,94),clamp(y,8,80)];
  const id=M.lu[us][i];if(id!=null&&old!=p){const m=fcount(M.sl[us].filter((q,k)=>k==0||M.lu[us][k]!=null));M.say(`${G.P[id].n} ${POS[p].toLowerCase()} mevkisine çekildi. Sahadaki diziliş ${m.D}-${m.O}-${m.F}.`,'',us)}return'';
}
function matchMove(src,dst){
  const us=M.us,k=t=>t.split(':')[0],n=t=>+t.split(':')[1];
  if(!M.pause||M.done){ask('Değişiklik yapmak için önce mola ver.',null);return false}
  if(k(src)=='ms'&&k(dst)=='ms'){const i=n(src),j=n(dst),a=M.lu[us][i],b=M.lu[us][j];if(a==null&&b==null)return false;
    M.lu[us][i]=b;M.lu[us][j]=a;M.say(a!=null&&b!=null?`${G.P[a].n} ile ${G.P[b].n} yer değiştirdi.`:`${G.P[a??b].n} ${M.sl[us][a!=null?j:i]} mevkisine geçti.`,'',us);return true}
  let i,b;if(k(src)=='mb'&&k(dst)=='ms'){b=n(src);i=n(dst)}else if(k(src)=='ms'&&k(dst)=='mb'){i=n(src);b=n(dst)}else return false;
  if(M.subs[us]>=3){ask('Değişiklik hakkın kalmadı.',null);return false}
  if(M.lu[us][i]==null){ask('Oyundan atılan ya da sakatlanıp çıkan oyuncunun yerine oyuncu alınamaz.',null);return false}
  doSub(M,us,i,b,M.say);return true;
}
function anaHtml(){
  if(!M.xg||!M.ps)return'';const us=M.us,o=1-us,n=M.min||1,poss=Math.round(100*(us==0?M.pc:n-M.pc)/n),T=G.T[M.t[us]],Op=G.T[M.t[o]],X=explain(M,us),f1=x=>(+x).toFixed(1).replace('.',',');
  const N=[],I=S2I(M.m0[us]),J=S2I(M.m0[o]),pa=X.passAcc,ck=M.ck;
  /* değerlendirme yalnızca maçta olan olaylardan */
  if(M.g[us]<M.g[o]&&M.xg[us]>M.xg[o]+.4)N.push(`Daha kaliteli pozisyonlar ürettik (beklenen gol ${f1(M.xg[us])}-${f1(M.xg[o])}) ama skor bunu yansıtmadı: bitiricilik ${X.finishing[0]>=0?'yeterliydi, rakip kalecisi iyi oynadı':`beklenenin ${f1(-X.finishing[0])} gol altında kaldı`}.`);
  if(M.g[us]>M.g[o]&&M.xg[us]<M.xg[o]-.4)N.push(`Rakip daha kaliteli pozisyonlar buldu (beklenen gol ${f1(M.xg[o])}-${f1(M.xg[us])}); galibiyette bitiricilik ve kaleci belirleyiciydi.`);
  if(poss<44&&X.finalThird[0]<X.finalThird[1]*.7)N.push(`Topu az tuttuk (%${poss}) ve rakip yarıya ${X.finalThird[0]} kez girebildik (rakip ${X.finalThird[1]}). Pas isabetimiz %${pa[0]}${pa[0]<pa[1]-5?`, rakibinki %${pa[1]}: orta saha baskı altında top kaybetti`:''}.`);
  if(poss>56&&X.boxEntries[0]<=X.boxEntries[1])N.push(`Topa sahip olduk (%${poss}) ama ceza sahasına ${X.boxEntries[0]} kez girebildik; rakibin savunma bloğunu açamadık${I.w!=2?' (geniş oyun kanatları açabilir)':''}.`);
  if(ck[o][1]>=3)N.push(`Rakip ${ck[o][1]} şutunu kontra ataktan buldu.${I.m>=2||M.ar&&M.ar[us]&&M.ar[us].some(v=>arK(v)==1)?' İleri çıkan oyuncularımızın arkasında boşluk kaldı.':''}`);
  if(X.highRegains[1]>=X.highRegains[0]+5)N.push(`Rakip topu ${X.highRegains[1]} kez bizim yarımızda kazandı; baskı altında oyun kuramadık${I.p!=3?' (uzun top baskıyı atlatabilir)':''}.`);
  if(I.pr&&X.highRegains[0]>=X.highRegains[1]+5)N.push(`Pres işe yaradı: topu ${X.highRegains[0]} kez rakip yarıda kazandık.`);
  if(M.cr[us]>=12&&ck[us][3]<=2)N.push(`${M.cr[us]} orta yaptık ama yalnızca ${ck[us][3]} kafa şutu çıktı; rakip hava toplarında üstündü.`);
  if(ck[us][2]>ck[us][0]+ck[us][1]+ck[us][3])N.push('Şutlarımızın çoğu ceza sahası dışından geldi; ceza sahasına girmekte zorlandık.');
  if(M.os[us]>=4)N.push(`${M.os[us]} kez ofsayta düştük${J.of?'; rakip ofsayt taktiği uyguladı':''}.`);
  if(I.t==2&&M.yc[us]+M.rc[us]>=3)N.push(`Sert müdahale ${M.fl[us]} faul ve ${M.yc[us]} sarı${M.rc[us]?' ile '+M.rc[us]+' kırmızı':''} kart getirdi.`);
  const tired=M.lu[us].filter(id=>id!=null&&G.P[id].cond<55).length;if(tired>=3)N.push(`Maç sonunda ${tired} oyuncunun kondisyonu %55'in altındaydı${I.pr?'; pres bedelini ödettirdi':''}.`);
  const off=M.lu[us].map((id,i)=>id!=null&&G.P[id].pos!=M.sl[us][i]?G.P[id].n:null).filter(Boolean);if(off.length)N.push(`Kendi mevkisi dışında oynayanlar: ${off.join(', ')}. Bu oyuncular verimlerinin bir kısmını kaybetti.`);
  if(!N.length)N.push('Belirgin bir taktik sorun görünmüyor; sonuç iki takımın sahadaki performansını yansıtıyor.');
  const pl=Object.keys(M.on).filter(k=>M.side[k]==us).map(k=>[G.P[k],M.rt[k]]).sort((a,b)=>b[1]-a[1]);
  const row=(l,a,b)=>`<tr><td class="num">${a}</td><th>${l}</th><td class="num">${b}</td></tr>`;
  return `<section class="card" style="margin-top:20px"><h2>Maç analizi</h2>
  <div class="igrid" style="grid-template-columns:minmax(0,1fr) minmax(0,1fr)"><div>
  <table class="st"><tr><th>${esc(T.s)}</th><th></th><th>${esc(Op.s)}</th></tr>${row('Topa sahip olma',`%${poss}`,`%${100-poss}`)}${row('Beklenen gol (pozisyon kalitesi)',f1(M.xg[us]),f1(M.xg[o]))}${row('Şut / isabetli',`${M.sh[us]} / ${M.ot[us]}`,`${M.sh[o]} / ${M.ot[o]}`)}
  ${row('Pas isabeti',`%${pa[0]}`,`%${pa[1]}`)}${row('Rakip yarıya giriş',X.finalThird[0],X.finalThird[1])}${row('Ceza sahasına giriş',X.boxEntries[0],X.boxEntries[1])}${row('Başarılı top sürme',X.dribbles[0],X.dribbles[1])}${row('Top kazanma',X.tackles[0],X.tackles[1])}${row('Rakip yarıda top kazanma',X.highRegains[0],X.highRegains[1])}${row('Orta',X.crosses[0],X.crosses[1])}
  ${row('Organize atak şutu',ck[us][0],ck[o][0])}${row('Kontra atak şutu',ck[us][1],ck[o][1])}${row('Uzaktan şut',ck[us][2],ck[o][2])}${row('Kafa şutu',ck[us][3],ck[o][3])}</table></div>
  <div><h3>Değerlendirme</h3><ul>${N.map(x=>`<li style="margin-bottom:6px">${esc(x)}</li>`).join('')}</ul>
  <h3>Oyuncu performansları</h3>${M.motm!=null?`<p>Maçın oyuncusu: <b>${esc(motmTxt(M))}</b></p>`:''}
  <table>${pl.map(([p,r])=>`<tr><td>${pb(p.pos)}</td><td>${esc(p.n)}</td><td class="num"><b class="${r>=7.5?'ah':r<6?'al':''}">${f1(r)}</b></td></tr>`).join('')}</table></div></div></section>`;
}
const mMinTxt=()=>M.done?'Son':M.pause&&M.min==45?'İY':M.min+"'";
function compTxt(){return M.eu&&G.eu&&G.eu.ties[M.eu.k]?euName(G.eu.ties[M.eu.k]):'1. Lig · '+(G.wk+1)+'. hafta'}
function ovHtml(){
  const h=M.t[0],a=M.t[1],ph=M.done?'Maç sonu':M.min<45?'İlk yarı':M.min==45&&M.pause?'Devre arası':'İkinci yarı',inf=M.inf||mInfo(h,a);
  const ke=M.ke||M.scorers.map(x=>[x[0],'g',x[1],x[2]]);
  const col=s=>ke.filter(k=>k[0]==s).map(k=>`<div class="${k[1]}">${esc(k[2])}${k[1]=='r'?' kırmızı kart':k[1]=='i'?' sakatlandı':''}<i>${k[3]}</i></div>`).join('');
  const ph5=M.ph&&M.ph.length?M.ph.slice(-5):[.5],p5=Math.round(100*ph5.reduce((x,y)=>x+y,0)/ph5.length),A=G.T[h],B=G.T[a],bc=B.c1==A.c1?[B.c2,B.c1]:[B.c1,B.c2];
  return `<div class="mov"><div class="mph">${ph}${M.done?'':` · ${M.min}'`}</div>
  <div class="mif"><span>${esc(compTxt())}</span><span>${M.ht?`İY ${M.ht[0]}-${M.ht[1]}`:'İY –'}</span></div>
  <div class="mev"><div>${col(0)}</div><div class="a">${col(1)}</div></div>
  ${(()=>{const e=M.ev[0],gl=e&&e.c=='goal'&&e.m==M.min&&!M.done,S=gl?G.T[M.t[e.s]]:null;
    return gl?`<div class="mbig gol" style="--gc:${S.c1};--gt:${S.c2}"><b>GOL! ${esc(S.n)}</b><span>${esc(e.t)}</span></div>`:`<div class="mbig">${esc(e?e.t:'')}</div>`})()}
  <div class="m5"><span>Son 5 dk</span><div class="pbar"><i style="width:${p5}%;background:${A.c1};color:${A.c2}">%${p5}</i><i style="width:${100-p5}%;background:${bc[0]};color:${bc[1]}">%${100-p5}</i></div></div>
  ${M.done&&M.motm!=null?`<div class="motm"><span>Maçın oyuncusu</span><button class="lnk" data-a="pinfo" data-x="${M.motm}">${esc(motmTxt(M))}</button></div>`:''}
  <div class="minf"><span>Hakem · ${esc(inf.ref)}</span><span>Seyirci · ${inf.att.toLocaleString('tr')}</span><span>Hava · ${esc(inf.wx)}</span></div></div>`;
}
function oppHtml(){const o=1-M.us,T=G.T[M.t[o]],sl=M.sl[o],co=M.cs&&M.cs[o]||coords(T.f);
  return `<div class="tgrid"><section class="tfield"><div class="field sm"><div class="bx t"></div><div class="bx b"></div>${sl.map((pos,i)=>{const id=M.lu[o][i],p=id!=null?G.P[id]:null,[x,y]=co[i]||[50,50];
    return `<button class="slot ${i==0?'gk':''} ${p?'':'gone'}" style="left:${x}%;top:${y}%" ${p?`data-a="pinfo" data-x="${id}"`:''} aria-label="${pos}${p?': '+esc(p.n):''}"><b>${p?M.rt[id].toFixed(1).replace('.',','):'×'}</b><span>${p?esc(sn(p.n)):pos}</span></button>`}).join('')}</div></section>
  <section class="card"><h2>${esc(T.n)}</h2><p>Talimatlar: <b>${esc(insTxt(M.m[o]))}</b><br>Değişiklik ${M.subs[o]}/3</p><table>${onpHtml(o)}</table></section></div>`}
/* ---------- canlı maç: üstten 2B saha ----------
   Koordinatlar metre (105x68). Ev sahibi sağa hücum eder.
   Sadece önemli anlar gösterilir: şut/gol/ofsayt olan dakikalarda saat durur,
   pozisyon gerçek hızda oynatılır, sonra saha boşalır ve maç devam eder.
   Sahadaki davranış oyuncu özelliklerinden (hız, teknik, pas, vizyon, pozisyon alma,
   çalışkanlık, top kapma, markaj, güç), kondisyon, moral ve takım talimatlarından gelir. */
let LV=null,lvFin=null;
const PW=105,PH=68,lvR=(a,b)=>a+Math.random()*(b-a),lvU=(s,x)=>s==0?x:PW-x,lvD=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
const lvOn=()=>!!(M&&mtab=='cn'&&LV&&(LV.cv.isConnected||document.getElementById('lvc')));
const lvBusy=()=>lvOn()&&!!(LV.hl||LV.q.length);
function liveHtml(){return `<div class="live"><button class="lvmode" data-a="lvm" aria-label="Canlı görünümü değiştir">${lvMode=='sch'?'Görünüm: Şematik':'Görünüm: 2D'}</button><canvas id="lvc" width="1050" height="680" role="img" aria-label="Canlı maç: önemli anlar sahada"></canvas><p class="lvcap${LV&&LV.hl?' low':''}" id="lvcap" aria-live="polite" style="${lvCapSty(LV&&LV.cap!=null?LV.capS:M.ev[0]?M.ev[0].s:null)}">${esc(LV&&LV.cap!=null?LV.cap:M.ev[0]?M.ev[0].m+"' "+M.ev[0].t:'')}</p></div>`}
function lvBase(s){const T=G.T[M.t[s]],co=(M.cs&&M.cs[s])||coords(T.f);return M.lu[s].map((id,i)=>{const c=co[i]||[50,50];return{id,i,d:clamp((90-c[1])/70,0,1.05),w:(s==0?c[0]:100-c[0])/100*PH,sl:M.sl[s][i]}})}
const lvAlive=(s,i)=>M.lu[s][i]!=null,lvI=s=>S2I(M.m[s]);
function lvNear(s,x,y,gk,ex){let bi=-1,bd=1e9;LV.pl[s].forEach((q,i)=>{if(!lvAlive(s,i)||(!gk&&i==0)||i===ex)return;const d=Math.hypot(q.x-x,q.y-y);if(d<bd){bd=d;bi=i}});return bi}
function lvShare(s){const a=(M.ph||[]).slice(-6),h=a.length?a.reduce((x,y)=>x+y,0)/a.length:.5;return s==0?h:1-h}
/* oyuncu profili: özellik + kondisyon + moral */
function lvP(s,i){const id=M.lu[s][i];let c=LV.pf[s][i];if(c&&c.id===id&&c.m===M.min)return c;
  const p=id!=null?G.P[id]:null,a=p?p.a:{},v=k=>a[k]??10,cd=(p&&p.cond!=null?p.cond:100)/100,mo=p&&p.mor!=null?p.mor:60;
  c={id,m:M.min,vmax:(6.3+v('hiz')*.12)*(.8+.2*cd),acc:3.6+v('hiz')*.09+v('guc')*.03,tek:v('tek'),pas:v('pas'),viz:v('viz'),poz:v('poz'),cal:v('cal'),tkl:v('tkl'),mar:v('mar'),agr:v('agr'),guc:v('guc'),sog:v('sog'),conf:clamp((mo-55)/45,-1,1)};
  LV.pf[s][i]=c;return c}
function lvInit(cv){
  LV={cv,cx:cv.getContext('2d'),tm:0,pl:[[],[]],pf:[[],[]],force:{},q:[],hl:null,shown:[...M.g],cap:null,pend:null,ln:[60,60],kaU:[0,0],flag:null,
    ref:{x:60,y:44,vx:0,vy:0},ar:[{x:70,y:-1.6,vx:0,vy:0},{x:35,y:PH+1.6,vx:0,vy:0}]};
  [0,1].forEach(s=>M.lu[s].forEach((id,i)=>LV.pl[s][i]={x:52,y:34,vx:0,vy:0}));
  LV.ball={x:52.5,y:34,z:0,own:null,fl:null,vx:0,vy:0};LV.vis=0;const me=LV;requestAnimationFrame(t=>lvFrame(t,me));
}
function lvKick(ks){
  [0,1].forEach(s=>lvBase(s).forEach(p=>{const q=LV.pl[s][p.i];q.x=lvU(s,p.i==0?4:Math.min(5+p.d*42,s==ks?48.5:42.5));q.y=p.w;q.vx=q.vy=0}));
  const t=lvNear(ks,52.5,34,false);if(t>=0){const q=LV.pl[ks][t];q.x=lvU(ks,51.8);q.y=34}
  LV.force={};LV.ball={x:52.5,y:34,z:0,own:null,fl:null,vx:0,vy:0};if(t>=0)lvGain(ks,t);LV.nx=LV.tm+lvR(1,1.6);
}
function lvGain(s,i){const b=LV.ball,h=LV.hl,P=lvP(s,i),I=lvI(s);b.own={s,i};b.tg=null;b.fl=null;b.hop=null;b.vx=b.vy=0;b.set=0;
  if(LV.poss!==s&&I.ka)LV.kaU[s]=LV.tm+3.5;LV.poss=s;delete LV.force[s+':'+i];
  if(h){h.gt=LV.tm;LV.nx=LV.tm+(i==h.si?lvR(.25,.55)*(1.2-P.sog*.02):h.fast?lvR(.25,.5):lvR(.45,.85));return}
  LV.nx=LV.tm+(i==0?lvR(1.5,2.5):lvR(.5,1.4)*(1.15-P.pas*.01)*(I.p==1?.85:1)*(1-.12*P.conf))}
/* ofsayt çizgisi: s hücum yönünde, rakibin sondan ikinci oyuncusu / top / orta çizgi */
function lvLine(s){const o=1-s,u=[];LV.pl[o].forEach((q,i)=>{if(lvAlive(o,i))u.push(lvU(s,q.x))});u.sort((a,b)=>b-a);return Math.max(u.length>1?u[1]:PW,lvU(s,LV.ball.x),52.5)}
/* takım şekli: topa sahip takım açılır ve öne çıkar, diğeri kompakt blok olur; talimatlar blok yüksekliğini belirler */
function lvShape(s,p,inP){
  const b=LV.ball,ub=lvU(s,b.x),I=lvI(s),mo=[-6,0,4,9][I.m],P=lvP(s,p.i);
  if(p.i==0)return[lvU(s,clamp(2.5+(ub-25)*.1+(I.of?2:0),2.5,inP?18:13)),34+(b.y-34)*.22];
  const d=inP&&I.ta&&p.sl=='O'&&p.i==LV.anc?Math.min(p.d,.3):p.d;
  const ud=inP?clamp(ub-34+mo,10,58):clamp(ub-24+mo*.6+(I.of?5:0)+(I.pr?4:0),8,48);
  let u=Math.min(ud+d*(inP?52:34),inP?97:84);
  if(inP)u=Math.min(u,LV.ln[s]-.3+(12-P.poz)*.08);
  let y=clamp(34+(p.w-34)*(inP?1.02:.74)+(b.y-34)*(inP?.2:.36),2.5,65.5);
  if(!inP&&p.sl=='D'){/* markaj: bölgesine giren forvete kale tarafından yaklaş */
    const o=1-s,tx=lvU(s,u);let bi=-1,bd=12;LV.pl[o].forEach((q,i)=>{if(i==0||!lvAlive(o,i))return;const dd=Math.hypot(q.x-tx,q.y-y);if(dd<bd){bd=dd;bi=i}});
    if(bi>=0){const q=LV.pl[o][bi],k=.2+P.mar*.015,mu=Math.min(lvU(s,q.x)-1.5,u+3);u+=(mu-u)*k;y+=(q.y-y)*k}}
  return[lvU(s,u),y];
}
/* pas planı: alıcı hedefe ancak koşarak varabilir; yetişemiyorsa önce top yavaşlatılır (en az 11 m/sn),
   o da yetmezse hedef alıcının koşu yoluna çekilir. Böylece kimse topa ışınlanmaz. */
function lvPlan(c,t,j,x,y,vb,vmin){vmin=vmin||11;const r=LV.pl[t][j],vr=lvP(t,j).vmax*.95;
  for(let k=0;k<4;k++){const d=Math.hypot(x-c.x,y-c.y),dr=Math.hypot(x-r.x,y-r.y);if(dr<=vr*Math.max(0,d/vb-.15)+.8)break;
    const v2=d/(dr/vr+.15);if(v2>=vmin){vb=v2;break}vb=vmin;const re=vr*Math.max(0,d/vb-.15),f=re/dr;x=r.x+(x-r.x)*f;y=r.y+(y-r.y)*f}
  return{x:clamp(x,1,PW-1),y:clamp(y,1,PH-1),v:vb}}
function lvKickBall(ex,ey,v,h,to,x){const b=LV.ball,d=Math.hypot(ex-b.x,ey-b.y);b.own=null;b.set=0;b.hop=null;b.fl={ax:b.x,ay:b.y,bx:ex,by:ey,t0:LV.tm,dur:Math.max(.25,d/v),h,to,...(x||{})};return b.fl.dur}
function lvPassTo(s,i,j,ex,ey,v,x){const c=LV.pl[s][i],P=lvP(s,i),d=Math.hypot(ex-c.x,ey-c.y),er=(21-P.pas)*.06*(1-.3*P.conf)*Math.min(1,d/20),a=Math.random()*6.283;
  ex=clamp(ex+Math.cos(a)*er*Math.random(),1,PW-1);ey=clamp(ey+Math.sin(a)*er*Math.random(),1,PH-1);
  const pl=lvPlan(c,s,j,ex,ey,v||12+d*.33+P.pas*.05);ex=pl.x;ey=pl.y;
  const du=lvKickBall(ex,ey,pl.v,d>26?d*.1:0,{s,i:j},x);LV.force[s+':'+j]={x:ex,y:ey,r:1,until:LV.tm+du+.2};return du}
function lvPass(s,i,j,icp){
  const c=LV.pl[s][i],r=LV.pl[s][j],d=lvD(c,r),dur=d/(12+d*.33);
  let ex=clamp(r.x+r.vx*dur*.8,1,PW-1),ey=clamp(r.y+r.vy*dur*.8,1,PH-1);
  if(icp){const mx=c.x+(ex-c.x)*.55,my=c.y+(ey-c.y)*.55,o=lvNear(1-s,mx,my,false);
    if(o>=0){const q=LV.pl[1-s][o],pl=lvPlan(c,1-s,o,(mx+q.x)/2,(my+q.y)/2,12+d*.33);ex=pl.x;ey=pl.y;const du=lvKickBall(ex,ey,pl.v,d>26?d*.1:0,{s:1-s,i:o});LV.force[(1-s)+':'+o]={x:ex,y:ey,r:1,until:LV.tm+du+.2};return}}
  return lvPassTo(s,i,j,ex,ey)}
/* pas seçimi: boştaki, pas yolu açık arkadaş; vizyon ve moral ileri pası, talimat pas boyunu belirler */
function lvChoose(s,i,fw,noGk,pref){
  const c=LV.pl[s][i],cu=lvU(s,c.x);let best=-1,bs=-1e9;pref=pref||17;
  LV.pl[s].forEach((r,j)=>{if(j==i||!lvAlive(s,j)||(noGk&&j==0))return;const d=lvD(c,r);if(d<6||d>(i==0?55:pref>25?48:38))return;
    let op=10,ln=10;LV.pl[1-s].forEach((o,k)=>{if(!lvAlive(1-s,k))return;op=Math.min(op,lvD(o,r));const t=clamp(((o.x-c.x)*(r.x-c.x)+(o.y-c.y)*(r.y-c.y))/(d*d),0,1);ln=Math.min(ln,Math.hypot(c.x+(r.x-c.x)*t-o.x,c.y+(r.y-c.y)*t-o.y))});
    const sc=op*.45+Math.min(ln,6)*.7+(lvU(s,r.x)-cu)*fw-Math.abs(d-pref)*.07+(j==0?-5:0)+Math.random()*3;
    if(sc>bs){bs=sc;best=j}});
  return best}
/* top sürme: önü boşsa ve tekniği yetiyorsa sürer, değilse topu korur */
function lvSpace(s,q){let m=99;const dir=s==0?1:-1;LV.pl[1-s].forEach((o,k)=>{if(!lvAlive(1-s,k))return;const dx=(o.x-q.x)*dir;if(dx<-1)return;m=Math.min(m,Math.hypot(o.x-q.x,o.y-q.y))});return m}
function lvDrib(s,i){const h=LV.hl,q=LV.pl[s][i],P=lvP(s,i);
  if(h&&h.ph=='prev'&&h.H.s!=s)return h.pdto?{...h.pdto,sp:P.vmax*.6}:{x:q.x,y:q.y,sp:1};
  if(h&&h.sc&&h.H.s==s)return h.dto?{...h.dto,sp:P.vmax*(h.dsp||.6)}:{x:q.x+(s==0?.6:-.6),y:q.y,sp:1.5};
  if(h&&h.H.s==s){if(i==h.si&&h.ph=='build')return{...h.spot,sp:P.vmax*.62};if(i==h.ci)return{...h.cs,sp:P.vmax*.66}}
  const u=lvU(s,q.x),sp=lvSpace(s,q),cap=h?95:Math.min(80,LV.ln[s]-1);
  if(sp>6&&P.tek+P.conf*3>=7&&u<cap)return{x:lvU(s,Math.min(u+6,cap)),y:q.y+(34-q.y)*.1,sp:P.vmax*(h?.62:.55)};
  /* baskı varsa topu koru: rakipten uzaklaş */
  const o=lvNear(1-s,q.x,q.y,false),r=o>=0?LV.pl[1-s][o]:q,dx=q.x-r.x,dy=q.y-r.y,d=Math.hypot(dx,dy)||1;
  return{x:clamp(q.x+dx/d*2,1,PW-1),y:clamp(q.y+dy/d*2,1,PH-1),sp:1.3}}
/* ---- pozisyon (şut/gol/ofsayt) oynatımı ---- */
/* motor bölgesi -> saha noktası (hücum eden takımın yönüne göre) */
function lvZone(s,b,l){const u=b<0?6:[20,46,71,93][b],yl=b==3?[22,34,46][l]:[12,34,56][l];return{x:lvU(s,clamp(u+(b<0?0:lvR(-5,5)),4,101)),y:clamp((s==0?yl:PH-yl)+(b<0?0:lvR(-4,4)),3,65)}}
function lvSetup(H,pos,ci0){/* pozisyon başlangıcı: hücum eden takım topla, iki takım da şeklinde */
  const s=H.s,o=1-s,u0=H.k==1?lvR(22,34):H.k==2?lvR(42,56):lvR(36,54),b=LV.ball;
  Object.assign(b,{x:pos?pos.x:lvU(s,u0),y:pos?pos.y:lvR(14,54),z:0,fl:null,hop:null,own:null,set:0,out:0,net:0,vx:0,vy:0});LV.poss=s;LV.force={};
  for(let it=0;it<2;it++){LV.ln=[lvLine(0),lvLine(1)];[0,1].forEach(t=>lvBase(t).forEach(p=>{if(p.id==null)return;const q=LV.pl[t][p.i],g=lvShape(t,p,t==s||H.k==1);q.x=g[0]+lvR(-1.5,1.5);q.y=g[1]+lvR(-1.5,1.5);q.vx=q.vy=0}))}
  const c=ci0!=null&&lvAlive(s,ci0)?ci0:lvNear(s,b.x,b.y,false);if(c>=0){const q=LV.pl[s][c];q.x=b.x-(s==0?.7:-.7);q.y=b.y;
    LV.pl[o].forEach((r,i)=>{const d=lvD(r,q);if(d<4&&lvAlive(o,i)){r.x+=(r.x-q.x)/(d||1)*(4-d);r.y+=(r.y-q.y)/(d||1)*(4-d)}})}
  Object.assign(LV.ref,{x:clamp(b.x+(b.x<52.5?10:-10),6,99),y:clamp(b.y+(b.y<34?13:-13),5,63),vx:0,vy:0});LV.ln=[lvLine(0),lvLine(1)];
  LV.ar[0].x=clamp(LV.ln[0],52.5,PW-1);LV.ar[1].x=clamp(PW-LV.ln[1],1,52.5);
  return c}
/* motorun karar anında değerlendirdiği konumlar (hücum eden takımın çerçevesinde): canlı görüntü aynı konumları kullanır */
function lvSnap(s,g,place,dur){if(!g)return;const tA=(u,y)=>({x:lvU(s,u),y:s==0?y:PH-y});
  for(const[team,arr]of[[s,g.A],[1-s,g.D]])for(const[i,u,y]of arr){if(!lvAlive(team,i))continue;const p=tA(u,y),q=LV.pl[team][i];if(place){q.x=p.x;q.y=p.y;q.vx=q.vy=0}else LV.force[team+':'+i]={x:p.x,y:p.y,r:.95,until:LV.tm+(dur||2.5)}}}
function lvShotSpot(H,c){/* motorun şut türü -> şutun çekildiği nokta (hücum yönünde metre) */
  const s=H.s,kd=H.kd,u=lvU(s,c.x);if(H.sp&&!H.pen){const p={x:lvU(s,H.sp[0]),y:s==0?H.sp[1]:PH-H.sp[1]};return lvD(c,p)<2?null:p}if(H.pen||H.k==3||!kd||/head|fk|pen/i.test(kd))return null;
  if(kd=='thru')return u>=95?null:{x:lvU(s,lvR(94,97)),y:clamp(c.y+(34-c.y)*.6,27,41),f:1};
  if(kd=='edge'||kd=='edgeWide'){if(u>=79&&u<=88)return null;const y=kd=='edge'?clamp(c.y,22,46):clamp(c.y,8,60);return{x:lvU(s,u>88?lvR(84,87):lvR(80,86.5)),y}}
  if(u>=88.5)return null;const wide=kd=='boxWide';return{x:lvU(s,lvR(89,95)),y:wide?(c.y<34?lvR(15,23):lvR(45,53)):clamp(c.y,25,43)}}
function lvStartHL(H){
  const s=H.s,o=1-s;let si=M.lu[s].indexOf(H.sh);if(si<0)si=lvNear(s,lvU(s,90),34,false);
  let ai=H.as!=null?M.lu[s].indexOf(H.as):-1;if(ai==si)ai=-1;
  const t=(H.t||'')+' '+(H.pre||''),off=H.out=='off',h={H,si,ai,ph:'build',t0:LV.tm,gt:LV.tm,n:H.k==1?1:Math.floor(lvR(1,3.99)),head:H.k==3&&!off,fast:H.k==1||!!lvI(s).ka,off};
  LV.hl=h;LV.force={};LV.flag=null;
  const sp=off?[lvR(88,95),lvR(24,44)]:H.k==2?[lvR(80,86.5),lvR(22,46)]:H.k==3?[lvR(94,99),lvR(29,39)]:H.k==1?[lvR(84,92),lvR(22,46)]:[lvR(86,95),lvR(24,44)];
  h.spot={x:lvU(s,sp[0]),y:sp[1]};
  if(H.pre)lvCap(H.pre);
  const pch=H.pen&&H.ch?H.ch.filter(x=>x.t!='pen'&&x.t!='fk'&&x.t!='corner'):null;
  if(H.ch&&H.ch.length&&(!H.pen||pch.length)){/* motorun gerçek olay zinciri; penaltıda faule kadar olan atak */
    const ch=H.pen?pch:H.ch;if(H.pen)h.penAfter=1;
    /* duran top doğrudan şutla bittiyse duran top kurulumu */
    if(ch[0].t=='corner'&&H.kd=='cornerHead'){h.ai=ch[0].a;lvSetup(H);return lvSet(h,'corner')}
    if(ch[0].t=='fk'&&(H.kd=='fk'||H.kd=='cornerHead'&&ch[1]&&ch[1].t=='cross')){const f=ch[0];h.fkp=lvZone(s,f.b,f.l);if(H.kd=='fk')h.fkp={x:lvU(s,lvR(77,86)),y:clamp(h.fkp.y,24,44)};/* direkt vuruş 19–28 m */if(ch[1]&&ch[1].t=='cross'){h.ai=f.a;lvSetup(H,h.fkp);return lvSet(h,'fkc')}lvSetup(H,h.fkp);return lvSet(h,'fk')}
    /* açık oyun: ikinci toptan devam eden duran top başlangıcı atlanır, en fazla son 4 adım */
    let it=ch.filter((x,i)=>!(i<ch.length-1&&(x.t=='corner'||x.t=='fk')));const mx=H.out=='goal'||H.pen?8:6;const cut=it.length>mx;/* gol ve penaltıda atağın gelişimi daha uzun gösterilir */if(it.length>mx)it=it.slice(-mx);
    let st=0,sb,sl,car;if(it[0].t=='win'){sb=it[0].b;sl=it[0].l;car=it[0].a;st=1}else{const f=it[0];car=f.a;sl=f.l;sb=f.a==0?-1:Math.max(0,f.b-({prog:1,long:2,thru:1,drib:1,cross:1}[f.t]||0))}
    h.sc=it.slice(st);h.k=0;{const L=h.sc[h.sc.length-1],kd=H.kd||'';/* son pası alacak oyuncu şut/kafa bölgesine önceden koşar */
      if(L&&L.r!=null&&L.t!='thru'&&!h.off){const yl=s==0?[14,34,54][L.l]:[54,34,14][L.l];
        if(L.t=='cross'){h.hr=L.r;h.hs={x:lvU(s,lvR(93,98.5)),y:34+lvR(-5,5)}}
        else if(/edge/.test(kd)){h.hr=L.r;h.hs={x:lvU(s,lvR(80,86)),y:kd=='edge'?clamp(yl,24,44):yl}}
        else if(/box/.test(kd)){h.hr=L.r;h.hs={x:lvU(s,lvR(88,94)),y:kd=='box'?clamp(yl,26,42):yl}}}}{/* top rakipten kapılarak başladıysa: önce rakibin son atak adımları, sonra topun kazanılması */
      const PT=['prog','short','back','long','thru','drib','cross'];let pv=!cut&&it[0].t=='win'&&H.pv?H.pv.filter(x=>PT.includes(x.t)&&lvAlive(o,x.a)):[];pv=pv.slice(-Math.max(0,Math.min(3,10-h.sc.length)));
      if(pv.length){const p0=pv[0],pg=p0.g,ps=pg?{x:lvU(o,pg.bu),y:o==0?pg.by:PH-pg.by}:lvZone(o,Math.max(0,p0.b-1),p0.l),c=lvSetup({...H,s:o,k:0},ps,p0.a);
        if(pg){lvSnap(o,pg,true);const b=LV.ball;if(c>=0){const q=LV.pl[o][c];q.x=b.x-(o==0?.7:-.7);q.y=b.y}}
        h.pv=pv;h.pk=0;h.ph='prev';if(c>=0)lvGain(o,c);else{h.ph='win';h.icp=0}return}}
      const g0=h.sc[0]&&h.sc[0].g,c=lvSetup(H,g0?{x:lvU(s,g0.bu),y:s==0?g0.by:PH-g0.by}:lvZone(s,sb,sl),car);
      if(g0){lvSnap(s,g0,true);const b=LV.ball;if(c>=0){const q=LV.pl[s][c];q.x=b.x-(s==0?.7:-.7);q.y=b.y}}
      if(c>=0)lvGain(s,c);else h.ph='win';return}
  const c0=H.pen||(H.k==3&&/korner/i.test(t))||(H.k==2&&/serbest/i.test(t))?-1:lvSetup(H);
  if(H.pen){lvSetup(H);return lvSet(h,'pen')}
  if(H.k==3&&/korner/i.test(t)){lvSetup(H);return lvSet(h,'corner')}
  if(H.k==2&&/serbest/i.test(t)){lvSetup(H);return lvSet(h,'fk')}
  if(h.head){let ci=ai,bw=-1;if(ci<0)LV.pl[s].forEach((q,i)=>{if(i==0||i==si||!lvAlive(s,i))return;const w=Math.abs(q.y-34);if(w>bw){bw=w;ci=i}});
    if(ci>=0){h.ci=ci;h.cs={x:lvU(s,lvR(84,91)),y:LV.pl[s][ci].y<34?lvR(4,9):lvR(59,64)};LV.force[s+':'+ci]={...h.cs,r:.85,until:LV.tm+30}}else h.head=false}
  if(c0>=0)lvGain(s,c0);else h.ph='win';
}
function lvSet(h,ty){/* duran top dizilişi: hücumda arkada 2 adam + ceza sahası dışında 1 adam, kalanı ceza sahasında hedef noktalarda;
  savunmada 1 forvet orta sahada, gerekiyorsa baraj, kalanlar adam adama ve alan savunması. Direkt serbest vuruşta herkes ofsayt çizgisinin gerisinde. */
  const H=h.H,s=H.s,o=1-s,P=LV.pl,b=LV.ball,bs=[lvBase(0),lvBase(1)],J=(a)=>lvR(-a,a);P.forEach(T=>T.forEach(q=>{q.mk=null}));
  const place=(t,i,u,y)=>{const q=P[t][i];q.x=lvU(s,clamp(u,1,104));q.y=clamp(y,1,67);q.vx=q.vy=0;q.hx=q.x;q.hy=q.y};
  const bu=ty=='pen'?94:ty=='corner'?104.4:(ty=='fk'||ty=='fkc')&&h.fkp?lvU(s,h.fkp.x):lvR(73,80),by=ty=='pen'?34:ty=='corner'?(Math.random()<.5?.6:67.4):(ty=='fk'||ty=='fkc')&&h.fkp?h.fkp.y:lvR(20,48);
  let tk=h.si;if(ty=='corner'||ty=='fkc'){tk=h.ai>=0?h.ai:lvNear(s,lvU(s,bu),by,false,h.si);h.ci=tk}
  const out=(t,ex)=>P[t].map((q,i)=>i).filter(i=>i>0&&lvAlive(t,i)&&!ex.includes(i)).sort((a,c)=>bs[t][a].d-bs[t][c].d);
  place(o,0,104.4,34+(ty=='corner'?(by<34?-1:1)*1.2:0));place(s,0,lvR(28,34),34+J(6));
  /* ceza sahası hedef noktaları: ön direk, arka direk, penaltı noktası, altıpas önü */
  const T=[[99,30],[97,41],[93.5,34],[99.5,35.5],[95.5,27],[91,39],[96,46],[90,30]];
  let line=ty=='fkc'?Math.min(88.5,Math.max(83,bu+19)):99;
  const sc=(ty=='corner'||ty=='fkc')&&h.si!=tk&&lvAlive(s,h.si)?h.si:null,A=out(s,sc!=null?[tk,sc]:[tk]),back=ty=='pen'?[]:A.slice(0,2),rest=A.slice(back.length),edge=ty=='pen'?null:rest.shift();
  back.forEach((i,k)=>place(s,i,lvR(50,57),k?lvR(40,50):lvR(18,28)));
  if(edge!=null)place(s,edge,ty=='fk'?lvR(80,83):lvR(80,84),34+J(8));
  const D=out(o,[]),up=ty=='pen'?[]:D.splice(D.length-1,1);up.forEach(i=>place(o,i,lvR(52,60),34+J(10)));
  if(ty=='pen'){/* ceza yayının dışında, ceza sahası çizgisinin gerisinde */
    rest.forEach(i=>place(s,i,lvR(84,87.5),Math.random()<.5?lvR(16,25):lvR(43,52)));D.forEach(i=>place(o,i,lvR(84,87.5),Math.random()<.5?lvR(16,25):lvR(43,52)))}
  else{let wall=[];
    if(ty=='fk'){const dx=PW-bu,dy=34-by,d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d,nw=d<22?4:d<28?3:2;wall=D.splice(0,nw);
      wall.forEach((i,k)=>place(o,i,bu+ux*9.15-uy*(k-(nw-1)/2)*.8,by+uy*9.15+ux*(k-(nw-1)/2)*.8));line=Math.min(97,Math.max(bu+11,90))}
    /* hücumcular: hedef noktalara (derin serbest vuruşta ofsayt çizgisinde, direkt vuruşta çizginin gerisinde) */
    const spots=T.map(([u,y])=>[u,s==0?y:PH-y]).sort(()=>Math.random()-.5),mk=[];
    rest.forEach((i,k)=>{const sp=spots[k%spots.length];let u=sp[0]+J(.8),y=sp[1]+J(1.2);if(ty!='corner')u=Math.min(u,line-.6-Math.random()*1.2);
      if(ty=='fkc')y=clamp(34+(y-34)*1.25,14,54);place(s,i,u,y);mk.push(i)});
    if(sc!=null){const u=ty=='corner'?lvR(94,97.5):line-.6-Math.random()*1.2;place(s,sc,u,34+J(5));mk.unshift(sc)}
    /* savunma: önce adam adama (kale tarafı, 1 m), sonra alan: ön direk, altıpas ortası, ceza sahası çizgisi */
    const Z=[[100.5,31],[99,36],[88.5,34]],man=D.slice(0,Math.min(D.length,mk.length)),zon=D.slice(man.length);
    man.forEach((i,k)=>{const q=P[s][mk[k]];const u=lvU(s,q.x),y=q.y;place(o,i,ty=='corner'?u+1:Math.min(u+1,line+.6),y+(34-y)*.06+J(.4));P[o][i].mk=mk[k]});
    zon.forEach((i,k)=>{const z=Z[k%Z.length];place(o,i,ty=='fkc'?Math.min(z[0],line+1):z[0],(s==0?z[1]:PH-z[1])+J(1))})}
  place(s,tk,bu-(ty=='pen'?1.8:1.4),by+(ty=='corner'?(by<34?-.4:.4):.6));if(ty=='fkc'){h.spot=lvZone(s,3,1)}
  b.own=null;b.fl=null;b.hop=null;b.set=1;b.x=lvU(s,bu);b.y=by;b.z=0;LV.poss=s;
  h.ty=ty;h.ph='setp';h.hold=1;h.until=LV.tm+(ty=='pen'?2.2:1.8);
}
function lvSetGo(du){/* top oynandı: hücumcular boşluğa ve topun düşeceği yere koşar, adam tutanlar peşinden gider, diğerleri bölgesinde */
  const h=LV.hl;if(!h||!h.ty)return;const s=h.H.s,o=1-s,P=LV.pl,until=LV.tm+du+.8,sp=h.spot;h.hold=0;
  [s,o].forEach(t=>P[t].forEach((q,i)=>{if(i==0||!lvAlive(t,i)||LV.force[t+':'+i])return;const u=lvU(s,q.x);
    if(t==s&&u>84&&sp){const a=Math.random()*6.283,r=lvR(1.5,6);LV.force[t+':'+i]={x:sp.x+Math.cos(a)*r,y:clamp(sp.y+Math.sin(a)*r,15,53),r:.92,until}}
    else if(t==o&&q.mk!=null&&lvAlive(s,q.mk)){LV.force[t+':'+i]={fol:{s,i:q.mk},ox:s==0?.9:-.9,oy:0,r:.95,until}}
    else if(t==o&&u>84&&sp){LV.force[t+':'+i]={x:q.x+(sp.x-q.x)*.35,y:q.y+(sp.y-q.y)*.35,r:.85,until}}
    else LV.force[t+':'+i]={x:q.x,y:q.y,r:.6,until}}));
  P.forEach(T=>T.forEach(q=>{q.mk=null}))}
function lvCross(){const h=LV.hl,s=h.H.s,pl=lvPlan(LV.ball,s,h.si,h.spot.x+lvR(-1,1),h.spot.y+lvR(-1,1),20,15),du=lvKickBall(pl.x,pl.y,pl.v,5,{s,i:h.si},{hd:1});
  LV.force[s+':'+h.si]={x:pl.x,y:pl.y,r:1,until:LV.tm+du+.3};if(h.hold)lvSetGo(du);h.ph='cross'}
function lvShoot(){
  const h=LV.hl,H=h.H,s=H.s,o=1-s,b=LV.ball,gx=s==0?PW:0,dir=s==0?1:-1,gk=LV.pl[o][0],hd=h.head&&!H.pen;
  const v=H.pen?22:hd?15:H.k==2?26:24,far=gk.y<34?1:-1;let ex,ey,z=.5;
  if(H.out=='goal'||H.out=='nogoal'){ey=34+far*lvR(1.5,3.1);ex=gx+dir*1.4}
  else if(H.out=='save'){ex=gk.x;ey=clamp(gk.y+lvR(-1.4,1.4),30.6,37.4)}
  else if(H.out=='post'){ey=34+(Math.random()<.5?-3.66:3.66);ex=gx}
  else if(H.out=='block'){const d=Math.hypot(gx-b.x,34-b.y)||1,ux=(gx-b.x)/d,uy=(34-b.y)/d;let bq=-1,bv=1e9,bp=null;
    LV.pl[o].forEach((r,i)=>{if(i==0||!lvAlive(o,i))return;const t=clamp((r.x-b.x)*ux+(r.y-b.y)*uy,1.5,Math.min(12,d-2)),px=b.x+ux*t,py=b.y+uy*t,dd=Math.hypot(r.x-px,r.y-py)+t*.15;if(dd<bv){bv=dd;bq=i;bp=[px,py]}});
    if(bq<0){ex=gx;ey=34+lvR(5,8)}else{const r=LV.pl[o][bq];
      if(Math.hypot(r.x-bp[0],r.y-bp[1])>2&&LV.tm-(h.bw??(h.bw=LV.tm))<1.4){LV.force[o+':'+bq]={x:bp[0],y:bp[1],r:1,until:LV.tm+.4};LV.nx=LV.tm+.15;return}
      ex=r.x;ey=r.y}}
  else{ey=34+(Math.random()<.5?-1:1)*lvR(4.6,7.5);ex=gx+dir*3;if(Math.random()<.35){ey=34+lvR(-3,3);z=3.2}}
  const ty=H.out=='save'?ey:H.out=='goal'?34+(ey-34)*.4:clamp(ey,30.5,37.5);
  LV.force[o+':0']=H.out=='save'?{x:ex,y:ey,v:7,until:LV.tm+2.5}:{x:gx-dir*1.1,y:ty,v:6,until:LV.tm+2.5};
  const du=lvKickBall(ex,ey,v,z,null,{shot:1});if(h.hold&&h.ty){h.spot={x:lvU(s,lvR(93,97)),y:34+lvR(-6,6)};lvSetGo(du)}h.ph='shot';
}
/* dönen topa vuruş: aynı pozisyonun devamı, sonucu motorun takip şutu */
function lvReb(){const h=LV.hl,R=h.H.reb;if(!R){lvEndHL();return}const s=h.H.s;h.H={...h.H,out:R.out,sh:R.sh,t:R.t,pst:null,reb:null,kd:'box',k:0,pen:0};h.si=M.lu[s].indexOf(R.sh);if(h.H.t)lvCap(h.H.t);lvShoot()}
function lvShotEnd(){
  const h=LV.hl,H=h.H,s=H.s,o=1-s,b=LV.ball,dir=s==0?1:-1;h.hold=0;
  if(H.t)lvCap(H.t);
  if(H.out=='goal'){LV.shown[s]=Math.min(M.g[s],LV.shown[s]+1);lvScore(s);b.net=1;b.z=0;h.ph='cele';h.until=LV.tm+3.4;
    const fx=lvU(s,99),fy=b.y<34?5:63;LV.force[s+':'+h.si]={x:fx,y:fy,r:.95,until:h.until};
    LV.pl[s].forEach((q,i)=>{if(i>0&&i!=h.si&&lvAlive(s,i))LV.force[s+':'+i]={fol:{s,i:h.si},ox:lvR(-2.5,2.5),oy:lvR(-2.5,2.5),r:.85,until:h.until}});return}
  if(H.out=='nogoal'){b.net=1;b.z=0;LV.flag={a:s,until:LV.tm+3};h.ph='after';h.ng=1;h.until=LV.tm+2.6;return}
  if(H.out=='save'){const g=LV.pl[o][0];h.ph='after';h.until=LV.tm+1.6;
    /* kaleci kurtardı: tuttu / kornere çeldi / ceza sahasına sekti (takip şutu ya da savunma uzaklaştırır) */
    if(H.pst=='reb'&&H.reb){const si=M.lu[s].indexOf(H.reb.sh),sp={x:lvU(s,lvR(93,98)),y:34+lvR(-7,7)};if(si>=0){LV.force[s+':'+si]={x:sp.x,y:sp.y,r:1,until:LV.tm+2};h.ph='reb';lvKickBall(sp.x,sp.y,10,.5,{s,i:si},{reb:1});return}}
    if(H.pst=='clr'){b.vx=-dir*lvR(3,6);b.vy=lvR(-5,5);const d=lvNear(o,b.x-dir*4,b.y,false);if(d>=0)LV.force[o+':'+d]={x:b.x-dir*4,y:b.y,r:1,until:LV.tm+1.4};h.until=LV.tm+1.9;return}
    if(H.pst=='corner'){b.vx=dir*lvR(1,3);b.vy=(b.y<34?-1:1)*lvR(8,12);b.out=0;h.par=1;return}
    if(H.pst=='catch'||H.pen||!H.pst){lvGain(o,0);LV.nx=LV.tm+9;return}
    b.vx=-dir*lvR(1,3);b.vy=(b.y<34?-1:1)*lvR(7,11);b.out=0;h.par=1;return}
  if(H.out=='miss'){b.out=1;b.z=0;h.ph='after';h.until=LV.tm+1.3;return}
  if(H.out=='post'){/* direkten dönen top: takip eden oyuncuya, savunmaya ya da oyun dışına */
    if(H.pst=='reb'&&H.reb){const si=M.lu[s].indexOf(H.reb.sh),sp={x:lvU(s,lvR(95,99)),y:34+lvR(-5,5)};
      if(si>=0){LV.force[s+':'+si]={x:sp.x,y:sp.y,r:1,until:LV.tm+2};h.ph='reb';lvKickBall(sp.x,sp.y,11,.6,{s,i:si},{reb:1});return}}
    if(H.pst=='clr'){const d=lvNear(o,b.x,b.y,false);b.vx=-dir*lvR(3,5);b.vy=lvR(-4,4);if(d>=0)LV.force[o+':'+d]={x:b.x-dir*3,y:b.y,r:1,until:LV.tm+1.4};h.ph='after';h.until=LV.tm+1.8;return}
    b.vx=dir*lvR(2,4);b.vy=(b.y<34?-1:1)*lvR(4,7);h.ph='after';h.until=LV.tm+1.4;return}
  b.vx=-dir*lvR(4,8);b.vy=lvR(-6,6);h.ph='after';h.until=LV.tm+1.6;
}
function lvEndHL(){LV.hl=null;LV.force={};LV.flag=null;if(!LV.q.length)lvApply()}
function lvHL(){
  const h=LV.hl,s=h.H.s,o=1-s,b=LV.ball,tm=LV.tm;
  if(tm-h.t0>24&&h.ph!='cele'){lvEndHL();return}
  if(h.ph=='prev'){/* rakibin atağı (motor zinciri), ardından top kaybı */
    if(b.fl||!b.own)return;if(b.own.s==s){h.ph='build';h.t0=tm;return}
    const ci=b.own.i,c=LV.pl[o][ci];
    if(h.pdto){if(lvD(c,h.pdto)<2||tm>h.pdtu){h.pdto=null;LV.nx=tm+.15}else return}
    if(tm<LV.nx)return;const st=h.pv[h.pk];
    if(!st){h.ph='win';h.icp=0;h.t0=tm;return}
    h.pk++;const z=st.tu!=null?{x:lvU(o,st.tu),y:o==0?st.tv:PH-st.tv}:lvZone(o,st.b,st.l);
    {const nx=h.pv[h.pk];if(nx&&nx.g)lvSnap(o,nx.g,false,3)}
    if(st.t=='drib'||st.r==null||st.r===ci||!lvAlive(o,st.r)){h.pdto=z;h.pdtu=tm+2.5;return}
    lvPassTo(o,ci,st.r,z.x,z.y,st.t=='long'?22:null);return}
  if(h.ph=='win'){/* rakipte olan top: pas araya girilerek ya da serbest top kapılarak alınır */
    if(b.fl)return;if(b.own&&b.own.s==s){h.ph='build';return}
    if(b.own&&b.own.s==o&&!h.icp){h.icp=1;const j=lvChoose(o,b.own.i,.1,false);if(j>=0){lvPass(o,b.own.i,j,true);return}}
    if(b.set||b.out||b.net){b.set=b.out=b.net=0}
    const w=lvNear(s,b.x,b.y,false);if(w<0){lvEndHL();return}const q=LV.pl[s][w];LV.force[s+':'+w]={x:b.x,y:b.y,r:1,until:tm+.3};
    if(lvD(q,b)<1.2){lvGain(s,w);h.ph='build'}else if(tm-h.t0>6)lvEndHL();return}
  if(h.ph=='build'&&h.sc){/* motor zincirinin adımları: pas, ara pas, top sürme, orta */
    if(b.fl||!b.own)return;if(b.own.s!=s){h.ph='win';h.icp=0;return}
    const ci=b.own.i,c=LV.pl[s][ci];
    if(h.hr!=null&&h.hr!==ci&&lvAlive(s,h.hr)&&!LV.ball.fl){const lu=lvU(s,h.hs.x),cu=h.sc[h.sc.length-1].t=='cross'?lu:Math.min(lu,LV.ln[s]-.5);LV.force[s+':'+h.hr]={x:lvU(s,cu),y:h.hs.y,r:.85,until:tm+.3}}
    if(h.dto){if(lvD(c,h.dto)<2||tm>h.dtu){h.dto=null;LV.nx=tm+.15}else return}
    if(tm<LV.nx)return;const st=h.sc[h.k];
    if(!st){if(h.penAfter==1){/* faul: düdük, kısa bekleme, sonra penaltı dizilişi */h.penAfter=2;b.vx=b.vy=0;LV.force={};lvCap('Faul! Hakem penaltı noktasını gösteriyor');LV.nx=tm+1.8;return}
      if(h.penAfter==2){h.penAfter=0;lvSet(h,'pen');return}
      if(h.off){LV.flag={a:s,until:tm+2.6};b.set=1;h.ph='offend';h.until=tm+1.8;if(h.H.t)lvCap(h.H.t);return}
      if(!h.cr){h.cr=1;const sp=lvShotSpot(h.H,c);if(sp&&lvD(c,sp)>2.5){h.dto=sp;h.dsp=sp.f?.8:.72;h.dtu=tm+Math.min(3.5,lvD(c,sp)/(lvP(s,ci).vmax*h.dsp)+.4);
        if(sp.f)LV.force[o+':0']={x:lvU(s,lvR(97.5,99.5)),y:34+(sp.y-34)*.5,v:5.5,until:h.dtu+1.5};return}}
      lvShoot();return}
    h.k++;const last=h.k>=h.sc.length,z=st.tu!=null?{x:lvU(s,st.tu),y:s==0?st.tv:PH-st.tv}:lvZone(s,st.b,st.l);
    {const nx=h.sc[h.k];lvSnap(s,nx?nx.g:h.H.g,false,3)}/* sonraki karar anındaki konumlara */
    if(st.t=='drib'||st.r==null||st.r===ci||!lvAlive(s,st.r)){h.dto=z;h.dtu=tm+2.5;return}
    if(st.t=='cross'&&last){const k=h.si;h.si=st.r;h.spot=h.hs||lvZone(s,3,1);lvCross();h.si=k;return}
    if(st.t=='cross'){const nx=h.sc[h.k];const to=nx&&nx.a!=null&&lvAlive(s,nx.a)?nx.a:st.r,z2=lvZone(s,2,1);lvPassTo(s,ci,to,z2.x,z2.y,18);return}
    const zt=last&&h.hs&&st.r===h.hr?{x:lvU(s,Math.min(lvU(s,h.hs.x),LV.ln[s]-.3)),y:h.hs.y}:z;
    lvPassTo(s,ci,st.r,zt.x,zt.y,st.t=='long'?22:null,last&&h.off?{off:1}:null);return}
  if(h.ph=='build'){
    if(b.fl||!b.own)return;if(b.own.s!=s){h.ph='win';h.icp=0;return}
    const ci=b.own.i,c=LV.pl[s][ci],u=lvU(s,c.x),late=tm-h.t0>13,ln=LV.ln[s],P=lvP(s,h.si);
    /* bitirici koşu: pas atılana kadar ofsayta düşmeden bekler (ofsayt pozisyonunda ise çizginin ötesine sarkar) */
    if(ci!=h.si){const su=lvU(s,h.spot.x),lim=h.off?su:Math.min(su,ln-.4);LV.force[s+':'+h.si]={x:lvU(s,lim),y:h.spot.y,r:h.go?1:.8,until:tm+.3}}
    if(tm<LV.nx)return;
    if(ci==h.si&&h.off){const j=lvChoose(s,ci,.3,true);if(j>=0)lvPass(s,ci,j,false);else{LV.flag={a:s,until:tm+2.6};b.set=1;h.ph='offend';h.until=tm+1.8;if(h.H.t)lvCap(h.H.t)}return}
    if(ci==h.si){if(lvD(c,h.spot)<4||u>=lvU(s,h.spot.x)-2||tm-h.gt>1.6||late)lvShoot();
      else if(lvD(c,h.spot)>9&&!late){h.n--;const j=lvChoose(s,ci,.5,true);if(j>=0&&j!=h.si)lvPass(s,ci,j,false);else lvShoot()}else LV.nx=tm+.2;return}
    if(h.head&&h.ci!=null&&lvAlive(s,h.ci)){
      if(ci==h.ci){if(lvD(c,h.cs)<3||tm-h.gt>2||late)lvCross();else LV.nx=tm+.15;return}
      if(h.n<=0||u>=lvU(s,h.cs.x)-30||late){lvPass(s,ci,h.ci,false);return}
    }else if(h.n<=0||u>=lvU(s,h.spot.x)-26||late){
      if(h.ai>=0&&!h.ua&&ci!=h.ai&&lvAlive(s,h.ai)){h.ua=1;lvPass(s,ci,h.ai,false);return}
      const q=LV.pl[s][h.si],qu=lvU(s,q.x);
      if(!h.off&&qu>ln+.1&&!late){LV.nx=tm+.2;return}/* forvet ofsayttan dönsün */
      if(h.off&&qu<=ln+.5&&!late){h.go=1;LV.force[s+':'+h.si]={x:lvU(s,ln+lvR(2,4)),y:h.spot.y,r:1,until:tm+.6};LV.nx=tm+.25;return}
      h.go=1;lvPassTo(s,ci,h.si,h.spot.x,h.spot.y,Math.max(14,lvD(c,h.spot)/1.1),h.off?{off:1}:null);if(!h.off&&LV.ball.fl)h.spot={x:LV.ball.fl.bx,y:LV.ball.fl.by};return}
    h.n--;let j=lvChoose(s,ci,.5,true);if(j<0)j=h.si;lvPass(s,ci,j,false);return}
  if(h.ph=='setp'){if(tm>=h.until){if(h.ty=='corner'||h.ty=='fkc')lvCross();else{h.ph='runup';h.until=tm}}return}
  if(h.ph=='runup'){const q=LV.pl[s][h.si];LV.force[s+':'+h.si]={x:b.x-(s==0?.5:-.5),y:b.y,v:4,until:tm+.3};if(lvD(q,b)<1.1||tm>h.until+2.5)lvShoot();return}
  if(h.ph=='offend'&&tm>=h.until){lvEndHL();return}
  if(h.ph=='after'&&tm>=h.until){lvEndHL();return}
  if(h.ph=='cele'&&tm>=h.until)lvEndHL()
}
/* ---- hareket ---- */
function lvSteer(q,tx,ty,sp,dt,acc){const dx=tx-q.x,dy=ty-q.y,d=Math.hypot(dx,dy);let vx=0,vy=0;if(d>.05&&sp>0){const v=Math.min(sp,d*1.8);vx=dx/d*v;vy=dy/d*v}
  const ax=vx-q.vx,ay=vy-q.vy,a=Math.hypot(ax,ay),m=(acc||5)*dt;if(a>m){q.vx+=ax/a*m;q.vy+=ay/a*m}else{q.vx=vx;q.vy=vy}
  q.x=clamp(q.x+q.vx*dt,-2,PW+2);q.y=clamp(q.y+q.vy*dt,-2,PH+2)}
/* yuvarlanan topa ulaşma süresi: topun t saniye sonraki yeri ile oyuncunun koşabileceği mesafe */
function lvTT(s,i){const q=LV.pl[s][i],b=LV.ball,vm=lvP(s,i).vmax,k=b.hop?.4:1.3;for(let t=0;t<=3;t+=.1){const f=(1-Math.exp(-k*t))/k,px=b.x+b.vx*f,py=b.y+b.vy*f;if(Math.hypot(px-q.x,py-q.y)<=vm*Math.max(0,t-.15)+1)return t}return 9}
function lvChaser(s){let bi=-1,bt=99;LV.pl[s].forEach((q,i)=>{if(!lvAlive(s,i))return;if(i==0&&lvD(q,LV.ball)>14)return;const t=lvTT(s,i);if(t<bt){bt=t;bi=i}});return[bi,bt]}
function lvMove(dt){
  const b=LV.ball,h=LV.hl,loose=!b.own&&!b.fl&&!b.out&&!b.set&&!b.net;
  LV.ln=[lvLine(0),lvLine(1)];
  [0,1].forEach(s=>{const inP=LV.poss==s,base=lvBase(s),gx=s==0?0:PW,I=lvI(s);let pr=-1,cv=-1;
    if(inP&&I.ta){let md=9;base.forEach(p=>{if(p.sl=='O'&&p.id!=null&&p.d<md){md=p.d;LV.anc=p.i}})}
    if(!inP&&!(h&&h.hold)&&!b.net){const L=[];LV.pl[s].forEach((q,i)=>{if(i>0&&lvAlive(s,i))L.push([lvD(q,b),i])});L.sort((a,c)=>a[0]-c[0]);pr=L[0]?L[0][1]:-1;cv=L[1]?L[1][1]:-1}
    let ch=-1,chv=.95;if(loose){if(b.tg&&LV.tm<b.tg.until){/* pas hedefini kaçırdı: topa en önce ulaşacak oyuncu hareketlenir; rakip de baskıya gelir */
        const[ci,ct]=lvChaser(s);ch=ci;if(b.tg.s==s&&lvAlive(s,b.tg.i)&&!(ct<lvTT(s,b.tg.i)-.35))ch=b.tg.i;if(b.tg.s!=s)chv=.8}else ch=lvNear(s,b.x,b.y,true)}
    base.forEach(p=>{const q=LV.pl[s][p.i];if(p.id==null){q.off=1;return}q.off=0;
      const P=lvP(s,p.i),vm=P.vmax,f=LV.force[s+':'+p.i],car=b.own&&b.own.s==s&&b.own.i==p.i;let tx,ty,sp;
      if(car&&!b.set){const d=lvDrib(s,p.i);tx=d.x;ty=d.y;sp=Math.min(d.sp,vm)}
      else if(f&&LV.tm<f.until){if(f.fol){const r=LV.pl[f.fol.s][f.fol.i];tx=r.x+f.ox;ty=r.y+f.oy}else{tx=f.x;ty=f.y}sp=f.v||vm*(f.r||.9)}
      else if(h&&h.hold){if(q.hx!=null){const t=LV.tm,k=p.i+s*11;tx=q.hx+.6*Math.sin(t*1.3+k*1.7);ty=q.hy+.6*Math.cos(t*1.1+k*2.3);sp=1.1}else{tx=q.x;ty=q.y;sp=0}}
      else if(p.i==ch){const t=Math.min(1.2,lvTT(s,p.i)),k=b.hop?.4:1.3,f=(1-Math.exp(-k*t))/k;tx=b.x+b.vx*f;ty=b.y+b.vy*f;sp=vm*chv}
      else if(p.i==pr||p.i==cv){const d=Math.hypot(gx-b.x,34-b.y)||1,k=p.i==pr?1.4:I.pr?4:9;tx=b.x+(gx-b.x)/d*k;ty=b.y+(34-b.y)/d*k;
        sp=p.i==pr?vm*Math.min(1,(.68+P.cal*.012)*(I.pr?1.12:1))*(h?.7:1):vm*(I.pr?.8:.6)}
      else{const t=lvShape(s,p,inP);tx=t[0];ty=t[1];const d=Math.hypot(tx-q.x,ty-q.y);sp=d<1.2?0:Math.min(vm*(.5+P.cal*.015),1.2+d*.35)}
      lvSteer(q,tx,ty,sp,dt,P.acc)})});
  const A=[];[0,1].forEach(s=>LV.pl[s].forEach(q=>{if(!q.off)A.push(q)}));
  for(let i=0;i<A.length;i++)for(let j=i+1;j<A.length;j++){const a=A[i],c=A[j],dx=c.x-a.x,dy=c.y-a.y,d=Math.hypot(dx,dy);if(d>0&&d<1.5){const k=(1.5-d)/d*.25;a.x-=dx*k;a.y-=dy*k;c.x+=dx*k;c.y+=dy*k}}
  const r=LV.ref;lvSteer(r,clamp(b.x+(b.x<52.5?10:-10),6,99),clamp(b.y+(b.y<34?13:-13),5,63),Math.min(6,Math.hypot(r.x-b.x,r.y-b.y)*.3),dt,5);
  /* yan hakemler ofsayt çizgisini takip eder: üstteki sağ yarıyı (ev sahibi hücumu), alttaki sol yarıyı */
  lvSteer(LV.ar[0],clamp(lvU(0,LV.ln[0]),52.5,PW-1),-1.6,7,dt,6);lvSteer(LV.ar[1],clamp(lvU(1,LV.ln[1]),1,52.5),PH+1.6,7,dt,6);
}
function lvBall(dt){const b=LV.ball;
  if(b.own){if(!lvAlive(b.own.s,b.own.i)){b.own=null;return}const q=LV.pl[b.own.s][b.own.i],v=Math.hypot(q.vx,q.vy),dr=b.own.s==0?.7:-.7;
    const tx=q.x+(v>.3?q.vx/v*.7:dr),ty=q.y+(v>.3?q.vy/v*.7:0),k=Math.min(1,dt*14);b.x+=(tx-b.x)*k;b.y+=(ty-b.y)*k;b.z=0;return}
  if(b.fl){const fl=b.fl,f=(LV.tm-fl.t0)/fl.dur;if(f<1){const a=fl.h>=1.5?.12:.45,e=f*(1+a)-a*f*f;b.x=fl.ax+(fl.bx-fl.ax)*e;b.y=fl.ay+(fl.by-fl.ay)*e;b.z=4*fl.h*f*(1-f);return}
    b.fl=null;b.x=fl.bx;b.y=fl.by;b.z=0;
    if(fl.shot){lvShotEnd();return}
    if(fl.off&&LV.hl){/* ofsayt: top ofsayttaki oyuncuya ulaşınca bayrak kalkar, hakem düdük çalar */
      const h=LV.hl;LV.flag={a:h.H.s,until:LV.tm+2.6};b.set=1;h.ph='offend';h.until=LV.tm+1.8;if(h.H.t)lvCap(h.H.t);return}
    if(fl.to){const q=LV.pl[fl.to.s][fl.to.i];if(lvAlive(fl.to.s,fl.to.i)&&lvD(q,b)<1.6){lvGain(fl.to.s,fl.to.i);if(fl.reb&&LV.hl)lvReb();else if(fl.hd&&LV.hl)lvShoot();return}
      if(!fl.hd&&!fl.reb){/* top hedefin değil, yakındaki takım arkadaşının önüne düştü: o alır */let mi=-1,md=1.4;LV.pl[fl.to.s].forEach((r,i)=>{if(lvAlive(fl.to.s,i)&&i>0){const d=lvD(r,b);if(d<md){md=d;mi=i}}});if(mi>=0){lvGain(fl.to.s,mi);return}}
      const lo=fl.h>=1.5&&!fl.hd,kv=fl.hd?.25:lo?.62:.55;b.vx=(fl.bx-fl.ax)/fl.dur*kv;b.vy=(fl.by-fl.ay)/fl.dur*kv;if(lo)b.hop={t0:LV.tm,dur:Math.min(.8,.3+fl.h*.06),h:fl.h*.2};if(lvAlive(fl.to.s,fl.to.i))b.tg={...fl.to,hd:fl.hd,reb:fl.reb,until:LV.tm+3}}
    return}
  if(b.out||b.set||b.net)return;
  if(b.hop){const f=(LV.tm-b.hop.t0)/b.hop.dur;if(f<1)b.z=4*b.hop.h*f*(1-f);else{b.hop=null;b.z=0}}
  b.x+=b.vx*dt;b.y+=b.vy*dt;const k=Math.exp(-(b.hop?.4:1.3)*dt);b.vx*=k;b.vy*=k;if(b.x<.5||b.x>PW-.5)b.vx*=-.5;if(b.y<.5||b.y>PH-.5)b.vy*=-.5;b.x=clamp(b.x,.5,PW-.5);b.y=clamp(b.y,.5,PH-.5);
  if(b.z>1.4)return;
  if(b.tg&&LV.tm<b.tg.until){const g=b.tg;let gi=-1,gd=1.1;LV.pl[g.s].forEach((q,i)=>{if(!lvAlive(g.s,i))return;const d=lvD(q,b)-(i==g.i?.2:0);if(d<gd){gd=d;gi=i}});
    if(gi>=0){lvGain(g.s,gi);if(gi==g.i){if(g.reb&&LV.hl)lvReb();else if(g.hd&&LV.hl)lvShoot()}}return}
  let bs=-1,bi=-1,bd=1.1;[0,1].forEach(s=>LV.pl[s].forEach((q,i)=>{if(!lvAlive(s,i))return;const d=lvD(q,b);if(d<bd){bd=d;bs=s;bi=i}}));
  if(bs>=0&&LV.hl&&(LV.hl.ph=='build'||LV.hl.ph=='win'))lvGain(bs,bi);
}
/* ---- skor/anlatım senkronu ---- */
function lvCapSty(s){if(s==null||!M||M.t[s]==null)return'';const T=G.T[M.t[s]];return `background:${T.c1};color:${T.c2}`}
function lvCap(t,s){LV.cap=t;LV.capS=s!==undefined?s:LV.hl?LV.hl.H.s:null;const c=document.getElementById('lvcap');if(c){c.textContent=t;c.style.cssText=lvCapSty(LV.capS)}}
function lvScore(fl){[0,1].forEach(k=>{const x=document.getElementById('sc'+k);if(x){x.textContent=LV.shown[k];x.classList.toggle('flash',fl===k)}})}
function lvApply(){const p=LV.pend;if(!p)return;lvCap(p.cap,p.s);LV.shown=[...p.g];lvScore(-1);LV.pend=null}
function lvMinute(){/* updMatch'ten her dakika */
  LV.pend={cap:M.ev[0]?M.ev[0].m+"' "+M.ev[0].t:'',s:M.ev[0]?M.ev[0].s??null:null,g:[...M.g]};
  const hs=(M.hls||[]).filter(h=>h.m==M.min&&h.out!='quiet');
  if(hs.length){LV.q.push(...hs);LV.shown=[0,1].map(s=>M.g[s]-LV.q.filter(h=>h.s==s&&h.out=='goal').length);lvScore(-1)}
  else if(!LV.hl&&!LV.q.length)lvApply();
}
/* ---- şematik özet: motorun pozisyon zinciri; oyuncular motorun kaydettiği yerler arasında kayar, her adım yazıyla anlatılır ---- */
let lvMode='sch';try{lvMode=localStorage.getItem('mm-lvmode')||'sch'}catch(e){}
const SCH={dt:2.1,lead:1.2,draw:.55};
function schPos(t,e){if(e&&e.g)return{x:lvU(t,e.g.bu),y:t==0?e.g.by:PH-e.g.by};return lvZone(t,e?e.b:1,e?e.l:1)}
function schTo(t,e,nx){if(e.tu!=null)return{x:lvU(t,e.tu),y:t==0?e.tv:PH-e.tv};if(nx)return schPos(t,nx);return lvZone(t,Math.min(3,e.b+1),e.l)}
function schNm(t,i){const id=i!=null&&i>=0?M.lu[t][i]:null;return id!=null&&G.P[id]?sn(G.P[id].n):'Oyuncu'}
function schSnap(t,g){if(!g)return null;const r=[{},{}],tA=(u,y)=>({x:lvU(t,u),y:t==0?y:PH-y});for(const[i,u,y]of g.A||[])r[t][i]=tA(u,y);for(const[i,u,y]of g.D||[])r[1-t][i]=tA(u,y);return r}
function schStart(H){
  const s=H.s,o=1-s,st=[],PT=['prog','short','back','long','thru','drib','cross'],tn=t=>G.T[M.t[t]].n;
  let ch=(H.ch||[]).filter((x,i,a)=>!(i<a.length-1&&(x.t=='corner'||x.t=='fk')));if(H.pen)ch=ch.filter(x=>x.t!='pen');
  const mx=H.out=='goal'||H.pen?8:6,cut=ch.length>mx;if(cut)ch=ch.slice(-mx);
  if(!cut&&ch[0]&&ch[0].t=='win'&&H.pv){const pv=H.pv.filter(x=>PT.includes(x.t)).slice(-3);pv.forEach((e,k)=>{const n=schNm(o,e.a),rn=e.r!=null&&e.r!==e.a?schNm(o,e.r):'';
    st.push({t:o,ty:'opp',a:schPos(o,e),b:schTo(o,e,pv[k+1]),n,rn,ai:e.a,ri:e.r,g:schSnap(o,e.g),txt:`${tn(o)} atakta: ${rn?n+' → '+rn:n+' topu sürüyor'}`})})}
  ch.forEach((e,k)=>{const nx=ch[k+1],n=schNm(s,e.a);
    if(e.t=='win'){const p=nx?schPos(s,nx):schPos(s,e);st.push({t:s,ty:'win',a:p,b:p,n,ai:e.a,g:nx?schSnap(s,nx.g):null,txt:`${n} araya girip topu kaptı`});return}
    if(e.t=='rec'){const p=schPos(s,e);st.push({t:s,ty:'rec',a:p,b:p,n,ai:e.a,lab:e.w=='blk'?'Şut engellendi':e.w=='fl'?'Faul':'Orta uzaklaştırıldı',txt:e.w=='blk'?`Şut engellendi, dönen topu ${n} aldı`:e.w=='fl'?`Faul! Serbest vuruşu ${n} kullanıyor`:`Orta uzaklaştırıldı, topu yine ${n} aldı`});return}
    if(e.t=='corner'||e.t=='fk'){const p=e.t=='corner'?{x:lvU(s,104.5),y:e.l==0?.5:67.5}:schPos(s,e);st.push({t:s,ty:'set',a:p,b:p,n,ai:e.a,g:schSnap(s,e.g),lab:e.t=='corner'?'Korner':'Serbest vuruş',txt:e.t=='corner'?`Korner: ${n} kullanıyor`:`Serbest vuruş: ${n} topun başında`});return}
    if(!PT.includes(e.t))return;const rn=e.r!=null&&e.r!==e.a?schNm(s,e.r):'';
    const txt=e.t=='drib'?`${n} topu sürüyor`:e.t=='cross'?`Orta: ${n} → ${rn||'ceza sahası'}`:e.t=='thru'?`Ara pası: ${n} → ${rn}`:e.t=='long'?`Uzun top: ${n} → ${rn}`:e.t=='back'?`Geri pas: ${n} → ${rn}`:`Pas: ${n} → ${rn}`;
    st.push({t:s,ty:e.t=='drib'?'drib':e.t=='cross'?'cross':'pass',a:schPos(s,e),b:schTo(s,e,nx),n,rn,ai:e.a,ri:e.r,g:schSnap(s,e.g),txt})});
  const si=M.lu[s].indexOf(H.sh),last=st.length?st[st.length-1].b:lvZone(s,3,1);
  /* şut noktası: motorun kaydı yoksa şut türünden (ceza sahası, kafa, ara pası, ceza sahası dışı) — top sürekliliği aradaki ilerlemeyi gösterir */
  const kd=H.kd||'',kindSpot=()=>{const yy=v=>s==0?v:PH-v,ly=clamp(s==0?last.y:PH-last.y,20,48);
    if(/head/i.test(kd))return{x:lvU(s,lvR(94,99)),y:yy(34+lvR(-6,6))};if(kd=='thru')return{x:lvU(s,lvR(93,97)),y:yy(34+lvR(-5,5))};
    if(/edge/.test(kd))return{x:lvU(s,lvR(80,86)),y:yy(ly)};if(kd=='fk')return{x:lvU(s,lvR(76,84)),y:yy(34+lvR(-8,8))};return{x:lvU(s,lvR(91,97)),y:yy(clamp(ly,26,42))}};
  let sp=H.sp&&!H.pen?{x:lvU(s,H.sp[0]),y:s==0?H.sp[1]:PH-H.sp[1]}:H.pen?{x:lvU(s,94),y:34}:(()=>{const lu=s==0?last.x:PW-last.x,ld=Math.hypot(PW-lu,34-(s==0?last.y:PH-last.y));if(/edge|fk/.test(kd)?(ld>=16&&ld<=32):ld<=18)return last;return kindSpot()||last})();
  if(H.pen)st.push({t:s,ty:'foul',a:last,b:last,lab:'Faul! Penaltı',txt:'Faul! Hakem penaltı noktasını gösteriyor'});
  const RES={goal:'GOL!',save:'Kaleci kurtardı',miss:'Top dışarıda',post:'Top direkten döndü',block:'Savunma bloke etti',nogoal:'Gol ofsayttan iptal'};
  if(H.out=='off')st.push({t:s,ty:'off',a:last,b:last,lab:'Ofsayt',txt:'Yan hakem bayrağını kaldırdı: ofsayt'});
  else{const shot=(out,p,i)=>{const gx=lvU(s,PW),dy=out=='goal'?lvR(-2.6,2.6):out=='post'?(Math.random()<.5?-3.66:3.66):out=='miss'?(Math.random()<.5?-1:1)*lvR(5,8):out=='block'?0:lvR(-2,2);
      const b=out=='block'?{x:p.x+(gx-p.x)*.25,y:p.y+(34-p.y)*.25}:out=='save'?{x:lvU(s,104),y:34+dy*.6}:{x:gx,y:34+dy},n=schNm(s,i);
      return{t:s,ty:'shot',out,a:p,b,n,ai:i,txt:`${H.pen?'Penaltı':/head/i.test(H.kd||'')?'Kafa vuruşu':'Şut'}: ${n}`,res:RES[out]||''}};
    st.push(shot(H.out,sp,si));
    if(H.reb){const ri=M.lu[s].indexOf(H.reb.sh);st.push({...shot(H.reb.out,{x:lvU(s,lvR(95,99)),y:34+lvR(-6,6)},ri),reb:H.reb,txt:`Dönen top: ${schNm(s,ri)} vurdu`})}}
  /* top sürekliliği: her adım topun bir önceki adımda kaldığı yerden başlar; top kapma, faul ve ofsayt topun olduğu yerde gösterilir */
  {const out=[];let cur=null;for(const e of st){
    if(cur&&!e.reb&&e.ty!='set'){
      if(e.ty=='win'||e.ty=='rec'||e.ty=='foul'||e.ty=='off'){e.a={...cur};e.b={...cur}}
      else if(e.ty=='shot'){if(lvD(cur,e.a)<=3)e.a={...cur};else out.push({t:e.t,ty:'drib',a:{...cur},b:{...e.a},n:e.n,ai:e.ai,g:null,txt:`${e.n} topla ilerliyor`})}
      else e.a={...cur}}
    out.push(e);cur=e.ty=='shot'?null:{...e.b}}
  st.length=0;st.push(...out)}
  /* adım başına iki takımın yerleşimi: motorun kaydı yoksa bir öncekini kullan */
  let prev=null;st.forEach(e=>{if(e.g)prev=e.g;else e.g=prev});const first=st.find(e=>e.g);st.forEach(e=>{if(!e.g&&first)e.g=first.g});
  LV.hl={H,sch:1,st,t0:LV.tm+SCH.lead,k:-1,end:null,ph:'sch'};LV.force={};LV.flag=null;if(H.pre)lvCap(H.pre)}
function schHL(){const h=LV.hl,H=h.H,s=H.s,k=Math.floor((LV.tm-h.t0)/SCH.dt);
  if(k>h.k&&k<h.st.length&&LV.tm>=h.t0){h.k=k;const e=h.st[k];
    if(e.ty=='shot'){if(e.reb){if(e.reb.t)lvCap(e.reb.t)}else if(H.t)lvCap(H.t)}else if(e.ty=='off'&&H.t)lvCap(H.t)}
  const L=h.st[h.st.length-1];if(L&&L.ty=='shot'&&L.out=='goal'&&h.ph!='cele'&&LV.tm>=h.t0+(h.st.length-1+SCH.draw)*SCH.dt){LV.shown[s]=Math.min(M.g[s],LV.shown[s]+1);lvScore(s);h.ph='cele'}
  if(h.k>=h.st.length-1&&h.end==null)h.end=h.t0+h.st.length*SCH.dt+(L&&L.out=='goal'?2.4:1.4);
  if(h.end!=null&&LV.tm>=h.end)lvEndHL()}
/* p anındaki oyuncu yerleri: pas veren topun çıktığı yerde, pası alan okun ucunda, top süren topla birlikte; daha önce görünen oyuncu yeni yerine kayar, ilk kez görünen yavaşça belirir */
function schLayout(h,p){const L={},sp=v=>clamp(v,0,1);
  const put=(key,pos,j,f)=>{const o=L[key];if(!o){L[key]={x:pos.x,y:pos.y,al:j==null?1:sp(f)};return}const ff=j==null?1:sp(f);L[key]={x:o.x+(pos.x-o.x)*ff,y:o.y+(pos.y-o.y)*ff,al:Math.max(o.al,1)}};
  h.st.forEach((e,j)=>{if(j>p||e.ai==null||e.ai<0)return;const cur=j==Math.floor(p),f=cur?sp((p-j)/SCH.draw):1,fi=cur?sp((p-j)/.25):1;
    const ex=e.a.x+(e.b.x-e.a.x)*f,ey=e.a.y+(e.b.y-e.a.y)*f,ka=e.t+':'+e.ai;
    if(e.ty=='drib')put(ka,{x:ex,y:ey},cur?j:null,fi);else put(ka,e.a,cur?j:null,fi);
    if(e.ri!=null&&e.ri>=0&&e.ri!==e.ai)put(e.t+':'+e.ri,e.b,cur?j:null,f)});
  return L}
function schDraw(c,X,Y,now){const h=LV.hl;if(!h||!h.sch)return;const A=G.T[M.t[0]],B=G.T[M.t[1]],col=lvCols(A,B),gkc=['#ffd200','#e3141b'];
  const p=Math.max(-.01,(LV.tm-h.t0)/SCH.dt),k=Math.min(h.st.length-1,Math.max(0,Math.floor(p))),fr=clamp(p-k,0,1),ez=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2;
  const cur=h.st[k],nxt=h.st[k+1],ga=cur.g,gb=nxt&&nxt.g?nxt.g:ga,w=ez(clamp(fr/.9,0,1)),act=new Set();
  const pin={};if(p>=0){act.add(cur.t+':'+cur.ai);pin[cur.t+':'+cur.ai]=()=>cur.a;if(cur.ri!=null&&cur.ri!==cur.ai){act.add(cur.t+':'+cur.ri);const rk=cur.t+':'+cur.ri;pin[rk]=(q)=>{const f=clamp(fr/SCH.draw,0,1);return{x:q.x+(cur.b.x-q.x)*f,y:q.y+(cur.b.y-q.y)*f}}}}
  else if(cur){pin[cur.t+':'+cur.ai]=()=>cur.a}
  /* 1) sadece pozisyona karışan oyuncular: yerleri yalnızca topun yolundan çıkar (sürekli, ışınlanma yok) */
  const LY=schLayout(h,p);for(const[key,q]of Object.entries(LY)){const[t,i]=key.split(':').map(Number),x=X(q.x),y=Y(q.y),on=act.has(key),cc=i==0?[gkc[t],'#111']:col[t];
    c.globalAlpha=q.al*(on?1:.8);c.fillStyle=cc[0];c.beginPath();c.arc(x,y,on?12:10,0,7);c.fill();c.lineWidth=on?3:2.5;c.strokeStyle=on?'#ffe14d':cc[1];c.stroke();
    const n=schNm(t,i);c.font=(on?'600 16px':'500 14px')+' Barlow,sans-serif';const tw=c.measureText(n).width;c.fillStyle='rgba(0,0,0,.6)';c.fillRect(x-tw/2-6,y-37,tw+12,21);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(n,x,y-26);c.globalAlpha=1}
  /* 2) önceki adımların okları silik, şimdiki adım net */
  let ball=null;
  h.st.forEach((e,j)=>{if(j>p)return;const now_=j==k,f=now_?clamp(fr/SCH.draw,0,1):1,ex=e.a.x+(e.b.x-e.a.x)*f,ey=e.a.y+(e.b.y-e.a.y)*f;c.globalAlpha=now_?1:.3;
    const cc=e.ty=='shot'?'#ffe14d':e.ty=='opp'?'#e6e6e6':'#fff';
    if(['pass','cross','drib','opp','shot'].includes(e.ty)){c.strokeStyle=cc;c.lineWidth=e.ty=='shot'?5:3.5;c.setLineDash(e.ty=='opp'?[12,8]:e.ty=='drib'?[3,7]:[]);
      c.beginPath();c.moveTo(X(e.a.x),Y(e.a.y));if(e.ty=='cross'){c.quadraticCurveTo((X(e.a.x)+X(ex))/2,(Y(e.a.y)+Y(ey))/2-45*f,X(ex),Y(ey))}else c.lineTo(X(ex),Y(ey));c.stroke();c.setLineDash([]);
      if(f>=1&&e.ty!='drib'){const an=Math.atan2(Y(e.b.y)-Y(e.a.y),X(e.b.x)-X(e.a.x));c.fillStyle=cc;c.beginPath();c.moveTo(X(ex),Y(ey));c.lineTo(X(ex)-15*Math.cos(an-.45),Y(ey)-15*Math.sin(an-.45));c.lineTo(X(ex)-15*Math.cos(an+.45),Y(ey)-15*Math.sin(an+.45));c.fill()}}
    if(now_&&['win','rec','set','foul','off'].includes(e.ty)){const t=e.ty=='win'?'Top kapıldı':e.lab;c.font='bold 18px Barlow,sans-serif';const tw=c.measureText(t).width;c.fillStyle=e.ty=='foul'||e.ty=='off'?'rgba(180,20,20,.9)':'rgba(5,12,56,.85)';c.fillRect(X(e.a.x)-tw/2-8,Y(e.a.y)+18,tw+16,26);c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(t,X(e.a.x),Y(e.a.y)+31)}
    c.globalAlpha=1;if(j<=k)ball=j==k&&p>=0?{x:ex,y:ey}:ball||{x:e.b.x,y:e.b.y}});
  if(p<0&&cur)ball=cur.a;
  if(ball){c.fillStyle='#fff';c.beginPath();c.arc(X(ball.x),Y(ball.y),7,0,7);c.fill();c.strokeStyle='#222';c.lineWidth=1.5;c.stroke()}
  /* 3) adımın yazısı */
  const W=LV.cv.width;let t=p<0?'Pozisyon başlıyor':cur.txt;if(cur.ty=='shot'&&fr>=SCH.draw&&cur.res)t+=' — '+cur.res;
  const tag=p<0?'':`${k+1}/${h.st.length}`;c.font='600 24px Barlow,sans-serif';const tw=c.measureText(t).width;c.fillStyle='rgba(5,12,56,.85)';c.fillRect(W/2-tw/2-46,38,tw+92,40);
  c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.fillText(t,W/2,58);if(tag){c.font='600 15px Barlow,sans-serif';c.fillStyle='#ffe14d';c.fillText(tag,W/2-tw/2-24,59)}}
function lvFrame(now,me){
  if(!LV||LV!==me)return;if(!M||view!='match'){LV=null;return}
  if(!LV.cv.isConnected){const c=document.getElementById('lvc');if(!c){LV=null;return}LV.cv=c;LV.cx=c.getContext('2d')}
  const raw=Math.min(.05,(now-(LV.last||now))/1000);LV.last=now;
  const busy=LV.hl||LV.q.length,dt=(M.pause||M.done)&&!busy?0:raw*[1,1.3,2.2][speed];
  if(dt>0){LV.tm+=dt;if(lvMode=='sch'){if(!LV.hl&&LV.q.length&&LV.vis<.05)schStart(LV.q.shift());if(LV.hl&&LV.hl.sch)schHL();else if(LV.hl)lvEndHL()}else{if(!LV.hl&&LV.q.length&&LV.vis<.05)lvStartHL(LV.q.shift());if(LV.hl&&LV.hl.sch)lvEndHL();if(LV.hl)lvHL();if(LV.hl||LV.vis>0){lvMove(dt);lvBall(dt)}}}
  LV.vis=clamp(LV.vis+(LV.hl?1:-1)*raw*3.5,0,1);{const lo=!!LV.hl;if(LV.capLow!==lo){const c=document.getElementById('lvcap');if(c){c.classList.toggle('low',lo);LV.capLow=lo}}}
  lvDraw(now);requestAnimationFrame(t=>lvFrame(t,me))}
const lvRGB=h=>{h=(h||'#888').replace('#','');if(h.length==3)h=h.split('').map(x=>x+x).join('');const n=parseInt(h,16);return[n>>16&255,n>>8&255,n&255]},lvCD=(a,b)=>{const x=lvRGB(a),y=lvRGB(b);return Math.hypot(x[0]-y[0],x[1]-y[1],x[2]-y[2])};
function lvCols(A,B){/* deplasman forması ev sahibine benziyorsa ikinci renk ya da beyaz/lacivert */
  if(lvCD(A.c1,B.c1)>130)return[[A.c1,A.c2],[B.c1,B.c2]];
  if(lvCD(A.c1,B.c2)>130)return[[A.c1,A.c2],[B.c2,B.c1]];
  return[[A.c1,A.c2],lvCD(A.c1,'#f4f4f4')>130?['#f4f4f4','#1a237e']:['#1a237e','#f4f4f4']]}
function lvDraw(now){
  const c=LV.cx,W=LV.cv.width,H=LV.cv.height,mx=40,my=30,pw=W-2*mx,ph=H-2*my,sx=pw/PW,sy=ph/PH,X=x=>mx+x*sx,Y=y=>my+y*sy;
  for(let i=0;i<12;i++){c.fillStyle=i%2?'#2f8a35':'#349640';c.fillRect(mx+i*pw/12,my,pw/12+1,ph)}
  c.fillStyle='#2a7d30';c.fillRect(0,0,W,my);c.fillRect(0,H-my,W,my);c.fillRect(0,0,mx,H);c.fillRect(W-mx,0,mx,H);
  c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=2;c.strokeRect(mx,my,pw,ph);c.beginPath();c.moveTo(X(52.5),my);c.lineTo(X(52.5),H-my);c.stroke();
  c.beginPath();c.arc(X(52.5),Y(34),9.15*sx,0,7);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(X(52.5),Y(34),3,0,7);c.fill();
  [[0,1],[PW,-1]].forEach(([g,d])=>{const gx=X(g),r=(w,h)=>c.strokeRect(d>0?gx:gx-w*sx,Y(34)-h/2*sy,w*sx,h*sy);r(16.5,40.3);r(5.5,18.3);
    c.beginPath();c.arc(gx+d*11*sx,Y(34),9.15*sx,d>0?-.93:Math.PI-.93,d>0?.93:Math.PI+.93);c.stroke();c.fillStyle='#fff';c.beginPath();c.arc(gx+d*11*sx,Y(34),2.5,0,7);c.fill();
    c.fillStyle='rgba(255,255,255,.25)';c.fillRect(d>0?gx-2.2*sx:gx,Y(34)-3.66*sy,2.2*sx,7.32*sy);c.strokeRect(d>0?gx-2.2*sx:gx,Y(34)-3.66*sy,2.2*sx,7.32*sy)});
  const A=G.T[M.t[0]],B=G.T[M.t[1]],col=lvCols(A,B),gk=['#ffd200','#e3141b'],b=LV.ball;
  const off=(q,t,r)=>{c.fillStyle='#39d353';c.beginPath();c.arc(X(q.x),Y(q.y),r,0,7);c.fill();c.strokeStyle='#111';c.lineWidth=2;c.stroke();c.fillStyle='#111';c.font=`bold ${r+1}px Barlow,sans-serif`;c.textAlign='center';c.textBaseline='middle';c.fillText(t,X(q.x),Y(q.y)+.5)};
  const al=LV.vis;
  if(al<1){c.globalAlpha=1-al;c.font='bold 120px "Barlow Condensed",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='rgba(255,255,255,.22)';c.fillText(M.min+"'",W/2,H/2);c.globalAlpha=1}
  if(lvMode=='sch'){c.globalAlpha=al;schDraw(c,X,Y,now);c.globalAlpha=1}else{c.globalAlpha=al;off(LV.ref,'H',9);
  LV.ar.forEach((a,k)=>{off(a,'Y',8);if(LV.flag&&LV.flag.a==k&&LV.tm<LV.flag.until){const x=X(a.x),y=Y(a.y),u=k==0?-1:1;c.strokeStyle='#111';c.lineWidth=2.5;c.beginPath();c.moveTo(x+7,y);c.lineTo(x+7,y+u*30);c.stroke();
    c.fillStyle=(now/200|0)%2?'#ffd200':'#e3141b';c.fillRect(x+8,y+u*30-(u<0?0:14),20,14);c.strokeRect(x+8,y+u*30-(u<0?0:14),20,14)}});
  let lab=null;
  [0,1].forEach(s=>LV.pl[s].forEach((q,i)=>{if(!q||q.off)return;const x=X(q.x),y=Y(q.y),cc=i==0?[gk[s],'#111']:col[s];
    c.fillStyle='rgba(0,0,0,.35)';c.beginPath();c.ellipse(x+2,y+3,11,8,0,0,7);c.fill();
    c.fillStyle=cc[0];c.beginPath();c.arc(x,y,11,0,7);c.fill();c.lineWidth=2;c.strokeStyle=cc[1];c.stroke();c.lineWidth=1;c.strokeStyle='rgba(0,0,0,.7)';c.beginPath();c.arc(x,y,12.5,0,7);c.stroke();
    c.fillStyle=cc[1];c.font='bold 11px Barlow,sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText(i+1,x,y+.5);
    if(b.own&&b.own.s==s&&b.own.i==i)lab=[x,y,G.P[M.lu[s][i]]]}));
  if(lab&&lab[2]){c.font='600 14px Barlow,sans-serif';const t=sn(lab[2].n),tw=c.measureText(t).width;c.fillStyle='rgba(0,0,0,.55)';c.fillRect(lab[0]-tw/2-5,lab[1]+14,tw+10,19);c.fillStyle='#fff';c.fillText(t,lab[0],lab[1]+24)}
  if(al<=0)lab=null;const bx=X(b.x),by=Y(b.y),zz=b.z*sy*.9;c.fillStyle='rgba(0,0,0,.4)';c.beginPath();c.arc(bx+2,by+3,4.5,0,7);c.fill();
  c.fillStyle='#fff';c.beginPath();c.arc(bx,by-zz,5+b.z*.5,0,7);c.fill();c.strokeStyle='#222';c.lineWidth=1.2;c.stroke();
  c.globalAlpha=1}
  const ban=t=>{c.font='bold 40px "Barlow Condensed",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='rgba(5,12,56,.75)';c.fillRect(W/2-170,my+10,340,52);c.fillStyle='#ffe14d';c.fillText(t,W/2,my+37)};
  const hl=LV.hl;
  if(hl&&hl.ph=='cele'){c.font='bold 92px "Barlow Condensed",sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillStyle='rgba(0,0,0,.5)';c.fillText('GOL!',W/2+4,H/2+4);c.fillStyle=(now/150|0)%2?'#ffe14d':'#fff';c.fillText('GOL!',W/2,H/2)}
  else if(hl&&hl.H.out=='nogoal'&&hl.ph=='gk')ban('GOL İPTAL: OFSAYT');
  else if(hl&&hl.ph=='offend')ban('OFSAYT');
  else if(hl&&hl.H.pen&&hl.ph!='after')ban('PENALTI');
  if(!hl&&!LV.q.length){if(M.done){ban('MAÇ SONU');if(M.motm!=null){c.font='600 22px Barlow,sans-serif';c.fillStyle='rgba(5,12,56,.75)';const t='Maçın oyuncusu: '+motmTxt(M),w=c.measureText(t).width;c.fillRect(W/2-w/2-14,my+68,w+28,36);c.fillStyle='#fff';c.fillText(t,W/2,my+87)}}else if(M.pause)ban(M.min==45?'DEVRE ARASI':'MOLA')}
}
/* görünüm yeniden çizilince canlı sahayı bağla */
{const r0=render;render=function(){r0();if(view=='match'&&M&&mtab=='cn'){const c=document.getElementById('lvc');if(c&&!LV)lvInit(c)}}}

function mBody(){
  switch(mtab){
    case 'cn':return liveHtml();
    case 'cm':return `<section class="card"><ol class="feed">${feedHtml()}</ol></section>`;
    case 'st':return `<section class="card"><table class="st">${statHtml()}</table></section>`;
    case 'pl':return `<div class="tgrid">${[0,1].map(s=>`<section class="card"><h2>${esc(G.T[M.t[s]].n)}</h2><table>${onpHtml(s)}</table></section>`).join('')}</div>`;
    case 'op':return oppHtml();
    case 'an':return M.done?anaHtml():ovHtml();
    default:return ovHtml();
  }
}
function updMatch(){
  const e=id=>document.getElementById(id);const sm=e('sMin');if(sm)sm.textContent=mMinTxt();if(!e('mbody'))return;
  if(mtab=='cn'&&e('lvc')){if(!LV)lvInit(e('lvc'));lvMinute();if(pInfo!=null)renderCard();return}
  e('sc0').textContent=M.g[0];e('sc1').textContent=M.g[1];const ev=M.ev[0],gl=ev&&ev.c=='goal'&&ev.m==M.min&&!M.done;[0,1].forEach(k=>e('sc'+k).classList.toggle('flash',gl&&ev.s==k));if(pInfo!=null)renderCard();e('mbody').innerHTML=mBody();if(mtab=='cn'&&e('lvc')&&!LV)lvInit(e('lvc'));
}
function vMatch(){
  const us=M.us,o=1-us,big=M.tac&&M.pause&&!M.done;
  const tabs=[['cn','Canlı'],['ov','Maç özeti'],['cm','Anlatım'],['st','İstatistik'],['pl','Oyuncu notları'],['op',G.T[M.t[o]].n],...(M.done?[['an','Maç analizi']]:[])];
  const top=mTop(M.t[0],M.t[1],(lvBusy()||lvFin)&&LV?LV.shown:M.g);
  const foot=`<div class="mbot">${M.done?`<button data-a="mtab" data-x="an">Maç analizi</button>`:`<button data-a="mtac">${esc(G.T[M.t[us]].n)} taktik</button>`}<button data-a="mtab" data-x="pl">Oyuncu notları</button><button data-a="mtab" data-x="op">${esc(G.T[M.t[o]].n)} taktik</button></div><div class="venue">${M.neu?'Tarafsız saha':esc(G.T[M.t[0]].n)+' Stadı'}</div>`;
  if(big)return `${top}<section class="tfield tpan"><div class="row" style="justify-content:space-between;margin-top:0"><h2 style="margin:0">${esc(G.T[M.t[us]].n)} taktik · ${M.min}'</h2><button class="pri" data-a="resume">${M.min==45?'İkinci yarıyı başlat ▸':'Oyuna devam et ▸'}</button></div>
    <div class="tgrid" style="margin-top:10px"><div id="mpitch">${mPitch(true)}</div><div>${insHtml(M.m[us],'mins')}<p class="fhelp">Oyuncuyu sahada boş bir yere sürüklersen o bölgeye geçer: alt bölge savunma, orta bölge orta saha, üst bölge forvet. İki oyuncuyu birbirinin üzerine bırakırsan yer değiştirirler. Yedeği sahadaki oyuncunun üzerine bırakmak oyuncu değişikliğidir.</p></div></div></section>${foot}`;
  return `${top}<div class="mtabs">${tabs.map(([k,l])=>`<button data-a="mtab" data-x="${k}" aria-pressed="${mtab==k}">${esc(l)}</button>`).join('')}</div><div id="mbody"></div>${foot}`;
}
function run(){
  clearTimeout(timer);if(!M)return;
  if(lvBusy()){timer=setTimeout(run,120);return}
  if(lvFin){const f=lvFin;lvFin=null;f();return}
  if(M.done||M.pause)return;step(M,M.say);
  const post=M.done?()=>{store(mFx(M),M);save();render()}:M.pause?()=>{save();render();scrollTo(0,0)}:M.min==45?()=>{M.pause=true;save();render()}:null;
  if(post){if(lvOn()&&(M.hls||[]).some(h=>h.out!='quiet')){updMatch();lvFin=post;timer=setTimeout(run,120)}else post();return}
  if(M.min%5==0)save();
  updMatch();const gl=M.ev[0]&&M.ev[0].m==M.min&&M.ev[0].c=='goal';timer=setTimeout(run,lvBusy()?300:[1400,700,300][speed]+(gl&&!lvOn()?[2500,1800,1000][speed]:0));
}
function kick(quick){
  const cf=curFx(),f=cf.f;
  M=newMatch(f.h,f.a,f.n);M.eu=cf.eu||null;M.us=f.h==G.u?0:1;M.say=sayFn;mtab='cn';LV=null;lvFin=null;
  M.say(`Hakem düdüğü çaldı: ${G.T[f.h].n} - ${G.T[f.a].n}. Talimatlar: ${insTxt(M.m[0]).toLocaleLowerCase('tr')} / ${insTxt(M.m[1]).toLocaleLowerCase('tr')}.`,'');view='match';
  if(quick){M.ai[M.us]=true;while(!M.done)step(M,M.say);store(f,M);save();render()}else{save();render();timer=setTimeout(run,500)}
  scrollTo(0,0);
}
function sayFn(t,c,s){M.ev.unshift({m:M.min,t,c,s})}

const mNav=()=>{const us=M.us,o=1-us;return `${M.done?'':`<button data-a="mtac" aria-pressed="${!!M.tac}">${esc(G.T[M.t[us]].n)} taktik</button>`}<button data-a="mtab" data-x="op">${esc(G.T[M.t[o]].n)} taktik</button><button data-a="mtab" data-x="cm">Anlatım</button>${M.done?'':`<button data-a="spdc">Anlatım hızı: ${['Yavaş','Normal','Hızlı'][speed]}</button><button data-a="skip">Sona atla</button>`}`};
function head(){
  const on=!!G&&view!='start';$('#hd').hidden=!on;$('#start').hidden=on;document.body.classList.toggle('ingame',on);if(!on)return;
  const T=G.T[G.u],cr=$('#crest'),mm=view=='match'&&!!M;cr.style.background=T.c1;cr.style.color=T.c2;cr.style.borderColor=T.c2;cr.textContent=T.s;
  $('#club').textContent=T.n;
  $('#meta').innerHTML=mm?`<span class="big" id="sMin">${mMinTxt()}</span>`:`${G.over?'Sezon bitti':`Hafta <span class="big">${G.wk+1}</span>`}<br>${sname(G.season)}${G.fx[0][0].g&&T.div==1?` · ${posOf(G.u)}. sıra`:''}<br><small>Kasa ${money(T.cash)}</small>`;
  const g=$('#go');
  g.textContent=G.dead?'İş teklifleri':M?(!M.done?(M.pause?(M.min==45?'İkinci yarıyı başlat':'Maça devam'):'Mola ver'):(M.eu?'Devam et':'Haftayı tamamla')):view=='pre'?'Maça başla':G.over?(view=='season'?'Yeni sezon':'Sezon özeti'):'Oyuna devam';
  g.disabled=!!G.dead&&(view=='over'||view=='season');
  $('#nav').hidden=mm;$('#mnav').innerHTML=mm?mNav():'';
  document.querySelectorAll('#nav button').forEach(b=>{b.disabled=!!M||(!!G.dead&&b.dataset.v!='menu');b.setAttribute('aria-current',b.dataset.v==view?'page':'false')});
}
function vStart(){
  const s=load();$('#cont').innerHTML=s&&s.T?`<button class="pri" data-a="load">Kayıtlı oyuna devam et: ${esc(s.T[s.u].n)}, ${sname(s.season)}${s.dead?' (kariyer bitti)':''}</button>`:'';
  const ex=rp=>rp>=85?'şampiyonluk':rp>=70?'üst sıralar':rp>=50?'orta sıralar':rp>=40?'orta-alt sıralar':'ligde kalmak';
  $('#teams').innerHTML=DATA.map(([n,s2,c1,c2,q,rp],i)=>`<button class="tc" data-a="team" data-x="${i}"><span class="crest" style="background:${c1};color:${c2};border-color:${c2}">${esc(s2)}</span><span><b>${esc(n)}</b><small>${stars(rp)} · İtibar ${rp} · Kasa ${money(r2((1.3+.0008*rp*rp)*.3))} · Hedef: ${ex(rp)}</small></span></button>`).join('');
}
/* oyuncu kartı: sahada ya da listede bir oyuncuya dokununca özellikleri */
function pCard(){
  if(pInfo==null||!G)return'';const p=G.P[pInfo];if(!p||p.t==-2||!p.a)return'';const own=p.t==G.u,inM=M&&M.on&&p.id in M.on,f1=x=>x.toFixed(1).replace('.',',');
  const mpos=M&&M.side&&p.id in M.side?(()=>{const s=M.side[p.id],i=M.lu[s].indexOf(p.id);return i>=0?M.sl[s][i]:null})():null,cur=mpos||(own?slots(G.T[G.u].f)[G.T[G.u].lu.indexOf(p.id)]:null);
  return `<div class="card pc" role="dialog" aria-label="${esc(p.n)}"><div class="row" style="margin:0;justify-content:space-between;align-items:flex-start;flex-wrap:nowrap"><div><p class="mut" style="margin:0">${POS[p.pos]} · ${p.age} yaş · ${p.t>=0?esc(G.T[p.t].n):p.t==-3?'Yurtdışı':'Serbest'}</p><h3 style="margin:2px 0 0">${esc(p.n)}</h3></div><button data-a="pclose" aria-label="Kapat" style="flex:none;min-width:44px;padding:0">✕</button></div>
  <p style="margin:8px 0">Güç <b>${ov(p)}</b>/20${cur?` · ${cur} mevkisinde verim <b>${Math.round(eff(p,cur))}</b>${cur!=p.pos?' <span class="tag r">mevkisi dışında</span>':''}`:''}${inM?` · Maç puanı <b>${f1(M.rt[p.id])}</b>`:''}</p>
  ${attrGrid(p)}
  <p style="margin:8px 0 0">Gözlemci potansiyel tahmini: <span class="stars">${potStars(p)}</span><br>${own?`Antrenörün görüşü: <b>${potTxt(p)}</b>${p.tf?` · Bireysel çalışma: ${ATT.find(a=>a[0]==p.tf)[1]}`:''}<br>`:''}Kondisyon ${cbar(p.cond)} ${Math.round(p.cond)}% · Moral ${p.mor}${own?` · Mutluluk ${Math.round(p.hp??70)}`:''}<br>Maç ${p.apps} · Gol ${p.gls} · Asist ${p.ast} · Ort. ${avg(p)}${p.mm?` · Maçın oyuncusu ${p.mm}`:''}${p.t>=0&&p.ct!=null?`<br>Sözleşme ${sname(p.ct)} sonuna kadar · Maaş ${money(p.wg)}`:''} ${stat(p)}</p>
  ${sel?'<p class="mut" style="margin:8px 0 0">Seçili. Taşımak için gideceği yere dokun.</p>':''}${M?'':`<div class="row" style="margin-bottom:0"><button data-a="pfull">Tüm ayrıntılar</button></div>`}</div>`;
}
function renderCard(){let c=$('#pcard');if(!c){c=document.createElement('div');c.id='pcard';document.body.appendChild(c)}c.innerHTML=pCard()}
/* tablolar: başlığa tıklayınca sıralama (tekrar tıklayınca ters) */
const sorts={};
function cellVal(t){t=t.replace(/[▲▼]/g,'').trim();if(PORD[t]!=null&&t.length==1)return PORD[t];
  let m=t.match(/^(−?)€([\d,]+)(M|K)$/);if(m){const v=parseFloat(m[2].replace(',','.'))*(m[3]=='M'?1:.001);return m[1]?-v:v}
  m=t.match(/^(\d{4})\/\d{2}/);if(m)return +m[1];m=t.match(/^%?([−-]?\d+(?:[.,]\d+)?)%?(\s|$)/);if(m)return parseFloat(m[1].replace('−','-').replace(',','.'));return null}
function applySort(tb,col,dir){const body=tb.tBodies[0];if(!body)return;const v=r=>r.cells[col]?r.cells[col].textContent:'';
  [...body.rows].sort((a,b)=>{const x=v(a),y=v(b),nx=cellVal(x),ny=cellVal(y);return dir*(nx!=null&&ny!=null?nx-ny:nx!=null?-1:ny!=null?1:x.localeCompare(y,'tr'))}).forEach(r=>body.appendChild(r));
  [...tb.tHead.rows[0].cells].forEach((th,i)=>th.dataset.s=i==col?(dir>0?'asc':'desc'):'')}
function initSorts(){V.querySelectorAll('table').forEach((tb,i)=>{if(!tb.tHead||!tb.tBodies[0]||tb.tBodies[0].rows.length<2)return;tb.classList.add('sortable');const k=view+':'+sqv+':'+i;tb.dataset.sk=k;if(sorts[k])applySort(tb,...sorts[k])})}
document.addEventListener('click',e=>{const th=e.target.closest('table.sortable thead th');if(!th||e.target.closest('button,select,input,a'))return;
  const tb=th.closest('table'),col=th.cellIndex,k=tb.dataset.sk,cur=sorts[k],first=tb.tBodies[0].rows[0],num=first&&first.cells[col]&&cellVal(first.cells[col].textContent)!=null;
  const dir=cur&&cur[0]==col?-cur[1]:(num?-1:1);sorts[k]=[col,dir];applySort(tb,col,dir)});
function render(){
  if(view!=lastV){if(lastV&&!noPush&&!['start','match','pre','season','over'].includes(lastV)&&view!='start'&&view!='match')vh.push(lastV);if(vh.length>30)vh.shift();noPush=false;lastV=view}
  head();if(view=='start'){vStart();V.innerHTML='';pInfo=null;renderCard();return}
  const f={training:vTrain,inbox:vInbox,squad:vSquad,tactics:vTac,fixtures:vFx,table:vTable,transfers:vTr,club:vClub,menu:vMenu,season:vSeason,pre:vPre,match:vMatch,over:vOver}[view];
  const T=G.T[G.u],BT={inbox:'Gelen kutusu',squad:T.n+' Kadro',tactics:T.n+' Taktik',training:T.n+' Antrenman',fixtures:T.n+' Fikstür',table:'1. Lig',transfers:'Transfer piyasası',club:T.n,menu:'Oyun seçenekleri',season:'Sezon sonu',over:'Görevine son verildi'}[view],g=$('#go');
  V.innerHTML=(BT?`<h1 class="ban">${esc(BT)}</h1>`:'')+f()+(view=='match'?'':`<div class="bbar"><button data-a="back" ${vh.length&&!G.dead?'':'disabled'}>Geri</button><button data-a="gonext" ${g.disabled?'disabled':''}>${esc(g.textContent)}</button></div>`);if(view=='match')updMatch();initSorts();renderCard();
}
let dlgOk=null;
function ask(t,fn){$('#dlgT').textContent=t;$('#dlg').hidden=false;dlgOk=fn;$('#dlgY').textContent=fn?'Evet':'Tamam';$('#dlgN').hidden=!fn;$('#dlgY').focus()}
$('#dlgY').onclick=()=>{$('#dlg').hidden=true;const f=dlgOk;dlgOk=null;f&&f()};
$('#dlgN').onclick=()=>{$('#dlg').hidden=true;dlgOk=null};

function act(a,x){
  const T=G&&G.T[G.u];
  switch(a){
    case 'team':newGame(+x);view='inbox';break;
    case 'load':G=load();G.T.forEach(T=>{T.st=S2I(T.st);T.lst=S2I(T.lst)});if(G.lm){M=G.lm;delete G.lm;M.say=sayFn;M.m=M.m.map(S2I);M.m0=M.m0.map(S2I);if(!M.done)M.pause=true;view='match';break}view=G.dead?(G.over&&G.ss?'season':'over'):G.over?'season':'inbox';break;
    case 'tap':{const pid=t=>t[0]=='s'?T.lu[+t.slice(2)]:t[0]=='b'?(T.bn||[])[+t.slice(2)]:+t.slice(2),has=t=>{const i=pid(t);return i!=null&&(t[0]!='p'||ok(G.P[i]))};
      if(sel==null){if(has(x)){sel=x;pInfo=pid(x)}else if(pid(x)!=null)pInfo=pid(x)}else if(sel==x){sel=null;pInfo=null}else if(sel[0]=='p'&&x[0]=='p'){sel=has(x)?x:null;pInfo=pid(x)}else{tacMove(sel,x);sel=null;pInfo=null;save()}break}
    case 'mtap':{const pid=t=>t.startsWith('mb')?+t.split(':')[1]:M.lu[M.us][+t.split(':')[1]];
      if(!M.pause||M.done){const i=pid(x);if(i!=null){pInfo=i;renderCard()}return}
      const has=t=>pid(t)!=null;
      if(sel==null){if(has(x)){sel=x;pInfo=pid(x)}}else if(sel==x){sel=null;pInfo=null}else if(sel.startsWith('mb')&&x.startsWith('mb')){sel=x;pInfo=pid(x)}else{matchMove(sel,x);sel=null;pInfo=null;save()}break}
    case 'pinfo':pInfo=+x;renderCard();return;
    case 'pclose':pInfo=null;sel=null;break;
    case 'pfull':{const p=G.P[pInfo];pInfo=null;sel=null;pDet=p.id;view=p.t==G.u?'squad':'transfers';scrollTo(0,0);break}
    case 'amode':amode=!amode;break;
    case 'sqv':sqv=x;break;
    case 'mtac':M.tac=!M.tac;if(M.tac&&!M.pause){M.pause=true;clearTimeout(timer)}save();break;
    case 'auto':autoPick(G.u);T.bn=[];fixBench(G.u,true);sel=null;save();break;
    case 'trn':{const[k,v]=x.split(':');T.tr={...trOf(T),[k]:+v};save();break}
    case 'ins':{const[k,v]=x.split(':');T.st={...S2I(T.st),[k]:+v};save();break}
    case 'det':pDet=+x;cLen=null;scrollTo(0,0);break;
    case 'close':pDet=null;break;
    case 'list':{const p=G.P[+x];p.list=!p.list;save();break}
    case 'rel':{const p=G.P[+x];if(squad(G.u).length<=16){ask('Kadro en az 16 oyuncu olmalı.',null);return}
      const rc=relCost(p);ask(`${p.n} ile sözleşmeyi feshetmek için ${money(rc)} tazminat ödeyeceksin. Emin misin?`,()=>{release(p);pDet=null;news(`${p.n} ile yollar ayrıldı`,`Sözleşme feshedildi; ${money(rc)} tazminat ödendi.`);save();render()});return}
    case 'offer':{const p=G.P[+x],club=p.t!=-1;G.ng=G.ng||{};let ng=G.ng[p.id];if(!ng||ng.w!=winId())ng=G.ng[p.id]={w:winId(),n:0};
      const w=why(p,G.u);if(w&&w!='Nakit yetmiyor'&&w!='Maaş limiti'){ask(whyLong(p,w),null);return}
      const amt=club?r2(+($('#ofA').value)||0):price(p),wg=r2(+($('#ofW').value)||0),len=cLen||clen(p);
      if(amt>T.cash){ask(`Kasada ${money(T.cash)} var.`,null);return}
      if(wageBill(G.u)+wg>cap(T)){ask(`Bu maaşla toplam maaş yükü ${money(wageBill(G.u)+wg)} olur; yönetimin sınırı ${money(cap(T))}.`,null);return}
      if(ng.n>=3){ask('Bu dönem için görüşme hakkın bitti.',null);return}
      ng.n++;
      if(club){const rc=clubRes(p);if(amt<rc){if(amt<.7*price(p)){ng.msg=`${G.T[p.t].n} ${money(amt)} teklifini ciddiye almadı.${keyP(p)?' Oyuncu kulübün en önemli isimlerinden.':''}`}else{ng.cc=r2(Math.max(rc,(amt+price(p))/2));ng.msg=keyP(p)?`${G.T[p.t].n} oyuncuyu satmak istemiyor ama ${money(ng.cc)} gelirse masaya oturur.`:`${G.T[p.t].n} ${money(amt)} teklifini reddetti; ${money(ng.cc)} olursa satarlar.`}save();break}ng.cc=amt}
      const rw=wageRes(p,G.u);if(wg<rw){ng.cw=r2(Math.max(rw,(wg+wageDemand(p,G.u))/2));ng.msg=`${club?'Kulüple bonservis konusunda anlaştınız. ':''}${p.n} yıllık ${money(wg)} maaşı az buldu; ${money(ng.cw)} istiyor.`;save();break}
      ask(`${p.n} ile anlaştınız: ${club?money(amt)+' bonservis, ':money(amt)+' imza parası, '}yıllık ${money(wg)} maaş, ${len} yıl. Onaylıyor musun?`,()=>{const from=p.t;doTransfer(p,G.u,amt,len,wg);delete G.ng[p.id];news(`${p.n} kadroya katıldı`,`${p.n}, ${from>=0?money(amt)+' bonservisle '+G.T[from].n+' kulübünden':from==-3?money(amt)+' bonservisle yurtdışından':'serbest oyuncu olarak'} takıma katıldı. Yıllık maaşı ${money(wg)}, sözleşmesi ${sname(p.ct)} sonuna kadar.`);pDet=null;save();render()});return}
    case 'buy':{const p=G.P[+x],w=why(p,G.u);if(w){ask(whyLong(p,w),null);return}const pr=price(p),wd=wageDemand(p,G.u),len=cLen||clen(p);
      ask(`${p.n} (${POS[p.pos]}, güç ${ov(p)}) için ${money(pr)} ${p.t!=-1?'bonservis':'imza parası'} ve yıllık ${money(wd)} maaş. Onaylıyor musun?`,()=>{const from=p.t;doTransfer(p,G.u,pr,len);news(`${p.n} kadroya katıldı`,`${p.n}, ${from>=0?money(pr)+' bonservisle '+G.T[from].n+' kulübünden':from==-3?money(pr)+' bonservisle yurtdışından':'serbest oyuncu olarak'} takıma katıldı. Yıllık maaşı ${money(wd)}.`);pDet=null;save();render()});return}
    case 'acc':{const n=G.news[+x],o=n.of,p=G.P[o.pid];
      if(p.t==G.u&&G.T[o.ti].cash>=o.amt&&squad(o.ti).length<30&&squad(G.u).length>16){doTransfer(p,o.ti,o.amt);n.res=`Kabul edildi: ${p.n} ${money(o.amt)} karşılığında satıldı.`}else n.res='Teklif artık geçerli değil.';n.done=true;save();break}
    case 'rej':{const n=G.news[+x];n.done=true;n.res='Teklifi reddettin.';save();break}
    case 'ctr':{const n=G.news[+x],o=n.of,p=G.P[o.pid],ask2=r2(o.amt*1.15),mx=r2(price(p)*(1+.3*hs(p.id+3,winId())));
      if(ask2<=mx&&G.T[o.ti].cash>=ask2){o.amt=ask2;n.b+=` Karşı teklifine ${money(ask2)} ile evet dediler; kabul edersen transfer tamamlanır.`;n.ctr=1}else{n.done=true;n.res=`${money(ask2)} istedin; ${G.T[o.ti].n} teklifini geri çekti.`}save();break}
    case 'jobacc':{const n=G.news[+x];if(G.over&&!G.dead){n.done=true;n.res='Kabul edildi.';takeJob(n.job);save()}break}
    case 'job':takeJob(+x);view=G.over?'season':'inbox';save();break;
    case 'renew':{const p=G.P[+x],t=renewTerms(p);if(t.no){ask(t.no,null);return}
      if(wageBill(G.u)-p.wg+t.w>cap(T)){ask(`Bu maaşla toplam maaş yükü yönetimin sınırını (${money(cap(T))}) aşıyor.`,null);return}
      const len=cLen||clen(p);ask(`${p.n} ile ${len} yıllık yeni sözleşme: yıllık ${money(t.w)}. Onaylıyor musun?`,()=>{p.wg=t.w;p.ct=G.season+len;p.hp=Math.min(100,(p.hp??70)+10);news(`${p.n} sözleşme uzattı`,`Yeni sözleşme ${sname(p.ct)} sonuna kadar, yıllık ${money(t.w)}.`);save();render()});return}
    case 'kick':kick(false);return;
    case 'quick':kick(true);return;
    case 'tac':view='tactics';break;
    case 'lvm':lvMode=lvMode=='sch'?'2d':'sch';try{localStorage.setItem('mm-lvmode',lvMode)}catch(e){}if(LV){LV.hl=null;LV.force={};LV.flag=null}break;
    case 'spd':speed=+x;try{localStorage.setItem('mm-speed',x)}catch(e){}break;
    case 'pause':M.pause=true;M.tac=true;clearTimeout(timer);save();break;/* mola: doğrudan taktik ekranı */
    case 'resume':M.pause=false;M.tac=false;render();run();return;
    case 'skip':clearTimeout(timer);lvFin=null;LV=null;M.pause=false;while(!M.done)step(M,M.say);store(mFx(M),M);save();break;
    case 'mins':{const[k,v]=x.split(':'),c=S2I(M.m[M.us]);if(c[k]==+v)return;M.m[M.us]={...c,[k]:+v};const d=INS.find(q=>q[0]==k);M.say(`${T.n}: ${d[1].toLocaleLowerCase('tr')} → ${d[2][+v].toLocaleLowerCase('tr')}.`,'',M.us);save();break}
    case 'mtab':mtab=x;if(M&&M.tac&&x!='ov'){M.tac=false}break;
    case 'spdc':speed=(speed+1)%3;try{localStorage.setItem('mm-speed',speed)}catch(e){}break;
    case 'back':view=vh.pop()||'inbox';noPush=true;sel=null;pDet=null;pInfo=null;break;
    case 'gonext':goOn();return;
    case 'fin':goOn();return;
    case 'nseason':newSeason();break;
    case 'newgame':ask('Mevcut oyun silinip yeni oyun başlatılacak. Emin misin?',()=>{try{localStorage.removeItem(KEY)}catch(e){}G=null;view='start';render();scrollTo(0,0)});return;
    case 'newgame2':try{localStorage.removeItem(KEY)}catch(e){}G=null;view='start';render();scrollTo(0,0);return;
  }
  render();
}
function goOn(){
  if(!G)return;
  if(M&&!M.done){act(M.pause?'resume':'pause');return}
  if(M){const e=M.eu;M=null;if(e){euLegDone(e.k,e.li);save();view='inbox'}else{endWeek();view=G.dead&&!G.over?'over':'inbox'}}
  else if(G.dead)view=G.over&&G.ss?'season':'over';
  else if(G.over)view=view=='season'?(newSeason(),'inbox'):'season';
  else if(view=='pre'){kick(false);return}
  else view='pre';
  sel=null;pDet=null;fxw=null;render();scrollTo(0,0);
}
$('#go').onclick=goOn;
/* sürükle-bırak: fare ve dokunmatik için pointer olayları; dokunmatikte saha, kulübe ve ⠿ tutamacından sürüklenir */
let drag=null,noClick=false;
const dropAt=(x,y)=>{const el=document.elementFromPoint(x,y);return el&&el.closest('[data-drop]')};
document.addEventListener('pointerdown',e=>{const el=e.target.closest('[data-drag]');if(!el||e.button>0)return;
  if(e.pointerType!='mouse'&&!e.target.closest('.slot,.chip,.hd,.no'))return;
  drag={el,tok:el.dataset.drag,x:e.clientX,y:e.clientY,on:false,gh:null,ov:null}});
document.addEventListener('pointermove',e=>{if(!drag)return;
  if(!drag.on){if(Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<8)return;drag.on=true;const g=document.createElement('div');g.className='ghost';
    g.textContent=(drag.el.querySelector('span:not(.pb):not(.hd):not(.cb)')||drag.el).textContent.trim().slice(0,28);document.body.appendChild(g);drag.gh=g;drag.el.classList.add('dragsrc')}
  e.preventDefault();drag.gh.style.left=e.clientX+'px';drag.gh.style.top=e.clientY+'px';if(e.clientY<70)scrollBy(0,-14);else if(e.clientY>innerHeight-70)scrollBy(0,14);
  const t=dropAt(e.clientX,e.clientY);if(t!==drag.ov){drag.ov&&drag.ov.classList.remove('over');drag.ov=t;t&&t.classList.add('over')}},{passive:false});
const endDrag=e=>{if(!drag)return;const d=drag;drag=null;if(!d.on)return;d.gh.remove();d.el.classList.remove('dragsrc');d.ov&&d.ov.classList.remove('over');noClick=true;setTimeout(()=>noClick=false,0);
  if(e.type=='pointercancel')return;const t=dropAt(e.clientX,e.clientY);if(!t)return;const dst=t.dataset.drop;sel=null;
  if(dst=='fld'||dst=='mfld'){const r=t.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100;
    if(dst=='fld'&&d.tok.startsWith('s:')){const er=movePos(+d.tok.slice(2),x,y);if(er)ask(er,null);save();render()}
    else if(dst=='mfld'&&d.tok.startsWith('ms:')){const er=mMovePos(+d.tok.slice(3),x,y);if(er)ask(er,null);save();render()}return}
  if(view=='tactics'||view=='pre'){tacMove(d.tok,dst);save();render()}else if(view=='match'&&M){if(matchMove(d.tok,dst)){save();render()}}};
/* ok çizimi: sağ tık ya da "Ok çiz" modu */
let arw=null;
document.addEventListener('contextmenu',e=>{if(e.target.closest('.field'))e.preventDefault()});
document.addEventListener('pointerdown',e=>{const sl=e.target.closest('.slot[data-slot]');if(!sl||!(e.button==2||(amode&&e.button==0)))return;if(!['tactics','pre'].includes(view))return;
  e.stopImmediatePropagation();drag=null;const f=sl.closest('.field'),r=f.getBoundingClientRect(),i=+sl.dataset.slot,co=coordsT(G.T[G.u])[i];
  const NS='http://www.w3.org/2000/svg',svg=document.createElementNS(NS,'svg');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');svg.classList.add('arr');
  const ln=document.createElementNS(NS,'line');ln.setAttribute('x1',co[0]);ln.setAttribute('y1',co[1]);ln.setAttribute('x2',co[0]);ln.setAttribute('y2',co[1]);ln.setAttribute('stroke','#ffd21f');ln.setAttribute('stroke-width','3');ln.setAttribute('vector-effect','non-scaling-stroke');ln.setAttribute('stroke-dasharray','6 4');
  svg.appendChild(ln);f.appendChild(svg);arw={i,r,co,ln,svg}},true);
document.addEventListener('pointermove',e=>{if(!arw)return;e.preventDefault();const{r,ln}=arw;ln.setAttribute('x2',(e.clientX-r.left)/r.width*100);ln.setAttribute('y2',(e.clientY-r.top)/r.height*100)},{passive:false});
document.addEventListener('pointerup',e=>{if(!arw)return;const{i,r,co,svg}=arw;arw=null;svg.remove();noClick=true;setTimeout(()=>noClick=false,0);
  const x=(e.clientX-r.left)/r.width*100,y=(e.clientY-r.top)/r.height*100,dx=clamp(x,2,98)-co[0],dy=clamp(y,2,98)-co[1],T=G.T[G.u];T.ar=T.ar||Array(11).fill(null);
  T.ar[i]=Math.hypot(dx,dy*1.47)<5?null:[Math.round(dx),Math.round(dy)];save();render()});
document.addEventListener('pointerup',endDrag);document.addEventListener('pointercancel',endDrag);
document.addEventListener('click',e=>{if(noClick){e.stopPropagation();e.preventDefault()}},true);
document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>{view=b.dataset.v;sel=null;pDet=null;pInfo=null;render()});
document.body.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(b&&!b.disabled)act(b.dataset.a,b.dataset.x)});
V.addEventListener('change',e=>{const c=e.target.dataset.c;if(!c)return;const T=G.T[G.u];
  if(c=='form'){const v=e.target.value;if(v.includes('özel'))return;T.f=v;T.cs=null;T.ar=null;autoPick(G.u);fixBench(G.u,true);sel=null;save()}
  else if(c=='tf'){G.P[+e.target.dataset.id].tf=e.target.value||null;save()}
  else if(c=='fxw')fxw=+e.target.value;else if(c=='clen')cLen=+e.target.value;else if(c=='tpos')tf.pos=e.target.value;else if(c=='tlg')tf.lg=e.target.value;else if(c=='tyg')tf.yg=e.target.checked;else if(c=='tfit')tf.fit=e.target.checked;else return;render()});
V.addEventListener('input',e=>{if(e.target.dataset.c=='tq'){tf.q=e.target.value;const p=e.target.selectionStart;render();const i=V.querySelector('[data-c=tq]');i.focus();i.setSelectionRange(p,p)}});
/* test kancası: yalnızca denge testleri için */
window.__mm={schLayout,SCH,schTest:(Mx,H)=>{const M0=M,h0=LV.hl;M=Mx;try{schStart(H);return LV.hl.st}finally{LV.hl=h0;M=M0}},lvD,geoTest,GX,lvStartHL,get LV(){return LV},get M(){return M},EP,explain,engCtx,zmaps,evalOpts,proxyAt,shotEst,presD,pRel,ser:()=>JSON.stringify(G,REPL).length,ATT,trainWeek,PR,bestIns,I0,S2I,insTxt,INS,get G(){return G},curFx,euDue,takeJob,jobOffers,newGame,endWeek,newSeason,newMatch,step,store,userFx,lines,slots,pickXI,table,ov,val,wageBill,revOf,cap,power};
render();
}
/* çevrimdışı oynama: yalnızca oyunun kendi sitesinde (GitHub Pages) çalışır */
try{if('serviceWorker' in navigator&&/github\.io$/.test(location.hostname))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}catch(e){}

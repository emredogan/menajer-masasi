"""Karar senaryoları: oyuncuların gerçek konumlarıyla kurulan 8 durumda seçim dağılımı ve ayrıntılı karar günlüğü.
Çerçeve: hücum eden takım için u = 0 (kendi kale çizgisi) .. 105 (rakip kale çizgisi), y = 0..68.
Kullanım: python3 tests/geo_scenarios.py [sayfa] [--n 300] [--log]"""
import asyncio,json,os,sys
from playwright.async_api import async_playwright
a=sys.argv[1:];N=300;LOG='--log' in a
for i,x in enumerate(a):
    if x=='--n':N=int(a[i+1])
pos=[x for x in a if not x.startswith('--') and not x.isdigit()]
PAGE=os.path.abspath(pos[0] if pos else os.path.join(os.path.dirname(__file__),'..','index.html'))

# yerleşimler: car=top sahibi; belirtilmeyen oyuncular rest konumlarına
BEHIND_D={'K':[103,34],'o':[[44,20],[46,34],[44,48],[40,10],[40,58],[36,30],[36,40],[32,34],[30,20],[30,48]]}  # savunma topun gerisinde (kontra)
OWN_A={'K':[4,34],'o':[[30,15],[30,53],[34,34],[40,25],[40,45],[45,10],[45,58],[50,34],[52,20],[52,48]]}
S=[
 dict(ad='1. Önü tamamen açık forvet',spec=dict(tr=.6,
   A=[dict(pos='F',u=60,y=34,car=1),dict(pos='O',u=50,y=22),dict(pos='O',u=48,y=46)],restA=OWN_A,
   D=[dict(pos='K',u=103,y=34),dict(pos='D',u=52,y=30),dict(pos='D',u=50,y=40)],restD=BEHIND_D),
   check=lambda d:(sum(v for k,v in d.items() if k in('top sürme','kaleye koşu'))>=.7,"top sürme/kaleye koşu ≥ %70"),
   check2=lambda d:(sum(v for k,v in d.items() if k.startswith('pas:geri'))<=.05,"geri pas ≤ %5")),
 dict(ad='2. Kaleciyle karşı karşıya',spec=dict(tr=.5,
   A=[dict(pos='F',u=91,y=34,car=1),dict(pos='O',u=80,y=25)],restA=OWN_A,
   D=[dict(pos='K',u=102.5,y=34),dict(pos='D',u=84,y=31),dict(pos='D',u=83,y=38)],restD=BEHIND_D),
   check=lambda d:(d.get('şut',0)+d.get('top sürme',0)+d.get('kaleye koşu',0)>=.9,"şut ya da kaleye sürme ≥ %90"),
   check2=lambda d:(sum(v for k,v in d.items() if k.startswith('pas:geri'))<=.03,"geri pas ≤ %3")),
 dict(ad='3. Boşta ve daha avantajlı arkadaş',spec=dict(
   A=[dict(pos='O',u=99,y=14,car=1),dict(pos='F',u=95,y=33),dict(pos='F',u=84,y=45)],restA=dict(K=[10,34],o=[[60,20],[60,48],[55,34],[50,10],[50,58],[45,30],[45,40]]),
   D=[dict(pos='K',u=103,y=30),dict(pos='D',u=100.5,y=15.5),dict(pos='D',u=99,y=26),dict(pos='D',u=96,y=44),dict(pos='D',u=90,y=50),dict(pos='O',u=86,y=30),dict(pos='O',u=84,y=38)],
   restD=dict(K=[103,34],o=[[78,20],[76,45],[70,34]])),
   check=lambda d:(sum(v for k,v in d.items() if k.startswith('pas:') and ':F' in k)>=.5,"boştaki forvete pas ≥ %50"),
   check2=lambda d:(d.get('şut',0)<=.25,"dar açıdan şut ≤ %25")),
 dict(ad='4a. Bire bir: teknik ve hızlı kanat',spec=dict(
   A=[dict(pos='O',u=76,y=7,car=1,a=dict(tek=18,hiz=17,pas=10)),dict(pos='D',u=60,y=8)],restA=dict(K=[10,34],o=[[55,30],[50,45],[45,20],[40,34],[62,40],[66,52],[35,50]]),
   D=[dict(pos='K',u=103,y=34),dict(pos='D',u=79.5,y=8,a=dict(tkl=9,hiz=10,poz=10)),dict(pos='D',u=99,y=31),dict(pos='D',u=99,y=39),dict(pos='D',u=90,y=56)],
   restD=dict(K=[103,34],o=[[80,40],[76,48],[72,30],[68,40],[64,50],[60,25]])),
   check=lambda d:(d.get('adam geçme',0)>=.2,"adam geçme ≥ %20 (arkasında örtü yok)")),
 dict(ad='4b. Aynı durum: teknik olarak zayıf kanat',spec=dict(
   A=[dict(pos='O',u=76,y=7,car=1,a=dict(tek=7,hiz=8,pas=10)),dict(pos='D',u=60,y=8)],restA=dict(K=[10,34],o=[[55,30],[50,45],[45,20],[40,34],[62,40],[66,52],[35,50]]),
   D=[dict(pos='K',u=103,y=34),dict(pos='D',u=79.5,y=8,a=dict(tkl=9,hiz=10,poz=10)),dict(pos='D',u=99,y=31),dict(pos='D',u=99,y=39),dict(pos='D',u=90,y=56)],
   restD=dict(K=[103,34],o=[[80,40],[76,48],[72,30],[68,40],[64,50],[60,25]])),
   check=lambda d:(d.get('adam geçme',0)<=PREV.get('4a',1)-.08,"adam geçme, teknik kanattan en az 8 puan az")),
 dict(ad='5. Yoğun baskı altında stoper',spec=dict(
   A=[dict(pos='D',u=12,y=30,car=1),dict(pos='K',u=3,y=34),dict(pos='D',u=13,y=52),dict(pos='O',u=30,y=12),dict(pos='O',u=34,y=40)],restA=dict(K=[3,34],o=[[40,25],[45,50],[50,34],[55,20],[55,48],[48,8]]),
   D=[dict(pos='F',u=13.5,y=31.5),dict(pos='F',u=10.5,y=28.5),dict(pos='O',u=18,y=40)],restD=dict(K=[103,34],o=[[28,20],[30,45],[36,30],[40,50],[45,15],[50,34],[55,25]])),
   check=lambda d:(d.get('adam geçme',0)+d.get('top sürme',0)<=.05,"adam geçme/top sürme ≤ %5"),
   check2=lambda d:(d.get('şut',0)==0,"şut yok")),
 dict(ad='6. Ceza sahasında sırtı dönük forvet',spec=dict(nf=1,
   A=[dict(pos='F',u=95,y=34,car=1),dict(pos='O',u=84,y=28),dict(pos='O',u=82,y=44)],restA=dict(K=[10,34],o=[[60,20],[60,48],[55,34],[50,10],[50,58],[45,30],[70,34]]),
   D=[dict(pos='K',u=103,y=34),dict(pos='D',u=96.5,y=34.5),dict(pos='D',u=97,y=27),dict(pos='D',u=97,y=42),dict(pos='O',u=90,y=36)],
   restD=dict(K=[103,34],o=[[96,50],[90,22],[86,52],[80,30],[78,40],[75,20]])),
   check=lambda d:(d.get('şut',0)<=.3,"şut ≤ %30"),
   check2=lambda d:(sum(v for k,v in d.items() if k.startswith('pas:'))>=.4,"geri/yana bırakma pası ≥ %40")),
 dict(ad='7. Sayısal üstünlükle kontra (3’e 2)',spec=dict(tr=.8,
   A=[dict(pos='O',u=56,y=34,car=1),dict(pos='F',u=62,y=18),dict(pos='F',u=63,y=50)],restA=OWN_A,
   D=[dict(pos='K',u=102,y=34),dict(pos='D',u=76,y=28),dict(pos='D',u=78,y=42)],restD=BEHIND_D),
   check=lambda d:(sum(v for k,v in d.items() if k in('top sürme','kaleye koşu') or k.startswith('pas:ileri'))>=.85,"ileri oyun ≥ %85"),
   check2=lambda d:(sum(v for k,v in d.items() if k.startswith('pas:geri'))<=.05,"geri pas ≤ %5")),
 dict(ad='8. Şut açısı kapalı hücumcu',spec=dict(
   A=[dict(pos='F',u=82,y=34,car=1),dict(pos='O',u=78,y=20),dict(pos='O',u=76,y=48)],restA=dict(K=[10,34],o=[[60,20],[60,48],[55,34],[50,10],[50,58],[45,30],[68,34]]),
   D=[dict(pos='K',u=103,y=34),dict(pos='D',u=84.5,y=33.5),dict(pos='D',u=85.5,y=36),dict(pos='D',u=88,y=31),dict(pos='O',u=80,y=37)],
   restD=dict(K=[103,34],o=[[92,22],[92,46],[84,24],[84,46],[74,30],[72,42]])),
   check=lambda d:(d.get('şut',0)<=.2,"şut ≤ %20")),
]
PREV={}
JS=r'''([specs,n])=>{const m=window.__mm;m.newGame(0,true);const G=m.G,D1=G.T.map((t,i)=>i).filter(i=>G.T[i].div==1);
 return specs.map(sp=>{const M=m.newMatch(D1[0],D1[5]);m.step(M,null);return m.geoTest(M,sp,n)})}'''
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch();pg=await b.new_page();pg.set_default_timeout(0);errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.route('**/fonts.googleapis.com/**',lambda r:r.abort());await pg.goto('file://'+PAGE)
        R=await pg.evaluate(JS,[[s['spec'] for s in S],N]);ok=0;tot=0
        PREV['4a']=R[3]['dağılım'].get('adam geçme',0)
        for s,r in zip(S,R):
            d=r['dağılım'];print('\n=== '+s['ad']);print('  seçimler: '+', '.join(f'{k} %{100*v:.0f}' for k,v in sorted(d.items(),key=lambda x:-x[1])))
            for ck in ('check','check2'):
                if ck in s:
                    good,txt=s[ck](d);tot+=1;ok+=good;print(f'  {"OK   " if good else "SAPMA"} {txt}')
            L=r['günlük']
            if L:
                print(f"  durum: top {L['top']} bölge {L['bölge']} geçiş {L['geçiş']} sırtı dönük {L['sırtıDönük']} | yakın rakipler {', '.join(str(x['m'])+' m' for x in L['yakınRakipler'])}")
                print(f"  seçilen (ilk karar): {L['seçilen']} — {L['neden']}")
                for o in L['seçenekler'][:(40 if LOG else 7)]:
                    el=o.get('elendi');print(f"    {'×' if el else '·'} {o['seçenek'][:48]:48s} başarı {o['başarı'] if o['başarı'] is not None else '-':>6} değer {o['sonrakiDeğer'] if o['sonrakiDeğer'] is not None else '-':>7} fayda {o['fayda'] if o['fayda'] is not None else '-':>8}"+(f"  [{el}]" if el else '')+(f"  {json.dumps(o['ayrıntı'],ensure_ascii=False)}" if LOG and o.get('ayrıntı') else ''))
        print(f'\n{ok}/{tot} kontrol geçti. Sayfa hataları: {errs[:3] if errs else "yok"}')
        await b.close()
asyncio.run(main())

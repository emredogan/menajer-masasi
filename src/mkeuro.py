import json,re
CL={ # gerçek ad: (oyundaki ad, kısa, renk1, renk2)
'Arsenal FC':('Kuzey Londra','KLN','#db0007','#ffffff'),'Aston Villa':('Birmingham Villa','BVL','#7a003c','#95bfe5'),'Bradford City':('Bradford','BRD','#7a263a','#f9b231'),
'Charlton Athletic':('Güney Londra','GLN','#d4021d','#ffffff'),'Chelsea FC':('Batı Londra','BLN','#034694','#ffffff'),'Coventry City':('Coventry','CVT','#6cabdd','#ffffff'),
'Derby County':('Derby','DRB','#ffffff','#111111'),'Everton FC':('Merseyside Mavi','MRM','#003399','#ffffff'),'Ipswich Town':('Suffolk','SUF','#0033a0','#ffffff'),
'Leeds United':('Yorkshire Beyaz','YRB','#ffffff','#1d428a'),'Leicester City':('Leicester','LEI','#003090','#fdbe11'),'Liverpool FC':('Merseyside Kırmızı','MRK','#c8102e','#ffffff'),
'Manchester City':('Manchester Mavi','MNM','#6cabdd','#ffffff'),'Manchester United':('Manchester Kırmızı','MNK','#da291c','#ffffff'),'Middlesbrough FC':('Teesside','TEE','#e21a23','#ffffff'),
'Newcastle United':('Tyneside','TYN','#111111','#ffffff'),'Southampton FC':('Hampshire','HAM','#d71920','#ffffff'),'Sunderland AFC':('Wearside','WEA','#eb172b','#ffffff'),
'Tottenham Hotspur':('Kuzey Londra Beyaz','KLB','#ffffff','#132257'),'West Ham United':('Doğu Londra','DLN','#7a263a','#1bb1e7'),
'Real Madrid':('Madrid Beyaz','MDB','#ffffff','#febe10'),'FC Barcelona':('Katalonya','KTL','#004d98','#a50044'),'Deportivo La Coruña':('Galiçya','GLÇ','#0067b1','#ffffff'),
'Valencia CF':('Valensiya','VLN','#ffffff','#111111'),'RCD Mallorca':('Mayorka','MYR','#e20613','#111111'),'Celta Vigo':('Vigo','VİG','#8ac3ee','#ffffff'),
'Villarreal CF':('Kastellon Sarı','KSS','#ffe667','#005187'),'Málaga CF':('Malaga','MLG','#0a74bf','#ffffff'),'Espanyol Barcelona':('Barselona Mavi','BRM','#0071b9','#ffffff'),
'CD Alavés':('Vitoria','VİT','#0761af','#ffffff'),'Athletic Bilbao':('Bask Kırmızı','BSK','#ee2523','#ffffff'),'CA Osasuna':('Navarra','NAV','#d91a21','#0a346f'),
'CD Numancia':('Soria','SOR','#ffffff','#e4002b'),'Racing Santander':('Kantabriya','KNT','#ffffff','#00843d'),'Rayo Vallecano':('Vallecas','VLC','#ffffff','#e53027'),
'Real Oviedo':('Asturya','AST','#0055a4','#ffffff'),'Real Sociedad':('San Sebastián','SSB','#0067b1','#ffffff'),'Real Valladolid':('Valladolid','VLD','#921b88','#ffffff'),
'Real Zaragoza':('Aragon','ARG','#ffffff','#0d47a1'),'UD Las Palmas':('Kanarya','KNR','#ffe400','#0057a8'),
'AS Roma':('Roma Sarı-Kırmızı','RSK','#8e1f2f','#f0bc42'),'Juventus':('Torino Beyaz-Siyah','TBS','#ffffff','#111111'),'Lazio Roma':('Roma Mavi','RMV','#87d8f7','#ffffff'),
'Parma AC':('Emilia','EMİ','#ffd700','#1b3c8c'),'Inter':('Milano Mavi-Siyah','MMS','#0068a8','#111111'),'AC Milan':('Milano Kırmızı-Siyah','MKS','#fb090b','#111111'),
'Atalanta':('Bergamo','BRG','#1e71b8','#111111'),'Bologna FC':('Bolonya','BOL','#a21c26','#1a2f48'),'AC Perugia':('Umbria','UMB','#ed1c24','#ffffff'),
'ACF Fiorentina':('Floransa','FLR','#482e92','#ffffff'),'AS Bari':('Puglia','PGL','#ffffff','#e2001a'),'Brescia Calcio':('Brescia','BRS','#0047ab','#ffffff'),
'Hellas Verona':('Verona','VRN','#002f6c','#ffd200'),'Reggina Calcio':('Kalabriya','KLR','#8b1c31','#ffffff'),'SSC Napoli':('Napoli','NAP','#12a0d7','#ffffff'),
'Udinese Calcio':('Friuli','FRL','#ffffff','#111111'),'US Lecce':('Salento','SLN','#ffd200','#e2001a'),'Vicenza Calcio':('Veneto','VNT','#ffffff','#e2001a'),
'Bayern München':('Münih Kırmızı','MÜK','#dc052d','#ffffff'),'FC Schalke 04':('Gelsenkirchen','GLS','#004d9d','#ffffff'),'Borussia Dortmund':('Ruhr Sarı','RHS','#fde100','#111111'),
'Bayer Leverkusen':('Rheinland','RHL','#e32221','#111111'),'Hertha BSC':('Berlin','BRL','#005ca9','#ffffff'),'SC Freiburg':('Breisgau','BRİ','#ffffff','#e2001a'),
'VfL Wolfsburg':('Aşağı Saksonya','AŞS','#65b32e','#ffffff'),'Werder Bremen':('Hansestadt','HNS','#1d9053','#ffffff'),'FC Kaiserslautern':('Pfalz','PFZ','#e2001a','#ffffff'),
'FC Köln':('Köln','KÖL','#ffffff','#ed1c24'),'Eintracht Frankfurt':('Frankfurt','FRK','#e1000f','#111111'),'Energie Cottbus':('Lusatya','LUS','#e2001a','#ffffff'),
'Hamburger SV':('Hamburg','HMB','#ffffff','#0a3f86'),'Hansa Rostock':('Baltık','BLT','#004b9b','#ffffff'),'SpVgg Unterhaching':('Münih Güney','MÜG','#e2001a','#0053a0'),
'TSV 1860 München':('Münih Mavi','MÜM','#6eb4e6','#ffffff'),'VfB Stuttgart':('Swabya','SWB','#ffffff','#e32219'),'VfL Bochum':('Bochum','BCH','#005ca9','#ffffff'),
'FC Nantes':('Nantes','NNT','#fcd405','#00953c'),'Olympique Lyon':('Lyon','LYN','#ffffff','#14387f'),'Lille OSC':('Flandr','FLN','#e01e13','#ffffff'),
'Girondins Bordeaux':('Gironde','GRD','#001b50','#ffffff'),'CS Sedan':('Ardennes','ARD','#008f4c','#e2001a'),'Paris Saint-Germain':('Paris','PRS','#004170','#da291c'),
'Stade Rennes':('Bretanya','BRT','#e2001a','#111111'),'SC Bastia':('Korsika','KRS','#0055a4','#ffffff'),'AS Monaco':('Monako','MNC','#e2001a','#ffffff'),
'Olympique Marseille':('Provence','PRV','#ffffff','#2faee0'),'AJ Auxerre':('Burgonya','BUR','#ffffff','#0055a4'),'RC Lens':('Artois','ART','#ffd200','#e2001a'),
'EA Guingamp':('Guingamp','GNG','#e2001a','#111111'),'ESTAC Troyes':('Şampanya','ŞMP','#0055a4','#ffffff'),'FC Metz':('Lorraine','LRN','#8b1c31','#ffffff'),
'AS Saint-Étienne':('Loire Yeşil','LRY','#009639','#ffffff'),'RC Strasbourg':('Alsas','ALS','#0055a4','#ffffff'),'Toulouse FC':('Toulouse','TLS','#5b2d8e','#ffffff')}
PTS={'Atalanta':44,'Bologna FC':43,'Brescia Calcio':44,'ACF Fiorentina':43,'AC Perugia':42,'AC Milan':49,'Inter':51,'Parma AC':56}
KEEP={'Rio Ferdinand':'West Ham United','Steve Staunton':'Liverpool FC','Alun Armstrong':'Middlesbrough FC','Chris Makin':'Sunderland AFC','Matty Jones':'Leeds United',
'Billy McKinlay':'Bradford City','Jordi Cruyff':'CD Alavés','Robbie Keane':'Inter','Pauleta':'Girondins Bordeaux','Stéphane Dalmat':'Paris Saint-Germain',
'Kaba Diawara':'Paris Saint-Germain','Tomasz Kłos':'AJ Auxerre','Sebastien Schemmel':None}
DROP={'Oktay Derelioğlu','Erol Bulut','Sebastien Schemmel'}
lgs=[];cur=None;club=None
for ln in open('src/euro_raw.txt',encoding='utf8'):
    ln=ln.strip()
    if not ln:continue
    if ln[0]=='#':c,n=ln[1:].split('|');cur=[c,n,[]];lgs.append(cur);continue
    if ln[0]=='@':nm,p=ln[1:].split('|');club=[nm,PTS.get(nm,int(p)),[]];cur[2].append(club);continue
    n,pos,y,r=ln.split('|');club[2].append((n,pos,int(y),int(r)))
seen={};out=[];tot=0
for c,ln,cls in lgs:
    L=[]
    for nm,pts,pl in cls:
        o=CL[nm];ros=[]
        for n,pos,y,r in pl:
            if n in DROP:continue
            if n in KEEP and KEEP[n]!=nm:continue
            if n in seen and n not in KEEP:continue
            seen[n]=nm;ros.append(f"{n}|{pos}|{y%100:02d}|{r}")
        tot+=len(ros);L.append([o[0],o[1][:3],o[2],o[3],pts,';'.join(ros)])
    out.append([c,ln,L])
open('src/euro.js','w',encoding='utf8').write('const EURO='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';\n')
print(tot,len(open('src/euro.js').read()))

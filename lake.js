const worldW=2560,worldH=1200,zoom=4
const dockX=272,dockY=528,dockScale=.5
const scaleMap=640/1440,units=4,dxDock=(dockX+108*dockScale+10)/scaleMap,dyDock=(dockY+152*dockScale)/scaleMap
let camX=0,camY=0
function follow(dt){
 let k=dt?1-Math.exp(-7*dt):1
 camX+=(clamp(bx*scaleMap-320,0,worldW-640)-camX)*k
 camY+=(clamp(by*scaleMap-165,0,worldH-300)-camY)*k
}
let lakeId=0
const pineSecrets=[
 {x:85,y:197,end:278,i:0,name:'Copper Queen',lb:12.65},
 {x:1370,y:476,end:1140,i:3,name:'Old Sawtooth',lb:16.4}
]
// Pool coordinates and the open-water end of each winding approach, in metres.
const hideouts=[pineSecrets,[
 {x:91,y:258,end:283,i:0,name:'Mossback',lb:14.8},
 {x:1365,y:435,end:1168,i:3,name:'Reed Ripper',lb:19.5},
 {x:1360,y:235,end:1130,i:5,name:'Speckled King',lb:4.25}
],[
 {x:79,y:223,end:321,i:1,name:'Bronzeback',lb:10.6},
 {x:1383,y:523,end:1150,i:4,name:'Ghost Eye',lb:13.8},
 {x:83,y:486,end:330,i:3,name:'Timberwolf',lb:23.2}
],[
 {x:82,y:236,end:315,i:5,name:'Snowflake',lb:5.75},
 {x:1369,y:489,end:1140,i:4,name:'Frost Fang',lb:17.1},
 {x:1367,y:178,end:1130,i:3,name:'Whiteout',lb:28.6}
],[
 {x:82,y:482,end:320,i:2,name:'Cinder Spot',lb:13.45},
 {x:1368,y:209,end:1130,i:3,name:'Hellbender',lb:36.9},
 {x:718,y:367,end:900,i:0,name:'The Sovereign',lb:24.94}
]]
let secrets=hideouts[0]
function hiddenWater(x,y,d){
 for(let s of secrets){
 let dx=x-s.x,dy=y-s.y
 if(abs(dx)>max(50,abs(s.end-s.x))||abs(dy)>70)continue
 let pool=.52*(1-Math.sqrt((dx/49)**2+(dy/39)**2))
 let edge=abs(y-creek(s,x))
 let canal=dx*(x-s.end)<=0?.23*(1-edge/16):-1
 d=max(d,pool,canal)
 }
 return d
}
const frostIslands=[[321,345,43,24],[406,214,53,17],[538,370,70,30],[761,258,81,22],[681,498,39,23],[860,395,88,19],[994,192,55,26],[1144,402,63,33],[1194,269,30,18]]
const emberIslands=[[332,439,55,32],[497,249,35,33],[648,523,38,26],[848,198,49,28],[1001,481,45,34],[1160,328,34,48],[403,316,22,20],[1040,274,25,18]]
const rockyIslands=()=>[graniteIslands,frostIslands,emberIslands][lakeId-2]
function creek(s,x){return s.y+23*sin((x-s.x)/37)+8*sin((x-s.x)/17)}
// Keep an unbroken passage between the western and eastern shield basins.
function shieldPass(x){return 369+44*sin((x-610)/88)+15*sin(x/38)}
function basin(X,Y){
 let x=X/zoom,y=Y/zoom
 let u=x+13*sin(y/34)+6*cos(y/11)+2*sin(x/5+y/4),v=y+14*cos(x/49)+7*sin(x/18)+2*cos(y/4+x/6)
 function bay(a,b,w,h){return 1-Math.sqrt(((u-a)/w)**2+((v-b)/h)**2)}
 if(lakeId>=3){
 let ice=lakeId===3
 u=x+8*sin((y-340)/21)+4*sin((y-340)/6)
 v=y+9*sin((x-170)/32)+4*cos(x/9)+2*sin(x/4)
 let d
 if(ice){
 // Staggered shelves separating long arms of the fjord.
 d=max(bay(469,340,301,180),bay(495,202,247,90),bay(622,508,365,115),
  bay(805,337,262,208),bay(1010,216,271,112),bay(1061,451,222,152))
 d=min(d,-bay(539,289,121,31),-bay(970,522,124,27),-bay(802,118,69,84))
 }else{
 // A circular volcanic plug surrounds the flooded vent at its heart.
 d=max(bay(733,360,562,259),bay(352,440,136,120),bay(1108,238,164,105))
 d=min(d,-bay(718,367,148,112)*.85,-bay(468,125,75,83),-bay(1118,580,94,119))
 }
 for(let island of rockyIslands())d=min(d,-bay(...island)*.57)
 d=hiddenWater(x,y,d)
 if(d<=0)return d*8
 let cut=ice?cos(y/22+x/86):sin(hypot((x-718)*.7,y-367)/18)
 return clamp(d*(ice?17:21)+min(1,d*6)*(1.6+cut),.12,11.42)
 }
 if(lakeId===2){
 // Glacial cuts and strings of long, narrow granite islands.
 u=x+8*sin((y-340)/17)+3*sin((y-340)/6)+3*sin((y-340)/3)
 v=y+14*sin((x-170)/43)+5*sin(x/9)+2*sin(x/4)
 let d=max(bay(454,343,286,211),bay(334,229,132,110),bay(631,478,319,163),
  bay(824,312,299,198),bay(1101,400,263,214),bay(1188,226,165,104))
 d=min(d,-bay(410,552,38,93),-bay(683,162,49,122),-bay(1187,594,41,148))
 for(let [a,b,w,h] of graniteIslands){
 let dx=(u-a+.39*(v-b))/w,dy=(v-b)/h
 d=min(d,(Math.sqrt(dx*dx+dy*dy)-1)*.42)
 }
 if(x>=374&&x<=1140)d=max(d,.31*(1-abs(y-shieldPass(x))/26))
 d=hiddenWater(x,y,d)
 if(d<=0)return d*9
 let trench=sin(x/79+y/117)+.5*cos(y/27)
 return clamp(d*(18+4*trench)+min(1,d*5)*1.75,.12,11.42)
 }
 if(lakeId===1){
 // Broad west flats, a narrow waist and a winding eastern reed basin.
 u=x+6*sin(y/32)+3*cos(y/11);v=y+9*sin(x/51)+4*sin(x/13)
 let d=max(bay(476,340,313,176),bay(763,450,282,147),bay(1060,355,237,240),bay(583,195,132,84))
 d=min(d,-bay(690,517,98,121),-bay(982,209,82,112))
 for(let island of meadowIslands)d=min(d,-bay(...island)*.5)
 d=hiddenWater(x,y,d)
 if(d<=0)return d*6
 let trough=y-374-70*sin((x-544)/103)
 return max(.12,d*3.65+min(1,d*4)*3.6*Math.exp(-trough*trough/1800)-.4*sin(x/29)*sin(y/24)*min(1,d*8))
 }
 let d=max(bay(719,390,555,265),bay(408,296,248,159),bay(1055,337,254,204),bay(1000,494,299,132),bay(540,492,287,127),bay(728,230,153,120))
 d=min(d,-bay(193,449,180,61),-bay(885,109,97,99),-bay(543,181,70,49),-bay(1227,409,106,48),-bay(795,644,111,79),-bay(501,383,72,38)*.6,-bay(921,305,49,27)*.6)
 for(let [a,b,w,h] of islands)d=min(d,-bay(a,b,w,h)*.45)
 d=hiddenWater(x,y,d)
 if(d<=0)return d*8
 // A gently winding central channel, feeder troughs and raised gravel shelves.
 let channel=390+52*sin((x-350)/149)+16*sin(x/54)
 let deep=Math.exp(-((x-744)**2/116000+(y-channel)**2/4100))
 let shelf=0
 for(let [a,b] of humps)shelf+=3.4*Math.exp(-((x-a)**2/2550+(y-b)**2/930))
 return min(11.6,max(.12,d*(6+sin(x/58)+cos(y/37))+deep*7*min(1,d*4)-shelf*min(1,d*1.7)))
}
const graniteIslands=[[293,342,23,61],[381,221,20,48],[534,268,37,69],[579,412,13,25],
 [470,468,14,37],[613,542,35,52],[696,430,26,79],[754,314,10,30],[844,253,37,99],
 [891,481,28,63],[979,341,15,56],[1050,442,40,84],[1121,253,16,58],[1254,349,27,80],
 [1216,452,12,23],[789,542,17,21],[945,203,23,26],[347,412,13,23]]
const meadowIslands=[[424,294,32,48],[556,384,59,23],[859,443,43,32],[1108,353,32,64],[1165,490,46,28]]
const humps=[[394,296],[598,475],[746,308],[875,420],[1093,351],[1004,539],[615,222]]
const islands=[[350,292,49,34],[625,255,34,56],[765,493,41,29],[1097,290,44,24],[1030,505,36,48],[540,544,42,19],[413,491,28,21],[858,384,18,14],[1161,227,26,36]]
const depth=(a,b)=>a<0||b<80*zoom||a>1440*zoom||b>670*zoom?-1:basin(a,b)
const bottomAt=(a,b)=>clamp(depth(a,b)+.58,.72,12)
function surface(w=worldW,h=worldH){
 let layer=document.createElement('canvas')
 layer.width=w;layer.height=h
 let ctx=layer.getContext('2d');ctx.imageSmoothingEnabled=false;
 return ctx
}
function reeds(a,b){
 for(let j=-4;j<5;j++){
 let h=3+floor(rnd()*7);line(a+j,b,a+j*1.5,b-h,j%2?'#536429':'#a4bf43')
 if(j%3===0)rect(a+j*1.5,b-h-2,2,3,'#8a4927')
 }
}
let {terrain,forest,shadows,structure,foam,features,rockBounds,coverGrid,waveCells,chart}=buildLake(0)
function switchLake(id){
 if(id===lakeId)return
 lakeId=id;secrets=hideouts[id]
 ;({terrain,forest,shadows,structure,foam,features,rockBounds,coverGrid,waveCells,chart}=buildLake(id))
 surveyDay=0;resetSounder()
}
function buildLake(id){
 const grass=id===1,north=id>=2,ice=id===3,ember=id===4
 let priorSeed=seed
 seed=[749,2731,5197,8301,11237][id]
 const sandy=(a,b)=>sin(a/101+b/149)+.42*cos(b/47-a/115)>.32
 const beach=['#889e41','#b7b657','#d6b662','#edc477','#ffdb94','#ffe7ac','#ece29a','#bdd793','#81c68b']
 const terrain=surface(),forest=surface(),shadows=surface(),structure=surface(),foam=[],features=[]
pen=terrain
const shore=ice?['#c0d9ed','#e2eff7','#fbffff','#d8f6ff','#90c3e3','#72abcb','#cdf7ff','#8fdaef','#62c7e5','#42abd3','#348fbf','#3274ab','#325b94','#2d477c','#263463','#1b2849','#151e3e']:
 ember?['#422638','#62333c','#863c35','#ba5134','#e5863b','#ffcc65','#cbd27b','#6cd9a6','#2ec6a1','#18a89a','#128e92','#167686','#215876','#2d4667','#313559','#272545','#1a1831']:north?['#284238','#41524b','#69716b','#8c8980','#b1a898','#d6cdbc','#b7d5ce','#86c5c9','#5aaebe','#4595ab','#3886a4','#297497','#21648b','#1e547d','#19446d','#17365c','#112849']:grass?['#738e3e','#91aa48','#a5bd52','#bec860','#d4ce76','#ebde92','#c4d97f','#90cd7a','#62be8b','#41ae8c','#30998a','#208784','#1c7175','#185f69','#174f62','#174352','#163844']: ['#294833','#55753e','#94a83e','#d8b458','#ffd181','#ffe5a7','#bdda8f','#7acf9d','#4bbca6','#30aaa8','#259aa5','#19899c','#17748e','#165e7e','#194f70','#183f60','#173551']
const levels=[-.95,-.57,-.29,-.16,-.07,0,.23,.49,.85,1.32,1.9,2.7,3.65,5,7,9]
for(let b=0;b<worldH;b+=2)for(let a=0;a<worldW;a+=2){
 let d=basin(a/scaleMap,b/scaleMap),j=0
 while(j<levels.length&&d>levels[j])j++
 let ramp=grass&&j<9&&sandy(a,b)?beach:shore
 rect(a,b,2,2,ramp[j])
 if(j>0&&d-levels[j-1]<.11&&((a+b)&2))fleck(a,b,1,.5,ramp[j-1])
 if(rnd()<.085)fleck(a,b+.5,d>0?round(rnd()*7)*.5+.5:1,.5,rnd()<.6?'#fffcca38':'#0e49342a')
 if(d>0&&d<.16&&rnd()<.42)foam.push([a,b,rnd()*tau])
}
pen=forest
function tree(a,b,s){
 let autumn=rnd()<.22
 let [dark,low,mid,hi]=ice?(autumn?['#1a3550','#375775','#678eac','#b2dcf7']:['#385273','#719bbd','#bed8f5','#fbffff']):
 ember?(autumn?['#461c2e','#922835','#e85029','#ffbe42']:['#261c32','#41223f','#763047','#c35139']):north?(autumn?['#102f37','#224a50','#43736a','#96aa79']:['#102834','#143e40','#226057','#508870']):autumn?['#713d27','#bb5525','#e89132','#ffcb46']:rnd()<.55?['#143d35','#236044','#428243','#84a846']:['#173835','#1b5141','#296e4d','#62a35b']
 disc(a,b,s+1,3,'#192e2fa0');rect(a-1,b-s,3,s,'#4e2b21')
 for(let j=0;j<3;j++){
 let y0=b-3-j*s*.86,w=s-j*s*.17,h=w*1.55
 for(let k=0;k<h;k++){
 let r=round(w*(1-k/h)),v=y0-k
 rect(a-r,v,r*2+1,1,dark)
 if(k>2){rect(a-r,v,r*1.55+1,1,low);rect(a-r,v,r*.86+1,1,mid);if(k%4>1||k>h-4)rect(a-r,v,r*.65+1,1,hi)
 if(k%2===0){fleck(a-r-1,v,2,.5,hi);fleck(a+r*.35,v,r*.5,.5,dark)}
 if(r>3)fleck(a-r*.45+sin(v)*2,v+.5,1.5,.5,hi)}
 }
 }
}
// Record the same map stones that are drawn, including shoreline boulders.
const rockBounds=[]
function rock(a,b,s){
 if(id===2&&a>648&&a<2050&&abs(b-shieldPass(a/(zoom*scaleMap))*zoom*scaleMap)<32)return
 if(north&&hypot(a-343,b-604)<38)return
 // Reserve a narrow but navigable path through each rock gate.
 for(let stream of secrets){
 let k=zoom*scaleMap,x=a/k
 if(abs(x-stream.x)>254||abs(b/k-stream.y)>62)continue
 for(let j=-10;j<=10;j++){
 let u=x+j
 if((u-stream.x)*(u-stream.end)<=0&&hypot(j*k,creek(stream,u)*k-b)<Math.ceil(s)+11)return
 }
 }
 rockBounds.push({x:round(a),y:round(b),r:Math.ceil(s)})
 if(ember){
 let h=round(s*1.2)
 disc(a,b+2,s+1,s*.6,'#20182e')
 rect(a-s,b-h,2*s,h,'#261930');rect(a-s,b-h,s*.58,h,'#75404b')
 rect(a-s*.4,b-h,s*.61,h+1,'#462d45')
 disc(a,b-h,s,s*.5,'#a36558');disc(a,b-h+1,s*.85,s*.32,'#594359')
 if(s>5)line(a-s,b-h+1,a-1,b-h+3,'#f5974e')
 return
 }
 if(north){
 disc(a,b+2,s+1,s*.62,'#1c3643')
 disc(a,b,s,s*.71,'#515966');disc(a-1,b-1,s*.84,s*.53,'#929ca6')
 line(a-s*.7,b-1,a+s*.25,b-s*.55,'#d8d5c4',2)
 if(ice){
 disc(a,b-2,s*.94,s*.58,'#abcbe3');disc(a-1,b-3,s*.79,s*.46,'#f5ffff')
 }else if(s>4)line(a,b-s*.34,a+s*.33,b+1,'#616c78')
 return
 }
 disc(a+1,b+2,s+1,s*.55,'#23565a');disc(a,b,s,s*.65,'#655752');disc(a-1,b-1,s*.85,s*.5,'#9e9080');disc(a-s*.3,b-s*.25,s*.6,s*.35,'#d6c19c')
 for(let j=0;j<5;j++)fleck(a+cos(j*8)*s*.6,b+sin(j)*s*.36,1,.5,j%2?'#796f63':'#fff1bb')
 if(s>3)line(a,b-s*.4,a+1,b,'#877664')
}
// Cache the trees so the larger shoreline costs only one blit per pine.
const pines=Array.from({length:28},(_,i)=>{
 pen=surface(28,42);tree(14,38,4+i%7);return pen.canvas
})
pen=forest
for(let b=10;b<worldH+22;b+=6)for(let a=0;a<worldW;a+=7){
 let u=a+floor(rnd()*6),v=b+floor(rnd()*5),d=basin(u/scaleMap,v/scaleMap)
 if(north){
 if(d<-.65&&rnd()<(ice?.31:ember?.46:.89))forest.drawImage(pines[floor(rnd()*28)],u-14,v-38)
 else if(d<.3&&d>-.85&&rnd()<(ice?.28:id===2?.34:.56))rock(u,v,2+rnd()*5)
 else if(ice&&d<.18&&rnd()<.22)line(u,v,u+2+floor(rnd()*6),v-1,'#ffffff')
 else if(ember&&d<-.3&&rnd()<.2)line(u,v,u+4,v-2,'#ed6837')
 else if(!ice&&!ember&&d>0&&d<.4&&rnd()<.04)reeds(u,v)
 continue
 }
 if(grass){
 let sand=sandy(u,v)
 if(d<-.88&&rnd()<.035)forest.drawImage(pines[floor(rnd()*28)],u-14,v-38)
 else if(!sand&&d>-.19&&d<.48&&rnd()<.54)reeds(u,v)
 else if(d<0&&(d<-.95||!sand)){
 for(let j=-2;j<=2;j++)line(u+j,v,u+j*2,v-1-rnd()*4,j%2?'#647f36':'#baca58')
 if(rnd()<.09)rect(u,v-4,2,2,rnd()<.6?white:gold)
 }else if(sand&&d<.3)fleck(u,v,2+rnd()*4,1,d>0?'#ffefb2':'#fff1b878')
 continue
 }
 if(d<-.31&&rnd()<.82)forest.drawImage(pines[floor(rnd()*28)],u-14,v-38)
 else if(d<0&&d>-.15&&rnd()<.24)rock(u,v,2+rnd()*3)
 else if(d>0&&d<.35&&rnd()<.25)reeds(u,v)
}
// Cache silhouettes separately for the moving sun.
shadows.drawImage(forest.canvas,0,0)
shadows.globalCompositeOperation='source-in'
shadows.fillStyle='#0a213b';shadows.fillRect(0,0,worldW,worldH)
shadows.globalCompositeOperation='source-over'
pen=structure
function scatter(u,v,kind){
 let count=[17,3,9][kind],dir=rnd()*tau
 for(let j=0;j<count;j++){
 let r=j?Math.sqrt(rnd())*[30,21,23][kind]:0,t=rnd()*tau
 let x=u+cos(t)*r,y=v+sin(t)*r*.66
 if(depth(x,y)<.1)continue
 let a=x*scaleMap,b=y*scaleMap,s=.5+rnd()*.72
 if(kind===0){
 disc(a,b+1,3,2,'#1e6953');disc(a,b,3,2,j%3?'#8cbf43':'#bcd34b')
 fleck(a-2,b-1,3,.5,'#e7ee7b');line(a,b,a+3,b+1,'#2d7f52')
 if(j%6===0){rect(a-1,b-3,3,3,'#ed7995');rect(a-2,b-2,5,1,white)}
 }else if(kind===1){
 if(j===0){
 let ex=cos(dir)*16,ey=sin(dir)*11
 for(let k=0;k<4;k++)line(a-ex*.5,b-ey*.5+2-k,a+ex*.5,b+ey*.5+2-k,['#1b5147','#492f23','#956137','#e0a866'][k],2)
 line(a,b,a-ey*.55,b+ex*.55,'#724025',2)
 fleck(a,b,3,.5,tan)
 }else{
 rect(a-3,b-4,7,6,'#53332a');rect(a-2,b-3,2,5,'#a56c39')
 disc(a,b-4,3,2,tan);disc(a,b-4,2,1,'#824328')
 }
 }else{
 for(let m=0;m<8;m++)fleck(a+rnd()*11-5,b+rnd()*6-3,1.5,1,m%2?'#d1bf92':'#49655d')
 rock(a,b,s*3.9)
 }
 if(kind===1&&j===0){
 for(let step of [-.42,-.2,.2,.42]){
 let lu=x+step*16*cos(dir)/scaleMap,lv=y+step*11*sin(dir)/scaleMap
 if(depth(lu,lv)>.08)features.push({u:lu,v:lv,kind,s:.54,phase:dir,log:true})
 }
 }
 features.push({u:x,v:y,kind,s,phase:rnd()*tau,log:kind===1&&j===0})
 }
}
const patches=[]
function patch(u,v,k){patches.push({u,v,k});scatter(u,v,k)}
for(let [u,v] of north?[[255,310],[461,360],[704,512],[942,390],[1192,317]]:grass?[[510,335],[876,411],[1080,470]]:humps)if(depth(u*zoom,v*zoom)>.1)patch(u*zoom,v*zoom,2)
for(let s of secrets){
 let sign=Math.sign(s.end-s.x)
 for(let j=0;j<6;j++){
 let x=s.x+sign*(56+j*21),y=creek(s,x)+(j%2?-9:9)
 rock(x*zoom*scaleMap,y*zoom*scaleMap,6)
 features.push({u:x*zoom,v:y*zoom,kind:2,s:1.35,phase:j})
 }
 patch(s.x*zoom,(s.y-6)*zoom,s.i===0?0:1)
}
for(let j=0;j<42000&&patches.length<620;j++){
 let u=(35+rnd()*1380)*zoom,v=(100+rnd()*554)*zoom,d=depth(u,v)
 if(d<.22||d>(north?3.3:1.74)||hypot(u-358/scaleMap,v-603/scaleMap)<150||secrets.some(s=>abs(v/zoom-s.y)<60&&abs(u/zoom-s.x)<240)||patches.some(p=>hypot(u-p.u,v-p.v)<62))continue
 let edge=[[28,0],[-28,0],[0,28],[0,-28]].some(([a,b])=>depth(u+a,v+b)<.1)
 let kind=ice?(rnd()<.52?2:1):north?(rnd()<.63?2:rnd()<.91?1:0):grass?(rnd()<.78?0:rnd()<.6?1:2):edge&&rnd()<.58?1:d<1.05?0:rnd()<.5?2:1
 patch(u,v,kind)
}
// Small island margins have alternating pad beds and deadwood.
for(let [cx,cy] of north?rockyIslands():grass?meadowIslands:[[501,383],[921,305],...islands]){
 for(let j=0;j<8;j++){
 let a=tau*j/8
 for(let r=20;r<=400;r+=3){
 let u=cx*zoom+cos(a)*r,v=cy*zoom+sin(a)*r
 if(depth(u,v)<.35)continue
 if(!patches.some(p=>hypot(u-p.u,v-p.v)<48))patch(u,v,north?1+j%2:j%2)
 break
 }
 }
}
// Index dense structure once so the daily fish survey only checks nearby cover.
const coverGrid=new Map()
for(let o of features){
 let key=floor(o.u/64)*100+floor(o.v/64)
 if(!coverGrid.has(key))coverGrid.set(key,[])
 coverGrid.get(key).push(o)
}
// Animation samples are fixed lake positions. Only their brightness and width change.
const waveCells=[]
for(let worldY=0;worldY<worldH;worldY+=12)for(let worldX=0;worldX<worldW;worldX+=14){
 let n=worldX*71+worldY*131
 let u=worldX+round(6+6*sin(n)),v=worldY+round(5+5*cos(n*.47))
 if(depth(u/scaleMap,v/scaleMap)>.25)waveCells.push([u,v,n%631])
}
const chart=surface(128,60)
for(let j=0;j<60;j++)for(let i=0;i<128;i++){
 let d=depth(i*20/scaleMap,j*20/scaleMap)
 chart.fillStyle=ice?(d<=0?'#c5e5f6':d<3?'#51a5c6':'#253966'):ember?(d<=0?'#773440':d<2?'#edab50':d<5?'#36bea2':'#202749'):north?(d<=0?'#455951':d<2?'#84c8c8':d<6?'#367da1':'#19365f'):d<=0?'#425535':d<1?'#64b598':d<4?'#27879a':'#215377'
 chart.fillRect(i,j,1,1)
}
pen=c
if(id||priorSeed!==749)seed=priorSeed
return {terrain,forest,shadows,structure,foam,features,rockBounds,coverGrid,waveCells,chart}
}
function closestCover(u,v,radius=20){
 let found=null
 for(let i=floor((u-radius)/64);i<=floor((u+radius)/64);i++)
 for(let j=floor((v-radius)/64);j<=floor((v+radius)/64);j++)
 for(let o of coverGrid.get(i*100+j)||[]){
 if(abs(o.u-u)>radius||abs(o.v-v)>radius)continue
 let d=hypot(o.u-u,o.v-v)
 if(d<radius){radius=d;found=o}
 }
 return found
}
const zones=['Lily pocket','Fallen timber','Gravel bar','Channel','Weed edge','Drop-off','Open water']
function zone(u,v){
 let obj=closestCover(u,v)
 if(obj)return obj.kind
 let d=bottomAt(u,v)
 if(abs(bottomAt(u+16,v)-bottomAt(u-16,v))+abs(bottomAt(u,v+16)-bottomAt(u,v-16))>2.4)return 5
 return d>=5?3:d<2?4:6
}
// The porch and dock share the same local coordinates as the usable pier.
function lodge(){
 let beam='#4e3026',cedar='#b96034',cream='#ffdc91'
 // Staggered board ends, joists and wet edges.
 rect(-40,145,148,16,ink)
 for(let j=0;j<29;j++){
 let a=-39+j*5
 rect(a,145,4,13,j%3?'#ae6236':'#d38446')
 rect(a,145,1,11,tan);rect(a,158,4,2,beam)
 rect(a+2,147+j%2,1,1,beam);rect(a+2,151+j%3,1,3,'#8a5030')
 }
 for(let u of [69,86,103])for(let v of [145,158]){
 disc(u,v+3,3,2,'#213834')
 rect(u-2,v-4,5,8,beam);rect(u-1,v-4,1,7,cedar)
 disc(u,v-4,3,2,ink);disc(u,v-5,2,1,cream);rect(u,v-5,1,1,rust)
 }
 // Three-quarter cedar walls and a recessed entry.
 rect(-38,107,91,42,ink)
 for(let j=0;j<10;j++){
 let v=109+j*4
 rect(-37,v,89,3,j%3?cedar:'#9b452b');rect(-37,v,87,1,'#e68c4e')
 for(let k=0;k<4;k++)rect(-36+(j*19+k*27)%82,v+1,5,1,'#773820')
 }
 for(let j=0;j<15;j++){
 let v=110-j
 rect(52+j,v,1,39, j%3?'#783c2a':'#532e26')
 rect(52+j,v+5,1,1,tan)
 }
 for(let u of [-29,27]){
 bevel(u,124,18,17,'#ffa735',beam,cream)
 rect(u+3,127,12,4,'#ffe889');rect(u+8,125,2,15,beam);rect(u+1,132,15,1,beam)
 rect(u-2,141,22,2,ink)
 }
 bevel(-2,122,18,27,pine,cream,beam)
 bevel(1,125,12,11,gold,ink,tan);rect(6,126,1,9,beam);rect(2,130,9,1,beam)
 rect(10,140,2,2,gold);rect(-5,148,24,3,tan)
 // Ridge, shingled slope, gable and brick flue.
 for(let j=0;j<29;j++){
 let l=-26-floor(j*.68),v=79+j
 rect(l-2,v,105,1,ink)
 rect(l,v,100,1,['#6e3329','#ad442a','#cb5c32','#e07b43'][j%4])
 for(let k=0;k<10;k++)rect(l+k*10+floor(j/4)%2*5,v,1,1,'#78382a')
 let wide=round(min(j,28-j)*1.21)
 rect(l+102,v,wide,1,'#572b28')
 if(wide>3)rect(l+103,v,wide-3,1,j%3?'#914328':'#bd6234')
 }
 line(74,79,81,94,ink,3);line(74,79,81,94,tan)
 line(81,94,56,108,ink,3);line(81,94,56,108,tan)
 rect(-46,107,104,5,ink);rect(-46,107,104,2,cream)
 rect(-27,77,103,3,beam);rect(-27,77,102,1,red)
 rect(46,68,11,22,beam)
 for(let j=0;j<5;j++){rect(47,69+j*4,9,3,'#ae5939');rect(50+j%2*3,69+j*4,1,3,rust)}
 rect(44,66,15,4,ink);rect(44,66,15,1,tan)
 // Painted cedar sign and porch posts.
 for(let a of [-37,-9,21,49]){
 rect(a,111,4,45,beam);rect(a,112,1,42,cream);rect(a-1,151,6,5,ink)
 }
 bevel(-40,106,95,16,'#663022',cream,beam)
 for(let a of [-38,45]){
 rect(a,108,8,12,ui.navy);rect(a+2,112,5,2,white);rect(a+3,111,2,5,white)
 }
 rect(-30,108,75,2,'#de3833');rect(-30,118,75,2,'#de3833')
 mid('Bait + Tackle',7,110,white)
 for(let a of [-37,21]){
 rect(a,146,30,3,beam);rect(a,146,30,1,tan)
 for(let j=0;j<5;j++)rect(a+2+j*6,148,2,7,rust)
 }
 for(let j=0;j<3;j++){rect(-7-j,153+j*4,28+2*j,4,beam);rect(-7-j,153+j*4,28+2*j,2,tan)}
 for(let a of [-29,56]){
 rect(a,146,9,10,ink);rect(a+1,147,7,8,'#92a2a0')
 rect(a+2,149,2,5,white);disc(a+4,146,5,2,'#ced5b5');disc(a+4,146,3,1,'#33535c')
 }
 rect(35,148,10,9,ink);rect(36,149,8,7,'#cb3826');rect(37,147,5,2,red)
 line(37,150,42,154,red);line(42,150,37,154,red)
 for(let a of [-41,-32,32,48,59,66])reeds(a,168+sin(a)*3)
}
const cabin=surface(156,122)
pen=cabin;cabin.translate(50,-58);lodge();pen=c
function drawMarina(east){
 c.save();c.translate(dockX,dockY);c.scale(dockScale,dockScale)
 for(let j=0;j<3;j++){
 let offset=round(-east*(8+j*3)),drop=round(4+j*2+abs(east)*3)
 disc(10+offset,151+drop,60+j*3,15+j,'#18202b38')
 rect(48+round(offset*.35),146+drop*.6,60,15,'#12243440')
 for(let u of [69,86,103])for(let v of [145,158])line(u,v,u+offset*.6,v+drop,'#101e2738',4)
 }
 c.drawImage(cabin.canvas,-50,58)
 if(lakeId===3){
 for(let j=0;j<27;j++)rect(-26-floor(j*.68),79+j,96,1,j>24?'#abcce7':'#edfaff')
 for(let j=0;j<11;j++)rect(-43+j*9,105,3,2+j%4,white)
 rect(46,68,11,22,'#4e3026');rect(44,65,15,4,white)
 }
 for(let j=0;j<4;j++)disc(51+sin(time+j)*2-east*j*2,63-(time*5+j*4)%17,1+j*.5,1,'#fff9d386')
 c.restore()
}
function waterGlints(cx,cy,east,golden){
 for(let [a,b,p] of waveCells){
 if(a<cx-20||a>cx+640||b<cy||b>cy+300)continue
 let shaft=abs(sin((a-east*140+18*sin(b*.024))*.0062))
 let gleam=sin(time*2.1+p)+.4*cos(time*1.3+b*.04+p)
 if(gleam<.59)continue
 let hot=shaft<.22&&gleam>.8
 let w=round(2+gleam*(hot?8:3))
 rect(a-w/2,b,w,1,hot?(golden>.5?'#ffce77':'#fff7b9'):'#b6efdf75')
 if(hot&&gleam>1.16){rect(a,b-2,1,5,white);rect(a-7,b+2,6,1,'#ffe39577')}
 }
}
function locator(){
 let a=12,b=47
 bevel(a-4,b-4,136,68,ui.navy,ui.edge,ui.red)
 c.drawImage(chart.canvas,a,b)
 let x=a+round(bx*scaleMap/20),y=b+round(by*scaleMap/20)
 let u=a+round(dxDock*scaleMap/20),v=b+round(dyDock*scaleMap/20)
 rect(u-3,v-3,7,6,ink);rect(u-2,v-2,5,4,gold);rect(u-1,v,2,2,rust)
 disc(x,y,3,3,ink);disc(x,y,2,2,white)
 line(x,y,x+5*cos(heading),y+5*sin(heading),red,2)
 let travel=hypot(bx-dxDock,by-dyDock)/topSpeed()
 if(!near()&&clock/tournamentRate<travel*1.35+20){
 rect(a-3,b+64,134,14,ink);mid('Head for marina',a+64,b+67,gold)
 }
}
function boat(){
 let a=round(bx*scaleMap),b=round(by*scaleMap)
 c.save();c.translate(a,b);c.rotate(heading)
 if(moving){
 let ratio=abs(boatSpeed)/topSpeed(),trail=-Math.sign(boatSpeed)
 for(let j=0;j<round(8*ratio);j++)for(let k of [-1,1]){
 let ripple=sin(time*13+j)
 rect(trail*(10+j*2),k*(3+j*.6+ripple),3,1,'#cbf6dc')
 if(j%2===0)rect(trail*(10+j*2),k*(1+ripple),2,1,'#90dcc9')
 }
 }
 sprite(['..xxxxxxxxxx....','..xwwwwwwwwwxx..','xxxrrrddrrrrwwx.','xkxrrddddrrrwwxx','xkxrrddddrrrwwxx','xxxrrrddrrrrwwx.','..xwwwwwwwwwxx..','..xxxxxxxxxx....'], -8,-4,{x:ink,w:white,k:'#737985',r:[red,mint,'#8baeff',gold][gear.motor],d:pine})
 c.restore()
 rect(a-2,b-3,4,4,ink);rect(a-2,b-2,4,2,tan);rect(a-2,b-4,4,2,red);rect(a-2,b-3,5,1,gold)
}
function tag(n,a,b,col=white){
 let w=n.length*6+10
 rect(a-w/2,b-2,w,13,'#11243aef');rect(a-w/2,b-3,w,1,ui.red);mid(n,a,b,col)
}
function sunlight(){
 let hour=6+(600-clock)*.015
 return {dawn:clamp((11-hour)/5,0,1),golden:clamp((hour-11)/3.8,0,1),east:(11-hour)/5}
}
function lightWash(){
 let {dawn,golden}=sunlight()
 c.globalAlpha=.29*dawn;rect(0,37,640,256,'#384e97')
 c.globalAlpha=.18*golden;rect(0,37,640,256,'#fa8837')
 c.globalAlpha=1
}
function map(){
 let {dawn,golden,east}=sunlight()
 let cx=round(camX),cy=round(camY)
 c.save();c.translate(-cx,-cy)
 c.drawImage(terrain.canvas,0,0)
 for(let [a,b,p] of foam){
 if(a<cx||a>cx+640||b<cy||b>cy+300)continue
 let t=sin(time*2+p)
 if(t>-.2)fleck(a+t,b,1.5+t,.5,'#fffdd8bf')
 }
 waterGlints(cx,cy,east,golden)
 c.globalAlpha=.26
 c.drawImage(shadows.canvas,round(-east*11),round(2+abs(east)*4))
 c.globalAlpha=1
 c.drawImage(forest.canvas,0,0)
 c.drawImage(structure.canvas,0,0)
 drawMarina(east)
 if(lakeId===4){
 // Geothermal plumes along the mineral rim.
 for(let [a,b,p] of foam){
 if(a<cx-30||a>cx+670||b<cy||b>cy+350||p>.26)continue
 for(let j=0;j<5;j++){
 let age=(time*.37+p*9+j*.2)%1
 c.globalAlpha=.24*(1-age)
 disc(a+age*16+sin(age*6+p*23)*3,b-age*33,4+age*10,1+age*4,'#ffefbc')
 }
 }
 c.globalAlpha=1
 }
 for(let j=0;j<490;j++){
 let a=(time*2+j*183)%(worldW+100)-50,b=j*71%worldH
 if(a<cx-60||a>cx+700||b<cy||b>cy+300)continue
 c.globalAlpha=.085*dawn*dawn
 disc(a,b,28+15*sin(j),3+sin(j), '#e8fbfe')
 disc(a+18,b+3,24,2,'#d6f1ff')
 }
 c.globalAlpha=1
 disc(bx*scaleMap-5*east,by*scaleMap+3,9,4,'#10263d70')
 boat()
 if((mode==='map'&&!near()&&clock>0)||mode==='charge'||mode==='cast'){
 let [a,b]=target(),u=bx*scaleMap,v=by*scaleMap,n=hypot(a-bx,b-by)
 drawRange(u,v)
 for(let j=21;j<n-9;j+=7)rect(u+cos(angle)*j*scaleMap,v+sin(angle)*j*scaleMap,2,2,gold)
 let marker=dryBank(a,b)?red:gold
 a*=scaleMap;b*=scaleMap
 for(let j=0;j<24;j++)rect(a+cos(j*tau/24)*3,b+sin(j*tau/24)*3,1,1,marker)
 rect(a-2,b,5,1,white);rect(a,b-2,1,5,white)
 if(mode==='cast'){let f=flight/.62;lure(tackle,u+(a-u)*f,v+(b-v)*f-sin(f*pi)*34,.5,gear.paint)}
 }
 c.restore()
 lightWash()
 if(lakeId===3){
 for(let i=0;i<138;i++){
 let a=(i*173+time*(5+i%6)+sin(time+i)*4-cx*.65+2000)%660-10
 let b=(i*131+time*(13+i%11)-cy*.65+1200)%256+37
 rect(a,b,1+Number(i%5===0),1+i%2,i%3?'#ffffff99':'#ffffff')
 }
 }
 if(['map','cast','charge'].includes(mode)){
 if(gear.gps)locator()
 if(finder())drawSonar()
 }
}

function drawRange(u,v){
 let r=maxCast()*scaleMap
 // Even-length dashes in screen space stay legible at either rod tier.
 let segments=round(tau*r/10)
 for(let j=0;j<segments;j++){
 let t=j*tau/segments
 let a=u+cos(t)*r,b=v+sin(t)*r
 if(depth(a/scaleMap,b/scaleMap)>.08)
 line(a,b,u+cos(t+6/r)*r,v+sin(t+6/r)*r,'#fff5bdab')
 }
}

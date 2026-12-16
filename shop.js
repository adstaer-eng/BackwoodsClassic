const categories=['Tackle','Rods','Reels','Line','Motors','Electronics']
const blanks=['#d9aa65','#65d4cb','#ff7953','#ffd554']
const threads=['#b8d6e1','#abf7ff','#ffc362','#89da83']
// The same records drive the wall displays, purchases and inventory.
const shelves=[
 [
 ['Topwater popper',5,'Floats / Pop and pause',null,'lure',0],
 ['Crankbait',5,'Dives to 6 ft / Floats at rest',null,'lure',1],
 ['Jig',5,'Fast sink / Hop off bottom',null,'lure',2],
 ['Spinnerbait',5,'Midwater / Steady reel',null,'lure',3],
 ['Shiner minnow',5,'Jerkbait / Reel and flip',null,'lure',4],
 ['Ribbon worm',5,'Slow sink / Twitch down a ledge',null,'lure',5],
 ['Classic finish',0,'Original lure colors',null,'paint',0],
 ['Firetiger finish',5,'Deep / Better strike odds','fire','paint',1],
 ['Pearl finish',5,'Shallow / Better strike odds','pearl','paint',2]
 ],
 [
 ['Starter Fiberglass Rod',0,'',null,'rod',0],
 ['Graphite Medium Rod',130,'','rod1','rod',1],
 ['Pro Boron Casting Rod',320,'','rod2','rod',2],
 ['Tournament Carbon Tour Rod',650,'','rod3','rod',3]
 ],
 [
 ['Creek Starter Reel',0,'',null,'reel',0],
 ['Rapids Spincast',95,'','reel1','reel',1],
 ['Falcon Baitcaster',245,'','reel2','reel',2],
 ['Summit Tour Reel',480,'','reel3','reel',3]
 ],
 [
 ['6 lb Mono',0,'',null,'line',0],
 ['10 lb Fluorocarbon',45,'','line1','line',1],
 ['17 lb Heavy Mono',140,'','line2','line',2],
 ['30 lb Braided Superline',300,'','line3','line',3]
 ],
 [
 ['9.9 HP Tiller',0,'',null,'motor',0],
 ['40 HP Outboard',440,'','motor1','motor',1],
 ['115 HP V4 Bass Motor',1000,'','motor2','motor',2],
 ['200 HP Pro V6 Tournament Rig',1900,'','motor3','motor',3]
 ],
 [
 ['Basic Depth & Fish Sonar',180,'Depth trace + fish silhouettes','sonar1','sonar',1],
 ['Pro Dual-Beam Structure Finder',450,'80% wider / Fish size + cover','sonar2','sonar',2],
 ['No finder',0,'Navigate by contours',null,'sonar',0]
 ]
]
let category=0
function itemInfo(item){
 let [,,desc,,key,n]=item
 if(key==='rod')return hookTime(n).toFixed(2)+'s hook / '+round(popBoost[n]*100)+'% pop / '+round(pumpPower[n]*100)+'% lift'
 if(key==='reel')return reelReach(n)+'m / '+round(reelRate[n]*100)+'% reel / '+dragSeconds[n]+'s drag'
 if(key==='line')return round(lineStrength(n)*100)+'% breaking tension'
 if(key==='motor')return round(motorSpeeds[n]/motorSpeeds[0]*100)+'% cruising speed'
 return desc
}
function price(item){return item[1]*(item[4]==='sonar'&&angler===2?.8:1)}
function ownedItem(item){return item[4]==='lure'?owns(item[5]):!item[3]||!!gear[item[3]]}
function activeItem(item){return gear[item[4]]===item[5]}
function chooseCategory(j){category=j;selection=0;tell('');sound(330,.09,480,'triangle')}
function trade(equipOnly=false){
 let item=shelves[category][selection]
 let [title,,,id,key,val]=item,cost=price(item),bait=key==='lure'
 if(equipOnly&&!ownedItem(item))return tell('Buy this item first')
 if(!equipOnly&&(bait||!ownedItem(item))){
 if(gear.cash<cost)return tell('Short $'+(cost-gear.cash))
 gear.cash-=cost
 if(bait)gear.stock[val]++
 else if(id)gear[id]=true
 }
 gear[key]=val
 if(bait)tackle=val
 if(key==='reel')aim=maxCast()
 if(key==='sonar'){gear.sonarOn=!!val;resetSounder()}
 save();if(!activeEvent()&&broke())return gameOver()
 tell(bait?title+' / x'+gear.stock[val]+' equipped':'Equipped / '+categories[category],1.1)
 pluck([392,494,659])
}
function shopKey(k){
 let n=shelves[category].length
 if(k==='left')chooseCategory((category+categories.length-1)%categories.length)
 if(k==='right')chooseCategory((category+1)%categories.length)
 if(k==='down'){selection=(selection+1)%n;tell('')}
 if(k==='up'){selection=(selection+n-1)%n;tell('')}
 if(k==='use')trade()
 if(k==='reel')trade(true)
 if(k==='back')dock()
}
// Work on a 210 by 88 pixel card. Small wall samples use the same art.
function rodArt(n){
 let enamel=blanks[n],metal=['#a67748','#53787d','#9b3d30','#534a5f'][n]
 let length=145+10*n
 let tip=14+length
 function at(t){return [14+length*t,68-63*t+9*t*t]}
 line(48,65,tip,17,'#adc9bc')
 for(let k=0;k<36;k++){
 let [a,b]=at(k/36),[u,v]=at((k+1)/36)
 let w=k<10?6:k<22?4:3
 line(a,b,u,v,ink,w)
 line(a+1,b+1,u+1,v+1,k%7?metal:gold,w-2)
 line(a,b,u,v,enamel)
 if(k>=11&&k%6===5){
 rect(a-1,b-1,3,w+2,gold)
 disc(a+2,b+w+2,3,3,ink);disc(a+2,b+w+2,2,2,white);disc(a+2,b+w+2,1,1,metal)
 }
 }
 line(13,67,44,56,ink,10);line(14,68,44,57,n===3?'#53616b':'#d08a4c',7)
 line(15,68,44,57,n===3?'#9eabb3':tan,2)
 for(let j=0;j<5;j++)line(15+j*6,69-j*2,17+j*6,74-j*2,j?rust:ink,2)
 line(58,51,70,47,ink,8);line(59,52,70,48,tan,5)
 for(let k=0;k<2;k++){
 let a=49+k*11
 disc(a,66,12,12,ink);disc(a,65,10,10,metal)
 disc(a,64,8,8,enamel);disc(a,65,6,6,ink);disc(a,65,4,4,tan)
 }
 line(61,65,73,71,white,2);disc(74,72,4,3,ink);rect(72,70,5,1,gold)
 line(tip+1,16,tip+1,46,white)
 lure([5,3,1,4][n],tip-7,48,.9,n%3)
}
function spoolArt(n){
 let label=[red,'#58c8cc',gold,'#74c456'][n]
 for(let j=20;j>=0;j--){
 let x=98+j,y=38+j*.5
 if(j===20||j===0){
 disc(x,y,36,32,ink);disc(x,y,34,30,label)
 }else{
 disc(x,y,31,27,j%3===0?'#547582':threads[n])
 rect(x+29,y-4,2,6,'#f5f6d5')
 }
 }
 disc(98,38,33,29,label);disc(98,38,29,25,'#172c36')
 for(let i=0;i<12;i++){
 let a=tau*i/12
 rect(97+25*cos(a),37+21*sin(a),3,2,tan)
 }
 mid(['6','10','17','30'][n]+' LB',98,27,white,2)
 mid(['MONO','FLUORO','MONO','BRAID'][n],98,46,label)
 for(let k=0;k<42;k++)rect(133+k,58+sin(k*.16)*7,2,1,threads[n])
 disc(177,60,4,4,ink);disc(177,59,3,3,white);disc(177,59,2,2,'#503627')
}
function motorArt(n){
 let shell=['#3b786b','#3b6391','#aa392e','#333c51'][n]
 let rim=['#78cbb0','#77c2ee','#fc8051','#adb8c6'][n]
 let stripe=[tan,mint,white,gold][n],w=22+5*n
 // Skeg, gear case, propeller and transom bracket.
 line(99,35,105,69,ink,13);line(101,36,107,68,shell,9)
 line(102,38,108,68,rim,2)
 rect(92,59,37,4,ink);rect(92,59,36,1,rim)
 disc(111,71,14,5,ink);disc(112,70,12,3,'#728491')
 line(111,75,116,82,ink,3);rect(122,69,9,3,tan)
 for(let k of [-1,1]){
 line(127,70,127+k*6,70+k*9,ink,5)
 line(128,70,128+k*6,70+k*9,'#a6b5b9',3)
 }
 rect(80,37,24,10,ink);rect(76,41,8,16,ink);rect(77,43,2,11,tan)
 for(let j=0;j<6;j++)rect(88,44+j*2,10,1,'#83979a')
 if(!n){line(82,38,47,26,ink,5);line(81,38,48,27,rim);rect(36,24,19,7,ink);rect(38,25,15,1,tan)}
 for(let j=0;j<33;j++){
 let pad=max(0,9-j,j-27),u=105-w+pad
 rect(u,6+j,(w-pad)*2,1,ink)
 if(j>1&&j<31)rect(u+2,6+j,(w-pad)*2-4,1,j<6?rim:j<26?shell:'#202734')
 }
 rect(108-w,20,w*2-6,10,'#161d2c');rect(108-w,29,w*2-6,2,stripe)
 for(let i=0;i<4;i++)line(109-w+i*4,27,113-w+i*4,21,rim,2)
 text(['9.9','40','115','200'][n],108,21,white)
 for(let i=0;i<3;i++)rect(95+i*7,14,5,2,ink)
 rect(117-w,10,14,1,white)
 if(n>1)text(n===2?'V4':'V6',117,13,stripe)
}
function sonarArt(n){
 if(!n){
 for(let j=0;j<5;j++)disc(105,43,67-j*10,34-j*5,['#244d47','#3f8577','#4d9995','#29758a','#15485b'][j])
 mid('Contours only',105,40,white);return
 }
 let pro=n===2,glow=pro?mint:gold
 rect(94,61,22,18,ink);bevel(71,77,68,6,'#384047',tan,ink)
 bevel(43,6,124,66,'#26313b','#8da0a8',ink)
 bevel(48,11,94,55,pro?ui.navy:ui.row,ink,'#617c75')
 for(let i=0;i<88;i++){
 let y0=round(51+4*sin(i*.11)+3*cos(i*.22))
 rect(51+i,y0,1,63-y0,pro?'#954731':'#5e6639');rect(51+i,y0,1,2,gold)
 if(i%4===0)for(let j=0;j<3;j++)rect(51+i,23+10*j,1,1,'#659487')
 }
 for(let i=0;i<3;i++){
 let a=152,b=36+i*10
 disc(a,b,4,4,ink);disc(a,b,3,3,i===2?red:tan);rect(a-2,b-2,3,1,white)
 }
 disc(152,21,8,8,ink);disc(152,21,6,6,'#81909c');rect(151,15,2,5,white)
 text(pro?'DUAL  8.6M':'4.2M',55,15,glow)
 sprite(echoArt[pro?2:0],76,32,{'#':glow});sprite(echoArt[0],116,25,{'#':glow})
 if(pro)for(let j=0;j<4;j++)line(103+j*2,49,102+j*3,39+sin(j)*4,tan,2)
}
const reelColors=['#91afb3','#64c2b5','#e67847','#efbd4e']
const reelNames=['Creek','Rapids','Falcon','Summit']
function reelArt(n){
 let enamel=reelColors[n],metal='#44535e',rim='#bacacc'
 // Machined frame and knurled spool.
 rect(68,66,57,6,ink);rect(75,69,42,2,rim)
 line(97,54,94,68,metal,7)
 for(let j=0;j<2;j++){
 let a=73+j*42
 disc(a,44,22,26,ink);disc(a,43,20,24,metal)
 disc(a,42,18,21,enamel);disc(a,43,15,18,ink)
 }
 rect(72,23,44,41,ink);rect(72,26,44,33,metal)
 for(let j=0;j<26;j++){
 rect(75,30+j,37,1,j%4===0?'#476675':j<9?'#e0eadb':j<18?'#87adab':'#79908c')
 }
 for(let j=0;j<9;j++)line(75+j*4,30,79+j*4,54,'#faffcd52')
 rect(72,25,40,4,enamel);rect(74,25,37,1,white)
 rect(70,55,49,4,ink);rect(73,56,39,1,tan)
 bevel(84,50,11,13,metal,white,ink);rect(88,52,3,8,ink)
 line(89,55,34,80,'#f6f3c4')
 disc(117,44,23,25,ink);disc(116,43,21,23,enamel)
 disc(116,43,18,20,metal);disc(117,44,16,18,ink)
 for(let i=0;i<12;i++){
 let u=116+13*cos(i*pi/6),v=43+15*sin(i*pi/6)
 disc(u,v,2,2,enamel);rect(u,v,1,1,white)
 }
 disc(116,43,10,11,enamel);disc(116,43,8,9,metal)
 disc(116,43,5,6,ink);rect(114,40,3,3,white)
 for(let j=0;j<2;j++){
 let a=135+j*17,b=j?66:19
 line(120,43,a,b,ink,5);line(121,44,a,b,rim,3)
 rect(a-5,b-7,22,14,ink);rect(a-3,b-5,18,10,metal)
 rect(a-3,b-4,18,2,enamel)
 for(let k=0;k<4;k++)rect(a+k*3,b,1,5,ink)
 }
 disc(122,45,4,4,ink);disc(122,44,3,3,gold)
}
const cards=new Map()
function gearCard(type,n){
 let id=type+n
 if(!cards.has(id)){
 let old=pen
 pen=surface(210,88)
 ;({rod:rodArt,reel:reelArt,line:spoolArt,motor:motorArt,sonar:sonarArt})[type](n)
 cards.set(id,pen.canvas);pen=old
 }
 return cards.get(id)
}
function cabinWindow(a,b){
 wood(a,b,113,112)
 for(let j=0;j<8;j++)rect(a+7,b+6+j*12,99,12,['#ed8b56','#ffab59','#ffd373','#ffe994','#98b77a','#398683','#4ca79a','#82bc9a'][j])
 disc(a+70,b+36,15,15,'#fff6b1')
 for(let j=0;j<99;j++){
 let h=12+8*sin(j*.082)+5*cos(j*.16)
 rect(a+7+j,b+62-h,1,h,'#797454')
 }
 for(let j=0;j<11;j++){
 let u=a+12+9*j
 let h=round(15+6*sin(j*2.31)),ground=b+62
 rect(u-1,ground-6,2,7,'#543831')
 for(let k=0;k<h-3;k++){
 let width=floor((k+1)*.29*(1-.29*(k%5===0)))
 let y=ground-h+k
 rect(u-width,y,1+width*2,1,'#193f3d')
 rect(u,y,width+1,1,k%4?'#326054':'#658054')
 }
 }
 rect(a+7,b+62,99,2,'#253f38')
 for(let j=0;j<13;j++)rect(a+65+sin(j*30)*8,b+66+j*2,6+j*.4,1,'#ffdf88')
 for(let j of [37,74])rect(a+j,b+6,4,98,rust)
 rect(a+6,b+44,101,4,rust);wood(a-3,b+103,119,10)
}
function lantern(a,b){
 for(let k=4;k;k--)disc(a,b,9*k,10*k,'#ffad2118')
 line(a,0,a,b-11,ink,2)
 bevel(a-8,b-11,17,25,'#df792d',ink,rust)
 rect(a-5,b-8,11,18,gold);disc(a,b+4,3,6+sin(time*6),'#fffcc3')
 rect(a-10,b-12,21,4,ink);rect(a-10,b+11,21,4,ink);rect(a-6,b-15,13,4,rust)
}
// Two cached poses keep the shopkeeper on the same pixel grid as the anglers.
function paintGus(wink){
 const old=pen,g=surface(132,130);pen=g
 const k='#191728',shade='#85383a',skin='#e38150',light='#ffbb78',cream='#ffedbf'
 const grey='#8d7880',silver='#dbbda1',navy='#193361',denim='#3966a1',scarlet='#c82c32'
 const D=disc,R=rect,L=line
 function curl(x,y,r){
 D(x,y,r+1,r+1,k);D(x,y,r,r,grey);D(x-1,y-2,r-1,r-1,silver)
 L(x-r+1,y-2,x-1,y-r+1,cream,2)
 }
 // Buffalo plaid work shirt, denim bib and brass clasps.
 D(66,113,51,42,k);D(66,114,48,40,'#6f2433')
 for(let d of [-1,1]){
 let u=66+d*39
 D(u,103,22,24,k);D(u,103,20,22,scarlet)
 for(let j=-1;j<=1;j++){
 R(u+j*11-2,86,5,33,'#6b2032');R(u-16,91+j*10+9,33,4,'#401f35aa')
 R(u+j*11+4,89,1,26,'#f96b48');R(u-15,96+j*10+9,29,1,'#fb7946')
 }
 L(u-12,86,u+1,81,'#ff8660',2)
 L(60+d*32,77,60+d*21,115,k,13)
 L(62+d*32,78,62+d*21,115,denim,9)
 L(63+d*32,78,63+d*21,115,'#83b6d1',2)
 bevel(60+d*24,99,12,12,'#bc712a',gold,k)
 R(63+d*24,102,6,4,navy)
 }
 bevel(36,108,61,22,navy,'#87adc7',k)
 for(let j=0;j<5;j++)R(47,111+j*3,36,3,j%2?cream:scarlet)
 R(47,111,17,9,denim)
 for(let j=0;j<6;j++)R(49+j%3*5,112+floor(j/3)*4,2,2,cream)
 // Windblown silver hair and beard.
 for(let d of [-1,1]){
 for(let j=0;j<5;j++)curl(66+d*(28+j%2*4),36+j*7,8)
 D(66+d*29,53,8,10,k);D(66+d*29,53,6,8,skin)
 D(66+d*29,54,4,5,shade);D(66+d*30,56,2,3,light)
 }
 for(let j=-4;j<=4;j++)curl(66+j*6,92-j*j*1.2,10)
 D(66,54,32,37,k);D(66,57,30,35,shade)
 D(65,51,27,30,skin);D(63,50,24,23,light)
 for(let d of [-1,1]){
 for(let j=0;j<4;j++)curl(66+d*(28-j*3),60+j*8,7+j)
 let a=66+d*13
 // A lifted eyebrow and a wink.
 let raise=d>0?0:4
 L(a-9,40-raise,a+5,38-raise,k,5)
 L(a-8,39-raise,a+5,37-raise,silver,3)
 L(a-6,39-raise,a+2,38-raise,cream,2)
 D(a,50,9,6,skin)
 if(wink&&d>0){
 L(a-6,50,a+2,47,k,2);L(a+2,47,a+7,50,k,2)
 }else{
 D(a,48,7,5,k);D(a,48,6,4,cream)
 D(a-d,48,3,4,navy);D(a-d,48,2,3,k);R(a-d-1,46,2,2,'#fff')
 }
 L(a+7*d,50,a+11*d,48,shade);L(a+6*d,52,a+10*d,53,shade)
 D(a+d*3,57,6,3,'#f58050')
 R(a-3,56,2,1,shade);R(a+2,58,1,1,shade)
 }
 D(66,78,17,13,silver);D(66,75,16,11,k)
 D(67,81,8,3,'#d54b43')
 R(53,71,26,6,cream);R(71,72,3,5,k);R(56,73,4,4,gold)
 for(let d of [-1,1]){
 let x=66+11*d
 D(x,65,14,7,k);D(x,64,13,7,silver)
 L(66+d*3,62,x+d*6,66,cream,3)
 L(x+d*5,66,x+d*15,60,silver,4)
 L(x+d*9,63,x+d*15,57,cream,2)
 L(x,68,x+d*8,68,grey)
 }
 D(66,57,10,8,shade);D(65,55,9,7,'#e96443');D(64,53,7,4,'#ff9359')
 R(60,51,6,2,cream);D(69,58,2,1,shade)
 // Trucker cap with a sewn bass patch and a feathered fly.
 g.save();g.beginPath();g.rect(0,0,132,31);g.clip()
 D(65,27,33,24,k);D(65,27,31,22,scarlet)
 D(61,25,25,19,'#f04a33');D(65,4,5,3,k);R(62,2,6,2,red)
 for(let d of [-1,1]){
 L(65+d*13,9,65+d*22,28,'#922239',2)
 for(let j=0;j<4;j++)R(65+d*(22+j),17+j*3,2,1,cream)
 }
 bevel(51,10,28,16,cream,'#fff7dc','#732632')
 D(66,18,8,4,'#31573c');D(66,19,7,2,'#8a993d');R(70,16,2,2,k)
 for(let j=0;j<5;j++)R(55+j,15+j,1,7-j,'#25462e')
 g.restore()
 D(65,30,36,6,k);D(65,28,34,5,navy);D(63,27,29,3,denim)
 L(36,29,58,27,'#93bade')
 L(38,27,25,10,k,3);L(38,26,25,10,gold,2)
 L(29,16,19,15,'#e53029',3);L(29,18,21,21,cream,2)
 D(38,26,3,3,k);D(38,26,2,2,gold)
 // A toothpick tucked into the corner of the grin.
 L(78,76,102,71,k,2);L(78,76,102,71,'#ffda81')
 pen=old
 return g.canvas
}
const gusPoses=[paintGus(false),paintGus(true)]
function keeper(){
 c.drawImage(gusPoses[time%5.6<.19?1:0],0,150+round(sin(time*2)))
 wood(0,274,128,78);wood(0,270,132,14)
 for(let a of [24,106]){
 disc(a,274,16,6,'#411c21');disc(a,269,15,9,ink);disc(a,269,13,7,'#df7542')
 for(let j=0;j<4;j++){
 let u=a-11+6*j,b=267+abs(1-j)
 bevel(u,b,7,11,'#e7834d','#ffce88','#903632');rect(u+2,b+5,3,3,'#ffbc85')
 }
 }
}
// Reclaimed cedar, faded flag wings, painted lettering and square-cut nails.
function shopSign(small){
 const w=small?120:316,h=small?42:49,old=pen,g=surface(w,h)
 pen=g
 const cream='#ffe4a6',brown='#462125',blue='#17365b',paint='#c53333'
 for(let j=0;j<3;j++){
 let v=floor(j*h/3),end=floor((j+1)*h/3)
 bevel(j===1?0:2,v,w-(j===1?0:4),end-v+1,['#88452a','#74331e','#874327'][j],'#ce8043','#461c1b')
 for(let k=0;k<w/3;k++){
 let a=3+(k*43+17*j)%(w-14),y=v+3+(k*13+j*7)%(end-v-5)
 rect(a,y,2+k%9,1,k%3?'#44162760':'#f698514b')
 }
 }
 for(let d of [-1,1]){
 let x=w/2+d*(small?39:121),r=small?6:11,y=small?13:24
 for(let j=-2;j<=2;j++){
 let len=(small?13:30)-abs(j)*3
 rect(x+(d>0?2:-len-2),y+j*(small?3:5)-2,len,small?3:5,j%2?cream:paint)
 }
 disc(x,y,r+3,r+3,brown);disc(x,y,r+2,r+2,cream);disc(x,y,r+1,r+1,blue)
 starMark(g,x,y,r+1,cream)
 for(let b of [6,h-7]){
 let a=d<0?7:w-8
 disc(a,b,2,2,ink);rect(a-1,b-1,3,2,'#a77b56');rect(a-1,b-1,2,1,white)
 }
 }
 let title=small?'GUS':'BAIT+TACKLE',s=small?2:3
 for(let j=0;j<title.length;j++){
 let pitch=small?14:19
 let a=round((w-(title.length-1)*pitch-s*5)/2)+j*pitch,b=(small?6:13)+[0,1,0,-1,0][j%5]
 text(title[j],a+2,b+2,ink,s)
 text(title[j],a,b,'#fff0bf',s)
 }
 if(small)mid('BAIT + TACKLE',60,30,cream)
 else for(let y of [8,39])rect(73,y,170,1,'#f4bb6d')
 for(let j=0;j<w;j++)rect(3+j*97%(w-7),3+j*23%(h-6),1+j%3,1,'#60211948')
 pen=old;return g.canvas
}
const wallSign=shopSign(false),counterSign=shopSign(true)
function rack(j,a,b,w,h){
 wood(a,b,w,h)
 let active=category===j
 bevel(a+5,b+5,w-10,h-11,active?'#734124':'#452724',active?gold:'#29171e','#c78243')
 for(let k=0;k<4;k++)rect(a+9,b+13+k*10,w-18,1,'#331d1d')
 let cx=a+floor(w/2)
 if(j===0){
 for(let m=0;m<6;m++){let u=a+21+m%3*32,v=b+19+floor(m/3)*21;rect(u,v-9,1,6,tan);lure(m,u,v,.75,0)}
 }else if(j===1){
 for(let m=0;m<4;m++){
 let u=a+13+m*22
 line(u,b+48,u+21,b+10,ink,3)
 line(u+1,b+48,u+22,b+10,blanks[m])
 line(u,b+47,u+6,b+37,tan,3)
 for(let k=0;k<3;k++)rect(u+11+k*5,b+31-k*9,3,2,white)
 disc(u+8,b+39,5,5,ink);disc(u+8,b+39,4,4,blanks[m]);disc(u+8,b+39,2,2,rust)
 }
 }else if(j===2){
 for(let m=0;m<2;m++)c.drawImage(gearCard('reel',1+m*2),48,8,126,71,cx-46+m*46,b+15,46,28)
 }else if(j===3){
 for(let m=0;m<3;m++)c.drawImage(gearCard('line',m+1),59,4,89,80,cx-46+m*30,b+15,32,30)
 }else if(j===4){
 for(let m=0;m<2;m++)c.drawImage(gearCard('motor',m*3),35,3,115,82,cx-46+m*45,b+10,51,39)
 }else{
 c.drawImage(gearCard('sonar',2),40,4,130,80,cx-33,b+9,66,41)
 }
 keyFace(a+3,b+h-23,w-6,19,active)
 mid(categories[j],cx,b+h-17,ui.white)
 buttons.push([a,b,w,h,()=>chooseCategory(j)])
}
function shop(){
 for(let j=0;j<16;j++){
 let b=j*23
 rect(0,b,640,23,['#8f4d2e','#a35e33','#99502c'][j%3])
 rect(0,b,640,2,'#502b23');rect(0,b+2,640,2,'#cb7c3d')
 for(let k=0;k<23;k++)rect(k*29,b+6+(k*7+j)%14,12+(k*9)%28,1,'#67352080')
 }
 for(let u of [0,119,362,620])wood(u,0,18,360)
 cabinWindow(13,61)
 rack(0,137,57,106,76);rack(1,250,57,106,76)
 rack(2,137,138,106,76);rack(3,250,138,106,76)
 rack(4,137,219,106,76);rack(5,250,219,106,76)
 keeper()
 c.drawImage(counterSign,5,286)
 lantern(23,53);lantern(363,53)
 for(let x of [60,329])rect(x,0,4,8,ink)
 rect(41,8,312,48,'#25152488')
 c.drawImage(wallSign,37,3)
 wood(379,6,255,323)
 panel(387,14,239,299)
 mid(categories[category],507,23,ui.white,2)
 text('$'+gear.cash,398,46,mint)
 text(started?'Dock '+clockText():'Before launch',537,46,started&&clock<=finalHour&&sin(time*7)>0?red:tan)
 let list=shelves[category],item=list[selection]
 let [title,,,id,key,n]=item,bait=key==='lure'
 for(let j=0;j<list.length;j++){
 let it=list[j],v=61+j*18,on=j===selection,isBait=it[4]==='lure'
 rect(394,v,225,17,on?ui.red:j%2?ui.row:ui.blue)
 if(category===0)lure(isBait?it[5]:tackle===bare?5:tackle,410,v+8,.8,isBait?gear.paint:it[5])
 text(it[0],category===0?429:399,v+5,ui.white)
 let status=activeItem(it)?'On':ownedItem(it)?'Owned':'$'+price(it)
 if(isBait)status=(activeItem(it)?'On ':'')+'x'+gear.stock[it[5]]+' $'+price(it)
 text(status,615-status.length*6,v+5,on?ui.white:ownedItem(it)?ui.silver:gold)
 buttons.push([394,v,225,17,()=>{selection=j;tell('')}])
 }
 if(category!==0){
 bevel(394,135,225,92,'#452a24','#241a20','#82472b')
 disc(505,182,84,39,'#5c3728');disc(505,182,73,33,'#673e2a')
 for(let a of [402,610])for(let b of [144,217])brass(a,b)
 c.drawImage(gearCard(key,n),400,137)
 text(key==='sonar'?(n?'T'+n:'OFF'):'T'+(n+1),413,142,gold)
 }
 rect(394,228,225,1,tan)
 mid(itemInfo(item),506,236,white)
 let detail=activeItem(item)?'Equipped':ownedItem(item)?'Owned':'Price $'+price(item)
 if(bait){
 let target=favouriteSpecies(n)
 detail=species[target]+' / '+fishNotes[target][0]
 }
 if(key==='sonar'&&n&&angler===2)detail+=' / '+players[angler].name.split(' ')[0]+' saves 20%'
 mid(time<until&&notice?notice:detail,506,253,gold)
 if(bait){
 button('Buy + Equip $5',395,270,119,32,()=>trade(),true)
 button(activeItem(item)?'Equipped':'Equip',518,270,100,32,()=>trade(true))
 }else button(activeItem(item)?'Equipped':ownedItem(item)?'Equip':'Buy + equip $'+price(item),408,270,196,32,()=>trade(),!activeItem(item))
 wood(0,331,640,29)
 button('Exit',9,335,89,21,dock);speaker(598,332)
 panel(104,335,490,21)
 mid('Left Right racks / Up Down item / '+hint('use')+' buy / '+hint('reel')+' equip / '+hint('back')+' exit',349,342,white)
}

// Calendar dates are independent of the machine clock and local daylight saving.
const months=['January','February','March','April','May','June','July','August','September','October','November','December']
function seasonDate(day=gear.day){return new Date(Date.UTC(1994,0,day))}
function dateLabel(day=gear.day){
 let d=seasonDate(day)
 return months[d.getUTCMonth()]+' '+d.getUTCDate()+', '+d.getUTCFullYear()
}
let cabinChoice=0,calendarOpen=false
function morning(){
 started=paused=board=resignPrompt=guideOpen=calendarOpen=settings=false
 kitPage=-1;wellView=null;buttons=[];castSource='';clearInput();tell('')
 clock=600;well=[];landedCount=0;hooked=caught=null
 surveyDay=0;resetSounder();resetField()
 mode='cabin';cabinChoice=activeEvent()?4:0
 save()
 if(!activeEvent()&&broke())gameOver()
}
const cabinTargets=[[246,183,132,84],[155,61,90,101],[12,111,119,122],[381,187,104,64],
 [526,48,103,191],[17,56,109,54],[34,10,75,39]]
function cabinUse(i){
 if(mode!=='cabin')return
 cabinChoice=i
 if(i===5)return singPlaque()
 stopPlaque()
 if(i===0)return activeEvent()?showBoard():openEvents()
 if(i===1)calendarOpen=true
 if(i===2)openGuide()
 if(i===3)instrument('radio',radioStops[(radioStops.indexOf(gear.radio)+1)%4])
 if(i===4)dock()
 if(i===6)askExit()
}
function cabinAction(id){
 if(calendarOpen){
 if(['use','pause','back'].includes(id))calendarOpen=false
 return
 }
 if(id==='mute')return toggleSound()
 if(id==='use')return cabinUse(cabinChoice)
 if(['right','down','left','up'].includes(id))cabinChoice=(cabinChoice+(['right','down'].includes(id)?1:-1)+cabinTargets.length)%cabinTargets.length
}
function wallCalendar(){
 rect(0,0,640,360,'#07101bd9');buttons=[]
 let d=seasonDate(),m=d.getUTCMonth(),yr=d.getUTCFullYear()
 let start=new Date(Date.UTC(yr,m,1)).getUTCDay()
 let days=new Date(Date.UTC(yr,m+1,0)).getUTCDate()
 wood(111,17,418,327);bevel(118,24,404,313,'#fae4b6',tan,ink)
 bevel(120,26,400,43,ui.red,ui.white,ui.dark)
 mid(dateLabel(),320,40,white,2)
 ;['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach((s,i)=>mid(s,158+i*54,80,rust))
 for(let i=0;i<42;i++){
 let day=i-start+1,u=132+i%7*54,v=94+floor(i/7)*31
 rect(u,v,53,30,day===d.getUTCDate()?'#a23023':i%7===0?'#efd2a3':'#f6daab')
 if(day>0&&day<=days)mid(day,u+26,v+8,day===d.getUTCDate()?white:ink,2)
 }
 text(activeEvent()?'Day '+tourDay()+' of 4 / '+activeEvent().name:'Ready for a new event',139,302,rust)
 text('5:00 AM / Launch at 6:00 AM',139,317,ink)
 button('Close',401,294,104,32,()=>calendarOpen=false,true)
}
// Warm lamplight against the cool window. Quantize the light, not the
// artwork, so the grain stays crisp and each penumbra has a dithered edge.
function cabinLight(ctx,x,y,rx,ry,rgb,amount){
 const a=max(0,x-rx),b=max(0,y-ry),w=min(640,x+rx)-a,h=min(360,y+ry)-b
 const image=ctx.getImageData(a,b,w,h),pixels=image.data
 for(let v=0;v<h;v++)for(let u=0;u<w;u++){
 let falloff=1-((u+a-x)/rx)**2-((v+b-y)/ry)**2
 if(falloff<=0)continue
 let fade=floor(falloff*falloff*8+bayer4[(v%4)*4+u%4]/16)*amount/8
 let k=(v*w+u)*4
 for(let j=0;j<3;j++)pixels[k+j]+=(rgb[j]-pixels[k+j])*fade
 }
 ctx.putImageData(image,a,b)
}
function cabinShadow(x,y,w,h,dx=5,dy=5){
 for(let j=5;j>=0;j--)rect(x+dx-j,y+dy-j,w+j*2,h+j*2,'#150e2322')
}
function timber(x,y,w,h){
 bevel(x,y,w,h,'#783821','#dc8c49','#361b20')
 for(let j=3;j<w-2;j+=3){
 let v=y+4+(j*37)%max(1,h-18)
 rect(x+j,v,1,min(10+j%33,y+h-2-v),j%2?'#ab582c':'#502324')
 }
 rect(x+2,y+2,2,h-4,'#ba682f');rect(x+w-4,y+2,2,h-4,'#4d2420')
 for(let j=0;j<h-8;j+=44){disc(x+6,y+6+j,2,2,'#442021');rect(x+5,y+5+j,2,1,tan)}
}
function cabinInterior(){
 let old=pen,g=surface(640,360)
 pen=g
 let paper='#f6dfab',blue=ui.navy
 // Tongue-and-groove walls and wide floorboards.
 rect(0,0,640,360,'#321d20')
 for(let j=-3;j<12;j++){
 let y=36+j*16
 rect(0,y,640,15,['#894329','#9e502c','#a35932','#88422b'][(j+4)%4])
 rect(0,y,640,2,'#c4763b')
 for(let k=0;k<30;k++){
 let x=(k*93+j*67)%640,v=y+4+k*19%10
 rect(x,v,9+k%24,1,k%3?'#6d352681':'#f2a34c77')
 if(k%8===0){disc(x,v,6,2,'#672f26');rect(x-3,v-1,7,1,'#ad592c')}
 }
 }
 for(let x of [1,131,471,623])timber(x,0,16,233)
 for(let j=0;j<22;j++)rect(0,17+j,640,1,'rgba(20,10,22,'+(.46-j*.02)+')')
 wood(0,-3,640,21);rect(0,17,640,3,'#3f1e21')
 for(let x of [0,128,468,620])timber(x,-2,21,34)
 for(let x of [18,148,488])for(let j=0;j<17;j++)rect(x,19+j,18-j,1,'#512422')

 for(let j=0;j<9;j++){
 let v=224+j*14
 rect(0,v,640,13,j%2?'#713521':'#854428')
 for(let a=0;a<640;a+=24)rect(a,v+3+(a+j*2)%9,14,1,'#c484424b')
 for(let i=-7;i<8;i++)line(320+i*(38+j*4),v,320+i*(42+j*4),v+13,'#482424',2)
 }
 wood(0,217,640,10)
 for(let i=0;i<6;i++)disc(312,287,257-i*6,50-i*3,['#321c22','#9f402b','#e4ae5f','#18383b','#d7984b','#812d26'][i])
 for(let j=0;j<16;j++)starMark(c,132+j*24,293,6,'#f7bd66')
 for(let [x,y,w,h] of [[253,48,140,121],[158,68,84,88],[18,57,107,52],[13,114,118,117],[529,49,96,185]])cabinShadow(x,y,w,h,x<250?-4:5,6)
 // Pre-dawn lake through the mullioned window.
 wood(253,48,140,121)
 for(let i=0;i<10;i++)rect(260,55+i*10,126,10,['#152648','#243563','#394979','#796291','#d7837c','#ffc483','#39506b','#203853','#1c4155','#286078'][i])
 g.save();g.beginPath();g.rect(260,55,126,59);g.clip();ditherRamp(g,55,59,['#14254b','#354475','#69649a','#c87982','#ffb567']);g.restore()
 for(let j=0;j<55;j++)rect(260+j*79%125,56+j*11%32,1,1,white)
 disc(361,72,10,10,paper);disc(357,69,9,9,'#30416d')
 for(let i=0;i<19;i++){
 let h=round(5+13*abs(sin(i*53))),x=263+i*6.65
 for(let j=0;j<h;j++)rect(x-floor(j*.29),116-h+j,1+floor(j*.29)*2,1,blue)
 rect(x,117+i*13%35,4+(i%6),1,'#8eadb6')
 }
 for(let u of [298,343])wood(u,53,5,104)
 rect(259,95,128,5,'#492723');wood(247,153,152,12)
 for(let a of [267,305,350]){line(a,85,a+17,58,'#ffdbea42',2);line(a+6,81,a+20,59,'#ffdbea39')}
 grandfatherClock()
 // Books and mounted bass.
 bevel(18,57,107,52,'#3c2821',tan,ink)

 wood(13,114,118,117)
 for(let j=0;j<3;j++){
 let b=148+j*36
 rect(20,b-29,104,30,'#311c20')
 for(let k=0;k<10;k++){
 let x=22+k*10,h=17+(k*13+j*5)%12
 bevel(x,b-h,9,h,['#2c6254','#98412d','#2e455a','#a5712f'][(k+j)%4],tan,ink)
 rect(x+1,b-h+4,6,1,gold);rect(x+1,b-4,6,1,tan)
 }
 }
 // Door to the marina.
 wood(529,49,96,185);bevel(536,56,82,173,ui.blue,ui.edge,ui.shade)
 for(let x of [541,579])for(let y of [65,148])bevel(x,y,34,71,ui.navy,ui.shade,ui.edge)
 disc(606,143,6,6,ink);disc(605,142,4,4,gold)
 keyFace(542,87,70,32);mid('Dock',577,96,white,2)
 wood(525,227,104,9)
 // The apron, turned oak legs and front lip sit below a foreshortened top.
 for(let j=0;j<6;j++)disc(318,311,219-j*8,21-j,'#170c1e30')
 for(let a of [163,445]){
 timber(a,267,24,57)
 for(let j=0;j<3;j++)wood(a-2,293+j*11,28,5)
 rect(a,289,24,16,'#32132166')
 }
 bevel(146,265,340,34,'#622824','#b95f2e','#30141a')
 for(let x of [179,318]){
 bevel(x,276,134,19,'#863f24','#b76131','#401922')
 disc(x+66,285,10,4,'#441e1d');disc(x+65,284,7,3,'#b37634');rect(x+61,282,8,2,'#ffcf76')
 }
 for(let j=0;j<91;j++){
 let l=166-floor(j*.44),w=630-l*2,v=181+j
 rect(l-2,v,w+4,1,'#391b1c')
 rect(l,v,w,1,['#995028','#ad582b','#9c4621','#a75229','#bb6230'][floor(j/20)])
 if(j%20===0)rect(l,v,w,1,'#632521')
 if(j%20===1)rect(l,v,w,1,'#e68b42')
 for(let k=0;k<5;k++){
 let a=l+3+(j*73+37*k)%max(1,w-55)
 rect(a,v,5+(k*19+j)%43,1,k%2?'#fbb55440':'#5b1e1c42')
 }
 rect(l,v,3,1,'#ec994c');rect(l+w-4,v,3,1,'#e59146')
 }
 bevel(123,270,384,11,'#78311b','#ffbd67','#351620')
 rect(125,272,379,3,'#cf712d');rect(130,281,371,5,'#1a0d1b88')
 for(let i=0;i<22;i++)rect(128+i*17,273,8+i%6,1,'#ffae4b77')
 cabinLight(g,0,50,244,330,[21,13,34],.56)
 cabinLight(g,640,84,250,338,[24,11,35],.57)
 cabinLight(g,325,101,166,143,[129,150,211],.18)
 cabinLight(g,194,205,147,157,[255,161,48],.46)
 cabinLight(g,201,230,111,44,[255,196,75],.41)
 for(let [a,b,w,h] of [[249,191,126,72],[384,199,96,48]])cabinShadow(a,b,w,h,6,3)
 for(let [a,b,w,h] of [[151,258,22,4],[223,250,20,5],[210,232,28,6],[195,257,20,5]]){
 for(let j=0;j<4;j++)disc(a,b,w-j*2,h-j,'#29132537')
 }
 pen=old
 return g.canvas
}
function grandfatherClock(){
 const x=491
 cabinShadow(x-31,49,62,177,6,5)
 disc(x+5,231,41,6,'#1a0e20a0')
 for(let d of [-1,1]){
 let a=x+24*d
 disc(a,229,6,5,ink);disc(a-1,228,4,4,'#8f4722')
 rect(a-4,227,6,1,tan)
 }
 timber(x-29,51,58,167)
 bevel(x-21,101,42,93,'#201721','#3c1719','#cf8743')
 for(let d of [-1,1]){
 let a=x+12*d,y=d<0?123:132
 line(a,99,a,y,'#c9914b')
 bevel(a-3,y,7,18,'#b4752e',gold,rust)
 rect(a-1,y+2,1,14,'#ffefab')
 timber(x+24*d-3,97,7,96)
 }
 for(let [y,w] of [[193,61],[198,65],[220,67]])wood(x-floor(w/2),y,w,7)
 bevel(x-31,200,63,21,'#593123',tan,ink)
 bevel(x-25,203,51,14,'#743a22',rust,tan)
 disc(x,210,7,4,'#a4572a');disc(x,209,3,3,gold)
 // Arched walnut bonnet, brass finials and ivory dial.
 disc(x,60,31,26,ink);disc(x,60,29,24,tan);disc(x,61,28,23,'#6f3220')
 wood(x-32,57,65,43)
 for(let a of [x-28,x,x+28]){
 let b=a===x?29:49
 rect(a-2,b,5,9,rust);disc(a,b,4,5,ink);disc(a,b,3,4,'#cf813a');disc(a-1,b-1,1,2,gold)
 }
 for(let [r,col] of [[26,ink],[24,'#c48137'],[22,gold],[21,'#71311e'],[20,'#f6dfab']])disc(x,71,r,r,col)
 for(let j=0;j<60;j++){
 let a=j*pi/30
 if(j%5===0)line(x+15*sin(a),71-15*cos(a),x+18*sin(a),71-18*cos(a),ink,2)
 else rect(x+18*sin(a),71-18*cos(a),1,1,rust)
 }
 line(x,71,x,56,ink,2);line(x,71,x+6,81,ink,2)
 disc(x,71,2,2,rust);rect(x,70,1,1,gold)
 wood(x-33,96,67,7)
}
function wallPortrait(){
 const x=404,y=78
 cabinShadow(x,y,44,55,3,4)
 line(x+5,y,x+22,y-10,ink);line(x+22,y-10,x+39,y,ink)
 disc(x+22,y-10,2,2,ink);rect(x+21,y-11,2,2,gold)
 bevel(x,y,44,55,'#703721','#ffda82',ink)
 bevel(x+3,y+3,38,49,'#ffe8af',rust,tan)
 c.drawImage(anglerScenery,60,46,150,194,x+6,y+6,32,41)
 c.drawImage(anglerSprites[angler],37,0,106,135,x+6,y+7,32,40)
 line(x+7,y+16,x+14,y+7,'#ffffff55')
 rect(x+6,y+49,32,1,'#c18b52')
}
function mountedBass(){
 let age=plaqueAge()
 if(age<0||age>=3.25)return swimmingFish(0,72,84,39,1,{beat:0,sway:0})
 let t=clamp(min(age/.39,(3.25-age)/.45),0,1)
 let turn=t*t*(3-2*t),angle=turn*pi/2
 // Leave the back half bolted down. The nose traces an arc toward the room.
 c.save();c.beginPath();c.rect(18,57,55,51);c.clip()
 swimmingFish(0,72,84,39,1,{beat:0,sway:0})
 c.restore()
 let note=bassSong.find(n=>age>=n.at&&age<n.at+n.length)
 let elapsed=note?age-note.at:0
 let open=note?clamp(min(elapsed/.05,(note.vowel-elapsed)/.085),0,1):0
 let x=round(72+32*cos(angle)),y=round(84+2*turn-2*open)
 disc(x+3,y+4,7+11*turn,7+8*turn,'#130e1b80')
 if(turn<.98){
 c.save();c.beginPath();c.rect(72,55,50,58);c.clip()
 c.translate(72,84);c.scale(cos(angle),1+turn*.18)
 swimmingFish(0,0,0,39,1,{beat:0,sway:0})
 c.restore()
 }
 if(turn<.09)return
 c.save();c.translate(x,y);c.scale(.19+.81*turn,.55+.45*turn)
 for(let d of [-1,1]){
 let a=d*15
 for(let j=0;j<5;j++)line(d*9,3,d*(16+j),13-j,'#b59446',2)
 disc(a,3,3,6,'#3a4225')
 }
 for(let [r,b,col] of [[17,0,'#1c241c'],[16,0,'#637034'],[15,2,'#aaab53'],[14,4,'#e5cd7a']])disc(0,b,r,r-2,col)
 disc(0,-6,12,6,'#737a36')
 for(let d of [-1,1]){
 let a=11*d
 disc(a,-6,6,7,'#242a18');disc(a,-6,5,6,'#ffc452')
 disc(a-d,-6,4,5,'#fff0b5');disc(a-2*d,-6,3,4,'#141627');rect(a-2*d-1,-8,2,2,white)
 disc(4*d,-3,1,1,'#463923')
 line(12*d,3,14*d,7,'#765029',2)
 }
 let jaw=round(open*8)
 disc(0,7+jaw,11,5,'#4b3522');disc(0,7+jaw,10,4,'#ffedb0')
 disc(0,4+jaw*.5,11,3+jaw*.5,'#965932')
 disc(0,4+jaw*.5,10,1+jaw*.5,'#351820')
 if(jaw>4)disc(0,3+jaw,6,2,'#da745e')
 disc(0,1,10,2,'#ffd787');rect(-6,0,9,1,white)
 c.restore()
 if(note){
 let a=103+round(3*sin(age*9)),b=round(81-elapsed*12)
 rect(a,b-8,2,9,gold);rect(a,b-8,6,2,gold);disc(a-2,b,3,2,gold)
 }
}
let cabinBackdrop
function exitSign(){
 // A warm acrylic lightbox with an occasional weak ballast flutter.
 let t=time%9.7,dim=(t>4.4&&t<4.48)||(t>4.56&&t<4.61)
 let glow=dim?.4:.92+.06*sin(time*6)
 rect(59,9,25,8,'#301919');rect(61,10,21,2,'#844333')
 cabinShadow(37,16,69,29,2,3)
 for(let j=0;j<6;j++)disc(71,30,40+j*3,18+j*2,'rgba(255,48,24,'+.065*glow+')')
 bevel(36,14,71,33,'#813433','#f8d9ab','#351820')
 bevel(38,16,67,28,dim?'#cf9c85':'#fff1de','#fffcef','#d59d88')
 let lit=dim?'#9b2530':'#e10e21'
 for(let j=-6;j<=6;j++)rect(43+abs(j),30+j,7-abs(j),1,lit)
 for(let [offset,col] of [[1,'#ffb3a1'],[0,lit]]){
 c.save();c.translate(54+offset,20+offset);c.scale(1,1.4)
 text('EXIT',0,0,col,2);c.restore()
 }
}
function cabinRoom(){
 let d=seasonDate(),event=activeEvent(),blue=ui.navy,paper='#f6dfab'
 cabinBackdrop??=cabinInterior()
 c.drawImage(cabinBackdrop,0,0)
 mountedBass()
 let bob=491+8*sin(time*3)
 line(491,103,bob,169,'#ae6329',3);line(491,103,bob,169,gold)
 disc(bob,170,10,11,ink);disc(bob,170,9,10,'#c5792b');disc(bob-1,168,7,8,gold)
 disc(bob-3,165,3,3,'#ffed92');line(474,153,494,112,'#ffffff1f',2)
 wallPortrait()
 // Hanging calendar.
 bevel(158,68,84,88,paper,'#ffeecd',ink)
 rect(160,70,80,20,'#a22f27')
 mid(months[d.getUTCMonth()],200,77,white)
 mid(d.getUTCDate(),200,98,rust,4);mid(d.getUTCFullYear(),200,135,ink)
 for(let x of [169,223])bevel(x,63,5,12,'#afa488',white,ink)
 // Brass lamp and a shaded ceramic mug.
 disc(194,231,22,6,ink);disc(194,229,18,4,tan)
 bevel(191,182,7,48,'#c67831',gold,ink)
 disc(194,201,26,5,'#9a4f23');disc(194,201,24,4,'#ffe584')
 line(208,202,208,215,'#673315');disc(208,216,2,2,gold)
 disc(194,173,13,3,'#873c23');disc(194,173,11,2,'#ffcc60')
 for(let j=0;j<29;j++){
 let w=13+floor(j*.45)
 for(let k=-w;k<=w;k++){
 let u=k/w
 let value=(1-u*u)*3+j/16+.38*cos(u*23)
 let step=clamp(floor(value+bayer4[(j%4)*4+((k+28)%4)]/16),0,5)
 rect(194+k,173+j,1,1,['#9b4226','#bf5726','#dc7129','#f29329','#ffbb42','#ffe281'][step])
 }
 }
 rect(168,200,53,2,gold);rect(169,202,51,1,'#fff3b3')
 disc(215,250,8,3,ink);disc(215,249,8,3,paper);rect(207,232,17,18,paper);rect(207,233,3,17,white);rect(220,233,4,18,'#b77444');rect(218,234,2,16,'#e5b56d');disc(215,232,8,3,white);disc(215,232,6,2,ink)
 for(let j=0;j<3;j++)for(let i=0;i<15;i++)rect(211+4*j+sin(time*2+i*.34+j)*2,227-i,2,1,'#fff7db55')
 // Raised lid, foil, two staggered rows and a receding right side.
 for(let j=0;j<16;j++){
 let x=143+floor(j*.25)
 rect(x,211+j,23,1,ink)
 rect(x+1,211+j,21,1,j<3?'#a92823':'#e65731')
 if(j>3)rect(x+3,211+j,17,1,'#ffe6ad')
 if(j>6)rect(x+4,211+j,15,1,'#bf854c')
 }
 for(let j=0;j<7;j++){
 rect(147-j,223+j,25,2,ink);rect(148-j,224+j,23,1,'#847066')
 rect(165-j,224+j,3,1,'#fff2d0')
 }
 for(let j=0;j<8;j++){
 let a=148+5*(j%4)-floor(j/4)*4,b=219+[1,-2,0,-1,4,6,3,5][j]
 rect(a,b,5,15,'#805334');rect(a,b,4,14,'#fff0bf')
 rect(a,b,4,7,'#ca6a2b');rect(a,b+1,2,5,'#f9ac50')
 disc(a+1,b,2,1,'#fff1b4');rect(a,b,3,1,'#c59961')
 }
 for(let j=0;j<7;j++){
 let v=230-j
 rect(162+j,v,1,29,ink);rect(162+j,v+1,1,27,j===6?'#643025':'#b17e5b')
 rect(162+j,v+2,1,8,'#932022');rect(162+j,v+22,1,5,'#792624')
 }
 bevel(140,230,23,30,'#ffe7b3','#fff7de','#61231c')
 rect(141,230,21,2,'#c4bfaa');rect(142,230,10,1,white)
 for(let j=0;j<20;j++)rect(142+j,232,1,12-floor(abs(j-10)*.76),'#c61e29')
 rect(142,232,2,5,'#ff7452');rect(142,253,20,5,'#bc2831')
 rect(143,252,18,1,'#be863d');disc(152,245,3,2,'#bf8231');rect(151,244,2,2,gold)
 rect(146,249,12,1,'#7c3226')
 // Green glass ashtray, glowing tip and curling smoke.
 disc(191,256,16,5,'#32152699');disc(190,252,15,6,ink)
 disc(190,251,14,6,'#365354');disc(190,249,15,6,'#92bc9f')
 disc(190,249,12,4,'#1c3235');rect(178,251,5,1,white)
 for(let j=0;j<9;j++)rect(186+sin(j*4)*6,249+cos(j)*2,2,1,'#ac9d88')
 line(190,247,206,254,ink,4);line(190,247,206,254,white,3)
 line(202,252,207,254,'#eb983b',3);rect(189,247,3,3,'#a69a8c')
 rect(191,247,2,3,sin(time*4)>.2?'#ffad39':'#f15220')
 for(let j=0;j<36;j++){
 let u=191+sin(j*.22-time*2)*(1+j*.13)-j*.17
 rect(u,246-j,1+j*.07,1,j<10?'#fff6dbad':j<23?'#fff2d874':'#fffde646')
 }
 // The table changes from a sign-up pad to this event's scorecard.
 c.save();c.translate(0,6)
 bevel(249,185,125,73,event?ui.navy:ui.dark,tan,ink)
 rect(255,191,112,61,paper)
 for(let j=0;j<5;j++){
 rect(263,208+j*8,94,1,'#bca882')
 rect(265,205+j*8,16+j*13,2,'#656765')
 if(event)rect(331,205+j*8,16,2,'#415348')
 }
 bevel(292,182,38,12,'#999d8c',white,ink)
 mid(event?'Standings':'Entry form',311,196,rust)
 line(343,243,364,205,ink,5);line(344,243,365,205,gold,3)
 c.restore()
 // Dial glass, tuning scale and moving needle are part of the radio.
 for(let j=0;j<6;j++)rect(390-j,190+j,91,1,j===0?ink:'#c47437')
 for(let j=0;j<6;j++)rect(476+j,196-j,1,51,'#512520')
 wood(384,196,93,51);bevel(388,200,85,43,'#372128','#efb960',ink)
 for(let k=0;k<9;k++)rect(391,204+k*4,13,2,k%2?'#bc8047':'#986339')
 bevel(406,202,65,20,'#fff2c9',ink,'#da9c57')
 for(let j=0;j<14;j++)rect(412+j*4,216,1,j%3?2:4,'#715041')
 let station=radioStops.indexOf(gear.radio)
 if(station>0)mid(stations[gear.radio].name,438,206,blue)
 rect(412+max(0,station)*17,215,2,5,'#d62822')
 for(let a of [421,460]){
 disc(a+1,234,8,8,ink);disc(a,232,7,7,'#889297');disc(a-1,231,5,5,'#fff1c6')
 line(a,232,a+(a===421?2:station*2-3),227,ink,2)
 }
 disc(441,233,3,3,ink);disc(441,232,2,2,station>0?mint:'#7e3b2e')
 exitSign()
 cabinTargets.forEach(([x,y,w,h],i)=>{
 if(cabinChoice===i){
 // Brass corner markers keep unlabeled objects navigable with the D-pad.
 for(let dx of [-1,1])for(let dy of [-1,1]){
 let u=dx<0?x:x+w-2,v=dy<0?y:y+h-2
 line(u,v,u-dx*8,v,gold,2);line(u,v,u,v-dy*8,gold,2)
 }
 }
 buttons.push([x,y,w,h,()=>cabinUse(i)])
 })
 panel(0,325,640,35)
 mid(event?event.name+' / Day '+tourDay()+' of 4 / '+targetLabel(event)+' / Launch at 6:00 AM':'Choose a tournament at the table or visit the bait shop at the dock',320,332,ui.white)

 mid('Arrows choose / '+hint('use')+' select / '+hint('mute')+' sound',320,345,ui.silver)
 if(calendarOpen)wallCalendar()
}

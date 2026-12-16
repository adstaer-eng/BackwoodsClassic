function obstacle(o,a,b,s){
 let w=min(o.s*s,(b-filmY-2)/(o.kind===1?1.8:o.kind===0?1.65:1.05))
 disc(a,b,w*.74,w*.1,'#143a37')
 if(o.kind===0&&o.u!=null){
 let tip=max(-5,waveY(a)+3)
 line(a,b,a+sin(o.phase+time)*4,tip,'#588342',2)
 disc(a,tip,w*.44,w*.09,'#395e32');disc(a,tip-2,w*.38,w*.06,'#91b643')
 }
 if(o.log){
 let length=w*.94
 for(let j=0;j<5;j++)line(a-length,b-w*(.17+.068*j),a+length,b-w*(.28+.068*j),['#30282a','#5d3c26','#70472c','#965c33','#b48046'][j],max(1,w*.09))
 disc(a+length,b-w*.39,.16*w,.18*w,'#e8b56b');disc(a+length,b-w*.39,.1*w,.12*w,'#94592b')
 line(a,b-w*.39,a-w*.31,b-w*.8,'#65412b',max(1,w*.09))
 }else if(o.kind===1){
 for(let j of [-1,1]){
 line(a,b-w*.68,a+j*w*.46,b-w*1.31,'#48332b',w*.1)
 line(a,b-w*.66,a+j*w*.49,b-w*1.28,'#a96936',w*.04)
 line(a,b-w*.25,a+j*w*.5,b-w*.05,'#50342a',w*.11)
 }
 rect(a-w*.19,b-w*1.67,w*.38,w*1.67,'#422d26')
 for(let j=0;j<5;j++)rect(a-w*.17+j*w*.058,b-w*1.65,w*.047,w*(1.12+.2*cos(j)),j%2?'#84512e':'#9b6638')
 disc(a,b-w*1.67,w*.19,w*.073,'#daa357');disc(a,b-w*1.67,w*.12,w*.04,'#88532a')
 }else if(o.kind===2){
 disc(a,b-w*.36,w*.7,w*.45,'#273e3d');disc(a-w*.05,b-w*.43,w*.65,w*.4,'#46605a')
 disc(a-w*.17,b-w*.58,w*.48,w*.27,'#71866a');disc(a-w*.22,b-w*.7,w*.33,w*.13,'#a1ac72')
 for(let j=0;j<9;j++)rect(a+w*.4*sin(j),b-w*(.4+.19*cos(j*8)),w*.09,w*.03,'#304941')
 }
 if(lakeId>=2&&o.kind===2)return
 for(let j=-5;j<=5;j++){
 let u=a+j*w*.12,v=b,h=w*(o.kind?.32:1.44)*(.77+.35*cos(j*4+o.phase))
 for(let k=0;k<7;k++){
 let q=u+sin(time*1.65+j+k*.82)*w*.082,dy=h/7
 line(u,v,q,v-dy,k>4?'#9eba45':j%2?'#497b32':'#225b38',max(1,w*(7-k)*.013))
 u=q;v-=dy
 }
 }
}
// The camera rides six metres inboard of the lure, facing away from the boat.
const followDistance=6
function viewDistance(worldZ){return followDistance+worldZ-z}
let filmY=82,bedHorizon=159
const bayer4=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5]
// Ordered dithering at native pixel resolution, baked once for the whole cast.
function ditherRamp(ctx,top,height,colors){
 for(let j=0;j<height;j++)for(let a=0;a<640;a++){
 let ripple=sin(a*.017+j*.021)*3+sin(a*.04-j*.022)*1.6
 let v=clamp((j+ripple)/height,0,.999)*(colors.length-1)
 let step=floor(v)
 if((v-step)*16>bayer4[(j&3)*4+(a&3)]+.5)step++
 ctx.fillStyle=colors[step];ctx.fillRect(a,top+j,1,1)
 }
}
const freshwater=surface(640,300)
ditherRamp(freshwater,37,45,['#83bdbc','#cbd6ae','#fdd387'])
ditherRamp(freshwater,80,96,['#8fc9a5','#61b59c','#409e90','#298880','#227675','#21696c','#1d6066'])
ditherRamp(freshwater,176,124,['#1d6066','#306960','#4a735a','#677953','#888651','#a4935d'])
for(let i=0;i<640;i++){
 let v=60+round(sin(i*.017)*4+cos(i*.048)*2)
 freshwater.fillStyle='#759686';freshwater.fillRect(i,v,1,70-v)
}
pen=freshwater
for(let i=0;i<132;i++){
 let u=i*5,h=round(3+12*(.5+.5*sin(i*17))*abs(cos(i*.023)))
 for(let k=0;k<h;k++){
 let width=floor(k*.31)
 rect(u-width,70-h+k,2*width+1,1,i%3?'#234e49':'#3a6653')
 }
}
rect(0,69,640,2,'#183f41');rect(0,71,640,11,'#5aa099')
pen=c
function waveY(a){return filmY+sin(a*.059+time*2)*1.4+sin(a*.17-time*3)*.8}
function drawWaterline(){
 let {east}=sunlight(),sun=320+east*184
 disc(sun,filmY-33,9,9,'#fff5bd')
 for(let j=0;j<180;j++){
 let a=(j*157+time*(j%3+1))%646-6
 rect(a,filmY-11+j%10,2+j%12,1,abs(a-sun)<24?gold:j%3?'#93c9ae':'#306e71')
 }
 for(let a=0;a<640;a+=2){
 let v=round(waveY(a))
 rect(a,filmY-4,2,v-filmY+4,'#50958d');rect(a,v,2,2,sin(time*4+a*.28)>.3?white:'#bde6b0')
 rect(a,v+2,2,2,'#328579')
 if(sin(a*.12-time*3)>.4)rect(a,v+5,2,1,'#e1fbb2')
 }
}
// Anchor the lakebed to the same cast coordinates as rocks and weeds.
function silt(){
 const cameraRow=floor(z-followDistance)
 for(let row=cameraRow+24;row>=cameraRow+2;row--){
 let d=viewDistance(row)
 for(let j=0;j<38;j++){
 let seed=sin(row*157+j*311)*8327,phase=sin(seed*31.3),depth=d+.45*cos(seed*2)
 if(depth<3.2||depth>23)continue
 let s=360/depth,a=320+((j-19)*.66+cos(seed)*.31-x*.84)*s
 if(a< -50||a>690)continue
 let b=159+(490+(bedHorizon-159)*6)/depth
 if(b>311)continue
 c.globalAlpha=clamp((23-depth)/18,0,1)**2*.87
 let w=s*(.155+.085*sin(seed*23))
 for(let k=0;k<4;k++){
 let u=a+w*k,v=b+sin(k*.96+seed)*s*.029
 rect(u,v,w+1,1+s*.013,'#29453577')
 rect(u,v-1,w,1,'#ecdb8888')
 }
 rect(a,b+3,2,1,'#384b34');rect(a+4,b+2,2,1,'#efc16c')
 if(sin(seed*7)>(lakeId>=2?-.18:.44)){
 let r=max(1,s*(.032+.026*cos(seed*3)))
 disc(a,b,r*1.5,r*.54,'#263f37');disc(a,b-r*.31,r,r*.69,'#526055')
 disc(a-r*.21,b-r*.6,r*.72,r*.43,'#8b906c');rect(a-r*.56,b-r,r*.81,1,'#ced097')
 }else if(phase>.95){
 w*=sin(seed)>0?1.6:-1.2
 line(a,b,a+w,b-s*.14,'#3c3323',max(1,s*.035))
 line(a+w*.59,b-s*.07,a+w*.66,b-s*.19,'#4c4027',max(1,s*.026))
 line(a,b-1,a+w,b-s*.14-1,'#b19454')
 }else if(phase<-.91&&lakeId<2){
 disc(a,b,s*.28,s*.05,'#355334')
 for(let k=-5;k<=5;k++){
 let u=a+k*s*.04,h=s*(.14+.11*cos(seed+k*4))
 line(u,b,u+3*sin(time*1.4+seed+k),b-h,k%2?'#608239':'#355c34',max(1,s*.034))
 rect(u+3*sin(time*1.4+seed+k),b-h,2,1,'#a4a849')
 }
 }else if(sin(time*2+seed)>.45)rect(a,b-2,w,1,'#fff39788')
 }
 }
 c.globalAlpha=1
}
const fogColors=Array.from({length:32},()=>new Map())
function mist(color){
 let cache=fogColors[fogLevel],t=fogLevel/32
 if(!cache.has(color)){
 let value=parseInt(color.slice(1),16)
 let rgb=[27,96,100].map((n,j)=>round(n*t+((value>>(16-8*j))&255)*(1-t)))
 cache.set(color,'#'+rgb.map(n=>n.toString(16).padStart(2,'0')).join(''))
 }
 return cache.get(color)
}
let cameraDepth=0,cameraBed=2
function frameDepth(){
 // Pan down after the first three feet. The two planes move independently
 // so that deep open water doesn't show a false bottom beneath a surface bait.
 filmY=82-78*max(0,cameraDepth-.91)
 bedHorizon=159+max(0,cameraBed-max(2,cameraDepth+1.1))*78
}
const meadowColumn=surface(640,300)
meadowColumn.drawImage(freshwater.canvas,0,0)
meadowColumn.fillStyle='#cde0b1';meadowColumn.fillRect(0,52,640,18)
for(let i=0;i<640;i++){
 let h=round(4+2*sin(i*.041)+1.5*cos(i*.13)+sin(i*12))
 meadowColumn.fillStyle='#78995a';meadowColumn.fillRect(i,70-h,1,h)
 meadowColumn.fillStyle='#4f783e';meadowColumn.fillRect(i,67-round(cos(i*7)),1,4)
}
ditherRamp(meadowColumn,80,96,['#cee7a2','#a6d891','#73bc88','#4ba585','#318673','#236f64','#1d6066'])
ditherRamp(meadowColumn,176,124,['#1d6066','#44775c','#758d54','#a2a35d','#c3ad6c','#e3c483'])
const graniteColumn=surface(640,300)
graniteColumn.drawImage(freshwater.canvas,0,0)
ditherRamp(graniteColumn,80,96,['#bddfe7','#87c4d0','#509baa','#337d93','#2c7186','#246776','#1d6066'])
ditherRamp(graniteColumn,176,124,['#1d6066','#365e65','#50686d','#6a787a','#89887b','#a09c89'])
function mountainColumn(ice){
 let ctx=surface(640,300)
 ditherRamp(ctx,37,43,ice?['#89afdb','#cfe9ff','#fff6e0']:['#67405a','#ee784d','#ffcc74'])
 for(let i=0;i<640;i++){
 let h=round(14+8*cos(i*.037)+3*sin(i*.13)+2*cos(i*.43))
 if(!ice)h=max(h,round(32-max(0,abs(i-321)-18)*.28))
 ctx.fillStyle=ice?'#6891b8':'#583249';ctx.fillRect(i,70-h,1,h)
 if(ice&&h>13){ctx.fillStyle='#edfaff';ctx.fillRect(i,70-h,1,round((h-12)*.62+cos(i)))}
 if(!ice&&abs(i-321)<18) {ctx.fillStyle='#ffac42';ctx.fillRect(i,38,1,2)}
 let trees=round(3+7*abs(sin(i*.21)*sin(i*1.3)))
 ctx.fillStyle=ice?'#325275':'#301e38';ctx.fillRect(i,70-trees,1,trees)
 }
 ctx.fillStyle=ice?'#bde3ef':'#c68456';ctx.fillRect(0,70,640,10)
 ditherRamp(ctx,80,96,ice?['#d7faff','#83d1eb','#459aca','#306d9d','#285e80','#1d6066']:['#f1d68e','#6fe2bf','#24bfa7','#178e87','#1d6066'])
 ditherRamp(ctx,176,124,ice?['#1d6066','#365775','#516884','#8297ad','#adbec7']:['#1d6066','#334959','#514059','#774853','#a3674e'])
 return ctx
}
const lakeColumns=[freshwater,meadowColumn,graniteColumn,mountainColumn(true),mountainColumn(false)]
function lakeBackdrop(){return lakeColumns[lakeId].canvas}
function drawColumn(){
 let backdrop=lakeBackdrop()
 let sky=round(filmY-82),bed=round(bedHorizon-159)
 rect(0,36,640,258,'#1d6066')
 // Continue the column through deep open water between the two planes.
 let glow=clamp((bed-12)/100,0,1)
 if(glow>0){
 // Match the exact terminal color of both dither ramps at their seams.
 let start=176+sky,end=176+bed
 let waterTint=c.createLinearGradient(0,start,0,end)
 waterTint.addColorStop(0,'#1d6066');waterTint.addColorStop(.12,'#20676a')
 waterTint.addColorStop(.55,'#164b56');waterTint.addColorStop(1,'#1d6066')
 c.globalAlpha=glow*.82;c.fillStyle=waterTint;c.fillRect(0,37,640,257);c.globalAlpha=1
 }
 if(sky> -151){
 c.drawImage(backdrop,0,37,640,139,0,37+sky,640,139)
 drawWaterline()
 }
 if(bed<120){
 c.drawImage(backdrop,0,176,640,124,0,176+bed,640,124)
 silt()
 }
 let shade=clamp(cameraDepth/9,0,.57)
 if(shade>0){
 let dark=c.createLinearGradient(0,37,0,293)
 dark.addColorStop(0,'#041a2c');dark.addColorStop(1,'#102f31')
 c.globalAlpha=shade;c.fillStyle=dark;c.fillRect(0,37,640,256);c.globalAlpha=1
 }
}
function underwater(){
 let fight=mode==='fight',biting=mode==='bite'
 frameDepth()
 function project(a,b,d){
 let fraction=clamp(b/max(.1,cameraBed),0,1)
 let v=filmY+(bedHorizon+490/6-filmY)*fraction
 return [320+(a-x*.84)*360/d,159+(v-159)*6/d,360/d]
 }
 drawColumn()
 let [tx,ty]=project(x,y,followDistance)
 tx+=biting?sin(time*65)*6:0
 ty+=sin(time*5)*.65
 if(y<=.015)ty=waveY(tx)
 ty=clamp(ty,50,274)
 let objects=cover.concat(shoal.filter(f=>f!==hooked)).sort((a,b)=>b.z-a.z)
 c.save();c.beginPath();c.rect(0,max(36,filmY+1),640,258);c.clip()
 for(let o of objects){
 let d=viewDistance(o.z)
 if(d<1.35||d>30)continue
 let [a,b,s]=project(o.x,o.i!=null?o.y:cameraBed,d)
 if(a< -s*2||a>640+s*2||b>310+s*3)continue
 let haze=1-Math.exp(-max(0,d-5)*.104)
 c.globalAlpha=clamp((30-d)/9,0,1)*clamp((d-1.35)/1.6,0,1)*(1-.48*haze)
 if(o.i!=null){
 let dir=Math.sign(o.heading??o.dir)||1
 let size=s*(.29+Math.sqrt(o.lb)*.13)
 swimmingFish(o.i,a-dir*size*.65,max(filmY+5,b),size,dir,o,haze)
 }else{
 fogLevel=round(haze*31)
 obstacle(o,a,b,min(s,100))
 fogLevel=0
 }
 }
 c.restore()
 c.globalAlpha=1
 for(let j=1;j<88;j++){
 let v=290-(j*39+time*(j%9+5))%249
 if(v>filmY+4)rect((j*193+640-x*13)%640,v,j%3+1,1,'#d1f3b074')
 }
 if(fight)drawBattle()
 else{
 line(320-x*22,36,tx,ty,biting?gold:'#dbffdab0',biting?2:1)
 if(biting){
 let age=windowSize()-bite,dir=hooked.dir
 let open=clamp(age*10,0,1)*(.84+.16*sin(age*20))
 let size=42+Math.sqrt(hooked.lb)*4
 let pitch=y<.16?-.52:-.06
 swimmingFish(hooked.i,tx-dir*(size*cos(pitch)+max(0,10-age*90)),ty-size*sin(pitch)-5,size,dir,
 {pitch,beat:time*21,sway:1.1},0,open)
 }
 frontLure(tx,ty)
 }
 lightWash()
 panel(9,86,49,132)
 mid('Depth',33,94,tan);rect(31,109,5,85,ink);rect(32,110,3,83*max(0,y)/waterDepth,mint)
 for(let j=0;j<=5;j++)rect(22,110+16*j,6,1,white)
 rect(28,108+83*max(0,y)/waterDepth,11,4,gold);mid(y<0?'AIR':y.toFixed(1)+'m',33,201)
 tag('Boat '+z.toFixed(1)+'m',577,52)
 if(fight)fightPrompt()
 if(biting){
 button('BITE! '+hint('use')+' / CLICK',220,44,200,28,setHook,true)
 rect(222,68,196*bite/windowSize(),3,red)
 for(let j=0;j<8;j++)line(tx+cos(j*pi/4)*29,ty+sin(j*pi/4)*27,tx+cos(j*pi/4)*36,ty+sin(j*pi/4)*34,white,2)
 }
}

// Surface cutaway follows the fish through the last metre of its ascent.
function breachScene(b,u){
 let air=b.phase==='jump'
 let blend=air?1:b.impact>0?min(1,b.impact*2.65):clamp(1-y/1.6,0,1)
 if(blend<=0)return
 c.globalAlpha=blend
 let shore=139,surfaceY=214
 for(let j=0;j<6;j++)rect(0,36+j*18,640,18,['#559cbb','#78bbcd','#a1d6d2','#cfe8c5','#ffe5a0','#ffce75'][j])
 let {east}=sunlight()
 disc(328+east*203,102,19,19,'#fff6bf')
 for(let j=0;j<8;j++){
 let p=40+j*87-18*sin(j+.04*time)
 rect(p,65+j%3*16,38,2,'#ffefc7');rect(p-8,67+j%3*16,66,2,'#ffe9bb')
 }
 for(let j=0;j<640;j++){
 let h=round(11+6*sin(j*.029)+5*cos(j*.045))
 rect(j,shore-h,1,h,'#64878a')
 }
 for(let j=0;j<108;j++){
 let p=6*j,h=round(10+7*sin(j*11)+7*cos(j*2.4))
 for(let k=0;k<h;k++){
 let w=floor(k*.34)
 rect(p-w,shore-h+k,1+w*2,1,j%3?'#275950':'#326955')
 }
 }
 rect(0,shore,640,2,'#153f40')
 c.drawImage(lakeBackdrop(),0,82,640,98,0,141,640,80)
 for(let j=0;j<140;j++){
 let v=143+j*37%71
 rect((j*137+7*time)%640,v,2+(j%17),1,j%3?'#a4ece2':'#ffd776')
 }
 for(let j=0;j<640;j+=3){
 let h=2*sin(time*4+j*.13)+sin(time*6+j*.3)
 rect(j,surfaceY+h,3,3,'#bcfae8')
 rect(j,surfaceY+h+3,3,3,'#39a69c')
 }
 let d=air?b.t:.68-b.impact
 if(air||b.impact>0){
 for(let k=0;k<4;k++){
 let w=12+min(1,d)*69+8*k
 for(let side of [-1,1])rect(u+side*w-10,surfaceY+k*2,21,1,k%2?white:mint)
 }
 if(d<.68){
 for(let j=0;j<48;j++){
 let p=d*(1.3+.22*sin(j)),q=u+(j%2?1:-1)*(10+p*(35+59*abs(sin(j*19))))
 let h=p*(90+205*abs(cos(j*7)))-370*p*p
 if(h>0)rect(q,surfaceY-h,2+j%3,2+j%4,j%3?white:'#90e4e7')
 }
 }
 }
 c.globalAlpha=1
}
function drawBattle(){
 let b=battle,air=b.phase==='jump',rising=b.phase==='rise',rush=b.phase==='surge'
 let u=320+x*49,v=164+clamp((y-waterDepth*.38)*31,-47,78)
 if(air||rising||b.impact>0){
 breachScene(b,u)
 let blend=air?1:b.impact>0?min(1,b.impact*2.65):clamp(1-y/1.6,0,1)
 v+=(214+(air?y*69:y*29)-v)*blend
 }
 v=clamp(v,97,250)
 let f=air?b.t/airTime:0
 let pitch=air?-.92+1.84*f+.36*sin(f*37):b.pitch+.09*sin(b.beat)
 let heading=air?b.dir:b.face,dir=Math.sign(heading)||1
 let distanceScale=clamp(1+(b.visualZ-z)*.115,.58,1.42)
 // The shoulders turn into the run, then broaden again on a charge.
 heading*=1-.46*b.away
 let size=(58+b.mass*19)*(air?1.09:1)*distanceScale
 v+=(1-distanceScale)*18+12*b.away
 let reach=size*(hooked.i===3?1.28:1)*(.48+.52*abs(heading))
 let mouthX=u+dir*reach*cos(pitch),mouthY=v+reach*sin(pitch)
 let bend=tension/limit(),rodBase=273+b.steer*54
 let tipX=rodBase+32+86*b.steer+(u-320)*.21,tipY=237-106*b.rod+22*bend
 // The tip lags under load. Loose line visibly sags when the rod comes down.
 let lastX=tipX,lastY=tipY
 for(let j=1;j<=16;j++){
 let a=j/16
 let sx=tipX+(mouthX-tipX)*a,sy=tipY+(mouthY-tipY)*a+sin(a*pi)*max(0,1-bend*2)*27
 line(lastX,lastY,sx,sy,bend>.85?red:'#fff6c8',1);lastX=sx;lastY=sy
 }
 swimmingFish(hooked.i,u,v,size,dir,{heading,pitch,beat:b.beat,sway:air?1.65:rush?1.35:.74},
 max(0,1-distanceScale)*.85+.19*b.away,air?.67+.27*sin(b.beat):.22+.11*sin(b.beat*.6))
 if(rush||air)for(let j=0;j<15;j++){
 let p=(time*3+j*.13)%1
 rect(u-dir*(reach+20+p*50),v+sin(j*32)*p*37,2+j%3,2,'#e8fff8ae')
 }
 lastX=rodBase;lastY=301
 for(let j=1;j<=19;j++){
 let a=j/19,sx=rodBase+(tipX-rodBase)*a-22*bend*sin(a*pi),sy=301+(tipY-301)*a-29*bend*sin(a*pi)
 let width=round(6-4*a)
 line(lastX,lastY,sx,sy,ink,width+1);line(lastX,lastY,sx,sy,j%5===0?gold:'#a9572c',width)
 line(lastX,lastY,sx,sy,'#ffe6a2')
 if(j%5===0)disc(sx,sy,2,2,white)
 lastX=sx;lastY=sy
 }
}
function fightPrompt(){
 let b=battle,n,col=gold
 if(b.phase==='charge'){
 n='CHARGING! REEL '+hint('reel')+' NOW';col=red
 }else if(b.phase==='jump'||b.phase==='rise'){
 n=b.phase==='jump'?'JUMP! RELEASE BOTH':'RISING! RELEASE BOTH';col=red
 }else if(b.slipping){
 n='DRAG OUT / LOWER ROD';col=gold
 }else if(tension>=limit()*.88){
 n='HIGH TENSION! LOWER ROD';col=red
 }else if(b.phase==='surge'){
 n=b.counter?'COUNTERING / HOLD '+hint(b.dir>0?'left':'right'):'RUN '+(b.dir>0?'RIGHT':'LEFT')+' / HOLD '+hint(b.dir>0?'left':'right')
 col=b.counter?mint:red
 if(!b.counter&&b.t>3)n='STEER '+hint(b.dir>0?'left':'right')+' NOW!'
 }else if(tension<limit()*.3){
 n='LOW TENSION / REEL '+hint('reel');col=red
 }else if(z<=.76){
 n='AT BOAT / LOWER ROD AND REEL '+hint('reel');col=mint
 }else if(b.rod>.8||b.slack>.04&&!held('down')||tension/limit()>.8){
 n='RELEASE LIFT / REEL '+hint('reel')
 }else if(b.grace>1){
 n='FISH ON!';col=mint
 }else n='LIFT / HOLD '+hint('down')
 let w=min(410,max(190,n.length*8+16))
 bevel(320-w/2,46,w,24,ui.navy,col,ui.red)
 mid(n,320,55,col)
}
function fightFooter(){
 let b=battle
 for(let [a,title,value,tint] of [[15,'Fish stamina',b.energy,mint],[211,'Rod lift',b.rod,gold]]){
 text(title,a,304,white)
 text(round(value*100)+'%',a+140,304,tint)
 bevel(a,316,181,13,ink)
 for(let j=0;j<29;j++)rect(a+4+j*6,319,5,7,j<value*29?tint:'#514735')
 }
 meter('Tension',tension/limit(),b.over>0?'Ease off!':b.grace>0?'Grace '+b.grace.toFixed(1)+'s':round(tension/limit()*100)+'%',true)
 let caption=hint('down')+' lift / Release + '+hint('reel')+' reel / Counter runs / Release both on jumps'
 if(b.phase==='charge')caption='Release lift / Hold '+hint('reel')+' to take up slack'
 if(b.phase==='surge')caption='Release lift and reel / Steer '+(b.dir>0?'left':'right')+' against the run'
 if(b.phase==='rise'||b.phase==='jump')caption='Bow to the fish / Hands off lift and reel until splashdown'
 mid(caption,320,343,white)
}

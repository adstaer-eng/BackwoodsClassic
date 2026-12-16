// The view beyond the glass moves on a separate clock while gameplay is stopped.
let helmStart=0,helmView=null,helmHelp=false
function pauseSwitch(){
 let a=620,b=18
 bevel(a-15,b-14,30,29,ui.navy,ui.edge,ui.shade)
 for(let [r,col] of [[13,'#080f19'],[12,ui.white],[11,ui.red],[10,ui.dark],[9,ui.navy]])disc(a,b,r,r,col)
 if(paused){
 for(let j=-6;j<=6;j++)rect(a-3,b+j,10-floor(abs(j)*1.5),1,ui.white)
 }else for(let u of [-5,2]){
 rect(a+u,b-5,4,12,'#101e27');rect(a+u,b-6,3,12,ui.white);rect(a+u,b-6,3,2,'#fffde2')
 }
 buttons.push([605,4,30,29,pause])
}
function buildVista(){
 let g=surface(680,316),old=pen
 pen=g
 let {east,dawn,golden}=sunlight(),warm=dawn+golden>.46
 let sky=lakeId===4?['#382945','#763c56','#b35146','#ee7143','#ffb050','#ffdf8f']:lakeId===3?['#4572ac','#628abe','#8ab0d6','#adceed','#d6eaff','#fcffff']:warm?['#426a9a','#728eb0','#bb9ea6','#efac81','#ffcc87','#ffe6af']:['#3e87b8','#66a8ce','#8ec6d9','#a4d6e0','#c7e5d8','#fff2c6']
 for(let v=0;v<93;v++){
 let f=clamp((v-24)/12,0,4.99),j=floor(f)
 rect(0,v,680,1,sky[j])
 for(let k=0;k<8;k++)if(bayer4[(v%4)*4+k%4]/16<f-j)
 for(let u=k;u<680;u+=8)rect(u,v,1,1,sky[j+1])
 }
 let sun=340+east*128
 for(let r of [28,22,16])disc(sun,63,r,r,'#ffefa12b')
 disc(sun,63,12,12,'#fff7ce')
 for(let i=0;i<35;i++){
 let u=i*173%680,v=32+(i*17)%36
 rect(u,v,18+i%23,1,'#fff2c9aa');rect(u+5,v-2,4+i%13,2,'#ffefda66')
 }
 for(let j=0;j<3;j++)for(let u=0;u<680;u++){
 let v=round(73+j*7+sin(u/36+j)*6+cos(u/18-j*2)*2+sin(u/8+j)*1.5-abs(u-340)*.031)
 rect(u,v,1,97-v,['#827b91','#526f7e','#295764'][j])
 }
 for(let i=0;i<332;i++){
 let u=i*2+7,h=round((.55+.45*sin(i*31))*[17,8,24,20,12][lakeId]*(1+.32*cos(i/12)))+3
 let y=94+round(sin(i/28)*2)
 rect(u,y-h,1,h,'#213b46')
 for(let j=0;j<h;j++){
 let w=floor(j*.26+(j%5)*.27)
 rect(u-w,y-h+j,2*w+1,1,i%4?'#193e41':'#32615a')
 rect(u-w,y-h+j,w,1,lakeId===3?'#ddefff':lakeId===4?'#a74036':i%3?'#397360':'#557c5e')
 }
 }
 rect(0,93,680,3,'#183c42')
 for(let y=96;y<316;y++){
 rect(0,y,680,1,['#69928b','#497f85','#346e80','#27566e','#193e58'][min(4,floor((y-96)/13))])
 for(let j=0;j<32;j++){
 let u=(y*113+j*179)%680
 rect(u,y,3+(u%13),1,abs(u-sun)<12+(y-96)*.45?'#ffdf8b':j%3?'#badcd948':'#1f42565a')
 }
 }
 for(let j=0;j<98;j++){
 let u=sun+sin(j*78)*(5+j*.34)
 rect(u,96+j*.71,1+j%8,1,'#ffe5a888')
 }
 // Near banks frame the channel and throw long broken reflections.
 for(let side of [0,1]){
 for(let j=0;j<58;j++){
 let u=side?680-j*3:j*3,y=111-j*.25+2*sin(j*.12)
 let h=round((1-j/60)*[58,23,72,66,47][lakeId]*(.66+.34*cos(j*32)))+5
 rect(u-1,y-h,3,h,'#10293a')
 for(let k=0;k<h;k++){
 let w=floor(k*.22*(k%8<2?.8:1))
 rect(u-w,y-h+k,w*2+1,1,'#102e37')
 rect(u+(side?-w:0),y-h+k,w,1,lakeId===3?(k%4?'#a0c5e5':'#f1ffff'):lakeId===4?'#983e38':k%4?'#21494a':'#315c4d')
 if(k%2)rect(u-w+sin(k)*4,y+k*.59,2+w,1,'#0f333954')
 }
 rect(u-2,y,6,2,'#bf985d')
 }
 }
 for(let j=0;j<4;j++){
 let u=370+13*j,v=65-abs(2-j)*5
 line(u-4,v-2,u,v,'#2b374b');line(u,v,u+4,v-2,'#2b374b')
 }
 pen=old
 return g.canvas
}
function windscreen(t,y){
 c.save()
 c.beginPath();c.rect(0,36,640,y-36);c.clip()
 c.drawImage(helmView,round(-20+6*sin(t*.59)),round(6+3*sin(t*1.09)+sin(t*1.73)))
 // The windshield, trim and highlights share the dashboard's fixed coordinates.
 let glass=new Path2D('M-8 153 L51 92 Q81 58 180 49 Q320 36 460 49 Q559 58 589 92 L648 153 Z')
 c.save();c.translate(0,y-146)
 c.fillStyle='#53edf31c';c.fill(glass)
 for(let [w,col] of [[7,'#163a4a'],[5,'#80c8d4'],[2,'#e3ffff']]){
 c.lineWidth=w;c.strokeStyle=col;c.stroke(glass)
 }
 c.clip(glass)
 for(let [x,w] of [[39,17],[67,4],[152,3],[398,31],[435,6],[484,3]]){
 let p=new Path2D('M'+x+' 151 l133 -110 h'+w+' l-133 110 Z')
 c.fillStyle=w<10?'#d1ffff61':'#d1ffff27';c.fill(p)
 }
 c.restore();c.restore()
}
function helmPlate(x,y,w,h,color,trim){
 for(let [pad,col] of [[0,'#402322'],[2,trim],[4,color]]){
 let a=x+pad,b=y+pad,n=w-pad*2,m=h-pad*2
 rect(a+5,b,n-10,m,col);rect(a+2,b+2,n-4,m-4,col);rect(a,b+5,n,m-10,col)
 }
}
function bolt(a,b){
 disc(a,b,3,3,'#412d27');disc(a,b-1,2,2,'#cfcec1');rect(a-1,b-1,3,1,'#675e59')
}
function helmDial(x,y,name,angle){
 disc(x,y+3,21,21,'#743928')
 for(let [r,col] of [[21,'#24212a'],[20,'#ffebbe'],[18,'#718088'],[16,ui.navy]])disc(x,y,r,r,col)
 for(let i=0;i<11;i++){
 let t=pi*(.82+.136*i)
 line(x+12*cos(t),y+12*sin(t),x+14*cos(t),y+14*sin(t),i>8?red:white)
 }
 line(x,y,x+11*cos(angle),y+11*sin(angle),red,2);disc(x,y,2,2,tan)
 mid(name,x,y+6,white)
}
function helmWheel(hot){
 let x=348,y=286
 disc(x,y+5,80,65,'#3618228a')
 disc(x,y,76,60,'#985535')
 for(let side of [-1,1])for(let i=0;i<4;i++)rect(x+side*47-10,267+i*11,19,3,'#58301f')
 for(let angle of [-2.57,-.57,pi/2]){
 let u=x+65*cos(angle),v=y+52*sin(angle)
 for(let [w,col] of [[17,'#171e27'],[13,'#84969b'],[9,'#dae0d4'],[4,'#486071']])
 line(x-w/2,y-w/2,u-w/2,v-w/2,col,w)
 }
 for(let [rx,ry,w,col] of [[74,58,17,'#111520'],[74,58,12,'#354352'],[74,58,8,'#202837'],[79,63,1,hot?gold:'#81909a']]){
 c.beginPath();c.ellipse(x,y,rx,ry,0,0,tau);c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 for(let i=0;i<32;i++){
 let a=i*pi/16
 rect(x+74*cos(a),y+58*sin(a),2,2,'#65737b')
 }
 disc(x,y,30,27,'#111620');disc(x,y,27,24,'#98a3a4');disc(x,y,25,22,hot?ui.red:ui.navy)
 starMark(c,x,y-8,9,hot?gold:tan)
 mid('Resume',x,y+4,ui.white)
}
function anchorButton(hot){
 const x=459,y=315
 disc(x+1,y+3,22,22,'#431e20')
 for(let [r,col] of [[22,hot?gold:ink],[20,'#e1e2d8'],[19,'#808594'],[17,'#731128'],[15,'#c31e32']])disc(x,y,r,r,col)
 disc(x,y-5,13,9,'#e32d37')
 rect(x-6,y-13,12,1,'#ff8a7e')
 // Ring, stock, shank and two upward-pointing flukes.
 disc(x,y-8,4,4,ui.white);disc(x,y-8,2,2,'#de2235')
 rect(x-1,y-5,3,16,ui.white);rect(x-6,y-3,13,2,ui.white)
 for(let d of [-1,1]){
 line(x-1,y+8,x-1+d*8,y+4,ui.white,3)
 for(let j=0;j<6;j++)rect(x+d*9-floor(j/2),y+j,1+j,1,ui.white)
 }
}
function helmConsole(active){
 const steel='#b1babe',cream='#ffecbc'
 rect(0,212,640,148,'#9c5434')
 for(let j=0;j<47;j++){
 rect(0,214+3*j,640,2,j%3?'#ae643c':'#b96f42')
 for(let k=0;k<13;k++)rect((k*59+j*73)%640,214+3*j,7+(j*k)%32,1,j%3?'#c9855066':'#5a2b253e')
 }
 for(let i=0;i<640;i+=7){rect(i,218,4,1,cream);rect(i,352,4,1,cream)}
 // Recessed glovebox, leather-bound field guide and score pad.
 helmPlate(16,225,207,120,'#181922','#ebad6b')
 rect(23,233,193,12,'#0d1019')
 rect(24,336,191,3,'#574039')
 helmPlate(31,231,75,106,'#8d1c26',active===openGuide?gold:'#4d2122')
 rect(39,236,4,96,'#50182a');rect(44,236,2,96,'#d13b31')
 for(let v of [242,246,319,322])rect(48,v,51,1,gold)
 mid('Fish',73,254,cream);mid('Guide',73,305,cream)
 disc(73,282,24,14,'#e9ae58');disc(73,282,23,13,'#283635')
 swimmingFish(0,73,282,20,1,{beat:1,sway:0})
 rect(114,244,92,94,'#080d16')
 bevel(112,240,92,95,'#f9e8bb',active===showBoard?gold:'#ede7cd','#bf965d')
 for(let i=0;i<9;i++){rect(119+i*9,237,4,10,ink);rect(120+i*9,237,2,8,steel)}
 mid('Leaderboard',158,254,'#173750');rect(118,265,80,2,'#ad3832')
 for(let j=0;j<6;j++){
 let v=274+9*j
 rect(118,v+4,79,1,'#8ea79f');rect(127,v-2,1,9,'#df9a83')
 text(j+1,119,v-3,'#314661')
 for(let k=0;k<18+j%4*4;k++)rect(132+k,v+sin(k*2+j)*2,1,1,'#385977')
 rect(175,v,14-j,1,'#385977')
 }
 line(187,323,207,272,ink,4);line(188,322,208,272,gold,2);rect(207,271,4,5,red)
 helmDial(241,265,'F',-1.3);helmDial(459,265,'RPM',-2.74)
 helmWheel(active===pause)
 anchorButton(active===askExit)
 // Chrome throttle gate and red bakelite shift knob.
 helmPlate(511,225,110,120,'#a5a6a1',active===openSettings?gold:'#e1d7bd')
 rect(518,231,95,3,'#f9edd5')
 for(let i=0;i<10;i++)rect(518,238+i*10,95,4,'#d9d8c948')
 for(let x of [522,609])for(let y of [237,334])bolt(x,y)
 helmPlate(558,235,25,84,'#14222b','#6f7376')
 for(let i=0;i<3;i++){
 text('FNR'[i],592,248+i*25,ink);rect(583,251+i*25,6,2,ink)
 }
 line(565,299,542,251,ink,10);line(565,299,542,251,'#586774',7);line(566,299,543,251,'#e6eddb',3)
 for(let [r,col] of [[17,ink],[15,'#76192a'],[13,'#b61e2a'],[10,'#ee4937']])disc(546,253-r*.14,r,r,col)
 disc(542,245,5,3,'#ffae70');rect(540,243,5,2,white)
 keyFace(530,320,72,17,active===openSettings);mid('Controls',566,325,ui.white)
 for(let x of [8,632])for(let y of [225,345])bolt(x,y)
}
function toggleHelmHelp(){helmHelp=!helmHelp;buttons=[]}
function helmScreen(){
 let now=performance.now(),t=now/1000
 if(!helmView)helmView=buildVista()
 let drop=round(147*(1-clamp((now-helmStart)/420,0,1))**3)
 windscreen(t,146+drop)
 let items=pauseItems(),active=items[pauseChoice]?.[1]||pause
 c.save();c.translate(0,drop)
 helmConsole(active)
 c.save();c.translate(0,-147)
 gearToolbar()
 mid('Paused  /  '+hint('pause')+' resume  /  Arrows choose  /  '+hint('use')+' '+items[pauseChoice][0],320,343,white)
 c.restore()
 c.restore()
 // Only the raised console's controls should receive hits, never the map underneath.
 buttons=[]
 header()
 buttons.push([0,37,640,109+drop,pause])
 if(items.some(row=>row[1]===openWell))buttons.push([326,4,141,29,openWell])
 let targets=[[28,228,80,112,openGuide],[110,233,101,107,showBoard],[265,218,167,139,pause],[507,223,118,124,openSettings],[436,292,46,46,askExit]]
 for(let [x,y,w,h,fn] of targets)buttons.push([x,y+drop,w,h,fn])
 if(active===openWell)bevel(362,29,70,3,gold,gold,gold)
 button('?',596,191+drop,29,14,toggleHelmHelp,active===toggleHelmHelp)
 if(helmHelp)helmInstructions()
 if(wellView)drawWell()
}

function helmInstructions(){
 overlay(478,248,'Quick guide')
 let lines=['Return to the west marina before 3 PM.','Late / Lose 1% per minute until 4:40 PM.',
 hint('up')+' throttle / '+hint('down')+' reverse / '+hint('left')+' '+hint('right')+' turn.',
 'Hold '+hint('use')+' to aim. Release to cast. Use it to dock nearby.',
 'Hold '+hint('reel')+' to reel. Tap '+hint('use')+' to flip the rod.',
 'On BITE tap '+hint('use')+' again to hook. Hold '+hint('down')+' to lift.',
 'Lower and reel. Counter runs. Reel during charges.',
 'Bow during jumps / release both lift and reel.',
 hint('back')+' ends a retrieve. '+hint('mute')+' toggles audio.']
 lines.forEach((n,i)=>mid(n,320,79+i*16,i===5?gold:white))
 button('Back',250,231,140,30,toggleHelmHelp,true)
}

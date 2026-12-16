// Gear, radio and instrument controls share the same keyboard/gamepad navigation.
const kitLabels=['Rod','Reel','Line','Lure','Radio','Sonar','GPS']
const radioStops=[0,2,3,4]
let kitPage=-1,kitRow=0
function atGearBar(){return mode==='map'||mode==='dock'}
function kitX(page){return mode==='retrieve'?305:[54,94,157,232,308,310,310][page]}
function kitItems(page){
 if(page===3&&tackle===bare)return [['Bare hook',0,'Low bite rate / Buy lures at dock',null,'lure',bare]]
 if(page===4)return radioStops.map(i=>[stations[i].name,0,stations[i].description,null,'radio',i])
 if(page>=5)return [true,false].map(on=>[on?'On':'Off',0,page===5?'Scrolling fish finder':'Lake map and route home',null,page===5?'sonarOn':'gps',on])
 return shelves[[1,2,3,0][page]].filter(ownedItem).sort((a,b)=>Number(a[4]==='paint')-Number(b[4]==='paint')||a[5]-b[5])
}
function kitActive(item){return item[4]==='sonarOn'?!!finder()===item[5]:activeItem(item)}
function closeKit(){kitPage=-1;clearInput()}
function openKit(page){
 if(kitPage===page)return closeKit()
 if(!atGearBar()&&!(mode==='retrieve'&&page===4))return
 clearInput();tell('');kitPage=page
 kitRow=max(0,kitItems(page).findIndex(kitActive))
}
function instrument(key,val){
 if(key==='sonarOn'){
 if(!gear.sonar)return tell('Equip a fish finder at the bait shop')
 resetSounder()
 }
 gear[key]=val;save()
 effect('click')
}
function chooseKit(i){
 if(kitPage<0)return
 let item=kitItems(kitPage)[i]
 if(!item||!ownedItem(item))return
 let [title,,,,key,val]=item
 closeKit()
 if(['gps','sonarOn','radio'].includes(key))return instrument(key,val)
 gear[key]=val
 if(key==='lure')tackle=val
 if(key==='reel')aim=maxCast()
 save();sound(530,.085,695,'triangle',.045);tell(title+' equipped',.95)
}
function kitAction(id){
 if(kitPage===4&&(id==='prev'||id==='next'))return setMusic(gear.musicVolume+(id==='prev'?-10:10))
 let n=kitItems(kitPage).length
 if(['back','pause','kit'].includes(id))return closeKit()
 if((id==='left'||id==='right')&&atGearBar())return openKit((kitPage+(id==='left'?6:1))%7)
 if(id==='up'||id==='down')kitRow=(kitRow+(id==='up'?n-1:1))%n
 if(id==='use')chooseKit(kitRow)
}
function spool(a,b,braid){
 let thread=threads[braid]
 disc(a,b+2,10,9,ink)
 for(let j=-4;j<5;j++){
 disc(a,b+j,9,4,abs(j)>2?ink:thread)
 if(j%2===0)rect(a-7,b+j,12,1,'#28526488')
 }
 disc(a,b-5,9,4,tan);disc(a,b-5,6,3,rust);disc(a,b-5,3,2,ink)
 line(a+6,b+5,a+12,b+7,thread)
}
function rodInHolder(){
 // A curved blank, metal guides, hanging float and brass baitcasting reel.
 let shaft=blanks[gear.rod],thread=threads[gear.line]
 let tip=58+round(sin(time*1.6))
 let px=19,py=313
 for(let i=1;i<=26;i++){
 let t=i/26,a=round(19+25*t+(tip-44)*t*t),b=round(313-112*t)
 line(px,py,a,b,ink,i<15?4:3)
 line(px+1,py,a+1,b,shaft,i<15?2:1)
 if(i%5===1){rect(a,b,4,2,gold);rect(a+4,b,3,3,ink);rect(a+5,b+1,1,1,white)}
 px=a;py=b
 }
 line(30,286,tip+5,202,'#10263288',2);line(31,286,tip+5,202,thread)
 let floatX=tip+6+round(sin(time*2)*2)
 line(tip+5,202,floatX,242,thread)
 disc(floatX,243,3,5,ink);disc(floatX,243,2,4,white)
 rect(floatX-2,240,5,4,red);rect(floatX,236,1,4,gold)
 line(18,315,23,295,ink,6);line(19,315,24,295,tan,4)
 for(let i=0;i<4;i++)rect(20+i,312-i*4,4,1,rust)
 disc(31,289,9,9,ink);disc(31,288,7,7,reelColors[gear.reel]);disc(31,288,5,5,rust)
 disc(31,288,3,3,thread);line(31,288,40,293,white,2);disc(41,294,2,2,ink)
 bevel(11,312,19,15,'#476369','#8fa8a3',ink)
 bevel(9,309,23,6,'#91a29a',white,ink);rect(12,325,18,2,tan)
 rect(18,318,5,3,ink)
}
// Brushed metal faceplate, two knurled knobs and four mechanical presets.
const radioLeft=334,volX=352,tuneX=496,scaleLeft=383,stationPitch=27
let dialDrag=null,needle=null,needleTime=0,showVolumeUntil=0
function setMusic(value){
 let level=clamp(round(value),0,100)
 if(level===gear.musicVolume)return
 showVolumeUntil=performance.now()+950
 gear.musicVolume=level
 if(!dialDrag)save()
}
function tune(step){
 let id=radioStops[clamp(step,0,3)]
 if(id!==gear.radio)instrument('radio',id)
}
function onRadio(a,b){
 return atGearBar()&&!paused&&kitPage<0&&a>=radioLeft&&a<514&&b>=301&&b<335
}
function beginDial(a,b){
 let volume=a<369
 dialDrag={a,b,volume,start:volume?gear.musicVolume:radioStops.indexOf(gear.radio),moved:false}
}
function turnDial(a,b){
 let d=dialDrag
 if(!d)return
 if(paused||!atGearBar()){endDial(false);return}
 let delta=a-d.a+d.b-b
 if(!d.moved&&abs(delta)<2)return
 d.moved=true
 if(d.volume)setMusic(d.start+delta*1.5)
 else tune(d.start+round(delta/15))
}
function endDial(click){
 let d=dialDrag
 dialDrag=null
 if(!d)return
 if(click&&!d.moved&&!paused&&atGearBar()){
 if(d.volume)setMusic(d.start+(d.a<=volX?-10:10))
 else tune((d.start+1)%4)
 }else if(d.volume&&d.moved)save()
}
function chromeKnob(a,value){
 let b=322,t=pi*(.75+1.5*value)
 disc(a+1,b+1,12,11,'#3b3732');disc(a,b,11,11,'#181e22')
 for(let j=0;j<24;j++){
 let r=j*pi/12
 line(a+9*cos(r),b+9*sin(r),a+10*cos(r),b+10*sin(r),j%2?'#68757b':'#f9ebcf')
 }
 disc(a,b,9,9,'#334049');disc(a,b,8,8,'#bdc9c9')
 disc(a,b+1,7,7,'#6d7c85')
 for(let j=-6;j<=6;j++){
 let w=floor(Math.sqrt(42-j*j))
 rect(a-w,b+j,2*w+1,1,['#819099','#97a2a4','#b4bdba','#ccd3ce','#faf8e8','#e5dfce','#b4bab6','#9ca6a7','#818d93','#718089','#59656c','#79878e','#a2adad'][j+6])
 }
 line(a+3*cos(t),b+3*sin(t),a+8*cos(t),b+8*sin(t),'#222635',2)
 rect(a+7*cos(t),b+7*sin(t),1,1,'#ffffff')
}
function dial(){
 let step=radioStops.indexOf(gear.radio),now=performance.now()
 if(needle===null)needle=step
 needle+=(step-needle)*(1-Math.exp(-(now-needleTime)/80))
 needleTime=now
 bevel(radioLeft,301,180,34,'#beb7a3','#fff7de','#39363a')
 rect(336,303,176,1,'#f7efd6');rect(336,322,176,10,'#908c81')
 rect(336,331,176,1,'#e1d8c2')
 for(let a of [338,509]){disc(a,306,2,2,'#746e64');rect(a-1,306,3,1,'#29272a')}
 mid('VOL',352,304,ink);mid('TUNE',496,304,ink)
 chromeKnob(volX,gear.musicVolume/100);chromeKnob(tuneX,needle/3)
 bevel(368,302,112,31,'#756e62','#edebdb','#514942')
 rect(370,304,108,8,'#ddd5bb')
 mid(dialDrag?.volume||now<showVolumeUntil?'Volume '+gear.musicVolume+'%':step?stations[gear.radio].name:'Radio Off',424,304,ink)
 bevel(370,312,108,14,'#14202c','#615c54','#ece3cb')
 for(let j=0;j<=24;j++)rect(376+j*4,314,1,j%3?1:2,'#9aaca8')
 for(let j=0;j<4;j++){
 let u=scaleLeft+j*stationPitch
 mid(['55','80','110','160'][j],u+2,317,j===step?'#ffedb3':'#b4c1bd')
 bevel(u-12,326,25,7,j===step?'#4e3c32':'#222329',j===step?'#bba184':'#58575a','#17151b')
 rect(u-6,329,12,1,j===step?gold:'#67676c')
 }
 let n=scaleLeft-9+needle*stationPitch
 rect(n-1,313,3,12,'#fd432744');rect(n,313,1,12,'#ff3825');rect(n-1,313,3,2,'#ff6748')
 if(atGearBar()){
 for(let i=0;i<4;i++)buttons.push([scaleLeft+i*stationPitch-14,312,stationPitch,23,()=>tune(i)])
 buttons.push([369,301,110,11,()=>openKit(4)])
 }
}
function toggleLever(a,sonar){
 let on=sonar?!!finder():gear.gps,lit=sonar&&!gear.sonar?'#666863':on?mint:red
 bevel(a,301,55,34,ui.navy,ui.edge,ui.shade)
 let u=a+12,v=318,tip=v+(on?-8:8)
 disc(u,v,8,9,'#a5b2b2');disc(u,v,7,8,ink);disc(u,v,5,6,'#4a5961')
 rect(u-4,min(v,tip),9,10,ink)
 for(let j=0;j<5;j++)rect(u-3+j*1.5,min(v,tip),2,10,['#596971','#a2b1b4','#ffffff','#ccd5d7','#869497'][j])
 disc(u,tip,5,4,'#36454e');disc(u,tip-1,4,3,'#b5cbcf');rect(u-3,tip-3,6,2,'#ffffff')
 mid(sonar?'Sonar':'GPS',a+37,307,ui.white)
 disc(a+37,324,5,5,ink);disc(a+37,324,3,3,lit);rect(a+36,322,2,1,white)
 if(atGearBar())buttons.push([a,301,55,34,()=>instrument(sonar?'sonarOn':'gps',!on)])
}
function dashFrame(){
 bevel(0,293,640,67,'#dae1d9','#ffffee','#647878')
 rect(2,295,636,2,'#ffffff');rect(3,356,634,2,'#93a7a7')
 wood(5,298,630,56)
 panel(9,337,622,16)
 for(let a of [6,632])for(let b of [297,354]){
 disc(a,b,3,3,'#526069');disc(a,b-1,2,2,'#dee7dc');rect(a-1,b-1,3,1,'#586665')
 }
}
function gearToolbar(){
 dashFrame()
 let titles=[['Glass','Graphite','Boron','Carbon'][gear.rod],reelNames[gear.reel],['6lb mono','10lb FC','17lb mono','30 braid'][gear.line],names[tackle]]
 const start=[11,89,162,247,333]
 for(let j=0;j<4;j++){
 let a=start[j],w=start[j+1]-a-3,hot=kitPage===j
 keyFace(a,301,w,34,hot)
 let u=a+floor((w+24)/2)
 mid(j===3&&tackle!==bare?'Lure x'+gear.stock[tackle]:kitLabels[j],u,306,ui.silver)
 mid(titles[j],u,320,ui.white)
 if(j===1)c.drawImage(gearCard('reel',gear.reel),48,9,126,70,a+1,310,26,16)
 if(j===2)spool(a+13,318,gear.line)
 if(j===3)lure(tackle,a+13,318,.64,gear.paint)
 if(atGearBar())buttons.push([a,301,w,34,()=>openKit(j)])
 }
 dial();toggleLever(517,true);toggleLever(575,false)
 if(!paused)rodInHolder()
 if(atGearBar()){
 for(let i=0;i<5;i++)buttons.push([45-i*7,194+i*21,29,21,()=>openKit(0)])
 buttons.push([54,201,19,53,()=>openKit(0)])
 }
}
function drawKit(){
 let page=kitPage,items=kitItems(page),w=322,h=60+items.length*22
 let a=kitX(page),b=290-h
 let underlying=buttons.filter(([x,y])=>y===301||y<37)
 buttons=[[0,0,640,360,closeKit],...underlying]
 wood(a,b,w,h)
 panel(a+5,b+5,w-10,h-10)
 text(page===4?'Radio / Vol '+gear.musicVolume+'%  '+hint('prev')+' -  '+hint('next')+' +':kitLabels[page]+(page<4?' inventory':' switch'),a+15,b+14,ui.white)
 button('X',a+w-31,b+8,22,18,closeKit)
 items.forEach((item,j)=>{
 let y=b+30+22*j,focus=j===kitRow
 let [name,,,,type,val]=item
 rect(a+10,y,w-20,21,focus?ui.red:j%2?ui.row:ui.blue)
 if(type==='rod'){
 line(a+18,y+16,a+36,y+3,blanks[val],2);disc(a+24,y+15,3,3,gold)
 }else if(type==='reel')c.drawImage(gearCard('reel',val),48,9,126,70,a+12,y+2,29,17)
 else if(type==='gps'||type==='sonarOn')disc(a+26,y+10,4,4,val?mint:red)
 else if(type==='line')spool(a+26,y+10,val)
 else if(type==='radio'){
 if(val===0)rect(a+21,y+6,9,9,tan)
 else{rect(a+25,y+4,2,10,gold);rect(a+26,y+4,5,2,gold);disc(a+23,y+14,3,2,gold)}
 }else lure(type==='paint'?tackle:val,a+26,y+10,.75,type==='paint'?val:gear.paint)
 text(name,a+44,y+7,ui.white)
 if(type==='lure'&&val!==bare)text('x'+gear.stock[val],a+184,y+7,mint)
 if(type==='paint')text('Color',a+167,y+7,tan)
 if(kitActive(item))text(page===4?'Selected':'Equipped',a+255,y+7,ui.silver)
 buttons.push([a+10,y,w-20,21,()=>chooseKit(j)])
 })
 mid(page===4&&soundOff?'Master sound muted / '+hint('mute')+' to unmute':itemInfo(items[kitRow]),a+w/2,b+h-19,tan)
 rect(7,339,626,15,ink)
 mid((atGearBar()?'Left Right switch / ':'')+'Up Down choose / '+hint('use')+' select / '+hint('back')+' close',320,343)
}

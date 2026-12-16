let buttons=[]
function button(n,a,b,w,h,fn,hot=false){
 keyFace(a,b,w,h,hot)
 mid(n,a+floor(w/2),b+floor((h-7)/2),ui.white)
 buttons.push([a,b,w,h,fn])
}
function speaker(a,b){
 let live=audio?.state==='running'&&!!mix
 let col=soundOff?ui.light:live?ui.white:ui.silver
 keyFace(a,b,35,27)
 rect(a+6,b+11,5,6,col)
 for(let k=0;k<6;k++)rect(a+10+k,b+11-k,1,6+k*2,col)
 if(soundOff){
 line(a+20,b+10,a+27,b+17,red,2);line(a+20,b+17,a+27,b+10,red,2)
 }else if(live){
 for(let r of [5,10])for(let j=-r;j<=r;j++)rect(a+18+cos(j/r)*r,b+13+sin(j/r)*r,2,2,col)
 }else{
 for(let j=0;j<5;j++)rect(a+21+j,b+9+j,1,9-j*2,col)
 }
 buttons.push([a,b,35,27,()=>{if(live||soundOff)toggleSound();else unlock()}])
}
function header(){
 wood(0,0,640,37)
 panel(5,4,192,29)
 let event=activeEvent()
 c.save()
 c.imageSmoothingEnabled=true
 c.imageSmoothingQuality='high'
 c.drawImage(titleShield,101,1,438,159,6,1,85,35)
 c.restore()
 mid(event?event.name:lakes[lakeId].name,143,9,ui.white)
 mid(event?targetLabel(event):'Marina',143,21,ui.silver)
 panel(201,4,121,29)
 text('D'+tourDay()+'/4',207,10,tan)
 text('3PM',207,21,clock<=finalHour?red:mint)
 let stamp=clockText().split(' ')
 mid(stamp[0],269,12,clock<=finalHour?(sin(time*7)>0?'#ff433b':'#ffb9a0'):white,2)
 text(stamp[1],303,15,gold)
 let risk=well.some(offTarget)
 keyFace(326,4,141,29,risk)
 if(!paused)buttons.push([326,4,141,29,openWell])
 text(risk?'WELL!':'WELL',331,15,ui.white)
 for(let j=0;j<5;j++){rect(361+j*8,13,6,11,ink);rect(362+j*8,14,4,9,j<well.length?(offTarget(well[j])?red:mint):ui.blue)}
 mid(total()+' LB',433,15)
 panel(471,4,91,29)
 disc(487,18,7,7,'#b5612d');disc(486,17,6,6,gold);mid('$',486,14,rust)
 text(gear.cash,501,15,gold)
 speaker(566,5);pauseSwitch()
}
function meter(n,val,extra,fight=false){
 text(n,408,304,gold);text(extra,624-extra.length*6,304)
 bevel(407,316,219,13,ink)
 for(let j=0;j<35;j++)rect(412+j*6,319,5,7,fight?(j<5||j>29?red:mint):j<val*35?gold:'#4d4936')
 if(fight)rect(411+val*210,316,3,13,white)
}
function footer(){
 wood(0,293,640,67)
 panel(5,337,630,19)
 if(mode==='fight')return fightFooter()
 if(['retrieve','bite','windIn'].includes(mode))return retrieveFooter()
 gearToolbar()
 if(mode==='dock'){
 if(kitPage<0){
 let a=352,b=115,h=106
 rect(a+4,b+5,240,h,'#12202b65')
 wood(a,b,240,h);panel(a+5,b+5,230,h-10)
 mid(lakes[lakeId].name+' Marina',a+120,b+14,ui.white)
 button(activeEvent()?'Launch Boat':'Select Tournament',a+11,b+30,124,30,leave,dockChoice===0)
 button('Bait Shop',a+141,b+30,88,30,enterShop,dockChoice===1)
 buttons.push([dockX-40*dockScale-round(camX),dockY+72*dockScale-round(camY),148*dockScale,103*dockScale,enterShop])
 if(started&&well.some(offTarget)){
 bevel(a,b-38,240,36,'#831f28',red,ink)
 mid('Non-target in well / Weigh-in = DQ',a+120,b-30,white)
 mid(gear.cash<speciesFine?'Game Over! Open WELL to release':'$'+speciesFine+' fine / Open WELL to release',a+120,b-17,gold)
 }
 if(!started)button('Back to Cabin',a+11,b+65,218,29,morning,dockChoice===2)
 else button(well.some(offTarget)?'Weigh In / Accept DQ':'Weigh In / End Day',a+11,b+65,218,29,finish,dockChoice===2)
 }
 mid('Left Right choose / '+hint('use')+' select / '+hint('reel')+' shop / '+hint('kit')+' gear / '+hint('pause')+' pause',320,343)
 }else{
 if(kitPage<0&&!near()&&['charge','cast'].includes(mode)){
 bevel(228,271,184,16,ui.navy,ui.edge,ui.shade)
 for(let j=0;j<34;j++)rect(235+j*5,276,4,6,j<34*power?gold:'#4a5651')
 }
 let help=hint('up')+' throttle / '+hint('down')+' reverse / '+hint('left')+' '+hint('right')+' turn / Hold '+hint('use')+' to aim / '+hint('kit')+' gear'
 if(mode==='charge')help=dryBank(...target())?'Dry bank! Change aim or lose your lure':'Aim with directions or mouse / Release to cast'
 else if(near())help='Click the prompt to dock / Move away to cast'
 mid(help,320,343)
 }
}
function overlay(w,h,title){
 rect(0,37,640,256,'#16152789')
 let a=320-w/2,b=165-h/2
 wood(a,b,w,h);panel(a+7,b+7,w-14,h-14)
 mid(title,320,b+15,ui.white,2)
 buttons=[]
}
let wellView=null
function openWell(){
 if(wellView||['catch','release','cull'].includes(mode))return
 wellView={index:0,confirm:false,fromPause:paused}
 if(!paused)pause()
 buttons=[]
}
function closeWell(){
 if(!wellView)return
 let resume=!wellView.fromPause
 wellView=null;buttons=[]
 if(resume)pause()
 else clearInput()
}
function browseWell(delta){
 if(wellView&&!wellView.confirm&&well.length)
 wellView.index=(wellView.index+well.length+delta)%well.length
}
function wellAction(id){
 let view=wellView
 if(!view)return
 if(id==='pause')return closeWell()
 if(id==='back'){
 if(view.confirm)view.confirm=false
 else closeWell()
 }else if(id==='left'||id==='right')browseWell(id==='left'?-1:1)
 else if(id==='use'&&well.length){
 if(!view.confirm)view.confirm=true
 else{
 // The bag is sorted heaviest first. Removing one preserves that order.
 well.splice(view.index,1)
 view.index=clamp(view.index,0,max(0,well.length-1))
 view.confirm=false
 save()
 }
 }
 buttons=[]
}
function drawWell(){
 let {index,confirm}=wellView,f=well[index],t=performance.now()/1000
 overlay(424,246,'Livewell')
 button('X',484,54,31,22,closeWell)
 mid(well.length+' / 5 fish     Eligible '+total()+' lb',320,81,tan)
 bevel(130,96,380,100,ui.navy,ui.shade,ui.edge)
 for(let j=0;j<8;j++)rect(132,98+j*12,376,12,['#487eaf','#386c9e','#2c5d91','#254f7f','#20446e','#193955','#162f4d','#11243a'][j])
 for(let j=0;j<54;j++){
 let u=134+j*73%355
 rect(u,100+j%6,5+5*sin(t*2+j),1,'#c3ecff88')
 if(j%2)rect(u,189-(j*47+t*9)%80,2,2,'#b2dbff74')
 }
 if(!f){
 mid('Your livewell is empty',320,143,white,2)
 button('Close',247,236,146,31,closeWell,true)
 return
 }
 swimmingFish(f.i,320,145+sin(t*2)*2,f.i===3?71:f.i===5?76:88,1,{beat:t*3,sway:.5})
 if(!confirm&&well.length>1){
 button('<',139,124,37,42,()=>browseWell(-1))
 button('>',464,124,37,42,()=>browseWell(1))
 }
 mid(species[f.i]+' / '+f.lb.toFixed(2)+' lb',320,203,gold,2)
 if(offTarget(f)&&!confirm)mid('Non-target / Release before weigh-in or face DQ and $'+speciesFine+' fine',320,224,red)
 else mid(confirm?'Release this fish? It will leave your tournament bag.':'Fish '+(index+1)+' of '+well.length,320,224,confirm?red:mint)
 button(confirm?'Confirm release':'Release fish',157,241,158,30,()=>wellAction('use'),confirm)
 button(confirm?'Cancel':'Close',325,241,158,30,()=>wellAction('back'),!confirm)
}
function pauseItems(){
 let list=[['Resume',pause],['Controls',openSettings],['Quick guide',toggleHelmHelp]]
 if(!['catch','release','cull'].includes(mode))list.push(['Livewell',openWell])
 list.push(['Fish Guide',openGuide],['Leaderboard',showBoard],['Save and exit',askExit])
 return list
}
function modal(){
 if(mode==='release'){
 overlay(476,250,'Non-target species')
 bevel(96,78,448,34,'#791c25',red,ink)
 mid('Weighing in with this fish will disqualify you',320,85,white)
 mid('$'+speciesFine+' fine / Game Over if you cannot pay!',320,98,gold)
 swimmingFish(caught.i,320,151,caught.i===3?66:74,1,{beat:time*3,sway:.4})
 mid(species[caught.i]+' / '+caught.lb.toFixed(2)+' lb',320,189,gold,2)
 let swap=well.length>=5?well[cullIndex()]:null
 mid(swap?'Keeping replaces '+species[swap.i]+' / '+swap.lb.toFixed(2)+' lb':'Target / '+targetLabel(activeEvent())+'     This fish scores 0 lb',320,212,swap?red:tan)
 button(keepRisk?'Release Fish':'> Release Fish <',105,229,208,32,()=>next(false))
 if(!keepRisk)rect(107,257,204,2,ui.white)
 bevel(327,229,208,32,keepRisk?ui.red:ui.dark,keepRisk?ui.white:ui.light,ui.shade)
 mid(keepRisk?'> Keep Anyway <':'Keep Anyway',431,241,white)
 buttons.push([327,229,208,32,()=>{if(mode==='release')next(true)}])
 mid('Left Right choose / '+hint('use')+' select / Release before weigh-in to avoid penalty',320,269,tan)
 }
 else if(mode==='cull'){
 overlay(480,244,'Livewell full')
 let small=well[cullIndex()]
 ;[caught,small].forEach((f,i)=>{
 let u=213+214*i
 bevel(u-101,80,202,104,ui.row,i?ui.edge:ui.white,ui.shade)
 mid(i?(offTarget(f)?'Non-target in well':'Smallest in livewell'):'New catch',u,89,i?tan:mint)
 fish(f.i,u,119,3,i?-1:1,time)
 mid(f.mark?.boss||species[f.i],u,144)
 mid(f.lb.toFixed(2)+' lb',u,160,gold,2)
 })
 mid('Net gain  +'+(caught.lb-(offTarget(small)?0:small.lb)).toFixed(2)+' lb',320,195,mint,2)
 button(offTarget(small)?'Keep & Release Non-target':'Keep & Release Smallest',110,222,206,30,()=>next(true),true)
 button('Release New Catch',324,222,206,30,()=>next(false))
 mid(hint('use')+' keep / '+hint('back')+' release',320,260,tan)
 }
 else{
 overlay(360,228,'Landed!')
 swimmingFish(caught.i,320,132,caught.i===3?71:caught.i===5?76:88,1,{beat:time*3,sway:.5})
 if(caught.mark?.boss)mid(caught.mark.boss,320,82,gold)
 mid(species[caught.i]+' / '+caught.lb.toFixed(2)+' lb',320,180,gold)
 button('Continue',248,224,144,28,()=>next(true),true)
 }
}
function dockPrompt(){
 let key=readable(bindings.use[lastDevice][0],lastDevice)
 let label=clock<=0?'Press '+key+' to weigh in'+(well.some(offTarget)?' / Non-target! DQ and fine':''):'Press '+key+' to dock'
 let w=max(174,6*label.length+26),a=320-floor(w/2),b=70
 wood(a,b,w,35)
 button(label,a+5,b+5,w-10,25,dock,true)
 for(let j=0;j<6;j++)rect(314+j,b+35+j,12-j*2,1,gold)
}
let exitPrompt=null
function askExit(){
 exitPrompt={yes:false,failed:false}
 buttons=[]
}
function answerExit(yes){
 if(!exitPrompt)return
 if(yes){
 // Snapshot before changing mode, so the dock and pending catches are preserved.
 save()
 if(!saved){exitPrompt.failed=true;exitPrompt.yes=false;return}
 started=false;paused=false;mode='title';titleRow=activeSlot
 helmView=null;helmHelp=false;pauseChoice=0;kitPage=-1
 castSource='';clearInput();tell('');canvas.style.cursor=''
 }
 exitPrompt=null;buttons=[]
}
function exitAction(id){
 if(id==='back'||id==='pause')return answerExit(false)
 if(['left','right','up','down'].includes(id))exitPrompt.yes=!exitPrompt.yes
 if(id==='use')answerExit(exitPrompt.yes)
}
function exitDialog(){
 rect(0,0,640,360,'#040c1ac0')
 buttons=[]
 wood(108,110,424,140);panel(115,117,410,126)
 mid('Return to main menu?',320,131,ui.white,2)
 mid('Would you like to save and exit to the main menu?',320,158,ui.silver)
 let casting=['cast','retrieve','windIn','bite','fight'].includes(mode)
 let note=casting?'You will resume in the boat. This cast will end.':
 'Career '+(activeSlot+1)+' / '+players[angler].name+' / '+dateLabel()
 mid(exitPrompt.failed?'Save failed. Check browser storage and try again.':note,320,177,exitPrompt.failed?red:gold)
 button('Cancel',137,196,177,33,()=>answerExit(false),!exitPrompt.yes)
 button('Save & Exit',326,196,177,33,()=>answerExit(true),exitPrompt.yes)
}
function hud(){
 buttons=[]
 if(exitPrompt){
 if(mode==='cabin')cabinRoom()
 else helmScreen()
 return exitDialog()
 }
 if(settings)return controlsPanel()
 if(guideOpen)return fishGuide()
 if(mode==='title')return titleScreen()
 if(mode==='pick')return chooseScreen()
 if(mode==='events')return eventScreen()
 if(mode==='gameOver')return gameOverScreen()
 if(mode==='end'||board)return scoreboard(mode==='end')
 if(mode==='cabin')return cabinRoom()
 if(paused&&(!wellView||wellView.fromPause))return helmScreen()
 if(mode==='shop'){shop();return}
 if(['retrieve','fight','bite','windIn'].includes(mode))underwater();else map()
 header();footer()
 if(mode==='map'&&near()&&!paused)dockPrompt()
 if(started&&clock<=0){
 rect(6,339,628,15,ui.navy)
 mid('Return to dock / '+lateMinutes()+' min late / Today -'+lateMinutes()+'% / Auto weigh-in 4:40 PM',320,343,red)
 }
 else if(started&&clock<=finalHour&&mode!=='dock'&&!(mode==='map'&&near())){rect(6,339,628,15,ui.navy);mid('Final hour / Return to the west marina / '+hint('use')+' to dock',320,343,red)}
 if(time<until&&notice&&mode!=='bite'&&!(clock<=0&&started)){
 if(mode==='map'&&/^(Line snapped|The fish |Fish ran free)/.test(notice)){
 wood(115,106,410,34);bevel(120,111,400,24,ui.red,ui.white,ui.shade)
 mid(notice,320,120,white)
 }
 else if(['dock','map','cast','charge'].includes(mode)){rect(6,339,628,15,ui.navy);mid(notice,320,343,gold)}
 else tag(notice,320,51,gold)
 }
 if(mode==='dock'&&!saved){rect(6,339,628,15,ui.navy);mid('Progress in memory only',320,343,red)}
 if(mode==='retrieve'&&!paused)button('Radio',554,255,73,25,()=>openKit(4),gear.radio>=2&&!soundOff)
 if(kitPage>=0&&!paused)drawKit()
 if(wellView)return drawWell()
 if(['catch','cull','release'].includes(mode))modal()
}
let last=performance.now()
function frame(now){
 pollPad()
 let dt=min(.5,(now-last)/1000);last=now
 while(dt>0){let step=min(dt,1/60);update(step);dt-=step}
 updateAudio();hud();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
function controlsPanel(){
 buttons=[]
 wood(0,0,640,360)
 panel(7,6,626,348)
 mid('Controls',320,14,ui.white,2)
 text('Action',32,40,tan)
 mid('Keyboard',289,40,tan)
 mid(padId===null?'Gamepad / not connected':'Gamepad / connected',501,40,padId===null?tan:mint)
 commands.forEach(([id,name],row)=>{
 let b=53+row*18
 if(row%2===0)rect(20,b,600,17,ui.row)
 text(name,32,b+5,controlRow===row?gold:white)
 for(let d=0;d<2;d++){
 let a=d?389:194,w=d?224:190
 let value=bindings[id][d].map(k=>readable(k,d)).join(' + ')
 button(value,a,b,w,17,()=>listen(row,d),controlRow===row&&controlCol===d)
 }
 })
 let bottom=controlRow===commands.length
 button('Reset to Defaults',194,292,190,23,resetBindings,bottom&&controlCol===0)
 button('Back',389,292,224,23,exitSettings,bottom&&controlCol===1)
 mid(!bindingsSaved?'Storage unavailable / changes last this session':controlNote||'Choose a slot and press the new key or button.',320,322,bindingsSaved?mint:red)
 mid('Select a direction with the stick or D-pad / Action to confirm',320,338,tan)
 if(capture){
 buttons=[]
 rect(0,0,640,360,'#0b121ac9')
 wood(111,104,418,151)
 panel(119,112,402,135)
 mid(commands[controlRow][1],320,126,ui.white,2)
 mid(capture.d?'Press a controller button or move the stick':'Press a keyboard key',320,161)
 mid(controlNote||(capture.d?'Keyboard ':'Gamepad ')+readable(bindings.back[1-capture.d][0],1-capture.d)+' cancels',320,181,tan)
 button('Cancel',260,204,120,26,()=>{capture=null;controlNote=''})
 }
}

function retrieveFooter(){
 let biting=mode==='bite'
 if(mode==='windIn'){
 mid('Returning lure to boat',320,307,gold)
 mid('Choose your next cast on the lake',320,343)
 return
 }
 let reeling=mouse||held('reel')
 button(hint('reel')+'  Hold to reel',10,299,180,34,()=>{if(biting)setHook();else mouse=true},reeling&&!biting)
 button(hint('use')+(biting?'  SET HOOK!':'  Flip / Attract'),196,299,235,34,()=>useAction('use','mouse'),biting||twitch>0)
 if(!biting)button(hint('back')+'  Return to boat',437,299,193,34,returnLure)
 else mid('Tap action now!',533,312,gold)
 mid(names[tackle]+' / '+(biting?'Tap '+hint('use')+' again or click to set the hook':tips[tackle]+' / Left click reel / Right click flip or hook'),320,343,biting?gold:white)
}

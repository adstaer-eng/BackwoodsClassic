// Each binding contains keyboard codes and standard Gamepad button numbers.
// The virtual stick directions can also be reassigned.
const commands=[
 ['up','Throttle',['ArrowUp'],['12','LSUp']],
 ['down','Reverse / Pull rod',['ArrowDown','KeyS'],['13','LSDown']],
 ['left','Turn / Steer left',['ArrowLeft'],['14','LSLeft']],
 ['right','Turn / Steer right',['ArrowRight'],['15','LSRight']],
 ['use','Action / Flip / Hook',['Space','Enter'],['0']],
 ['reel','Reel / Retrieve',['KeyZ'],['2','7']],
 ['pause','Pause',['Escape','KeyP'],['9']],
 ['back','Back / Return',['KeyR'],['1']],
 ['prev','Previous lure',['KeyQ'],['4']],
 ['next','Next lure',['KeyE'],['5']],
 ['kit','Gear / Radio',['Tab'],['3']],
 ['mute','Mute',['KeyM'],['8']]
]
const bindingKey='pinewater.controls.v1'
function defaults(){return Object.fromEntries(commands.map(([id,,k,g])=>[id,[k.slice(),g.slice()]]))}
let bindings=defaults(),bindingsSaved=true
try{
 let stored=JSON.parse(localStorage.getItem(bindingKey)||'null')
 if(stored)for(let id in bindings)for(let d=0;d<2;d++){
 let list=stored[id]?.[d]
 if(Array.isArray(list)&&list.length&&list.every(s=>typeof s==='string'))bindings[id][d]=list
 }
 // Respect any older binding that already occupies the new shortcut.
 for(let d=0;d<2;d++){
 let taken=k=>Object.keys(bindings).some(id=>id!=='kit'&&bindings[id][d].includes(k))
 if(taken(bindings.kit[d][0]))bindings.kit[d]=[(d?['3','6','10','11','16']:['Tab','KeyI','KeyG','KeyT','KeyV']).find(k=>!taken(k))||bindings.kit[d][0]]
 }
 // Give legacy default bindings the S shortcut unless the player assigned it elsewhere.
 if(bindings.down[0].join()==='ArrowDown'&&!Object.values(bindings).some(pair=>pair[0].includes('KeyS')))bindings.down[0].push('KeyS')
}catch{bindingsSaved=false}
function saveBindings(){
 try{localStorage.setItem(bindingKey,JSON.stringify(bindings));bindingsSaved=true}
 catch{bindingsSaved=false}
}
let lastDevice=0,settings=false,capture=null,controlRow=0,controlCol=0,pauseChoice=0,controlNote=''
let padId=null,padDown=new Set(),stick=[0,0],castSource='',focusLost=false
const padNames=['A / Cross','B / Circle','X / Square','Y / Triangle','LB','RB','LT','RT','Select','Start','L3','R3','D Up','D Down','D Left','D Right','Home']
function readable(code,d){
 if(d)return padNames[code]||(/^[0-9]+$/.test(code)?'Button '+code:code.replace('LS','Stick '))
 return code.replace(/^Key|^Digit|^Arrow/,'').replace('ShiftLeft','L Shift').replace('ShiftRight','R Shift').replace('Escape','Esc')
}
function hint(id){
 let code=bindings[id][lastDevice][0]
 return lastDevice&&+code<4?['A','B','X','Y'][+code]:readable(code,lastDevice)
}
function held(id){
 return bindings[id].some((list,d)=>list.some(code=>!!keys[d+':'+code]))
}
function stickHeading(dx,dy){
 if(lastDevice===1&&bindings.right[1].includes('LSRight')&&bindings.left[1].includes('LSLeft')&&
 bindings.up[1].includes('LSUp')&&bindings.down[1].includes('LSDown')&&
 (keys['1:LSUp']||keys['1:LSDown']||keys['1:LSLeft']||keys['1:LSRight']))return Math.atan2(stick[1],stick[0])
 return Math.atan2(dy,dx)
}
function pause(){
 helmStart=performance.now();helmView=null;helmHelp=false;buttons=[];canvas.style.cursor=''

 kitPage=-1
 guideOpen=false;board=false;paused=!paused;clearInput();castSource='';capture=null;settings=false;pauseChoice=0
 if(mode==='charge')mode='map'
}
function exitSettings(){
 settings=false;clearInput()
 if(mode==='title')paused=false
}
function openSettings(){
 settings=true;controlRow=0;controlCol=lastDevice;capture=null;controlNote='';clearInput()
}
function resetBindings(){bindings=defaults();saveBindings();capture=null;controlNote='Defaults restored';clearInput()}
function listen(row,col){
 controlRow=row;controlCol=col;capture={id:commands[row][0],d:col};controlNote='';clearInput()
}
function bind(code){
 let {id,d}=capture,old=bindings[id][d]
 // Swap a displaced action onto a free old key.
 let users=Object.keys(bindings).filter(k=>k!==id&&bindings[k][d].includes(code))
 let spare=old.find(s=>s!==code&&!Object.keys(bindings).some(k=>k!==id&&bindings[k][d].includes(s)))
 if(!spare&&users.some(k=>bindings[k][d].length===1)){
 // Preserve access to actions from legacy bindings.
 let unused=d?['3','10','11','8','16']:['KeyW','KeyF','KeyX','KeyC','KeyV','KeyB']
 spare=unused.find(s=>!Object.values(bindings).some(b=>b[d].includes(s)))
 if(!spare){controlNote='Already in use / choose another input';return}
 }
 for(let k of users){
 let rest=bindings[k][d].filter(s=>s!==code)
 bindings[k][d]=rest.length?rest:[spare]
 }
 bindings[id][d]=[code];saveBindings()
 capture=null;clearInput()
 controlNote=users.length?'Updated '+users.map(k=>commands.find(row=>row[0]===k)[1]+' / '+readable(bindings[k][d][0],d)).join(' + '):'Binding saved'
}
function settingsAction(id){
 let n=commands.length
 if(id==='pause'||id==='back'){exitSettings();return}
 if(id==='up'||id==='down')controlRow=(controlRow+(id==='up'?n:1))%(n+1)
 if(id==='left'||id==='right')controlCol=1-controlCol
 if(id==='use'){
 if(controlRow<n)listen(controlRow,controlCol)
 else if(controlCol===0)resetBindings()
 else exitSettings()
 }
}
function enterShop(){clearInput();pluck([392,494,587]);mode='shop';tell('')}
function dockSelect(j){
 if(j===0)leave()
 else if(j===1)enterShop()
 else if(started)finish()
 else morning()
}
function selectLure(i){
 if(!['dock','map'].includes(mode))return
 if(!owns(i))return tell('Available in the marina shop')
 tackle=gear.lure=i;save()
}
function useAction(id,source){
 if(exitPrompt)return exitAction(id)
 if(mode==='title'||mode==='pick'){
 if(settings)return settingsAction(id)
 if(id==='mute')return toggleSound()
 return titleAction(id)
 }
 if(mode==='events')return eventAction(id)
 if(mode==='gameOver'){if(id==='use')restartRun();return}
 if(mode==='end'){if(id==='use'&&time-results.at>=1.3)next(true);return}
 if(wellView)return wellAction(id)
 if(guideOpen)return guideInput(id)
 if(board)return boardAction(id)
 if(mode==='cabin')return cabinAction(id)
 if(paused){
 if(settings)return settingsAction(id)
 if(helmHelp){if(['use','pause','back'].includes(id))toggleHelmHelp();return}
 if(id==='pause'||id==='back')return pause()
 let items=pauseItems()
 if(['up','down','left','right'].includes(id))pauseChoice=(pauseChoice+(['up','left'].includes(id)?items.length-1:1))%items.length
 if(id==='use')return items[pauseChoice][1]()
 return
 }
 if(mode==='release'){
 if(id==='left'||id==='right')keepRisk=!keepRisk
 if(id==='use'||id==='back')next(id==='use'&&keepRisk)
 return
 }
 if(id==='mute')return toggleSound()
 if(kitPage>=0)return kitAction(id)
 if(id==='kit')return openKit(atGearBar()?0:4)
 if(id==='pause')return pause()
 if(mode==='shop')return shopKey(id)
 if(mode==='dock'){
 let n=3
 if(id==='up'||id==='left')dockChoice=(dockChoice+n-1)%n
 if(id==='down'||id==='right')dockChoice=(dockChoice+1)%n
 if(id==='use')dockSelect(dockChoice)
 if(id==='reel')enterShop()
 if(id==='back'){if(started)leave();else morning()}
 return
 }
 if(['catch','cull','end'].includes(mode)){
 if(id==='use'||(id==='back'&&mode==='cull'))next(id==='use')
 return
 }
 if(mode==='map'&&['prev','next'].includes(id)){
 if(tackle===bare)return tell('Bare hook only / Buy lures at the dock')
 let i=tackle
 do{i=(i+(id==='prev'?5:1))%6}while(!owns(i))
 return selectLure(i)
 }
 if(mode==='map'&&id==='use'){
 if(near()){pluck([440,370,294]);return dock()}
 if(clock>0){castSource=source;charge()}return
 }
 if(mode==='bite'&&id==='use')return setHook()
 if(mode==='retrieve'){
 if(id==='back')return returnLure()
 if(id==='use')flipRod()
 }
}
function press(d,code){
 lastDevice=d
 if(capture){
 if(capture.d===d)bind(code)
 else if(bindings.back[d].includes(code)||bindings.pause[d].includes(code)){capture=null;controlNote=''}
 return
 }
 let source=d+':'+code
 if(keys[source])return
 keys[source]=true
 let matches=id=>bindings[id][d].includes(code)
 let cmd=commands.find(([k])=>matches(k))
 if(cmd)return useAction(cmd[0],source)
 if(d===0&&!paused&&kitPage<0&&/^Digit[1-6]$/.test(code)){
 if(mode==='shop')chooseCategory(+code.at(-1)-1)
 else if(!(started&&mode==='dock'))selectLure(+code.at(-1)-1)
 }
}
function release(d,code){
 let source=d+':'+code
 delete keys[source]
 if(source===castSource){castSource='';launch()}
}
function disconnectPad(){
 if(castSource.startsWith('1:')){mode='map';castSource='';power=0}
 for(let key in keys)if(key.startsWith('1:'))delete keys[key]
 padDown.clear();padId=null;stick=[0,0]
 if(capture?.d===1){capture=null;controlNote='Gamepad disconnected'}
 if(lastDevice===1){lastDevice=0;if(started&&!paused)pause()}
}
function pollPad(){
 if(focusLost||!navigator.getGamepads)return
 let pads
 try{pads=Array.from(navigator.getGamepads()).filter(p=>p&&p.connected!==false)}catch{return}
 let pad=pads.find(p=>p.index===padId)
 if(!pad&&padId!==null)disconnectPad()
 pad=pad||pads[0]
 if(!pad)return
 padId=pad.index
 let now=new Set()
 for(let i=0;i<pad.buttons.length;i++){
 let b=pad.buttons[i]
 if(b&&(b.pressed||b.value>(padDown.has(String(i))?.26:.52)))now.add(String(i))
 }
 stick=[pad.axes[0]||0,pad.axes[1]||0]
 for(let [dir,v] of [['LSLeft',-stick[0]],['LSRight',stick[0]],['LSUp',-stick[1]],['LSDown',stick[1]]]){
 if(v>(padDown.has(dir)?.28:.45))now.add(dir)
 }
 for(let code of padDown)if(!now.has(code))release(1,code)
 let pressed=[...now].filter(k=>!padDown.has(k))
 padDown=now
 if(pressed.length){
 if(!audio||audio.state!=='running')unlock()
 for(let code of pressed){
 let wasCapturing=!!capture
 press(1,code)
 if(wasCapturing||capture)break
 }
 }
}
window.addEventListener('gamepaddisconnected',e=>{if(e.gamepad.index===padId)disconnectPad()})
window.onblur=()=>{endDial(false);focusLost=true;clearInput();if(mode==='charge')mode='map';castSource='';if(started&&!paused)pause()}
window.onfocus=()=>{focusLost=false}
window.addEventListener('pointerdown',unlock,true)
window.addEventListener('pointerup',unlock,true)
window.addEventListener('click',unlock,true)
window.onkeydown=e=>{
 if(!e.code||e.isComposing)return
 if(!capture&&(e.metaKey||e.ctrlKey)&&!e.code.startsWith('Control'))return
 if(capture||commands.some(([id])=>bindings[id][0].includes(e.code)))e.preventDefault()
 if(e.repeat)return
 unlock();press(0,e.code)
}
window.onkeyup=e=>release(0,e.code)
function coords(e){let r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*640/r.width,(e.clientY-r.top)*360/r.height]}
function point(a,b){
 if(kitPage<0&&b>37&&b<293&&['map','charge'].includes(mode)&&!paused){
 a=(a+round(camX))/scaleMap;b=(b+round(camY))/scaleMap;angle=Math.atan2(b-by,a-bx);aim=clamp(hypot(a-bx,b-by),4*units,maxCast())
 }}
canvas.onpointermove=e=>{
 let [a,b]=coords(e)
 if(paused&&!settings&&!guideOpen&&!board&&!wellView&&!helmHelp&&!exitPrompt){
 let hit=buttons.find(([x,y,w,h])=>a>=x&&a<x+w&&b>=y&&b<y+h)
 canvas.style.cursor=hit?'pointer':'default'
 let index=pauseItems().findIndex(item=>item[1]===hit?.[4])
 if(index>=0)pauseChoice=index
 return
 }
 canvas.style.cursor=''
 if(dialDrag)return turnDial(a,b)
 if(kitPage>=0){
 let items=kitItems(kitPage),u=kitX(kitPage)
 let row=floor((b-(260-22*items.length))/22)
 if(a>=u+10&&a<u+312&&row>=0&&row<items.length)kitRow=row
 }else point(a,b)
}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.onpointerdown=e=>{
 if(e.button===2&&kitPage>=0)return closeKit()
 if(e.button===2){if(!paused&&['retrieve','bite'].includes(mode))useAction('use','mouse');return}
 if(e.button)return
 let [a,b]=coords(e)
 if(onRadio(a,b)&&(a<369||a>=479)){
 canvas.setPointerCapture?.(e.pointerId);beginDial(a,b);return
 }
 let hit=buttons.slice().reverse().find(([u,v,w,h])=>a>=u&&a<u+w&&b>=v&&b<v+h)
 if(hit)return hit[4]()
 if(paused)return
 if(mode==='bite')return setHook()
 if(mode==='map'&&b>37&&b<293){
 if(near())return dock()
 if(clock>0){point(a,b);mouse=true;castSource='mouse';charge()}
 }else if(mode==='retrieve'||mode==='fight')mouse=true
}
canvas.onpointercancel=()=>endDial(false)
canvas.addEventListener('wheel',e=>{
 let [a,b]=coords(e)
 if(!onRadio(a,b)||!e.deltaY)return
 e.preventDefault()
 let d=Math.sign(-e.deltaY)
 if(a<369)setMusic(gear.musicVolume+5*d)
 else tune(radioStops.indexOf(gear.radio)+d)
},{passive:false})
window.onpointerup=()=>{if(dialDrag)return endDial(true);if(mouse&&castSource==='mouse'){castSource='';launch()}mouse=false}

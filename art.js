const canvas=document.querySelector('canvas'),c=canvas.getContext('2d'),{sin,cos,abs,hypot,min,max,round,floor,PI:pi}=Math,tau=pi*2
c.imageSmoothingEnabled=false
c.scale(2,2)
function fleck(x,y,w,h,col){pen.fillStyle=col;pen.fillRect(round(x*2)/2,round(y*2)/2,w,h)}
let pen=c,seed=749,fogLevel=0
const gold='#ffcf56',white='#fff2c6',mint='#99e7ac',ink='#241c25',rust='#743b28',pine='#163d3a',red='#ff7852',tan='#ecb879'
function rnd(){return (seed=seed*16807%2147483647)/2147483647}
function clamp(v,a,b){return max(a,min(b,v))}
function rect(a,b,w,h,col){pen.fillStyle=fogLevel?mist(col):col;pen.fillRect(round(a),round(b),round(w),round(h))}
function line(a,b,u,v,col,w=1){
 let n=max(1,Math.ceil(max(abs(a-u),abs(b-v))))
 for(let j=0;j<=n;j++)rect(a+(u-a)*j/n,b+(v-b)*j/n,w,w,col)
}
function disc(a,b,w,h,col){
 for(let j=-floor(h);j<=h;j++){let k=round(w*Math.sqrt(1-(j/max(h,1))**2));rect(a-k,b+j,k*2+1,1,col)}
}
// Five-column bitmap alphabet. All game text uses the same pixel grid.
const glyphs='ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.:/+$!?-[]<>%='.split('')
const bitmaps=('7e1111117e 7f49494936 3e41414122 7f4141221c 7f49494941 7f09090901 3e41495172 7f0808087f 41417f4141 204040403f 7f08142241 7f40404040 7f020c027f 7f0408107f 3e4141413e 7f09090906 3e4151215e 7f09192946 4649494931 01017f0101 3f4040403f 1f2040201f 3f4038403f 6314081463 0304780403 6151494543 3e5149453e 00427f4000 4261514946 2141454b31 1814127f10 2745454539 3c4a494930 0161090503 3649494936 064949291e 0060600000 0036360000 6010080403 08083e0808 244a7f4922 00005f0000 0201510906 0808080808 007f414100 0041417f00 0814224100 0041221408 2313086462 1414141414').split(' ')
const font={}
glyphs.forEach((g,i)=>font[g]=bitmaps[i].match(/../g).map(b=>parseInt(b,16)))
font[',']=[0,64,48,0,0]
font["'"]=[0,0,7,0,0]
font['&']=[54,73,85,34,80]
function text(t,a,b,col=white,s=1,center=false){
 t=String(t).toUpperCase();if(center)a-=floor((t.length*6-1)*s/2)
 for(let ch of t){
 let bits=font[ch]
 if(bits)for(let j=0;j<5;j++)for(let k=0;k<7;k++)if(bits[j]>>k&1)rect(a+j*s,b+k*s,s,s,col)
 a+=6*s
 }
}
function mid(t,a,b,col,s){text(t,a,b,col,s,true)}
function bevel(a,b,w,h,fill,hi=tan,lo=rust){
 rect(a,b,w,h,ink);rect(a+1,b+1,w-2,h-2,lo);rect(a+1,b+1,w-3,h-3,hi);rect(a+2,b+2,w-4,h-4,fill)
}
// Enamel panels and pressed keys share the crest's navy, white and red.
const ui={navy:'#11243a',row:'#193553',blue:'#254c76',edge:'#83a4c8',shade:'#061326',
 white:'#fffdf5',silver:'#c6dbef',red:'#b32339',light:'#ff7480',dark:'#681630'}
function panel(a,b,w,h){
 bevel(a,b,w,h,ui.navy,ui.edge,ui.shade)
 rect(a+2,b+h-4,w-4,2,ui.red)
}
function keyFace(a,b,w,h,hot=false){
 bevel(a,b,w,h,hot?ui.red:ui.navy,hot?ui.white:ui.edge,ui.shade)
 rect(a+2,b+2,w-4,1,hot?ui.light:ui.blue)
 rect(a+2,b+h-4,w-4,2,hot?ui.dark:ui.red)
}
function wood(a,b,w,h){
 bevel(a,b,w,h,'#95512f','#ffcf82','#502b25')
 for(let j=3;j<h-3;j+=3){
 for(let k=0;k<w-30;k+=41)rect(a+3+k+(j*7+k)%14,b+j,min(6+(j*11+k)%21,w-k-19),1,j%2?'#ab6337':'#80402b')
 }
 for(let j=0;j<floor(w/40);j++){
 let u=a+9+(j*47+11)%(w-18),v=b+6+(j*17)%(h-12)
 fleck(u-5,v,11,.5,'#d48b4a');fleck(u-2,v+.5,5,1,'#593026');fleck(u-4,v+2,8,.5,'#74371e')
 }
 for(let u of [a+4,a+w-6])for(let v of [b+4,b+h-6]){rect(u,v,2,2,ink);rect(u,v,1,1,tan)}
}
function sprite(rows,a,b,pal,s=1,flip=false){
 rows.forEach((row,j)=>{for(let k=0;k<row.length;k++)if(pal[row[k]])rect(a+(flip?-k:k)*s,b+j*s,s,s,pal[row[k]])})
}
const species=['Largemouth Bass','Smallmouth Bass','Spotted Bass','Northern Pike','Walleye','Black Crappie']
const names=['Popper','Crankbait','Jig','Spinner','Minnow','Worm','Bare hook']
const paints=['Classic','Firetiger','Pearl']
const fishArt=[
'..............xx.x.x..........',
'.........xxx.xxoxoxox.........',
'xx......xoooxoooooooxxx.......',
'xox...xxxdddddgggggggggxx.....',
'.xoxxxddggggggggghhhghhhxx....',
'.xgggggggghhhhhhgggggyxyggx...',
'..xdddddgdgddgggggghgyyygggx..',
'.xggggghhghghghggghhgggxxxx...',
'.xoxxxhhhhhhhhhhghhhgggxhhx...',
'xox...xxhhhhogggghhhhhhhxx....',
'xx......xxwwhhhhhwwwwwxx......',
'..........xoxxxxoxxxxx........',
'...........x....xx............']
function fish(i,a,b,s=1,dir=1,t=0,pose=null){
 let [d,g,h]=[['#345135','#84a63f','#d4d969'],['#81442a','#c9793c','#f4ba62'],['#375c43','#82a879','#d9d777'],['#28493e','#598557','#c5c960'],['#664426','#ac813a','#ecc666'],['#354850','#85a695','#dedacf']][i]
 let pal={x:'#132733',o:'#d88936',d,g,h,y:gold,w:white},sy=s*[1,.94,1,.72,.87,1.27][i],sx=s*(i===3?1.35:1)
 let phase=pose?.beat??t*6,amp=pose?.sway??.65
 let angle=(pose?.pitch||0)*dir
 if(pose){
 c.save();c.translate(round(a),round(b));c.rotate(angle);a=b=0
 sx*=.48+.52*min(1,abs(pose.heading??dir))
 }
 for(let j=0;j<fishArt.length;j++)for(let k=0;k<fishArt[j].length;k++){
 let q=fishArt[j][k];if(q==='.')continue
 if(k>7&&k<20&&j>=4&&j<9&&i>0){
 if(i===1&&k%4===0||i===5&&(j*7+k*3)%5<2||i===2&&k%3===0&&j%2===0)q='d'
 if(i===3&&(k+j*3)%5===0)q='h'
 }
 let tail=max(0,(20-k)/20)
 let v=b+(j-6)*sy+sin(phase-k*.22)*tail*tail*2.8*sy*amp
 rect(a+(k-14)*sx*dir,v,Math.ceil(sx),Math.ceil(sy),pal[q])
 }
 if(pose)c.restore()
}
// One grid cell is a physical pixel in flight and two underwater.
// Each pattern has a centre row and optional treble hook locations.
const lurePatterns=[
 [5,[5,18],[
 '.......................xxxx',
 '...........xxxxxxxxxxxxdrrx',
 '......xxxxxdddhhhhhhdddrwx',
 '....xxdwhhhhhhhhhhhdrggxrx',
 '..xxdhbbbxbbbxbbbxbrgxxgrx',
 'xsdbbbbbbbbbbbbbbbbrgxxgrxs',
 '...xddhhhhhhhhhhhhhdrggrrx',
 '.....xxwwwwwwwwwwwwdrrrdwx',
 '.......xxxxxxxxxxxxxxxxxxxx']],
 [6,[4,16],[
 '............xxxxxxx',
 '.........xxxdddddddxx',
 '.......xxddhhhhhdddddxx',
 '.....xxdhhhxdbbxdbbgggdx',
 '...xxdhbbbxdbbxdbbgwxxgdx',
 '..xdhbbxbxdbbbxdbbgxxxgdx',
 'xsdbbbxdbxbbxbbbbbrgggrdxs',
 '..xxhdxbbbbbwbbbhhrdrddx',
 '....xxbhhhhwhhhhhhrrrxssw',
 '......xxwwwwwwwrrrrxx..sssw',
 '........xxxxxxxxxxx......ssw']],
 [5,[],[
 '...s................ss',
 '..wsx.............xswwsx',
 '..s.....ddbbdd...xdhhhbdx',
 '..shhhhbbbbbbhd.xdhwbbggdx',
 '...ssddddddddddxxdhbbgxxgx',
 '.....sswwwwwwwwggdbbbgxxgxs',
 '...ddbbbbddhbbbdxdrrrbggrx',
 '..hhbbddbbbdhbbd.xddrrrdx',
 'dbbdd..dhhbbddbbd..xxxxx',
 '...dhbbbd..dbb.hbd',
 '.bbd....dbbd....bd',
 '......dhbd.......d']],
 [9,[],[
 '.....xxxxxx',
 '..xxgwwwwggx....ss',
 '.xgwgggggrrxssswsswsss',
 'xgggggrrrxx..........ws',
 '.xxxxx......xxxx......ws',
 '...........xgwwgx......ws',
 '...s......xgggrx........ws',
 '...ws...ddbxrrx....xxxx..ws',
 '....sddhhbbdxxdd.xdhhhbdx.s',
 '..hhsswwwwwwwwggxdhbbgxgxws',
 '...ddbbdddddbbdgxdbbrggdx',
 '.dhbbddhhhhbbbd..xrrrdxx',
 'bbd..dhbbdddhbbd..xxxx',
 '...hbbd..dbb..hbd',
 '.........bd....bd']],
 [4,[6,19],[
 '..............xxxxxxxx',
 'xx......xxxxxxddddddddxxx',
 'xbxx.xxxdhhhhhhhhhhhgggddx',
 '.xdbxdhhbbbxbbbxbbbgwxxgbx',
 '..xdbbbbbxbxbbbbbbbgxxxgbxs',
 '.xhbxhbhbhbhbhbhbhbhggrdx',
 'xhxx.xwwwwwwwwwwwwwwrrxxss',
 'xx....xxxxxxxxxxxxxxxx...sw']],
 [5,[],[
 '....xxxx..............ss',
 '..xxdhhdx............ws',
 '.xdhbdbbdx..........xxxxx',
 'xdhbx.xbbdx.......xxdhhhdxx',
 'xbdx..xdbbdx....xxdhbbdbbbxs',
 'xbdx...xdbbdxxxxdhbbdbbdbdx',
 'xdbdx...xdbbdbdhbbdbbddddx',
 '.xdbdx...xddbbdbbdddxsxxx',
 '..xxbx....xxxxxxxxxx.s',
 '...xdx........s......w',
 '..xdx.........ws....ws',
 '.xx............sswwss']]
]
const lureFinishes=[
 ['#b83227','#fff1be','#fffde9'],['#377139','#aacf42','#e9f77d'],
 ['#813140','#f18130','#ffc45c'],['#ad5419','#ffcc37','#ffef82'],
 ['#24528a','#51bdd0','#bdfaff'],['#693266','#c5659e','#fba4c4'],
 ['#267137','#b8e935','#eeff76'],['#7181ba','#c5deef','#f7ffff']
]
function lure(i,a,b,s=.75,color=0){
 if(i===bare){
 disc(a,b-6*s,3*s,3*s,ink);disc(a,b-6*s,2*s,2*s,white)
 for(let shade of [0,1]){
 let metal=shade?'#d8eeec':ink,w=shade?1:3
 let points=[[0,-6],[0,4],[-2,7],[-6,7],[-9,4],[-9,0],[-6,3]]
 for(let j=1;j<points.length;j++){
 let [u,v]=points[j-1],[p,q]=points[j]
 line(a+u*s+shade,b+v*s+shade,a+p*s+shade,b+q*s+shade,metal,w)
 }
 }
 return
 }
 // Keep skirts and the curled worm in proportion to their smaller bodies.
 if(s>.5&&(i===2||i===3||i===5))s*=.9
 const [center,hooks,rows]=lurePatterns[i]
 const [d,body,h]=lureFinishes[color?5+color:i]
 const pal={x:'#192333',s:'#95b4c1',w:'#fffef1',g:gold,r:'#ff6233',d,b:body,h}
 const left=round(a*2),top=round(b*2)
 function pixel(u,v,col){
  const x=round(u*s*2),y=round(v*s*2)
  fleck((left+x)/2,(top+y)/2,(round((u+1)*s*2)-x)/2,(round((v+1)*s*2)-y)/2,col)
 }
 function draw(pattern,x,y){
  pattern.forEach((row,j)=>{
   for(let k=0;k<row.length;k++)if(row[k]!=='.')pixel(x+k,y+j,pal[row[k]])
  })
 }
 for(const x of hooks)draw(['..s..','..s..','..w..','s.w.s','w.s.w','.sws.'],x-16,x<10?1:4)
 draw(rows,-14,-center)
}

function starMark(g,x,y,r,color){
 g.fillStyle=color;g.beginPath()
 for(let i=0;i<10;i++){
 let a=i*pi/5-pi/2,d=i%2?r*.43:r
 g.lineTo(x+d*cos(a),y+d*sin(a))
 }
 g.closePath();g.fill()
}

// Bake the character layers at sprite resolution. Integer scan lines keep
// diagonals crisp even on the large character cards.
function paintAngler(i){
 const old=pen,g=surface(180,184);pen=g
 const vir=i===0,bo=i===1,trixie=i===2,ruby=i===3,roscoe=i===4,gal=trixie||ruby
 const K='#141526',W='#fff3cd',G='#ffbf43',B='#683237'
 const [deep,shadow,skin,lit,shine]=[
 ['#783c39','#b85c43','#e9985f','#ffc586','#ffe4ae'],
 ['#743438','#bb5036','#e37746','#ffad68','#ffda92'],
 ['#9c3d45','#d77963','#ffbb90','#ffdcac','#fff5dd'],
 ['#83303b','#c96553','#f9a978','#ffd59b','#fff0c8'],
 ['#36192b','#542131','#813d30','#b6613c','#f69857']][i]
 const [hd,hair,hlight]=[
 ['#564454','#ac9490','#ffedc8'],['#562338','#a54320','#f28732'],
 ['#b06021','#f5b52d','#fff7a8'],['#692035','#c73c20','#ff9239'],
 ['#211a2b','#3e2932','#78504a']][i]
 const [dark,cloth,tone,high]=[
 ['#501e33','#972936','#d84c31','#ff9552'],['#32405a','#637586','#c9c5a4','#fff0c5'],
 ['#162745','#204287','#447bd1','#9bc6ff'],['#721f48','#b32b50','#e94e58','#ffa16e'],
 ['#531b33','#b51f33','#e74039','#ff9873']][i]
 function P(col,...points){
 let lo=200,hi=-1
 for(let j=1;j<points.length;j+=2){lo=min(lo,points[j]);hi=max(hi,points[j])}
 for(let y=lo;y<=hi;y++){
 let xs=[]
 for(let j=0,k=points.length-2;j<points.length;k=j,j+=2){
 let a=points[j+1],b=points[k+1]
 if((a>y)!==(b>y))xs.push(round(points[j]+(points[k]-points[j])*(y-a)/(b-a)))
 }
 xs.sort((a,b)=>a-b)
 for(let j=0;j<xs.length;j+=2)rect(xs[j],y,max(1,xs[j+1]-xs[j]),1,col)
 }
 }
 const R=rect,D=disc,L=line
 function stroke(a,b,u,v,r,col){
 let n=max(abs(a-u),abs(b-v))
 for(let j=0;j<=n;j++)D(a+(u-a)*j/n,b+(v-b)*j/n,r,r,col)
 }
 function tuft(a,b,r){
 D(a,b,r,r,K);D(a,b-1,r-1,r-1,hd);D(a-1,b-2,r-2,r-3,hair)
 L(a-r+2,b-2,a-1,b-r+1,hlight,2)
 }
 // Hair behind the shoulders and a tied bandana.
 function star(a,b,r,col=W){
 P(col,a,b-r,a+1,b-2,a+r,b-2,a+2,b+1,a+round(r*.65),b+r-1,a,b+2,a-round(r*.65),b+r-1,a-2,b+1,a-r,b-2,a-1,b-2)
 }
 if(trixie){
 for(let d of [-1,1])for(let j=0;j<7;j++){
 let a=90+d*(32+round(9*sin(j*.65))),b=23+j*9
 tuft(a,b,16);D(a,b-2,8,8,hlight);D(a+2,b,6,6,hair)
 }
 }
 if(gal||bo){
 for(let d of [-1,1])for(let j=0;j<8;j++)tuft(90+d*(19+round(10*sin(j*.36))+j),35+8*j,ruby?13:10)
 }
 if(bo||ruby){
 P(K,69,29,42,14,49,29,33,40,56,41,47,59,69,41)
 P(bo?'#d92b27':'#2cb2a6',68,32,47,19,53,31,39,38,59,36,52,52,67,39)
 L(48,35,61,34,W);L(54,45,63,37,W)
 }
 // Belt, cutoffs, work pants or pleated skirt.
 let waist=gal?29:bo?43:37,jean='#29538c'
 P(K,91-waist,142,89+waist,142,99+waist,184,81-waist,184)
 for(let d of [-1,1]){
 P(ruby?'#154d58':jean,90,151,89+d*waist,149,90+d*(waist+6),184,90+d*2,184)
 P(ruby?'#2f9190':'#477bb0',90+d*10,157,90+d*(waist-5),156,90+d*waist,183,90+d*15,184)
 L(90+d*(waist-19),156,90+d*(waist-3),167,tan)
 if(ruby)for(let j=1;j<=3;j++)L(90+d*6*j,156,90+d*10*j,183,'#113650',3)
 if(bo||trixie){
 R(d<0?90-waist-2:92,177,waist,4,'#93bbca')
 for(let j=0;j<waist;j+=3)R(d<0?90-waist+j:92+j,180,2,1+j%4,W)
 }
 if(roscoe)for(let j=0;j<3;j++)L(90+d*21,168+j*3,90+d*(32-j*2),166+j*3,'#a2c8ea')
 }
 // Torso and sleeves.
 let shoulder=gal?40:bo?57:50
 function shirt(col,pad){
 P(col,65,70+pad,115,70+pad,90+shoulder-pad,83+pad,94+shoulder-pad,114,91+waist-pad,123,92+waist-pad,151-pad,88-waist+pad,151-pad,89-waist+pad,123,86-shoulder+pad,114,90-shoulder+pad,83+pad)
 }
 shirt(K,0);shirt(dark,3)
 P(cloth,50,86,78,73,105,74,90+shoulder-5,86,90+waist-4,144,93-waist,146)
 P(tone,54,87,77,75,99,83,116,79,121,104,108,128,68,125)
 P(high,56,88,72,78,67,90,51,98)
 P(dark,61,128,105,136,74,137,121,142,58,143)
 if(vir||ruby){
 for(let a=61;a<122;a+=12){R(a,82,4,62,dark);R(a+5,82,1,62,high)}
 for(let b=91;b<145;b+=12){R(59,b,63,4,dark);R(59,b+5,63,1,high)}
 R(87,90,6,54,cloth)
 for(let b=97;b<145;b+=12)D(90,b,1,1,W)
 }
 // Neck, collar and open fishing vest.
 P(K,69,53,111,53,113,78,91,104,66,77)
 P(shadow,72,57,108,57,109,78,91,98,69,77)
 P(skin,74,73,102,83,91,96,70,77)
 if(bo){L(69,76,87,101,W,3);L(90,101,109,76,W,3)}
 for(let d of [-1,1]){
 if(roscoe){
 // Sleeveless rodeo jacket with contrast stitching and studded fringe.
 P(K,90+d*18,70,90+d*46,79,90+d*37,144,90+d*11,146,90+d*16,108)
 P('#23477f',90+d*21,73,90+d*43,80,90+d*34,142,90+d*14,142,90+d*18,109)
 L(90+d*21,74,90+d*14,142,'#82bbeb',2)
 for(let m=0;m<7;m++)L(90+d*(18+m*3),93,90+d*(17+m*3),101+m%3*3,W)
 star(90+d*29,85,7)
 for(let j=0;j<4;j++)D(90+d*20,111+j*9,1,1,G)
 }else if(trixie){
 for(let j=0;j<3;j++)star(90+d*(15+j%2*9),95+j*11,5)
 L(90+d*21,73,90,102,'#c2173c',4)
 L(90+d*21,75,90,103,W,2)
 }else if(vir||ruby){
 P(K,90+d*18,68,90+d*33,81,90+d*22,102,90+d*9,85)
 P(tone,90+d*18,71,90+d*30,81,90+d*22,96,90+d*12,85)
 L(90+d*18,72,90+d*29,81,high,2)
 }
 if(vir){
 L(90+d*32,79,90+d*19,118,K,10);L(90+d*32,80,90+d*19,118,'#2b5278',7)
 bevel(90+d*19,109,9,10,'#bf7d38',G,K)
 }
 }
 if(vir){
 bevel(63,116,55,31,'#325b85','#7dabc2',K)
 bevel(74,123,31,18,'#244369','#88abbd',K);R(79,126,19,3,'#be4333')
 }
 if(bo){
 P('#992f32',76,107,106,107,106,120,91,130,76,120)
 for(let j=0;j<3;j++)R(77,110+4*j,28,2,W)
 R(77,108,13,9,'#1d4472');R(82,111,3,3,W)
 }
 R(90-waist,145,2*waist,11,K);R(91-waist,146,2*waist-2,6,'#703b32')
 for(let j=0;j<6;j++)R(64+j*10,149,2,2,tan)
 bevel(79,144,22,13,'#b06b29',G,K);D(90,150,7,4,G);D(91,150,4,2,'#8b4931')
 if(trixie){
 for(let j=0;j<4;j++)R(64,121+j*6,53,6,j%2?W:'#d72644')
 P('#bf123c',75,135,104,150,95,151,111,169,93,164,89,149,75,163,61,168,77,150)
 D(89,147,6,5,'#ff5060');star(89,147,4)
 }
 if(roscoe){
 for(let j=0;j<4;j++)R(79,103+j*10,23,5,W)
 for(let j=0;j<=16;j++)D(66+3*j,79+round(29*sin(j*pi/16)),2,2,j%2?G:W)
 D(90,111,10,10,K);D(90,111,9,9,G);D(90,111,7,7,'#ae511f');star(90,111,6)
 bevel(72,141,37,17,'#af5220',G,K);mid('USA',90,146,W)
 }
 // Strong jaw silhouettes, ears and sculpted cheek planes.
 let jaw=gal?15:bo?24:20
 for(let d of [-1,1]){
 let a=90+d*24
 D(a,45,7,10,K);D(a,45,5,8,skin);D(a,46,3,5,deep);D(a,49,2,3,lit)
 if(gal||roscoe){D(a,54,4,5,G);D(a,54,2,3,hd);R(a-2,50,2,3,W)}
 }
 P(K,63,24,74,12,108,12,117,23,115,54,90+jaw,65,99,76,80,76,90-jaw,65,65,53)
 P(shadow,66,25,76,15,108,15,114,27,112,55,88+jaw,64,99,73,81,73,92-jaw,64,67,52)
 P(skin,68,28,81,19,108,25,110,42,106,58,97,68,85,68,71,56)
 P(lit,70,30,85,24,103,31,102,40,93,45,79,42,71,47)
 P(lit,71,48,81,45,87,50,78,56,73,54)
 P(lit,98,48,107,44,109,50,100,55)
 for(let d of [-1,1]){
 let a=90+d*11
 L(a-5,47,a+3,46,shadow)
 if(vir){L(a-4,49,a+2,48,deep);L(a+d*5,43,a+d*10,41,deep)}
 if(ruby||bo)for(let j=0;j<4;j++)R(a-4+j*3,49+j%2*2,1,1,deep)
 // Brows and sidelong glances.
 L(a-d*5,37,a+d*6,33+(d>0?2:0),hd,3)
 L(a+d*5,34,a+d*8,36,K,2)
 let h=vir||bo?1:3
 D(a,42,6,h+1,K);D(a,42,5,h,W)
 D(a+(ruby?-1:1),42,2,h,K);R(a+1,41,1,1,W)
 if(gal)L(a+d*3,40,a+d*8,37,K,2)
 }
 if(bo){
 for(let a of [79,101]){
 D(a,41,11,9,K);D(a,41,9,7,'#302747')
 R(a-8,38,17,3,'#f37c32');R(a-6,41,13,2,G);L(a-7,42,a-1,35,W,2)
 }
 R(87,39,7,3,K)
 }
 P(deep,89,40,94,47,98,51,91,55,84,53,84,50)
 P(skin,89,39,92,46,96,50,89,52,85,50)
 R(87,48,6,2,shine);R(92,51,3,2,deep)
 if(vir){
 for(let j=-4;j<=4;j++)tuft(90+j*4,74-abs(j)*(vir?3:4),vir?9:7)
 for(let d of [-1,1])for(let j=0;j<4;j++)tuft(90+d*(21-j),50+j*5,5+j)
 }
 // Grins, gold tooth and moustaches.
 let grin=bo||ruby||roscoe
 P(gal?'#a6213b':K,77,56,88,58,103,54,101,62,94,grin?68:64,84,65)
 P(K,79,57,90,59,102,55,98,63,89,grin?67:63,83,62)
 P(W,80,58,90,59,101,56,98,60,88,62,82,61)
 if(grin){R(88,64,7,2,'#ee6353');R(96,58,3,3,G)}
 if(bo||roscoe||vir){
 for(let d of [-1,1]){
 P(hd,90,54,90+d*12,51,90+d*19,59,90+d*18,66,90+d*11,58,90,57)
 L(90+d,54,90+d*10,53,hlight,2);L(90+d*10,53,90+d*16,58,hair,3)
 }
 }
 // Caps, head wraps and a broad battered fishing hat.
 if(trixie){
 // Teased bouffant, red spotted bow and a bent TV aerial.
 for(let j=-3;j<=3;j++)tuft(90+j*9,16+j*j,14)
 for(let j=0;j<5;j++){
 let a=56+j*9,b=27-j*3
 D(a,b,12,8,hair);L(a-9,b,a+3,b-6,hlight,3)
 }
 L(110,19,135,4,K,3);L(111,19,135,4,W)
 L(110,19,106,2,K,3);L(111,19,107,2,W)
 for(let d of [-1,1]){
 P(K,111,19,111+d*18,8,111+d*15,27,111,21)
 P('#d51837',111,19,111+d*15,11,111+d*13,25,111,21)
 D(111+d*10,18,2,2,W)
 }
 D(111,19,5,4,'#ff4a46')
 }else if(roscoe){
 // Flag ten-gallon hat with upturned brim.
 P(K,53,27,64,3,84,8,106,1,122,28)
 P('#d92b36',58,27,66,6,84,11,105,4,118,28)
 for(let j=0;j<4;j++)L(68+j*12,9,65+j*14,22,W,5)
 R(60,17,57,12,'#14418a')
 for(let j=0;j<5;j++)star(67+11*j,23,4)
 P(K,34,13,60,25,116,25,146,10,140,28,117,36,62,35,42,30)
 P('#27589e',38,18,61,27,116,27,142,15,137,26,116,33,62,32,43,28)
 L(39,19,61,27,W,2);L(115,27,141,16,W,2)
 L(57,30,121,30,'#e22535',3)
 }else if(bo||ruby){
 for(let j=-3;j<=3;j++)tuft(90+j*7,17+abs(j)*2,10)
 let base=bo?'#b11e36':'#007b80',hi=bo?'#ff5433':'#4ce1c1'
 P(K,62,21,85,15,116,19,118,35,88,31,62,36)
 P(base,64,22,84,17,114,21,116,32,88,29,64,33)
 L(65,24,85,18,hi,2);L(85,18,114,22,hi,2)
 for(let j=-3;j<=3;j++){
 let a=89+j*7,b=24+abs(j)
 D(a,b,2,2,W);R(a,b,1,1,base)
 }
 if(ruby){tuft(65,21,8);tuft(71,15,9);tuft(81,13,8)}
 }else{
 let hat='#bc2932',cap='#ef5334'
 P(K,62,30,63,17,70,8,86,4,107,7,116,14,118,30)
 P(hat,65,28,66,17,72,10,86,6,106,9,113,15,116,28)
 P(cap,66,23,70,12,84,7,101,9,106,19,99,24)
 L(74,11,84,7,W,2);L(83,8,79,23,hat)
 bevel(79,10,21,13,W,white,deep)
 D(89,16,6,3,'#176773');R(82,14,3,5,'#176773');R(92,15,2,2,K)
 P(K,61,25,101,22,118,26,130,33,118,37,92,31,61,33)
 P(hat,64,26,99,24,116,27,126,32,116,33,94,29,63,31)
 L(67,26,100,24,cap,2);L(101,24,122,30,cap,2)
 }
 if(trixie||roscoe){
 // Oversized mirrored shades and a lopsided, toothy grin.
 let rim=trixie?'#ff397d':G
 for(let d of [-1,1]){
 let a=90+d*13
 P(K,89,35,90+d*33,trixie?27:33,90+d*24,50,a,53,90+d*3,49)
 P(rim,90,36,90+d*30,trixie?30:35,90+d*23,49,a,51,90+d*4,48)
 P('#15112f',90+d*3,38,90+d*26,35,90+d*21,47,a,49,90+d*5,46)
 L(a-7,42,a+7,40,trixie?'#cc348b':'#207ccc',3)
 L(a-5,45,a+5,44,trixie?'#ff9961':'#39f5fa',2)
 L(a-6,44,a,37,W,2)
 if(trixie)star(90+d*27,56,6,G)
 }
 R(87,36,7,3,rim)
 P(trixie?'#c41346':K,74,54,88,57,105,53,102,64,92,70,82,67)
 P(K,77,56,88,58,103,54,100,63,92,68,83,66)
 P(W,78,56,88,58,103,54,99,60,86,63,81,61)
 R(93,57,2,5,K);R(88,65,9,2,'#ff6664')
 if(roscoe){
 P(hd,78,66,91,71,103,65,99,76,91,82,84,76)
 L(88,72,90,77,hlight,2)
 R(96,56,4,4,G);star(100,55,4,W)
 }
 let d=trixie?1:-1,a=90+d*10,b=a+d*30
 L(a,61,b,54,K,5);L(a,62,b,55,W,3);L(a,62,a+7*d,60,'#f6a045',3)
 R(b,55,4,3,'#fa4929')
 for(let j=0;j<18;j++)R(b+2+d*(j*.6+sin(j*.6)*4),52-j*2,3,3,'#fff9da94')
 }
 if(vir){
 L(77,60,47,57,K,5);L(77,61,48,58,W,3);R(48,58,4,3,'#ff5724')
 L(47,56,42,49,'#e1decea6',2);L(42,49,49,40,'#ede5c695',2);L(49,40,44,32,'#fff9e276',2)
 }
 // Forearms bend around each angler's signature gear.
 function arm(d,u,v){
 let a=90+d*shoulder,b=91,e=a+8*d,f=128+(d>0?5:0),r=gal?9:bo?15:13
 for(let [w,col] of [[r+3,K],[r,shadow],[r-3,skin]]){
 stroke(a,b,e,f,w,col);stroke(e,f,u,v,w,col)
 }
 L(e-3,f-3,u-3,v-4,lit,4)
 if(!bo){
 stroke(a,b,a+d*4,106,r+3,K);stroke(a,b,a+d*4,106,r+1,cloth)
 L(a-5,87,a-9,101,tone,5)
 if(vir||ruby){L(a-9,91,a+8,94,dark,3);L(a,83,a-2,111,dark,3);L(a-6,86,a-9,106,high)}
 L(a-r+5*d,106,a+r+5*d,103,dark,4)
 L(a-r+5*d,105,a+r+5*d,102,high,2)
 }else{L(a-5,91,a-3,110,lit,3);D(a,92,3,3,hd);D(a,92,1,1,skin)
 R(a-1,94,2,11,hd);R(a-5,96,10,2,hd)
 for(let side of [-1,1]){L(a,104,a+side*6,100,hd,2);R(a+side*6,98,2,4,hd)}}
 }
 function fist(a,b,d){
 D(a,b,11,12,K);D(a,b,9,10,shadow)
 for(let j=0;j<4;j++){
 let x=a+(j===3?2:0)*d,y=b-7+j*5
 D(x,y,9,3,deep);D(x,y-1,8,2,skin);R(x-5,y-2,8,2,lit)
 }
 L(a-9*d,b-6,a+2*d,b-11,deep,6);L(a-9*d,b-7,a+2*d,b-12,lit,4)
 }
 let left=vir||bo?59:trixie?89:ruby?82:85
 arm(-1,25,left)
 arm(1,bo?118:roscoe?115:141,bo?128:roscoe?137:ruby?124:106)
 if(vir||bo){
 // Lip-gripped striped bass. Fins, flank speckles and belly highlights.
 P(K,20,67,34,65,48,91,55,100,46,113,42,130,32,148,47,167,27,162,10,168,22,145,8,111,6,88)
 P('#596334',26,128,32,148,43,164,27,159,14,164,24,146)
 for(let j=0;j<6;j++)L(27,148,15+5*j,163-abs(j-3),j%2?'#b5b451':'#354936')
 P('#486044',20,70,31,68,46,93,52,101,43,113,40,128,30,147,23,145,10,110,8,91)
 P('#a8b34c',17,81,30,72,39,91,38,119,28,144,17,120,11,97)
 P('#efe39b',22,78,31,72,36,88,36,116,30,136,27,115)
 P(W,30,74,34,80,36,105,33,119,30,98)
 for(let j=0;j<14;j++){
 let x=16+floor(j*.65),y=91+j*4
 R(x,y,5+j%4,3,'#293e36');R(x-3,y-2,3,2,'#739548')
 R(x+7,y,2,1,W)
 }
 L(13,89,24,96,K,2);L(24,96,30,90,K,2)
 D(19,83,5,5,K);D(19,83,4,4,G);D(19,83,3,3,K);R(18,81,2,2,W)
 P('#3e553d',28,98,44,110,37,112,28,106)
 L(30,99,42,109,'#c9b04c')
 }else if(trixie){
 bevel(7,56,40,55,K,'#a2a7a1',K);R(12,61,30,24,'#153248')
 for(let j=0;j<30;j++){let y=78+3*sin(j*.2);R(12+j,y,1,3,G);R(12+j,y+3,1,2,red)}
 for(let j=0;j<11;j++)R(19+j,71-4*sin(j*.31),1,2,mint)
 L(13,56,8,29,K,3);R(8,27,3,5,red);D(40,99,3,3,red)
 }else if(ruby){
 // Popper hanging from her line.
 L(20,87,20,130,W);R(18,123,4,4,K);R(19,124,2,2,W)
 for(let y of [141,159]){L(20,y,20,y+7,K,2);L(20,y+7,15,y+4,K,2);L(16,y+4,20,y+7,W)}
 D(20,140,7,15,K);D(20,140,5,13,G);R(15,129,11,8,red);D(19,134,3,3,K);R(18,133,2,2,W)
 L(16,139,18,148,W,2);R(22,138,2,12,'#d76024')
 for(let j=0;j<3;j++)R(19,140+j*4,2,2,'#b64332')
 }else{
 L(21,110,9,11,K,5);L(21,110,9,11,G,2)
 D(30,106,14,14,K);D(30,106,11,11,'#869b94');D(30,106,8,8,'#304461');D(30,106,4,4,G)
 L(31,105,44,94,K,3);R(42,91,8,5,'#bea15d')
 }
 fist(25,left,-1)
 if(vir||trixie){
 let a=141
 R(a-13,80,26,38,K);R(a-11,82,22,34,vir?'#d13831':'#ffae23')
 R(a-9,82,3,33,vir?'#ff8b4b':W);R(a-11,81,22,3,'#ddeddf');R(a-8,80,9,2,K)
 R(a-11,87,22,10,W);R(a-10,90,20,4,vir?'#af2433':'#216567')
 fist(a,106,1)
 }else if(bo){
 stroke(118,127,111,124,10,K);stroke(115,124,108,102,6,K);stroke(115,124,108,102,4,lit);fist(118,128,1)
 }else if(ruby){
 // Cold soda bottle in a stitched blue sleeve.
 R(135,80,13,36,K);R(137,81,9,24,'#246755');R(139,84,2,18,mint)
 R(134,79,15,4,G);R(136,80,10,1,W)
 bevel(130,100,23,36,'#1d497b','#89bad5',K)
 R(133,105,17,3,W);R(135,109,13,2,red)
 fist(141,124,1);D(139,133,3,3,G)
 }else{
 R(106,88,15,44,K);R(109,86,9,28,'#9b481d');R(108,86,11,3,G)
 bevel(101,108,26,41,'#73321d','#cc712b',K);R(104,114,20,15,W);R(106,118,16,5,'#a42830')
 fist(115,138,1)
 }
 pen=old
 return g.canvas
}
const anglerSprites=Array.from({length:5},(_,i)=>paintAngler(i))
function anglerBackdrop(){
 let old=pen,g=surface(270,276);pen=g
 let sky=['#254369','#375985','#576c90','#916e87','#c47865','#e79054','#ffb955','#ffdf88']
 for(let b=0;b<156;b++){
 let t=b/22,j=floor(t)
 for(let a=0;a<270;a+=2)rect(a,b,2,1,sky[min(7,j+Number((a*3+b*7)%16<(t-j)*16))])
 }
 disc(193,114,47,47,'#ffda82');disc(193,114,43,43,'#fff2b2')
 for(let j=0;j<43;j++)rect(j*83%270,38+j*31%101,12+j%25,1,'#ffecba84')
 for(let a=0;a<270;a++){
 let h=139-11*cos(a*.034)-4*cos(a*.07)
 rect(a,h,1,162-h,'#734356')
 let b=161-abs(a-145)*.15+sin(a*.06)*4
 rect(a,b,1,173-b,'#193044')
 if(a%4===0){
 let w=round(5+7*abs(sin(a*17)))
 for(let k=0;k<w*3;k++)rect(a-k*.18,b-3*w+k,1+.36*k,1,'#193044')
 }
 }
 rect(0,170,270,106,'#234255')
 for(let j=0;j<425;j++)rect(j*137%270,170+j*79%106,2+j%14,1,j%4?'#53788a':'#e9995d')
 pen=old;return g.canvas
}
const anglerScenery=anglerBackdrop()

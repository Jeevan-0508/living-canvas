// Original procedural koi renderer. Canvas2D, no external art or runtime dependencies.
const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
let cache=null;
function oval(c,x,y,rx,ry,angle,fill){if(typeof angle==='string'){const color=angle;angle=typeof fill==='number'?fill:0;fill=color;}c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),angle,0,TAU);c.fillStyle=fill;c.fill()}
function background(w,h,seed){
 const b=document.createElement('canvas');b.width=w;b.height=h;const c=b.getContext('2d');
 const g=c.createRadialGradient(w*.62,h*.27,0,w*.5,h*.45,w*.72);g.addColorStop(0,'#527c50');g.addColorStop(.27,'#275e49');g.addColorStop(.62,'#16463b');g.addColorStop(1,'#082b2a');c.fillStyle=g;c.fillRect(0,0,w,h);
 // Fine organic gravel, softly lit submerged stones and mottled depth.
 for(let k=0;k<2300;k++){const x=hash(k+seed)*w,y=hash(k*3.17+seed)*h,r=(1+hash(k*7.9)*5)*w/1000;oval(c,x,y,r*1.6,r,hash(k*9)*TAU,k%3?'rgba(130,166,121,.055)':'rgba(0,10,9,.15)')}
 for(let k=0;k<48;k++){const x=hash(k*9+seed)*w,y=hash(k*19+seed)*h,r=(9+hash(k*29)*27)*w/1000;const grad=c.createRadialGradient(x-r*.35,y-r*.4,0,x,y,r*1.4);grad.addColorStop(0,'rgba(125,149,109,.22)');grad.addColorStop(1,'rgba(4,31,29,.12)');oval(c,x,y,r*1.5,r,hash(k)*3,grad)}
 return b;
}
function trace(c,pts){c.beginPath();c.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length-1;i++){c.quadraticCurveTo(pts[i].x,pts[i].y,(pts[i].x+pts[i+1].x)/2,(pts[i].y+pts[i+1].y)/2)}c.lineTo(pts.at(-1).x,pts.at(-1).y);c.closePath()}
function fishGeometry(f,w,h,time){
 const L=f.length*w*(1.04-f.depth*.12), N=34, a=f.heading, hx=Math.cos(a),hy=Math.sin(a),pts=[];
 for(let i=0;i<N;i++){const t=i/(N-1),d=(.48-t)*L,bend=Math.sin(f.phase-t*8.6)*L*.047*t*t+Math.sin(f.phase*.26)*L*.018*t*t;pts.push({x:f.x*w+hx*d-hy*bend,y:f.y*h+hy*d+hx*bend,t})}
 for(let i=0;i<N;i++){const p=pts[i],q=pts[Math.min(N-1,i+1)],r=pts[Math.max(0,i-1)],angle=Math.atan2(r.y-q.y,r.x-q.x);p.a=angle;p.nx=-Math.sin(angle);p.ny=Math.cos(angle);p.r=L*(.015+.125*Math.pow(Math.sin(Math.PI*(p.t*.98+.01)),.62)*(1-.55*p.t));if(i===0)p.r=L*.012;if(i===N-1)p.r=L*.015}
 return {pts,L};
}
function fin(c,p,L,side,phase,tail=false){
 c.save();c.translate(p.x,p.y);c.rotate(p.a);c.scale(1,side);
 const g=c.createLinearGradient(0,0,-L*.2,L*.15);g.addColorStop(0,'rgba(243,220,161,.64)');g.addColorStop(.55,'rgba(220,207,168,.48)');g.addColorStop(1,'rgba(132,193,178,.04)');
 c.beginPath();c.moveTo(0,0);
 if(tail){c.bezierCurveTo(-L*.08,L*.095,-L*.20,L*.15,-L*.29,L*.115);c.quadraticCurveTo(-L*.18,L*.025,-L*.13,0)}
 else {const flap=Math.sin(phase)*L*.018;c.bezierCurveTo(-L*.045,L*.09,-L*.13,L*.20+flap,-L*.23,L*.16+flap);c.quadraticCurveTo(-L*.145,L*.05,-L*.08,0)}
 c.closePath();c.fillStyle=g;c.fill();c.strokeStyle='rgba(255,235,185,.21)';c.lineWidth=Math.max(.35,L*.003);c.stroke();
 for(let j=1;j<=4;j++){c.beginPath();c.moveTo(-L*.025,0);c.quadraticCurveTo(-L*.09,L*.045,-L*(.13+j*.016),L*(tail?.012+j*.013:.04+j*.017));c.stroke()}
 c.restore();
}
function drawKoi(c,f,w,h,time){
 const {pts,L}=fishGeometry(f,w,h,time),head=pts[0],tail=pts.at(-1),sides=[...pts.map(p=>({x:p.x+p.nx*p.r,y:p.y+p.ny*p.r})),...pts.slice().reverse().map(p=>({x:p.x-p.nx*p.r,y:p.y-p.ny*p.r}))];
 c.save();c.globalAlpha=.92-f.depth*.25;
 c.save();c.translate(L*.025,L*.065);trace(c,sides);c.fillStyle='rgba(0,10,12,.20)';c.fill();c.restore();
 for(const side of [-1,1]){fin(c,pts[9],L,side,f.phase);fin(c,pts[22],L*.55,side,f.phase+1.6);fin(c,tail,L,side,f.phase,true)}
 trace(c,sides);c.fillStyle=f.palette.base;c.fill();
 c.save();c.clip();
 // Paint smooth, irregular pigment islands in body coordinates, not transverse stripes.
 const bodyPoint=(t,v)=>{const p=pts[Math.min(pts.length-1,Math.max(0,Math.round(t*(pts.length-1))))];return {x:p.x+p.nx*p.r*v,y:p.y+p.ny*p.r*v}};
 const gold=f.palette.name.includes('Ogon'),tancho=f.palette.name==='Tancho';
 if(!gold){for(let k=0;k<(tancho?1:4);k++){const center=tancho?.17:.16+k*.205+(hash(f.patternSeed*31+k)-.5)*.11,span=tancho?.075:.065+hash(k*17+f.patternSeed)*.075,side=(hash(k*33+f.patternSeed)-.5)*.7;
 const patch=[];for(let j=0;j<28;j++){const a=j/28*TAU,r=1+.13*Math.sin(a*3+k)+.09*Math.cos(a*5+f.patternSeed*8);patch.push(bodyPoint(center+Math.cos(a)*span*r,side+Math.sin(a)*(.65+hash(k+9)*.35)*r))}
 trace(c,patch);c.fillStyle=k===2&&f.palette.markings[1]?f.palette.markings[1]:f.palette.markings[0];c.fill();
 }}
 // Continuous side shading, subtle enough to preserve the ivory and orange.
 for(let i=1;i<pts.length-1;i+=2){const p=pts[i];c.save();c.translate(p.x,p.y);c.rotate(p.a);const g=c.createLinearGradient(0,-p.r,0,p.r);g.addColorStop(0,'rgba(9,43,35,.23)');g.addColorStop(.38,'rgba(255,244,204,.16)');g.addColorStop(.65,'rgba(255,244,204,.02)');g.addColorStop(1,'rgba(7,38,34,.29)');c.fillStyle=g;c.fillRect(-L*.032,-p.r*1.25,L*.064,p.r*2.5);c.restore()}
 // Scales follow body coordinates and catch warm reflected light.
 for(let i=5;i<pts.length-3;i+=3){const p=pts[i];c.save();c.translate(p.x,p.y);c.rotate(p.a);for(let j=-1;j<=1;j++){const y=j*p.r*.39;c.beginPath();c.ellipse(0,y,L*.022,L*.016,0,-1.3,1.3);c.strokeStyle='rgba(255,244,206,.17)';c.lineWidth=Math.max(.45,L*.0035);c.stroke();c.beginPath();c.ellipse(-L*.003,y,L*.023,L*.018,0,1.7,4.6);c.strokeStyle='rgba(40,44,33,.07)';c.stroke()}c.restore()}
 c.beginPath();c.moveTo(head.x,head.y);for(const p of pts.slice(1,-2))c.lineTo(p.x,p.y);c.strokeStyle='rgba(255,250,221,.13)';c.lineWidth=L*.022;c.lineCap='round';c.stroke();c.restore();
 c.save();c.translate(head.x,head.y);c.rotate(head.a);
 for(const side of [-1,1]){oval(c,-L*.06,side*L*.055,L*.009,L*.007,0,'#111a19');oval(c,-L*.056,side*L*.053,L*.0025,L*.0025,0,'#f8e5be');c.beginPath();c.moveTo(L*.015,side*L*.024);c.quadraticCurveTo(L*.053,side*L*.035,L*.072,side*L*.018);c.strokeStyle='rgba(244,214,177,.75)';c.lineWidth=Math.max(.7,L*.005);c.stroke()}
 c.beginPath();c.moveTo(L*.019,-L*.022);c.quadraticCurveTo(L*.027,0,L*.019,L*.022);c.strokeStyle='rgba(83,48,35,.28)';c.lineWidth=L*.004;c.stroke();c.restore();c.restore();
}
function lily(c,x,y,r,rot,flower){
 c.save();c.translate(x,y);c.rotate(rot);const g=c.createRadialGradient(-r*.34,-r*.4,0,0,0,r);g.addColorStop(0,'#9b9b45');g.addColorStop(.34,'#496d37');g.addColorStop(.83,'#234a35');g.addColorStop(1,'#0c3028');
 c.beginPath();c.arc(0,0,r,.23,TAU-.23);c.lineTo(0,0);c.closePath();c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=r*.17;c.shadowOffsetY=r*.09;c.fillStyle=g;c.fill();c.shadowColor='transparent';c.strokeStyle='rgba(193,196,104,.45)';c.lineWidth=r*.018;c.stroke();c.save();c.clip();
 for(let j=0;j<13;j++){const a=.3+j*.44;c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(Math.cos(a-.14)*r*.55,Math.sin(a-.14)*r*.55,Math.cos(a)*r*.97,Math.sin(a)*r*.97);c.strokeStyle='rgba(181,189,99,.27)';c.lineWidth=r*.009;c.stroke()}
 for(let j=0;j<7;j++){const a=hash(j*7+r)*TAU,d=hash(j*13+r)*r*.8,xx=Math.cos(a)*d,yy=Math.sin(a)*d;oval(c,xx,yy,r*.045,r*.028,a,'rgba(179,222,193,.37)');oval(c,xx-r*.014,yy-r*.01,r*.014,r*.009,a,'rgba(255,255,225,.7)')}c.restore();
 if(flower){c.save();c.translate(-r*.18,r*.16);for(let layer=0;layer<3;layer++){const n=8-layer*2;for(let j=0;j<n;j++){c.save();c.rotate(j/n*TAU+layer*.35);const size=r*(.43-layer*.09),g=c.createLinearGradient(0,0,0,-size);g.addColorStop(0,'#653c86');g.addColorStop(.48,'#b980cf');g.addColorStop(1,'#f2dafa');c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-size*.47,-size*.42,-size*.23,-size*.88,0,-size);c.bezierCurveTo(size*.27,-size*.8,size*.45,-size*.36,0,0);c.fillStyle=g;c.fill();c.restore()}}oval(c,0,0,r*.09,r*.09,0,'#d5a74a');c.restore()}c.restore()
}
const fishTextures=new Map();
function makeFishTexture(f){
 const key=f.id+':'+f.patternSeed;if(fishTextures.has(key))return fishTextures.get(key);
 const cv=document.createElement('canvas');cv.width=620;cv.height=220;const c=cv.getContext('2d');
 const idx=Number(f.id.slice(-2))-1;
 const base=['#fff2d6','#f6e8d1','#f5d894','#f9f2df'][idx%4],orange=['#e76b25','#d84424','#e9a43c','#c83924'][idx%4];
 for(const side of [-1,1]){
  c.save();c.translate(129,110);c.scale(1,side);
  let g=c.createLinearGradient(0,0,-118,70);g.addColorStop(0,'#e4d7b6');g.addColorStop(.48,'rgba(250,229,182,.76)');g.addColorStop(1,'rgba(194,218,191,.08)');
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-40,10,-57,61,-113,61);c.bezierCurveTo(-92,28,-70,9,-49,0);c.closePath();c.fillStyle=g;c.fill();
  c.strokeStyle='rgba(255,244,206,.31)';c.lineWidth=.85;for(let i=0;i<10;i++){c.beginPath();c.moveTo(-6,0);c.quadraticCurveTo(-45,18,-65-i*4,13+i*5);c.stroke()}c.restore();
  c.save();c.translate(420,110);c.scale(1,side);g=c.createLinearGradient(0,0,-90,65);g.addColorStop(0,'rgba(224,202,162,.95)');g.addColorStop(1,'rgba(249,231,185,.12)');c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-15,12,-27,62,-99,77);c.bezierCurveTo(-65,42,-45,15,-26,0);c.closePath();c.fillStyle=g;c.fill();for(let i=0;i<8;i++){c.beginPath();c.moveTo(-6,0);c.quadraticCurveTo(-34,19,-49-i*6,22+i*6);c.strokeStyle='rgba(255,244,206,.27)';c.stroke()}c.restore();
 }
 // Rounded snout, wide shoulder, gently tapered tail root.
 c.beginPath();c.moveTo(128,101);c.bezierCurveTo(180,101,224,79,281,66);c.bezierCurveTo(341,51,403,54,455,71);c.bezierCurveTo(488,82,515,93,522,107);c.bezierCurveTo(529,123,515,140,487,150);c.bezierCurveTo(445,169,400,177,349,168);c.bezierCurveTo(272,158,219,136,180,123);c.quadraticCurveTo(151,117,128,119);c.closePath();c.fillStyle=base;c.fill();c.save();c.clip();
 for(let k=0;k<8;k++){let x=168+hash(k*17+f.patternSeed*79)*330,y=79+hash(k*31+f.patternSeed*13)*63,rx=22+hash(k*11+f.patternSeed)*42,ry=15+hash(k*7+f.patternSeed*3)*31;
 if(idx===3){if(k>0)break;x=473;y=111;rx=28;ry=25}
 c.beginPath();for(let j=0;j<=32;j++){let a=j/32*TAU,z=1+.17*Math.sin(a*3+k)+.1*Math.cos(a*5+f.patternSeed*5),xx=x+Math.cos(a)*rx*z,yy=y+Math.sin(a)*ry*z;j?c.lineTo(xx,yy):c.moveTo(xx,yy)}c.closePath();const g=c.createRadialGradient(x-7,y-4,2,x,y,rx*1.2);g.addColorStop(0,idx===1&&k%3===0?'#34413b':orange);g.addColorStop(1,idx===1&&k%3===0?'#252d29':'#b94220');c.fillStyle=g;c.fill()}
 let g=c.createLinearGradient(0,53,0,178);g.addColorStop(0,'rgba(15,46,35,.40)');g.addColorStop(.25,'rgba(255,248,213,.34)');g.addColorStop(.50,'rgba(255,250,221,.12)');g.addColorStop(1,'rgba(12,46,36,.50)');c.fillStyle=g;c.fillRect(120,50,410,135);
 for(let row=0;row<12;row++)for(let j=0;j<37;j++){let x=155+j*9+(row%2)*4.5,y=61+row*9;c.beginPath();c.ellipse(x,y,5.4,4.2,0,-1.2,1.2);c.strokeStyle='rgba(255,250,222,'+(.065+hash(j*17+row)*.18)+')';c.lineWidth=.85;c.stroke()}
 c.beginPath();c.moveTo(175,110);c.bezierCurveTo(269,99,387,98,478,109);c.strokeStyle='rgba(255,251,220,.25)';c.lineWidth=7;c.lineCap='round';c.stroke();c.restore();
 for(const side of [-1,1]){const y=110+side*22;oval(c,499,y,4.7,3.8,'#5c5442');oval(c,500,y,3.1,3.1,'#17221d');oval(c,501,y-1,1,1,'#fff6d8');c.beginPath();c.moveTo(521,110+side*7);c.quadraticCurveTo(531,110+side*13,537,110+side*10);c.strokeStyle='rgba(239,217,177,.68)';c.lineWidth=1.5;c.stroke()}
 fishTextures.set(key,cv);return cv;
}
// Draw each deforming fish as one composited layer. No alpha seams between body strips.
const swimBuffers=new Map();
function paintKoi(c,f,w,h){
 const img=makeFishTexture(f),len=Math.min(f.length*w*1.34,h*.32),s=len/440;
 let b=swimBuffers.get(f.id);if(!b){b=document.createElement('canvas');b.width=640;b.height=290;swimBuffers.set(f.id,b)}
 const q=b.getContext('2d');q.clearRect(0,0,640,290);
 const panic=clamp((f.fear||0)/1.6,0,1),amplitude=9+f.speed*90+panic*9,turn=clamp(f.turnVelocity||0,-1.2,1.2);
 for(let x=0;x<620;x+=14){
  const t=clamp((430-x)/430,0,1),y=amplitude*t*t*Math.sin(f.phase-t*3.1)+turn*13*t*t,sw=Math.min(15,620-x);
  q.drawImage(img,x,0,sw,220,x+10,y+35,sw,220);
 }
 c.save();c.translate(f.x*w,f.y*h);c.rotate(f.heading);c.scale(s,s);c.globalAlpha=.99-f.depth*.15;
 c.drawImage(b,-340,-145);c.restore();
}
function drawSmall(c,e,w,h,time){
 const r=Math.min(w,h)*.014;c.save();c.translate(e.x*w,e.y*h);c.rotate(e.heading);
 if(e.kind==='shrimp'){for(let j=0;j<6;j++){const t=j/6;oval(c,-t*r*.85,Math.sin(t*2)*r*.23,r*(.24-t*.08),r*(.15-t*.05),j%2?'#e7a58d':'#cc7663',.25)}oval(c,r*.15,0,r*.26,r*.16,'#eab8a0');oval(c,r*.30,-r*.09,r*.045,r*.045,'#202d25');c.strokeStyle='rgba(245,188,153,.75)';c.lineWidth=.75;for(const z of [-1,1]){c.beginPath();c.moveTo(r*.29,0);c.quadraticCurveTo(r*.65,z*r*.25,r*.96,z*r*.4);c.stroke()}for(let j=0;j<3;j++){c.beginPath();c.moveTo(-j*r*.18,r*.06);c.lineTo(-j*r*.23-r*.12,r*.32);c.stroke()}}
 else if(e.kind==='minnow'){oval(c,0,0,r*.8,r*.25,'rgba(194,216,171,.68)');c.beginPath();c.moveTo(-r*.7,0);c.lineTo(-r*1.3,-r*.28);c.lineTo(-r*1.3,r*.28);c.closePath();c.fillStyle='rgba(182,211,172,.55)';c.fill()}
 else{oval(c,0,0,r*.5,r*.36,'rgba(130,119,74,.75)');c.beginPath();c.arc(-r*.03,0,r*.22,0,TAU*1.1);c.strokeStyle='#c2a66b';c.lineWidth=.8;c.stroke();oval(c,r*.38,0,r*.24,r*.1,'rgba(155,156,104,.65)')}c.restore();
}
function plantLeaf(c,x,y,r,a){c.save();c.translate(x,y);c.rotate(a);c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-r*.75,-r*.4,-r*.55,-r*1.1,0,-r*1.6);c.bezierCurveTo(r*.65,-r*1.0,r*.65,-r*.35,0,0);const g=c.createLinearGradient(-r,0,r,-r);g.addColorStop(0,'rgba(34,91,46,.80)');g.addColorStop(1,'rgba(153,177,82,.73)');c.fillStyle=g;c.fill();c.beginPath();c.moveTo(0,0);c.lineTo(0,-r*1.4);c.strokeStyle='rgba(218,226,137,.20)';c.lineWidth=.7;c.stroke();c.restore()}
let gardenOverlay=null;
function garden(c,w,h,seed,time=0){
 if(!gardenOverlay||gardenOverlay.width!==w||gardenOverlay.height!==h||gardenOverlay.seed!==seed){const cv=document.createElement('canvas');cv.width=w;cv.height=h;const q=cv.getContext('2d'),s=Math.min(w,h);
 for(let k=0;k<11;k++){const x=k<6?hash(k*11+seed)*w*.22:w*(.78+hash(k*11+seed)*.22),len=s*(.24+hash(k*7)*.32),r=s*.10;
 q.beginPath();for(let j=0;j<=40;j++){const t=j/40,xx=x+Math.sin(t*5+k)*r*.64,yy=t*len;j?q.lineTo(xx,yy):q.moveTo(xx,yy)}q.strokeStyle='rgba(129,166,83,.63)';q.lineWidth=1.5;q.stroke();
 for(let j=1;j<16;j++){const t=j/16,xx=x+Math.sin(t*5+k)*r*.64,yy=t*len;plantLeaf(q,xx,yy,s*(.015+hash(k*17+j)*.014),(j%2?1:-1)*1.1+Math.sin(t*5)*.24)}}
 for(let k=0;k<24;k++){const side=k%2,x=(side?1:0)*w+(side?-1:1)*hash(k*5)*w*.085,y=hash(k*13)*h;for(let j=0;j<4;j++)plantLeaf(q,x+(j-2)*s*.018,y,s*(.022+hash(k*7)*.022),j*.85+k)}
 gardenOverlay={width:w,height:h,seed,canvas:cv}}
 c.drawImage(gardenOverlay.canvas,Math.sin(time*.25)*1.5,Math.cos(time*.19)*1.2,w,h);
}

// Cache ornate vegetation and caustics; only their gentle drift is animated.
let padSprites=new Map(),lightCache=null;
function paintedPad(c,x,y,r,rot,flower){
 const k=Math.round(r)+':'+flower;let a=padSprites.get(k);
 if(!a){const R=Math.max(5,Math.round(r)),d=Math.ceil(R*2.7);a=document.createElement('canvas');a.width=a.height=d;lily(a.getContext('2d'),d/2,d/2,R,0,flower);padSprites.set(k,a);if(padSprites.size>48)padSprites.delete(padSprites.keys().next().value)}
 c.save();c.translate(x,y);c.rotate(rot);const size=r*2.7;c.drawImage(a,-size/2,-size/2,size,size);c.restore()
}
function waterLight(c,w,h,seed,time){
 if(!lightCache||lightCache.w!==w||lightCache.h!==h||lightCache.seed!==seed){
  const b=document.createElement('canvas');b.width=w;b.height=h;const q=b.getContext('2d'),s=Math.min(w,h);
  for(let k=0;k<37;k++){
   const x=hash(k*13.9+seed)*w,y=hash(k*23.1+seed)*h,R=s*(.035+hash(k*7.9)*.11);
   const g=q.createRadialGradient(x,y,0,x,y,R);g.addColorStop(0,'rgba(188,227,144,.085)');g.addColorStop(1,'rgba(139,214,129,0)');q.fillStyle=g;q.fillRect(x-R,y-R,2*R,2*R);
   q.beginPath();for(let j=0;j<=32;j++){const a=j/32*TAU,z=R*(.75+.17*Math.sin(a*3+k)+.12*Math.cos(a*5+k)),xx=x+Math.cos(a)*z,yy=y+Math.sin(a)*z*.48;j?q.lineTo(xx,yy):q.moveTo(xx,yy)}q.strokeStyle='rgba(155,215,145,.05)';q.lineWidth=1.5;q.stroke()
  }
  lightCache={w,h,seed,canvas:b};
 }
 c.save();c.globalAlpha=.76+.12*Math.sin(time*.25);c.globalCompositeOperation='screen';c.drawImage(lightCache.canvas,Math.sin(time*.12)*3,Math.cos(time*.16)*2,w,h);c.restore();
}

export function drawLivingPond(c,sim,time,w,h){
 if(!cache||cache.width!==w||cache.height!==h||cache.seed!==sim.seed)cache={width:w,height:h,seed:sim.seed,canvas:background(w,h,sim.seed)};
 c.drawImage(cache.canvas,0,0,w,h);
 const scale=w/1000;waterLight(c,w,h,sim.seed,time);
 for(const f of [...sim.fish].sort((a,b)=>b.depth-a.depth))paintKoi(c,f,w,h);
 // Surface current, glints and expanding interaction ripples sit above the fish.
 c.save();c.globalCompositeOperation='screen';for(let j=0;j<24;j++){const x=hash(j*5.7+sim.seed)*w,y=hash(j*11.3+sim.seed)*h,phase=time*.32+j;const rx=(12+hash(j*4)*38)*scale;c.beginPath();c.ellipse(x+Math.sin(phase)*8*scale,y+Math.cos(phase)*5*scale,rx,rx*.27,-.23,phase,phase+1.8);c.strokeStyle='rgba(134,228,203,'+(.03+.08*(1+Math.sin(phase))*.5)+')';c.lineWidth=1.1*scale;c.stroke()}
 for(const r of sim.ripples){c.beginPath();c.ellipse(r.x*w,r.y*h,Math.max(1,r.radius*w),Math.max(1,r.radius*w*.62),0,0,TAU);c.strokeStyle='rgba(198,255,223,'+Math.max(0,.52*(1-r.age/3.8))+')';c.lineWidth=1.7*scale;c.stroke()}c.restore();
 for(const e of sim.creatures||[])drawSmall(c,e,w,h,time);
 const pads=[[.04,.04,.14,0],[.13,.13,.075,1],[.10,.32,.10,1],[.03,.68,.12,0],[.17,.92,.11,1],[.88,.08,.105,1],[.95,.28,.08,1],[.98,.43,.12,0],[.91,.86,.14,1],[.75,.98,.08,0]];
 for(let j=0;j<pads.length;j++){const p=pads[j],r=p[2]*Math.min(w,h);paintedPad(c,p[0]*w+Math.sin(time*.15+j)*2,p[1]*h+Math.cos(time*.12+j)*2,r,j*1.8+Math.sin(time*.1+j)*.04,p[3])}
 garden(c,w,h,sim.seed,time);
 for(let j=0;j<24;j++){const x=((hash(j*13+sim.seed)+time*.001)%1)*w,y=((hash(j*17)+time*.002)%1)*h;oval(c,x,y,2.4*scale,1.2*scale,time*.1+j,j%3?'rgba(226,177,113,.57)':'rgba(242,211,198,.65)')}
 for(const f of sim.foods)oval(c,f.x*w,f.y*h,2.5*scale,2*scale,0,'#e1ba76');
 if(sim.weather==='rain'||sim.weather==='snow'){for(let j=0;j<85;j++){const x=(hash(j*19)*w+time*19)%w,y=(hash(j*29)*h+time*(sim.weather==='rain'?150:18))%h;if(sim.weather==='snow')oval(c,x,y,1.7*scale,1.7*scale,0,'rgba(240,250,240,.7)');else {c.beginPath();c.moveTo(x,y);c.lineTo(x-3*scale,y+8*scale);c.strokeStyle='rgba(200,245,230,.24)';c.lineWidth=scale;c.stroke()}}}
 const vignette=c.createRadialGradient(w*.5,h*.45,h*.22,w*.5,h*.5,w*.66);vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(0,10,12,.24)');c.fillStyle=vignette;c.fillRect(0,0,w,h)
}

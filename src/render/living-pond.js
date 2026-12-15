// Original procedural koi renderer. Canvas2D, no external art or runtime dependencies.
const TAU=Math.PI*2, clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
let cache=null;
function oval(c,x,y,rx,ry,angle,fill){c.beginPath();c.ellipse(x,y,Math.max(.1,rx),Math.max(.1,ry),angle,0,TAU);c.fillStyle=fill;c.fill()}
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
 if(flower){c.save();c.translate(-r*.18,r*.16);for(let layer=0;layer<3;layer++){const n=8-layer*2;for(let j=0;j<n;j++){c.save();c.rotate(j/n*TAU+layer*.35);const size=r*(.43-layer*.09),g=c.createLinearGradient(0,0,0,-size);g.addColorStop(0,'#d7aa82');g.addColorStop(.48,'#fff2dc');g.addColorStop(1,'#f8e4d7');c.beginPath();c.moveTo(0,0);c.bezierCurveTo(-size*.47,-size*.42,-size*.23,-size*.88,0,-size);c.bezierCurveTo(size*.27,-size*.8,size*.45,-size*.36,0,0);c.fillStyle=g;c.fill();c.restore()}}oval(c,0,0,r*.09,r*.09,0,'#d5a74a');c.restore()}c.restore()
}
export function drawLivingPond(c,sim,time,w,h){
 if(!cache||cache.width!==w||cache.height!==h||cache.seed!==sim.seed)cache={width:w,height:h,seed:sim.seed,canvas:background(w,h,sim.seed)};
 c.drawImage(cache.canvas,0,0,w,h);
 // Soft caustic ribbons from intersecting wave fields. Full scene remains visible.
 c.save();c.globalCompositeOperation='screen';const scale=w/1000;
 for(let k=0;k<13;k++){const y0=(k-2)*h/11;for(let pass=0;pass<2;pass++){c.beginPath();for(let x=-15;x<=w+15;x+=7){const y=y0+Math.sin(x*.014/scale+k*.83+time*.38)*h*.045+Math.sin(x*.034/scale-k*.6-time*.23)*h*.023; x===-15?c.moveTo(x,y):c.lineTo(x,y)}c.strokeStyle=pass?'rgba(177,223,150,.035)':'rgba(113,181,135,.04)';c.lineWidth=(pass?1.1:5)*scale;c.stroke()}}
 c.restore();
 for(const f of [...sim.fish].sort((a,b)=>b.depth-a.depth))drawKoi(c,f,w,h,time);
 // Surface current, glints and expanding interaction ripples sit above the fish.
 c.save();c.globalCompositeOperation='screen';for(let j=0;j<24;j++){const x=hash(j*5.7+sim.seed)*w,y=hash(j*11.3+sim.seed)*h,phase=time*.32+j;const rx=(12+hash(j*4)*38)*scale;c.beginPath();c.ellipse(x+Math.sin(phase)*8*scale,y+Math.cos(phase)*5*scale,rx,rx*.27,-.23,phase,phase+1.8);c.strokeStyle='rgba(134,228,203,'+(.03+.08*(1+Math.sin(phase))*.5)+')';c.lineWidth=1.1*scale;c.stroke()}
 for(const r of sim.ripples){c.beginPath();c.ellipse(r.x*w,r.y*h,Math.max(1,r.radius*w),Math.max(1,r.radius*w*.62),0,0,TAU);c.strokeStyle='rgba(198,255,223,'+Math.max(0,.52*(1-r.age/3.8))+')';c.lineWidth=1.7*scale;c.stroke()}c.restore();
 const pads=[[.04,.04,.14,0],[.12,.28,.10,1],[.03,.68,.12,0],[.17,.92,.11,1],[.88,.08,.105,1],[.98,.37,.12,0],[.91,.86,.14,1],[.75,.98,.08,0]];
 for(let j=0;j<pads.length;j++){const p=pads[j],r=p[2]*Math.min(w,h);lily(c,p[0]*w+Math.sin(time*.15+j)*2,p[1]*h+Math.cos(time*.12+j)*2,r,j*1.8+Math.sin(time*.1+j)*.04,p[3])}
 for(let j=0;j<24;j++){const x=((hash(j*13+sim.seed)+time*.001)%1)*w,y=((hash(j*17)+time*.002)%1)*h;oval(c,x,y,2.4*scale,1.2*scale,time*.1+j,j%3?'rgba(226,177,113,.57)':'rgba(242,211,198,.65)')}
 for(const f of sim.foods)oval(c,f.x*w,f.y*h,2.5*scale,2*scale,0,'#e1ba76');
 if(sim.weather==='rain'||sim.weather==='snow'){for(let j=0;j<85;j++){const x=(hash(j*19)*w+time*19)%w,y=(hash(j*29)*h+time*(sim.weather==='rain'?150:18))%h;if(sim.weather==='snow')oval(c,x,y,1.7*scale,1.7*scale,0,'rgba(240,250,240,.7)');else {c.beginPath();c.moveTo(x,y);c.lineTo(x-3*scale,y+8*scale);c.strokeStyle='rgba(200,245,230,.24)';c.lineWidth=scale;c.stroke()}}}
 const vignette=c.createRadialGradient(w*.5,h*.45,h*.22,w*.5,h*.5,w*.66);vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(0,10,12,.24)');c.fillStyle=vignette;c.fillRect(0,0,w,h)
}

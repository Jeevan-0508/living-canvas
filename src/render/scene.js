import { spineForFish } from '../sim/pond.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function ellipse(ctx, x, y, rx, ry, fill, alpha = 1, rotation = 0) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(x, y); ctx.rotate(rotation); ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, 0, TAU); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
}

function drawStone(ctx, x, y, size, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(size * 1.7); ctx.beginPath(); ctx.moveTo(-size, size*.24); ctx.quadraticCurveTo(-size*.8,-size*.72, 0,-size*.9); ctx.quadraticCurveTo(size*.85,-size*.6, size, size*.25); ctx.quadraticCurveTo(size*.2,size*.85,-size,size*.24); ctx.fillStyle=color; ctx.shadowColor='rgba(0,0,0,.38)'; ctx.shadowBlur=size*.8; ctx.shadowOffsetY=size*.25; ctx.fill(); ctx.shadowColor='transparent'; ctx.strokeStyle='rgba(224,233,193,.16)'; ctx.lineWidth=1; ctx.stroke(); ctx.restore();
}

function drawLilyPad(ctx, x, y, r, phase) {
  ctx.save(); ctx.translate(x,y); ctx.rotate(phase); ctx.beginPath(); ctx.arc(0,0,r, .18, TAU-.18); ctx.lineTo(0,0); ctx.closePath(); ctx.fillStyle='#214d41'; ctx.fill(); ctx.strokeStyle='rgba(155,205,141,.30)'; ctx.lineWidth=1.2; ctx.stroke();
  ctx.strokeStyle='rgba(158,205,143,.2)'; ctx.lineWidth=.8; for(let i=0;i<6;i++){ const a=.22+i*.53; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(Math.cos(a)*r*.85,Math.sin(a)*r*.85); ctx.stroke(); } ctx.restore();
}

function drawLotus(ctx, x, y, r, open) {
  ctx.save(); ctx.translate(x,y); const petals = 7; for(let i=0;i<petals;i++){ const a=i/ petalCount(petals)*TAU; ctx.save(); ctx.rotate(a); ctx.beginPath(); ctx.ellipse(0,-r*.42,r*.27,r*.58,0,0,TAU); ctx.fillStyle=open ? (i%2 ? '#f0d7c4' : '#f8ead8') : '#cda59c'; ctx.globalAlpha=.88; ctx.fill(); ctx.restore(); } ellipse(ctx,0,0,r*.18,r*.18,'#d7ad64',.94); ctx.restore();
}
function petalCount(value){return value;}

function patternColor(fish, t, index) {
  const p = fish.patternSeed;
  const variety = fish.palette.name;
  if (variety === 'Tancho') return index < 7 ? fish.palette.markings[0] : fish.palette.base;
  if (variety === 'Yamabuki Ogon' || variety === 'Platinum Ogon') return fish.palette.base;
  const wave = Math.sin(index * 1.61 + p * 13 + t * .14) + Math.sin(index * .47 + p * 7);
  return wave > .58 ? fish.palette.markings[0] : (wave < -.72 && fish.palette.markings[1] ? fish.palette.markings[1] : fish.palette.base);
}

export function drawFish(ctx, fish, time, width, height, quality = 1) {
  const points = spineForFish(fish, time, 28);
  const px = (p) => p.x * width; const py = (p) => p.y * height;
  const head = points[0]; const tail = points[points.length - 1];
  ctx.save();
  ctx.globalAlpha = clamp(.48 + (1-fish.depth)*.48, .34, .96);
  ctx.shadowColor = 'rgba(0,0,0,.48)'; ctx.shadowBlur = 12 * quality; ctx.shadowOffsetY = 4;
  ctx.beginPath();
  for (let i=0;i<points.length;i++){ const p=points[i]; const next=points[Math.min(points.length-1,i+1)]; const prev=points[Math.max(0,i-1)]; const dx=next.x-prev.x, dy=next.y-prev.y, d=Math.hypot(dx,dy)||1; const nx=-dy/d, ny=dx/d; const t=i/(points.length-1); const radius=fish.length*(.29*Math.sin(Math.PI*t)**.54+.02); const x=px(p)+nx*radius*width, y=py(p)+ny*radius*height; if(i===0)ctx.moveTo(x,y); else ctx.lineTo(x,y); }
  for (let i=points.length-1;i>=0;i--){ const p=points[i]; const next=points[Math.min(points.length-1,i+1)]; const prev=points[Math.max(0,i-1)]; const dx=next.x-prev.x, dy=next.y-prev.y, d=Math.hypot(dx,dy)||1; const nx=-dy/d, ny=dx/d; const t=i/(points.length-1); const radius=fish.length*(.29*Math.sin(Math.PI*t)**.54+.02); ctx.lineTo(px(p)-nx*radius*width, py(p)-ny*radius*height); }
  ctx.closePath(); ctx.fillStyle=fish.palette.base; ctx.fill(); ctx.shadowColor='transparent';
  ctx.save(); ctx.clip();
  for (let i=0;i<points.length-1;i++){ const p=points[i]; const next=points[i+1]; const t=i/(points.length-1); const r=fish.length*(.3*Math.sin(Math.PI*t)**.54+.02); ellipse(ctx, (px(p)+px(next))*.5, (py(p)+py(next))*.5, r*width*.92, r*height*.9, patternColor(fish,time,i), .9, Math.atan2((next.y-p.y)*height,(next.x-p.x)*width)); }
  if (quality > .5){ ctx.strokeStyle='rgba(246,236,205,.18)'; ctx.lineWidth=.7; for(let i=3;i<22;i+=2){ const p=points[i]; for(let j=0;j<3;j++){ const x=px(p)+Math.sin(i*4+j)*fish.length*width*.06; const y=py(p)+Math.cos(i*3+j)*fish.length*height*.07; ctx.beginPath(); ctx.arc(x,y,Math.max(1,fish.length*width*.018),0,TAU); ctx.stroke(); } } }
  ctx.restore();
  const p0=points[0], p1=points[1]; const dir=Math.atan2((p1.y-p0.y)*height,(p1.x-p0.x)*width); const nx=-Math.sin(dir), ny=Math.cos(dir); const headRadius=fish.length*width*.22;
  ctx.save(); ctx.translate(px(p0),py(p0)); ctx.rotate(dir); ctx.fillStyle=fish.palette.base; ctx.beginPath(); ctx.ellipse(0,0,headRadius,headRadius*.78,0,0,TAU); ctx.fill(); ctx.strokeStyle='rgba(245,235,212,.38)'; ctx.stroke();
  ctx.fillStyle=fish.palette.markings[0]; if(fish.palette.name==='Tancho'){ctx.beginPath();ctx.arc(-headRadius*.22,0,headRadius*.28,0,TAU);ctx.fill();}
  ctx.fillStyle='#171d1b'; ctx.beginPath(); ctx.arc(-headRadius*.42,-headRadius*.45,headRadius*.11,0,TAU);ctx.fill(); ctx.fillStyle='#f6ead1'; ctx.beginPath();ctx.arc(-headRadius*.46,-headRadius*.48,headRadius*.035,0,TAU);ctx.fill();
  ctx.strokeStyle='rgba(225,193,161,.75)'; ctx.lineWidth=Math.max(.6,headRadius*.06); ctx.beginPath(); ctx.moveTo(-headRadius*.72,-headRadius*.12);ctx.quadraticCurveTo(-headRadius*.94,-headRadius*.02,-headRadius*1.05,headRadius*.12);ctx.stroke();ctx.beginPath();ctx.moveTo(-headRadius*.70,headRadius*.12);ctx.quadraticCurveTo(-headRadius*.92,headRadius*.2,-headRadius*1.02,headRadius*.34);ctx.stroke(); ctx.restore();
  ctx.save(); ctx.fillStyle=fish.palette.fin; ctx.globalAlpha=.45; const mid=points[9]; const baseX=px(mid), baseY=py(mid); ctx.translate(baseX,baseY); ctx.rotate(dir); ctx.beginPath();ctx.moveTo(-fish.length*width*.05,0);ctx.quadraticCurveTo(fish.length*width*.03,-fish.length*height*.33,fish.length*width*.14,0);ctx.closePath();ctx.fill(); ctx.restore();
  const tailDir=Math.atan2((tail.y-points[points.length-2].y)*height,(tail.x-points[points.length-2].x)*width); ctx.save();ctx.translate(px(tail),py(tail));ctx.rotate(tailDir);ctx.fillStyle=fish.palette.fin;ctx.globalAlpha=.62;ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(fish.length*width*.26,-fish.length*height*.22,fish.length*width*.38,-fish.length*height*.11);ctx.quadraticCurveTo(fish.length*width*.21,0,fish.length*width*.38,fish.length*height*.11);ctx.quadraticCurveTo(fish.length*width*.26,fish.length*height*.22,0,0);ctx.fill();ctx.restore();
  ctx.restore();
}

function drawCollectionPreview(ctx, sim, time, width, height, theme) {
  const index = theme.index;
  ctx.save();
  ctx.globalAlpha = .9;
  if (index === 1) {
    ctx.fillStyle = 'rgba(24,22,18,.72)'; ctx.fillRect(0,height*.68,width,height*.32);
    ctx.fillStyle = 'rgba(47,45,38,.96)'; ctx.beginPath(); ctx.moveTo(width*.08,height*.68); ctx.lineTo(width*.22,height*.46); ctx.lineTo(width*.37,height*.68); ctx.lineTo(width*.52,height*.39); ctx.lineTo(width*.72,height*.68); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9b8c6b'; ctx.fillRect(width*.47,height*.49,width*.11,height*.19); ctx.fillStyle='#cbbd8c'; ctx.beginPath();ctx.moveTo(width*.465,height*.49);ctx.lineTo(width*.525,height*.42);ctx.lineTo(width*.585,height*.49);ctx.fill(); ctx.fillStyle='#d5b869';ctx.fillRect(width*.515,height*.55,width*.02,height*.13);
    for(let i=0;i<32;i++){const x=(i*67+time*8)%width;const y=height*.18+Math.sin(i+time*.08)*height*.025;ctx.fillStyle='rgba(190,193,172,.35)';ctx.fillRect(x,y,18+i%4*7,1);}
  } else if (index === 2) {
    for(let i=0;i<80;i++){const a=i*.73+time*.02;const r=(i%17)/17*.42;const x=width*(.5+Math.cos(a)*r);const y=height*(.5+Math.sin(a)*r*.58);ellipse(ctx,x,y,2+(i%3),2+(i%2),'#a6d9a8',.35);}
    for(let i=0;i<7;i++){const x=width*(.2+i*.1),y=height*(.62+Math.sin(time*.4+i)*.08);ellipse(ctx,x,y,18,11,'#4b7f55',.62);ellipse(ctx,x+Math.sin(time+i)*8,y-14,6,6,'#d7b85d',.8);}
  } else if (index === 3) {
    ctx.fillStyle='rgba(9,8,24,.24)';ctx.fillRect(0,0,width,height); for(let i=0;i<180;i++){const x=(Math.sin(i*12.7)*.5+.5)*width;const y=(Math.cos(i*7.9)*.5+.5)*height;const s=1+(i%4);ellipse(ctx,x,y,s,s,i%11===0?'#ead6a1':'#c6cbe7',.38+(i%5)*.08);}
    ctx.save();ctx.translate(width*.55,height*.48);ctx.rotate(time*.01);ctx.strokeStyle='rgba(186,159,218,.35)';ctx.lineWidth=3;for(let i=0;i<5;i++){ctx.beginPath();ctx.ellipse(0,0,width*(.06+i*.022),height*(.018+i*.009),0,0,TAU);ctx.stroke();}ctx.restore();
  } else if (index === 4) {
    ctx.fillStyle='rgba(61,50,43,.62)';ctx.beginPath();ctx.moveTo(0,height*.72);ctx.lineTo(width*.2,height*.42);ctx.lineTo(width*.4,height*.72);ctx.lineTo(width*.63,height*.38);ctx.lineTo(width,height*.72);ctx.fill(); ctx.fillStyle='rgba(99,67,48,.85)';ctx.fillRect(width*.32,height*.64,width*.36,height*.12);ctx.beginPath();ctx.moveTo(width*.28,height*.64);ctx.lineTo(width*.5,height*.48);ctx.lineTo(width*.72,height*.64);ctx.fill();
    for(let i=0;i<45;i++){const x=(i*37+time*4)%width,y=height*.16+(i*29%height*.45);ellipse(ctx,x,y,2.4,2.4,'#e8a9b5',.7);}
  } else if (index === 5) {
    ctx.fillStyle='rgba(12,48,69,.65)';ctx.fillRect(0,height*.65,width,height*.35); for(let i=0;i<24;i++){const x=(i*53)%width,y=height*.78+Math.sin(i+time*.35)*height*.11;ctx.strokeStyle=i%2?'#2d8d85':'#8fc6a1';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,height);ctx.quadraticCurveTo(x-20,y-25,x+Math.sin(time+i)*12,y-50);ctx.stroke();}
    for(let i=0;i<9;i++){const x=(i*127+time*12)%width,y=height*(.2+(i%4)*.13);ellipse(ctx,x,y,12,22,'#95e8dd',.24);ctx.strokeStyle='#c6fff0';ctx.beginPath();ctx.moveTo(x,y+21);ctx.lineTo(x,y+42);ctx.stroke();}
  } else if (index === 6) {
    ctx.fillStyle='rgba(55,16,10,.6)';ctx.beginPath();ctx.moveTo(0,height*.72);ctx.lineTo(width*.28,height*.63);ctx.lineTo(width*.5,height*.24);ctx.lineTo(width*.72,height*.63);ctx.lineTo(width,height*.72);ctx.fill(); ctx.strokeStyle='#e07b37';ctx.lineWidth=8;ctx.beginPath();ctx.moveTo(width*.5,height*.42);ctx.quadraticCurveTo(width*.6,height*.6,width*.76,height*.75);ctx.stroke();ctx.strokeStyle='#f0bd62';ctx.lineWidth=2;ctx.stroke(); for(let i=0;i<50;i++){const x=(i*47+time*30)%width,y=height*.24+(i*17%height*.36);ellipse(ctx,x,y,1.5,1.5,'#eea25b',.5);}
  } else {
    ctx.fillStyle='rgba(188,209,211,.26)';ctx.beginPath();ctx.moveTo(0,height*.73);ctx.lineTo(width*.28,height*.35);ctx.lineTo(width*.49,height*.73);ctx.lineTo(width*.72,height*.25);ctx.lineTo(width,height*.73);ctx.fill();ctx.fillStyle='rgba(8,19,22,.86)';ctx.fillRect(width*.46,height*.58,width*.08,height*.15);ctx.beginPath();ctx.moveTo(width*.44,height*.58);ctx.lineTo(width*.5,height*.49);ctx.lineTo(width*.56,height*.58);ctx.fill();ellipse(ctx,width*.5,height*.64,3,7,'#dfb770',.9);for(let i=0;i<55;i++){const x=(i*83+time*7)%width,y=(i*31+time*13)%height;ellipse(ctx,x,y,1.2,1.2,'#eff2e7',.55);}
  }
  ctx.restore();
}

export function drawScene(ctx, sim, time, width, height, theme) {
  ctx.clearRect(0,0,width,height);
  if (theme.index !== 0) { drawCollectionPreview(ctx, sim, time, width, height, theme); return; }
  const rngSeed = sim.seed * 17 + theme.index * 113;
  for(let i=0;i<16;i++){ const x=((Math.sin(rngSeed+i*12.7)*43758.5)%1+.5)%1*width; const y=((Math.sin(rngSeed+i*5.7)*19342.1)%1+.5)%1*height; drawStone(ctx,x,y,7+((i*17)%19), i%3?'#3b5f51':'#53685b'); }
  for (const fish of [...sim.fish].sort((a,b)=>b.depth-a.depth)) drawFish(ctx, fish, time, width, height, theme.index===0?1:.75);
  const pads=[ [.18,.27,.055], [.75,.72,.07], [.84,.19,.045] ]; pads.forEach((p,i)=>{drawLilyPad(ctx,p[0]*width,p[1]*height,p[2]*Math.min(width,height),time*.04+i); if(i===1)drawLotus(ctx,p[0]*width,p[1]*height-p[2]*height*.22,p[2]*Math.min(width,height)*.72,(time%9)<7);});
  ctx.strokeStyle='rgba(120,184,137,.38)';ctx.lineWidth=1;for(let i=0;i<14;i++){const x=((i*73+theme.index*31)%100)/100*width;ctx.beginPath();ctx.moveTo(x,height);ctx.quadraticCurveTo(x-15,height*.68,x+Math.sin(time+i)*20,height*.45);ctx.stroke();}
  for(const food of sim.foods){ellipse(ctx,food.x*width,food.y*height,2.2,2.2,'#d9b868',.9);}
  if(sim.weather==='rain'){ctx.strokeStyle='rgba(186,226,217,.3)';for(let i=0;i<80;i++){const x=(i*97+time*80)%width,y=(i*41+time*250)%height;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-4,y+12);ctx.stroke();}}
  if(sim.weather==='snow'){ctx.fillStyle='rgba(240,244,232,.65)';for(let i=0;i<60;i++){const x=(i*97+Math.sin(time+i)*30)%width,y=(i*43+time*22)%height;ctx.beginPath();ctx.arc(x,y,1.4+(i%3),0,TAU);ctx.fill();}}
}

/* A self-contained, deterministic 2.5D renderer, also serializable for HTML wallpaper export. */
export function createSceneRenderer(){
 const TAU=Math.PI*2;
 function mulberry32(a){return ()=>{let t=a+=0x6D2B79F5;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}}
 const mod=x=>((x%1)+1)%1;
 const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
 const rgba=(c,a)=>'rgba('+c.join(',')+','+a+')';
 let seed,particles=[];
 function setup(n){if(seed===n)return;seed=n;const r=mulberry32(n);particles=Array.from({length:180},()=>({x:r(),y:r(),s:r(),phase:r()*TAU,k:1+Math.floor(r()*3),layer:r(),v:r()}))}
 function image(ctx,img,w,h,s,phase){
   if(!img||!img.naturalWidth)return;
   const orbit=s.camera==='cinematic'?1:0,cameraX=s.camera==='manual'?s.panX/100:Math.sin(TAU*phase)*.7*orbit,cameraY=s.camera==='manual'?s.panY/100:Math.sin(TAU*phase+1.1)*.52*orbit;
   const contain=s.fit==='contain';
   // Fit the entire composition without clipping. Cover intentionally allows crop.
   if(contain){const bgScale=Math.max(w/img.naturalWidth,h/img.naturalHeight)*1.13;
     const bw=img.naturalWidth*bgScale,bh=img.naturalHeight*bgScale;
     ctx.save();ctx.filter='blur(28px) brightness(.42)';ctx.drawImage(img,(w-bw)/2,(h-bh)/2,bw,bh);ctx.restore();
   }
   const base=(contain?Math.min:Math.max)(w/img.naturalWidth,h/img.naturalHeight);
   const maxContain=Math.min(w/(img.naturalWidth*base),h/(img.naturalHeight*base));
   const magnification=contain?Math.min(maxContain,s.zoom/100):(s.zoom/100)*(orbit?1.06+.018*Math.sin(TAU*phase):1);
   const iw=img.naturalWidth*base*magnification,ih=img.naturalHeight*base*magnification;
   const marginX=contain?Math.max(0,w-iw):Math.max(0,iw-w),marginY=contain?Math.max(0,h-ih):Math.max(0,ih-h);
   ctx.save();ctx.filter='saturate('+s.saturation+'%) brightness('+(1+(50-s.light)/260)+')';
   ctx.drawImage(img,(w-iw)/2+marginX*.4*cameraX,(h-ih)/2+marginY*.4*cameraY,iw,ih);ctx.restore();
 }
 function grade(ctx,w,h,s,p){
   const cold=Math.max(0,s.light-50)/50,warm=Math.max(0,50-s.light)/50,temp=s.temperature/50;
   if(cold){ctx.fillStyle='rgba(10,25,62,'+(cold*.24)+')';ctx.fillRect(0,0,w,h)}
   if(warm){ctx.globalCompositeOperation='screen';ctx.fillStyle='rgba(245,157,70,'+(warm*.085)+')';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over'}
   if(temp!==0){ctx.globalCompositeOperation='soft-light';ctx.fillStyle=temp>0?'rgba(246,139,56,'+(temp*.28)+')':'rgba(62,137,231,'+(-temp*.28)+')';ctx.fillRect(0,0,w,h);ctx.globalCompositeOperation='source-over'}
   const haze=ctx.createRadialGradient(w*(.48+.15*Math.sin(TAU*p)),h*.53,0,w*.5,h*.53,Math.hypot(w,h)*.60);
   haze.addColorStop(0,rgba(rgb(s.color),s.haze/100*.21));haze.addColorStop(1,rgba(rgb(s.color),0));ctx.fillStyle=haze;ctx.fillRect(0,0,w,h);
   const vignette=ctx.createRadialGradient(w*.5,h*.48,Math.min(w,h)*.22,w*.5,h*.48,Math.hypot(w,h)*.55);
   vignette.addColorStop(0,'rgba(0,0,0,0)');vignette.addColorStop(1,'rgba(0,0,0,'+(s.vignette/100)+')');ctx.fillStyle=vignette;ctx.fillRect(0,0,w,h);
 }
 function effects(ctx,w,h,s,p){
   if(s.weather==='clear'||s.intensity===0)return;
   setup(s.seed);const count=Math.ceil(s.intensity/100*(s.weather==='rain'?165:s.weather==='snow'?130:100)),scale=Math.max(.65,Math.min(w,h)/680),color=rgb(s.color);
   for(let i=0;i<count;i++){
     const a=particles[i],angle=TAU*p,tw=.5+.5*Math.sin(angle*a.k+a.phase);
     if(s.weather==='snow'||s.weather==='rain'){
       const rain=s.weather==='rain';const y=mod(a.y+p*(rain?a.k+2:a.k))*h;
       const x=mod(a.x+(rain?-p*Math.round(a.v):0)+Math.sin(angle+a.phase)*.025)*w;
       const z=(.55+a.s*2.15)*scale;
       if(rain){ctx.strokeStyle='rgba(194,226,245,'+(.15+a.s*.38)+')';ctx.lineWidth=(.55+a.s*.6)*scale;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-z*2.5,y+z*9);ctx.stroke()}
       else{ctx.fillStyle='rgba(235,248,255,'+(.2+a.s*.58)+')';ctx.beginPath();ctx.arc(x,y,z,0,TAU);ctx.fill()}
     }else{
       const dust=s.weather==='dust';
       const x=mod(a.x+(dust?p*a.k:0)+Math.sin(angle+a.phase)*.032)*w,y=mod(a.y+(dust?0:-p*a.k)+Math.sin(angle+a.phase*2)*.028)*h;
       const z=(.45+a.s*2.25)*scale,glow=z*(dust?3.5:6),alpha=(.18+.82*tw*tw)*(.4+a.s*.55);
       const g=ctx.createRadialGradient(x,y,0,x,y,glow);g.addColorStop(0,rgba(color,alpha*.8));g.addColorStop(.28,rgba(color,alpha*.25));g.addColorStop(1,rgba(color,0));ctx.fillStyle=g;ctx.fillRect(x-glow,y-glow,glow*2,glow*2);
       if(!dust){ctx.fillStyle=rgba([255,251,220],alpha);ctx.beginPath();ctx.arc(x,y,z*.45,0,TAU);ctx.fill()}
     }
   }
 }
 return {
   render(ctx,img,w,h,s,phase){
     const p=mod(phase);ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.fillStyle='#080d11';ctx.fillRect(0,0,w,h);
     image(ctx,img,w,h,s,p);grade(ctx,w,h,s,p);effects(ctx,w,h,s,p);ctx.restore();
   }
 }
}
export function wallpaperDocument(data,settings,name){
 const scriptData=JSON.stringify({data,settings,name}).replaceAll('<','\\u003c');
 return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AETHER Wallpaper</title><style>*{box-sizing:border-box}html,body{margin:0;width:100%;height:100%;background:#080d11;overflow:hidden}canvas{display:block;width:100%;height:100%}</style></head><body><canvas aria-label="Animated AETHER artwork"></canvas><script>const project=${scriptData};const createSceneRenderer=${createSceneRenderer.toString()};const r=createSceneRenderer(),canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{alpha:false}),img=new Image();let start=performance.now();img.src=project.data;function frame(now){const dpr=Math.min(devicePixelRatio||1,1.5),w=Math.round(innerWidth*dpr),h=Math.round(innerHeight*dpr);if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}if(img.complete&&img.naturalWidth)r.render(ctx,img,w,h,project.settings,(now-start)*project.settings.speed/1000/project.settings.duration);requestAnimationFrame(frame)}requestAnimationFrame(frame);<\/script></body></html>`;
}

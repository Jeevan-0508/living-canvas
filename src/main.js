import { createPondSimulation, stepPond, disturbPond, feedPond, startleAt } from './sim/pond.js?v=8';
import { createWaterRenderer } from './render/webgl.js';
import { drawScene } from './render/scene.js';
import { drawLivingPond } from './render/living-pond.js?v=8';
import { createAsciiRenderer } from './render/ascii.js?v=8';

const artworks = [
  { code:'KOI', title:'The Living Pond', scene:'EMERALD SANCTUARY', description:'A quiet Japanese pond where articulated koi, water, weather and light compose themselves in real time.', seed:2401, palette:[.1,.34,.27], preview:'./public/assets/gallery/koi.png', status:'FLAGSHIP WORK' },
  { code:'MEDIEVAL', title:'The Forgotten Kingdom', scene:'AUTUMN FRONTIER', description:'A weathered kingdom rendered as a breathing landscape of stone, fog, birds and turning seasons.', seed:3127, palette:[.22,.25,.16], preview:'./public/assets/gallery/medieval.png', status:'LIVING COLLECTION' },
  { code:'GENESIS', title:'Artificial Life', scene:'THE FIRST GARDEN', description:'Independent organisms adapt, compete and persist inside a seeded world that never repeats itself.', seed:4811, palette:[.18,.32,.24], preview:'./public/assets/gallery/genesis.png', status:'LIVING COLLECTION' },
  { code:'COSMOS', title:'The Living Universe', scene:'DEEP FIELD', description:'A procedural cosmos where gravity, dust and light assemble an infinite night.', seed:7813, palette:[.16,.13,.31], preview:'./public/assets/gallery/cosmos.png', status:'LIVING COLLECTION' },
  { code:'EDO', title:'The Eternal Village', scene:'SAKURA AFTER RAIN', description:'A village held between bamboo, mountain mist, blossoms and a slow river.', seed:9203, palette:[.27,.20,.18], preview:'./public/assets/gallery/edo.png', status:'LIVING COLLECTION' },
  { code:'ABYSS', title:'Beneath the Surface', scene:'MIDNIGHT TRENCH', description:'A deep ocean ecology of currents, coral, drifting bodies and patient bioluminescence.', seed:11417, palette:[.05,.24,.38], preview:'./public/assets/gallery/abyss.png', status:'LIVING COLLECTION' },
  { code:'INFERNO', title:'The Dying World', scene:'ASH / RED HOUR', description:'A volcanic world in transition: glowing seams, ash weather and a horizon that remembers fire.', seed:14891, palette:[.42,.12,.05], preview:'./public/assets/gallery/inferno.png', status:'LIVING COLLECTION' },
  { code:'SOLITUDE', title:'The Last Sanctuary', scene:'SNOWFALL / CANDLELIGHT', description:'A monastery at the edge of winter, where weather becomes a form of silence.', seed:17389, palette:[.15,.22,.28], preview:'./public/assets/gallery/solitude.png', status:'LIVING COLLECTION' },
];

const dom = {
  stage:document.querySelector('#stage'), poster:document.querySelector('#artwork-poster'), water:document.querySelector('#water-canvas'), scene:document.querySelector('#scene-canvas'), ascii:document.querySelector('#ascii-canvas'), nav:document.querySelector('#artwork-nav'),
  collectionView:document.querySelector('#collection-view'), detailView:document.querySelector('#detail-view'), backButton:document.querySelector('#back-button'), title:document.querySelector('#artwork-title'), desc:document.querySelector('#artwork-description'), index:document.querySelector('#artwork-index'), status:document.querySelector('#artwork-status'), count:document.querySelector('#gallery-count'), sceneLabel:document.querySelector('#scene-label'), seed:document.querySelector('#seed-label'), fps:document.querySelector('#fps-readout'), agents:document.querySelector('#agent-readout'), quality:document.querySelector('#quality-readout'), clock:document.querySelector('#clock'), hint:document.querySelector('#stage-hint')
};

let current = 0;
let renderMode = 'realistic';
let weatherIndex = 0;
const weather = ['clear','rain','snow'];
let sim = createPondSimulation({ seed: artworks[0].seed, count:10 });
const water = createWaterRenderer(dom.water);
const ascii = createAsciiRenderer(dom.ascii);
const ctx = dom.scene.getContext('2d');
const composite = document.createElement('canvas');
const compositeCtx = composite.getContext('2d');
let prevFish=null,prevCreatures=null;
let width=0,height=0,dpr=1,last=performance.now(),accumulator=0,frameCount=0,fpsTime=performance.now(),fps=60,asciiFrame=0;

function rebuildNav(){
  dom.nav.innerHTML='';
  artworks.forEach((art,index)=>{
    const button=document.createElement('button');
    button.className=`artwork-card ${index===current?'active':''}`;
    button.type='button';
    button.setAttribute('aria-current',index===current?'true':'false');
    button.setAttribute('aria-label',`Open ${String(index+1).padStart(2,'0')} — ${art.code}, ${art.title}`);
    button.innerHTML=`<span class="card-image"><img src="${art.preview}" alt="${art.code} — ${art.title}" loading="${index<4?'eager':'lazy'}"><span class="card-open">OPEN ARTWORK</span></span><span class="card-meta"><span class="card-number">${String(index+1).padStart(2,'0')} — ${art.code}</span><strong>${art.title}</strong><small>${art.scene}</small></span>`;
    button.addEventListener('click',()=>selectArtwork(index));
    dom.nav.append(button);
  });
}

function updateCardState(){
  dom.nav.querySelectorAll('.artwork-card').forEach((button,index)=>{
    const active=index===current;
    button.classList.toggle('active',active);
    button.setAttribute('aria-current',active?'true':'false');
  });
}

function showDetail(){
  dom.collectionView.hidden=true;
  dom.detailView.hidden=false;
  resize();
  requestAnimationFrame(resize);
  dom.detailView.scrollIntoView({block:'start',behavior:'smooth'});
}

function showCollection(){
  dom.detailView.hidden=true;
  dom.collectionView.hidden=false;
  dom.collectionView.scrollIntoView({block:'start',behavior:'smooth'});
}

function selectArtwork(index,{open=true}={}){
  current=index;
  const art=artworks[current];
  sim=createPondSimulation({seed:art.seed,count:current===0?4:7});
  sim.weather=weather[weatherIndex];
  if(current===0){sim.fish.forEach((f,i)=>{f.length=[.125,.105,.093,.115][i];f.x=[.30,.68,.39,.73][i];f.y=[.30,.34,.72,.69][i];f.heading=[2.1,-.8,2.8,.4][i];f.targetHeading=f.heading;f.wanderHeading=f.heading;f.depth=.12+i*.1;f.depthTarget=f.depth;f.speed=f.temperament.cruise;});}
  prevFish=null;prevCreatures=null;accumulator=0;
  dom.title.innerHTML=`${art.code} <em>/ ${art.title}</em>`;
  dom.desc.textContent=art.description;
  dom.index.textContent=`${String(index+1).padStart(2,'0')} — ${art.status}`;
  dom.status.textContent=index===0?'INTERACTIVE WORK':'COLLECTION STUDY';
  dom.count.textContent=`${String(index+1).padStart(2,'0')} / ${String(artworks.length).padStart(2,'0')}`;
  dom.sceneLabel.textContent=art.scene;
  dom.seed.textContent=art.seed;
  dom.agents.textContent=current===0?`${sim.fish.length} KOI · ${sim.creatures.length} SMALL CREATURES`:`${sim.fish.length} LIVING AGENTS`;
  dom.poster.src=art.preview;
  dom.poster.alt=`${art.code} — ${art.title}`;
  document.title=`LIVING//CANVAS — ${art.code} / ${art.title}`;
  updateCardState();
  if(open){setMode(index===0?'realistic':'artwork');showDetail();}
}

function resize(){
  const rect=dom.stage.getBoundingClientRect();
  width=Math.max(1,Math.floor(rect.width));
  height=Math.max(1,Math.floor(rect.height));
  dpr=Math.max(.5,Math.min(1.15,window.devicePixelRatio||1,1440/width,900/height));sim.aspect=width/height;
  dom.water.width=dom.scene.width=dom.ascii.width=Math.floor(width*dpr);
  dom.water.height=dom.scene.height=dom.ascii.height=Math.floor(height*dpr);
  water.resize(width,height,dpr);
  ascii.resize(width,height,dpr);
  composite.width=Math.floor(width*dpr);
  composite.height=Math.floor(height*dpr);
}

function setMode(mode){
  renderMode=mode;
  dom.stage.classList.toggle('artwork-mode',mode==='artwork');
  dom.stage.classList.toggle('realistic',mode==='realistic');
  dom.stage.classList.toggle('ascii-only',mode==='cinematic'||mode==='pure');
  document.querySelectorAll('.mode-button').forEach(b=>b.classList.toggle('active',b.dataset.mode===mode));
  dom.quality.textContent=mode==='artwork'?'CURATED ARTWORK':mode==='realistic'?'LIVING PAINTING':mode==='pure'?'PURE ASCII':'CINEMATIC PIXEL';
  dom.hint.textContent=mode==='artwork'?'CURATED IMAGE · SELECT LIVING PAINTING OR PIXEL TO ENTER LIVE MODE':'CLICK A FISH TO STARTLE · DOUBLE CLICK TO FEED';
  dom.stage.setAttribute('aria-label',mode==='artwork'?'Curated artwork poster. Select Living Painting or an ASCII mode to enter the live pond.':'Interactive procedural koi pond. Click to disturb the water; double click to feed the fish.');
}

function interpolate(before,after,alpha){
 if(!before||before.length!==after.length)return after;
 return after.map((f,i)=>{const p=before[i];return {...f,x:p.x+(f.x-p.x)*alpha,y:p.y+(f.y-p.y)*alpha,heading:p.heading+Math.atan2(Math.sin(f.heading-p.heading),Math.cos(f.heading-p.heading))*alpha,phase:p.phase+(f.phase-p.phase)*alpha}});
}
function render(now){
  if(width<=1||height<=1||!composite.width||!composite.height)return;
  if(renderMode==='artwork')return;
  const art=artworks[current];
  if(current!==0)water.render(sim.time,sim,art.palette);
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const alpha=sim.paused?1:Math.max(0,Math.min(1,accumulator*60));
  if(current===0){
   const view={...sim,fish:interpolate(prevFish,sim.fish,alpha),creatures:interpolate(prevCreatures,sim.creatures,alpha)};
   drawLivingPond(ctx,view,sim.time,width,height);
  }else drawScene(ctx,sim,sim.time,width,height,{index:current});
  let source=dom.scene;
  if(current!==0){
   compositeCtx.setTransform(1,0,0,1,0,0);
   compositeCtx.clearRect(0,0,composite.width,composite.height);
   compositeCtx.drawImage(dom.water,0,0,composite.width,composite.height);
   compositeCtx.drawImage(dom.scene,0,0,composite.width,composite.height);source=composite;
  }
  // Cinematic pixels update with every displayed animation frame, not every third.
  if(renderMode==='cinematic')ascii.render(source,'cinematic');
  if(renderMode==='pure'){asciiFrame=(asciiFrame+1)%2;if(asciiFrame===0)ascii.render(source,'pure');}
}

function loop(now){
  if(dom.detailView.hidden){last=now;accumulator=0;requestAnimationFrame(loop);return;}
  const delta=Math.min(.18,Math.max(0,(now-last)/1000));
  last=now;
  accumulator+=renderMode==='artwork'||sim.paused?0:delta;
  let steps=0;
  while(accumulator>=1/60&&steps<12){if(current===0){prevFish=sim.fish.map(f=>({x:f.x,y:f.y,heading:f.heading,phase:f.phase}));prevCreatures=sim.creatures.map(f=>({x:f.x,y:f.y,heading:f.heading,phase:f.phase}));}stepPond(sim,1/60);accumulator-=1/60;steps++;}
  if(accumulator>1/15)accumulator=0;
  render(now);
  frameCount++;
  if(now-fpsTime>1000){fps=Math.round(frameCount*1000/(now-fpsTime));frameCount=0;fpsTime=now;dom.fps.textContent=`${fps} FPS`;}
  dom.clock.textContent=new Date(sim.time*1000).toISOString().slice(11,19);
  requestAnimationFrame(loop);
}

function pointerPosition(event){const r=dom.stage.getBoundingClientRect();return {x:(event.clientX-r.left)/r.width,y:(event.clientY-r.top)/r.height};}
dom.stage.addEventListener('pointerdown',(event)=>{const p=pointerPosition(event);if(current===0&&renderMode!=='artwork'){startleAt(sim,p.x,p.y);}else disturbPond(sim,p.x,p.y,event.shiftKey?1.4:.8);});
dom.stage.addEventListener('dblclick',(event)=>{const p=pointerPosition(event);feedPond(sim,p.x,p.y);dom.hint.textContent='FOOD DESCENDS · WATCH THEM RISE';setTimeout(()=>{dom.hint.textContent='CLICK A FISH TO STARTLE · DOUBLE CLICK TO FEED';},2200);});
dom.backButton.addEventListener('click',showCollection);
document.querySelector('#pause-button').addEventListener('click',()=>{sim.paused=!sim.paused;document.querySelector('#pause-button').textContent=sim.paused?'▶':'Ⅱ';});
document.querySelector('#feed-button').addEventListener('click',()=>feedPond(sim));
document.querySelector('#weather-button').addEventListener('click',()=>{weatherIndex=(weatherIndex+1)%weather.length;sim.weather=weather[weatherIndex];document.querySelector('#weather-button').textContent=`WEATHER: ${sim.weather.toUpperCase()}`;});
document.querySelector('#speed-range').addEventListener('input',(event)=>{sim.speed=Number(event.target.value);});
document.querySelector('#fullscreen-button').addEventListener('click',()=>document.documentElement.requestFullscreen?.());
document.querySelector('#capture-button').addEventListener('click',()=>{const link=document.createElement('a');link.download=`living-canvas-${artworks[current].code.toLowerCase()}.png`;link.href=renderMode==='artwork'?dom.poster.src:(renderMode==='realistic'?(current===0?dom.scene:composite):dom.ascii).toDataURL('image/png');link.click();});
document.querySelectorAll('.mode-button').forEach((button)=>button.addEventListener('click',()=>setMode(button.dataset.mode)));
window.addEventListener('resize',resize);
if(window.ResizeObserver)new ResizeObserver(resize).observe(dom.stage);
rebuildNav();
selectArtwork(0,{open:false});
setMode('realistic');
resize();
requestAnimationFrame(loop);

export { artworks };

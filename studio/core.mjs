export const ASPECTS = {'16:9':[16,9],'9:16':[9,16],'1:1':[1,1],'21:9':[21,9]};
export const WEATHER = ['clear','snow','rain','glow','dust'];
export const CAMERAS = ['cinematic','static','manual'];
export const BUILT_INS = [
  {id:'aurora',name:'Northern Silence',description:'Ice, aurora and stillness',url:'assets/aurora.webp',color:'#9de7d1',settings:{light:82,haze:32,weather:'snow',intensity:44,saturation:105,temperature:-8}},
  {id:'eden',name:'The Lost Eden',description:'Forest, water and golden light',url:'assets/eden.webp',color:'#d4eaa3',settings:{light:23,haze:42,weather:'glow',intensity:60,saturation:105,temperature:10}},
  {id:'solaris',name:'Solaris Dunes',description:'Desert, rings and ember',url:'assets/solaris.webp',color:'#ffd0a1',settings:{light:51,haze:27,weather:'dust',intensity:40,saturation:100,temperature:12}}
];
const GALLERY = [
 ['koi','The Living Pond','#e8d2a4','glow'],['medieval','The Forgotten Kingdom','#daba96','dust'],['genesis','Artificial Life','#a6f7ce','glow'],['cosmos','The Living Universe','#b7abfb','glow'],['edo','The Eternal Village','#ffc0d8','glow'],['abyss','Beneath the Surface','#82edff','glow'],['inferno','The Dying World','#ff9b73','dust'],['solitude','The Last Sanctuary','#d2e8ff','snow']
];
export const GALLERY_PRESETS = GALLERY.map(([id,name,color,weather])=>({id:'gallery-'+id,name,description:'Living Canvas · source artwork',url:'../public/assets/gallery/'+id+'.png',color,settings:{fit:'contain',weather,intensity:32,light:50,haze:16}}));
export const DEFAULT_SETTINGS = Object.freeze({light:50,haze:25,weather:'clear',intensity:40,temperature:0,saturation:100,vignette:18,camera:'cinematic',zoom:100,panX:0,panY:0,speed:1,duration:10,aspect:'16:9',fit:'cover',color:'#9de7d1',seed:2401});
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
function numeric(v,f,min,max){return typeof v==='number'&&Number.isFinite(v)?clamp(v,min,max):f;}
function one(v,values,f){return values.includes(v)?v:f;}
export function normalizeSettings(raw={}){
 const b=DEFAULT_SETTINGS;
 return {
   light:numeric(raw.light,b.light,0,100),haze:numeric(raw.haze,b.haze,0,100),intensity:numeric(raw.intensity,b.intensity,0,100),
   weather:one(raw.weather,WEATHER,b.weather),temperature:numeric(raw.temperature,b.temperature,-50,50),
   saturation:numeric(raw.saturation,b.saturation,0,150),vignette:numeric(raw.vignette,b.vignette,0,75),
   camera:one(raw.camera,CAMERAS,b.camera),zoom:numeric(raw.zoom,b.zoom,100,150),panX:numeric(raw.panX,b.panX,-100,100),panY:numeric(raw.panY,b.panY,-100,100),
   speed:numeric(raw.speed,b.speed,.25,2),duration:one(raw.duration,[6,10,15],b.duration),
   aspect:one(raw.aspect,Object.keys(ASPECTS),b.aspect),fit:one(raw.fit,['cover','contain'],b.fit),
   color:typeof raw.color==='string'&&/^#[a-f0-9]{6}$/i.test(raw.color)?raw.color:b.color,
   seed:Math.round(numeric(raw.seed,b.seed,1,2147483647))
 };
}
export function normalizeName(value){return typeof value==='string'&&value.trim()?value.trim().slice(0,80):'Untitled world';}
export function createProject(asset,settings={}){return {version:1,id:globalThis.crypto?.randomUUID?.()??'p-'+Date.now()+'-'+Math.random().toString(36).slice(2),name:normalizeName(asset.name),asset:{...asset},settings:normalizeSettings({...asset.settings,color:asset.color,...settings}),updatedAt:Date.now()}}
export function frameSize(aspect,longEdge){const [x,y]=ASPECTS[aspect]??ASPECTS['16:9'];const s=longEdge/Math.max(x,y);const even=v=>Math.max(2,Math.round(v/2)*2);return [even(x*s),even(y*s)]}
export function phaseAt(seconds,duration){return ((seconds/duration)%1+1)%1;}
export function validArtworkData(data){return typeof data==='string'&&/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(data)&&data.length<=20_000_000}
export function parseProject(text){const p=JSON.parse(text);if(!p||p.version!==1||!p.asset||!validArtworkData(p.asset.data))throw new Error('Unsupported or invalid AETHER project file.');return createProject({id:'imported',name:normalizeName(p.name),description:'Imported artwork',data:p.asset.data,color:p.settings?.color},{...p.settings})}
export function getCatalog(search=''){const q=new URLSearchParams(search);return [...BUILT_INS,...((q.get('gallery')==='1'||q.has('art'))?GALLERY_PRESETS:[])];}
export function initialAsset(search=''){const q=new URLSearchParams(search),art=q.get('art');return GALLERY_PRESETS.find(a=>a.id==='gallery-'+art)??BUILT_INS[0]}
export function safeFilename(name){return normalizeName(name).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'aether-world'}

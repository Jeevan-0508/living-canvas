import { sharpenPixels, ART_TONES } from './pixel-grade.js?v=10';
// Two actual rendering modes: crisp square pixels and a character-only image.
// Cinematic uses one bounded low-resolution readback for subtle edge enhancement.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const RAMP=' .:-=+*#%@';
export function createAsciiRenderer(canvas){
 const ctx=canvas.getContext('2d',{alpha:false});
 const pixel=document.createElement('canvas'),sample=pixel.getContext('2d',{willReadFrequently:true});
 const letters=document.createElement('canvas'),textSample=letters.getContext('2d',{willReadFrequently:true});
 const grid=document.createElement('canvas'),g=grid.getContext('2d');
 let cols=160,rows=90,tc=120,tr=42,graded=null;
 return {
  resize(w,h,dpr=1){
   canvas.width=Math.max(1,Math.floor(w*dpr));canvas.height=Math.max(1,Math.floor(h*dpr));
   const ratio=w/Math.max(1,h);
   cols=Math.round(clamp(w/3.0,80,540));rows=Math.max(1,Math.round(cols/ratio));
   const cap=Math.min(1,Math.sqrt(150000/(cols*rows)));cols=Math.max(1,Math.round(cols*cap));rows=Math.max(1,Math.round(rows*cap));graded=null;
   pixel.width=cols;pixel.height=rows;
   tc=Math.round(clamp(w/8.5,72,160));tr=Math.max(1,Math.round(tc/ratio*.52));
   letters.width=tc;letters.height=tr;
   grid.width=canvas.width;grid.height=canvas.height;
   g.clearRect(0,0,grid.width,grid.height);
   const sx=grid.width/cols,sy=grid.height/rows;
   if(sx>=2.2&&sy>=2.2){
    g.beginPath();
    for(let i=1;i<cols;i++){const x=Math.round(i*sx)+.5;g.moveTo(x,0);g.lineTo(x,grid.height)}
    for(let j=1;j<rows;j++){const y=Math.round(j*sy)+.5;g.moveTo(0,y);g.lineTo(grid.width,y)}
    g.lineWidth=.48;g.strokeStyle='rgba(5,16,12,.09)';g.stroke();
   }
  },
  render(source,mode='cinematic',artIndex=0){
   ctx.globalAlpha=1;
   if(mode!=='pure'){
    sample.imageSmoothingEnabled=true;sample.imageSmoothingQuality='medium';
    sample.drawImage(source,0,0,cols,rows);
    const pixels=sample.getImageData(0,0,cols,rows);
    if(!graded||graded.width!==cols||graded.height!==rows)graded=sample.createImageData(cols,rows);
    sharpenPixels(pixels.data,graded.data,cols,rows,ART_TONES[artIndex]||ART_TONES[0]);
    sample.putImageData(graded,0,0);
    ctx.imageSmoothingEnabled=false;
    ctx.drawImage(pixel,0,0,canvas.width,canvas.height);
    ctx.drawImage(grid,0,0);
    return;
   }
   textSample.imageSmoothingEnabled=true;textSample.drawImage(source,0,0,tc,tr);
   const data=textSample.getImageData(0,0,tc,tr).data;
   const sx=canvas.width/tc,sy=canvas.height/tr;
   ctx.fillStyle='#061a16';ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.font=Math.max(4,sy*.98)+'px monospace';ctx.textAlign='center';ctx.textBaseline='middle';
   for(let j=0;j<tr;j++)for(let i=0;i<tc;i++){
    const k=(j*tc+i)*4,l=(.2126*data[k]+.7152*data[k+1]+.0722*data[k+2])/255;
    const glyph=RAMP[Math.round(Math.pow(clamp(l,0,1),.78)*(RAMP.length-1))];
    if(glyph===' ')continue;
    ctx.fillStyle='rgb('+Math.round(30+l*202)+','+Math.round(43+l*195)+','+Math.round(34+l*180)+')';
    ctx.fillText(glyph,(i+.5)*sx,(j+.5)*sy);
   }
  }
 };
}

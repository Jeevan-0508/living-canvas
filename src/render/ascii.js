const CINEMATIC = ' .,:;irsXA253hMHGS#9B&@';
const PURE = ' .:-=+*#%@';
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function createAsciiRenderer(canvas) {
  const ctx = canvas.getContext('2d', { alpha: false });
  const off = document.createElement('canvas');
  let cols = 140; let rows = 79;
  return {
    resize(width, height, dpr = 1) {
      const ratio = width / Math.max(1,height);
      cols = Math.round(clamp(width / 4.2, 160, 360));
      rows = Math.round(cols / ratio * .61);
      canvas.width = Math.floor(width*dpr); canvas.height = Math.floor(height*dpr);
      off.width = cols; off.height = rows;
      canvas.style.fontSize = `${Math.max(5, Math.floor(width/cols))}px`;
    },
    render(source, mode = 'cinematic') {
      const sample=off.getContext('2d',{willReadFrequently:true}); sample.drawImage(source,0,0,cols,rows); const data=sample.getImageData(0,0,cols,rows).data;
      const scaleX=canvas.width/cols, scaleY=canvas.height/rows; ctx.fillStyle='#061513';ctx.fillRect(0,0,canvas.width,canvas.height);if(mode!=='pure'){ctx.globalAlpha=.72;ctx.drawImage(source,0,0,canvas.width,canvas.height);ctx.globalAlpha=.65;}ctx.textAlign='center';ctx.textBaseline='middle';ctx.font=`${Math.max(4,scaleY*.98)}px "Cascadia Mono", Consolas, monospace`;
      const ramp=mode==='pure'?PURE:CINEMATIC;
      for(let y=0;y<rows;y++){for(let x=0;x<cols;x++){const i=(y*cols+x)*4; const r=data[i],g=data[i+1],b=data[i+2]; const luminance=(.2126*r+.7152*g+.0722*b)/255; const gx=((data[Math.min(data.length-4,i+4)]||r)-(data[Math.max(0,i-4)]||r))/255; const gy=((data[Math.min(data.length-4,i+cols*4)]||r)-(data[Math.max(0,i-cols*4)]||r))/255; let idx=Math.floor(clamp(luminance+Math.hypot(gx,gy)*.22,0,1)*(ramp.length-1)); let glyph=ramp[idx]; if(Math.hypot(gx,gy)>.24)glyph=gx>0?'/':'\\'; if(glyph===' ')continue; ctx.fillStyle=mode==='pure'?`rgb(${Math.round(luminance*225)},${Math.round(luminance*230)},${Math.round(luminance*220)})`:`rgb(${r},${g},${b})`;ctx.fillText(glyph,(x+.5)*scaleX,(y+.5)*scaleY);}}ctx.globalAlpha=1;
    },
  };
}

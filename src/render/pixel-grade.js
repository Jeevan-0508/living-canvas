// Mild, luminance-only sharpening at pixel-grid resolution. No invented outlines.
export const ART_TONES=[
 {edge:.37,contrast:1.045}, // koi
 {edge:.33,contrast:1.035}, // medieval architecture
 {edge:.32,contrast:1.035}, // genesis
 {edge:.24,contrast:1.025}, // cosmos: avoid star halos
 {edge:.32,contrast:1.035}, // edo
 {edge:.30,contrast:1.035}, // abyss: preserve translucency
 {edge:.28,contrast:1.04}, // inferno
 {edge:.29,contrast:1.025}, // solitude: retain snow detail
];
export function sharpenPixels(input,output,w,h,tone=ART_TONES[0]){
 const l=(i)=>(input[i]*.2126+input[i+1]*.7152+input[i+2]*.0722);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const i=(y*w+x)*4,v=l(i);
  const a=l(x>0?i-4:i),b=l(x<w-1?i+4:i),c=l(y>0?i-w*4:i),d=l(y<h-1?i+w*4:i);
  const delta=v-(a+b+c+d)*.25;
  const edge=Math.sign(delta)*Math.max(0,Math.abs(delta)-2);
  const boost=Math.max(-12,Math.min(12,edge*tone.edge))+(v-128)*(tone.contrast-1);
  output[i]=input[i]+boost;output[i+1]=input[i+1]+boost;output[i+2]=input[i+2]+boost;output[i+3]=input[i+3];
 }
}

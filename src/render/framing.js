// Fit the complete composition, including its outermost source pixels.
export function containArtwork(w,h,iw,ih){
 if(![w,h,iw,ih].every(n=>Number.isFinite(n)&&n>0))return {x:0,y:0,w:0,h:0};
 const scale=Math.min(w/iw,h/ih),width=iw*scale,height=ih*scale;
 return {x:(w-width)/2,y:(h-height)/2,w:width,h:height};
}
// A closed, continuous floating path; the bell, tentacles and drift stay inside.
export function jellyPlacement(w,h,t,i,random){
 const s=Math.min(w,h),r=s*(.023+random(i*7)*.025);
 const mx=r*1.25,myTop=r*1.20,myBottom=r*1.90;
 const cx=mx+(w-2*mx)*(.16+.68*random(i*17));
 const cy=myTop+(h-myTop-myBottom)*(.15+.70*random(i*29));
 const dx=Math.min(s*.047,cx-mx,w-mx-cx);
 const dy=Math.min(s*.083,cy-myTop,h-myBottom-cy);
 return {x:cx+Math.sin(t*.16+i*1.7)*dx,y:cy+Math.sin(t*.105+i*2.1)*dy,r};
}

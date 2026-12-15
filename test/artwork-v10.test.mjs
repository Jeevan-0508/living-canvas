import test from 'node:test';
import assert from 'node:assert/strict';
import {containArtwork,jellyPlacement} from '../src/render/framing.js';
import {sharpenPixels,ART_TONES} from '../src/render/pixel-grade.js';
const rand=n=>{let v=Math.sin(n*127.1+311.7)*43758.5453;return v-Math.floor(v)};
test('complete source composition fits all tested viewport shapes',()=>{for(const [w,h] of [[360,640],[390,390],[1280,720],[1920,1080],[2560,720],[720,1280],[900,900],[1440,900]]){const f=containArtwork(w,h,1254,1254);assert.ok(f.x>=-1e-8&&f.y>=-1e-8&&f.x+f.w<=w+1e-8&&f.y+f.h<=h+1e-8);assert.ok(Math.abs(f.w-f.h)<1e-8)}});
test('jellyfish bell and tentacles remain in the artwork over time',()=>{for(const [w,h] of [[320,320],[900,900],[1920,720],[360,640]])for(let t=0;t<600;t+=.25)for(let i=0;i<4;i++){const p=jellyPlacement(w,h,t,i,rand);assert.ok(p.x-p.r*1.1>=0&&p.x+p.r*1.1<=w&&p.y-p.r>=0&&p.y+p.r*1.75<=h)}});
test('every art profile strengthens edges without disturbing neutral flat pixels',()=>{for(const tone of ART_TONES){const a=new Uint8ClampedArray([40,40,40,255,40,40,40,255,200,200,200,255,200,200,200,255]),b=new Uint8ClampedArray(a.length);sharpenPixels(a,b,4,1,tone);assert.ok(b[4]<a[4]&&b[8]>a[8]);assert.equal(b[7],255);assert.equal(b[11],255);const flat=new Uint8ClampedArray(16).fill(128),out=new Uint8ClampedArray(16);sharpenPixels(flat,out,2,2,tone);assert.deepEqual(out,flat)}});

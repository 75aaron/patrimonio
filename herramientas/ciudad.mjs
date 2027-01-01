// Convierte los edificios de OpenStreetMap (ya filtrados) en un archivo binario compacto con los tejados triangulados.
import fs from 'node:fs'; import { gzipSync } from 'node:zlib'; import earcut from 'earcut'
const src=process.argv[2]; const E=JSON.parse(fs.readFileSync(src+'/edif.json'))
const C=1650, cel=new Map()
for(const e of E){const p=e[5];let x=0,y=0;for(const q of p){x+=q[0];y+=q[1]}x/=p.length*4;y/=p.length*4
 const k=Math.floor(x/C)+','+Math.floor(y/C);if(!cel.has(k))cel.set(k,[]);cel.get(k).push(e)}
const b=[];const u8=v=>b.push(v&255),u16=v=>{b.push(v&255,(v>>8)&255)},i16=v=>u16(v<0?v+65536:v),u32=v=>{u16(v&65535);u16(v>>>16)}
u16(cel.size);let tri=0,n=0
for(const [k,l] of cel){const ok=[];for(const e of l){const f=e[5].flat();const t=earcut(f);if(t.length&&e[5].length<256)ok.push([e,t])}
 u16(ok.length);u32(ok.reduce((a,[e])=>a+e[5].length,0));u32(ok.reduce((a,[,t])=>a+t.length,0))
 for(const [e,t] of ok){const[H,m,f,rh,ic,p]=e;u8(p.length);u8(t.length/3);u8(f|(ic<<2));u8(Math.min(255,Math.round(rh*2)));u16(Math.round(H*10));u16(Math.round(m*10));for(const q of p){i16(q[0]);i16(q[1])}for(const i of t)u8(i);tri+=t.length/3+p.length*2;n++}}
fs.writeFileSync('public/ciudad/edificios.z',gzipSync(Buffer.from(b),{level:9}));console.log('celdas',cel.size,'edificios',n,'triangulos',tri,'MB',(b.length/1e6).toFixed(2))

import { mkdir, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

const size = 64;
const pixels = Buffer.alloc(size * size * 4);
const set = (x, y, color) => {
  if (x < 0 || y < 0 || x >= size || y >= size) return;
  const i = ((size - 1 - y) * size + x) * 4;
  pixels[i] = color[2]; pixels[i + 1] = color[1];
  pixels[i + 2] = color[0]; pixels[i + 3] = color[3] ?? 255;
};
const roundedRect = (x1, y1, x2, y2, r, color) => {
  for (let y = y1; y < y2; y++) for (let x = x1; x < x2; x++) {
    const cx = x < x1 + r ? x1 + r : x >= x2 - r ? x2 - r - 1 : x;
    const cy = y < y1 + r ? y1 + r : y >= y2 - r ? y2 - r - 1 : y;
    if ((x-cx)**2 + (y-cy)**2 <= r*r) set(x,y,color);
  }
};
const circle = (cx, cy, r, color) => {
  for (let y=cy-r; y<=cy+r; y++) for (let x=cx-r; x<=cx+r; x++)
    if ((x-cx)**2 + (y-cy)**2 <= r*r) set(x,y,color);
};
const navy=[29,43,62], edge=[48,66,88], white=[246,248,251], red=[174,73,78], dark=[38,54,74];
roundedRect(1,1,63,63,12,edge);
roundedRect(3,3,61,61,10,navy);
roundedRect(13,10,47,48,5,white);
roundedRect(18,17,42,20,1,red);
roundedRect(18,25,40,27,1,[155,169,184]);
roundedRect(18,31,36,33,1,[155,169,184]);
circle(44,43,14,white);
circle(44,43,11,dark);
circle(44,43,1.8,white);
for(let t=0;t<=5;t++) {
  const a=(-Math.PI/2)+(t*Math.PI/3);
  set(Math.round(44+9*Math.cos(a)),Math.round(43+9*Math.sin(a)),[190,202,214]);
}
for(let k=0;k<=7;k++) {
  const x=Math.round(44+k*0.55), y=Math.round(43-k*0.72);
  set(x,y,red);
}
for(let k=0;k<=5;k++) set(44-k,43+k,[246,248,251]);

const maskStride = Math.ceil(size / 32) * 4;
const mask = Buffer.alloc(maskStride * size);
const header = Buffer.alloc(40);
header.writeUInt32LE(40,0);
header.writeInt32LE(size,4);
header.writeInt32LE(size*2,8);
header.writeUInt16LE(1,12);
header.writeUInt16LE(32,14);
header.writeUInt32LE(0,16);
header.writeUInt32LE(pixels.length + mask.length,20);
const image = Buffer.concat([header,pixels,mask]);
const icoHeader=Buffer.alloc(6);
icoHeader.writeUInt16LE(0,0); icoHeader.writeUInt16LE(1,2); icoHeader.writeUInt16LE(1,4);
const entry=Buffer.alloc(16);
entry[0]=size; entry[1]=size;
entry.writeUInt16LE(1,4); entry.writeUInt16LE(32,6);
entry.writeUInt32LE(image.length,8); entry.writeUInt32LE(22,12);
const output=Buffer.concat([icoHeader,entry,image]);
const target="src-tauri/icons/icon.ico";
await mkdir(dirname(target),{recursive:true});
await writeFile(target,output);
console.log("Generated WorkDesk application icon:",target,output.length,"bytes");

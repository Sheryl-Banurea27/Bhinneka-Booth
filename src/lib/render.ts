import {frames,frameSVG} from '../components/NusantaraFrames';
import {stickerURL} from '../components/NusantaraStickers';
import type {Studio,Pose,Layout} from '../types';
export {filters,filterGroups,livePages} from './filters';
import {filters} from './filters';
const cache=new Map<string,Promise<HTMLImageElement>>();
export function loadImage(src:string){if(!cache.has(src))cache.set(src,new Promise((resolve,reject)=>{const i=new Image();i.onload=()=>resolve(i);i.onerror=()=>reject(new Error('Gambar tidak dapat dibaca'));i.src=src;}));return cache.get(src)!;}
export function geometry(layout: Layout, frameId?: number) {
  // Gunakan ukuran khusus jika frame memilikinya.
  const custom =
    frameId !== undefined
      ? frames[frameId]?.customGeometry
      : undefined;

  if (custom) {
    return custom;
  }

  // Ukuran frame bawaan tetap dipertahankan.
  if (layout === 'grid') {
    return {
      w: 720,
      h: 880,
      boxes: [
        { x: 30, y: 105, w: 320, h: 300 },
        { x: 370, y: 105, w: 320, h: 300 },
        { x: 30, y: 425, w: 320, h: 300 },
        { x: 370, y: 425, w: 320, h: 300 },
      ],
    };
  }

  const n = layout === 'strip3' ? 3 : 4;

  return {
    w: 480,
    h: layout === 'strip3' ? 1190 : 1480,
    boxes: Array.from({ length: n }, (_, i) => ({
      x: 30,
      y: 100 + i * 290,
      w: 420,
      h: 270,
    })),
  };
}
export async function prepare(poses:Pose[],s:Studio){const photos=await Promise.all(poses.map(p=>loadImage(p.photo)));const pattern=await loadImage('data:image/svg+xml,'+encodeURIComponent(frameSVG(frames[s.frame])));const stickerImages=await Promise.all(s.stickers.map(p=>loadImage(stickerURL(p.kind))));const overlay=frames[s.frame].overlay?await loadImage(frames[s.frame].overlay!):null;return {photos,pattern,stickerImages,overlay};}
export type Assets=Awaited<ReturnType<typeof prepare>>;
export function paint(canvas:HTMLCanvasElement,s:Studio,a:Assets,scale=1,sources?:CanvasImageSource[],video=false){
 const g=geometry(s.layout, s.frame),f=frames[s.frame];const W=Math.round(g.w*scale),H=Math.round(g.h*scale);if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H;}
 const c=canvas.getContext('2d')!;c.setTransform(scale,0,0,scale,0,0);c.clearRect(0,0,g.w,g.h);c.fillStyle=f.bg;c.fillRect(0,0,g.w,g.h);c.save();c.globalAlpha=.28;c.fillStyle=c.createPattern(a.pattern,'repeat')!;c.fillRect(0,0,g.w,g.h);c.restore();
 if(!f.overlay){ c.fillStyle=f.ink;c.textAlign='center';c.font='bold 17px Georgia';c.fillText(f.motif==='news'?'WARTA NUSANTARA':'BHINNEKA BOOTH',g.w/2,43);c.font='10px sans-serif';c.fillText(f.name.toUpperCase(),g.w/2,66);
}
 g.boxes.forEach((b,index)=>{const slot=s.slots[index];c.save();c.beginPath();c.rect(b.x,b.y,b.w,b.h);c.clip();c.fillStyle='#272727';c.fillRect(b.x,b.y,b.w,b.h);
 if(slot&&slot.pose>=0){const img=sources?.[slot.pose]||a.photos[slot.pose];if(img){const el=img as HTMLVideoElement & HTMLImageElement;const iw=el.videoWidth||el.naturalWidth||b.w,ih=el.videoHeight||el.naturalHeight||b.h;const r=slot.rotation*Math.PI/180;const cover=Math.max((b.w*Math.abs(Math.cos(r))+b.h*Math.abs(Math.sin(r)))/iw,(b.w*Math.abs(Math.sin(r))+b.h*Math.abs(Math.cos(r)))/ih)*slot.zoom;c.translate(b.x+b.w/2+slot.x*b.w/100,b.y+b.h/2+slot.y*b.h/100);c.rotate(r);c.scale(slot.flipH!==video?-1:1,slot.flipV?-1:1);c.filter=video?([filters[slot.filter],filters[s.videoFilter]].filter(f=>f&&f!=='none').join(' ')||'none'):(filters[slot.filter]||'none');if(!video&&slot.filter==='Pixelated Retro'){const tiny=document.createElement('canvas');tiny.width=64;tiny.height=Math.max(1,Math.round(64*ih/iw));tiny.getContext('2d')!.drawImage(img,0,0,tiny.width,tiny.height);c.imageSmoothingEnabled=false;c.drawImage(tiny,-iw*cover/2,-ih*cover/2,iw*cover,ih*cover);}else{c.drawImage(img,-iw*cover/2,-ih*cover/2,iw*cover,ih*cover);}}}
 c.restore();c.fillStyle=f.ink;c.textAlign='left';c.font='10px monospace';c.fillText('0'+(index+1),b.x,b.y-9);});
 if(a.overlay){c.save();c.drawImage(a.overlay,0,0,g.w,g.h);c.restore();}
 if(!video||s.showStickers)s.stickers.forEach((st,i)=>{const img=a.stickerImages[i];if(!img)return;c.save();c.translate(st.x*g.w,st.y*g.h);c.rotate(st.rotation*Math.PI/180);c.shadowColor='#0005';c.shadowBlur=5;c.shadowOffsetY=3;c.drawImage(img,-st.size/2,-st.size/2,st.size,st.size);c.restore();});
 if(!f.overlay){ c.fillStyle=f.ink;c.textAlign='center';c.font=`italic ${g.w===720?20:15}px Georgia`;c.fillText(f.quote,g.w/2,g.h-62);c.font='9px sans-serif';c.fillText('PENDIDIKAN PANCASILA • PERBEDAAN DI NUSANTARA',g.w/2,g.h-34);}c.setTransform(1,0,0,1,0,0);
}
export const canvasBlob=(c:HTMLCanvasElement)=>new Promise<Blob>((resolve,reject)=>c.toBlob(b=>b?resolve(b):reject(new Error('Ekspor canvas gagal')),'image/png'));
export function save(blob:Blob,name:string){const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),30000);}
export const sleep=(ms:number)=>new Promise<void>(r=>setTimeout(r,ms));
export function recorder(stream:MediaStream){
 if(!window.MediaRecorder)throw new Error('MediaRecorder tidak tersedia. Gunakan browser terbaru.');
 const candidates=['video/webm;codecs=vp8','video/webm;codecs=vp9','video/mp4'];
 for(const mimeType of candidates){if(MediaRecorder.isTypeSupported(mimeType)){try{return new MediaRecorder(stream,{mimeType,videoBitsPerSecond:5000000})}catch{}}}
 return new MediaRecorder(stream);
}
export function record(r:MediaRecorder){
 const chunks:Blob[]=[];let timeout:ReturnType<typeof setTimeout>|undefined;let stop!:()=>void;
 const done=new Promise<Blob>((resolve,reject)=>{
 r.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
 r.onerror=()=>{if(timeout)clearTimeout(timeout);reject(new Error('MediaRecorder gagal merekam. Ambil ulang sesi pada browser yang mendukung.'));};
 r.onstop=()=>{if(timeout)clearTimeout(timeout);const blob=new Blob(chunks,{type:r.mimeType||chunks[0]?.type||'video/webm'});if(!blob.size)reject(new Error('Klip kosong. Periksa kamera dan ambil ulang sesi.'));else resolve(blob);};
 stop=()=>{if(r.state!=='inactive'){r.stop();timeout=setTimeout(()=>reject(new Error('Recorder tidak selesai dalam 15 detik.')),15000);}};
 });
 // Prevent an early browser error from becoming an unhandled rejection before callers await done.
 void done.catch(()=>{});r.start(100);return {done,stop};
}

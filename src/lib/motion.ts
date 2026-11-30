import GIF from 'gif.js';
import workerURL from 'gif.js/dist/gif.worker.js?url';
import type {Pose,Studio} from '../types';
import {prepare,paint,geometry,record,recorder,sleep} from './render';
import {openClips,playClips,nextPaint,type ClipSet} from './media';
export async function renderMotion(poses:Pose[],s:Studio,mode:'frame'|'timelapse'){
 const a=await prepare(poses,s),canvas=document.createElement('canvas');let clips:ClipSet|undefined,stream:MediaStream|undefined,raf=0;let rec:ReturnType<typeof record>|undefined;
 try{
 clips=await openClips(poses.map(p=>p.video));await playClips(clips.videos);await nextPaint();
 paint(canvas,s,a,1,clips.videos,true);
 if(typeof canvas.captureStream!=='function')throw new Error('Browser ini tidak mendukung canvas.captureStream. Gunakan browser desktop terbaru.');
 stream=canvas.captureStream(24);rec=record(recorder(stream));const started=performance.now();const videos=clips.videos;
 const draw=()=>{const index=Math.min(poses.length-1,Math.floor((performance.now()-started)/850));const state=mode==='timelapse'?{...s,slots:s.slots.map(slot=>({...slot,pose:index}))}:s;paint(canvas,state,a,1,videos,true);raf=requestAnimationFrame(draw);};draw();
 await sleep(mode==='frame'?2500:poses.length*850);cancelAnimationFrame(raf);rec.stop();const blob=await rec.done;rec=undefined;if(blob.size<100)throw new Error('Encoder menghasilkan video kosong.');return blob;
 }finally{cancelAnimationFrame(raf);if(rec){rec.stop();await rec.done.catch(()=>{});}stream?.getTracks().forEach(t=>t.stop());clips?.dispose();}
}
export async function renderLiveGif(poses:Pose[],s:Studio){
 const a=await prepare(poses,s),canvas=document.createElement('canvas');let clips:ClipSet|undefined;
 const g=geometry(s.layout,s.frame),width=420,scale=width/g.w,height=Math.round(g.h*scale);
 const gif=new GIF({workers:2,quality:10,width,height,workerScript:workerURL,repeat:0});
 try{
 clips=await openClips(poses.map(p=>p.video));await playClips(clips.videos);await nextPaint();
 // Preserve slot.pose: each slot samples its OWN camera clip.
 // 25 samples, 100 ms each = 2.5 seconds; GIF supports 10-ms delay units.
 for(let i=0;i<25;i++){
 const tick=performance.now();
 paint(canvas,s,a,scale,clips.videos,true);
 gif.addFrame(canvas,{copy:true,delay:100});
 await sleep(Math.max(0,100-(performance.now()-tick)));
 }
 }finally{clips?.dispose();}
 return await new Promise<Blob>((resolve,reject)=>{
 const timer=setTimeout(()=>{gif.abort();reject(new Error('Encoding GIF melewati 120 detik. Coba ukuran/stiker lebih sedikit.'));},120000);
 gif.on('finished',blob=>{clearTimeout(timer);resolve(blob)});gif.on('abort',()=>{clearTimeout(timer);reject(new Error('Encoding GIF dihentikan.'))});
 try{gif.render();}catch(e){clearTimeout(timer);reject(e);}
 });
}

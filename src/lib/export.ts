import {renderMotion,renderLiveGif} from './motion';
import JSZip from 'jszip';
import type {Pose,Studio} from '../types';
import {prepare,paint,canvasBlob,geometry,sleep} from './render';
import {frames} from '../components/NusantaraFrames';
export type Outputs={photo:Blob;story:Blob;gif:Blob;video:Blob|null;timelapse:Blob|null;zip:Blob;raw:Blob;warning:string};
export const videoExtension=(b:Blob)=>b.type.includes('mp4')?'mp4':'webm';
export async function exportAll(poses:Pose[],s:Studio,status:(s:string)=>void):Promise<Outputs>{
 status('Merender foto resolusi 2×…');const a=await prepare(poses,s),c=document.createElement('canvas');paint(c,s,a,2);const photo=await canvasBlob(c);
 status('Menyusun InstaStory 1080 × 1920…');const storyCanvas=document.createElement('canvas');storyCanvas.width=1080;storyCanvas.height=1920;const ctx=storyCanvas.getContext('2d')!,fr=frames[s.frame];ctx.fillStyle=fr.bg;ctx.fillRect(0,0,1080,1920);ctx.save();ctx.globalAlpha=.18;ctx.fillStyle=ctx.createPattern(a.pattern,'repeat')!;ctx.fillRect(0,0,1080,1920);ctx.restore();const ratio=Math.min(820/c.width,1480/c.height);const w=c.width*ratio,h=c.height*ratio;ctx.save();ctx.shadowColor='#0008';ctx.shadowBlur=50;ctx.drawImage(c,(1080-w)/2,(1920-h)/2-20,w,h);ctx.restore();ctx.fillStyle='#f3dfaa';ctx.textAlign='center';ctx.font='bold 31px sans-serif';ctx.fillText('SATU NUSA. BERJUTA CERITA.',540,125);ctx.fillStyle='#121515';ctx.beginPath();ctx.roundRect(100,1770,880,68,34);ctx.fill();ctx.fillStyle='#f3dfaa';ctx.font='23px sans-serif';ctx.fillText('Tugas Pancasila • Perbedaan di Nusantara',540,1813);const story=await canvasBlob(storyCanvas);
 status('Mengenkode GIF 5 pose…');const gif=await renderLiveGif(poses,s);let video:Blob|null=null,timelapse:Blob|null=null,warning='';
 try{status('Merekam video frame bergerak…');video=await renderMotion(poses,s,'frame');status('Merekam timelapse 5 pose…');timelapse=await renderMotion(poses,s,'timelapse');}catch(e){warning=e instanceof Error?e.message:'Video tidak tersedia';}
 status('Mengemas paket ZIP…');const rawZip=new JSZip(),zip=new JSZip();for(let i=0;i<poses.length;i++){const blob=await (await fetch(poses[i].photo)).blob();rawZip.file(`foto-${i+1}.png`,blob);zip.file(`foto-mentah/foto-${i+1}.png`,blob);if(poses[i].video)zip.file(`klip-asli/pose-${i+1}.${videoExtension(poses[i].video!)}`,poses[i].video!);}
 const raw=await rawZip.generateAsync({type:'blob'});zip.file('bhinneka-photostrip.png',photo);zip.file('instastory.png',story);zip.file('bhinneka.gif',gif);if(video)zip.file('video-frame.'+videoExtension(video),video);if(timelapse)zip.file('timelapse.'+videoExtension(timelapse),timelapse);const pack=await zip.generateAsync({type:'blob'});return {photo,story,gif,video,timelapse,raw,zip:pack,warning};
}


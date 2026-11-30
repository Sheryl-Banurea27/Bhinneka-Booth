/** Decoders shared by editor, video export and GIF. All URLs stay local. */
export type ClipSet={videos:HTMLVideoElement[];dispose:()=>void};
export async function openClips(blobs:(Blob|null)[]):Promise<ClipSet>{
 const videos:HTMLVideoElement[]=[],urls:string[]=[];
 const dispose=()=>{videos.forEach(v=>{v.pause();v.removeAttribute('src');v.load();v.remove()});urls.forEach(u=>URL.revokeObjectURL(u));};
 try{
 for(let i=0;i<blobs.length;i++){
 const blob=blobs[i];if(!blob?.size)throw new Error(`Pose ${i+1} tidak memiliki klip valid. Ambil sesi baru setelah memasang patch.`);
 const v=document.createElement('video');videos.push(v);v.muted=true;v.defaultMuted=true;v.playsInline=true;v.loop=true;v.preload='auto';v.setAttribute('muted','');v.setAttribute('playsinline','');
 // Keep attached and decodable, but outside the visible viewport.
 Object.assign(v.style,{position:'fixed',left:'-10000px',top:'0',width:'16px',height:'16px',pointerEvents:'none'});v.setAttribute('aria-hidden','true');document.body.appendChild(v);
 const url=URL.createObjectURL(blob);urls.push(url);
 await new Promise<void>((resolve,reject)=>{
 const timeout=setTimeout(()=>end(new Error(`Klip pose ${i+1} gagal dimuat dalam 15 detik (${blob.type||'MIME kosong'}).`)),15000);
 const cleanup=()=>{clearTimeout(timeout);v.removeEventListener('loadeddata',ready);v.removeEventListener('canplay',ready);v.removeEventListener('error',fail);};
 const end=(error?:Error)=>{cleanup();error?reject(error):resolve();};
 const ready=()=>{if(v.readyState>=2&&v.videoWidth>0)end();};
 const fail=()=>end(new Error(`Klip pose ${i+1} tidak dapat didekode: ${v.error?.message||blob.type}.`));
 v.addEventListener('loadeddata',ready);v.addEventListener('canplay',ready);v.addEventListener('error',fail);v.src=url;v.load();ready();
 });
 }
 return {videos,dispose};
 }catch(e){dispose();throw e;}
}
export async function playClips(videos:HTMLVideoElement[]){
 await Promise.all(videos.map(async(v,i)=>{try{await Promise.race([v.play(),new Promise<never>((_,reject)=>setTimeout(()=>reject(new Error('Batas waktu play()')),10000))]);}catch(e){throw new Error(`Pose ${i+1} gagal diputar. ${(e as Error).message} Coba Chrome/Edge/Firefox/Safari terbaru, lalu ambil ulang sesi.`);}}));
}
export const pauseClips=(videos:HTMLVideoElement[])=>videos.forEach(v=>v.pause());
export const nextPaint=()=>new Promise<void>(resolve=>requestAnimationFrame(()=>resolve()));

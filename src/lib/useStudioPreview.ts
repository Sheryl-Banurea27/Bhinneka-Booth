import {useEffect,type RefObject} from 'react';
import type {Pose,Studio} from '../types';
import {prepare,paint} from './render';
import {openClips,playClips,type ClipSet} from './media';
export function useStudioPreview(canvas:RefObject<HTMLCanvasElement>,poses:Pose[],s:Studio,tab:number,playing:boolean,onError:(message:string)=>void){
 useEffect(()=>{
 let cancelled=false,raf=0,clips:ClipSet|undefined;
 onError('');
 (async()=>{
 try{
 const assets=await prepare(poses,s);if(cancelled)return;
 if(tab>=4){const opened=await openClips(poses.map(p=>p.video));if(cancelled){opened.dispose();return;}clips=opened;if(playing)await playClips(clips.videos);if(cancelled)return;}
 const start=performance.now();
 const draw=()=>{
 if(cancelled||!canvas.current)return;
 const index=Math.floor((performance.now()-start)/850)%poses.length;
 const state=tab===5?{...s,slots:s.slots.map(slot=>({...slot,pose:index}))}:s;
 paint(canvas.current,state,assets,1,clips?.videos,tab>=4);
 if(tab>=4&&playing)raf=requestAnimationFrame(draw);
 };draw();
 }catch(e){if(cancelled)return;onError((e as Error).message);try{const assets=await prepare(poses,s);if(!cancelled&&canvas.current)paint(canvas.current,s,assets);}catch{ /* Initial error remains visible. */ }}
 })();
 return()=>{cancelled=true;cancelAnimationFrame(raf);clips?.dispose();};
 },[canvas,poses,s,tab,playing,onError]);
}

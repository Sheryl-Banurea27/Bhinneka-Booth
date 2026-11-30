import {useEffect,useRef,useState} from 'react';
import {QRCodeSVG} from 'qrcode.react';
import {Download,Printer,Camera,Copy,ArrowLeft,UploadCloud,Check,Smartphone,Package,RefreshCw} from 'lucide-react';
import type {Studio,Pose} from '../types';
import {exportAll,videoExtension,type Outputs} from '../lib/export';
import {save} from '../lib/render';

/* ─── Blob → revocable URL ─── */
function useBlobURL(blob?:Blob|null){
  const [url,setURL]=useState('');
  useEffect(()=>{
    if(!blob){setURL('');return;}
    const u=URL.createObjectURL(blob);
    setURL(u);
    return()=>URL.revokeObjectURL(u);
  },[blob]);
  return url;
}

/* ─── Single result card ─── */
function ResultCard({title,subtitle,blob,name,kind='image'}:{
  title:string;subtitle:string;blob?:Blob|null;name:string;kind?:'image'|'video'|'zip'
}){
  const url=useBlobURL(blob);
  return <article className="result-card">
    <div className="result-thumb">
      {kind==='image'  ? url&&<img src={url} alt={title}/>
      :kind==='video'  ? url&&<video src={url} controls muted loop playsInline preload="metadata"/>
      :<Package size={28}/>}
    </div>
    <div>
      <h3>{title}</h3>
      <p>{subtitle}</p>
    </div>
    <button
      aria-label={'Unduh '+title}
      disabled={!blob}
      onClick={()=>blob&&save(blob,name)}
      title={blob?'Unduh '+title:'Belum siap'}
    >
      <Download size={16}/>
    </button>
  </article>;
}

/* ─── Main export page ─── */
export default function ExportSummary({poses,state,back,restart}:{
  poses:Pose[];state:Studio;back:()=>void;restart:()=>void
}){
  const [out,setOut]      =useState<Outputs|null>(null);
  const [status,setStatus]=useState('Menyiapkan studio ekspor…');
  const [error,setError]  =useState('');
  const [attempt,setAttempt]=useState(0);
  const [share,setShare]  =useState('');
  const [uploading,setUploading]=useState(false);
  const [copied,setCopied]=useState(false);
  const [shareError,setShareError]=useState('');

  const task=useRef<Promise<Outputs>|null>(null);
  const photoURL=useBlobURL(out?.photo);

  /* Start export once per attempt */
  useEffect(()=>{
    let live=true;
    if(!task.current){
      task.current=exportAll(poses,state,s=>{if(live)setStatus(s);});
    }
    task.current
      .then(o=>{if(live){setOut(o);setStatus('Semua kenangan sudah siap.');}})
      .catch(e=>{if(live)setError(e.message);});
    return()=>{live=false;};
  },[attempt,poses,state]);

  async function upload(){
    if(!out)return;
    setUploading(true);setShareError('');
    try{
      const cloud=import.meta.env.VITE_CLOUDINARY_CLOUD?.trim();
      const preset=import.meta.env.VITE_CLOUDINARY_PRESET?.trim();

      if(cloud&&preset){
        const prefix=`https://res.cloudinary.com/${cloud}/`;
        const uploadAsset=async(blob:Blob|null|undefined,filename:string,type:'image'|'video')=>{
          if(!blob)return null;
          try{
            const data=new FormData();
            data.append('file',blob,filename);
            data.append('upload_preset',preset);
            const r=await fetch(`https://api.cloudinary.com/v1_1/${cloud}/${type}/upload`,{
              method:'POST',
              body:data
            });
            if(!r.ok)return null;
            const res=await r.json();
            if(typeof res.secure_url==='string'&&res.secure_url.startsWith(prefix)){
              return res.secure_url.slice(prefix.length);
            }
            return null;
          }catch{
            return null;
          }
        };

        const [p,s,g,v,t]=await Promise.all([
          uploadAsset(out.photo,'bhinneka-photostrip.png','image'),
          uploadAsset(out.story,'bhinneka-instastory.png','image'),
          uploadAsset(out.gif,'bhinneka.gif','image'),
          uploadAsset(out.video,'video-frame.'+(out.video?videoExtension(out.video):'webm'),'video'),
          uploadAsset(out.timelapse,'timelapse.'+(out.timelapse?videoExtension(out.timelapse):'webm'),'video')
        ]);

        if(!p&&!s&&!g&&!v&&!t){
          throw new Error('Gagal mengunggah ke Cloudinary. Periksa koneksi internet dan pengaturan preset.');
        }

        const url=new URL(window.location.origin+'/');
        url.searchParams.set('c',cloud);
        if(p)url.searchParams.set('p',p);
        if(s)url.searchParams.set('s',s);
        if(g)url.searchParams.set('g',g);
        if(v)url.searchParams.set('v',v);
        if(t)url.searchParams.set('t',t);
        setShare(url.href);
        return;
      }

      const data=new FormData();
      data.append('package',out.zip,'bhinneka.zip');
      const api=import.meta.env.VITE_SHARE_API||'';
      const r=await fetch(api+'/api/sessions',{method:'POST',body:data});
      if(!r.ok)throw new Error(
        r.status===404
          ?'Server berbagi belum dikonfigurasi. Tambahkan VITE_CLOUDINARY_CLOUD dan VITE_CLOUDINARY_PRESET di Vercel.'
          :'Unggah gagal ('+r.status+').'
      );
      const result=await r.json();
      const u=new URL(result.url,api||window.location.origin);
      if(!['http:','https:'].includes(u.protocol))throw new Error('Server mengembalikan URL tidak valid.');
      setShare(u.href);
    }catch(e){
      setShareError(e instanceof Error?e.message:'Gagal berbagi');
    }finally{
      setUploading(false);
    }
  }

  async function copy(){
    try{
      await navigator.clipboard.writeText(share);
      setCopied(true);setTimeout(()=>setCopied(false),2500);
    }catch{
      setShareError('Salin manual tautan yang ditampilkan di bawah.');
    }
  }

  function print(){
    if(!photoURL)return;
    const win=window.open('','_blank');
    if(!win){setShareError('Izinkan pop-up untuk mencetak foto.');return;}
    win.document.write(`<!doctype html><html><head><title>Cetak Bhinneka Booth</title>
      <style>@page{margin:8mm}body{margin:0;text-align:center}img{max-width:100%;max-height:95vh;object-fit:contain}</style>
      </head><body><img id="p" alt="Photostrip"/></body></html>`);
    win.document.close();
    const img=win.document.getElementById('p') as HTMLImageElement;
    img.onload=()=>{win.focus();win.print();};
    img.src=photoURL;
  }

  return <main className="summary page">
    <div className="section-heading">
      <div>
        <div className="eyebrow"><span/>03 / YOUR NUSANTARA MEMORIES</div>
        <h1>Berbeda-beda. Terbingkai bersama.</h1>
        <p>Kenanganmu siap dibawa pulang.</p>
      </div>
      <button disabled={!out&&!error} onClick={back}>
        <ArrowLeft size={16}/>Kembali ke editor
      </button>
    </div>

    {/* Progress */}
    {!out&&!error&&
      <div className="progress-card" role="status">
        <span className="spinner"/>
        {status}
        <small>Jaga tab tetap aktif selama enkode video. Ekspor dilakukan di perangkat ini.</small>
      </div>
    }

    {/* Error */}
    {error&&
      <div className="notice" role="alert">
        {error}
        <button onClick={()=>{setError('');task.current=null;setAttempt(a=>a+1);}}>
          <RefreshCw size={14}/>Coba ulang
        </button>
      </div>
    }

    {/* Results */}
    {out&&<>
      <div className="summary-grid">

        {/* Final preview */}
        <section className="final-preview">
          <div className="preview-title">
            <span>YOUR FINAL PHOTOSTRIP</span>
            <Check size={13}/>
          </div>
          <div className="final-photo">
            <img src={photoURL} alt="Hasil photostrip Nusantara"/>
          </div>
          <div className="preview-note">DIBINGKAI DENGAN CERITA. DISATUKAN OLEH INDONESIA.</div>
        </section>

        {/* Download formats */}
        <section className="download-formats">
          <h2>Pilih cara menyimpan.</h2>
          <p className="muted">Satu sesi, banyak bentuk kenangan.</p>
          <ResultCard title="GIF" subtitle="Live Photo • klip berbeda di tiap slot" blob={out.gif} name="bhinneka.gif"/>
          <ResultCard title="BINGKAI" subtitle="PNG resolusi tinggi • 2× canvas" blob={out.photo} name="bhinneka-photostrip.png"/>
          <ResultCard title="INSTA STORY" subtitle="1080 × 1920 • siap dibagikan" blob={out.story} name="bhinneka-instastory.png"/>
          <ResultCard title="FOTO MENTAH" subtitle="5 foto asli tanpa filter • ZIP" blob={out.raw} kind="zip" name="bhinneka-foto-mentah.zip"/>
          <ResultCard
            title="VIDEO FRAME"
            subtitle="Klip serentak • 2,5 detik"
            blob={out.video}
            kind="video"
            name={'video-frame.'+(out.video?videoExtension(out.video):'webm')}
          />
          <ResultCard
            title="TIMELAPSE"
            subtitle="5 klip berurutan • 4,25 detik"
            blob={out.timelapse}
            kind="video"
            name={'timelapse.'+(out.timelapse?videoExtension(out.timelapse):'webm')}
          />
          <details>
            <summary>Unduh foto mentah satu per satu</summary>
            <div className="raw-downloads">
              {poses.map((p,i)=>
                <button key={i} onClick={async()=>save(await(await fetch(p.photo)).blob(),`foto-${i+1}.png`)}>
                  Foto {i+1}<Download size={12}/>
                </button>
              )}
            </div>
          </details>
        </section>

        {/* Share panel */}
        <aside className="share-panel">
          <div className="eyebrow">KENANGAN TANPA JARAK</div>
          <h2>Pindah ke ponselmu.</h2>
          <div className="qr-box">
            {share
              ?<QRCodeSVG value={share} size={210} level="L" marginSize={4}/>
              :<div className="offline-qr">
                <Smartphone size={40}/>
                <span>MODE OFFLINE</span>
                <small>QR aktif setelah paket berhasil diunggah.</small>
              </div>
            }
          </div>
          <p className="muted">
            {share
              ?'Pindai kode QR ini dengan ponsel Anda untuk melihat & mengunduh semua foto, GIF, dan video.'
              :'Unduh langsung di perangkat ini, atau unggah secara opsional untuk mendapatkan tautan QR.'
            }
          </p>
          {share
            ?<>
              <button className="wide" onClick={copy}>
                {copied?<Check size={14}/>:<Copy size={14}/>}
                {copied?'TERSALIN':'SALIN TAUTAN'}
              </button>
              <a className="share-url" href={share} target="_blank" rel="noreferrer">Buka halaman unduhan ponsel</a>
              <p className="fine">Siapa pun yang memindai QR atau memiliki tautan dapat mengunduh foto & video sesi ini.</p>
            </>
            :<>
              <button disabled={uploading} className="wide" onClick={upload}>
                <UploadCloud size={14}/>
                {uploading?'MENGUNGGAH FOTO & VIDEO…':'UNGGAH & BUAT QR'}
              </button>
              <p className="fine">
                Dengan mengunggah, kamu menyetujui pengiriman foto dan klip ke server berbagi yang dikonfigurasi.
                Jangan gunakan untuk foto sensitif.
              </p>
            </>
          }
          {shareError&&<p className="notice" role="alert">{shareError}</p>}
          <hr/>
          <button className="primary wide" onClick={()=>save(out.zip,'bhinneka-paket-lengkap.zip')}>
            <Download size={14}/>UNDUH SEMUA (ZIP)
          </button>
          <button className="wide" onClick={print}>
            <Printer size={14}/>CETAK FOTO
          </button>
          <button className="wide" onClick={restart}>
            <Camera size={14}/>AMBIL FOTO LAGI
          </button>
          <p className="fine">
            Paket lengkap termasuk foto mentah, klip asli, GIF, photostrip, InstaStory dan video yang berhasil dienkode.
          </p>
        </aside>
      </div>

      {out.warning&&
        <div className="notice">
          Sebagian ekspor video tidak tersedia: {out.warning} Foto, GIF dan ZIP tetap tersedia.
        </div>
      }
    </>}
  </main>;
}
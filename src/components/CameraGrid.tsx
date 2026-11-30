import {useEffect, useRef, useState, useCallback} from 'react';
import {Camera, ChevronLeft, ChevronRight, Grid3X3, ArrowLeft, FlipHorizontal, WifiOff, Check} from 'lucide-react';
import {filters, livePages, sleep, recorder, record} from '../lib/render';
import {frames} from './NusantaraFrames';
import {geometry} from '../lib/render';
import type {Pose, Layout} from '../types';

/* ══════════════════════════════════════════════════════
   STRIP CANVAS — hanya render snapshot yang sudah diambil
   Slot aktif / belum: placeholder kosong bergaya frame
══════════════════════════════════════════════════════ */
function useStripCanvas(opts: {
  canvasRef: React.RefObject<HTMLCanvasElement>;
  frameId: number;
  layout: Layout;
  capturedPhotos: string[];  // data URL per slot, kosong = belum
  activeSlot: number;
}) {
  const {canvasRef, frameId, layout, capturedPhotos, activeSlot} = opts;

  useEffect(() => {
    const frame = frames[frameId] ?? frames[0];
    const g     = geometry(layout, frameId);
    let raf = 0, cancelled = false;

    const snapImgs: (HTMLImageElement | null)[] = capturedPhotos.map(url => {
      if (!url) return null;
      const img = new Image(); img.src = url; return img;
    });

    let overlayImg: HTMLImageElement | null = null;
    if (frame.overlay) { overlayImg = new Image(); overlayImg.src = frame.overlay; }

    const draw = () => {
      if (cancelled) return;
      const canvas = canvasRef.current;
      if (!canvas) { raf = requestAnimationFrame(draw); return; }

      const par = canvas.parentElement;
      const maxH = (par?.clientHeight ?? 600) * 0.98;
      const maxW = (par?.clientWidth  ?? 300) * 0.98;
      const scale = Math.min(maxW / g.w, maxH / g.h, 2.5);
      const W = Math.round(g.w * scale), H = Math.round(g.h * scale);
      if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }

      const ctx = canvas.getContext('2d')!;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.clearRect(0, 0, g.w, g.h);

      /* bg */
      ctx.fillStyle = frame.bg;
      ctx.fillRect(0, 0, g.w, g.h);

      /* header */
      if (!frame.overlay) {
        ctx.fillStyle = frame.ink; ctx.textAlign = 'center'; ctx.globalAlpha = 0.65;
        ctx.font = `bold ${Math.round(g.w * 0.038)}px Georgia,serif`;
        ctx.fillText('BHINNEKA BOOTH', g.w / 2, Math.round(g.boxes[0].y * 0.52));
        ctx.globalAlpha = 1;
      }

      /* slots */
      g.boxes.forEach((b, i) => {
        ctx.save();
        ctx.beginPath(); ctx.rect(b.x, b.y, b.w, b.h); ctx.clip();

        const snap = snapImgs[i];
        const hasSnap = snap?.complete && (snap.naturalWidth ?? 0) > 0;

        if (hasSnap) {
          const iw = snap!.naturalWidth, ih = snap!.naturalHeight;
          const cover = Math.max(b.w / iw, b.h / ih);
          ctx.drawImage(snap!, b.x + (b.w - iw * cover) / 2, b.y + (b.h - ih * cover) / 2, iw * cover, ih * cover);
        } else {
          /* kosong — placeholder gelap dengan nomor */
          ctx.fillStyle = i === activeSlot ? frame.bg + 'cc' : '#141818';
          ctx.fillRect(b.x, b.y, b.w, b.h);
          const r = Math.min(b.w, b.h) * 0.18;
          ctx.fillStyle = frame.accent + (i === activeSlot ? '66' : '33');
          ctx.beginPath(); ctx.arc(b.x + b.w / 2, b.y + b.h / 2, r, 0, Math.PI * 2); ctx.fill();
          ctx.fillStyle = i === activeSlot ? frame.accent : frame.ink;
          ctx.textAlign = 'center'; ctx.globalAlpha = i === activeSlot ? 0.9 : 0.4;
          ctx.font = `bold ${Math.round(r)}px Georgia,serif`;
          ctx.fillText(String(i + 1), b.x + b.w / 2, b.y + b.h / 2 + r * 0.36);
          ctx.globalAlpha = 1;
        }
        ctx.restore();

        /* border */
        const isActive = i === activeSlot && !hasSnap;
        ctx.strokeStyle = isActive ? frame.accent : hasSnap ? frame.accent + '70' : 'rgba(255,255,255,0.12)';
        ctx.lineWidth = isActive ? 3 : 1.5;
        ctx.setLineDash(isActive || hasSnap ? [] : [8, 5]);
        ctx.strokeRect(b.x + ctx.lineWidth / 2, b.y + ctx.lineWidth / 2, b.w - ctx.lineWidth, b.h - ctx.lineWidth);
        ctx.setLineDash([]);

        /* centang */
        if (hasSnap) {
          const cx = b.x + b.w - 20, cy = b.y + 20, cr = 13;
          ctx.fillStyle = frame.accent;
          ctx.beginPath(); ctx.arc(cx, cy, cr, 0, Math.PI * 2); ctx.fill();
          ctx.strokeStyle = '#111'; ctx.lineWidth = 2.5;
          ctx.beginPath(); ctx.moveTo(cx - 5, cy); ctx.lineTo(cx - 1, cy + 4); ctx.lineTo(cx + 5, cy - 4); ctx.stroke();
        }

        /* nomor kiri atas */
        ctx.fillStyle = frame.ink; ctx.font = `${Math.round(g.w * 0.025)}px monospace`;
        ctx.textAlign = 'left'; ctx.globalAlpha = 0.45;
        ctx.fillText(`0${i + 1}`, b.x + 7, b.y - 5); ctx.globalAlpha = 1;
      });

      /* PNG overlay */
      if (overlayImg?.complete && overlayImg.naturalWidth > 0)
        ctx.drawImage(overlayImg, 0, 0, g.w, g.h);

      /* footer */
      if (!frame.overlay) {
        ctx.fillStyle = frame.ink; ctx.textAlign = 'center'; ctx.globalAlpha = 0.5;
        ctx.font = `italic ${Math.round(g.w * 0.028)}px Georgia,serif`;
        ctx.fillText(frame.quote, g.w / 2, g.h - Math.round(g.h * 0.02));
        ctx.globalAlpha = 1;
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0);
      raf = requestAnimationFrame(draw);
    };

    draw();
    return () => { cancelled = true; cancelAnimationFrame(raf); };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [frameId, layout, capturedPhotos.join('|'), activeSlot]);
}

/* ══════════════════════════════════════════════════════
   FILTER TILE — video preview dengan efek
══════════════════════════════════════════════════════ */
function FilterTile({stream, effect, label, active, disabled: dis, onClick}: {
  stream: MediaStream; effect: string; label: string;
  active: boolean; disabled: boolean; onClick: () => void;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current; if (!v) return;
    v.srcObject = stream; void v.play().catch(() => {});
    return () => { v.srcObject = null; };
  }, [stream]);

  return (
    <button className={'ftile ' + (active ? 'ftile--active' : '')} onClick={onClick} disabled={dis}>
      <div className="ftile-video">
        <video ref={ref} autoPlay muted playsInline
          style={{filter: filters[effect] ?? 'none', transform: 'scaleX(-1)'}}/>
      </div>
      <span className="ftile-label">{label}</span>
      {active && <span className="ftile-check"><Check size={10}/></span>}
    </button>
  );
}

/* ══════════════════════════════════════════════════════
   FREE FEED — mode bebas
══════════════════════════════════════════════════════ */
function Feed({stream, effect, mirrored}: {stream: MediaStream; effect: string; mirrored: boolean}) {
  const ref = useRef<HTMLVideoElement>(null);
  const pixel = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    let raf = 0; const v = ref.current;
    if (v) { v.srcObject = stream; void v.play().catch(() => {}); }
    if (effect === 'Pixelated Retro') {
      const draw = () => { const c = pixel.current; if (c && v?.videoWidth) c.getContext('2d')!.drawImage(v, 0, 0, c.width, c.height); raf = requestAnimationFrame(draw); }; draw();
    }
    return () => { cancelAnimationFrame(raf); };
  }, [stream, effect]);
  return <>
    <video ref={ref} autoPlay muted playsInline style={{filter: filters[effect], visibility: effect === 'Pixelated Retro' ? 'hidden' : undefined, transform: mirrored ? 'scaleX(-1)' : 'none'}}/>
    {effect === 'Pixelated Retro' && <canvas ref={pixel} width={64} height={36} className="pixel-feed" style={{transform: mirrored ? 'scaleX(-1)' : 'none', filter: 'none'}}/>}
  </>;
}

/* ══════════════════════════════════════════════════════
   MAIN
══════════════════════════════════════════════════════ */
export interface CameraGridProps {
  done: (p: Pose[]) => void;
  back: () => void;
  previewFrameId?: number;
  previewLayout?: Layout;
}

export default function CameraGrid({done, back, previewFrameId, previewLayout}: CameraGridProps) {
  const frameMode  = previewFrameId !== undefined;
  const frameId    = previewFrameId ?? 0;
  const layout     = previewLayout ?? 'strip4';
  const frame      = frames[frameId] ?? frames[0];
  const g          = frameMode ? geometry(layout, frameId) : null;
  const totalPoses = frameMode ? g!.boxes.length : 5;

  const [stream,     setStream]    = useState<MediaStream | null>(null);
  const [error,      setError]     = useState('');
  const [permDenied, setPermDenied]= useState(false);
  const [page,       setPage]      = useState(0);
  const [selected,   setSelected]  = useState<string | null>(null);
  const [count,      setCount]     = useState(0);
  const [busy,       setBusy]      = useState(false);
  const [flash,      setFlash]     = useState(false);
  const [progress,   setProgress]  = useState(0);
  const [retry,      setRetry]     = useState(0);
  const [mirrored,   setMirrored]  = useState(true);
  const [captured,   setCaptured]  = useState<string[]>([]);

  /* ref video — satu-satunya elemen video yang dipakai */
  const liveVideoRef = useRef<HTMLVideoElement>(null);
  const stripCanvas  = useRef<HTMLCanvasElement>(null);
  const source       = useRef<HTMLVideoElement>(null);  /* alias ke liveVideoRef di mode frame */
  const alive        = useRef(true);
  const audio        = useRef<AudioContext | null>(null);

  const activeSlot = busy ? progress : (captured.length < totalPoses ? captured.length : totalPoses - 1);

  /* strip canvas hook */
  useStripCanvas({
    canvasRef: stripCanvas,
    frameId, layout,
    capturedPhotos: captured,
    activeSlot,
  });

  /* camera init */
  useEffect(() => {
    alive.current = true; let local: MediaStream | undefined;
    if (!navigator.mediaDevices || !window.isSecureContext) { setError('Kamera membutuhkan HTTPS atau localhost.'); return; }
    navigator.mediaDevices.getUserMedia({video: {width: {ideal: 1920}, height: {ideal: 1080}, facingMode: 'user'}, audio: false})
      .then(s => {
        local = s;
        if (!alive.current) { s.getTracks().forEach(t => t.stop()); return; }
        setStream(s);
        /* assign ke KEDUA ref — liveVideoRef untuk tampilan, source untuk snapshot */
        const assign = (el: HTMLVideoElement | null) => { if (el) { el.srcObject = s; void el.play().catch(() => {}); } };
        assign(liveVideoRef.current);
        assign(source.current);
      })
      .catch(e => {
        const name = (e as DOMException).name || '';
        if (name === 'NotAllowedError' || name === 'PermissionDeniedError') { setPermDenied(true); setError('Izin kamera ditolak. Aktifkan akses kamera di pengaturan browser, lalu muat ulang halaman.'); }
        else if (name === 'NotFoundError') setError('Kamera tidak ditemukan.');
        else if (name === 'NotReadableError') setError('Kamera sedang dipakai aplikasi lain.');
        else setError('Kamera tidak dapat dibuka: ' + (e as Error).message);
      });
    return () => { alive.current = false; local?.getTracks().forEach(t => t.stop()); void audio.current?.close(); audio.current = null; };
  }, [retry]);

  /* capture */
  const capture = useCallback(async () => {
    const srcEl = frameMode ? liveVideoRef.current : source.current;
    if (!stream || !srcEl?.videoWidth || busy) return;
    setBusy(true); setError('');
    try {
      audio.current ||= new AudioContext(); await audio.current.resume();
      const results: Pose[] = [], newCap: string[] = [];

      for (let i = 0; i < totalPoses; i++) {
        if (!alive.current) return;
        setProgress(i);
        let r: ReturnType<typeof record> | null = null;
        try { r = record(recorder(stream)); } catch {}

        setCount(3); await sleep(1000); if (!alive.current) { r?.stop(); return; }
        setCount(2); await sleep(1000); if (!alive.current) { r?.stop(); return; }
        setCount(1); await sleep(1000); if (!alive.current) { r?.stop(); return; }
        setCount(0);

        const v = srcEl;
        const c = document.createElement('canvas');
        c.width = v.videoWidth; c.height = v.videoHeight;
        const ctx = c.getContext('2d')!;
        if (mirrored) { ctx.translate(c.width, 0); ctx.scale(-1, 1); }
        ctx.drawImage(v, 0, 0);
        const photo = c.toDataURL('image/png');
        newCap.push(photo); setCaptured([...newCap]);

        r?.stop();
        const clip = r ? await r.done.catch(() => null) : null;
        results.push({photo, video: clip});

        setFlash(true);
        try {
          const o = audio.current!.createOscillator(), gain = audio.current!.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(900, audio.current!.currentTime);
          o.frequency.exponentialRampToValueAtTime(100, audio.current!.currentTime + .07);
          gain.gain.setValueAtTime(.10, audio.current!.currentTime);
          gain.gain.exponentialRampToValueAtTime(.001, audio.current!.currentTime + .09);
          o.connect(gain).connect(audio.current!.destination); o.start(); o.stop(audio.current!.currentTime + .1);
        } catch {}

        await sleep(130); setFlash(false);
        await sleep(i < totalPoses - 1 ? 400 : 0);
      }

      if (alive.current) { sessionStorage.setItem('bhinneka-capture-filter', selected || 'Normal'); done(results); }
    } catch (e) { setError(e instanceof Error ? e.message : 'Pengambilan gagal.'); }
    finally { if (alive.current) { setBusy(false); setCount(0); } }
  }, [stream, busy, selected, mirrored, done, totalPoses, frameMode]);

  const effect = selected || 'Normal';

  /* ══════════════════════════════════════════════════════
     RENDER: MODE FRAME-GUIDED — 3 kolom
  ══════════════════════════════════════════════════════ */
  if (frameMode) {
    return (
      <div className="fgcam-root">

        {/* video hidden untuk snapshot (source ref) */}
        <video ref={source} muted autoPlay playsInline className="source-video"/>

        {/* ── KOLOM 1: Live kamera ── */}
        <div className="fgcam-live">
          <div className="fgcam-live-topbar">
            <button className="fgcam-back" disabled={busy} onClick={back}>
              <ArrowLeft size={16}/>Kembali
            </button>
            <div className="fgcam-title">
              <span style={{fontSize:8,letterSpacing:2,color:'var(--gold)'}}>LIVE PREVIEW</span>
              <strong style={{fontSize:13,fontFamily:'var(--font-serif)',fontWeight:400}}>
                {frame.name}
              </strong>
            </div>
            <button className={'cam-tool '+(mirrored?'active':'')} onClick={()=>setMirrored(m=>!m)}>
              <FlipHorizontal size={14}/>{mirrored?'Cermin: ON':'Cermin: OFF'}
            </button>
          </div>

          <div className="fgcam-live-view">
            {/* video langsung tampil di sini */}
            <video
              ref={liveVideoRef}
              autoPlay muted playsInline
              className="fgcam-live-video"
              style={{
                transform: mirrored ? 'scaleX(-1)' : 'none',
                filter: filters[effect] ?? 'none',
              }}
            />
            {!stream && <div className="fgcam-waiting">Menunggu izin kamera…</div>}
            {count > 0 && <div className="fc-countdown" aria-live="assertive">{count}</div>}
          </div>

          <div className="fgcam-bottom-bar">
            <div className="fgcam-progress">
              {Array.from({length: totalPoses}, (_, i) => (
                <div key={i} className={'fgcam-dot '+(i < captured.length ? 'done' : i === activeSlot ? 'active' : '')}>
                  {i < captured.length ? <Check size={10}/> : i + 1}
                </div>
              ))}
              <span className="fgcam-progress-label">
                {busy ? `Pose ${progress+1} / ${totalPoses}`
                  : captured.length === 0 ? 'Tekan tombol untuk mulai'
                  : captured.length < totalPoses ? `${captured.length} / ${totalPoses} selesai`
                  : 'Semua pose selesai!'}
              </span>
            </div>
            <div className="fgcam-shutter-row">
              <button className="shutter fgcam-shutter" onClick={capture}
                disabled={!stream || busy} aria-label="Ambil foto">
                <Camera size={32}/>
              </button>
              <div className="fgcam-shutter-info">
                <strong>{busy ? `POSE ${progress+1} / ${totalPoses}` : `${totalPoses} FOTO`}</strong>
                <span>3 detik countdown / pose</span>
              </div>
            </div>
          </div>
        </div>

        {/* ── KOLOM 2: Strip bingkai (kosong dulu, terisi setelah foto) ── */}
        <div className="fgcam-strip">
          <div className="fgcam-strip-label">
            <span style={{fontSize:8,letterSpacing:2,color:'var(--gold)'}}>BINGKAI</span>
          </div>
          <div className="fgcam-canvas-wrap">
            <div className="fgcam-canvas-host">
              <canvas ref={stripCanvas} className="fc-canvas"/>
            </div>
          </div>
        </div>

        {/* ── KOLOM 3: Filter grid ── */}
        <div className="fgcam-right">
          <div className="fgcam-panel-header">
            <span className="eyebrow" style={{fontSize:8}}><span/>PILIH EFEK FOTO</span>
          </div>
          {stream && (
            <div className="fgcam-filter-grid">
              {livePages.flat().map(fx => (
                <FilterTile
                  key={fx} stream={stream} effect={fx} label={fx}
                  active={(selected||'Normal')===fx}
                  disabled={busy}
                  onClick={()=>setSelected(fx==='Normal'?null:fx)}
                />
              ))}
            </div>
          )}
          <p className="fgcam-hint">Efek hanya di preview &amp; editor.</p>
        </div>

        {flash && <div className="flash"/>}
        {error && <div className="fgcam-error notice" role="alert">{error}</div>}
      </div>
    );
  }

  /* ══════════════════════════════════════════════════════
     RENDER: MODE BEBAS — 5 pose
  ══════════════════════════════════════════════════════ */
  return (
    <main className="capture page">
      <div className="section-heading">
        <div>
          <div className="eyebrow"><span/>01 / CAPTURE YOUR DIFFERENCE</div>
          <h1>Siap jadi diri sendiri?</h1>
          <p>5 pose bebas. Pilih efek favoritmu, lalu mulai sesi.</p>
        </div>
        <button disabled={busy} onClick={back}><ArrowLeft size={16}/>Kembali</button>
      </div>

      <video ref={source} muted autoPlay playsInline className="source-video"/>

      {error && (
        <div role="alert" className="notice">
          {permDenied && <WifiOff size={14} style={{display:'inline',marginRight:6}}/>}
          {error}
          {!permDenied && !stream && <button onClick={() => {setError(''); setPermDenied(false); setRetry(v => v + 1);}}>Coba kamera lagi</button>}
        </div>
      )}
      {!stream && !error && <div className="empty">Menunggu izin kamera…</div>}

      {stream && (<>
        <div className="cam-toolbar">
          <button className={'cam-tool '+(mirrored?'active':'')} onClick={()=>setMirrored(m=>!m)}>
            <FlipHorizontal size={14}/>{mirrored?'Cermin: ON':'Cermin: OFF'}
          </button>
        </div>
        <div className={'camera-shell '+(selected?'focused':'')}>
          <div className={selected?'single-feed':'camera-grid'}>
            {(selected?[selected]:livePages[page]).map(fx=>(
              <button className="feed" key={fx} onClick={()=>!busy&&setSelected(fx)} disabled={busy}>
                <Feed stream={stream} effect={fx} mirrored={mirrored}/><span>{fx}</span>
              </button>
            ))}
          </div>
          {count>0&&<div className="countdown" aria-live="assertive">{count}</div>}
          {selected&&!busy&&<button className="grid-return" onClick={()=>setSelected(null)}><Grid3X3 size={16}/>Semua efek</button>}
        </div>
      </>)}

      <div className="camera-controls">
        <div className="pagination">
          <button disabled={busy} onClick={()=>{setPage((page+2)%3);setSelected(null);}}><ChevronLeft/></button>
          {livePages.map((_,i)=><button key={i} className={'dot '+(i===page?'active':'')} disabled={busy} onClick={()=>{setPage(i);setSelected(null);}}/>)}
          <button disabled={busy} onClick={()=>{setPage((page+1)%3);setSelected(null);}}><ChevronRight/></button>
        </div>
        <button className="shutter" onClick={capture} disabled={!stream||busy}><Camera size={28}/></button>
        <span>{busy?`POSE ${progress+1} / 5`:'5 FOTO + LIVE CLIPS'}<small>3 detik hitung mundur / pose</small></span>
      </div>

      {flash && <div className="flash"/>}
    </main>
  );
}

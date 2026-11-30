import {useState} from 'react';
import {ArrowLeft,ArrowRight,Search,Check,LayoutGrid} from 'lucide-react';
import type {Frame,Layout} from '../types';
import {frames,categories,motifSVG} from './NusantaraFrames';
import {geometry} from '../lib/render';

/* ─── Preview thumbnail satu frame ─── */
function FrameGuide({frame,size=110}:{frame:Frame;size?:number}){
  const g=geometry(frame.layout,frame.id);
  const h=Math.round(size*(g.h/g.w));
  return (
    <div style={{position:'relative',width:size,height:h,borderRadius:4,overflow:'hidden',flexShrink:0}}>
      <svg width={size} height={h} viewBox={`0 0 ${g.w} ${g.h}`}
        style={{display:'block',position:'absolute',inset:0}}>
        <rect width={g.w} height={g.h} fill={frame.bg}/>
        <image
          href={`data:image/svg+xml,${encodeURIComponent(
            `<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">${motifSVG(frame.motif,frame.accent)}</svg>`
          )}`}
          width="80" height="80" opacity={0.18}/>
        {g.boxes.map((b,i)=>(
          <g key={i}>
            <rect x={b.x} y={b.y} width={b.w} height={b.h}
              fill={frame.overlay?'rgba(0,0,0,0.30)':'rgba(0,0,0,0.22)'}
              rx={3} stroke={frame.accent} strokeWidth={2.5} strokeDasharray="8 4"/>
            <text x={b.x+b.w/2} y={b.y+b.h/2+8} textAnchor="middle"
              fill={frame.overlay?'#fff':frame.ink}
              fontSize={Math.min(b.h*0.38,44)} fontFamily="Georgia,serif"
              opacity={0.75} fontWeight="bold">{i+1}</text>
          </g>
        ))}
        {!frame.overlay&&(
          <text x={g.w/2} y={Math.min(32,g.boxes[0].y-10)} textAnchor="middle"
            fill={frame.ink} fontSize={14} fontFamily="Georgia,serif" opacity={0.6}>
            BHINNEKA
          </text>
        )}
      </svg>
      {frame.overlay&&(
        <img src={frame.overlay} alt={frame.name}
          style={{position:'absolute',inset:0,width:'100%',height:'100%',objectFit:'fill',pointerEvents:'none'}}/>
      )}
    </div>
  );
}

const layoutLabels:Record<Layout,string>={
  strip4:'Strip 1×4 · 4 slot',
  strip3:'Strip 1×3 · 3 slot',
  grid:  'Grid 2×2 · 4 slot',
};

interface Props {
  initial: number;
  back: ()=>void;
  next: (frameId:number,layout:Layout)=>void;
}

export default function FramePicker({initial,back,next}:Props){
  const [selectedId,setSelectedId]=useState(initial);
  const [query,setQuery]=useState('');
  const [category,setCategory]=useState(categories[0]);
  const [hovered,setHovered]=useState<number|null>(null);

  const frame=frames[selectedId]??frames[0];
  const filtered=frames.filter(f=>
    f.name.toLowerCase().includes(query.toLowerCase())&&
    (category===categories[0]||f.category===category)
  );
  const previewFrame=hovered!=null?(frames[hovered]??frame):frame;

  return (
    <main className="fp-page">

      {/* ── Topbar ── */}
      <div className="fp-topbar">
        <button className="fp-back" onClick={back}><ArrowLeft size={15}/>Kembali</button>
        <div>
          <div className="eyebrow" style={{marginBottom:2}}><span/>PILIH BINGKAI</div>
          <h1 className="fp-title">Pilih bingkaimu.</h1>
        </div>
        <button className="primary fp-next" onClick={()=>next(selectedId,frame.layout)}>
          KE KAMERA <ArrowRight size={15}/>
        </button>
      </div>

      {/* ── Body ── */}
      <div className="fp-body">

        {/* Kiri: katalog */}
        <div className="fp-catalog">

          {/* Search + filter */}
          <div className="fp-filters">
            <label className="search fp-search">
              <Search size={13}/>
              <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Cari bingkai…"/>
            </label>
            <div className="fp-pills">
              {categories.map(c=>(
                <button key={c}
                  className={'pill-tab '+(category===c?'active':'')}
                  onClick={()=>setCategory(c)}
                  style={{fontSize:8,padding:'4px 8px'}}
                >{c==='Semua Kategori'?'Semua':c.split(' ')[0]}</button>
              ))}
            </div>
          </div>

          {/* Grid kartu */}
          <div className="fp-grid">
            {filtered.map(f=>(
              <button key={f.id}
                className={'fp-card '+(selectedId===f.id?'selected':'')}
                onClick={()=>setSelectedId(f.id)}
                onMouseEnter={()=>setHovered(f.id)}
                onMouseLeave={()=>setHovered(null)}
                title={f.name}
              >
                <FrameGuide frame={f} size={90}/>
                <span className="fp-card-name">{f.name}</span>
                {selectedId===f.id&&<span className="fp-check"><Check size={11}/></span>}
              </button>
            ))}
            {!filtered.length&&<p className="empty" style={{gridColumn:'1/-1',padding:20}}>Tidak ada hasil.</p>}
          </div>
        </div>

        {/* Kanan: preview + detail */}
        <div className="fp-preview-col">

          {/* Preview besar */}
          <div className="fp-preview-box">
            <FrameGuide frame={previewFrame} size={200}/>
          </div>

          {/* Info singkat */}
          <div className="fp-info">
            <div className="fp-info-name">{frame.name}</div>
            <div className="fp-info-meta">
              <span className="fp-tag">{layoutLabels[frame.layout]}</span>
              {frame.customGeometry&&<span className="fp-tag fp-tag--gold">✦ Kustom</span>}
            </div>
            <div className="fp-info-quote">"{frame.quote}"</div>
            <div className="fp-info-hint">
              <LayoutGrid size={11}/>
              Kotak bernomor = posisi wajahmu di kamera
            </div>
          </div>

          {/* CTA */}
          <button className="primary wide" onClick={()=>next(selectedId,frame.layout)}
            style={{marginTop:'auto',gap:8}}>
            LANJUT KE KAMERA <ArrowRight size={15}/>
          </button>
          <button className="text-button wide"
            style={{textAlign:'center',fontSize:9}}
            onClick={()=>next(0,'strip4')}>
            Lewati — pilih frame nanti di editor
          </button>
        </div>

      </div>
    </main>
  );
}

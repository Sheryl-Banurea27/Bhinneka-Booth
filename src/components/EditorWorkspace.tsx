import {useStudioPreview} from '../lib/useStudioPreview';
import {readDesign} from '../lib/designUpload';
import {useRef,useState} from 'react';
import {ArrowLeft,ArrowRight,Search,RotateCcw,RotateCw,Maximize2,Trash2,FlipHorizontal2,FlipVertical2,Check,Play,Pause} from 'lucide-react';
import type {Pose,Studio,Slot,PlacedSticker,Layout} from '../types';
import {newSlot} from '../types';
import NusantaraFrames,{frames,categories} from './NusantaraFrames';
import {stickers,stickerURL,stickerCategories} from './NusantaraStickers';
import {geometry,filterGroups,filters} from '../lib/render';

const tabs=['FRAME','TATA LETAK','FILTER','STIKER','VIDEO FRAME','TIMELAPSE'];
const swatches=[['Hitam','#141416'],['Putih','#ffffff'],['Merah Marun','#571f32'],['Emas','#D4AF37'],['Hijau Zamrud','#194736'],['Biru Indigo','#25334d'],['Krem','#e9dbc0'],['Terakota','#b6573e'],['Pelangi Nusantara','rainbow']];

export default function EditorWorkspace({poses,state:s,setState,finish,back}:{poses:Pose[];state:Studio;setState:(s:Studio)=>void;finish:()=>void;back:()=>void}){
  const [tab,setTab]=useState(0),[query,setQuery]=useState(''),[category,setCategory]=useState(categories[0]),[color,setColor]=useState(''),[active,setActive]=useState(0),[filterTab,setFilterTab]=useState('ALL'),[stickerTab,setStickerTab]=useState(0),[selectedSticker,setSelectedSticker]=useState<string|null>(null),[playing,setPlaying]=useState(true),[motionError,setMotionError]=useState('');
  const canvas=useRef<HTMLCanvasElement>(null),stage=useRef<HTMLDivElement>(null);
  const g=geometry(s.layout,s.frame),slot=s.slots[active]||s.slots[0];

  const setSlot=(patch:Partial<Slot>)=>setState({...s,slots:s.slots.map((x,i)=>i===active?{...x,...patch}:x)});
  const setSticker=(patch:Partial<PlacedSticker>)=>setState({...s,stickers:s.stickers.map(x=>x.id===selectedSticker?{...x,...patch}:x)});
  const currentSticker=s.stickers.find(x=>x.id===selectedSticker);

  useStudioPreview(canvas,poses,s,tab,playing,setMotionError);

  const startDrag=(e:React.PointerEvent<HTMLDivElement>,id:string)=>{
    if(tab!==3)return;
    e.stopPropagation();
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    setSelectedSticker(id);
  };

  const moveDrag=(e:React.PointerEvent<HTMLDivElement>,id:string)=>{
    if(!e.currentTarget.hasPointerCapture(e.pointerId)||!stage.current)return;
    const r=stage.current.getBoundingClientRect();
    setState({
      ...s,
      stickers:s.stickers.map(st=>st.id===id?{
        ...st,
        x:Math.max(0,Math.min(1,(e.clientX-r.left)/r.width)),
        y:Math.max(0,Math.min(1,(e.clientY-r.top)/r.height))
      }:st)
    });
  };

  const rotateSticker=(e:React.PointerEvent<HTMLDivElement>,st:PlacedSticker)=>{
    if(!e.currentTarget.hasPointerCapture(e.pointerId)||!stage.current)return;
    e.stopPropagation();
    const r=stage.current.getBoundingClientRect();
    const cx=r.left+st.x*r.width;
    const cy=r.top+st.y*r.height;
    let deg=Math.round(Math.atan2(e.clientY-cy,e.clientX-cx)*(180/Math.PI)+90);
    if(deg>180)deg-=360;
    if(deg<-180)deg+=360;
    setState({
      ...s,
      stickers:s.stickers.map(item=>item.id===st.id?{...item,rotation:deg}:item)
    });
  };

  const resizeSticker=(e:React.PointerEvent<HTMLDivElement>,st:PlacedSticker)=>{
    if(!e.currentTarget.hasPointerCapture(e.pointerId)||!stage.current)return;
    e.stopPropagation();
    const r=stage.current.getBoundingClientRect();
    const cx=r.left+st.x*r.width;
    const cy=r.top+st.y*r.height;
    const dist=Math.hypot(e.clientX-cx,e.clientY-cy);
    const nextSize=Math.max(35,Math.min(g.w*0.8,((dist*Math.SQRT2)/r.width)*g.w));
    setState({
      ...s,
      stickers:s.stickers.map(item=>item.id===st.id?{...item,size:nextSize}:item)
    });
  };

  const wheelZoom=(e:React.WheelEvent<HTMLDivElement>,st:PlacedSticker)=>{
    if(tab!==3||st.id!==selectedSticker)return;
    const delta=e.deltaY<0?14:-14;
    const nextSize=Math.max(35,Math.min(g.w*0.8,st.size+delta));
    setState({
      ...s,
      stickers:s.stickers.map(item=>item.id===st.id?{...item,size:nextSize}:item)
    });
  };

  function changeLayout(layout:Layout){setState({...s,layout});setActive(0);}

  async function importSticker(file:File){
    try{
      const {url}=await readDesign(file);
      const id=crypto.randomUUID();
      setState({...s,stickers:[...s.stickers,{id,kind:url,x:.5,y:.5,size:g.w*.28,rotation:0}]});
      setSelectedSticker(id);
    }catch(e){
      alert((e as Error).message);
    }
  }

  async function importFrame(file:File){
    try{
      const {url,width,height}=await readDesign(file,true);
      const ratio=width/height;
      const layout=(['strip4','strip3','grid'] as Layout[]).find(l=>{
        const box=geometry(l,undefined);
        return Math.abs(ratio-box.w/box.h)<.008;
      });
      if(!layout)throw new Error('Rasio frame tidak sesuai template. Gunakan 960×2960, 960×2380, atau 1440×1760 px.');
      const id=frames.length;
      frames.push({id,name:file.name.replace(/\.png$/i,''),category:'Bhinneka & Nasional',bg:'#151716',ink:'#f4dfad',accent:'#D4AF37',motif:'kawung',layout,quote:'Berbeda-beda Namun Tetap Satu Jua',overlay:url});
      setState({...s,frame:id,layout});
      setActive(0);setQuery('');setColor('');setCategory(categories[0]);
    }catch(e){
      alert((e as Error).message);
    }
  }

  const filtered=frames.filter(f=>f.name.toLowerCase().includes(query.toLowerCase())&&(category===categories[0]||f.category===category)&&(!color||color==='rainbow'&&[7,10,11].includes(f.id)||[f.bg,f.accent,f.ink].includes(color)));

  return (
    <main className="editor page">
      <div className="editor-heading">
        <div>
          <div className="eyebrow">02 / MAKE IT YOURS</div>
          <h1>Satu momen. Gayamu sendiri.</h1>
        </div>
        <button onClick={back}><ArrowLeft size={16}/> Kamera</button>
      </div>

      <nav className="stepper" aria-label="Tahapan editor">
        {tabs.map((name,i)=>(
          <button className={tab===i?'active':''} key={name} onClick={()=>setTab(i)}>
            <span>{i+1}</span>{name}{i<tab&&<Check size={12}/>}
          </button>
        ))}
      </nav>

      <div className="editor-body">
        <aside className="panel left-panel">
          <div className="panel-heading"><h2>{tabs[tab]}</h2><span>0{tab+1} / 06</span></div>

          {tab===0&&(
            <>
              <label className="upload-design">+ IMPOR FRAME PNG<input type="file" accept="image/png" onChange={e=>{const f=e.target.files?.[0];if(f)void importFrame(f);e.target.value='';}}/></label>
              <p className="fine">Gunakan PNG transparan sesuai template. Lubang foto harus mengikuti slot template.</p>
              <p className="muted">Dua belas cerita dari Nusantara. Pilih yang paling kamu rasa.</p>
              <label className="search"><Search size={16}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="CARI FRAME…"/></label>
              <select aria-label="Kategori frame" value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(c=><option key={c}>{c}</option>)}</select>
              <label className="control-label">WARNA BINGKAI</label>
              <div className="swatches">{swatches.map(([name,c])=><button key={name} className={color===c?'chosen':''} title={name} aria-label={name} style={{background:c==='rainbow'?'conic-gradient(#c83e37,#d4af37,#194736,#25334d,#c83e37)':c}} onClick={()=>setColor(color===c?'':c)}/>)}</div>
              <button className="text-button" onClick={()=>{setQuery('');setCategory(categories[0]);setColor('');}}>Hapus filter pencarian</button>
              <div className="mini-education"><span>BHINNEKA TUNGGAL IKA</span><p>Keberagaman bukan jarak. Setiap budaya punya ruang dalam cerita Indonesia.</p></div>
            </>
          )}

          {tab===1&&(
            <>
              <p className="muted">Pilih slot pada bingkai, lalu pilih foto untuk mengisi atau menukarnya.</p>
              <div className="raw-grid">{poses.map((p,i)=><button className={slot.pose===i?'chosen':''} key={i} onClick={()=>{const other=s.slots.findIndex((x,j)=>x.pose===i&&j!==active);const next=s.slots.map(x=>({...x}));if(other>=0)next[other].pose=slot.pose;next[active].pose=i;setState({...s,slots:next});}}><img src={p.photo}/><span>0{i+1}</span></button>)}</div>
              <label className="control-label">TATA LETAK</label>
              {([['strip4','Strip 1 × 4'],['strip3','Strip 1 × 3'],['grid','Grid 2 × 2']] as [Layout,string][]).map(([v,label])=><button key={v} className={'wide '+(s.layout===v?'chosen':'')} onClick={()=>changeLayout(v)}>{label}</button>)}
            </>
          )}

          {tab===2&&(
            <>
              <p className="muted">Filter untuk slot {active+1}. Klik foto di pratinjau untuk mengganti slot aktif.</p>
              <div className="pill-tabs">{Object.keys(filterGroups).map(c=><button key={c} className={filterTab===c?'active':''} onClick={()=>setFilterTab(c)}>{c}</button>)}</div>
              <div className="filter-grid">{filterGroups[filterTab].map(f=><button className={slot.filter===f?'chosen':''} key={f} onClick={()=>setSlot({filter:f})}><img src={poses[Math.max(slot.pose,0)].photo} style={{filter:filters[f]}}/><span>{f}</span></button>)}</div>
              <button className="wide" onClick={()=>setState({...s,slots:s.slots.map(x=>({...x,filter:slot.filter}))})}>TERAPKAN KE SEMUA</button>
              <button className="wide" onClick={()=>setState({...s,slots:s.slots.map(x=>({...x,filter:'Normal'}))})}><RotateCcw size={14}/> ATUR ULANG SEMUA</button>
              <p className="fine">Beauty Soft dan Sharpen memakai simulasi CSS/canvas, bukan retouch AI atau kernel unsharp.</p>
            </>
          )}

          {tab===3&&(
            <>
              <label className="upload-design">+ IMPOR STIKER SENDIRI<input type="file" accept="image/png,image/webp" onChange={e=>{const f=e.target.files?.[0];if(f)void importSticker(f);e.target.value='';}}/></label>
              <div className="pill-tabs">{stickerCategories.map((c,i)=><button className={stickerTab===i?'active':''} key={c} onClick={()=>setStickerTab(i)}>{c}</button>)}</div>
              <div className="sticker-grid">{stickers.filter(st=>stickerTab===0||st.category===stickerTab).map(st=><button key={st.id} title={st.name} onClick={()=>{const id=crypto.randomUUID();setState({...s,stickers:[...s.stickers,{id,kind:st.id,x:.5,y:.5,size:g.w*.25,rotation:0}]});setSelectedSticker(id);}}><img src={stickerURL(st.id)} alt={st.name}/><span>{st.name}</span></button>)}</div>
              <button className="wide" onClick={()=>{setState({...s,stickers:[]});setSelectedSticker(null);}}><Trash2 size={14}/> HAPUS SEMUA</button>
            </>
          )}

          {tab>=4&&(
            <>
              <h3>{tab===4?'Kenangan yang hidup.':'Lima pose. Satu alur.'}</h3>
              <p className="muted">{tab===4?'Klip 2,5 detik diputar bersama di setiap slot, bukan foto diam.':'Kelima klip asli tampil berurutan, masing-masing 0,85 detik, di dalam bingkai pilihanmu.'}</p>
              <button className="wide" onClick={()=>setPlaying(!playing)}>{playing?<Pause size={16}/>:<Play size={16}/>} {playing?'JEDA':'PUTAR'}</button>
              <p className="fine">Pratinjau bergerak dan ekspor menggunakan komposisi canvas yang sama. Rekaman tanpa audio.</p>
            </>
          )}
        </aside>

        <section className={'preview-area '+(tab===0?'catalog-area':'')}>
          {tab===0?(
            <>
              <div className="catalog-heading"><span>THE NUSANTARA COLLECTION</span><span>{filtered.length} BINGKAI</span></div>
              <div className="frame-catalog">
                {filtered.map(f=>(
                  <button key={f.id} className={'frame-option '+(s.frame===f.id?'selected':'')} onClick={()=>{setState({...s,frame:f.id,layout:f.layout});setActive(0);}}>
                    <div className="frame-mini" style={{background:f.bg,color:f.ink}}>
                      <NusantaraFrames frame={f}/>
                      <small>BHINNEKA BOOTH</small>
                      {!f.overlay&&(
                        <>
                          <div className={'mini-slots '+(f.layout==='grid'?'mini-grid':'')}>
                            {Array.from({length:f.layout==='strip3'?3:4},(_,i)=><div key={i}>{i+1}</div>)}
                          </div>
                          <em>Berbeda-beda, tetap satu jua.</em>
                        </>
                      )}
                      {s.frame===f.id&&<span
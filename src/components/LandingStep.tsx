import {Camera,Layers,Sparkles,Sticker,Film,Download,MoveRight,ShieldCheck} from 'lucide-react';
import {frames} from './NusantaraFrames';

const steps=[
  ['Foto',    Camera],
  ['Frame',   Layers],
  ['Filter',  Sparkles],
  ['Stiker',  Sticker],
  ['Video',   Film],
  ['Unduh',   Download],
] as const;

export default function LandingStep({start}:{start:()=>void}){
  return (
    <main className="landing-compact">

      {/* ── HERO — dua kolom, satu layar ── */}
      <section className="lc-hero">

        {/* Kiri: copy */}
        <div className="lc-copy">
          <div className="eyebrow"><span/>STUDIO FOTO NUSANTARA</div>
          <h1 className="lc-title">
            Berbeda cerita.<br/>
            Satu <em>Nusantara.</em>
          </h1>
          <p className="lc-desc">
            Bingkai budaya, filter sinematik, GIF &amp; video —
            semua di perangkatmu. Tanpa akun, tanpa unggah paksa.
          </p>

          {/* Langkah mini */}
          <div className="lc-steps">
            {steps.map(([label,Icon])=>(
              <span key={label} className="lc-step">
                <Icon size={12}/>{label}
              </span>
            ))}
          </div>

          <button className="primary lc-cta" onClick={start}>
            MULAI SEKARANG <MoveRight size={18}/>
          </button>

          <div className="lc-privacy">
            <ShieldCheck size={12}/>
            Foto tetap di perangkatmu sampai kamu memilih untuk berbagi.
          </div>
        </div>

        {/* Kanan: art strips */}
        <div className="lc-art">
          <div className="lc-orbit"/>
          {[0,1,3].map((id,i)=>(
            <div
              key={id}
              className={'lc-strip lc-strip-'+i}
              style={{background:frames[id].bg,color:frames[id].ink}}
            >
              <div className="lc-strip-title">BHINNEKA<br/><small>nusantara</small></div>
              {[0,1,2].map(n=>(
                <div className={'lc-photo p'+((n+i)%3)} key={n}>
                  <span className="silhouette a"/>
                  <span className="silhouette b"/>
                </div>
              ))}
              <div className="lc-caption">Berbeda-beda,<br/>tetap satu jua.</div>
            </div>
          ))}
          <div className="lc-badge">
            DIBUAT UNTUK<br/><strong>kita semua.</strong>
          </div>
        </div>

      </section>

      <footer className="lc-footer">
        <span>BHINNEKA BOOTH / PENDIDIKAN PANCASILA</span>
        <span>Berbeda-beda Namun Tetap Satu Jua.</span>
      </footer>

    </main>
  );
}

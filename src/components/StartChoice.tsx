import {Camera, Layers, ArrowRight, ShieldCheck} from 'lucide-react';

interface Props {
  onDirect:    () => void;
  onPickFrame: () => void;
}

export default function StartChoice({onDirect, onPickFrame}: Props) {
  return (
    <main className="sc-page">

      <div className="sc-header">
        <div className="eyebrow"><span/>MULAI SESI</div>
        <h1>Mau mulai dari mana?</h1>
        <p>Pilih jalur yang paling nyaman. Keduanya menuju hasil yang sama.</p>
      </div>

      <div className="sc-cards">

        {/* Kartu A */}
        <button className="sc-card sc-card--direct" onClick={onDirect}>
          <div className="sc-card-icon"><Camera size={30}/></div>
          <div className="sc-card-body">
            <h2>Langsung Foto</h2>
            <p>Ambil 5 pose bebas sekarang, pilih frame &amp; edit nanti.</p>
            <ul className="sc-list">
              <li>✓ 5 pose bebas</li>
              <li>✓ Semua filter live</li>
              <li>✓ Frame dipilih di editor</li>
            </ul>
          </div>
          <div className="sc-card-cta">MULAI FOTO <ArrowRight size={14}/></div>
        </button>

        {/* Kartu B */}
        <button className="sc-card sc-card--frame" onClick={onPickFrame}>
          <span className="sc-badge">REKOMENDASI</span>
          <div className="sc-card-icon sc-card-icon--gold"><Layers size={30}/></div>
          <div className="sc-card-body">
            <h2>Pilih Frame Dulu</h2>
            <p>Pilih bingkai, lalu foto dengan panduan slot langsung di kamera.</p>
            <ul className="sc-list">
              <li>✓ Panduan posisi di kamera</li>
              <li>✓ Foto sesuai jumlah slot</li>
              <li>✓ Frame terpasang otomatis</li>
            </ul>
          </div>
          <div className="sc-card-cta sc-card-cta--gold">PILIH BINGKAI <ArrowRight size={14}/></div>
        </button>

      </div>

      <p className="sc-privacy">
        <ShieldCheck size={12}/>
        Tanpa akun. Semua foto tetap di perangkatmu.
      </p>

    </main>
  );
}

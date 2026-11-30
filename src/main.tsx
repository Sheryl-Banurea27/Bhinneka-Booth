import ReactDOM from 'react-dom/client';
import App from './App';
import './styles.css';

function buildAsset(cloud: string, rel: string | null) {
  if (!rel || !/^(image|video)\/upload\/[a-zA-Z0-9_./-]+$/.test(rel) || rel.includes('..')) {
    return null;
  }
  const view = `https://res.cloudinary.com/${cloud}/${rel}`;
  const dl = view.replace('/upload/', '/upload/fl_attachment/');
  return { view, dl };
}

function MobileSharePage({ params }: { params: URLSearchParams }) {
  const cloud = params.get('c') || '';
  const validCloud = /^[a-z0-9_-]+$/i.test(cloud) ? cloud : '';

  const items = validCloud
    ? [
        { title: 'PHOTOSTRIP (BINGKAI)', sub: 'PNG Resolusi Tinggi', kind: 'image', file: 'bhinneka-photostrip.png', asset: buildAsset(validCloud, params.get('p')) },
        { title: 'INSTA STORY', sub: '1080 × 1920 • Siap Bagikan', kind: 'image', file: 'bhinneka-instastory.png', asset: buildAsset(validCloud, params.get('s')) },
        { title: 'LIVE PHOTO (GIF)', sub: 'Animasi Tiap Slot', kind: 'image', file: 'bhinneka.gif', asset: buildAsset(validCloud, params.get('g')) },
        { title: 'VIDEO FRAME', sub: 'Klip Serentak • 2,5 Detik', kind: 'video', file: 'bhinneka-video-frame.webm', asset: buildAsset(validCloud, params.get('v')) },
        { title: 'TIMELAPSE', sub: '5 Klip Berurutan • 4,25 Detik', kind: 'video', file: 'bhinneka-timelapse.webm', asset: buildAsset(validCloud, params.get('t')) },
      ].filter((item) => item.asset !== null)
    : [];

  return (
    <main style={{ background: '#101313', color: '#f3edde', minHeight: '100vh', padding: '28px 18px 48px', fontFamily: 'system-ui, sans-serif' }}>
      <div style={{ maxWidth: 480, margin: '0 auto' }}>
        <small style={{ color: '#d4af37', letterSpacing: 3, fontWeight: 700, fontSize: 11 }}>BHINNEKA BOOTH</small>
        <h1 style={{ fontSize: 30, lineHeight: 1.2, margin: '8px 0 10px' }}>Kenanganmu siap disimpan.</h1>
        <p style={{ color: '#b6b6ad', fontSize: 14, lineHeight: 1.6, marginBottom: 24 }}>
          Pilih foto, GIF, atau video di bawah ini untuk langsung mengunduhnya ke ponselmu.
        </p>

        {items.length === 0 ? (
          <div style={{ background: '#191d1c', border: '1px solid #2c312f', borderRadius: 14, padding: 20, textAlign: 'center' }}>
            <p style={{ color: '#b6b6ad', marginBottom: 16 }}>Tautan kenangan tidak valid atau file tidak ditemukan.</p>
            <a href="/" style={{ display: 'inline-block', background: '#d4af37', color: '#161712', padding: '12px 20px', borderRadius: 10, fontWeight: 700, textDecoration: 'none' }}>
              Buka Bhinneka Booth
            </a>
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 16 }}>
            {items.map((item) => (
              <article key={item.title} style={{ background: '#181c1b', border: '1px solid #2b302e', borderRadius: 14, overflow: 'hidden' }}>
                <div style={{ background: '#0c0e0e', display: 'flex', justifyContent: 'center', alignItems: 'center', maxHeight: 320, overflow: 'hidden' }}>
                  {item.kind === 'image' ? (
                    <img src={item.asset!.view} alt={item.title} style={{ maxWidth: '100%', maxHeight: 320, objectFit: 'contain' }} />
                  ) : (
                    <video src={item.asset!.view} controls playsInline muted loop style={{ maxWidth: '100%', maxHeight: 320 }} />
                  )}
                </div>
                <div style={{ padding: '14px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div>
                    <div style={{ fontWeight: 700, fontSize: 14, letterSpacing: 0.5 }}>{item.title}</div>
                    <div style={{ color: '#9e9e95', fontSize: 12, marginTop: 2 }}>{item.sub}</div>
                  </div>
                  <a
                    href={item.asset!.dl}
                    download={item.file}
                    style={{
                      background: '#d4af37',
                      color: '#161712',
                      padding: '10px 16px',
                      borderRadius: 10,
                      fontWeight: 700,
                      fontSize: 13,
                      textDecoration: 'none',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    UNDUH
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}

const params = new URLSearchParams(window.location.search);
const isShareView = params.has('c') && (params.has('p') || params.has('s') || params.has('g') || params.has('v') || params.has('t'));

ReactDOM.createRoot(document.getElementById('root')!).render(isShareView ? <MobileSharePage params={params} /> : <App />);
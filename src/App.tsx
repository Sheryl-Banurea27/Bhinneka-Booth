import {useState} from 'react';
import {Aperture, ShieldCheck} from 'lucide-react';
import LandingStep    from './components/LandingStep';
import StartChoice    from './components/StartChoice';
import FramePicker    from './components/FramePicker';
import CameraGrid     from './components/CameraGrid';
import EditorWorkspace from './components/EditorWorkspace';
import ExportSummary  from './components/ExportSummary';
import {initialStudio, type Studio, type Pose, type Layout} from './types';

type Step = 'landing' | 'start-choice' | 'frame-pick' | 'camera' | 'editor' | 'summary';

export default function App() {
  const [step,    setStep]   = useState<Step>('landing');
  const [poses,   setPoses]  = useState<Pose[]>([]);
  const [studio,  setStudio] = useState<Studio>(initialStudio());

  /* frame yang dipilih di FramePicker — undefined = mode bebas */
  const [pickFrameId, setPickFrameId] = useState<number | undefined>(undefined);
  const [pickLayout,  setPickLayout]  = useState<Layout>('strip4');

  function goTo(s: Step) {
    setStep(s);
    window.scrollTo({top: 0, behavior: 'smooth'});
  }

  /* Reset penuh → kembali ke pilihan jalur */
  function reset() {
    setPoses([]);
    setStudio(initialStudio());
    setPickFrameId(undefined);
    goTo('start-choice');
  }

  /* FramePicker confirm */
  function handleFramePick(frameId: number, layout: Layout) {
    setPickFrameId(frameId);
    setPickLayout(layout);
    goTo('camera');
  }

  /* Jalur langsung (tanpa frame pick) */
  function handleDirectCamera() {
    setPickFrameId(undefined);
    goTo('camera');
  }

  /* Setelah foto selesai */
  function handleDone(p: Pose[]) {
    setPoses(p);
    const s = initialStudio();
    if (pickFrameId !== undefined) {
      s.frame  = pickFrameId;
      s.layout = pickLayout;
      /* sesuaikan jumlah slot dengan jumlah pose yang diambil */
      s.slots  = p.map((_, i) => ({
        pose: i, x: 0, y: 0, zoom: 1,
        rotation: 0, flipH: false, flipV: false,
        filter: sessionStorage.getItem('bhinneka-capture-filter') || 'Normal',
      }));
    } else {
      s.slots = s.slots.map(x => ({
        ...x,
        filter: sessionStorage.getItem('bhinneka-capture-filter') || 'Normal',
      }));
    }
    setStudio(s);
    goTo('editor');
  }

  /* Label header */
  const stepLabel: Record<Step, string> = {
    'landing':      'STUDIO SIAP',
    'start-choice': 'MULAI SESI',
    'frame-pick':   'PILIH BINGKAI',
    'camera':       'IZIN KAMERA DIPERLUKAN',
    'editor':       'STUDIO SIAP',
    'summary':      'STUDIO SIAP',
  };

  return <>
    <header className="site-header">
      <a href="#" className="brand" onClick={e => {
        e.preventDefault();
        if (step === 'landing' || confirm('Kembali ke beranda? Sesi yang belum diunduh akan ditinggalkan.'))
          goTo('landing');
      }}>
        <span className="brand-icon"><Aperture size={22}/></span>
        <span>
          BHINNEKA<span className="brand-light">BOOTH</span>
          <small>A LITTLE STUDIO. A LOT OF INDONESIA.</small>
        </span>
      </a>
      <div className="header-right">
        <span className="project-label">PERBEDAAN DI NUSANTARA</span>
        <span className="ready"><i/>{stepLabel[step]}</span>
      </div>
    </header>

    {step === 'landing' &&
      <LandingStep start={() => goTo('start-choice')}/>
    }

    {step === 'start-choice' &&
      <StartChoice
        onDirect={handleDirectCamera}
        onPickFrame={() => goTo('frame-pick')}
      />
    }

    {step === 'frame-pick' &&
      <FramePicker
        initial={pickFrameId ?? 0}
        back={() => goTo('start-choice')}
        next={handleFramePick}
      />
    }

    {step === 'camera' &&
      <CameraGrid
        back={() => pickFrameId !== undefined ? goTo('frame-pick') : goTo('start-choice')}
        done={handleDone}
        previewFrameId={pickFrameId}
        previewLayout={pickLayout}
      />
    }

    {step === 'editor' &&
      <EditorWorkspace
        poses={poses}
        state={studio}
        setState={setStudio}
        finish={() => goTo('summary')}
        back={() => {if (confirm('Ambil ulang foto? Hasil sesi ini akan diganti.')) reset();}}
      />
    }

    {step === 'summary' &&
      <ExportSummary
        poses={poses}
        state={studio}
        back={() => goTo('editor')}
        restart={() => {if (confirm('Mulai sesi baru? Pastikan hasil sudah diunduh.')) reset();}}
      />
    }

    {step !== 'landing' &&
      <footer className="global-footer">
        <ShieldCheck size={13}/>
        &nbsp;PENDIDIKAN PANCASILA
        <span>BHINNEKA TUNGGAL IKA — BERBEDA, TETAP BERSAMA.</span>
      </footer>
    }
  </>;
}

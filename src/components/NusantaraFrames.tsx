/**
 * NusantaraFrames.tsx
 */

import frameKami from '../assets/frames/frame-kami.png';
import frame02   from '../assets/frames/frame02.png';
import frame03   from '../assets/frames/frame03.png';
import frame04   from '../assets/frames/frame04.png';
import frame05   from '../assets/frames/frame05.png';
import frame06   from '../assets/frames/frame06.png';
import type {Frame} from '../types';

export const categories = [
  'Semua Kategori',
  'Batik & Tenun',
  'Arsitektur & Rumah Adat',
  'Wayang & Klasik',
  'Bhinneka & Nasional',
  'Koran/Editorial Nusantara',
];

/* ─────────────────────────────────────────
   FRAME BAWAAN (12 frame SVG motif)
───────────────────────────────────────── */
const names = [
  'Mega Mendung Cirebon',
  'Songket Palembang Royal',
  "Ukiran Toraja Pa'ssura",
  'Batik Parang & Kawung Modern',
  'Warta Nusantara',
  'Rumah Gadang & Minang Gold',
  'Wayang & Aksara Jawa',
  'Tenun Ikat Sumba / NTT',
  'Borobudur & Senja',
  'Merah Putih Pop-Art',
  'Flora Fauna Endemik',
  'Peta Kepulauan Nusantara',
];
const palettes: [string,string,string][] = [
  ['#122942','#e6eff8','#75bbef'],
  ['#571f32','#fff0cf','#D4AF37'],
  ['#191719','#fff1cd','#C83E37'],
  ['#e9dbc0','#503a2e','#98734f'],
  ['#e6dfc9','#292822','#817b6e'],
  ['#132b26','#f2dfae','#D4AF37'],
  ['#141416','#f4dfad','#D4AF37'],
  ['#263749','#fff0d1','#e87446'],
  ['#b6573e','#fff3df','#f5c46f'],
  ['#c83e37','#ffffff','#f7ceb0'],
  ['#194736','#f3ecd3','#e7a16a'],
  ['#25334d','#f5f1dc','#d4af37'],
];
const categoryIdx  = [1,1,1,1,5,2,3,1,2,4,4,4] as const;
const motifKeys    = ['cloud','diamond','toraja','kawung','news','roof','wayang','ikat','stupa','pop','flora','islands'] as const;
const layoutCycle  = ['strip4','strip3','grid'] as const;
const quoteCycle   = [
  'Berbeda-beda Namun Tetap Satu Jua',
  'Satu Indonesia, Berjuta Cerita',
  'Persatuan dalam Keberagaman',
] as const;

const builtinFrames: Frame[] = names.map((name, id) => ({
  id,
  name,
  category: categories[categoryIdx[id]],
  bg:     palettes[id][0],
  ink:    palettes[id][1],
  accent: palettes[id][2],
  motif:  motifKeys[id],
  layout: layoutCycle[id % 3],
  quote:  quoteCycle[id % 3],
}));

/* ─────────────────────────────────────────
   FRAME PNG KUSTOM
───────────────────────────────────────── */
const CUSTOM_FRAMES: Omit<Frame,'id'>[] = [
  /* ── 1. Frame Kami (Strip 1×4) ────────────────────────── */
  {
    name:     'Frame Kami',
    category: 'Bhinneka & Nasional',
    bg:       '#151716',
    ink:      '#F4DFAD',
    accent:   '#D4AF37',
    motif:    'kawung',
    layout:   'strip4',
    quote:    'Berbeda-beda Namun Tetap Satu Jua',
    overlay:  frameKami,
    customGeometry: {
      w: 600,
      h: 1800,
      boxes: [
        { x: 98, y:  340, w: 409, h: 271 },
        { x: 98, y:  640, w: 409, h: 271 },
        { x: 98, y:  940, w: 409, h: 271 },
        { x: 98, y: 1239, w: 409, h: 271 },
      ],
    },
  },

  /* ── 2. Gema Batik Kawung (Strip 1×4 — frame02.png) ───── */
  {
    name:     'Gema Batik Kawung',
    category: 'Batik & Tenun',
    bg:       '#f7eedc',
    ink:      '#4a2c18',
    accent:   '#b8860b',
    motif:    'kawung',
    layout:   'strip4',
    quote:    'Berbeda-beda Namun Tetap Satu Jua',
    overlay:  frame02,
    customGeometry: {
      w: 600,
      h: 1800,
      boxes: [
        { x: 98, y:  340, w: 409, h: 271 },
        { x: 98, y:  640, w: 409, h: 271 },
        { x: 98, y:  940, w: 409, h: 271 },
        { x: 98, y: 1239, w: 409, h: 271 },
      ],
    },
  },

  /* ── 3. Unity in Diversity (Grid 2×3 / 6 Foto — frame03.png) */
  {
    name:     'Unity in Diversity',
    category: 'Bhinneka & Nasional',
    bg:       '#e8f1f8',
    ink:      '#16325c',
    accent:   '#3b82f6',
    motif:    'cloud',
    layout:   'grid',
    quote:    'Unity in Diversity — Small Steps Still Move You Forward',
    overlay:  frame03,
    customGeometry: {
      w: 600,
      h: 900,
      boxes: [
        { x:  27, y: 159, w: 246, h: 202 }, // slot 1 — kiri atas
        { x: 326, y: 159, w: 246, h: 202 }, // slot 2 — kanan atas
        { x:  27, y: 389, w: 246, h: 201 }, // slot 3 — kiri tengah
        { x: 326, y: 389, w: 246, h: 201 }, // slot 4 — kanan tengah
        { x:  27, y: 618, w: 246, h: 202 }, // slot 5 — kiri bawah
        { x: 326, y: 618, w: 246, h: 202 }, // slot 6 — kanan bawah
      ],
    },
  },

  /* ── 4. Frame 04 (Strip 1×4) ───────────────────────────── */
  {
    name:     'Frame 04',
    category: 'Bhinneka & Nasional',
    bg:       '#151716',
    ink:      '#F4DFAD',
    accent:   '#D4AF37',
    motif:    'kawung',
    layout:   'strip4',
    quote:    'Berbeda-beda Namun Tetap Satu Jua',
    overlay:  frame04,
    customGeometry: {
      w: 600, h: 1800,
      boxes: [
        { x: 98, y:  340, w: 409, h: 271 },
        { x: 98, y:  640, w: 409, h: 271 },
        { x: 98, y:  940, w: 409, h: 271 },
        { x: 98, y: 1239, w: 409, h: 271 },
      ],
    },
  },

  /* ── 5. Frame 05 (Strip 1×4) ───────────────────────────── */
  {
    name:     'Frame 05',
    category: 'Bhinneka & Nasional',
    bg:       '#151716',
    ink:      '#F4DFAD',
    accent:   '#D4AF37',
    motif:    'kawung',
    layout:   'strip4',
    quote:    'Berbeda-beda Namun Tetap Satu Jua',
    overlay:  frame05,
    customGeometry: {
      w: 600, h: 1800,
      boxes: [
        { x: 98, y:  340, w: 409, h: 271 },
        { x: 98, y:  640, w: 409, h: 271 },
        { x: 98, y:  940, w: 409, h: 271 },
        { x: 98, y: 1239, w: 409, h: 271 },
      ],
    },
  },

  /* ── 6. Frame 06 (Strip 1×4) ───────────────────────────── */
  {
    name:     'Frame 06',
    category: 'Bhinneka & Nasional',
    bg:       '#151716',
    ink:      '#F4DFAD',
    accent:   '#D4AF37',
    motif:    'kawung',
    layout:   'strip4',
    quote:    'Berbeda-beda Namun Tetap Satu Jua',
    overlay:  frame06,
    customGeometry: {
      w: 600, h: 1800,
      boxes: [
        { x: 98, y:  340, w: 409, h: 271 },
        { x: 98, y:  640, w: 409, h: 271 },
        { x: 98, y:  940, w: 409, h: 271 },
        { x: 98, y: 1239, w: 409, h: 271 },
      ],
    },
  },
];

/* Gabungkan semua frame, ID di-assign otomatis */
export const frames: Frame[] = [
  ...builtinFrames,
  ...CUSTOM_FRAMES.map((f, i) => ({ ...f, id: builtinFrames.length + i })),
];

/* ─────────────────────────────────────────
   HELPER SVG MOTIF
───────────────────────────────────────── */
export function motifSVG(motif: string, color: string): string {
  const p = `fill="none" stroke="${color}" stroke-width="2"`;
  const paths: Record<string,string> = {
    cloud:   `<path ${p} d="M0 29Q5 10 16 20Q20 0 34 14Q49 4 53 25Q66 16 72 30M0 37Q14 20 27 34Q40 19 55 35Q66 25 80 38"/>`,
    diamond: `<path ${p} d="M40 2 67 40 40 78 13 40ZM40 19 55 40 40 61 25 40Z"/>`,
    toraja:  `<path ${p} d="M0 0 40 40 80 0M0 80 40 40 80 80M8 40Q20 8 40 40Q60 72 72 40Q60 8 40 40Q20 72 8 40"/>`,
    kawung:  `<ellipse ${p} cx="25" cy="25" rx="12" ry="22" transform="rotate(-45 25 25)"/>
              <ellipse ${p} cx="55" cy="25" rx="12" ry="22" transform="rotate(45 55 25)"/>
              <ellipse ${p} cx="25" cy="55" rx="12" ry="22" transform="rotate(45 25 55)"/>
              <ellipse ${p} cx="55" cy="55" rx="12" ry="22" transform="rotate(-45 55 55)"/>`,
    news:    `<path ${p} d="M10 16H70M10 24H70M10 40H32M10 48H32M43 40H70M43 48H70M10 64H70"/>`,
    roof:    `<path ${p} d="M4 24Q17 45 40 19Q63 45 76 24L65 55H15ZM20 55V72H60V55M35 72V58H45V72"/>`,
    wayang:  `<path ${p} d="M40 3Q25 28 15 63Q40 78 65 63Q55 28 40 3ZM40 21V69M25 51 40 35 55 51M22 61 40 47 58 61"/>`,
    ikat:    `<path ${p} d="M0 10H80M0 15H80M0 65H80M0 70H80M0 40 20 24 40 40 60 24 80 40 60 56 40 40 20 56Z"/>`,
    stupa:   `<path ${p} d="M40 6V24M35 24H45L48 36Q64 48 65 60H15Q16 48 32 36ZM10 64H70M6 71H74M31 44V55M41 41V55M51 44V55"/>`,
    pop:     `<path ${p} d="M9 12 25 18 38 5 48 24 70 17 64 40 77 56 54 60 45 77 28 61 8 67 15 45 3 31 20 28Z"/>`,
    flora:   `<path ${p} d="M40 40C0 0 75 0 40 40C80 0 80 80 40 40C80 80 0 80 40 40C0 80 0 0 40 40Z"/>
              <circle ${p} cx="40" cy="40" r="8"/>`,
    islands: `<path ${p} d="m4 15 6 0 18 25-4 7-10-12Zm22 34 26 7-2 5-24-6Zm14-35 16 2 4 18-13 6-9-13Zm23 25 8-10 5 3-6 9 7 9-6 3-7-10M57 60l15 3M64 69l12 2"/>`,
  };
  return paths[motif] ?? paths.kawung;
}

export function frameSVG(f: Frame): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="160" height="160" viewBox="0 0 80 80">${motifSVG(f.motif, f.accent)}</svg>`;
}

export default function NusantaraFrames({frame}: {frame: Frame}){
  return (
    <span
      className="motif-tile"
      style={{
        backgroundColor: frame.bg,
        backgroundImage: frame.overlay
          ? `url("${frame.overlay}")`
          : `url("data:image/svg+xml,${encodeURIComponent(frameSVG(frame))}")`,
        backgroundSize: frame.overlay ? '100% 100%' : undefined,
      }}
    />
  );
}
export const stickerCategories = ['Baru', 'Budaya & Adat', 'Fauna & Ikon', 'Tipografi Persatuan'];

/* Otomatis membaca semua gambar di folder src/assets/stickers/ */
const customStickerFiles = import.meta.glob(
  '../assets/stickers/*.{png,PNG,webp,WEBP,gif,GIF,jpg,JPG,jpeg,JPEG}',
  { eager: true, import: 'default' }
) as Record<string, string>;

const presetStickerNames: Record<string, string> = {
  /* file bernomor */
  '1':  'Kipas Batik',
  '3':  'Bunga Nusantara',
  '4':  'Kupu-Kupu Batik',
  '5':  'Gunungan Wayang',
  '6':  'Mega Mendung',
  '7':  'Bunga Puspa',
  '8':  'Burung Enggang',
  '13': 'Ornamen 13',
  /* file bernama */
  'bakiak':                   'Bakiak',
  'bunga Raflesia':           'Bunga Raflesia',
  'cendol':                   'Cendol',
  'congklak':                 'Congklak',
  'ketapel':                  'Ketapel',
  'lato lato':                'Lato-Lato',
  'lupis':                    'Lupis',
  'monas':                    'Monas (Stiker)',
  'onde mande':               'Onde Mande',
  'pisang ijo':               'Pisang Ijo',
  'tema':                     'Tema',
  'tim bubur diaduk':         'Tim Bubur Diaduk',
  'tim bubur tidak diaduk':   'Tim Bubur Tidak Diaduk',
  'tumpeng':                  'Tumpeng',
};

const customStickerMap: Record<string, string> = {};
const customStickers = Object.entries(customStickerFiles).map(([path, url]) => {
  const fileName = path.split('/').pop()?.replace(/\.[^/.]+$/, '') || 'stiker';
  const id = `custom-${fileName}`;
  const name =
    presetStickerNames[fileName] ??
    fileName.replace(/[-_]+/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());
  customStickerMap[id] = url;
  return { id, name, category: 0 };
});

const builtinStickers = [
  ['komodo','Komodo Senyum',2],['orangutan','Orangutan & Daun',2],['bird','Cenderawasih',2],['tiger','Harimau Sumatera',2],['rhino','Badak Jawa',2],
  ['ondel','Ondel-ondel',1],['gadang','Rumah Gadang',1],['candi','Borobudur',1],['angklung','Angklung',1],['gunungan','Gunungan',1],['monas','Monas',2],['map','Peta Indonesia',2],['sate','Sate Kawaii',1],['rendang','Rendang',1],['udeng','Udeng Bali',1],['blangkon','Blangkon',1],['ribbon','Pita Merah Putih',1],['hands','Saling Menggenggam',1],['bhinneka','Bhinneka!',3],['bangga','Bangga Indonesia',3],['nusa','Satu Nusa',3],['vibes','Nusantara Vibes',3],['pancasila','Pancasila',3]
].map(([id,name,category]) => ({id:String(id),name:String(name),category:Number(category)}));

export const stickers = [...customStickers, ...builtinStickers];

export function stickerSVG(id:string){
 const face='<circle cx="44" cy="58" r="2.4" fill="#282329"/><circle cx="66" cy="58" r="2.4" fill="#282329"/><path d="M50 67q5 5 10 0" fill="none" stroke="#282329" stroke-width="2.5" stroke-linecap="round"/><ellipse cx="36" cy="65" rx="5" ry="3" fill="#ed9a9b"/><ellipse cx="74" cy="65" rx="5" ry="3" fill="#ed9a9b"/>';
 const shapes:Record<string,string>={
 komodo:'<path d="M24 68Q6 92 10 58Q18 74 25 51Q28 28 58 34L87 48Q99 57 83 69L74 82H64L60 74H43L36 83H24Z" fill="#86ab6c"/>',
 orangutan:'<circle cx="25" cy="53" r="16" fill="#b76238"/><circle cx="84" cy="53" r="16" fill="#b76238"/><ellipse cx="55" cy="55" rx="35" ry="37" fill="#bd6c3e"/><ellipse cx="55" cy="61" rx="26" ry="25" fill="#f0c5a1"/><path d="M72 25Q81 1 99 14Q94 36 72 25" fill="#84b66e"/>',
 bird:'<path d="M55 70Q5 20 22 12Q48 16 55 48Q48 5 65 10Q81 24 66 53Q91 9 102 25Q100 57 72 68" fill="#e8bb4d"/><ellipse cx="55" cy="60" rx="25" ry="25" fill="#91bfcd"/><path d="m77 49 20 8-20 6" fill="#d97949"/>',
 tiger:'<circle cx="29" cy="31" r="15" fill="#e8a44f"/><circle cx="81" cy="31" r="15" fill="#e8a44f"/><rect x="22" y="29" width="66" height="57" rx="25" fill="#efb458"/><path d="m45 30 4 15m16-15-4 15M23 48l12 5m-12 14 12-3m52-16-12 5m12 14-12-3" stroke="#594234" stroke-width="5"/>',
 rhino:'<ellipse cx="55" cy="59" rx="37" ry="28" fill="#a9bdc0"/><path d="m26 37 3-23 15 18m37 4 4-20-17 16" fill="#91a8b0"/><path d="m46 56 9-27 9 27" fill="#f4e3c6"/>',
 ondel:'<path d="m20 42-7-13 17 1-4-17 17 10 10-18 12 18 19-10-3 19 17-2-9 15" fill="#dfa64d"/><rect x="24" y="33" width="62" height="56" rx="24" fill="#e99a88"/><path d="M23 85Q55 73 87 85V101H23" fill="#4a9c83"/>',
 gadang:'<path d="M12 43V88H98V43" fill="#c68050"/><path d="M5 22Q18 48 38 19Q55 40 73 18Q91 46 105 21L96 57H14Z" fill="#614b49"/><path d="M48 88V66H64V88M26 63V75M83 63V75" stroke="#f2cd6c" stroke-width="6"/>',
 candi:'<path d="M10 84H100V98H10ZM19 69H91V84H19ZM30 51H80V69H30ZM40 38H70V51H40ZM50 22H60V38H50Z" fill="#adb7ac"/><path d="M55 10V24" stroke="#6c8278" stroke-width="5"/>',
 angklung:'<path d="M20 23V91M90 23V91M15 90H98M18 38H93" stroke="#8d613e" stroke-width="7"/><path d="M35 17V75M55 26V83M75 12V69" stroke="#dab66c" stroke-width="11"/>',
 gunungan:'<path d="M55 8Q30 35 17 88Q55 106 93 88Q80 35 55 8Z" fill="#cfa348"/><path d="M55 30V89M32 67 55 44 79 67M30 83 55 62 81 83" fill="none" stroke="#695441" stroke-width="4"/>',
 monas:'<path d="M24 92H86V100H24ZM44 83 48 35H62L66 83Z" fill="#e9e1c8"/><path d="M55 7Q72 28 56 36Q39 32 55 7Z" fill="#e9b543"/><path d="M35 83H75V92H35Z" fill="#c9b999"/>',
 map:'<path d="m9 24 8-3 19 28-5 8-13-15Zm25 38 33 4-4 8-29-5Zm12-37 19-3 7 21-15 10-12-16Zm30 22 10-17 7 4-7 16 9 7-7 8-11-12M76 76l23 3" stroke="#458f80" stroke-width="4" fill="#88bba0"/>',
 sate:'<ellipse cx="55" cy="78" rx="46" ry="18" fill="#efe2c4"/><path d="m23 87 49-57M38 92l47-57" stroke="#ab8048" stroke-width="4"/><path d="m39 63 10-12m3-3 10-12m-9 35 10-12m3-3 10-12" stroke="#9c6443" stroke-width="14" stroke-linecap="round"/>',
 rendang:'<ellipse cx="55" cy="69" rx="46" ry="26" fill="#efdec1"/><ellipse cx="55" cy="65" rx="34" ry="20" fill="#82a269"/><path d="M29 52 48 40 63 51 84 49 87 72 65 83 46 75 29 79Z" fill="#83553d"/>',
 udeng:'<path d="M17 75 23 36 49 46 55 22 70 43 90 34 96 76Q55 96 17 75Z" fill="#e9d9af"/><path d="m25 65 30-12 32 11M55 53l15-10" fill="none" stroke="#b69761" stroke-width="4"/>',
 blangkon:'<path d="M17 77V53Q18 20 55 23Q91 20 93 53V77Q55 91 17 77Z" fill="#936b46"/><path d="m19 57 36 15 36-15M32 35l36 32M53 27l32 30" stroke="#e3c28c" stroke-width="5" fill="none"/>',
 ribbon:'<path d="m14 25 41 12 41-12-10 29 10 28-41-12-41 12 10-28Z" fill="#fff1e5"/><path d="m14 25 41 12 41-12-10 29H24Z" fill="#ca514c"/><rect x="45" y="34" width="21" height="39" rx="7" fill="#dc7970"/>',
 hands:'<path d="m9 45 23-17 26 15 24-15 20 18-26 35-20-8-21 8Z" fill="#dba37b"/><path d="m34 33 20 10-13 14q4 11 14 4l10-7 14 18" fill="#f0c7a4" stroke="#9c6c51" stroke-width="3"/>'};
 const labels:Record<string,string[]>={bhinneka:['Bhinneka!'],bangga:['Bangga','Indonesia'],nusa:['Satu Nusa'],vibes:['Nusantara','Vibes'],pancasila:['Pancasila']};
 let body=shapes[id];
 if(labels[id])body=`<path d="M10 22Q55 10 100 22L97 88Q55 100 13 88Z" fill="#f3d992"/>`+labels[id].map((t,i)=>`<text x="55" y="${labels[id].length===1?63:49+i*23}" text-anchor="middle" fill="#6e3935" font-family="Georgia,serif" font-style="italic" font-weight="bold" font-size="${t.length>9?16:19}">${t}</text>`).join('');
 else if(!['map','angklung','hands','ribbon','udeng','blangkon'].includes(id))body+=face;
 return `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="120" viewBox="-5 -5 120 120"><defs><filter id="cut" x="-30%" y="-30%" width="160%" height="160%"><feMorphology in="SourceAlpha" operator="dilate" radius="3.5" result="d"/><feFlood flood-color="white"/><feComposite in2="d" operator="in"/><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs><g filter="url(#cut)" stroke="white" stroke-width="1" stroke-linejoin="round">${body}</g></svg>`;
}

export const stickerURL = (id: string) =>
  customStickerMap[id] ??
  (id.startsWith('data:image/')
    ? id
    : 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(stickerSVG(id)));
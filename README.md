# BHINNEKA BOOTH

Photobooth interaktif bertema **Perbedaan di Nusantara** untuk Pendidikan Pancasila. React + Vite + TypeScript + Tailwind CSS, ikon Lucide, canvas lokal, gif.js, JSZip, qrcode.react. Bahasa antarmuka: Indonesia. Tidak membutuhkan API berbayar atau aset gambar eksternal.

## Jalankan

Prasyarat: Node.js 20.19+ atau Node.js 22.12+, npm, kamera, browser modern. Ekstrak proyek, buka terminal di direktori proyek, kemudian:

```bash
npm install && npm run dev
```

Buka URL localhost yang dicetak Vite, umumnya http://localhost:5173. Izinkan kamera. Jangan membuka index.html dengan file://. Tidak perlu menjalankan server berbagi untuk pengambilan foto, editor, atau unduhan lokal.

Build produksi:

```bash
npm run build
npm run preview
```

## Server QR opsional, berfungsi lintas perangkat

QR **tidak dibuat dari URL blob/data**. QR baru muncul setelah pengguna menekan **UNGGAH & BUAT QR** dan paket berhasil tersimpan di server. Hanya tautan sesi acak yang dimasukkan ke QR. Halaman /summary/:sessionId yang dilayani Express berisi unduhan ZIP hasil sesi tersebut, bukan state React lokal.

Pengembangan: di terminal kedua jalankan:

```bash
npm run share
```

Vite mem-proxy /api, /summary, /files ke localhost:8787. Tombol unggah sekarang bisa dipakai. Default same-origin tidak memerlukan CORS. Biarkan VITE_SHARE_API kosong. Variabel alternatif tersebut hanya disediakan untuk endpoint server sendiri yang telah dikonfigurasi CORS; contoh Express ini sengaja tidak membuka CORS wildcard.

Produksi:

```bash
npm run build
npm run share
```

Express melayani dist dan API pada port 8787. Tempatkan di belakang reverse proxy HTTPS dengan satu origin publik; URL QR akan mengikuti origin halaman. Pasang volume persisten pada server/storage jika memakai container. Paket dihapus otomatis setelah 24 jam; tautan menolak paket kedaluwarsa meskipun cleanup belum berjalan.

### Satu jaringan lokal

QR yang menunjuk localhost hanya bekerja di komputer pembuatnya. Untuk ponsel di jaringan sama, buka aplikasi menggunakan **alamat LAN komputer**, misalnya host/IP komputer sebenarnya, bukan localhost, dan izinkan port pada firewall. Gunakan HTTPS untuk origin LAN jika ingin mengoperasikan kamera dari perangkat itu. getUserMedia pada origin HTTP LAN biasanya ditolak. Halaman unduhan tidak memakai kamera; rute unduhan HTTP LAN dapat dibuka jika jaringan mengizinkan. Untuk pameran kelas paling sederhana, gunakan domain HTTPS yang dapat diakses kedua perangkat.

### Keamanan dan privasi server

- Unggahan opsional dan dimulai oleh tindakan eksplisit pengguna.
- Paket mencakup foto dan klip asli: peroleh persetujuan orang yang direkam.
- ID sesi 24 byte acak; akses bersifat bearer-link, **bukan akun privat**.
- Batas unggah 150 MB, 10 percobaan per IP per jam, TTL 24 jam.
- Batas rate masih in-memory dan cocok untuk demo/satu instance. Untuk publik tambahkan autentikasi, quota, rate limiting bersama, reverse-proxy limit, monitoring, serta kebijakan persetujuan/penghapusan. Jangan menganggap demo ini layanan produksi siap publik.
- Server tidak menjalankan atau mengekstrak ZIP; hanya menyimpan dan mengunduhnya. Validasi ekstensi bukan pemindaian malware.
- Tidak ada analytics, font CDN, kamera audio, atau unggah otomatis.
- Jika server tidak ada, mode offline tetap memungkinkan seluruh unduhan. Kegagalan unggah ditampilkan, tidak diganti QR palsu.

## Alur fitur

1. Landing Dark-Mode Studio, tujuh kartu cara kerja, aksen emas/terakota, contoh strip ilustratif (bukan foto pengguna).
2. Kamera 3×3 dengan tiga halaman efek, pilih efek untuk layar penuh. Pixelated Retro memakai canvas resolusi rendah sungguhan. Beberapa efek seperti Thermal Hijau adalah interpretasi visual, bukan pemetaan suhu.
3. Lima pose otomatis, countdown 3–2–1, flash putih, shutter sintetis Web Audio. Selama **2,5 detik terakhir** setiap countdown, stream kamera direkam ke videoBlobs/pose.video tanpa audio. Foto asli diambil pada ukuran videoWidth × videoHeight kamera, tanpa filter, dicerminkan sesuai preview.
4. Frame: 12 koleksi unik berbasis SVG, pencarian, kategori, swatch, layout default per koleksi. Pilihan warna adalah filter koleksi, bukan mengganti palet asli desain. Nama “Wayang & Aksara Jawa” dipertahankan sebagai nama koleksi; versi ini memakai gunungan dan **tidak mengarang tulisan aksara Jawa**. Pola budaya merupakan interpretasi edukatif, bukan klaim reproduksi motif adat autentik/tersertifikasi.
5. Tata letak: strip 1×4, 1×3, 2×2; klik slot aktif lalu thumbnail untuk memasukkan/menukar foto. Foto ke-5 tetap tersedia. Geser X/Y, zoom 1–2.5×, rotasi ±45°, flip H/V, reset, hapus.
6. Filter per slot dan terapkan semua. Beauty Soft/Sharpen merupakan pendekatan filter canvas/CSS, bukan beauty retouch AI atau sharpening konvolusi penuh.
7. 23 SVG stiker vektor buatan khusus: fauna, budaya, landmark, kuliner, aksesori, dan tipografi. Outline putih dan shadow. Klik untuk menambah, drag langsung di canvas, slider ukuran dan putar, hapus tertentu/semua. Font tipografi memakai serif italic lokal, bukan font hand-lettering eksternal.
8. Video Frame: klip asli diputar bersamaan per slot selama 2,5 detik dengan transformasi, filter video dan toggle stiker. Timelapse: lima klip berurutan, masing-masing 0,85 detik; pergantian cut cepat, bukan interpolasi AI.
9. Output tiga kolom pada desktop, bertumpuk pada mobile: photo, GIF, 1080×1920 InstaStory, raw ZIP/individual, video frame, timelapse, full ZIP, cetak dan ulang.

## Arsitektur

```text
src/
  App.tsx                    Alur aplikasi dan state sesi
  types.ts                   Pose, Slot, Studio, Frame, PlacedSticker
  components/
    LandingStep.tsx
    CameraGrid.tsx
    EditorWorkspace.tsx
    NusantaraFrames.tsx      Data 12 frame dan generator motif SVG
    NusantaraStickers.tsx    23 ilustrasi SVG kustom
    ExportSummary.tsx
  lib/
    render.ts                Renderer komposisi bersama + media helpers
    export.ts                PNG, story, GIF, video dan ZIP
  styles.css                 Responsive dark studio + Tailwind
server/
  index.mjs                  API unggah dan halaman unduhan QR
```

### Sumber tunggal rendering

Preview dan ekspor berbagi fungsi paint(). Foto full-res asli tetap dipakai dalam komposisi. PNG akhir dirender pada 2× ukuran logis: strip 4 slot 960×2960; strip 3 slot 960×2380; grid 1440×1760. Kualitas sumber tetap dibatasi resolusi webcam. InstaStory tepat 1080×1920. GIF dibatasi lebar 360 px, lima frame/pose, agar ukuran dan penggunaan memori wajar. Video canvas 24 fps pada ukuran logis; kualitas encoder bergantung browser/perangkat. GIF menggabungkan lima pose still, sedangkan video memakai gerakan klip asli.

### Tidak ada aset lintas origin

Seluruh motif dan stiker SVG dibangun lokal, foto dari kamera, klip dari Blob lokal. SVG tidak berisi gambar/font eksternal. Worker gif.js diimpor dengan Vite ?url sehingga dibundel same-origin. Ini menghindari dependency gambar lintas origin yang dapat men-taint canvas. Jika menambah gambar dari URL luar, tangani CORS di server gambar; jangan sekadar menghapus pemeriksaan browser.

### Kompatibilitas dan lifecycle

- HTTPS atau localhost untuk kamera; izin dibutuhkan.
- Codec dinegosiasikan melalui MediaRecorder.isTypeSupported: VP9, VP8, MP4, atau default browser. Ekstensi mengikuti MIME hasil sebenarnya; tidak ada transcode MP4 palsu.
- Jika perekaman kamera tidak tersedia, foto tetap dapat diambil. Editor menunjukkan fallback foto; hasil video tidak diklaim berhasil dan warning ditampilkan pada output.
- Tidak ada mikrofon. Format MP4 universal tidak dijanjikan.
- Canvas captureStream dan encoding video membutuhkan browser yang mendukung. Tetap di tab aktif saat ekspor; throttling tab background mempengaruhi ketepatan waktu/durasi dan frame rate.
- Stream kamera dihentikan ketika keluar layar capture; URL Blob dan RAF preview dicabut/dihentikan saat dibongkar.
- Data sesi berada di memori: refresh sebelum menyimpan akan menghilangkan sesi. Tidak ada persistensi IndexedDB dalam versi ini.
- Print membuka jendela baru dan dialog cetak. Izinkan pop-up bila diblokir.
- Tombol salin menggunakan Clipboard API; jika diblokir, tautan tetap tampil untuk salin manual.
- Belum ada undo/redo, upload foto alternatif, atau retake pose individual.

## Checklist uji manual

1. Buka localhost, uji izin kamera diterima/ditolak dan tombol coba ulang.
2. Pilih masing-masing efek; uji pagination, full screen effect, kembali grid.
3. Ambil lima pose sambil menggerakkan tangan; pastikan klip mengandung gerakan, bukan foto diam.
4. Periksa semua raw PNG bersih dari filter; pilihan efek muncul di editor.
5. Uji dua belas frame, search, dropdown, swatch dan tiga layout.
6. Tukar foto ke-5 ke slot aktif; uji setiap slider, flip, reset, hapus dan isi ulang.
7. Coba filter per slot dan apply all. Tambahkan banyak stiker, drag dengan mouse/touch, resize/rotate/hapus.
8. Putar video frame dan timelapse; uji video filter dan toggle stiker.
9. Unduh tiap format, cek dimensi dan isi ZIP. Putar video; pastikan MIME/ekstensi sesuai dan motion nyata.
10. Jalankan server berbagi; unggah, pindai dengan ponsel dari origin yang dapat dijangkau, unduh paket. Matikan server untuk memeriksa fallback offline.
11. Uji Chrome/Edge/Firefox/Safari yang ditargetkan, mobile, jendela sempit, keyboard, izin pop-up dan clipboard.
12. Uji klik kembali saat capture, sesi baru, dan kegagalan encoder. Durasi rekaman dapat sedikit bergeser karena scheduling/encoder browser.

## Status verifikasi

Proyek disediakan sebagai implementasi source lengkap. JSON konfigurasi dan kelengkapan file diperiksa saat pembuatan. Pemeriksaan `node --check server/index.mjs` berhasil. Instalasi dependency dicoba dalam mode offline, tetapi terhenti pada `ENOTCACHED` untuk `@types/gif.js`; registry jaringan tidak tersedia di lingkungan pembuat. Karena itu **TypeScript build, kamera, encoding dan uji lintas browser belum dapat diverifikasi**. Jalankan `npm install`, `npm run build` dan checklist di atas sebelum demo kelas.

## Rujukan teknis

- MDN MediaStream Recording API: https://developer.mozilla.org/en-US/docs/Web/API/MediaStream_Recording_API
- MDN MediaRecorder constructor / codec negotiation: https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder/MediaRecorder
- gif.js / workerScript: https://github.com/jnordberg/gif.js/

Ilustrasi dan kode ditulis khusus untuk proyek ini; evaluasi kesesuaian representasi budaya bersama pengajar bila dipakai di luar demo pendidikan.

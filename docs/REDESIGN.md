# HanyuFlow 0.6.0 Preview

**Mulai dari Dialog → Hari pertama di kelas.** Dengarkan dua orang berkenalan. Coba matikan pinyin dan arti. Setelah itu, pelajari 你呢 (nǐ ne, “kalau kamu?”), jawab pertanyaan, susun 很高兴认识你, lalu ambil peran pembicara B. Kamu bisa merekam jawaban di HP dan membandingkannya dengan contoh.

![Beranda, dialog dan latihan menulis pada tampilan 390 piksel](hanyuflow-preview.png)

## Hasil audit

| Bagian | Sebelum perubahan | Di versi 0.6.0 |
| --- | --- | --- |
| Kode Android | GitHub `b9ad521` masih 0.4.1. Arsip Android sudah 0.5.1 dengan perbaikan pemeriksaan bentuk nada. | Integrasi dari 0.5.1, kode versi 7 dan opsi paket preview terpisah. |
| Jalur belajar | 10 modul dasar dan 30 pelajaran kosakata. Materi sehari-hari masih draf di GitHub. | 10 modul dasar, 18 pelajaran sehari-hari dari arsip dan 30 pelajaran kosakata dengan judul serta tips baru. ID pelajaran tetap sama. |
| Percakapan | Latihan dialog pendek tersebar di berbagai pelajaran. | Tambahan 24 dialog interaktif berisi 120 giliran bicara, 24 penjelasan pola beserta contoh baru, 24 soal pemahaman dan 24 soal susun kalimat. |
| Suara Android | 200 klip di GitHub dan 371 klip di arsip 0.5.1. | 538 klip luring. Dialog baru memakai dua suara sintetis, dengan kecepatan normal dan lambat. |
| Latihan mandiri | Arsip menambahkan latihan goresan dan tanda nada. | Akses langsung ke latihan menyimak, bicara, ulasan, 12 Hanzi dan 10 latihan tanda nada. Kamus memuat 185 kata dan frasa. Pencarian `nihao` bisa menemukan 你好. |
| Web | Aplikasi akun dan pengelola materi terpisah. | Beranda, pelajaran, latihan, profil, pengaturan, autentikasi dan admin diperbarui. Ada 30 pelajaran dari data awal dan 24 dialog mandiri. |

## Pemakaian

- **Android 8 ke atas** bisa memakai `HanyuFlow-0.6.0-Preview.apk` tanpa akun atau koneksi internet. Pilih **Mulai langsung** atau atur target terlebih dahulu.
- **Progres preview** tersimpan di perangkat dengan identitas aplikasi `com.hanyuflow.android.preview`. Aplikasi lama bisa tetap terpasang. Progres dari aplikasi lama tidak diimpor. Simpan ekspor sebelum menghapus preview. APK uji ini memakai kunci debug sementara.
- **Dialog** terdiri dari enam topik yaitu kenalan, makan dan minum, keliling kota, belanja, membuat janji dan mengatasi masalah. Setiap percakapan bisa dilanjutkan dari langkah terakhir. Setelah dua soal selesai dan latihan ditutup, Android memberi 10 poin sekali per dialog. Rekaman bersifat opsional.
- **Web** memakai suara yang tersedia di browser. Dialog web untuk latihan mandiri tanpa XP. Materi yang sudah terbit di basis data lama tidak ditimpa secara otomatis. Progres Android dan akun web masih terpisah.

## Pemeriksaan versi ini

| Pemeriksaan | Hasil |
| --- | --- |
| Kode dan materi | TypeScript, ESLint, 50 tes unit dan 12 tes integrasi SQLite lulus. |
| Android | Build APK, lint, 26 tes Java, tanda tangan APK v2 dan perataan berkas lulus. Semua 538 klip sesuai dengan checksum dan berhasil didekode. |
| Penyimpanan | 32 pengujian tambahan di JVM dengan Robolectric lulus. Uji alur penyimpanan 24 dialog melalui penghubung Android menghasilkan total 240 poin. Pengulangan tidak menambah poin. |
| Tampilan Android | Paket antarmuka diuji di Chromium dengan penyimpanan Android melalui Robolectric. Pemeriksaan mencakup layar 320 dan 390 piksel, tema gelap, pencarian kamus serta satu dialog hingga selesai. Gambar di atas diambil dari tampilan itu. Audio dan mikrofon disimulasikan untuk pengujian antarmuka. |
| Web | Build produksi Next.js dan lima skenario Playwright lulus pada server pengembangan dan mode produksi standalone, termasuk membuka ulang kosakata luring, akses mikrofon ditolak, pembatasan akses, publikasi materi, menulis dan ekspor. |

## Prioritas lanjutan

1. **Uji di perangkat fisik.** Cek pemutaran berurutan, pergantian kecepatan, izin mikrofon, rekaman ulang, keluaran speaker dan sentuhan saat menulis. Uji pemasangan versi pembaruan dengan kunci asli dan salinan data uji sebelum distribusi.
2. **Tinjauan pengajar.** Tinjau kealamian dialog, nada pada ucapan bersambung dan terjemahan. Cakupan saat ini untuk pemula. Pemetaan HSK resmi dan jalur menengah hingga mahir belum tersedia.
3. **Umpan balik lisan.** Pengguna bisa membandingkan rekaman sendiri. Penilaian pelafalan otomatis dan percakapan bebas dengan tutor AI belum tersedia. Umpan balik tulisan membandingkan geometri goresan.
4. **Sinkronisasi dan distribusi.** Impor progres, sinkronisasi akun lintas perangkat, rilis Play Store dan penerapan web publik belum dilakukan.

Lihat [petunjuk build Android](ANDROID.md), [asal audio](OFFLINE_AUDIO.md), [sumber dialog](../android/web/stories.ts) dan [tips kosakata](../src/lib/word-coaching.ts).

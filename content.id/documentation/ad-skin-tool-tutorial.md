---
title: "AD Skin Tool: Dokumentasi & Tutorial"
translationKey: "ad-skin-tool-tutorial"
summary: "Panduan untuk workflow AD Skin Tool di Autodesk Maya."
description: "Panduan load mesh, pengelolaan influence, bind, flood, smooth, visualisasi skin weights, mirror, dan transfer dengan AD Skin Tool."
date: 2026-09-11T10:00:00+10:00
lastmod: 2026-12-13T22:01:11+11:00
tags: ["maya", "ad-skin-tool", "dokumentasi", "tutorial"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
---

Panduan ini menjelaskan fungsi setiap kontrol AD Skin Tool dan pengaruhnya pada scene Maya, mulai dari setup skinCluster hingga mirror dan transfer skin weights.

Untuk harga, kompatibilitas, dan ketersediaan rilis, bisa dilihat di [halaman produk AD Skin Tool](/id/3dtools/ad-skin-tool/).

## Instalasi dan membuka tool

Download paket yang sesuai dengan versi Maya, sistem operasi, dan arsitektur prosesor yang akan digunakan. Ikuti petunjuk instalasi di dalam ZIP, karena setiap paket dibuat untuk kombinasi versi Maya dan platform tertentu.

Untuk ZIP v1.0.0, buka tab Python di **Script Editor** Maya, lalu jalankan perintah pada langkah 5 di `README.txt`. Jika paket berisi folder `ad_skin_tool`, gunakan:

```python
from ad_skin_tool import launch
launch.show()
```

AD Skin Tool menggunakan Maya workspace control sehingga artist dapat menempatkannya di dalam interface Maya atau sebagai floating window. **Tool Help** menyediakan referensi singkat dan environment diagnostics, sedangkan **License** membuka pengaturan trial, aktivasi lisensi, dan perangkat. Alur lisensi selengkapnya ada di [Panduan Lisensi AD Skin Tool](/id/documentation/ad-skin-tool-license/).

## Workflow utama

1. Pilih polygon mesh atau salah satu component-nya, lalu klik **Load Mesh**.
2. Tambahkan atau pilih joint yang diperlukan di bagian **Joints / Influences**.
3. Atur **Blend** dan **Iterations** untuk operasi yang akan dijalankan.
4. Jalankan **Bind Skin**, **Add Influence**, **Flood**, atau **Smooth** pada mesh yang aktif.
5. Gunakan panel **Mirror** atau **Transfer** untuk workflow mirror dan transfer skin weights.
6. Periksa status setelah setiap operasi. Detail diagnostics juga tersedia di Maya Script Editor.

> Setiap operasi memiliki scope yang berbeda berdasarkan selection di Maya. Perhatikan apakah operasi tersebut membutuhkan mesh, component, joint, atau dapat dijalankan tanpa selection.

## Mesh / Skin Context

### Load Mesh

Pilih polygon mesh atau salah satu vertex, edge, maupun face-nya, lalu klik **Load Mesh**. Mesh yang sudah di-load akan tetap menjadi mesh aktif di AD Skin Tool meskipun selection di Maya berubah. Untuk pindah ke mesh lain, pilih mesh baru lalu klik **Load Mesh** lagi.

Panel ini menampilkan:

- **Skin Cluster:** skinCluster pada mesh aktif, atau `<no skinCluster>` jika mesh belum memiliki skinCluster.
- **Loaded Mesh:** nama transform yang digunakan oleh Bind, Add Influence, Flood, Smooth, dan Skin Weight Visual.
- **Listed Joints:** jumlah bind dan pending joint yang sedang ditampilkan dalam influence list.

Saat mesh yang sudah memiliki skinCluster di-load, daftar joint otomatis menampilkan influence yang ada. Jika mesh belum memiliki skinCluster, influence list akan kosong dan artist dapat menambahkan joint yang diperlukan sebelum melakukan bind.

{{< collapse title="Load Mesh demonstration" collapse="true">}}
![Load Mesh demonstration](/images/documentation/ad-skin-tool/01-load-mesh.gif)
{{< /collapse >}}

## Joints / Influences

### Bind dan pending joint

Daftar ini dapat berisi dua jenis joint:

- **Bind influence** sudah menjadi bagian dari skinCluster pada mesh aktif dan ditampilkan dengan warna hijau.
- **Pending joint** merupakan joint yang sudah ditambahkan ke dalam influence list, tetapi belum terdaftar sebagai influence pada skinCluster. Joint ini ditampilkan dengan warna putih.

Pilih satu atau beberapa joint di Maya, lalu klik **Add Joints To The List**. Pada mesh tanpa skinCluster, joint tersebut akan digunakan oleh **Bind Skin**. Pada mesh yang sudah di-skin, joint baru tetap berstatus pending sampai dipilih di daftar dan diproses menggunakan **Add Influence**.

Untuk mencari joint dalam influence list yang panjang, pilih joint tersebut di Maya lalu klik **Select Joints In The List**. Baris yang sesuai akan disorot.

### Sort, Search, dan Pin

- **A to Z** dan **Z to A** untuk mengurutkan nama joint yang ditampilkan.
- **Pending Joints** menempatkan pending joint di bagian atas daftar. Opsi ini hanya tersedia jika ada pending joint.
- **Search** digunakan untuk mencari joint berdasarkan nama tanpa mengubah influence pada skinCluster.
- **Pin** hanya menampilkan baris joint yang dipilih. Pilih baris joint, lalu klik ikon pin. Nonaktifkan Pin untuk kembali menampilkan daftar joint sesuai filter Search yang sedang digunakan.
- **Reset** mengosongkan mesh aktif, daftar joint, Search, Pin, dan pengaturan smoothing di dalam tool.

### Lock dan menu klik kanan

Klik ikon lock di samping joint untuk mengunci atau membukanya. Pada bind influence, status lock mengikuti skinCluster. Untuk pending joint, statusnya disimpan sementara di AD Skin Tool.

Klik kanan pada daftar joint untuk membuka perintah tambahan:

- Lock atau unlock baris yang dipilih maupun baris di luar selection (*inverse selection*).
- Memilih seluruh pending joint.
- Menghapus pending joint yang dipilih, yang tidak dipilih, atau semuanya. Perintah ini tidak menghapus bind influence.
- Memilih seluruh vertex yang memiliki weight lebih besar dari nol pada bind influence yang dipilih.
- Memilih satu atau seluruh listed joint di Maya scene.
- Menetapkan joint yang dipilih sebagai **Global Owner** atau menonaktifkan Global Owner yang sedang digunakan.

**Global Owner** dapat digunakan untuk menentukan joint yang akan menjadi owner dari detached secondary region setelah proses local assignment pada Bind, Add Influence, atau Flood. Penggunaan Global Owner tidak diperlukan jika hasil assignment otomatis sudah sesuai dengan kebutuhan artist. Global Owner yang aktif ditandai warna kuning dan hanya berlaku pada mesh yang sedang di-load.

{{< collapse title="Joint List demonstration" collapse="true">}}
![Joint List demonstration](/images/documentation/ad-skin-tool/02-joint-list.gif)
{{< /collapse >}}

## Blend dan Iterations

Pengaturan Blend dan Iterations digunakan pada operasi **Bind Skin**, **Add Influence**, **Flood**, dan **Smooth**:

- **Blend** memiliki rentang `0.000` hingga `1.000` dan menentukan seberapa besar pengaruh weight dari vertex di sekitarnya dalam proses smoothing. Nilai rendah lebih mempertahankan blocking, sedangkan nilai tinggi menghasilkan smoothing yang lebih kuat.
- **Iterations** memiliki rentang `0` sampai `10` dan menentukan berapa kali smoothing dijalankan. Semakin tinggi nilai Iterations, semakin luas area yang dapat dipengaruhi oleh proses smoothing.

Pada Bind Skin, Add Influence, dan Flood, **Iterations 0** mempertahankan hasil hard blocking. **Smooth** membutuhkan Iterations `1` atau lebih. Nilai default adalah Blend `0.250` dan Iterations `0`.

## Bind Skin

**Bind Skin** digunakan untuk membuat skinCluster pada mesh yang belum memiliki skin weights.

1. Load polygon mesh yang belum di skin.
2. Tambahkan setidaknya dua joint ke dalam list.
3. Jika diperlukan, tetapkan Global Owner.
4. Tentukan Blend dan Iterations. Gunakan Iterations `0` untuk hard initial blocking atau nilai positif untuk menyertakan smoothing.
5. Klik **Bind Skin** dan tunggu sampai operasi selesai.

Bind Skin menggunakan **seluruh joint dalam daftar**, bukan hanya baris yang disorot. AD Skin Tool menentukan region dari setiap joint pada permukaan mesh, membuat skinCluster, kemudian menerapkan hasil perhitungan skin weights. Influence list akan diperbarui setelah proses bind selesai.

{{< collapse title="Bind Skin demonstration" collapse="true">}}
![Bind Skin demonstration](/images/documentation/ad-skin-tool/03-bind-skin.gif)
{{< /collapse >}}

## Add Influence

**Add Influence** digunakan untuk menambahkan joint baru ke skinCluster yang sudah ada sekaligus menghitung distribusi weight pada region joint tersebut.

1. Pilih joint baru di Maya dan klik **Add Joints To The List**.
2. Di influence list, pilih pending joint yang ingin ditambahkan.
3. Pastikan pending joint yang dipilih tidak dalam kondisi locked.
4. Atur Blend dan Iterations.
5. Klik **Add Influence**.

Hanya pending joint yang dipilih yang ditambahkan. Influence lama tetap berada dalam skinCluster, sementara region untuk joint baru diperbarui. Setelah selesai, joint tersebut menjadi bind influence dan tetap terpilih di daftar.

{{< collapse title="Add Influence demonstration" collapse="true">}}
![Add Influence demonstration](/images/documentation/ad-skin-tool/04-add-influence.gif)
{{< /collapse >}}

## Flood

**Flood** menghitung ulang region weight untuk **bind influence** yang dipilih.

1. Pilih satu atau beberapa joint yang sudah memiliki influence di UI list.
2. Di Maya scene, pilih vertex, edge, atau face pada loaded mesh untuk component operation. Untuk memproses seluruh mesh, cukup pilih mesh object.
3. Atur Blend dan Iterations.
4. Klik **Flood**.

Jika component dipilih, Flood hanya memproses area selection tersebut. Flood juga dapat digunakan bersama Maya Soft Selection dengan memperhitungkan falloff pada area yang dipilih. Jika object mesh aktif yang dipilih, tool akan meminta konfirmasi sebelum memproses seluruh mesh.

Dengan Iterations `0`, Flood menghasilkan hard blocking pada region yang diproses. Iterations di atas `0` menambahkan smoothing sesuai nilai Blend. Pending joint tetap diabaikan meskipun ikut dipilih bersama bind influence, jadi gunakan Add Influence untuk menambahkannya. Joint yang dipilih untuk operasi Flood harus dalam kondisi unlocked. Weight pada locked influences lainnya tidak akan berubah selama operasi berlangsung.

{{< collapse title="Flood demonstration" collapse="true">}}
![Flood demonstration](/images/documentation/ad-skin-tool/05-flood.gif)
{{< /collapse >}}

## Smooth

Smooth meratakan distribusi skin weights pada komponen yang dipilih atau seluruh mesh yang sedang di-load.

1. Di Maya, pilih vertex, edge, atau face pada loaded mesh. Untuk melakukan smooth pada seluruh mesh, pilih loaded mesh object.
2. Atur Blend dan set Iterations ke `1` atau lebih.
3. Klik **Smooth**.

Smooth tidak memerlukan joint yang dipilih di daftar. Pada component mode, hasilnya mengikuti falloff Maya Soft Selection. Pada object mode, tool meminta konfirmasi sebelum memproses seluruh mesh. Weight pada locked influences tidak akan berubah. Vertex yang tidak memiliki weight yang dapat diedit akan dilewati.

{{< collapse title="Smooth demonstration" collapse="true">}}
![Smooth demonstration](/images/documentation/ad-skin-tool/06-smooth.gif)
{{< /collapse >}}

## Skin Weight Visual

Skin Weight Visual menampilkan weight dari satu bind influence langsung pada mesh aktif tanpa mengubah data skin weights yang tersimpan.

1. Load mesh yang sudah memiliki skinCluster.
2. Pilih satu bind influence yang ingin divisualisasikan pada influence list.
3. Pilih display mode:
   - **Spectrum:** hitam, biru, hijau, kuning, oranye, merah, dan putih.
   - **Heat:** hitam, merah, oranye, kuning, dan putih.
   - **Grayscale:** gradasi warna hitam, abu-abu, hingga putih.
4. Pilih **Off** untuk mengembalikan normal mesh shading.

Saat **Live Joint Selection** dalam posisi **On**, memilih bind joint di Maya juga akan menyorot joint tersebut di daftar dan memperbarui visualisasi weight-nya. Gunakan **Off** untuk mempertahankan influence yang ditampilkan meskipun selection di Maya berubah.

Visualisasi diperbarui setelah operasi weight yang relevan, Undo, dan Redo. Visualisasi ini hanya bersifat sementara di viewport Maya dan tidak mengubah data skin weights pada skinCluster.

{{< collapse title="Skin Weight Visual demonstration" collapse="true">}}
![Skin Weight Visual demonstration](/images/documentation/ad-skin-tool/07-skin-weight-visual.gif)
{{< /collapse >}}

## Mirror Skin Weights Posed Mesh

Mirror menggunakan vertex pairing yang disimpan pada mesh sehingga proses mirror skin weights dapat dilakukan ketika karakter berada dalam pose tertentu, tanpa harus mengembalikannya ke bind pose. Jika bind reference geometry tersedia, pairing dibuat dari geometry tersebut.

### Register mirror pairing

1. Pilih mesh yang akan di mirror, kemudian klik **Load Mirror Mesh**. Context ini terpisah dari context utama Load Mesh.
2. Pilih symmetry plane:
   - **YZ** melakukan mirror melintasi X.
   - **XZ** melakukan mirror melintasi Y.
   - **XY** melakukan mirror melintasi Z.
3. Pilih **Direction** source-to-target pada axis tersebut.
4. Atur koordinat centre plane. Nilainya bisa dimasukkan langsung, atau dihitung dari selection dengan memilih centre component maupun mesh transform lalu klik **Register Selected**.
5. Atur **Tolerance**. Mulai dari nilai default `0.001`, lalu naikkan secukupnya untuk menemukan symmetrical counterpart yang valid.
6. Masukkan literal joint name marker untuk **Left** dan **Right**, misalnya `L` / `R`, `L_` / `R_`, atau `_l` / `_r`. Marker dapat berupa prefix, suffix, atau infix, tetapi keduanya harus berbeda.
7. Klik **Preview Pairing**.

Hasil Preview menampilkan jumlah vertex pair yang valid, centre vertex, vertex yang tidak memiliki pasangan, vertex dengan pairing yang ambigu, serta maximum pairing error. Vertex yang bermasalah dipilih di Maya untuk diperiksa. Preview tidak menimpa pairing yang sudah tersimpan.

Jika hasil Preview valid, klik **Register Pairing**. Pasangan vertex disimpan pada mesh dan dapat digunakan kembali. Jika pairing sudah ada, tombol berubah menjadi **Replace Pairing...** dan meminta konfirmasi. Jika topology mesh berubah, vertex pairing yang sudah tersimpan tidak dapat digunakan kembali. Artist perlu menjalankan Preview Pairing dan menyimpan pairing yang baru melalui Replace Pairing.

### Terapkan mirrored weights

1. Load mirror mesh yang memiliki registered pairing valid dan skinCluster.
2. Atur Direction dan pastikan Left/Right marker benar.
3. Untuk mode seluruh mesh, jangan memilih mesh component atau pilih seluruh registered region.
4. Untuk mode component selection, pilih donor component hanya dari satu sisi. Registered counterpart akan menjadi target.
5. Klik **Mirror Skin Weights**.

Direction menentukan arah mirror, yaitu sisi yang digunakan sebagai source dan sisi yang menerima hasil mirror skin weights. Joint influence dipasangkan menggunakan literal Left/Right marker. Weight pada locked influences di sisi target tidak akan berubah. Jangan memilih kedua sisi dari mirror region yang sama dalam component mode.

Tombol **Reset** pada Mirror mengosongkan mesh aktif di panel Mirror dan pengaturannya saat ini. Pairing yang tersimpan pada mesh tidak ikut terhapus.

{{< collapse title="Mirror demonstration" collapse="true">}}
![Mirror demonstration](/images/documentation/ad-skin-tool/08-mirror-optimized.gif)
{{< /collapse >}}

## Transfer Skin Weights

Transfer memproyeksikan skin weights dari satu atau beberapa skinned source mesh ke target mesh. Source mesh digunakan sebagai referensi influence dan skin weights yang akan diterapkan pada target mesh.

### Register source dan target

1. Pilih satu atau beberapa skinned source mesh, lalu klik **Add Selected** pada **Sources**. Component juga bisa dipilih, tetapi seluruh source mesh tetap didaftarkan sebagai donor.
2. Pilih satu atau beberapa target mesh atau component-nya, lalu klik **Add Selected** pada **Targets**. Mesh target langsung didaftarkan, sedangkan component scope diperiksa saat Preview Transfer dijalankan.
3. Gunakan **Remove Selected** atau **Clear** untuk mengubah masing-masing list. Satu mesh tidak dapat diregistrasikan sebagai source sekaligus target.

Menu klik kanan pada masing-masing list dapat digunakan untuk memilih object yang disorot atau seluruh object yang sudah terdaftar di list tersebut pada Maya scene.

### Memahami target scope

Daftar Target menentukan mesh yang ikut dalam transfer. Saat Preview dijalankan, component selection di Maya hanya mengubah scope untuk target terdaftar yang sesuai:

| Kondisi target saat Preview | Scope yang digunakan |
|---|---|
| Tidak ada component yang dipilih pada registered target | Seluruh target mesh diproses |
| Component dipilih pada registered skinned target | Hanya selected target vertex yang diproses |
| Component dipilih pada unskinned target | Component target dilewati dan harus di-bind terlebih dahulu |
| Unskinned target digunakan sebagai whole object | Target skinCluster baru dapat dibuat saat Apply |

Artist dapat melakukan transfer pada component selection dan seluruh mesh secara bersamaan dalam satu operasi. Misalnya, satu target memproses selected vertex, sedangkan target lain memproses seluruh mesh. Component pada mesh yang tidak terdaftar tidak akan ditambahkan ke transfer.

### Preview dan Apply

1. Atur target component selection yang diinginkan, atau biarkan registered target tanpa component untuk object mode.
2. Klik **Preview Transfer**.
3. Periksa status summary yang mencakup registered, active, dan skipped target, requested dan writable vertex, locked atau empty row, serta maximum source distance.
4. Jika Preview valid, klik **Transfer Skin Weights**.

Preview menghitung dan menyimpan correspondence berdasarkan titik terdekat pada source surface. Hasil perhitungan ini kemudian digunakan ketika proses transfer dijalankan. Tahap ini tidak mengubah weight. Jika daftar Source/Target, component scope, skinCluster, atau influence order berubah setelah Preview, jalankan Preview kembali.

Saat Apply:

- SkinCluster baru akan dibuat pada target mesh yang belum memiliki skinCluster jika transfer dilakukan pada seluruh mesh.
- Source influence yang belum ada pada existing target akan ditampilkan sebelum ditambahkan.
- Locked target influence akan ditampilkan dan dilewati sehingga nilainya tidak berubah.
- Jika salah satu kondisi tersebut ada, tool menampilkan **Cancel** dan **Proceed**. Cancel mempertahankan Preview dan tidak melakukan perubahan.
- Transfer dan adaptive boundary smoothing dijalankan sebagai satu operasi. Jika terjadi kegagalan ketika memproses beberapa target, perubahan yang sudah dilakukan akan dikembalikan ke kondisi sebelum transfer.

Tombol **Reset** pada Transfer membersihkan registered Source dan Target list serta Preview saat ini. Reset tidak membatalkan transfer yang sudah diterapkan, sehingga pembatalan perlu dilakukan melalui Maya Undo.

{{< collapse title="Transfer demonstration" collapse="true">}}
![Transfer demonstration](/images/documentation/ad-skin-tool/09-transfer-optimized.gif)
{{< /collapse >}}

## Status, Undo, dan diagnostics

Setiap operasi menampilkan ringkasan hasil di bawah panelnya dan laporan detail di Maya Script Editor. Periksa keduanya jika Preview hanya berhasil sebagian atau vertex dilewati karena influence terkunci, donor weight tidak bisa ditulis, geometry tidak cocok, atau component scope tidak valid.

Operasi Bind, Add Influence, Flood, Smooth, Mirror, dan Transfer yang sudah diterapkan mengikuti Maya Undo workflow. Jika hasil tidak sesuai dengan yang diinginkan, gunakan Maya Undo sebelum melanjutkan pengeditan yang lain.

Jika mengalami kendala dalam penggunaan AD Skin Tool, silakan hubungi saya melalui [hello@adiendendra.com](mailto:hello@adiendendra.com). Artist dapat menggunakan **Copy Diagnostics** pada jendela **Tool Help** untuk menyalin informasi mengenai versi Maya, Maya API, Python, Qt, NumPy, sistem operasi, dan arsitektur prosesor yang digunakan.

Informasi tersebut akan membantu saya dalam mengidentifikasi masalah kompatibilitas dan runtime environment. Sertakan juga penjelasan singkat mengenai operasi yang sedang dilakukan ketika masalah terjadi. Asset produksi yang bersifat rahasia dan license key tidak perlu dikirimkan.

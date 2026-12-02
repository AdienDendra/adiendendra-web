---
title: "Arsitektur Lisensi AD Skin Tool "
translationKey: "ad-skin-tool-license-architecture"
summary: "Overview arsitektur serverless untuk sistem lisensi AD Skin Tool, dari pengalaman customer hingga integrasi Freemius dan AWS."
description: "Arsitektur lisensi AD Skin Tool di Autodesk Maya, mencakup trial, full license, akses offline, Freemius, AWS dan pemisahan environment Development dan Production."
date: 2026-10-07T20:05:00+11:00
lastmod: 2026-12-03T00:33:35+11:00
tags: ["maya", "ad-skin-tool", "lisensi", "arsitektur"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
---

<style>
.post-content h2 { font-size: calc(32px + 1pt); }
.post-content h3 { font-size: calc(24px + 1pt); }
.post-content h4 { font-size: calc(16px + 1pt); }
.post-content details.architecture-diagram {
  margin: 20px 0;
  border: 1px solid var(--border);
  padding: 12px;
  border-radius: 8px;
}
.post-content details.architecture-diagram > summary {
  cursor: pointer;
  font-size: 0.85rem;
  color: var(--primary);
  font-weight: normal;
  line-height: 1.5;
}
.post-content details.architecture-diagram > summary em { font-weight: normal; }
.post-content .architecture-svg-wrap {
  overflow-x: auto;
  margin: 16px 0 2px;
}
.post-content .architecture-svg {
  display: block;
  width: 100%;
  max-width: 800px;
  min-width: 560px;
  height: auto;
  margin: 0 auto;
  color: var(--primary);
  --skinarch-blue: #326cb4;
  --skinarch-green: #19735f;
  --skinarch-orange: #a86616;
  --skinarch-red: #b14545;
  --skinarch-purple: #8061b2;
  --skinarch-pink: #a34482;
}
[data-theme="dark"] .post-content .architecture-svg,
.dark .post-content .architecture-svg {
  --skinarch-blue: #75a9ed;
  --skinarch-green: #55b69d;
  --skinarch-orange: #e9a448;
  --skinarch-red: #ed8989;
  --skinarch-purple: #b9a0ec;
  --skinarch-pink: #e29bc8;
}
.post-content .architecture-svg .skinarch-neutral { --skinarch-accent: var(--secondary); }
.post-content .architecture-svg .skinarch-blue { --skinarch-accent: var(--skinarch-blue); }
.post-content .architecture-svg .skinarch-green { --skinarch-accent: var(--skinarch-green); }
.post-content .architecture-svg .skinarch-orange { --skinarch-accent: var(--skinarch-orange); }
.post-content .architecture-svg .skinarch-red { --skinarch-accent: var(--skinarch-red); }
.post-content .architecture-svg .skinarch-purple { --skinarch-accent: var(--skinarch-purple); }
.post-content .architecture-svg .skinarch-pink { --skinarch-accent: var(--skinarch-pink); }
.post-content .architecture-svg text {
  fill: currentColor;
  font-family: inherit;
  font-size: 16px;
}
.post-content .architecture-svg .skinarch-small { font-size: 13px; }
.post-content .architecture-svg .skinarch-bold { font-weight: 650; }
.post-content .architecture-svg .skinarch-title {
  font-size: 17px;
  font-weight: 700;
  fill: var(--skinarch-accent, currentColor);
}
.post-content .architecture-svg g .skinarch-bold { fill: var(--skinarch-accent, currentColor); }
.post-content .architecture-svg .skinarch-node,
.post-content .architecture-svg .skinarch-group {
  fill: var(--skinarch-accent, currentColor);
  fill-opacity: .055;
  stroke: var(--skinarch-accent, currentColor);
  stroke-width: 1.3;
  stroke-opacity: .75;
}
.post-content .architecture-svg .skinarch-group { fill-opacity: .035; stroke-width: 1.5; }
.post-content .architecture-svg .skinarch-solid { fill: var(--skinarch-accent); fill-opacity: .92; }
.post-content .architecture-svg .skinarch-on-solid { fill: #fff; font-size: 15px; font-weight: 650; }
[data-theme="dark"] .post-content .architecture-svg .skinarch-on-solid,
.dark .post-content .architecture-svg .skinarch-on-solid { fill: #17211e; }
.post-content .architecture-svg .skinarch-edge {
  stroke: var(--skinarch-accent, currentColor);
  stroke-width: 1.6;
  stroke-linejoin: round;
  stroke-linecap: round;
  fill: none;
}
.post-content .architecture-svg .skinarch-dash { stroke-dasharray: 6 5; }
.post-content .architecture-svg .skinarch-tip { fill: var(--skinarch-accent, currentColor); stroke: none; }
</style>

## Overview

### Product Context

Sebelum membahas cloud architecture yang saya bangun untuk AD Skin Tool, ada baiknya memahami terlebih dahulu bagaimana tool ini bekerja dan permasalahan yang ingin diselesaikan.

AD Skin Tool adalah tool untuk mengelola skin weight pada karakter 3D di Autodesk Maya.

Bayangkan sebuah karakter manusia yang memiliki tulang dan kulit. Ketika lengan ditekuk, kulit di sekitar siku akan mengikuti pergerakan tulang dengan tingkat pengaruh yang berbeda-beda. Konsep serupa juga berlaku pada karakter 3D, di mana setiap titik pada geometri (vertex) memiliki nilai yang menentukan seberapa besar pengaruh suatu joint terhadap pergerakannya. Nilai inilah yang disebut skin weight.

AD Skin Tool dikembangkan untuk mempermudah proses pengelolaan skin weight, mulai dari binding, editing, smoothing, mirroring hingga transferring skin weight antar objek.

Target pengguna tool ini adalah Rigging Artist, Creature TD, CG Supervisor, serta profesional dan pelajar yang terlibat dalam character development.

Sebagai produk komersial, AD Skin Tool tidak hanya membutuhkan algoritma skin weighting yang dapat bekerja dengan baik, tetapi juga sistem pembelian dan licensing yang mudah digunakan oleh customer.

Seluruh proses skin weighting berjalan secara lokal di Autodesk Maya. Cloud backend tidak terlibat dalam perhitungan deformasi karakter, melainkan bertanggung jawab terhadap pengelolaan trial, pencatatan pembelian, aktivasi, validasi dan deaktivasi lisensi.

Pemisahan tanggung jawab ini menjadi dasar dalam menentukan cloud architecture yang sesuai dengan kebutuhan AD Skin Tool.

<details class="architecture-diagram" open>
<summary><strong>Application Responsibility</strong> - <em>Separation of Concerns antara local application dan cloud backend.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/application-responsibility.svg" >}}
</details>

### User Experience & Licensing Policy

Dari perspektif customer, saya menyediakan dua pilihan untuk menggunakan AD Skin Tool, yaitu Free Trial dan Full License.

#### Free Trial

Customer dapat mencoba seluruh fitur AD Skin Tool selama 48 jam tanpa harus membeli lisensi terlebih dahulu. Periode trial tidak dimulai secara otomatis ketika tool dibuka, melainkan ketika customer menekan tombol Start 48-Hour Trial.

Saya ingin memberikan keleluasaan kepada calon customer untuk menentukan sendiri kapan waktu yang tepat untuk mencoba tool ini.

Setelah periode trial berakhir, fitur utama AD Skin Tool akan terkunci dan customer dapat melanjutkan penggunaan dengan membeli lisensi.

#### Full License

AD Skin Tool menggunakan sistem pembelian satu kali tanpa subscription. Calon customer dapat membeli lisensi melalui tombol Buy License yang kemudian akan membuka halaman checkout Freemius di browser.

Setelah pembayaran berhasil, customer mendapatkan license key yang kemudian digunakan untuk melakukan aktivasi melalui License Window di Autodesk Maya. Lisensi tersebut akan dikirimkan via email yang dimasukkan customer ketika checkout.

Satu lisensi dapat digunakan maksimal untuk dua perangkat aktif. Jika customer ingin berpindah ke komputer lain, lisensi pada perangkat sebelumnya dapat dinonaktifkan melalui fungsi Deactivate License.

<details class="architecture-diagram" open>
<summary><strong>AD Skin Tool Licensing Journey</strong> - <em>Alur penggunaan AD Skin Tool dari perspektif customer.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/licensing-journey.svg" >}}
</details>

#### Online & Offline Access

Sebagai seorang Creature TD, saya memahami bahwa koneksi internet tidak selalu tersedia ketika user sedang bekerja. Saya juga tidak ingin penggunaan fitur AD Skin Tool seperti smoothing atau mirroring skin weight terganggu hanya karena licensing server mengalami gangguan.

Oleh karena itu, AD Skin Tool tidak membutuhkan koneksi internet setiap kali sebuah fitur digunakan. Setelah aktivasi berhasil, informasi lisensi yang telah diverifikasi disimpan secara lokal pada komputer customer.

Pengecekan lisensi secara online dilakukan saat tool digunakan ketika periode validasi 7 hari telah tercapai. Jika koneksi internet atau licensing server tidak tersedia, customer masih dapat menggunakan tool selama lisensi lokal tetap valid, hingga maksimal 30 hari sejak validasi terakhir yang berhasil.

Setelah batas tersebut tercapai, maka koneksi internet diperlukan untuk melakukan validasi kembali.

Pendekatan ini bertujuan menjaga keseimbangan antara kenyamanan customer dalam menggunakan tool dan kebutuhan saya untuk mengelola hak dalam penggunaan lisensi secara aman.

<details class="architecture-diagram" open>
<summary><strong>License Validation Lifecycle</strong> - <em>Siklus validasi lisensi dan toleransi terhadap gangguan koneksi.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/validation-lifecycle.svg" >}}
</details>

Untuk detail penggunaan dari perspektif customer, dokumentasi licensing tersedia di:

[Panduan Lisensi AD Skin Tool](/id/documentation/ad-skin-tool-license/)

### Freemius & AWS Responsibility

Untuk mendukung operasional AD Skin Tool sebagai produk komersial, saya membagi tanggung jawab backend ke dalam dua platform, yaitu Freemius untuk pengelolaan penjualan dan Amazon Web Services (AWS) untuk pengelolaan lisensi.

#### Freemius

Freemius berperan sebagai Merchant of Record (MoR), yaitu pihak yang bertanggung jawab terhadap transaksi penjualan produk kepada customer.

Bayangkan AD Skin Tool dibeli oleh customer dari Australia, Indonesia, Jepang atau negara-negara di Eropa. Masing-masing negara memiliki mata uang, metode pembayaran dan ketentuan pajak penjualan yang berbeda.

Saya tidak ingin membangun dan mengelola payment system sendiri hanya untuk menangani kebutuhan tersebut.

Saya memilih Freemius karena platform ini mendukung beberapa kebutuhan utama AD Skin Tool:

- International payment processing.
- Pengelolaan pajak penjualan.
- Pembelian lisensi satu kali tanpa subscription.
- Penerbitan dan pengiriman license key kepada customer.
- Coupon dan discount untuk kebutuhan promosi.
- Sandbox environment untuk pengujian.
- Integrasi dengan external backend melalui API dan webhook.

Ketika pembayaran berhasil, Freemius menerbitkan license key kepada customer sekaligus mengirimkan informasi pembelian kepada AWS melalui webhook, yaitu mekanisme pemberitahuan otomatis antar sistem ketika suatu peristiwa terjadi.

#### Amazon Web Services (AWS)

Alasan awal saya memilih AWS sebenarnya cukup pragmatis. Saya sedang mendalami cloud architecture dan ingin mempelajarinya melalui implementasi nyata, bukan hanya membuat simulasi atau mengikuti tutorial.

Namun, karena AD Skin Tool merupakan produk yang akan digunakan oleh customer, pemilihan backend juga harus mempertimbangkan kebutuhan sistem, keamanan, biaya operasional dan kemudahan maintenance.

Freemius sebenarnya sudah menyediakan licensing system. Namun, saya memilih untuk mengelola licensing logic AD Skin Tool secara independen di AWS agar memiliki kontrol terhadap penggunaan tool.

Bayangkan seorang customer menggunakan satu lisensi pada komputer di studio dan komputer pribadi di rumah. Saya perlu mengetahui berapa perangkat yang masih aktif, bagaimana customer dapat berpindah perangkat, serta bagaimana lisensi tetap dapat diverifikasi ketika koneksi internet tidak tersedia.

Saya juga ingin mekanisme trial, batas dua perangkat aktif, periode validasi tujuh hari dan offline access maksimal 30 hari berada di bawah satu licensing system yang saya kelola.

Dengan pendekatan ini, Freemius bertanggung jawab terhadap transaksi penjualan dan penerbitan license key, sedangkan AWS menjadi sumber utama informasi mengenai status lisensi dan hak penggunaan AD Skin Tool pada perangkat customer.

<details class="architecture-diagram" open>
<summary><strong>Commerce &amp; Licensing Responsibility</strong> - <em>Pembagian tanggung jawab Freemius sebagai commerce platform dan AWS sebagai licensing backend.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/commerce-licensing.svg" >}}
</details>

Konsekuensinya, saya perlu memastikan informasi pembelian di Freemius dan status lisensi di AWS tetap selaras. Saya juga bertanggung jawab terhadap keamanan, reliability dan maintenance licensing backend tersebut.

<details class="architecture-diagram" open>
<summary><strong>From Purchase to License Activation</strong> - <em>Hubungan antara transaksi pembelian, pencatatan lisensi dan aktivasi AD Skin Tool. Alur konseptual, bukan urutan waktu delivery yang dijamin.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/purchase-activation.svg" >}}
</details>

Untuk memenuhi kebutuhan ini, saya memilih pendekatan serverless architecture agar backend dapat melayani request ketika dibutuhkan tanpa harus menjalankan dan mengelola application server secara terus-menerus.

Pemilihan masing-masing AWS service, alternatif yang dipertimbangkan serta konsekuensinya akan dibahas lebih lanjut pada bagian Architecture Decisions.

### High-level Architecture

Setelah menentukan kebutuhan produk dan pembagian tanggung jawab antara Freemius dan AWS, saya membangun sebuah serverless architecture yang menghubungkan proses pembelian dengan penggunaan AD Skin Tool di Autodesk Maya.

Secara garis besar, terdapat tiga jalur komunikasi utama:

- Freemius ↔ AWS, untuk pencatatan pembelian dan sinkronisasi lisensi.
- Maya Trial ↔ AWS, untuk registrasi free trial.
- Maya License ↔ AWS, untuk aktivasi, validasi dan deaktivasi lisensi.

Ketiga jalur tersebut menggunakan Amazon API Gateway sebagai pintu masuk komunikasi HTTP ke AWS. Request kemudian diteruskan ke AWS Lambda yang menjalankan licensing logic sesuai dengan jenis request yang diterima.

Lambda berinteraksi dengan beberapa AWS services untuk membaca dan menyimpan data lisensi, mengambil informasi yang bersifat sensitif, serta menerbitkan bukti hak penggunaan tool yang dapat diverifikasi secara lokal oleh Maya.

Setiap AWS service memiliki tanggung jawab yang berbeda, tetapi saling mendukung dalam satu licensing system.

<details class="architecture-diagram" open>
<summary><strong>Overall System Architecture</strong> - <em>High-level architecture AD Skin Tool untuk satu environment.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/system-architecture.svg" >}}
</details>

#### AWS Service Responsibility

| AWS Service | Tanggung jawab dalam AD Skin Tool |
| --- | --- |
| **Amazon API Gateway** | Menerima dan meneruskan HTTP request. |
| **AWS Lambda** | Menjalankan Python code yang mengatur licensing logic. |
| **Amazon DynamoDB** | Menyimpan data trial, lisensi, perangkat dan webhook. |
| **SSM Parameter Store** | Menyimpan informasi sensitif yang dibutuhkan backend. |
| **AWS KMS** | Menandatangani bukti hak penggunaan lisensi secara digital. |
| **AWS IAM** | Mengatur izin akses terhadap AWS resources. |
| **Amazon CloudWatch** | Memantau aktivitas, performa dan kegagalan sistem. |
| **AWS CDK & CloudFormation** | Mendefinisikan dan membangun infrastruktur melalui code. |

#### Development & Production Environment

Saya membagi infrastruktur AWS menjadi dua environment, yaitu Development (Dev) dan Production (Prod). Keduanya berada dalam AWS account dan region yang sama, yaitu Sydney (ap-southeast-2), tetapi menggunakan resources yang terpisah.

Saya beri ilustrasi sederhana mengapa pemisahan ini penting. Setelah AD Skin Tool dirilis, saya ingin memperbarui mekanisme aktivasi lisensi atau melakukan debugging terhadap masalah yang dialami customer. Dalam kondisi tersebut, saya membutuhkan ruang untuk melakukan pengujian tanpa mengubah data lisensi customer yang sudah tercatat. Freemius memiliki dukungan untuk hal ini, development menggunakan mode Sandbox untuk melakukan simulasi pembelian tanpa transaksi pembayaran yang real.

Setelah pengujian pada level Development selesai, saya bisa rilis ke level Production, di mana Freemius menangani transaksi pembayaran yang real dan AWS mengelola penggunaan lisensi oleh customer.

Kedua environment dibangun menggunakan satu definisi infrastruktur melalui AWS Cloud Development Kit (CDK), dengan konfigurasi yang berbeda sesuai kebutuhan masing-masing environment.

Dengan pendekatan ini, saya secara bebas dapat mengembangkan dan menguji perubahan pada jalur Development sebelum melakukan deployment ke Production.

<details class="architecture-diagram" open>
<summary><strong>Development &amp; Production Environment</strong> - <em>Dua environment dengan infrastructure code yang sama, tetapi AWS resources dan licensing data yang terpisah.</em></summary>
{{< architecture-diagram "diagrams/ad-skin-tool-license-architecture/overview/dev-prod-environment.svg" >}}
</details>

Pada bagian Architecture Decisions, saya akan membahas alasan pemilihan masing-masing service, alternatif yang dipertimbangkan, serta konsekuensi dan risiko dari keputusan arsitektural tersebut.

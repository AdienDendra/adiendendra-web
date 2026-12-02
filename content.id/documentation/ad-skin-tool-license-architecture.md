---
title: "Arsitektur Lisensi AD Skin Tool "
translationKey: "ad-skin-tool-license-architecture"
summary: "Overview arsitektur serverless untuk sistem lisensi AD Skin Tool, dari pengalaman customer hingga integrasi Freemius dan AWS."
description: "Arsitektur lisensi AD Skin Tool di Autodesk Maya, mencakup trial, full license, akses offline, Freemius, AWS dan pemisahan environment Development dan Production."
date: 2026-10-07T20:05:00+11:00
lastmod: 2026-12-02T23:59:26+11:00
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
<div class="architecture-svg-wrap"><svg xmlns="http://www.w3.org/2000/svg" class="architecture-svg" viewBox="0 0 760 433" role="img" aria-label="Application Responsibility"><title>Application Responsibility</title><desc>Local skin weighting and license verification communicate with AWS for licensing requests.</desc><rect x="12" y="12" width="736" height="176" rx="12" class="skinarch-blue skinarch-group"/><g class="skinarch-blue"><text x="30" y="38" class="skinarch-title" text-anchor="start">Local Application</text></g><text x="730" y="38" class="skinarch-small" text-anchor="end">Autodesk Maya / AD Skin Tool</text><rect x="32" y="62" width="337" height="44" rx="9" class="skinarch-neutral skinarch-node"/><text x="200.5" y="89" class="skinarch-bold" text-anchor="middle">Skin Weight Editing</text><rect x="391" y="62" width="337" height="44" rx="9" class="skinarch-neutral skinarch-node"/><text x="559.5" y="89" class="skinarch-bold" text-anchor="middle">Smoothing</text><rect x="32" y="118" width="337" height="44" rx="9" class="skinarch-neutral skinarch-node"/><text x="200.5" y="145" class="skinarch-bold" text-anchor="middle">Mirror &amp; Transfer</text><rect x="391" y="118" width="337" height="44" rx="9" class="skinarch-neutral skinarch-node"/><text x="559.5" y="145" class="skinarch-bold" text-anchor="middle">Local License Verification</text><g class="skinarch-blue"><polyline points="330,188 330,245" class="skinarch-edge"/><path d="M 330 245 L 334 236 L 326 236 Z" class="skinarch-tip"/></g><text x="313" y="217" class="skinarch-small" text-anchor="end">Licensing request</text><g class="skinarch-green"><polyline points="430,245 430,188" class="skinarch-edge"/><path d="M 430 188 L 426 197 L 434 197 Z" class="skinarch-tip"/></g><text x="447" y="226" class="skinarch-small" text-anchor="start">Response</text><rect x="12" y="245" width="736" height="176" rx="12" class="skinarch-orange skinarch-group"/><g class="skinarch-orange"><text x="30" y="271" class="skinarch-title" text-anchor="start">Cloud Backend</text></g><text x="730" y="271" class="skinarch-small" text-anchor="end">Amazon Web Services</text><rect x="32" y="295" width="337" height="44" rx="9" class="skinarch-neutral skinarch-node"/><text x="200.5" y="322" class="skinarch-bold" text-anchor="middle">Purchase Registration</text><rect x="391" y="295" width="337" height="44" rx="9" class="skinarch-neutral skinarch-node"/><text x="559.5" y="322" class="skinarch-bold" text-anchor="middle">Free Trial</text><rect x="32" y="351" width="337" height="44" rx="9" class="skinarch-neutral skinarch-node"/><text x="200.5" y="378" class="skinarch-bold" text-anchor="middle">License Activation</text><rect x="391" y="351" width="337" height="44" rx="9" class="skinarch-neutral skinarch-node"/><text x="559.5" y="378" class="skinarch-bold" text-anchor="middle">License Check &amp; Deactivation</text></svg></div>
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
<div class="architecture-svg-wrap"><svg xmlns="http://www.w3.org/2000/svg" class="architecture-svg" viewBox="0 0 760 495" role="img" aria-label="AD Skin Tool Licensing Journey"><title>AD Skin Tool Licensing Journey</title><desc>Free Trial and Full License purchase and activation routes.</desc><rect x="240" y="12" width="280" height="54" rx="9" class="skinarch-neutral skinarch-node"/><text x="380" y="44" class="skinarch-bold" text-anchor="middle">Open AD Skin Tool</text><g class="skinarch-blue"><polyline points="380,66 380,86 185,86 185,107" class="skinarch-edge"/><path d="M 185 107 L 189 98 L 181 98 Z" class="skinarch-tip"/></g><g class="skinarch-green"><polyline points="380,86 575,86 575,107" class="skinarch-edge"/><path d="M 575 107 L 579 98 L 571 98 Z" class="skinarch-tip"/></g><rect x="12" y="107" width="346" height="330" rx="12" class="skinarch-blue skinarch-group"/><g class="skinarch-blue"><text x="30" y="133" class="skinarch-title" text-anchor="start">Free Trial</text></g><rect x="402" y="107" width="346" height="330" rx="12" class="skinarch-green skinarch-group"/><g class="skinarch-green"><text x="420" y="133" class="skinarch-title" text-anchor="start">Full License</text></g><rect x="34" y="151" width="302" height="52" rx="9" class="skinarch-blue skinarch-node"/><text x="185" y="182" class="skinarch-bold" text-anchor="middle">Start 48-Hour Trial</text><rect x="34" y="228" width="302" height="64" rx="9" class="skinarch-blue skinarch-node"/><text x="185" y="255" class="skinarch-bold" text-anchor="middle">Full Feature Access</text><text x="185" y="275" class="skinarch-small" text-anchor="middle">48 hours</text><rect x="34" y="317" width="302" height="54" rx="9" class="skinarch-red skinarch-node"/><text x="185" y="349" class="skinarch-bold" text-anchor="middle">Trial Expired</text><g class="skinarch-blue"><polyline points="185,203 185,228" class="skinarch-edge"/><path d="M 185 228 L 189 219 L 181 219 Z" class="skinarch-tip"/></g><g class="skinarch-blue"><polyline points="185,292 185,317" class="skinarch-edge"/><path d="M 185 317 L 189 308 L 181 308 Z" class="skinarch-tip"/></g><rect x="424" y="151" width="302" height="52" rx="9" class="skinarch-green skinarch-node"/><text x="575" y="182" class="skinarch-bold" text-anchor="middle">Buy License</text><rect x="424" y="222" width="302" height="64" rx="9" class="skinarch-blue skinarch-node"/><text x="575" y="249" class="skinarch-bold" text-anchor="middle">Freemius Checkout</text><text x="575" y="269" class="skinarch-small" text-anchor="middle">Receive license key via email</text><rect x="424" y="305" width="302" height="64" rx="9" class="skinarch-green skinarch-node"/><text x="575" y="332" class="skinarch-bold" text-anchor="middle">Activate License</text><text x="575" y="352" class="skinarch-small" text-anchor="middle">Maximum 2 active devices</text><rect x="424" y="388" width="302" height="34" rx="9" class="skinarch-green skinarch-node"/><text x="575" y="410" class="skinarch-bold" text-anchor="middle">Full Feature Access</text><g class="skinarch-green"><polyline points="575,203 575,222" class="skinarch-edge"/><path d="M 575 222 L 579 213 L 571 213 Z" class="skinarch-tip"/></g><g class="skinarch-green"><polyline points="575,286 575,305" class="skinarch-edge"/><path d="M 575 305 L 579 296 L 571 296 Z" class="skinarch-tip"/></g><g class="skinarch-green"><polyline points="575,369 575,388" class="skinarch-edge"/><path d="M 575 388 L 579 379 L 571 379 Z" class="skinarch-tip"/></g><g class="skinarch-neutral"><polyline points="185,371 185,464 575,464 575,437" class="skinarch-edge skinarch-dash"/></g><text x="380" y="482" class="skinarch-small" text-anchor="middle">After trial expires, customer can purchase a Full License.</text></svg></div>
</details>

#### Online & Offline Access

Sebagai seorang Creature TD, saya memahami bahwa koneksi internet tidak selalu tersedia ketika user sedang bekerja. Saya juga tidak ingin penggunaan fitur AD Skin Tool seperti smoothing atau mirroring skin weight terganggu hanya karena licensing server mengalami gangguan.

Oleh karena itu, AD Skin Tool tidak membutuhkan koneksi internet setiap kali sebuah fitur digunakan. Setelah aktivasi berhasil, informasi lisensi yang telah diverifikasi disimpan secara lokal pada komputer customer.

Pengecekan lisensi secara online dilakukan saat tool digunakan ketika periode validasi 7 hari telah tercapai. Jika koneksi internet atau licensing server tidak tersedia, customer masih dapat menggunakan tool selama lisensi lokal tetap valid, hingga maksimal 30 hari sejak validasi terakhir yang berhasil.

Setelah batas tersebut tercapai, maka koneksi internet diperlukan untuk melakukan validasi kembali.

Pendekatan ini bertujuan menjaga keseimbangan antara kenyamanan customer dalam menggunakan tool dan kebutuhan saya untuk mengelola hak dalam penggunaan lisensi secara aman.

<details class="architecture-diagram" open>
<summary><strong>License Validation Lifecycle</strong> - <em>Siklus validasi lisensi dan toleransi terhadap gangguan koneksi.</em></summary>
<div class="architecture-svg-wrap"><svg xmlns="http://www.w3.org/2000/svg" class="architecture-svg" viewBox="0 0 760 396" role="img" aria-label="License Validation Lifecycle"><title>License Validation Lifecycle</title><desc>Day 7 validation is client-triggered; temporary failures allow access up to day 30 with a valid entitlement.</desc><text x="30" y="28" class="skinarch-bold" text-anchor="start">Day 0</text><text x="193" y="28" class="skinarch-bold" text-anchor="middle">Day 7</text><text x="730" y="28" class="skinarch-bold" text-anchor="end">Day 30</text><text x="30" y="50" class="skinarch-small" text-anchor="start">Activation</text><text x="193" y="50" class="skinarch-small" text-anchor="middle">Check due</text><g class="skinarch-red"><text x="730" y="50" class="skinarch-small" text-anchor="end">Hard expiry</text></g><rect x="30" y="66" width="163" height="48" rx="6" class="skinarch-green skinarch-solid"/><rect x="193" y="66" width="537" height="48" rx="6" class="skinarch-orange skinarch-solid"/><text x="111" y="95" class="skinarch-on-solid" text-anchor="middle">Active</text><text x="461" y="95" class="skinarch-on-solid" text-anchor="middle">Offline Grace (if temporarily unavailable)</text><g class="skinarch-green"><polyline points="193,114 193,157" class="skinarch-edge"/><path d="M 193 157 L 197 148 L 189 148 Z" class="skinarch-tip"/></g><rect x="42" y="157" width="302" height="64" rx="9" class="skinarch-green skinarch-node"/><text x="193" y="184" class="skinarch-bold" text-anchor="middle">Successful online validation</text><text x="193" y="204" class="skinarch-small" text-anchor="middle">Restart 7-day and 30-day periods</text><g class="skinarch-green"><polyline points="42,189 15,189 15,90 30,90" class="skinarch-edge"/><path d="M 30 90 L 21 86 L 21 94 Z" class="skinarch-tip"/></g><g class="skinarch-red"><polyline points="730,114 730,189 712,189" class="skinarch-edge"/><path d="M 712 189 L 721 193 L 721 185 Z" class="skinarch-tip"/></g><rect x="404" y="157" width="308" height="64" rx="9" class="skinarch-red skinarch-node"/><text x="558" y="184" class="skinarch-bold" text-anchor="middle">Hard expiry reached</text><text x="558" y="204" class="skinarch-small" text-anchor="middle">Online validation required</text><rect x="12" y="248" width="736" height="136" rx="12" class="skinarch-neutral skinarch-group"/><g class="skinarch-neutral"><text x="30" y="274" class="skinarch-title" text-anchor="start">Validation outcomes</text></g><g class="skinarch-green"><text x="32" y="302" class="skinarch-bold" text-anchor="start">Internet available</text></g><text x="32" y="327" class="skinarch-small" text-anchor="start">Valid license: refresh local access.</text><g class="skinarch-orange"><text x="400" y="302" class="skinarch-bold" text-anchor="start">Temporary failure</text></g><text x="400" y="327" class="skinarch-small" text-anchor="start">Retry while local license remains valid.</text><text x="32" y="364" class="skinarch-small" text-anchor="start">Authoritative license rejection locks protected features.</text></svg></div>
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
<div class="architecture-svg-wrap"><svg xmlns="http://www.w3.org/2000/svg" class="architecture-svg" viewBox="0 0 760 361" role="img" aria-label="Commerce &amp; Licensing Responsibility"><title>Commerce &amp; Licensing Responsibility</title><desc>Freemius handles commerce, while AWS manages licensing; webhook and API exchange purchase information.</desc><rect x="12" y="12" width="346" height="251" rx="12" class="skinarch-blue skinarch-group"/><g class="skinarch-blue"><text x="30" y="38" class="skinarch-title" text-anchor="start">Freemius</text></g><text x="340" y="38" class="skinarch-small" text-anchor="end">Commerce</text><rect x="402" y="12" width="346" height="251" rx="12" class="skinarch-orange skinarch-group"/><g class="skinarch-orange"><text x="420" y="38" class="skinarch-title" text-anchor="start">AWS</text></g><text x="730" y="38" class="skinarch-small" text-anchor="end">Licensing Backend</text><g class="skinarch-blue"><circle cx="40" cy="66" r="4" class="skinarch-tip"/></g><text x="55" y="71" class="" text-anchor="start">Checkout</text><g class="skinarch-orange"><circle cx="430" cy="66" r="4" class="skinarch-tip"/></g><text x="445" y="71" class="" text-anchor="start">Purchase Registration</text><g class="skinarch-blue"><circle cx="40" cy="104" r="4" class="skinarch-tip"/></g><text x="55" y="109" class="" text-anchor="start">Payment Processing</text><g class="skinarch-orange"><circle cx="430" cy="104" r="4" class="skinarch-tip"/></g><text x="445" y="109" class="" text-anchor="start">Free Trial</text><g class="skinarch-blue"><circle cx="40" cy="142" r="4" class="skinarch-tip"/></g><text x="55" y="147" class="" text-anchor="start">Sales Tax</text><g class="skinarch-orange"><circle cx="430" cy="142" r="4" class="skinarch-tip"/></g><text x="445" y="147" class="" text-anchor="start">Device Activation</text><g class="skinarch-blue"><circle cx="40" cy="180" r="4" class="skinarch-tip"/></g><text x="55" y="185" class="" text-anchor="start">License Key Delivery</text><g class="skinarch-orange"><circle cx="430" cy="180" r="4" class="skinarch-tip"/></g><text x="445" y="185" class="" text-anchor="start">License Check</text><g class="skinarch-blue"><circle cx="40" cy="218" r="4" class="skinarch-tip"/></g><text x="55" y="223" class="" text-anchor="start">Coupons &amp; Discounts</text><g class="skinarch-orange"><circle cx="430" cy="218" r="4" class="skinarch-tip"/></g><text x="445" y="223" class="" text-anchor="start">Offline Access</text><g class="skinarch-blue"><polyline points="185,263 185,302 575,302 575,263" class="skinarch-edge"/><path d="M 575 263 L 571 272 L 579 272 Z" class="skinarch-tip"/></g><text x="380" y="292" class="skinarch-small" text-anchor="middle">Purchase Information · Webhook</text><g class="skinarch-neutral"><polyline points="635,263 635,346 125,346 125,263" class="skinarch-edge skinarch-dash"/><path d="M 125 263 L 121 272 L 129 272 Z" class="skinarch-tip"/></g><text x="380" y="338" class="skinarch-small" text-anchor="middle">License API</text></svg></div>
</details>

Konsekuensinya, saya perlu memastikan informasi pembelian di Freemius dan status lisensi di AWS tetap selaras. Saya juga bertanggung jawab terhadap keamanan, reliability dan maintenance licensing backend tersebut.

<details class="architecture-diagram" open>
<summary><strong>From Purchase to License Activation</strong> - <em>Hubungan antara transaksi pembelian, pencatatan lisensi dan aktivasi AD Skin Tool. Alur konseptual, bukan urutan waktu delivery yang dijamin.</em></summary>
<div class="architecture-svg-wrap"><svg xmlns="http://www.w3.org/2000/svg" class="architecture-svg" viewBox="0 0 760 363" role="img" aria-label="From Purchase to License Activation"><title>From Purchase to License Activation</title><desc>Freemius payment and key delivery, AWS purchase registration and license activation.</desc><rect x="238" y="12" width="284" height="66" rx="9" class="skinarch-green skinarch-node"/><text x="380" y="40" class="skinarch-bold" text-anchor="middle">Customer</text><text x="380" y="60" class="skinarch-small" text-anchor="middle">AD Skin Tool in Maya</text><rect x="12" y="190" width="312" height="135" rx="12" class="skinarch-blue skinarch-group"/><g class="skinarch-blue"><text x="30" y="216" class="skinarch-title" text-anchor="start">Freemius</text></g><text x="168" y="243" class="" text-anchor="middle">Checkout</text><text x="168" y="267" class="skinarch-bold" text-anchor="middle">Payment successful</text><text x="168" y="291" class="skinarch-small" text-anchor="middle">License Key Delivery</text><rect x="436" y="190" width="312" height="135" rx="12" class="skinarch-orange skinarch-group"/><g class="skinarch-orange"><text x="454" y="216" class="skinarch-title" text-anchor="start">AWS</text></g><text x="592" y="243" class="" text-anchor="middle">Register purchase</text><text x="592" y="267" class="" text-anchor="middle">Verify license &amp; device</text><text x="592" y="291" class="skinarch-bold" text-anchor="middle">Grant access</text><g class="skinarch-blue"><polyline points="292,78 292,102 198,102 198,190" class="skinarch-edge"/><path d="M 198 190 L 202 181 L 194 181 Z" class="skinarch-tip"/></g><text x="210" y="94" class="skinarch-small" text-anchor="middle">1. Buy License</text><g class="skinarch-green"><polyline points="80,190 80,45 238,45" class="skinarch-edge"/><path d="M 238 45 L 229 41 L 229 49 Z" class="skinarch-tip"/></g><text x="92" y="127" class="skinarch-small" text-anchor="start">2. Key via email</text><g class="skinarch-blue"><polyline points="324,231 436,231" class="skinarch-edge"/><path d="M 436 231 L 427 227 L 427 235 Z" class="skinarch-tip"/></g><text x="380" y="218" class="skinarch-small" text-anchor="middle">3. Webhook</text><g class="skinarch-blue"><polyline points="436,292 324,292" class="skinarch-edge skinarch-dash"/><path d="M 324 292 L 333 296 L 333 288 Z" class="skinarch-tip"/></g><text x="380" y="281" class="skinarch-small" text-anchor="middle">License API</text><g class="skinarch-orange"><polyline points="468,78 468,102 562,102 562,190" class="skinarch-edge"/><path d="M 562 190 L 566 181 L 558 181 Z" class="skinarch-tip"/></g><text x="550" y="94" class="skinarch-small" text-anchor="middle">4. Activate License</text><g class="skinarch-green"><polyline points="680,190 680,45 522,45" class="skinarch-edge"/><path d="M 522 45 L 531 49 L 531 41 Z" class="skinarch-tip"/></g><text x="668" y="127" class="skinarch-small" text-anchor="end">5. Verified access</text><text x="380" y="351" class="skinarch-small" text-anchor="middle">Conceptual flow, not a guaranteed delivery sequence.</text></svg></div>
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
<div class="architecture-svg-wrap"><svg xmlns="http://www.w3.org/2000/svg" class="architecture-svg" viewBox="0 0 760 649" role="img" aria-label="Overall System Architecture"><title>Overall System Architecture</title><desc>One AWS environment: API Gateway routes licensing requests to Lambda, which uses DynamoDB, SSM, KMS, IAM permissions and CloudWatch monitoring.</desc><rect x="20" y="12" width="310" height="85" rx="9" class="skinarch-blue skinarch-node"/><text x="175" y="39.5" class="skinarch-bold" text-anchor="middle">Freemius</text><text x="175" y="59.5" class="skinarch-small" text-anchor="middle">Hosted Checkout</text><text x="175" y="79.5" class="skinarch-small" text-anchor="middle">License Key Delivery</text><rect x="430" y="12" width="310" height="85" rx="9" class="skinarch-green skinarch-node"/><text x="585" y="39.5" class="skinarch-bold" text-anchor="middle">Maya Client</text><text x="585" y="59.5" class="skinarch-small" text-anchor="middle">AD Skin Tool · Background Worker</text><text x="585" y="79.5" class="skinarch-small" text-anchor="middle">Local License Verification</text><g class="skinarch-neutral"><polyline points="430,40 330,40" class="skinarch-edge"/><path d="M 330 40 L 339 44 L 339 36 Z" class="skinarch-tip"/></g><text x="380" y="30" class="skinarch-small" text-anchor="middle">Buy</text><rect x="12" y="147" width="736" height="490" rx="12" class="skinarch-orange skinarch-group"/><g class="skinarch-orange"><text x="30" y="173" class="skinarch-title" text-anchor="start">AWS Cloud</text></g><text x="730" y="173" class="skinarch-small" text-anchor="end">Sydney · ap-southeast-2</text><g class="skinarch-blue"><polyline points="175,97 175,119 310,119 310,205" class="skinarch-edge"/><path d="M 310 205 L 314 196 L 306 196 Z" class="skinarch-tip"/><path d="M 175 97 L 171 106 L 179 106 Z" class="skinarch-tip"/></g><text x="164" y="139" class="skinarch-small" text-anchor="middle">Webhook / ACK</text><g class="skinarch-green"><polyline points="585,97 585,119 450,119 450,205" class="skinarch-edge"/><path d="M 450 205 L 454 196 L 446 196 Z" class="skinarch-tip"/><path d="M 585 97 L 581 106 L 589 106 Z" class="skinarch-tip"/></g><text x="596" y="139" class="skinarch-small" text-anchor="middle">Licensing API</text><rect x="235" y="205" width="290" height="62" rx="9" class="skinarch-purple skinarch-node"/><text x="380" y="231" class="skinarch-bold" text-anchor="middle">Amazon API Gateway</text><text x="380" y="251" class="skinarch-small" text-anchor="middle">HTTP API · Routing</text><g class="skinarch-neutral"><polyline points="380,267 380,309" class="skinarch-edge"/><path d="M 380 309 L 384 300 L 376 300 Z" class="skinarch-tip"/><path d="M 380 267 L 376 276 L 384 276 Z" class="skinarch-tip"/></g><rect x="235" y="309" width="290" height="72" rx="9" class="skinarch-orange skinarch-node"/><text x="380" y="330" class="skinarch-bold" text-anchor="middle">AWS Lambda</text><text x="380" y="350" class="skinarch-small" text-anchor="middle">Python licensing logic</text><text x="380" y="370" class="skinarch-small" text-anchor="middle">Request processing</text><rect x="565" y="317" width="165" height="56" rx="9" class="skinarch-red skinarch-node"/><text x="647.5" y="340" class="skinarch-bold" text-anchor="middle">IAM Role</text><text x="647.5" y="360" class="skinarch-small" text-anchor="middle">Access permissions</text><g class="skinarch-red"><polyline points="565,345 525,345" class="skinarch-edge skinarch-dash"/><path d="M 525 345 L 534 349 L 534 341 Z" class="skinarch-tip"/></g><g class="skinarch-blue"><polyline points="235,330 82,330 82,97" class="skinarch-edge skinarch-dash"/><path d="M 82 97 L 78 106 L 86 106 Z" class="skinarch-tip"/><path d="M 235 330 L 226 326 L 226 334 Z" class="skinarch-tip"/></g><text x="93" y="288" class="skinarch-small" text-anchor="start">Freemius</text><text x="93" y="307" class="skinarch-small" text-anchor="start">License API</text><g class="skinarch-neutral"><polyline points="380,381 380,411 140,411 140,441" class="skinarch-edge"/><path d="M 140 441 L 144 432 L 136 432 Z" class="skinarch-tip"/><path d="M 380 381 L 376 390 L 384 390 Z" class="skinarch-tip"/></g><rect x="30" y="441" width="220" height="62" rx="9" class="skinarch-blue skinarch-node"/><text x="140" y="467" class="skinarch-bold" text-anchor="middle">DynamoDB</text><text x="140" y="487" class="skinarch-small" text-anchor="middle">Licensing data</text><g class="skinarch-neutral"><polyline points="380,381 380,411 380,411 380,441" class="skinarch-edge"/><path d="M 380 441 L 384 432 L 376 432 Z" class="skinarch-tip"/><path d="M 380 381 L 376 390 L 384 390 Z" class="skinarch-tip"/></g><rect x="270" y="441" width="220" height="62" rx="9" class="skinarch-red skinarch-node"/><text x="380" y="467" class="skinarch-bold" text-anchor="middle">SSM Parameter Store</text><text x="380" y="487" class="skinarch-small" text-anchor="middle">Secure parameters</text><g class="skinarch-neutral"><polyline points="380,381 380,411 620,411 620,441" class="skinarch-edge"/><path d="M 620 441 L 624 432 L 616 432 Z" class="skinarch-tip"/><path d="M 380 381 L 376 390 L 384 390 Z" class="skinarch-tip"/></g><rect x="510" y="441" width="220" height="62" rx="9" class="skinarch-red skinarch-node"/><text x="620" y="467" class="skinarch-bold" text-anchor="middle">AWS KMS</text><text x="620" y="487" class="skinarch-small" text-anchor="middle">Digital signing</text><rect x="30" y="551" width="700" height="55" rx="9" class="skinarch-pink skinarch-node"/><text x="380" y="573.5" class="skinarch-bold" text-anchor="middle">Amazon CloudWatch</text><text x="380" y="593.5" class="skinarch-small" text-anchor="middle">Logs · Metrics · Alarms</text><g class="skinarch-pink"><polyline points="525,235 739,235 739,578 730,578" class="skinarch-edge skinarch-dash"/><path d="M 730 578 L 739 582 L 739 574 Z" class="skinarch-tip"/></g><g class="skinarch-pink"><polyline points="235,365 19,365 19,578 30,578" class="skinarch-edge skinarch-dash"/><path d="M 30 578 L 21 574 L 21 582 Z" class="skinarch-tip"/></g><text x="380" y="625" class="skinarch-small" text-anchor="middle">Infrastructure as Code · AWS CDK / CloudFormation</text></svg></div>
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
<div class="architecture-svg-wrap"><svg xmlns="http://www.w3.org/2000/svg" class="architecture-svg" viewBox="0 0 760 678" role="img" aria-label="Development &amp; Production Environment"><title>Development &amp; Production Environment</title><desc>Shared Freemius listeners may receive both payment modes; separate AWS stacks accept the matching environment.</desc><rect x="12" y="12" width="736" height="100" rx="12" class="skinarch-neutral skinarch-group"/><g class="skinarch-neutral"><text x="30" y="38" class="skinarch-title" text-anchor="start">Freemius</text></g><rect x="30" y="55" width="335" height="42" rx="9" class="skinarch-blue skinarch-node"/><text x="197.5" y="81" class="skinarch-bold" text-anchor="middle">Sandbox Payment</text><rect x="395" y="55" width="335" height="42" rx="9" class="skinarch-green skinarch-node"/><text x="562.5" y="81" class="skinarch-bold" text-anchor="middle">Live Payment</text><g class="skinarch-neutral"><polyline points="197.5,97 197.5,126 562.5,126 562.5,97" class="skinarch-edge"/></g><g class="skinarch-neutral"><polyline points="380,126 380,145" class="skinarch-edge"/></g><text x="380" y="161" class="skinarch-bold" text-anchor="middle">Webhook listeners</text><g class="skinarch-blue"><polyline points="380,170 380,181 86,181 86,290" class="skinarch-edge skinarch-dash"/><path d="M 86 290 L 90 281 L 82 281 Z" class="skinarch-tip"/></g><g class="skinarch-green"><polyline points="380,181 674,181 674,290" class="skinarch-edge skinarch-dash"/><path d="M 674 290 L 678 281 L 670 281 Z" class="skinarch-tip"/></g><rect x="157" y="194" width="206" height="50" rx="9" class="skinarch-blue skinarch-node"/><text x="260" y="224" class="skinarch-bold" text-anchor="middle">Maya Dev Build</text><rect x="397" y="194" width="206" height="50" rx="9" class="skinarch-green skinarch-node"/><text x="500" y="224" class="skinarch-bold" text-anchor="middle">Maya Commercial Build</text><rect x="12" y="264" width="736" height="313" rx="12" class="skinarch-orange skinarch-group"/><g class="skinarch-orange"><text x="30" y="290" class="skinarch-title" text-anchor="start">AWS Account · Sydney Region</text></g><rect x="30" y="303" width="337" height="256" rx="12" class="skinarch-blue skinarch-group"/><g class="skinarch-blue"><text x="48" y="329" class="skinarch-title" text-anchor="start">DEVELOPMENT</text></g><rect x="393" y="303" width="337" height="256" rx="12" class="skinarch-green skinarch-group"/><g class="skinarch-green"><text x="411" y="329" class="skinarch-title" text-anchor="start">PRODUCTION</text></g><g class="skinarch-blue"><polyline points="260,244 260,287 199,287 199,346" class="skinarch-edge"/><path d="M 199 346 L 203 337 L 195 337 Z" class="skinarch-tip"/></g><g class="skinarch-green"><polyline points="500,244 500,287 561,287 561,346" class="skinarch-edge"/><path d="M 561 346 L 565 337 L 557 337 Z" class="skinarch-tip"/></g><g class="skinarch-blue"><polyline points="86,290 86,337 110,337 110,346" class="skinarch-edge skinarch-dash"/><path d="M 110 346 L 114 337 L 106 337 Z" class="skinarch-tip"/></g><g class="skinarch-green"><polyline points="674,290 674,337 650,337 650,346" class="skinarch-edge skinarch-dash"/><path d="M 650 346 L 654 337 L 646 337 Z" class="skinarch-tip"/></g><rect x="50" y="346" width="297" height="40" rx="9" class="skinarch-blue skinarch-node"/><text x="198.5" y="371" class="skinarch-bold" text-anchor="middle">API Gateway</text><g class="skinarch-blue"><polyline points="198.5,386 198.5,402" class="skinarch-edge"/><path d="M 198.5 402 L 202.5 393 L 194.5 393 Z" class="skinarch-tip"/></g><rect x="50" y="402" width="297" height="56" rx="9" class="skinarch-blue skinarch-node"/><text x="198.5" y="425" class="skinarch-bold" text-anchor="middle">Lambda</text><text x="198.5" y="445" class="skinarch-small" text-anchor="middle">Accept Sandbox</text><g class="skinarch-blue"><polyline points="198.5,458 198.5,473" class="skinarch-edge"/><path d="M 198.5 473 L 202.5 464 L 194.5 464 Z" class="skinarch-tip"/></g><rect x="50" y="473" width="143" height="31" rx="9" class="skinarch-blue skinarch-node"/><text x="121.5" y="493.5" class="skinarch-bold" text-anchor="middle">DynamoDB</text><rect x="204" y="473" width="143" height="31" rx="9" class="skinarch-blue skinarch-node"/><text x="275.5" y="493.5" class="skinarch-bold" text-anchor="middle">SSM</text><rect x="50" y="515" width="143" height="31" rx="9" class="skinarch-blue skinarch-node"/><text x="121.5" y="535.5" class="skinarch-bold" text-anchor="middle">KMS</text><rect x="204" y="515" width="143" height="31" rx="9" class="skinarch-blue skinarch-node"/><text x="275.5" y="535.5" class="skinarch-bold" text-anchor="middle">IAM &amp; Logs</text><rect x="413" y="346" width="297" height="40" rx="9" class="skinarch-green skinarch-node"/><text x="561.5" y="371" class="skinarch-bold" text-anchor="middle">API Gateway</text><g class="skinarch-green"><polyline points="561.5,386 561.5,402" class="skinarch-edge"/><path d="M 561.5 402 L 565.5 393 L 557.5 393 Z" class="skinarch-tip"/></g><rect x="413" y="402" width="297" height="56" rx="9" class="skinarch-green skinarch-node"/><text x="561.5" y="425" class="skinarch-bold" text-anchor="middle">Lambda</text><text x="561.5" y="445" class="skinarch-small" text-anchor="middle">Accept Live</text><g class="skinarch-green"><polyline points="561.5,458 561.5,473" class="skinarch-edge"/><path d="M 561.5 473 L 565.5 464 L 557.5 464 Z" class="skinarch-tip"/></g><rect x="413" y="473" width="143" height="31" rx="9" class="skinarch-green skinarch-node"/><text x="484.5" y="493.5" class="skinarch-bold" text-anchor="middle">DynamoDB</text><rect x="567" y="473" width="143" height="31" rx="9" class="skinarch-green skinarch-node"/><text x="638.5" y="493.5" class="skinarch-bold" text-anchor="middle">SSM</text><rect x="413" y="515" width="143" height="31" rx="9" class="skinarch-green skinarch-node"/><text x="484.5" y="535.5" class="skinarch-bold" text-anchor="middle">KMS</text><rect x="567" y="515" width="143" height="31" rx="9" class="skinarch-green skinarch-node"/><text x="638.5" y="535.5" class="skinarch-bold" text-anchor="middle">IAM &amp; Logs</text><g class="skinarch-neutral"><polyline points="199,577 199,591 561,591 561,577" class="skinarch-edge"/></g><g class="skinarch-neutral"><polyline points="380,591 380,607" class="skinarch-edge"/></g><rect x="110" y="607" width="540" height="58" rx="9" class="skinarch-neutral skinarch-node"/><text x="380" y="631" class="skinarch-bold" text-anchor="middle">One Infrastructure Codebase</text><text x="380" y="651" class="skinarch-small" text-anchor="middle">AWS CDK · Separate CloudFormation Stacks</text></svg></div>
</details>

Pada bagian Architecture Decisions, saya akan membahas alasan pemilihan masing-masing service, alternatif yang dipertimbangkan, serta konsekuensi dan risiko dari keputusan arsitektural tersebut.

---
title: "Arsitektur Lisensi AD Skin Tool "
translationKey: "ad-skin-tool-license-architecture"
summary: "Overview arsitektur serverless untuk sistem lisensi AD Skin Tool, dari pengalaman customer hingga integrasi Freemius dan AWS."
description: "Arsitektur lisensi AD Skin Tool di Autodesk Maya, mencakup trial, full license, akses offline, Freemius, AWS dan pemisahan environment Development dan Production."
date: 2026-10-07T20:05:00+11:00
lastmod: 2026-12-02T23:24:07+11:00
tags: ["maya", "ad-skin-tool", "lisensi", "arsitektur"]
categories: ["documentation"]
comments: true
showToc: true
TocOpen: true
ShowReadingTime: false
ShowPostNavLinks: false
---

<style>
.post-content details.architecture-diagram {
  margin: 20px 0;
  border: 1px solid var(--border);
  padding: 10px;
  border-radius: 8px;
}
.post-content details.architecture-diagram > summary {
  cursor: pointer;
  font-size: 0.8rem;
  color: var(--primary);
  font-weight: normal;
  line-height: 1.5;
}
.post-content details.architecture-diagram > summary em { font-weight: normal; }
.post-content .mermaid {
  margin: 12px 0;
  overflow-x: auto;
  justify-content: center;
  --m-edge: var(--secondary);
  --m-node-bg: var(--entry);
  --m-text: var(--primary);
}
.post-content .mermaid svg { max-width: 100%; height: auto; }
.post-content .mermaid .node rect,
.post-content .mermaid .node polygon,
.post-content .mermaid .node circle,
.post-content .mermaid .node path { fill: var(--entry) !important; stroke: var(--secondary) !important; }
.post-content .mermaid .cluster rect { fill: var(--theme) !important; stroke: var(--border) !important; }
.post-content .mermaid .label,
.post-content .mermaid .nodeLabel,
.post-content .mermaid .edgeLabel,
.post-content .mermaid .cluster-label { color: var(--primary) !important; }
.post-content .mermaid text { fill: var(--primary) !important; }
.post-content .mermaid .edgeLabel,
.post-content .mermaid .edgeLabel span,
.post-content .mermaid .edgeLabel rect { background-color: var(--theme) !important; fill: var(--theme) !important; }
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
<div class="mermaid">
flowchart TD;
 subgraph LOCAL["Local Application · Autodesk Maya / AD Skin Tool"];
 direction TB;
 L["Skin Weight Editing · Smoothing&lt;br/&gt;Mirror &amp; Transfer"];
 V["Local License Verification"];
 end;
 subgraph CLOUD["Cloud Backend · AWS"];
 direction TB;
 A["Purchase Registration · Free Trial&lt;br/&gt;License Activation · License Check &amp; Deactivation"];
 end;
 V --&gt;|Licensing request| A;
 A --&gt;|Response| V;
</div>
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
<div class="mermaid">
flowchart TD;
 O["Open AD Skin Tool"] --&gt; T["Free Trial"];
 O --&gt; F["Full License"];
 T --&gt; S["Start 48-Hour Trial"];
 S --&gt; U["Full Feature Access · 48 hours"];
 U --&gt; X["Trial Expired"];
 X --&gt; B["Buy License"];
 F --&gt; B;
 B --&gt; C["Freemius Checkout"];
 C --&gt; K["Receive license key via email"];
 K --&gt; A["Activate License · Max. 2 active devices"];
 A --&gt; P["Full Feature Access"];
</div>
</details>

#### Online & Offline Access

Sebagai seorang Creature TD, saya memahami bahwa koneksi internet tidak selalu tersedia ketika user sedang bekerja. Saya juga tidak ingin penggunaan fitur AD Skin Tool seperti smoothing atau mirroring skin weight terganggu hanya karena licensing server mengalami gangguan.

Oleh karena itu, AD Skin Tool tidak membutuhkan koneksi internet setiap kali sebuah fitur digunakan. Setelah aktivasi berhasil, informasi lisensi yang telah diverifikasi disimpan secara lokal pada komputer customer.

Pengecekan lisensi secara online dilakukan saat tool digunakan ketika periode validasi 7 hari telah tercapai. Jika koneksi internet atau licensing server tidak tersedia, customer masih dapat menggunakan tool selama lisensi lokal tetap valid, hingga maksimal 30 hari sejak validasi terakhir yang berhasil.

Setelah batas tersebut tercapai, maka koneksi internet diperlukan untuk melakukan validasi kembali.

Pendekatan ini bertujuan menjaga keseimbangan antara kenyamanan customer dalam menggunakan tool dan kebutuhan saya untuk mengelola hak dalam penggunaan lisensi secara aman.

<details class="architecture-diagram" open>
<summary><strong>License Validation Lifecycle</strong> - <em>Siklus validasi lisensi dan toleransi terhadap gangguan koneksi.</em></summary>
<div class="mermaid">
flowchart TD;
 A["Day 0 · Activation or successful validation"] --&gt; B["Local license access"];
 B --&gt; C["Day 7 · Online validation due"];
 C --&gt; D{"Validation when tool is used"};
 D --&gt;|Successful| A;
 D --&gt;|Temporary service failure| E["Offline Grace · Until Day 30"];
 E --&gt;|Retry succeeds| A;
 E --&gt;|Hard expiry reached| F["Online validation required"];
 F --&gt;|Successful| A;
 D --&gt;|License rejected| G["Protected features locked"];
</div>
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
<div class="mermaid">
flowchart LR;
 F["Freemius · Commerce&lt;br/&gt;Checkout · Payment Processing&lt;br/&gt;Sales Tax · License Key Delivery&lt;br/&gt;Coupons &amp; Discounts"];
 A["AWS · Licensing Backend&lt;br/&gt;Purchase Registration · Free Trial&lt;br/&gt;Device Activation · License Check&lt;br/&gt;Offline Access"];
 F --&gt;|Purchase Information · Webhook| A;
 A --&gt;|License API| F;
</div>
</details>

Konsekuensinya, saya perlu memastikan informasi pembelian di Freemius dan status lisensi di AWS tetap selaras. Saya juga bertanggung jawab terhadap keamanan, reliability dan maintenance licensing backend tersebut.

<details class="architecture-diagram" open>
<summary><strong>From Purchase to License Activation</strong> - <em>Hubungan antara transaksi pembelian, pencatatan lisensi dan aktivasi AD Skin Tool. Alur konseptual, bukan urutan waktu delivery yang dijamin.</em></summary>
<div class="mermaid">
flowchart TD;
 C["Customer · AD Skin Tool in Maya"];
 F["Freemius · Checkout&lt;br/&gt;Payment successful"];
 A["AWS · Register purchase&lt;br/&gt;Verify license &amp; device"];
 C --&gt;|Buy License| F;
 F --&gt;|License key via email| C;
 F --&gt;|Purchase webhook| A;
 A --&gt;|Retrieve license via API| F;
 C --&gt;|Activate License| A;
 A --&gt;|Verified license access| C;
</div>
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
<div class="mermaid">
flowchart TD;
 F["Freemius · Hosted Checkout&lt;br/&gt;License Key Delivery"];
 M["Maya Client · AD Skin Tool&lt;br/&gt;Background Worker · Local License Verification"];
 M --&gt;|Buy License| F;
 subgraph AWS["AWS Cloud · Sydney · ap-southeast-2"];
 direction TB;
 G["Amazon API Gateway · HTTP API"];
 L["AWS Lambda · Python licensing logic"];
 D["Amazon DynamoDB · Licensing data"];
 S["SSM Parameter Store · Secure parameters"];
 K["AWS KMS · Digital signing"];
 I["IAM Role · Access permissions"];
 W["Amazon CloudWatch · Logs, Metrics, Alarms"];
 G &lt;--&gt; L;
 L &lt;--&gt; D;
 L &lt;--&gt; S;
 L &lt;--&gt; K;
 I -.-&gt;|Permissions| L;
 G -.-&gt; W;
 L -.-&gt; W;
 end;
 F &lt;--&gt;|Webhook / acknowledgment| G;
 M &lt;--&gt;|Licensing API| G;
 L &lt;--&gt;|Freemius License API| F;
 CDK["AWS CDK / CloudFormation · Infrastructure as Code"] -.-&gt; AWS;
</div>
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
<div class="mermaid">
flowchart TD;
 F["Freemius · Sandbox and Live Payments"];
 H["Webhook listeners · Both can receive events"];
 F --&gt; H;
 MD["Maya Dev Build"];
 MP["Maya Commercial Build"];
 subgraph AWS["AWS Account · Sydney Region"];
 direction LR;
 subgraph DEV["Development"];
 direction TB;
 GD["API Gateway Dev"] --&gt; LD["Lambda Dev · Accept Sandbox"];
 LD --&gt; RD["Dev Resources&lt;br/&gt;DynamoDB · SSM · KMS&lt;br/&gt;IAM Role · CloudWatch"];
 end;
 subgraph PROD["Production"];
 direction TB;
 GP["API Gateway Prod"] --&gt; LP["Lambda Prod · Accept Live"];
 LP --&gt; RP["Prod Resources&lt;br/&gt;DynamoDB · SSM · KMS&lt;br/&gt;IAM Role · CloudWatch"];
 end;
 end;
 H --&gt; GD;
 H --&gt; GP;
 MD --&gt; GD;
 MP --&gt; GP;
 C["One Infrastructure Codebase&lt;br/&gt;AWS CDK · Separate CloudFormation Stacks"];
 C -.-&gt; DEV;
 C -.-&gt; PROD;
</div>
</details>

Pada bagian Architecture Decisions, saya akan membahas alasan pemilihan masing-masing service, alternatif yang dipertimbangkan, serta konsekuensi dan risiko dari keputusan arsitektural tersebut.
